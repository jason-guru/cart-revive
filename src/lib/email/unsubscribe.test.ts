import { describe, expect, it } from 'vitest';
import { isValidUnsubscribeToken, unsubscribeUrl } from './unsubscribe';

const secret = 'u'.repeat(64);
const messageId = '3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90';

function tokenOf(url: string): string {
  return new URL(url).searchParams.get('t') ?? '';
}

describe('unsubscribe links', () => {
  const url = unsubscribeUrl('https://app.test', secret, messageId);

  it('points at the unsubscribe route with the reminder ID', () => {
    const parsed = new URL(url);
    expect(parsed.pathname).toBe('/api/unsubscribe');
    expect(parsed.searchParams.get('m')).toBe(messageId);
  });

  it('accepts its own token', () => {
    expect(isValidUnsubscribeToken(secret, messageId, tokenOf(url))).toBe(true);
  });

  it('rejects the token for another reminder', () => {
    expect(isValidUnsubscribeToken(secret, '00000000-0000-4000-8000-000000000000', tokenOf(url))).toBe(false);
  });

  it('rejects a token made with another secret', () => {
    const forged = unsubscribeUrl('https://app.test', 'x'.repeat(64), messageId);
    expect(isValidUnsubscribeToken(secret, messageId, tokenOf(forged))).toBe(false);
  });
});
