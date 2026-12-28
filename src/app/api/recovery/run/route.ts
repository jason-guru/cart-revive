import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAuthorizedWorker } from '@/lib/recovery/worker-auth';
import { runRecovery, type RunSettings } from '@/lib/recovery/run';

const BATCH_SIZE = 50;

function runSettings(): RunSettings {
  return {
    quietMinutes: Number(process.env.ABANDON_AFTER_MINUTES ?? 60),
    batchSize: BATCH_SIZE,
    appUrl: process.env.APP_URL!,
    unsubscribeSecret: process.env.UNSUBSCRIBE_SECRET!,
  };
}

export async function POST(request: Request) {
  if (!isAuthorizedWorker(request.headers.get('authorization'), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return NextResponse.json(await runRecovery(createAdminClient(), runSettings()));
}
