import Link from "next/link";

const linkStyle =
  "inline-flex min-h-11 items-center rounded-md px-3 font-medium underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-wine";

export function SiteHeader() {
  return (
    <header className="bg-blush text-wine">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="font-display text-2xl font-bold focus-visible:outline-3 focus-visible:outline-wine">
          CartRevive
        </Link>
        <nav aria-label="Main" className="flex items-center">
          <a href="#how-it-works" className={`${linkStyle} max-sm:hidden`}>How it works</a>
          <a href="#progress" className={`${linkStyle} max-sm:hidden`}>Progress</a>
          <Link href="/login" className={linkStyle}>Log in</Link>
        </nav>
      </div>
    </header>
  );
}
