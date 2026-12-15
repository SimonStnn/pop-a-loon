import { X } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import browser from 'webextension-polyfill';
import { Button } from '@/components/ui/button';
import storage from '@/managers/storage';
import {
  DISMISSIBLE_MESSAGES,
  selectMessage,
  type MessageId,
} from '@/popup/messages';
import remote from '@/remote';
import { askOriginPermissions, cn } from '@/utils';

type MessageContent = {
  text: string;
  tone: 'error' | 'info';
  action?: { label: string } & (
    | { to: string }
    | { onClick: () => void | Promise<void> }
  );
};

const messages: Record<MessageId, MessageContent> = {
  'needs-recovery': {
    text: 'Your account needs to be recovered.',
    tone: 'error',
    action: { label: 'Recover', to: '/recover' },
  },
  'remote-unavailable': {
    text: 'Remote not available',
    tone: 'error',
  },
  'setup-failed': {
    text: 'Pop-a-loon could not start. Retrying soon.',
    tone: 'error',
    action: { label: 'Retry now', onClick: () => browser.runtime.reload() },
  },
  'missing-permissions': {
    text: 'Pop-a-loon is missing recommended permissions.',
    tone: 'info',
    action: { label: 'Allow', onClick: askOriginPermissions },
  },
  'recovery-code-pending': {
    text: 'Recovery code waiting to be saved.',
    tone: 'info',
    action: { label: 'Save it', to: '/settings' },
  },
  'recovery-code-missing': {
    text: 'Save a recovery code to protect your account.',
    tone: 'info',
    action: { label: 'Save', to: '/settings' },
  },
};

/** The single place where the popup tells the user something, below the header. */
export default () => {
  const [messageId, setMessageId] = useState<MessageId | null>(null);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    // One user action can cause several storage writes, so ignore results from
    // a read that started before the latest change.
    const generation = ++latest.current;
    const [
      remoteAvailable,
      permissions,
      needsRecovery,
      setupFailed,
      pendingCode,
      codeSaved,
      user,
      dismissed,
    ] = await Promise.all([
      remote.isAvailable(),
      browser.permissions.getAll(),
      storage.sync.get('needsRecovery'),
      storage.local.get('setupFailed'),
      storage.local.get('pendingRecoveryCode'),
      storage.sync.get('recoveryCodeSaved'),
      storage.sync.get('user'),
      storage.sync.get('dismissedMessages'),
    ]);
    if (generation !== latest.current) return;

    setMessageId(
      selectMessage(
        {
          'needs-recovery': Boolean(needsRecovery),
          'remote-unavailable': !remoteAvailable,
          'setup-failed': Boolean(setupFailed),
          'missing-permissions': permissions.origins?.length === 0,
          'recovery-code-pending': Boolean(pendingCode),
          'recovery-code-missing':
            !pendingCode &&
            !codeSaved &&
            Boolean(user && !user.hasRecoveryCode && user.count > 0),
        },
        dismissed
      )
    );
  }, []);

  useEffect(() => {
    refresh();
    browser.storage.onChanged.addListener(refresh);
    return () => browser.storage.onChanged.removeListener(refresh);
  }, [refresh]);

  if (!messageId) return null;
  const { text, tone, action } = messages[messageId];

  const dismiss = async () => {
    const dismissed = (await storage.sync.get('dismissedMessages')) ?? [];
    await storage.sync.set('dismissedMessages', [
      ...new Set([...dismissed, messageId]),
    ]);
  };

  return (
    <div
      role="status"
      className={cn(
        'flex items-center justify-center gap-2 p-1 text-sm',
        tone === 'error'
          ? 'bg-destructive text-destructive-foreground'
          : 'bg-secondary text-secondary-foreground'
      )}
    >
      <span>{text}</span>
      {action && (
        <Button
          variant="link"
          className={cn(
            'h-fit p-0 text-xs',
            tone === 'error' && 'text-destructive-foreground underline'
          )}
          asChild={'to' in action}
          onClick={
            'onClick' in action
              ? async () => {
                  await action.onClick();
                  await refresh();
                }
              : undefined
          }
        >
          {'to' in action ? (
            <Link to={action.to}>{action.label}</Link>
          ) : (
            action.label
          )}
        </Button>
      )}
      {DISMISSIBLE_MESSAGES.includes(messageId) && (
        <button
          type="button"
          aria-label="Dismiss message"
          title="Dismiss"
          className="rounded-sm p-0.5 opacity-70 hover:opacity-100"
          onClick={dismiss}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};
