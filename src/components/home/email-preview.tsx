import { exampleCart } from "./example-cart";

export function EmailPreview() {
  return (
    <figure className="w-full text-wine">
      <div className="rounded-xl bg-paper p-5 shadow-[0_18px_40px_-12px_rgb(61_11_32/0.45)] sm:p-6">
        <p className="text-lg leading-snug font-bold">Your coffee is still in the basket</p>
        <p className="mt-3 text-[15px] leading-relaxed">
          Hi {exampleCart.shopper}, you left the house blend, a mug and some filters behind. They’re still
          in your cart if you’d like to finish your order.
        </p>
        <ul className="mt-4 border-y border-wine/15 py-2 text-sm">
          {exampleCart.items.map((item) => (
            <li key={item.name} className="flex justify-between gap-4 py-1">
              <span>{item.name}</span>
              <span className="tabular-nums">{item.price}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="rounded-md bg-wine px-4 py-2 text-sm font-semibold text-white">Return to cart</span>
          <span className="font-bold tabular-nums">{exampleCart.total}</span>
        </div>
      </div>
      <figcaption className="mt-3 text-sm">Example of a recovery email</figcaption>
    </figure>
  );
}
