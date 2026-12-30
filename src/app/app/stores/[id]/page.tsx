
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { type Period, PERIODS, readPeriod, periodStart } from "@/lib/stats/period";
import Link from "next/link";
import { recentRecoveries, RecentRecovery, recoveryStats } from "@/lib/stats/recovery-stats";
import { LiveRefresh } from './live-refresh';

type StorePageProps = PageProps<'/app/stores/[id]'>;

function Stat({label, value, note}: {label: string; value: string; note: string}) {
    return (
        <div className="rounded-lg border p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
            <dd className="text-sm text-muted-foreground">{note}</dd>
        </div>
    )
}

function orderCount(count: number) {
    return `${count} ${count === 1 ? 'order' : 'orders'}`;
}

function PeriodLinks({ storeId, current }: {storeId: string; current: Period }) {
    return (
        <nav className="flex gap-4 text-sm">
            { PERIODS.map((days) => (
                <Link
                    key={days}
                    href={`/app/stores/${storeId}?days=${days}`}
                    className={days === current ? 'font-semibold underline underline-offset-4' : 'text-muted-foreground'}
                >Last {days} days</Link>
            ))}
        </nav>
    );
}

function RecoveryTable({recoveries, money}: {recoveries: RecentRecovery[]; money: Intl.NumberFormat}) {
    if (recoveries.length === 0) return <p className="text-sm text-muted-foreground">No recovered orders yet.</p>;
    const when = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });
    return (
        <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
                <tr>
                <th className="py-2 font-normal">Order</th>
                <th className="font-normal">Total</th>
                <th className="font-normal">When</th>
                <th className="font-normal">Came back through</th>
                </tr>
            </thead>
            <tbody>
                {recoveries.map((cart) => (
                <tr key={cart.id} className="border-t">
                    <td className="py-2">#{cart.order_id}</td>
                    <td className="tabular-nums">{money.format(cart.order_total ?? 0)}</td>
                    <td>{cart.ordered_at ? when.format(new Date(cart.ordered_at)) : '–'}</td>
                    <td>{cart.recovered_by ? 'Reminder link' : 'On their own'}</td>
                </tr>
                ))}
            </tbody>
        </table>
    );
}

async function StoreStats({ params, searchParams }: StorePageProps) {
    const { id } = await params;
    const days = readPeriod((await searchParams).days);
    const supabase = await createClient();
    const {data: store} = await supabase.from('stores').select('id, name, currency').eq('id', id).maybeSingle();
    if (!store) notFound();

    const [stats, recoveries] = await Promise.all([
        recoveryStats(supabase, store.id, periodStart(days, new Date())),
        recentRecoveries(supabase, store.id),
    ]);
    if (!stats) notFound();
    const money = new Intl.NumberFormat('en', { style: 'currency', currency: store.currency });

    return (
        <>
            <h1 className="text-2xl font-semibold">{ store.name }</h1>
            <LiveRefresh storeId={store.id}/>
            <PeriodLinks storeId={store.id} current={days}/>
            <dl className="grid grid-cols-2 gap-4">
                <Stat label="Recovered revenue" value={money.format(stats.recovered_revenue)} note={orderCount(stats.recovered_orders)} />
                <Stat label="From reminder clicks" value={money.format(stats.reminder_revenue)} note={orderCount(stats.reminder_orders)} />
                <Stat label="Abandoned carts" value={String(stats.abandoned_carts)} note="with an email and consent" />
                <Stat label="Reminders sent" value={String(stats.reminders_sent)} note={`in the last ${days} days`} />
            </dl>
            <h2 className="text-lg font-semibold">Latest recovered orders</h2>
            <RecoveryTable recoveries={recoveries} money={money} />
        </>
    );
}

export default function StorePage(props: StorePageProps) {
    return (
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-16 py-32">
            <Suspense fallback={<p>Loading stats...</p>}>
                <StoreStats {...props} />
            </Suspense>
        </main>
    )
}