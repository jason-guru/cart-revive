import 'server-only';
import type { createAdminClient } from '@/lib/supabase/admin';
import { writeReminderCopy } from '@/lib/ai/reminder-copy';
import type { ReminderWords } from '@/lib/email/reminder';
import { cartItems } from './reminder-email';
import { reminderContext, saveCopy, type ClaimedReminder, type ReminderContext } from './queue';

type Admin = ReturnType<typeof createAdminClient>;

function savedWords(context: ReminderContext): ReminderWords | undefined {
  if (context.copy_source !== 'ai') return undefined;
  return { subject: context.copy_subject, intro: context.copy_intro, closing: context.copy_closing };
}

async function freshWords(admin: Admin, reminder: ClaimedReminder, brandVoice: string | null): Promise<ReminderWords | undefined> {
  const result = await writeReminderCopy({
    storeName: reminder.store_name,
    brandVoice,
    itemNames: cartItems.parse(reminder.items).map((item) => item.name),
  });
  if (!result.ok) console.warn(`AI copy skipped for reminder ${reminder.message_id}: ${result.reason}`);
  const words = result.ok ? result.copy : undefined;
  await saveCopy(admin, reminder.message_id, words ? 'ai' : 'template', words);
  return words;
}

export async function wordsFor(admin: Admin, reminder: ClaimedReminder): Promise<ReminderWords | undefined> {
  const context = await reminderContext(admin, reminder.message_id);
  if (context.copy_source) return savedWords(context);
  if (!context.ai_copy_enabled) return undefined;
  return freshWords(admin, reminder, context.brand_voice);
}
