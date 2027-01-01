# CartRevive: winning back abandoned WooCommerce carts

CartRevive emails shoppers who leave at checkout, then shows the store owner which sales came back. I designed and built it myself, from the WooCommerce plugin to the dashboard.

## The problem

Many shoppers fill a cart, reach the checkout and leave. A generic "you forgot something" email is easy to ignore, and sending several feels like spam. Even when a shopper does return, the store owner often can't tell whether the email made the difference.

## What CartRevive does

Each abandoned cart gets one reminder, and only if the shopper agreed to it at checkout. Claude, an AI model, writes the words in the shop's own voice. If the shopper buys before the reminder goes out, it is cancelled. A live dashboard shows how much money came back, and how much of it came from reminder clicks.

![Dashboard showing $35.00 in recovered revenue and $26.00 from reminder clicks](screenshots/1-dashboard.png)

*The dashboard after the seven test runs, before the demo video was recorded.*

## See it work

- **Demo video (2 min 16 s):** [Watch on YouTube](https://youtu.be/n334dOvntQQ)
- **Demo store:** [Inkwell & Lantern](https://digital-store.brahma-mind.space), a fictional bookshop. Leave a cart with your own email address, tick the reminder box, and the email arrives about an hour later.
- **Live app:** [cartrevive.space](https://cartrevive.space)

**1. The shopper agrees to a reminder at checkout.** No tick means no reminder, even if they entered an email.

![Checkout with the reminder box ticked](screenshots/4-checkout-consent.png)

**2. The reminder lists what they left.** Every email has an unsubscribe link.

![Reminder email with two products, the total and a button back to the cart](screenshots/5-reminder-email-cropped.png)

**3. One click rebuilds the cart.** It works in a different browser too.

![Checkout with both products restored](screenshots/6-restored-cart.png)

## Results from the demo

CartRevive is my own product, not a client project. These numbers come from seven test runs that I did on the live demo store, so they show that the system works, not how many sales a real shop would recover.

| Measure | Result |
| --- | --- |
| Abandoned carts, with an email and consent | 5 |
| Reminders sent | 4 |
| Orders recovered | 3, worth $35.00 |
| Recovered through a reminder click | 2, worth $26.00 |
| Time from leaving to receiving the reminder | About 6 to 7 minutes |

The fifth cart got no reminder because that shopper had unsubscribed. Two other runs also correctly sent nothing: one shopper bought straight away, and one didn't tick the box.

For the demo, a cart counted as abandoned after 5 minutes. The default is 60.

## The hard parts

**Never emailing twice.** A crash at the wrong moment could send the same email again. The database allows one reminder per cart, and two workers can't pick up the same one. If it's unclear whether an email went out, CartRevive doesn't risk a second. *Proof: [queue test](../supabase/tests/recovery_queue_test.sql).*

**AI that can't misquote a price.** Claude writes only the subject, an opening line and a closing line. Code adds the products, total and links. It also rejects any reply that mentions a price, an offer or false urgency, and uses a standard template instead. *Proof: [reply checks test](../src/lib/ai/copy-checks.test.ts).*

**Honest revenue numbers.** It would be easy to claim credit for every returning shopper. CartRevive credits a reminder only when the shopper used its link, and only if that reminder was sent for that same cart. Everyone else is shown as coming back on their own. *Proof: [attribution test](../supabase/tests/revenue_attribution_test.sql).*

**Keeping each store's data separate.** Many stores share one database, so a single mistake in the app could expose one customer's data to another. The database itself enforces the separation, even if the app forgets to. *Proof: [isolation test](../supabase/tests/rls_isolation.test.sql).*

## The store owner sets the tone

They describe their brand voice in a sentence and preview the result before saving. They can also turn the AI off and use the template.

![Brand voice page with a preview of the reminder words](screenshots/2-brand-voice-cropped.png)

*The preview uses sample products.*

## Cost to run

The AI costs about $0.0001 per email, or around 10 cents for 1,000 reminders, measured in a test with 8 sample carts. Email delivery and hosting are extra.

## Stack

Next.js, React, TypeScript, Supabase (Postgres), a custom WooCommerce plugin in PHP, Claude Haiku 5.5, Mailgun and Vercel.

## What I'd add next

- An optional second reminder, for stores that want one
- Discount codes that the store owner controls, not the AI
- A listing on the WooCommerce marketplace

For the technical detail, see the [README](../README.md) and [design decisions](../DECISIONS.md).
