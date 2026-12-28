import { createHmac, timingSafeEqual } from 'node:crypto';

function unsubscribeToken(secret: string, messageId: string): string {
  return createHmac('sha256', secret).update(`unsubscribe.${messageId}`).digest('hex');
}

export function unsubscribeUrl(appUrl: string, secret: string, messageId: string): string {
  const url = new URL('/api/unsubscribe', appUrl);
  url.searchParams.set('m', messageId);
  url.searchParams.set('t', unsubscribeToken(secret, messageId));
  return url.toString();
}

export function isValidUnsubscribeToken(secret: string, messageId: string, token: string): boolean {
  const expected = Buffer.from(unsubscribeToken(secret, messageId), 'hex');
  const received = Buffer.from(token, 'hex');
  return received.length === expected.length && timingSafeEqual(received, expected);
}
