import { Check, Copy } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import log from '@/managers/log';

const FEEDBACK_DURATION_MS = 3000;

type Status = 'idle' | 'copied' | 'failed';

type CopyMenuItemProps = {
  label: string;
  /** What ends up on the clipboard. */
  text: string;
};

/**
 * Item of the party menu that copies a text. The menu stays open to show that
 * it worked.
 *
 * It copies instead of opening the native share sheet: popups close when they
 * lose focus, which could take the share sheet down with them.
 */
export default ({ label, text }: CopyMenuItemProps) => {
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timeout = setTimeout(() => setStatus('idle'), FEEDBACK_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [status]);

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch (e) {
      log.error(`${label} failed`, e);
      setStatus('failed');
    }
  };

  const Icon = status === 'copied' ? Check : Copy;
  const labels: Record<Status, string> = {
    idle: label,
    copied: 'Copied',
    failed: 'Try again',
  };

  return (
    <Button
      variant="ghost"
      size="xs"
      className="w-full justify-start gap-2 font-normal"
      onClick={onClick}
    >
      <Icon size={14} />
      <span aria-live="polite">{labels[status]}</span>
    </Button>
  );
};
