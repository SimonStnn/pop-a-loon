import { X } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import browser from 'webextension-polyfill';
import { browserCompatibility } from '@/browser/browser-compatibility';
import { Button } from '@/components/ui/button';
import log from '@/managers/log';
import storage from '@/managers/storage';
import {
  DISMISSIBLE_MESSAGES,
  selectMessage,
  type MessageId,
} from '@/popup/messages';
import remote from '@/remote';
import { askOriginPermissions, cn, safariAccessHelp } from '@/utils';

const safari = browserCompatibility.name === 'Safari';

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
    text: safari
      ? 'Balloons cannot appear until you allow Pop-a-loon on websites.'
      : 'Pop-a-loon is missing recommended permissions.',
    tone: 'info',
    action: { label: 'Allow', onClick: askOriginPermissions },
  },
  'limited-permissions': {
    text: 'Balloons only appear on the websites you allowed.',
    tone: 'info',
    action: { label: 'Allow all', onClick: askOriginPermissions },
  },
  'recovery-code-pending': {
    text: 'Recovery code waiting to be saved.',
    tone: 'info',
    action: { label: 'Save it', to: '/settings?tab=account' },
  },
  'recovery-code-missing': {
    text: 'Save a recovery code to protect your account.',
    tone: 'info',
    action: { label: 'Save', to: '/settings?tab=account' },
  },
};

/** One unreadable source must not hide the messages from the others. */
const readOrUndefined = <T,>(read: Promise<T>): Promise<T | undefined> =>
  read.catch((e) => {
    log.warn('Could not read the state for a header message', e);
    return undefined;
  });

type LocalState = {
  active: Omit<Record<MessageId, boolean>, 'remote-unavailable'>;
  dismissedAt?: Partial<Record<MessageId, number>>;
};

/** The single place where the popup tells the user something, below the header. */
export default () => {
  const [local, setLocal] = useState<LocalState | null>(null);
  // Assume the remote works until proven otherwise. It is tracked separately so
  // a slow server never delays messages that are known locally.
  const [remoteAvailable, setRemoteAvailable] = useState(true);
  const latest = useRef(0);
  // Safari may answer the request without giving access to every website.
  const [asked, setAsked] = useState(false);

  const refresh = useCallback(async () => {
    remote.isAvailable().then(setRemoteAvailable);

    // One user action can cause several storage writes, so ignore results from
    // a read that started before the latest change.
    const generation = ++latest.current;
    const [
      access,
      needsRecovery,
      setupFailed,
      pendingCode,
      codeSaved,
      user,
      dismissedAt,
    ] = await Promise.all([
      readOrUndefined(browserCompatibility.getWebsiteAccess()),
      readOrUndefined(storage.sync.get('needsRecovery')),
      readOrUndefined(storage.local.get('setupFailed')),
      readOrUndefined(storage.local.get('pendingRecoveryCode')),
      readOrUndefined(storage.sync.get('recoveryCodeSaved')),
      readOrUndefined(storage.sync.get('user')),
      readOrUndefined(storage.sync.get('dismissedMessages')),
    ]);
    if (generation !== latest.current) return;

    setLocal({
      active: {
        'needs-recovery': Boolean(needsRecovery),
        'setup-failed': Boolean(setupFailed),
        'missing-permissions': access === 'none',
        'limited-permissions': access === 'some',
        'recovery-code-pending': Boolean(pendingCode),
        'recovery-code-missing':
          !pendingCode &&
          !codeSaved &&
          Boolean(user && !user.hasRecoveryCode && user.count > 0),
      },
      dismissedAt,
    });
  }, []);

  useEffect(() => {
    refresh();
    browser.storage.onChanged.addListener(refresh);
    // Granting permissions elsewhere (e.g. in the settings) must hide the
    // missing-permissions message right away.
    browser.permissions.onAdded.addListener(refresh);
    browser.permissions.onRemoved.addListener(refresh);
    return () => {
      browser.storage.onChanged.removeListener(refresh);
      browser.permissions.onAdded.removeListener(refresh);
      browser.permissions.onRemoved.removeListener(refresh);
    };
  }, [refresh]);

  const messageId =
    local &&
    selectMessage(
      { ...local.active, 'remote-unavailable': !remoteAvailable },
      local.dismissedAt
    );
  if (!messageId) return null;
  const { text, tone, action } = messages[messageId];
  const aboutAccess =
    messageId === 'missing-permissions' || messageId === 'limited-permissions';

  const dismiss = async () => {
    await storage.sync.set('dismissedMessages', {
      ...(await storage.sync.get('dismissedMessages')),
      [messageId]: Date.now(),
    });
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
      <span>{safari && asked && aboutAccess ? safariAccessHelp : text}</span>
      {action && (
        <Button
          variant="link"
          className={cn(
            'h-fit p-0 text-xs',
            tone === 'error'
              ? 'text-destructive-foreground underline'
              : // Darker than the primary colour for contrast on grey.
                'font-medium text-rose-700'
          )}
          asChild={'to' in action}
          onClick={
            'onClick' in action
              ? async () => {
                  await action.onClick();
                  if (aboutAccess) setAsked(true);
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
