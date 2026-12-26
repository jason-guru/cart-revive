import { describe, expect, it } from 'vitest';
import { isFresh, isValidSignature, sign } from './signature';

const secret = 'a'.repeat(64);
const otherSecret = 'b'.repeat(64);
const body = '{"type":"cart.updated"}';
const timestamp = '1767000000';

describe('isValidSignature', () => {
  const signature = sign(secret, timestamp, body);

  it('accepts a signature made with the same secret', () => {
    expect(isValidSignature(secret, timestamp, body, signature)).toBe(true);
  });

  it('rejects a changed body', () => {
    expect(isValidSignature(secret, timestamp, body.replace('cart', 'card'), signature)).toBe(false);
  });

  it('rejects a changed timestamp', () => {
    expect(isValidSignature(secret, '1767000001', body, signature)).toBe(false);
  });

  it('rejects a signature made with another secret', () => {
    expect(isValidSignature(secret, timestamp, body, sign(otherSecret, timestamp, body))).toBe(false);
  });

  it('rejects a shortened signature', () => {
    expect(isValidSignature(secret, timestamp, body, signature.slice(0, 62))).toBe(false);
  });
});

describe('isFresh', () => {
  it('accepts a timestamp within five minutes', () => {
    expect(isFresh('1000', 1300)).toBe(true);
  });

  it('rejects an older timestamp', () => {
    expect(isFresh('1000', 1301)).toBe(false);
  });

  it('rejects a timestamp that is not a number', () => {
    expect(isFresh('soon', 1000)).toBe(false);
  });
});
