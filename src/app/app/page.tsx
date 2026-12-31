import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function StoreList() {
    const supabase = await createClient();
    const {data: stores, error} = await supabase.from('stores').select('id, name, site_url, workspaces(name)');

    if (error) return <p role="alert">Could not load your stores.</p>;
    if (stores.length === 0) redirect("/app/onboarding");

    return (
        <ul className="flex flex-col gap-4">
            {stores.map((store) => (
                <li key={store.id} className="flex flex-col gap-5 rounded-xl border border-charcoal/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-charcoal/85">{store.workspaces.name}</p>
                        <h2 className="font-display text-xl font-bold">{store.name}</h2>
                        <p className="text-sm break-words text-charcoal/85">{store.site_url}</p>
                        <p className="mt-2 text-xs break-all text-charcoal/85">Store ID: <span className="font-mono">{store.id}</span></p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <Link className={buttonVariants()} href={`/app/stores/${store.id}`}>Recovery stats</Link>
                        <Link className={cn(buttonVariants({ variant: 'outline' }), 'border-charcoal/20 hover:bg-apricot/20 hover:text-charcoal')} href={`/app/stores/${store.id}/voice`}>Reminder voice</Link>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default function Dashboard() {
    return (
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8 sm:px-8">
            <h1 className="font-display text-3xl font-bold">Your stores</h1>
            <Suspense fallback={<p>Loading stores...</p>}>
                <StoreList />
            </Suspense>
        </main>
    )
}