import 'server-only';
import type { createAdminClient } from '@/lib/supabase/admin';
import { EmailSendError, sendEmail } from '@/lib/email/send';
import { buildReminderEmail, type LinkSettings } from './reminder-email';
import { wordsFor } from './reminder-words';
import { claimReminders, markAbandoned, markFailed, markSent, retryLater, type ClaimedReminder } from './queue';

type Admin = ReturnType<typeof createAdminClient>;
type Outcome = 'sent' | 'failed' | 'retrying';

export type RunSettings = LinkSettings & { quietMinutes: number; batchSize: number };
export type RunSummary = { queued: number } & Record<Outcome, number>;

function isRetryable(error: unknown): boolean {
  return error instanceof EmailSendError && (error.status === 429 || error.status >= 500);
}

function reasonOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function recordFailure(admin: Admin, messageId: string, error: unknown): Promise<Outcome> {
  if (!isRetryable(error)) {
    await markFailed(admin, messageId, reasonOf(error));
    return 'failed';
  }
  return (await retryLater(admin, messageId, reasonOf(error))) ? 'retrying' : 'failed';
}

async function deliver(admin: Admin, reminder: ClaimedReminder, links: LinkSettings): Promise<Outcome> {
  try {
    const words = await wordsFor(admin, reminder);
    const providerMessageId = await sendEmail(buildReminderEmail(reminder, links, words));
    await markSent(admin, reminder.message_id, providerMessageId);
    return 'sent';
  } catch (error) {
    return recordFailure(admin, reminder.message_id, error);
  }
}

export async function runRecovery(admin: Admin, settings: RunSettings): Promise<RunSummary> {
  const summary: RunSummary = { queued: await markAbandoned(admin, settings.quietMinutes), sent: 0, failed: 0, retrying: 0 };
  for (const reminder of await claimReminders(admin, settings.batchSize)) {
    summary[await deliver(admin, reminder, settings)] += 1;
  }
  return summary;
}