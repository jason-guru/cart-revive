import { Gabarito } from "next/font/google";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { logOut } from "./actions";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });

export default function AppLayout({ children }: LayoutProps<'/app'>) {
    return (
        <div className={`${gabarito.variable} flex flex-1 flex-col bg-mist bg-[radial-gradient(circle_at_0%_0%,--alpha(var(--color-apricot)/45%),transparent_26rem),radial-gradient(circle_at_100%_100%,--alpha(var(--color-apricot)/35%),transparent_30rem)] bg-no-repeat text-charcoal [--primary:var(--color-charcoal)]`}>
            <header className="border-b border-charcoal/10 bg-white/60">
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
                    <Link href="/app" className="font-display text-2xl font-bold focus-visible:outline-3 focus-visible:outline-charcoal">CartRevive</Link>
                    <form action={logOut}>
                        <Button type="submit" variant="outline" className="border-charcoal/20 bg-white hover:bg-apricot/20 hover:text-charcoal">Log out</Button>
                    </form>
                </div>
            </header>
            {children}
        </div>
    );
}
