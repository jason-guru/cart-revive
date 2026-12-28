import { createAdminClient } from '@/lib/supabase/admin';
import { isValidUnsubscribeToken } from '@/lib/email/unsubscribe';
import { unsubscribe } from '@/lib/recovery/queue';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function signedMessageId(requestUrl: string): string | null {
  const params = new URL(requestUrl).searchParams;
  const messageId = params.get('m') ?? '';
  const token = params.get('t') ?? '';
  const signed = UUID.test(messageId) && isValidUnsubscribeToken(process.env.UNSUBSCRIBE_SECRET!, messageId, token);
  return signed ? messageId : null;
}

function page(status: number, title: string, body: string): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem">${body}</body></html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

const invalidLink = () => page(400, 'Link not valid', '<h1>This link is not valid</h1><p>It may have been copied incompletely.</p>');

export async function GET(request: Request) {
  if (!signedMessageId(request.url)) return invalidLink();
  return page(200, 'Unsubscribe', '<h1>Stop cart reminders?</h1><p>You won’t get reminder emails from this store again.</p><form method="post"><button type="submit">Unsubscribe</button></form>');
}

export async function POST(request: Request) {
  const messageId = signedMessageId(request.url);
  if (!messageId) return invalidLink();
  await unsubscribe(createAdminClient(), messageId);
  return page(200, 'Unsubscribed', '<h1>You’re unsubscribed</h1><p>You won’t get more cart reminders from this store.</p>');
}
