import 'server-only';
import { createHmac } from 'node:crypto';

export function restoreUrl(siteUrl: string, secret: string, cartId: string): string {
    const url = new URL(siteUrl);
    url.searchParams.set('cartrevive_restore', cartId);
    url.searchParams.set('cartrevive_sig', createHmac('sha256', secret).update(`restore.${cartId}`).digest('hex'));
    return url.toString();
}