
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { type Period, PERIODS, readPeriod, periodStart } from "@/lib/stats/period";
import Link from "next/link";
import { recentRecoveries, RecentRecovery, recoveryStats } from "@/lib/stats/recovery-stats";
import { BackToStores } from '../back-to-stores';
import { cn } from "@/lib/utils";
import { LiveRefresh } from './live-refresh';
import { PeriodLabel } from './period-label';

type StorePageProps = PageProps<'/app/stores/[id]'>;

type StatProps = { label: string; value: string; note: string };

const revenueTones = {
    charcoal: 'bg-charcoal text-white',
    apricot: 'bg-apricot text-charcoal',
};

function RevenueStat({ label, value, note, tone }: StatProps & { tone: keyof typeof revenueTones }) {
    return (
        <div className={cn('rounded-xl p-6 sm:p-8', revenueTones[tone])}>
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="font-display mt-2 text-4xl font-bold tabular-nums sm:text-5xl">{value}</dd>
            <dd className="mt-2 text-sm">{note}</dd>
        </div>
    );
}

function Stat({ label, value, note }: StatProps) {
    return (
        <div className="rounded-xl border border-charcoal/10 bg-white p-6">
            <dt className="text-sm font-medium text-charcoal/85">{label}</dt>
            <dd className="font-display mt-1 text-3xl font-bold tabular-nums">{value}</dd>
            <dd className="mt-1 text-sm text-charcoal/85">{note}</dd>
        </div>
    );
}

function orderCount(count: number) {
    return `${count} ${count === 1 ? 'order' : 'orders'}`;
}

function PeriodLinks({ storeId, current }: {storeId: string; current: Period }) {
    return (
        <nav aria-label="Period" className="flex w-fit rounded-lg bg-white p-1 text-sm">
            { PERIODS.map((days) => (
                <Link
                    key={days}
                    href={`/app/stores/${storeId}?days=${days}`}
                    aria-current={days === current ? 'page' : undefined}
                    className={cn('rounded-md px-3 py-1.5 font-medium', days === current ? 'bg-charcoal text-white' : 'text-charcoal/85 hover:text-charcoal')}
                ><PeriodLabel>Last {days} days</PeriodLabel></Link>
            ))}
        </nav>
    );
}

function RecoveryTable({recoveries, money}: {recoveries: RecentRecovery[]; money: Intl.NumberFormat}) {
    if (recoveries.length === 0) return <p className="rounded-xl border border-dashed border-charcoal/20 p-6 text-sm text-charcoal/85">No recovered orders yet.</p>;
    const when = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });
    return (
        <div className="overflow-x-auto rounded-xl border border-charcoal/10 bg-white px-6 py-2">
            <table className="w-full text-sm whitespace-nowrap">
                <thead className="text-left text-charcoal/85">
                    <tr>
                    <th className="py-3 pr-6 font-medium">Order</th>
                    <th className="pr-6 font-medium">Total</th>
                    <th className="pr-6 font-medium">When</th>
                    <th className="font-medium">Came back through</th>
                    </tr>
                </thead>
                <tbody>
                    {recoveries.map((cart) => (
                    <tr key={cart.id} className="border-t border-charcoal/10">
                        <td className="py-3 pr-6 font-medium">#{cart.order_id}</td>
                        <td className="pr-6 tabular-nums">{money.format(cart.order_total ?? 0)}</td>
                        <td className="pr-6">{cart.ordered_at ? when.format(new Date(cart.ordered_at)) : '–'}</td>
                        <td>
                            <span className={cn('rounded-md px-2 py-1 font-medium', cart.recovered_by ? 'bg-apricot' : 'bg-charcoal text-white')}>
                                {cart.recovered_by ? 'Reminder link' : 'On their own'}
                            </span>
                        </td>
                    </tr>
                    ))}
                </tbody>
            </table>
        </div>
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
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-bold">{ store.name }</h1>
                    <LiveRefresh storeId={store.id}/>
                </div>
                <PeriodLinks storeId={store.id} current={days}/>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
                <RevenueStat tone="charcoal" label="Recovered revenue" value={money.format(stats.recovered_revenue)} note={orderCount(stats.recovered_orders)} />
                <RevenueStat tone="apricot" label="From reminder clicks" value={money.format(stats.reminder_revenue)} note={orderCount(stats.reminder_orders)} />
            </dl>
            <dl className="grid gap-4 sm:grid-cols-2">
                <Stat label="Abandoned carts" value={String(stats.abandoned_carts)} note="with an email and consent" />
                <Stat label="Reminders sent" value={String(stats.reminders_sent)} note={`in the last ${days} days`} />
            </dl>
            <h2 className="font-display mt-2 text-xl font-bold">Latest recovered orders</h2>
            <RecoveryTable recoveries={recoveries} money={money} />
        </>
    );
}

export default function StorePage(props: StorePageProps) {
    return (
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8 sm:px-8">
            <BackToStores />
            <Suspense fallback={<p>Loading stats...</p>}>
                <StoreStats {...props} />
            </Suspense>
        </main>
    )
}