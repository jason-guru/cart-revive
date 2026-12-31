import Link from "next/link";
import { Button } from "@/components/ui/button";
import { logOut } from "./actions";

export default function AppLayout({ children }: LayoutProps<'/app'>) {
    return (
        <>
            <header className="border-b">
                <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-16 py-4">
                    <Link href="/app" className="font-semibold">CartRevive</Link>
                    <form action={logOut}>
                        <Button type="submit" variant="outline">Log out</Button>
                    </form>
                </div>
            </header>
            {children}
        </>
    );
}
