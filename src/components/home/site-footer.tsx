import Link from "next/link";
import { projectLinks } from "@/lib/project-links";

const linkStyle =
  "inline-flex min-h-11 items-center font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-paper";

export function SiteFooter() {
  return (
    <footer className="bg-wine text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-8 sm:px-8">
        <p>
          <span className="font-display text-xl font-bold">CartRevive</span>
          <span className="block text-[15px]">Cart recovery for WooCommerce stores</span>
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <a href={projectLinks.caseStudy} className={linkStyle}>Case study</a>
          <a href={projectLinks.code} className={linkStyle}>Code on GitHub</a>
          <Link href="/login" className={linkStyle}>Log in</Link>
        </nav>
      </div>
    </footer>
  );
}
