import { Eye, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import log from '@/managers/log';
import {
  PARTY_EMOJIS,
  PARTY_NAME_MAX_LENGTH,
  describePartyError,
  formatTimeUntil,
  normalizeInviteCode,
  validatePartyName,
} from '@/popup/party';
import remote from '@/remote';
import { cn } from '@/utils';
import type { Party } from '@/const';

type NoPartyProps = {
  hasUsername: boolean;
  /** When the player may join again after leaving a party. */
  canJoinAt?: string | null;
  onParty: (party: Party | null) => void;
};

export default ({ hasUsername, canJoinAt, onParty }: NoPartyProps) => {
  const [mode, setMode] = useState<'choose' | 'create'>('choose');
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState<string>(PARTY_EMOJIS[0]);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const waitingToJoin =
    canJoinAt != null && new Date(canJoinAt).getTime() > Date.now();

  const run = async (request: () => Promise<{ party: Party | null }>) => {
    setBusy(true);
    setError(null);
    try {
      onParty((await request()).party);
    } catch (e) {
      log.error('Party request failed', e);
      setError(describePartyError(e));
    } finally {
      setBusy(false);
    }
  };

  const onCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const nameError = validatePartyName(name);
    if (nameError) return setError(nameError);
    run(() => remote.createParty(name.trim(), emoji));
  };

  const onJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const inviteCode = normalizeInviteCode(code);
    if (!inviteCode) return setError('Enter a code like LOON-7K3Q');
    run(() => remote.joinParty(inviteCode));
  };

  const intro = (
    <div className="flex flex-col items-center gap-1 py-2 text-center">
      <span className="text-3xl" aria-hidden>
        🎈🎈🎈
      </span>
      <h2 className="text-base font-semibold">Pop together with friends</h2>
      <p className="text-balance text-xs text-muted-foreground">
        Create a party, share the code and pop as a team. Your party's pops this
        week add up to one score.
      </p>
    </div>
  );

  if (!hasUsername) {
    return (
      <section className="flex flex-col gap-3">
        {intro}
        <p className="text-balance text-center text-sm">
          Party members see each other's usernames, so pick one first.
        </p>
        <Button asChild size="sm">
          <Link to="/settings">Set a username</Link>
        </Button>
      </section>
    );
  }

  const errorText = error && (
    <p role="alert" className="text-xs text-destructive">
      {error}
    </p>
  );

  if (mode === 'create') {
    return (
      <form className="flex flex-col gap-3" onSubmit={onCreate}>
        <h2 className="text-base font-semibold">Create a party</h2>
        <label className="flex flex-col gap-1 text-sm">
          Name
          <Input
            value={name}
            maxLength={PARTY_NAME_MAX_LENGTH}
            placeholder="Golden Guests"
            autoFocus
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
          />
        </label>
        <fieldset className="flex flex-col gap-1 text-sm">
          <legend className="mb-1">Emoji</legend>
          <div className="flex flex-wrap gap-1">
            {PARTY_EMOJIS.map((option) => (
              <button
                key={option}
                type="button"
                aria-label={`Use ${option}`}
                aria-pressed={emoji === option}
                onClick={() => setEmoji(option)}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-md border text-lg',
                  emoji === option
                    ? 'border-primary bg-accent'
                    : 'border-transparent hover:bg-accent'
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
        {errorText}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              setMode('choose');
              setError(null);
            }}
          >
            Back
          </Button>
          <Button type="submit" size="sm" className="flex-1" disabled={busy}>
            {busy && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            Create
          </Button>
        </div>
      </form>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      {intro}
      {waitingToJoin ? (
        <p className="text-balance text-center text-sm text-muted-foreground">
          You left a party recently. You can create or join a new one in{' '}
          {formatTimeUntil(canJoinAt!)}.
        </p>
      ) : (
        <>
          <Button size="sm" onClick={() => setMode('create')}>
            Create a party
          </Button>
          <form className="flex flex-col gap-1" onSubmit={onJoin}>
            <label
              htmlFor="party-code"
              className="text-xs text-muted-foreground"
            >
              Got a code from a friend?
            </label>
            <div className="flex gap-2">
              <Input
                id="party-code"
                value={code}
                placeholder="LOON-7K3Q"
                className="h-9 font-mono"
                autoComplete="off"
                onChange={(e) => {
                  setCode(e.target.value);
                  setError(null);
                }}
              />
              <Button type="submit" variant="outline" size="sm" disabled={busy}>
                {busy && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
                Join
              </Button>
            </div>
          </form>
          {errorText}
        </>
      )}
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <Eye size={12} className="shrink-0" />
        Members of your party can see your username.
      </p>
    </section>
  );
};
