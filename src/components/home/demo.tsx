import Image from "next/image";
import { projectLinks } from "@/lib/project-links";
import dashboard from "../../../case-study/screenshots/1-dashboard.png";
import { CtaLink } from "./cta-link";

const steps = [
  "Add a product to your cart and go to the checkout.",
  "Enter your email, tick the reminder box and close the tab.",
  "Open the reminder about an hour later and pick up where you left off.",
];

const linkStyle =
  "inline-flex min-h-11 items-center font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-paper";

export function Demo() {
  return (
    <section id="demo" className="scroll-mt-6 bg-tomato text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-24">
        <div>
          <h2 className="font-display text-3xl leading-tight font-bold text-balance sm:text-4xl">
            Try it as a shopper
          </h2>
          <p className="mt-4 max-w-prose text-lg leading-relaxed">
            Inkwell &amp; Lantern is a fictional bookshop running CartRevive. No money is taken.
          </p>
          <ol className="mt-6 max-w-prose list-decimal space-y-3 pl-6 text-lg">
            {steps.map((step) => (
              <li key={step} className="pl-1">{step}</li>
            ))}
          </ol>
          <CtaLink href={projectLinks.demoStore} tone="paper" className="mt-8">Visit the demo store</CtaLink>
          <div className="mt-4 flex flex-wrap gap-x-6">
            <a href={projectLinks.demoVideo} className={linkStyle}>Watch the 2-minute video</a>
            <a href={projectLinks.caseStudy} className={linkStyle}>Read the case study</a>
          </div>
        </div>
        <figure>
          <Image
            src={dashboard}
            alt="Store dashboard showing $35.00 in recovered revenue, $26.00 of it from reminder clicks, 5 abandoned carts and 4 reminders sent"
            sizes="(min-width: 1152px) 620px, (min-width: 1024px) 55vw, 100vw"
            className="h-auto w-full rounded-xl shadow-[0_18px_40px_-12px_rgb(61_11_32/0.6)]"
          />
          <figcaption className="mt-3 text-sm">What the store owner sees. These numbers come from test runs.</figcaption>
        </figure>
      </div>
    </section>
  );
}
