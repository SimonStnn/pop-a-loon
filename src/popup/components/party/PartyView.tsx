import { Crown, Loader2, Pencil, RefreshCw, X } from 'lucide-react';
import React, { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import log from '@/managers/log';
import CopyInviteButton from '@/popup/components/party/CopyInviteButton';
import {
  PARTY_NAME_MAX_LENGTH,
  describeFeedItem,
  describePartyError,
  formatSeasonRemaining,
  formatTimeAgo,
  goalProgress,
  memberBarWidth,
  validatePartyName,
} from '@/popup/party';
import remote from '@/remote';
import { cn } from '@/utils';
import type { Party } from '@/const';

type PartyViewProps = {
  party: Party;
  /** The id of the player looking at the popup. */
  selfId: string;
  onParty: (party: Party | null) => void;
};

type ConfirmProps = {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onOpen?: () => void;
  /** Resolves to an error to show, or nothing when it worked. */
  onConfirm: () => Promise<string | void>;
  children?: ReactNode;
};

/** A dialog that runs `onConfirm` and shows its error, if any. */
const Confirm = (props: ConfirmProps) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onConfirm = async () => {
    setBusy(true);
    setError(null);
    try {
      const problem = await props.onConfirm();
      if (problem) setError(problem);
      else setOpen(false);
    } catch (e) {
      log.error('Party request failed', e);
      setError(describePartyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) props.onOpen?.();
        setOpen(next);
        setError(null);
      }}
    >
      <DialogTrigger asChild>{props.trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
          <DialogDescription>{props.description}</DialogDescription>
        </DialogHeader>
        {props.children}
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            size="sm"
            variant={props.destructive ? 'destructive' : 'default'}
            disabled={busy}
            onClick={onConfirm}
          >
            {busy && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            {props.confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ({ party, selfId, onParty }: PartyViewProps) => {
  const [name, setName] = useState(party.name);

  const isHost = party.hostId === selfId;
  const othersStay = party.members.length > 1;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="flex items-center gap-1 text-base font-semibold">
            <span className="truncate">{party.name}</span>
            {isHost && (
              <Confirm
                trigger={
                  <Button
                    variant="ghost"
                    className="h-6 w-6 shrink-0 p-0 text-muted-foreground"
                    aria-label="Rename party"
                  >
                    <Pencil size={12} />
                  </Button>
                }
                title="Rename party"
                description="Everyone in the party sees the new name."
                confirmLabel="Save"
                onOpen={() => setName(party.name)}
                onConfirm={async () => {
                  const nameError = validatePartyName(name);
                  if (nameError) return nameError;
                  onParty((await remote.renameParty(name.trim())).party);
                }}
              >
                <Input
                  value={name}
                  maxLength={PARTY_NAME_MAX_LENGTH}
                  aria-label="Party name"
                  onChange={(e) => setName(e.target.value)}
                />
              </Confirm>
            )}
          </h2>
          <p className="text-xs text-muted-foreground">
            {party.members.length} of {party.maxMembers} members
          </p>
        </div>
        <CopyInviteButton party={party} />
      </div>

      <div className="rounded-lg bg-secondary p-3">
        <p className="text-xs text-muted-foreground">Popped this week</p>
        <p className="text-3xl font-bold leading-tight">
          {party.seasonCount.toLocaleString('en-US')}
        </p>
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>
            {party.seasonGoal > 0 && party.seasonCount >= party.seasonGoal
              ? 'Weekly goal reached!'
              : `Weekly goal ${party.seasonGoal.toLocaleString('en-US')}`}
          </span>
          <span>{formatSeasonRemaining(party.seasonEndsAt)}</span>
        </div>
        <div
          className="mt-1 h-2 overflow-hidden rounded-full bg-background"
          role="progressbar"
          aria-label="Weekly goal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={goalProgress(party)}
        >
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${goalProgress(party)}%` }}
          />
        </div>
      </div>

      <TooltipProvider>
        <ul className="flex flex-col gap-2" aria-label="Members">
          {party.members.map((member) => {
            const isSelf = member.id === selfId;
            return (
              <li key={member.id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-1">
                    <span className={cn('truncate', isSelf && 'font-semibold')}>
                      {isSelf ? 'You' : member.username}
                    </span>
                    {member.id === party.hostId && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            tabIndex={0}
                            aria-label="Party host"
                            className="shrink-0 rounded-sm text-muted-foreground"
                          >
                            <Crown size={12} />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-56 text-xs">
                          Party host: can rename the party, remove members and
                          make a new invite code.
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {member.seasonCount.toLocaleString('en-US')}
                    {isHost && !isSelf && (
                      <Confirm
                        trigger={
                          <Button
                            variant="ghost"
                            className="h-5 w-5 p-0"
                            aria-label={`Remove ${member.username}`}
                          >
                            <X size={12} />
                          </Button>
                        }
                        title={`Remove ${member.username}?`}
                        description="Their pops this week stay with the party. They can only come back with an invite code."
                        confirmLabel="Remove"
                        destructive
                        onConfirm={async () => {
                          onParty(
                            (await remote.removePartyMember(member.id)).party
                          );
                        }}
                      />
                    )}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      // An opacity modifier like bg-primary/50 does nothing:
                      // the theme colors are plain CSS variables.
                      'bg-primary',
                      !isSelf && 'opacity-50'
                    )}
                    style={{
                      width: `${memberBarWidth(member, party.members)}%`,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </TooltipProvider>

      {party.feed.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-xs font-semibold text-muted-foreground">
            This week
          </h3>
          <ul className="flex flex-col gap-1 text-xs" aria-label="Party news">
            {party.feed.map((item, index) => (
              <li key={index} className="flex justify-between gap-2">
                <span className="truncate">{describeFeedItem(item)}</span>
                <span className="shrink-0 text-muted-foreground">
                  {formatTimeAgo(item.at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          Code <span className="font-mono">{party.inviteCode}</span>
          {isHost && (
            <Confirm
              trigger={
                <Button
                  variant="ghost"
                  className="h-5 w-5 p-0"
                  aria-label="New invite code"
                >
                  <RefreshCw size={12} />
                </Button>
              }
              title="Make a new invite code?"
              description="The current code stops working. Members stay in the party."
              confirmLabel="New code"
              onConfirm={async () => {
                onParty((await remote.rotatePartyCode()).party);
              }}
            />
          )}
        </span>
        <Confirm
          trigger={
            <Button variant="link" className="h-auto p-0 text-xs font-normal">
              Leave party
            </Button>
          }
          title="Leave this party?"
          description={
            othersStay
              ? `Your pops this week stay with the party.${isHost ? ' The member who joined first becomes host.' : ''} You can join a new party after 24 hours.`
              : "You're the last member, so the party is deleted. You can join a new party after 24 hours."
          }
          confirmLabel="Leave"
          destructive
          onConfirm={async () => {
            onParty((await remote.removePartyMember(selfId)).party);
          }}
        />
      </div>
    </section>
  );
};
