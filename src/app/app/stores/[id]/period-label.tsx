'use client';

import { useLinkStatus } from 'next/link';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PeriodLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();

  return (
    <span className="relative inline-flex items-center justify-center" aria-busy={pending}>
      <span className={cn(pending && 'opacity-0')}>{children}</span>
      {pending && <LoaderCircle aria-hidden="true" className="absolute size-4 animate-spin [animation-duration:500ms]" />}
    </span>
  );
}
