const promises = [
  {
    title: "You stay in control",
    text: "Preview the AI’s writing with sample items, and turn it off for any store whenever you like.",
  },
  {
    title: "It sounds like your shop",
    text: "Describe your brand’s voice once, and the emails follow it.",
  },
  {
    title: "Your data stays yours",
    text: "The database itself keeps each customer’s stores and carts separate, and automated tests check it.",
  },
];

export function StorePromises() {
  return (
    <section className="bg-wine text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-24">
        <h2 className="font-display text-3xl leading-tight font-bold text-balance sm:text-4xl">
          AI does the writing. You set the rules.
        </h2>
        <dl className="divide-y divide-paper/20">
          {promises.map((promise) => (
            <div key={promise.title} className="py-6 first:pt-0 last:pb-0">
              <dt className="text-xl font-bold text-blush">{promise.title}</dt>
              <dd className="mt-2 max-w-prose leading-relaxed">{promise.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
