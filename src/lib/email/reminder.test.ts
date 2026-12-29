import { describe, expect, it } from 'vitest';
import { renderReminder, type ReminderInput } from './reminder';

const input: ReminderInput = {
  storeName: 'Test shop',
  currency: 'USD',
  items: [
    { name: 'Blue Mug', quantity: 2, price: 18 },
    { name: 'Canvas Tote', quantity: 1, price: 18 },
  ],
  total: 54,
  restoreUrl: 'https://shop.test/?cartrevive_restore=abc&cartrevive_sig=def',
  unsubscribeUrl: 'https://app.test/api/unsubscribe?m=1&t=2',
};

describe('renderReminder', () => {
  it('names the store in the subject', () => {
    expect(renderReminder(input).subject).toBe('You left something in your cart at Test shop');
  });

  it('lists items with quantities and the total in the store currency', () => {
    const { text } = renderReminder({ ...input, currency: 'EUR' });
    expect(text).toContain('- Blue Mug × 2');
    expect(text).toContain('- Canvas Tote');
    expect(text).toContain('Total: €54.00');
  });

  it('puts both links in the text and the HTML', () => {
    const { text, html } = renderReminder(input);
    expect(text).toContain(input.restoreUrl);
    expect(text).toContain(input.unsubscribeUrl);
    expect(html).toContain('href="https://shop.test/?cartrevive_restore=abc&amp;cartrevive_sig=def"');
    expect(html).toContain('href="https://app.test/api/unsubscribe?m=1&amp;t=2"');
  });

  it('escapes product names in the HTML', () => {
    const items = [{ name: '<img src=x onerror=alert(1)>', quantity: 1, price: 1 }];
    const { html } = renderReminder({ ...input, items });
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('<img');
  });

  it('lists at most five items and counts the rest', () => {
    const items = Array.from({ length: 7 }, (_, i) => ({ name: `Item ${i + 1}`, quantity: 1, price: 1 }));
    const { text } = renderReminder({ ...input, items });
    expect(text).toContain('- Item 5');
    expect(text).not.toContain('- Item 6');
    expect(text).toContain('- and 2 more items');
  });

  it('uses the given words and escapes them in the HTML', () => {
    const words = { subject: 'Your mug misses you', intro: 'Still thinking <it> over?', closing: 'Come back anytime.' };
    const { subject, text, html } = renderReminder(input, words);
    expect(subject).toBe('Your mug misses you');
    expect(text).toContain('Still thinking <it> over?');
    expect(html).toContain('<p>Still thinking &lt;it&gt; over?</p>');
    expect(html).toContain('<p>Come back anytime.</p>');
  });
});
