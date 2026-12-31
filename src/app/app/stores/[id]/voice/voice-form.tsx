'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { ReminderCopy } from '@/lib/ai/reminder-copy';
import { previewVoice, saveVoice } from './actions';

type Props = { storeId: string; brandVoice: string; aiCopy: boolean };

function CopyPreview({ copy }: { copy: ReminderCopy }) {
  return (
    <section aria-label="Preview" className="flex flex-col gap-2 rounded-xl border border-charcoal/10 bg-white p-6 text-sm">
      <p><strong>Subject:</strong> {copy.subject}</p>
      <p>{copy.intro}</p>
      <p>{copy.closing}</p>
    </section>
  );
}

export function VoiceForm(props: Props) {
  const [brandVoice, setBrandVoice] = useState(props.brandVoice);
  const [aiCopy, setAiCopy] = useState(props.aiCopy);
  const [saved, save, saving] = useActionState(saveVoice, {});
  const [preview, runPreview, previewing] = useActionState(previewVoice, {});

  return (
    <form className="flex flex-col gap-6">
      <input type="hidden" name="storeId" value={props.storeId} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="brandVoice">Brand voice</Label>
        <textarea
          id="brandVoice"
          name="brandVoice"
          value={brandVoice}
          onChange={(event) => setBrandVoice(event.target.value)}
          maxLength={500}
          rows={4}
          placeholder="Warm and playful, short sentences, no slang."
          className="rounded-md border border-input bg-white px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <Label>
        <input type="checkbox" className="accent-charcoal" name="aiCopy" checked={aiCopy} onChange={(event) => setAiCopy(event.target.checked)} />
        Let Claude write the reminder words
      </Label>
      <div className="flex gap-2">
        <Button type="submit" formAction={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        <Button type="submit" variant="outline" formAction={runPreview} disabled={previewing}>
          {previewing ? 'Writing...' : 'Preview'}
        </Button>
      </div>
      {saved.saved && <p role="status">Saved.</p>}
      {saved.error && <p role="alert">{saved.error}</p>}
      {preview.error && <p role="alert">{preview.error}</p>}
      {preview.copy && <CopyPreview copy={preview.copy} />}
    </form>
  );
}
