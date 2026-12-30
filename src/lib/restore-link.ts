import 'server-only';
import { createHmac } from 'node:crypto';
import { addReminderUtm } from './reminder-utm';

export function restoreUrl(siteUrl: string, secret: string, cartId: string, reminderId: string): string {
    const url = new URL(siteUrl);
    url.searchParams.set('cartrevive_restore', cartId);
    url.searchParams.set('cartrevive_sig', createHmac('sha256', secret).update(`restore.${cartId}`).digest('hex'));
    return addReminderUtm(url, reminderId).toString();
}