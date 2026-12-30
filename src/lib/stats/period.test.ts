import { describe, expect, it } from 'vitest';
import { periodStart, readPeriod } from './period';

describe('readPeriod', () => {
  it('accepts the offered periods', () => {
    expect(readPeriod('7')).toBe(7);
    expect(readPeriod('30')).toBe(30);
    expect(readPeriod('90')).toBe(90);
  });

  it('falls back to 30 days for anything else', () => {
    expect(readPeriod(undefined)).toBe(30);
    expect(readPeriod('365')).toBe(30);
    expect(readPeriod('abc')).toBe(30);
  });
});

describe('periodStart', () => {
  it('goes back the given number of days', () => {
    expect(periodStart(7, new Date('2027-01-08T12:00:00Z'))).toBe('2027-01-01T12:00:00.000Z');
  });
});
