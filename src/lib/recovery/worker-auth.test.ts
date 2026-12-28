import { describe, expect, it } from 'vitest';
import { isAuthorizedWorker } from './worker-auth';

const secret = 'c'.repeat(64);

describe('isAuthorizedWorker', () => {
  it('accepts the bearer secret', () => {
    expect(isAuthorizedWorker(`Bearer ${secret}`, secret)).toBe(true);
  });

  it('rejects a wrong secret', () => {
    expect(isAuthorizedWorker(`Bearer ${'d'.repeat(64)}`, secret)).toBe(false);
  });

  it('rejects a missing header', () => {
    expect(isAuthorizedWorker(null, secret)).toBe(false);
  });

  it('rejects every request when no secret is set', () => {
    expect(isAuthorizedWorker('Bearer ', undefined)).toBe(false);
  });
});
