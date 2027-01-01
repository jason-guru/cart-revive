# CartRevive

AI cart recovery for WooCommerce stores. When a shopper leaves at checkout, CartRevive emails them a reminder about their actual cart, with words written by AI in the store's voice, and stops as soon as they buy. A live dashboard shows the store owner how much revenue was recovered.

- **Live app:** https://cartrevive.space
- **Demo store:** https://digital-store.brahma-mind.space
- **Demo video:** https://youtu.be/jPYe2NTpAv0
- **Case study:** [CASE_STUDY.md](case-study/CASE_STUDY.md)

![Store dashboard with recovered revenue, revenue from reminder clicks, abandoned carts and reminders sent](case-study/screenshots/1-dashboard.png)

> **Status: working demo.** The live app receives carts from the demo store and sends real reminder emails. The store is fictional, and the numbers in the screenshot come from test runs.

## Try it

1. Open the [demo store](https://digital-store.brahma-mind.space) and add a product to your cart.
2. At checkout, enter your own email address and tick **Email me a reminder if I don’t finish my order**.
3. Close the tab without ordering. The reminder arrives in a little over an hour.
4. Click **Return to your cart** in the email. Your cart is rebuilt at checkout, even in another browser.

Every reminder has an unsubscribe link.

## What works today

- Sign-up and login with Supabase Auth
- Onboarding that creates a workspace and a store, and shows the store's plugin key once
- A page that lists the user's stores and their IDs
- A WooCommerce plugin that captures a cart once the shopper enters an email at checkout, and records whether they agreed to a reminder
- Signed webhooks sent from a background queue, so a slow or offline CartRevive server doesn't hold up checkout
- Order tracking that marks a cart `purchased`, or `recovered` if it had been abandoned first
- Signed restore links that rebuild a cart in another browser and open checkout
- One reminder email per abandoned cart, which stops if the shopper buys or unsubscribes first
- Reminder words written by Claude in the store's brand voice, checked by code, with a template as the fallback
- A page where store owners set the brand voice, preview it and turn AI words on or off
- Reminder links tagged with UTM tags, so each sale can be traced to the reminder that brought the shopper back
- A dashboard per store with recovered revenue, revenue from reminder clicks, abandoned carts and reminders sent, which updates live
- Data isolation between customers, enforced by the database and covered by automated tests

## Stack

- **App:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Plugin:** PHP 8.1+, WordPress, WooCommerce
- **Database and auth:** Supabase (Postgres 17, Row Level Security, Realtime)
- **AI:** Claude Haiku 5.5, through the Anthropic TypeScript SDK
- **Email:** Mailgun
- **Hosting:** Vercel

The main design choices, and the reasons for them, are in [DECISIONS.md](DECISIONS.md).

## Data isolation

Many stores share one database, so each customer must only ever reach their own data. Postgres enforces this itself, so a missing filter in the app code can't expose another customer's data.

| Layer | What it does |
| --- | --- |
| Row Level Security | It is on for every table. Users only see rows that belong to a workspace they are a member of. |
| Minimal grants | Logged-in users get only the access the app needs. Logged-out visitors have no access to the tables. |
| Controlled creation | Users can only add workspaces and stores through two database functions, which check who is calling. |
| Protected secrets | Webhook secrets have their own table, which users can't read. Each secret is shown once, when the store is created. |

The [isolation test](supabase/tests/rls_isolation.test.sql) signs in as one customer and checks that they:

1. see only their own carts
2. see only their own stores
3. see only their own workspace
4. can't read webhook secrets
5. can't move a store into another customer's workspace

The rules are in the [security migration](supabase/migrations/20261225142550_add_rls_and_functions.sql).

## Webhook security

The plugin sends each cart change and order to `POST /api/webhooks/woocommerce`. Three headers identify and sign the request:

| Header | Value |
| --- | --- |
| `X-CartRevive-Store` | The store ID |
| `X-CartRevive-Timestamp` | The time of sending, in Unix seconds |
| `X-CartRevive-Signature` | HMAC-SHA256 of `<timestamp>.<body>`, using the store's secret |

The route rejects unsigned, altered and old requests before it writes anything. One database function then checks the event ID and saves the cart, so a repeated event is ignored and a crash can't lose one halfway.

| Attack or failure | Result |
| --- | --- |
| No signature | 400 |
| Body changed after signing | 401 `invalid signature` |
| Request more than 5 minutes old | 401 `stale request` |
| Unknown store, or another store's secret | 401 `invalid signature` |
| Same event sent twice | 200 `ok`, then 200 `duplicate` |
| Forged restore link | The cart isn't restored |
| CartRevive is down | The plugin logs it and tries again after 2, 4, 8 and 16 minutes |
| Logged-in user calls the ingest functions directly | Permission denied |

The [signature tests](src/lib/webhooks/signature.test.ts) and [ingest tests](supabase/tests/webhook_ingest_test.sql) cover the signing and database rules. To try the attacks yourself, see [Test the webhook](#test-the-webhook).

## Data model

```
workspaces               a customer account
├── workspace_members    who can access it
└── stores               its WooCommerce shops
    ├── store_secrets    each shop's webhook secret
    └── carts            each shop's shopping carts
```

## Recovery emails

A worker finds carts that have gone quiet and emails each shopper one reminder. It is a protected route, `POST /api/recovery/run`, and each call does one round of work. In production, Supabase `pg_cron` calls it every 5 minutes.

A cart counts as abandoned after 60 minutes without activity, and only if it has an email address, the shopper ticked the reminder box and it holds at least one item. `ABANDON_AFTER_MINUTES` changes the wait.

```text
  run-worker.mjs (local)        Supabase pg_cron (production)
          │                                │
          └───────────────┬────────────────┘
                          │  POST /api/recovery/run
                          │  Authorization: Bearer <CRON_SECRET>
                          ▼
                ┌───────────────────┐   wrong or missing
                │     route.ts      │──────────────────────► 401, stop
                │  (worker-auth.ts) │
                └─────────┬─────────┘
                          │ secret is correct
                          ▼
   ┌────────────────── run.ts ──────────────────┐
   │                                            │        ┌────────────┐
   │  1. Mark quiet carts, queue reminders ─────┼───────►│            │
   │                                            │        │  Postgres  │
   │  2. Claim up to 5 reminders ◄──────────────┼───────►│            │
   │                                            │        │ (all calls │
   │  3. For each reminder, one at a time:      │        │  go via    │
   │       pick words (reminder-words.ts)       │        │  queue.ts) │
   │       build it   (reminder-email.ts)       │        │            │
   │       send it    (send.ts) ────────────────┼──┐     │            │
   │       save the result ─────────────────────┼──┼────►│            │
   │                                            │  │     └────────────┘
   └──────────────────────┬─────────────────────┘  │
                          │                        │     ┌────────────┐
                          │                        └────►│  Mailgun   │──► shopper
                          ▼                              └────────────┘
      { queued: 1, sent: 1, failed: 0, retrying: 0 }
```

Each reminder moves through these statuses:

```text
                  claimed               Mailgun accepted
     ┌────────┐             ┌─────────┐                  ┌──────┐
     │ queued │────────────►│ sending │─────────────────►│ sent │
     └────────┘             └─────────┘                  └──────┘
       ▲  │                   │     │
       │  │                   │     │  any other error,
       │  │    429 or 5xx,    │     │  or 3rd try failed   ┌────────┐
       └──┼───────────────────┘     └─────────────────────►│ failed │
          │   retry in 15 min                              └────────┘
          │
          ├── shopper bought ────────► cancelled
          └── shopper unsubscribed ──► skipped
```

### What stops a reminder

| Situation | What stops it | Reminder ends as |
| --- | --- | --- |
| No email, no consent or an empty cart | The cart is never marked abandoned | Never created |
| Bought before going quiet | The cart is `purchased`, so it is never marked abandoned | Never created |
| Bought after the reminder was queued | A database trigger | `cancelled` |
| Shopper came back to the store | The worker only takes carts that are still abandoned | Waits in `queued` |
| Address unsubscribed from this store | The worker checks the unsubscribe list first | `skipped` |
| Already has a reminder | A unique rule on cart and step | Never created again |
| Worker crashed while sending | Stuck in `sending` for 10 minutes | `failed` |
| Mailgun answered 429 or 5xx | Tried up to 3 times, 15 minutes apart | `queued` again, then `failed` |

### Why a reminder is sent at most once

- **Two runs can't pick the same reminder.** The worker claims rows with `for update skip locked`, so each run takes rows the other hasn't.
- **Unclear results aren't retried.** Only a rejection from Mailgun (429 or 5xx) is tried again. After any other error the email may already be out, so the reminder is marked `failed` instead of risking a second email.

The rules are in the [queue migration](supabase/migrations/20261228082635_recovery_queue.sql) and covered by the [queue test](supabase/tests/recovery_queue_test.sql).

## AI-written words

Claude writes three short pieces of each reminder: the subject, an opening line and a closing line. Code adds everything else, including the item list, the total, the cart button and the unsubscribe link, so a bad reply can't break a link or misquote a price.

The worker picks the words just before it sends:

```text
Words already saved for this reminder?
  ├─ yes ─► reuse them
  │ no
  ▼
AI words turned on for this store?
  ├─ no ──► use the template
  │ yes
  ▼
Ask Claude, then check the reply
  ├─ passes ─► save the words and use them
  └─ fails ──► save "template" and use the template
```

- **AI problems don't hold a reminder back.** A timeout, an API error, a refusal or a reply that breaks a rule means the template is used instead.
- **Retries reuse the saved words.** They are saved before the email is sent, so a retry doesn't pay for a second reply or change the wording.
- **Code checks every reply.** It rejects links, email addresses, prices, offers, pressure, stock promises, HTML, emoji, and text that is empty or too long.
- **Store text is treated as data.** Product names and the brand voice can't close the tags around them in the prompt, and the checks still apply if one contains instructions.

An eval sends 8 sample carts to Claude, two of which try to break the rules through the brand voice or a product name. In the latest three runs, all 24 replies passed the checks, at about $0.0001 per email. The checks can't judge tone or accuracy, so the eval prints every reply to read.

The prompt is in [reminder-copy.ts](src/lib/ai/reminder-copy.ts) and the rules are in [copy-checks.ts](src/lib/ai/copy-checks.ts).

## Recovered revenue

Each store has a dashboard at `/app/stores/<store ID>` for the last 7, 30 or 90 days. It shows two revenue numbers, because not every shopper who comes back does so through a reminder:

| What the shopper did | Recovered revenue | From reminder clicks |
| --- | --- | --- |
| Clicked the reminder, then bought | Yes | Yes |
| Came back on their own after abandoning | Yes | No |
| Bought without abandoning | No | No |

The reminder's ID travels from the email to the order:

```text
Reminder link, with utm_content = reminder ID
  ▼
Plugin keeps the ID through checkout
  ▼
order.placed webhook, with reminder_id
  ▼
Was this reminder sent for this cart?
  ├─ yes ─► credit the order to the reminder
  └─ no ──► count it as recovered, uncredited
```

- **A copied or made-up ID earns nothing.** The ID in the link isn't signed, so the database credits an order only if that reminder was sent for the same cart.
- **One database function works out the numbers.** It checks that the caller belongs to the store's workspace, so users never get access to the reminders table.
- **The page updates itself.** Supabase Realtime tells the browser when one of the store's carts changes, and the page asks the server for fresh numbers. *Reminders sent* can lag until the next cart change or reload, because sending a reminder doesn't change a cart.

The rules are covered by the [attribution test](supabase/tests/revenue_attribution_test.sql) and the [stats test](supabase/tests/recovery_stats_test.sql).

## Run it locally

You need Node 26, Docker and the [Supabase CLI](https://supabase.com/docs/guides/local-development).

1. Install the dependencies and start Supabase. The first start downloads its containers and takes a few minutes.

   ```bash
   npm install
   supabase start
   ```

2. Create `.env.local` with the API URL, publishable key and secret key that `supabase status` shows:

   ```
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
   SUPABASE_SECRET_KEY=<secret key>
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open http://localhost:4000/login and sign up with any email address.

### Run a local WooCommerce store

[docker-compose.yml](docker-compose.yml) runs WordPress on port 8888 and mounts the plugin from [plugin/cartrevive](plugin/cartrevive), so PHP edits show up on refresh.

1. Start WordPress, then install WooCommerce and the plugin. Activate both in one command: WooCommerce's first-run setup can skip the WP-CLI command that follows its activation.

   ```bash
   docker compose up -d --wait
   docker compose run --rm cli wp core install --url=http://localhost:8888 --title=CartRevive --admin_user=admin --admin_password=password --admin_email=admin@example.com --skip-email
   docker compose run --rm cli wp plugin install woocommerce
   docker compose run --rm cli wp plugin activate woocommerce cartrevive
   ```

   The `admin` / `password` login is only for this store on your own computer. Don't use it on a live site.

2. Add a product, turn on Cash on delivery for test orders, open the shop to guests and turn on readable URLs such as `/shop`. The first command may print nothing.

   ```bash
   docker compose run --rm cli wp option update woocommerce_currency USD
   docker compose run --rm cli wp wc product create --name="Blue Mug" --regular_price=18 --user=admin
   docker compose run --rm cli wp wc payment_gateway update cod --enabled=true --user=admin
   docker compose run --rm cli wp option update woocommerce_coming_soon no
   docker compose run --rm cli wp rewrite structure '/%postname%/'
   ```

3. In the CartRevive app, create a store with the URL `http://localhost:8888`. Copy its secret key when it's shown, and its store ID from the dashboard.
4. Log in at http://localhost:8888/wp-admin (`admin` / `password`), open **WooCommerce → CartRevive** and save:

   | Field | Value |
   | --- | --- |
   | CartRevive URL | `http://host.docker.internal:4000` |
   | Store ID | the ID from the dashboard |
   | Secret key | the key shown when you created the store |

The CartRevive URL isn't `localhost:4000` because WordPress runs inside Docker, where `localhost` is the container itself. These steps were tested with Docker Desktop, which provides the `host.docker.internal` name.

### Send a cart

1. At least a minute after activating WooCommerce, finish its queue's one-time setup. Until this has run, step 3 fails with `The group "cartrevive" does not exist`.

   ```bash
   docker compose run --rm cli wp action-scheduler run --hooks=action_scheduler/migration_hook
   ```

2. In a private window, add a product at http://localhost:8888/shop, go to checkout, enter an email and tick the reminder box.
3. Run the queue. In Docker, WordPress can't start it by itself.

   ```bash
   docker compose run --rm cli wp action-scheduler run --group=cartrevive
   ```

The cart appears in the `carts` table in Supabase Studio, at http://localhost:54323.

### Test the webhook

With the app running, set the store ID, secret key and a shopper email, then send a signed test event:

```bash
export STORE_ID=<store ID> WEBHOOK_SECRET=<secret key> TEST_TO_EMAIL=<shopper email>
node scripts/send-test-webhook.mjs
```

Add `--tamper`, `--stale` or `--repeat` to try those attacks. To make a restore link for a cart, pass its `external_cart_id`:

```bash
node scripts/restore-link.mjs <external_cart_id>
```

To test revenue attribution, add the reminder's `id` from the `recovery_messages` table. The link then carries the same UTM tags as the email:

```bash
node scripts/restore-link.mjs <external_cart_id> <reminder_id>
```

### Run the recovery worker

1. Add these to `.env.local`. Make each secret with `openssl rand -hex 32`. In test mode, Mailgun accepts the emails without delivering them. The Anthropic key comes from the [Claude Console](https://platform.claude.com). Without it, reminders use the template.

   ```
   MAILGUN_API_KEY=<Mailgun API key>
   MAILGUN_DOMAIN=<Mailgun domain>
   MAILGUN_API_URL=https://api.mailgun.net
   EMAIL_FROM=reminders@<Mailgun domain>
   EMAIL_TEST_MODE=true
   CRON_SECRET=<first secret>
   UNSUBSCRIBE_SECRET=<second secret>
   APP_URL=http://localhost:4000
   ABANDON_AFTER_MINUTES=1
   ANTHROPIC_API_KEY=<Anthropic API key>
   ```

2. Restart the app and [send a cart](#send-a-cart). Wait a minute, then run the worker:

   ```bash
   node --env-file=.env.local scripts/run-worker.mjs
   ```

It prints a summary such as `200 { queued: 1, sent: 1, failed: 0, retrying: 0 }`. Running it again sends nothing new. In Supabase Studio, `copy_source` in the `recovery_messages` table shows whether the words came from `ai` or the `template`.

### Run the AI eval

This calls the real API with the key in `.env.local`, so it costs a fraction of a cent. `npm test` skips it.

```bash
RUN_LIVE=1 npx vitest run reminder-copy.live --reporter=verbose --silent=false
```

### Useful commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the webhook signature, email template, AI copy, reminder link tag, dashboard period, unsubscribe link and worker access tests |
| `supabase test db` | Runs the data isolation, webhook ingest, reminder queue, reminder copy, revenue attribution and recovery stats tests |
| `supabase db reset` | Rebuilds the local database from the migrations and deletes its data |
| `supabase gen types typescript --local > src/lib/database.types.ts` | Updates the TypeScript types after a migration changes |
| `npm run lint` | Checks the code with ESLint |
| `docker compose up -d` | Starts the local store |
| `docker compose stop` | Stops the local store and keeps its data |
| `docker compose down -v` | Deletes the local store and its database |

## Roadmap

- [x] Database, data isolation, login and onboarding
- [x] WooCommerce plugin settings page and local test store
- [x] WooCommerce plugin: cart capture, signed webhooks and cart restore links
- [x] Scheduled recovery emails that stop on purchase
- [x] AI-written messages with a fallback template
- [x] Dashboard with recovered revenue and live updates
- [x] Demo store and case study

## License

All rights reserved. You can read the code, but you need permission to use or copy it. See [LICENSE](LICENSE).
