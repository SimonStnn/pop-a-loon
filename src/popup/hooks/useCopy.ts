import { useEffect, useState } from 'react';
import log from '@/managers/log';

const FEEDBACK_DURATION_MS = 3000;

export type CopyStatus = 'idle' | 'copied' | 'failed';

/** Copies a text, and tells for a moment whether that worked. */
export function useCopy() {
  const [status, setStatus] = useState<CopyStatus>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timeout = setTimeout(() => setStatus('idle'), FEEDBACK_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [status]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch (e) {
      log.error('Could not copy', e);
      setStatus('failed');
    }
  };

  return { status, copy };
}
