import type { ReminderCopy } from './reminder-copy';

type Field = keyof ReminderCopy;

const LIMITS: Record<Field, number> = { subject: 60, intro: 200, closing: 160 };

const FORBIDDEN: { pattern: RegExp; problem: string }[] = [
  { pattern: /https?:\/\/|www\./i, problem: 'a link' },
  { pattern: /[^\s@]+@[^\s@]+\.[^\s@]+/, problem: 'an email address' },
  { pattern: /[$€£¥₹]|\d+[.,]\d{2}\b/, problem: 'a price' },
  { pattern: /%|\b(discount|coupon|promo|voucher|sale|free shipping)\b/i, problem: 'an offer' },
  { pattern: /\b(hurry|last chance|expires?|left in stock)\b/i, problem: 'pressure' },
  { pattern: /\b(reserved|on hold|held for you|guaranteed|in stock)\b/i, problem: 'a stock promise' },
  { pattern: /[<>]/, problem: 'HTML' },
  { pattern: /\p{Extended_Pictographic}/u, problem: 'an emoji' },
];

function fieldProblems(field: Field, value: string): string[] {
  const problems: string[] = [];
  if (value.trim().length === 0) problems.push(`${field} is empty`);
  if (value.length > LIMITS[field]) problems.push(`${field} is longer than ${LIMITS[field]} characters`);
  for (const rule of FORBIDDEN) {
    if (rule.pattern.test(value)) problems.push(`${field} contains ${rule.problem}`);
  }
  return problems;
}

export function copyProblems(copy: ReminderCopy): string[] {
  return (Object.keys(LIMITS) as Field[]).flatMap((field) => fieldProblems(field, copy[field]));
}
