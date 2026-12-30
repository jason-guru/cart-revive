import { z } from 'zod';

const cartId = z.string().regex(/^[a-f0-9]{32}$/);

const base = {
  id: z.string().regex(/^[A-Za-z0-9-]{8,64}$/),
  occurred_at_ms: z.number().int().positive(),
};

const item = z.object({
  product_id: z.number().int().positive(),
  variation_id: z.number().int().nonnegative(),
  name: z.string().max(200),
  quantity: z.number().int().positive().max(999),
  price: z.number().nonnegative(),
  image: z.url().max(500).nullable(),
});

const cartUpdated = z.object({
  ...base,
  type: z.literal('cart.updated'),
  cart: z.object({
    id: cartId,
    email: z.email().max(254).nullable(),
    consent: z.boolean(),
    items: z.array(item).max(100),
    total: z.number().nonnegative(),
    utm: z.record(z.string(), z.string().max(200)).nullable(),
  }),
});

const orderPlaced = z.object({
  ...base,
  type: z.literal('order.placed'),
  order: z.object({
    id: z.string().min(1).max(64),
    cart_id: cartId,
    total: z.number().nonnegative(),
    reminder_id: z.uuid().nullish(),
  }),
});

const webhookEvent = z.discriminatedUnion('type', [cartUpdated, orderPlaced]);

export type WebhookEvent = z.infer<typeof webhookEvent>;

export function parseWebhookEvent(body: string): WebhookEvent | null {
  try {
    const result = webhookEvent.safeParse(JSON.parse(body));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
