import 'server-only';
import type { createAdminClient } from '@/lib/supabase/admin';
import type { WebhookEvent } from './event';

type Admin = ReturnType<typeof createAdminClient>;
type CartUpdated = Extract<WebhookEvent, { type: 'cart.updated' }>;
type OrderPlaced = Extract<WebhookEvent, { type: 'order.placed' }>;

export async function findWebhookSecret(admin: Admin, storeId: string): Promise<string | null> {
  const { data, error } = await admin
    .from('store_secrets')
    .select('webhook_secret')
    .eq('store_id', storeId)
    .maybeSingle();
  if (error) throw error;
  return data?.webhook_secret ?? null;
}

export function ingestEvent(admin: Admin, storeId: string, event: WebhookEvent): Promise<string> {
  return event.type === 'cart.updated' ? recordCart(admin, storeId, event) : recordOrder(admin, storeId, event);
}

async function recordCart(admin: Admin, storeId: string, event: CartUpdated): Promise<string> {
  const { data, error } = await admin.rpc('record_cart', {
    p_store: storeId,
    p_event_id: event.id,
    p_occurred_at: new Date(event.occurred_at_ms).toISOString(),
    p_cart_id: event.cart.id,
    p_items: event.cart.items,
    p_total: event.cart.total,
    p_consent: event.cart.consent,
    p_email: event.cart.email ?? undefined,
    p_utm: event.cart.utm ?? undefined,
  });
  if (error) throw error;
  return data;
}

async function recordOrder(admin: Admin, storeId: string, event: OrderPlaced): Promise<string> {
  const { data, error } = await admin.rpc('record_order', {
    p_store: storeId,
    p_event_id: event.id,
    p_cart_id: event.order.cart_id,
    p_order_id: event.order.id,
    p_total: event.order.total,
    p_reminder: event.order.reminder_id ?? undefined,
  });
  if (error) throw error;
  return data;
}
