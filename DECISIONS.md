# Decisions

The main design choices in CartRevive, and why each one was made.

## Carts and webhooks

- **The plugin sends nothing until the shopper gives an email.** A cart without an email can't be recovered, and anonymous browsing stays off the server.
- **The signature covers a timestamp and the whole body, event ID included.** Requests older than 5 minutes are rejected and a repeated event ID is ignored, so a captured request can't be altered or replayed.
- **The duplicate check and the cart write run in one database function.** A crash between them can't lose an event.
- **The plugin sends events from a background queue.** It uses Action Scheduler, which ships with WooCommerce, so a slow or offline CartRevive server doesn't hold up checkout.
- **A purchase counts as a recovery only if the cart was abandoned first.** Counting every purchase would inflate the results.
- **UTM capture waits for revenue attribution.** Until then the plugin sends `utm` as null.

## Recovery emails

- **A cart counts as abandoned after 60 minutes without activity.** It must also have an email address, a ticked reminder box and at least one item.
- **Each cart gets one reminder.**
- **A reminder is sent at most once.** Missing one is better than emailing a shopper twice, so a run that crashes mid-send leaves the reminder `failed`. Only Mailgun's own rejections (429 or 5xx) are retried, because those emails were never accepted.
- **The reminder queue lives in Postgres.** The worker claims rows with `for update skip locked`, so two runs at once never pick the same reminder, and no separate queue service is needed.
- **Buying stops the reminder in two ways.** A trigger cancels queued reminders when a cart is bought, and the worker only takes reminders whose cart is still abandoned.
- **Unsubscribe links never contain the shopper's email address.** They carry the reminder's ID and a signature. Opening the link only shows a button, because mail security scanners open every link in an email.
- **Supabase `pg_cron` calls the worker every 5 minutes.** Vercel's Hobby plan runs cron jobs at most once a day ([Vercel docs](https://vercel.com/docs/cron-jobs/usage-and-pricing)).
- **Mailgun sits behind one function, `sendEmail`.** Moving to another provider changes one file.

## AI-written words

- **Claude writes only the subject, an opening line and a closing line.** Links, prices and the item list stay in code, so a bad reply can't break the restore link or misquote a price.
- **AI problems never hold a reminder back.** A timeout, an API error, a refusal or a reply that breaks a rule means the template words are used instead.
- **The words are saved before the email is sent.** A retry reuses them, so the wording doesn't change and Claude isn't paid for twice.
- **Code checks every reply.** A prompt can ask Claude to follow the rules but can't guarantee it, so a reply with a link, price, offer, pressure or stock promise is rejected.
- **A rejected reply isn't corrected or retried.** The template is already a safe answer, and a second call would add cost and delay.
- **Store text is treated as data.** Product names and the brand voice could contain instructions, so they go inside tags they can't close, and every reply is still checked.
- **The model is Claude Haiku 5.5 at low effort.** Three short lines don't need a larger model. It passed the 8-cart eval at about $0.0001 per email.
- **The worker sends up to 5 reminders per run.** Each one may wait for Claude, so a large batch could run past the time limit.
