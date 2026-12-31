'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

const SETTLE_MS = 1000;

export function LiveRefresh({ storeId }: { storeId: string }) {
    const router = useRouter();
    const [live, setLive] = useState(false);

    useEffect(() => {
        const supabase = createClient();
        let timer: ReturnType<typeof setTimeout> | undefined;
        let channel: RealtimeChannel | undefined;
        let active = true;

        const refreshSoon = () => {
            clearTimeout(timer);
            timer = setTimeout(() => router.refresh(), SETTLE_MS);
        };

        const listen = async () => {
            await supabase.realtime.setAuth();
            if (!active) return;
            channel = supabase
            .channel(`store-${storeId}-carts`, { config: { postgres_changes_options: { wait: true } } })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'carts', filter: `store_id=eq.${storeId}` }, refreshSoon)
            .subscribe((status) => setLive(status === 'SUBSCRIBED'));
        };
        void listen();

        return () => {
            active = false;
            clearTimeout(timer);
            if (channel) void supabase.removeChannel(channel);
        };
        }, [router, storeId]);

    if (!live) return <p className="text-xs text-charcoal/85">Connecting…</p>;

    return (
        <p className="flex items-center gap-1.5 text-xs font-medium text-green-700">
            <span aria-hidden="true" className="size-2 rounded-full bg-green-600 motion-safe:animate-pulse" />
            Live
        </p>
    );
}
