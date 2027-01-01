const steps = [
  {
    title: "A shopper leaves at checkout",
    text: "They’ve entered their email and agreed to a reminder. A small WordPress plugin tells CartRevive what was in the cart.",
  },
  {
    title: "AI writes the email",
    text: "It sounds like your shop. Code adds the items, total and link, so the AI can’t get a price wrong.",
  },
  {
    title: "They come back and buy",
    text: "One click rebuilds their cart, even in another browser. Your dashboard adds the order to the revenue you’ve recovered.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-6 bg-paper text-wine">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 className="font-display max-w-2xl text-3xl leading-tight font-bold text-balance sm:text-4xl">
          From abandoned cart to finished order
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map((step, index) => (
            <li key={step.title} className="relative pl-9 md:pt-10 md:pr-8 md:pl-0">
              <span
                aria-hidden="true"
                className={`absolute bg-tomato max-md:top-2 max-md:-bottom-12 max-md:left-[7px] max-md:w-1 md:top-[7px] md:right-0 md:left-0 md:h-1 ${index === steps.length - 1 ? "hidden" : ""}`}
              />
              <span
                aria-hidden="true"
                className={`absolute top-1 left-0 size-[18px] rounded-full border-4 border-tomato md:top-0 ${index === steps.length - 1 ? "bg-tomato" : "bg-paper"}`}
              />
              <h3 className="text-xl font-bold">{step.title}</h3>
              <p className="mt-2 max-w-prose leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
