import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isFresh, isValidSignature } from '@/lib/webhooks/signature';
import { parseWebhookEvent } from '@/lib/webhooks/event';
import { findWebhookSecret, ingestEvent } from '@/lib/webhooks/ingest';

const MAX_BODY_BYTES = 64 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SIGNATURE = /^[0-9a-f]{64}$/;

type SignedHeaders = { storeId: string; timestamp: string; signature: string };

function readSignedHeaders(headers: Headers): SignedHeaders | null {
  const storeId = headers.get('x-cartrevive-store') ?? '';
  const timestamp = headers.get('x-cartrevive-timestamp') ?? '';
  const signature = headers.get('x-cartrevive-signature') ?? '';
  return UUID.test(storeId) && SIGNATURE.test(signature) ? { storeId, timestamp, signature } : null;
}

function isTooLarge(headers: Headers, body?: string): boolean {
  const size = body === undefined ? Number(headers.get('content-length') ?? 0) : Buffer.byteLength(body);
  return size > MAX_BODY_BYTES;
}

function reply(status: number, body: Record<string, string>) {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  const signed = readSignedHeaders(request.headers);
  if (!signed) return reply(400, { error: 'missing signature headers' });
  if (!isFresh(signed.timestamp, Math.floor(Date.now() / 1000))) return reply(401, { error: 'stale request' });
  if (isTooLarge(request.headers)) return reply(413, { error: 'body too large' });

  const body = await request.text();
  if (isTooLarge(request.headers, body)) return reply(413, { error: 'body too large' });

  const admin = createAdminClient();
  const secret = await findWebhookSecret(admin, signed.storeId);
  if (!secret || !isValidSignature(secret, signed.timestamp, body, signed.signature)) {
    return reply(401, { error: 'invalid signature' });
  }

  const event = parseWebhookEvent(body);
  if (!event) return reply(422, { error: 'invalid event' });

  return reply(200, { result: await ingestEvent(admin, signed.storeId, event) });
}
