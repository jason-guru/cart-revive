import 'server-only';
import type { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/lib/database.types';
import type { ReminderWords } from '@/lib/email/reminder';

type Admin = ReturnType<typeof createAdminClient>;

export type ClaimedReminder = Database['public']['Functions']['claim_reminders']['Returns'][number];

export async function markAbandoned(admin: Admin, quietMinutes: number): Promise<number> {
  const { data, error } = await admin.rpc('mark_abandoned', { p_quiet_minutes: quietMinutes });
  if (error) throw error;
  return data;
}

export async function claimReminders(admin: Admin, limit: number): Promise<ClaimedReminder[]> {
  const { data, error } = await admin.rpc('claim_reminders', { p_limit: limit });
  if (error) throw error;
  return data;
}

export async function markSent(admin: Admin, messageId: string, providerMessageId: string | null): Promise<void> {
  const { error } = await admin.rpc('mark_reminder_sent', {
    p_message: messageId,
    p_provider_id: providerMessageId ?? undefined,
  });
  if (error) throw error;
}

export async function markFailed(admin: Admin, messageId: string, reason: string): Promise<void> {
  const { error } = await admin.rpc('mark_reminder_failed', { p_message: messageId, p_error: reason });
  if (error) throw error;
}

export async function retryLater(admin: Admin, messageId: string, reason: string): Promise<boolean> {
  const { data, error } = await admin.rpc('retry_reminder', { p_message: messageId, p_error: reason });
  if (error) throw error;
  return data === 'queued';
}

export async function unsubscribe(admin: Admin, messageId: string): Promise<boolean> {
  const { data, error } = await admin.rpc('unsubscribe', { p_message: messageId });
  if (error) throw error;
  return data;
}

export type ReminderContext = Database['public']['Functions']['reminder_context']['Returns'][number];

export async function reminderContext(admin: Admin, messageId: string): Promise<ReminderContext> {
  const { data, error } = await admin.rpc('reminder_context', { p_message: messageId }).single();
  if (error) throw error;
  return data;
}

export async function saveCopy(
  admin: Admin,
  messageId: string,
  source: 'ai' | 'template',
  words: ReminderWords | undefined,
): Promise<void> {
  const { error } = await admin.rpc('save_reminder_copy', {
    p_message: messageId,
    p_source: source,
    p_subject: words?.subject,
    p_intro: words?.intro,
    p_closing: words?.closing,
  });
  if (error) throw error;
}
