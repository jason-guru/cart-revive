import { Check } from "lucide-react";
import { CtaLink } from "./cta-link";

const ready = ["Accounts and login", "Workspaces and stores", "A private plugin key for each store", "Separate data for every customer", "WooCommerce plugin", "Scheduled recovery emails", "AI-written messages in your brand voice", "Live recovered revenue dashboard"];
const next = ["Public demo store"];

export function Progress() {
  return (
    <section id="progress" className="scroll-mt-6 bg-tomato text-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 className="font-display text-3xl leading-tight font-bold sm:text-4xl">Where CartRevive is today</h2>
        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <div>
            <h3 className="text-xl font-bold">Ready to use</h3>
            <ul className="mt-4 space-y-3">
              {ready.map((item) => (
                <li key={item} className="flex gap-3 text-lg">
                  <Check aria-hidden="true" className="mt-1 size-5 shrink-0" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold">Coming next</h3>
            <ul className="mt-4 space-y-3">
              {next.map((item) => (
                <li key={item} className="flex gap-3 text-lg">
                  <span aria-hidden="true" className="mt-1 size-5 shrink-0 rounded-full border-2 border-dashed border-white" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <CtaLink href="/app" tone="paper" className="mt-12">Add your store</CtaLink>
      </div>
    </section>
  );
}
