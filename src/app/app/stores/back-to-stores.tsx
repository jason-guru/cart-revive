import Link from 'next/link';

export function BackToStores() {
  return (
    <nav aria-label="Back">
      <Link href="/app" className="text-sm text-charcoal/85 underline-offset-4 hover:underline">
        <span aria-hidden="true">← </span>
        Your stores
      </Link>
    </nav>
  );
}
