'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { writeReminderCopy, type ReminderCopy } from '@/lib/ai/reminder-copy';
import { createClient } from '@/lib/supabase/server';

const SAMPLE_ITEMS = ['Classic T-shirt', 'Canvas Tote'];
const TOO_LONG = 'The brand voice can be at most 500 characters.';

const voiceForm = z.object({
  storeId: z.uuid(),
  brandVoice: z.string().trim().max(500),
  aiCopy: z.boolean(),
});

export type SaveState = { saved?: boolean; error?: string };
export type PreviewState = { copy?: ReminderCopy; error?: string };

function readForm(formData: FormData) {
  return voiceForm.safeParse({
    storeId: formData.get('storeId'),
    brandVoice: formData.get('brandVoice') ?? '',
    aiCopy: formData.get('aiCopy') === 'on',
  });
}

export async function saveVoice(_state: SaveState, formData: FormData): Promise<SaveState> {
  const form = readForm(formData);
  if (!form.success) return { error: TOO_LONG };
  const supabase = await createClient();
  const { data: store, error } = await supabase
    .from('stores')
    .update({ brand_voice: form.data.brandVoice || null, ai_copy_enabled: form.data.aiCopy })
    .eq('id', form.data.storeId)
    .select('id')
    .maybeSingle();
  if (error || !store) return { error: 'Could not save. Try again.' };
  revalidatePath(`/app/stores/${form.data.storeId}/voice`);
  return { saved: true };
}

export async function previewVoice(_state: PreviewState, formData: FormData): Promise<PreviewState> {
  const form = readForm(formData);
  if (!form.success) return { error: TOO_LONG };
  const supabase = await createClient();
  const { data: store } = await supabase.from('stores').select('name').eq('id', form.data.storeId).maybeSingle();
  if (!store) return { error: 'Store not found.' };
  const result = await writeReminderCopy({
    storeName: store.name,
    brandVoice: form.data.brandVoice || null,
    itemNames: SAMPLE_ITEMS,
  });
  return result.ok ? { copy: result.copy } : { error: 'No preview this time. Reminders would use the template words.' };
}
