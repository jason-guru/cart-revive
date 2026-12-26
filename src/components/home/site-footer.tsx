import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-wine text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-8 sm:px-8">
        <p>
          <span className="font-display text-xl font-bold">CartRevive</span>
          <span className="block text-[15px]">Cart recovery for WooCommerce stores</span>
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-paper"
        >
          Log in
        </Link>
      </div>
    </footer>
  );
}
