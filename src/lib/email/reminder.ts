export type ReminderItem = {
    name: string;
    quantity: number;
    price: number
};

export type ReminderInput = {
    storeName: string;
    currency: string;
    items: ReminderItem[],
    total: number;
    restoreUrl: string;
    unsubscribeUrl: string;
}

export type RenderedEmail = {
    subject: string;
    text: string;
    html: string
}

const MAX_LINES = 5;

type Content = {
    storeName: string;
    lines: string[];
    moreCount: number;
    total: string
}

export type ReminderWords = { subject: string; intro: string; closing: string };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}

function itemLine(item: ReminderItem): string {
    return item.quantity > 1 ? `${item.name} × ${item.quantity}` : item.name;
}

function summarize(input: ReminderInput): Content {
    return {
        storeName: input.storeName,
        lines: input.items.slice(0, MAX_LINES).map(itemLine),
        moreCount: Math.max(0, input.items.length - MAX_LINES),
        total: formatMoney(input.total, input.currency)
    }
}

function moreLine(count: number): string {
  return count === 1 ? 'and 1 more item' : `and ${count} more items`;
}

function renderText(content: Content, input: ReminderInput, words: ReminderWords): string {
  const lines = content.lines.map((line) => `- ${line}`);
  if (content.moreCount > 0) lines.push(`- ${moreLine(content.moreCount)}`);
  return [
    'Hi,',
    '',
    words.intro,
    '',
    ...lines,
    '',
    `Total: ${content.total}`,
    '',
    words.closing,
    input.restoreUrl,
    '',
    `Don't want these reminders? Unsubscribe: ${input.unsubscribeUrl}`,
  ].join('\n');
}

function renderHtml(content: Content, input: ReminderInput, words: ReminderWords): string {
  const items = content.lines.map((line) => `<li>${escapeHtml(line)}</li>`);
  if (content.moreCount > 0) items.push(`<li>${moreLine(content.moreCount)}</li>`);
  return `<!doctype html>
        <html lang="en">
        <body style="margin:0;padding:24px;font-family:Arial,sans-serif;color:#1f2937">
        <p>Hi,</p>
        <p>${escapeHtml(words.intro)}</p>
        <ul>${items.join('')}</ul>
        <p><strong>Total: ${escapeHtml(content.total)}</strong></p>
        <p>${escapeHtml(words.closing)}</p>
        <p><a href="${escapeHtml(input.restoreUrl)}" style="display:inline-block;padding:12px 20px;background:#111827;color:#ffffff;text-decoration:none;border-radius:6px">Return to your cart</a></p>
        <p style="font-size:12px;color:#6b7280">Don't want these reminders? <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#6b7280">Unsubscribe</a></p>
        </body>
        </html>`;
}

export function renderReminder(input: ReminderInput, words?: ReminderWords): RenderedEmail {
    const content = summarize(input);
    const chosen = words ?? templateWords(content.storeName);
    return {
        subject: chosen.subject,
        text: renderText(content, input, chosen),
        html: renderHtml(content, input, chosen)
    }
}

export function templateWords(storeName: string): ReminderWords {
  return {
    subject: `You left something in your cart at ${storeName}`,
    intro: `You left these in your cart at ${storeName}:`,
    closing: 'Pick up where you left off:',
  };
}