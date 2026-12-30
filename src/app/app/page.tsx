import { createClient } from "@/lib/supabase/server"
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function StoreList() {
    const supabase = await createClient();
    const {data: stores, error} = await supabase.from('stores').select('id, name, site_url');

    if (error) return <p role="alert">Could not load your stores.</p>;
    if (stores.length === 0) redirect("/app/onboarding");

    return (
        <ul className="flex flex-col gap-4">
            {stores.map((store) => (
                <li key={store.id}>
                    <p className="font-medium">{store.name} | {store.id}</p>
                    <p className="text-sm text-muted-foreground">{store.site_url}</p>
                    <Link className="text-sm underline underline-offset-4 mr-2" href={`/app/stores/${store.id}`}>Recovery stats</Link>

                    <Link className="text-sm underline underline-offset-4" href={`/app/stores/${store.id}/voice`}>Reminder voice</Link>
                </li>
            ))}
        </ul>
    );
}

export default function Dashboard() {
    return (
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-16 py-32">
            <h1 className="text-2xl font-semibold">Your stores</h1>
            <Suspense fallback={<p>Loading stores...</p>}>
                <StoreList />
            </Suspense>
        </main>
    )
}