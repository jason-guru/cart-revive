# CartRevive

AI cart recovery for WooCommerce stores. When a shopper leaves at checkout, CartRevive will send a recovery email written by AI from their actual cart, stop as soon as they buy, and show the store owner how much revenue was recovered.

**Live app:** https://cart-revive-navy.vercel.app/login

> **Status: in development.** Accounts, workspaces, stores and data isolation work today, and the WooCommerce plugin can be installed and configured. It doesn't send carts yet. Cart capture, emails and AI messages are next; see the [roadmap](#roadmap).

## What works today

- Sign-up and login with Supabase Auth
- Onboarding that creates a workspace and a store, and shows the store's plugin key once
- A dashboard that lists the user's stores and their IDs
- A WooCommerce plugin with a settings page for the CartRevive URL, store ID and secret key
- Data isolation between customers, enforced by the database and covered by automated tests

## Stack

- **App:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Plugin:** PHP 8.1+, WordPress, WooCommerce
- **Database and auth:** Supabase (Postgres 17, Row Level Security)
- **Hosting:** Vercel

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

## Data model

```
workspaces               a customer account
├── workspace_members    who can access it
└── stores               its WooCommerce shops
    ├── store_secrets    each shop's webhook secret
    └── carts            each shop's shopping carts
```

## Run it locally

You need Node 26, Docker and the [Supabase CLI](https://supabase.com/docs/guides/local-development).

1. Install the dependencies and start Supabase. The first start downloads its containers and takes a few minutes.

   ```bash
   npm install
   supabase start
   ```

2. Create `.env.local` with the API URL and publishable key that `supabase status` shows:

   ```
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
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

2. Add a product and turn on Cash on delivery for test orders. The first command may print nothing.

   ```bash
   docker compose run --rm cli wp option update woocommerce_currency USD
   docker compose run --rm cli wp wc product create --name="Blue Mug" --regular_price=18 --user=admin
   docker compose run --rm cli wp wc payment_gateway update cod --enabled=true --user=admin
   ```

3. In the CartRevive app, create a store with the URL `http://localhost:8888`. Copy its secret key when it's shown, and its store ID from the dashboard.
4. Log in at http://localhost:8888/wp-admin (`admin` / `password`), open **WooCommerce → CartRevive** and save:

   | Field | Value |
   | --- | --- |
   | CartRevive URL | `http://host.docker.internal:4000` |
   | Store ID | the ID from the dashboard |
   | Secret key | the key shown when you created the store |

The CartRevive URL isn't `localhost:4000` because WordPress runs inside Docker, where `localhost` is the container itself. These steps were tested with Docker Desktop, which provides the `host.docker.internal` name.

### Useful commands

| Command | What it does |
| --- | --- |
| `supabase test db` | Runs the data isolation tests |
| `supabase db reset` | Rebuilds the local database from the migrations and deletes its data |
| `supabase gen types typescript --local > src/lib/database.types.ts` | Updates the TypeScript types after a migration changes |
| `npm run lint` | Checks the code with ESLint |
| `docker compose up -d` | Starts the local store |
| `docker compose stop` | Stops the local store and keeps its data |
| `docker compose down -v` | Deletes the local store and its database |

## Roadmap

- [x] Database, data isolation, login and onboarding
- [x] WooCommerce plugin settings page and local test store
- [ ] WooCommerce plugin: cart capture, signed webhooks and cart restore links
- [ ] Scheduled recovery emails that stop on purchase
- [ ] AI-written messages with discount limits and a fallback template
- [ ] Dashboard with recovered revenue and live updates
- [ ] Demo store and case study
