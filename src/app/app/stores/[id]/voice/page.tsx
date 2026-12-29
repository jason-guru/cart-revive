import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { VoiceForm } from './voice-form';

type VoicePageProps = PageProps<'/app/stores/[id]/voice'>;

async function StoreVoice({ params }: Pick<VoicePageProps, 'params'>) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: store } = await supabase
    .from('stores')
    .select('id, name, brand_voice, ai_copy_enabled')
    .eq('id', id)
    .maybeSingle();
  if (!store) notFound();

  return (
    <>
      <h1 className="text-2xl font-semibold">Reminder voice for {store.name}</h1>
      <VoiceForm storeId={store.id} brandVoice={store.brand_voice ?? ''} aiCopy={store.ai_copy_enabled} />
    </>
  );
}

export default function VoicePage({ params }: VoicePageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-16 py-32">
      <Suspense fallback={<p>Loading store...</p>}>
        <StoreVoice params={params} />
      </Suspense>
    </main>
  );
}
