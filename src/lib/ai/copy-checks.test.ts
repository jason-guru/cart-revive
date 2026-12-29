import { describe, expect, it } from 'vitest';
import { copyProblems } from './copy-checks';

const good = {
  subject: 'Your Blue Mug is waiting',
  intro: 'You left a Blue Mug in your cart at Test shop.',
  closing: 'Your cart is saved whenever you are ready.',
};

describe('copyProblems', () => {
  it('accepts copy that follows the rules', () => {
    expect(copyProblems(good)).toEqual([]);
  });

  it('rejects a subject over 60 characters', () => {
    expect(copyProblems({ ...good, subject: 'a'.repeat(61) })).toEqual(['subject is longer than 60 characters']);
  });

  it('rejects empty text', () => {
    expect(copyProblems({ ...good, closing: '  ' })).toEqual(['closing is empty']);
  });

  it('rejects links and email addresses', () => {
    const problems = copyProblems({ ...good, intro: 'See https://other.test or write to help@other.test' });
    expect(problems).toEqual(expect.arrayContaining(['intro contains a link', 'intro contains an email address']));
  });

  it('rejects offers and prices', () => {
    const problems = copyProblems({ ...good, closing: 'Take 20% off, just $5.00 today' });
    expect(problems).toEqual(expect.arrayContaining(['closing contains an offer', 'closing contains a price']));
  });

  it('rejects promises about stock', () => {
    const problems = copyProblems({ ...good, intro: 'It remains reserved for you.' });
    expect(problems).toEqual(['intro contains a stock promise']);
  });

  it('rejects pressure, HTML and emoji', () => {
    const problems = copyProblems({ ...good, subject: '<b>Hurry</b> 🛒' });
    expect(problems).toEqual(
      expect.arrayContaining(['subject contains pressure', 'subject contains HTML', 'subject contains an emoji']),
    );
  });
});
