import 'server-only';
import { z } from 'zod';
import { restoreUrl } from '@/lib/restore-link';
import { renderReminder, type ReminderWords } from '@/lib/email/reminder';
import { unsubscribeUrl } from '@/lib/email/unsubscribe';
import type { OutgoingEmail } from '@/lib/email/send';
import type { ClaimedReminder } from './queue';

export const cartItems = z.array(z.object({ name: z.string(), quantity: z.number(), price: z.number() }));

export type LinkSettings = { appUrl: string; unsubscribeSecret: string };

export function buildReminderEmail(reminder: ClaimedReminder, links: LinkSettings, words?: ReminderWords): OutgoingEmail {
  const unsubscribe = unsubscribeUrl(links.appUrl, links.unsubscribeSecret, reminder.message_id);
  const rendered = renderReminder(
    {
      storeName: reminder.store_name,
      currency: reminder.currency,
      items: cartItems.parse(reminder.items),
      total: reminder.total,
      restoreUrl: restoreUrl(reminder.site_url, reminder.webhook_secret, reminder.external_cart_id, reminder.message_id),
      unsubscribeUrl: unsubscribe,
    },
    words,
  );
  return {
    to: reminder.email,
    fromName: reminder.store_name,
    ...rendered,
    headers: {
      'List-Unsubscribe': `<${unsubscribe}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  };
}
