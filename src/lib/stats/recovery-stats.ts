import 'server-only';
import type { createClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/database.types';

type Client = Awaited<ReturnType<typeof createClient>>;

export type RecoveryStats = Database['public']['Functions']['store_recovery_stats']['Returns'][number];

const RECENT_LIMIT = 10;

export async function recoveryStats(supabase: Client, storeId: string, since: string): Promise<RecoveryStats | null> {
    const {data, error} = await supabase.rpc('store_recovery_stats', {
        p_store: storeId, p_since: since
    });
    if (error) throw error;
    return data[0] ?? null;
}

export async function recentRecoveries(supabase: Client, storeId: string) {
  const { data, error } = await supabase
    .from('carts')
    .select('id, order_id, order_total, ordered_at, recovered_by')
    .eq('store_id', storeId)
    .eq('status', 'recovered')
    .order('ordered_at', { ascending: false })
    .limit(RECENT_LIMIT);
  if (error) throw error;
  return data;
}

export type RecentRecovery = Awaited<ReturnType<typeof recentRecoveries>>[number];
