import { projectLinks } from "@/lib/project-links";
import { BasketIllustration } from "./basket-illustration";
import { CtaLink } from "./cta-link";
import { EmailPreview } from "./email-preview";

export function Hero() {
  return (
    <section className="overflow-x-clip bg-blush text-wine">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-8 pb-14 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-10 lg:pb-20">
        <div>
          <h1 className="font-display text-[2.6rem] leading-[1.04] font-bold text-balance sm:text-5xl lg:text-[3.4rem]">
            Bring shoppers back to the carts they left
          </h1>
          <p className="mt-5 max-w-prose text-lg leading-relaxed">
            CartRevive is cart recovery for WooCommerce. Each abandoned cart gets one reminder, written by
            AI in your shop’s voice, and a live dashboard shows the sales that came back.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <CtaLink href="/app">Add your store</CtaLink>
            <a
              href={projectLinks.demoVideo}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-wine"
            >
              Watch the 2-minute video
            </a>
          </div>
          <p className="mt-5 max-w-prose text-[15px] leading-relaxed">
            Only shoppers who tick the reminder box at checkout are emailed, and every email has an unsubscribe
            link.
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-xl lg:max-w-none lg:pb-40">
          <div className="lg:w-[84%]">
            <BasketIllustration />
          </div>
          <div className="relative mx-auto -mt-16 w-[92%] max-w-sm sm:-mt-24 lg:absolute lg:right-0 lg:bottom-0 lg:mt-0 lg:w-[22rem]">
            <EmailPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
