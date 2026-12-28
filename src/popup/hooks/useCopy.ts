import { useEffect, useState } from 'react';
import log from '@/managers/log';

type CopyStatus = 'idle' | 'copied' | 'failed';

/** Copies a text, and tells for a moment whether that worked. */
export function useCopy(feedbackMs = 3000) {
  const [status, setStatus] = useState<CopyStatus>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timeout = setTimeout(() => setStatus('idle'), feedbackMs);
    return () => clearTimeout(timeout);
  }, [status, feedbackMs]);

  const copy = async (text: string | Promise<string>) => {
    try {
      await navigator.clipboard.writeText(await text);
      setStatus('copied');
    } catch (e) {
      log.error('Could not copy', e);
      setStatus('failed');
    }
  };

  return { status, copy };
}
