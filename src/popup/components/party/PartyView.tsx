import {
  Check,
  ChevronDown,
  Copy,
  Loader2,
  LogOut,
  LucideIcon,
  Pencil,
  RefreshCw,
  Share2,
  Users,
} from 'lucide-react';
import React, { ReactNode, useRef, useState } from 'react';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import log from '@/managers/log';
import ShareInviteDialog from '@/popup/components/party/ShareInviteDialog';
import WeeklyGoal from '@/popup/components/party/WeeklyGoal';
import { useCopy } from '@/popup/hooks/useCopy';
import {
  PARTY_NAME_MAX_LENGTH,
  describeFeedItem,
  describePartyError,
  formatTimeAgo,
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
  /** Opens the dialog. Without it, `open` and `onOpenChange` do. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Gets the focus back when a dialog without a trigger closes. */
  returnFocus?: React.RefObject<HTMLElement>;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  /** Resolves to an error to show, or nothing when it worked. */
  onConfirm: () => Promise<string | void>;
  children?: ReactNode;
};

/** A dialog that runs `onConfirm` and shows its error, if any. */
const Confirm = (props: ConfirmProps) => {
  const [ownOpen, setOwnOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = props.open ?? ownOpen;
  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    props.onOpenChange?.(next);
    setError(null);
  };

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
    // Stays open while busy: closing it would hide an error, and the finished
    // request would close whichever dialog is open by then.
    <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      {props.trigger && <DialogTrigger asChild>{props.trigger}</DialogTrigger>}
      <DialogContent
        onCloseAutoFocus={() => props.returnFocus?.current?.focus()}
      >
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

const MenuItem = (props: {
  icon: LucideIcon;
  label: string;
  destructive?: boolean;
  onClick: () => void;
}) => (
  <Button
    variant="ghost"
    size="xs"
    className={cn(
      'w-full justify-start gap-2 font-normal',
      props.destructive && 'text-destructive hover:text-destructive'
    )}
    onClick={props.onClick}
  >
    <props.icon size={14} />
    <span aria-live="polite">{props.label}</span>
  </Button>
);

type OpenDialog = 'share' | 'rename' | 'members' | 'code' | 'leave';

export default ({ party, selfId, onParty }: PartyViewProps) => {
  const [name, setName] = useState(party.name);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const codeCopy = useCopy();
  const menuButton = useRef<HTMLButtonElement>(null);

  const isHost = party.hostId === selfId;
  const othersStay = party.members.length > 1;

  const openDialog = (next: OpenDialog) => {
    setMenuOpen(false);
    setDialog(next);
  };
  const dialogProps = (which: OpenDialog) => ({
    open: dialog === which,
    onOpenChange: (open: boolean) => setDialog(open ? which : null),
  });

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold">{party.name}</h2>
          <p className="text-xs text-muted-foreground">
            {party.members.length} of {party.maxMembers} members · Code{' '}
            <span className="font-mono">{party.inviteCode}</span>
          </p>
        </div>
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger asChild>
            <Button
              ref={menuButton}
              variant="outline"
              size="xs"
              className="shrink-0 gap-1"
            >
              Actions
              <ChevronDown size={12} />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-44 p-1"
            aria-label="Party actions"
            // A dialog that the menu opened takes the focus itself.
            onCloseAutoFocus={(e) => dialog && e.preventDefault()}
          >
            <MenuItem
              icon={Share2}
              label="Share invite"
              onClick={() => openDialog('share')}
            />
            {/* The menu stays open to show that it worked. */}
            <MenuItem
              icon={codeCopy.status === 'copied' ? Check : Copy}
              label={
                {
                  idle: 'Copy code',
                  copied: 'Code copied',
                  failed: 'Try again',
                }[codeCopy.status]
              }
              onClick={() => codeCopy.copy(party.inviteCode)}
            />
            {isHost && (
              <>
                <MenuItem
                  icon={RefreshCw}
                  label="New invite code"
                  onClick={() => openDialog('code')}
                />
                <MenuItem
                  icon={Pencil}
                  label="Rename party"
                  onClick={() => {
                    setName(party.name);
                    openDialog('rename');
                  }}
                />
                {othersStay && (
                  <MenuItem
                    icon={Users}
                    label="Manage members"
                    onClick={() => openDialog('members')}
                  />
                )}
              </>
            )}
            <Separator className="my-1" />
            <MenuItem
              icon={LogOut}
              label="Leave party"
              destructive
              onClick={() => openDialog('leave')}
            />
          </PopoverContent>
        </Popover>
      </div>

      <WeeklyGoal party={party} selfId={selfId} />

      {party.feed.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-xs font-semibold text-muted-foreground">
            This week
          </h3>
          {/* Shows about four lines; the half line hints that it scrolls. The
              scrollbar sits in the page margin, so the times stay aligned.
              Radix wraps the content in a table, which would break truncate. */}
          <ScrollArea
            type="auto"
            className="-mr-4"
            viewportClassName="max-h-[5.5rem] [&>div]:!block"
          >
            <ul
              className="flex flex-col gap-1 pr-4 text-xs"
              aria-label="Party news"
            >
              {party.feed.map((item, index) => (
                <li key={index} className="flex justify-between gap-2">
                  <span className="truncate">{describeFeedItem(item)}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {formatTimeAgo(item.at)}
                  </span>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </section>
      )}

      <ShareInviteDialog
        {...dialogProps('share')}
        party={party}
        returnFocus={menuButton}
      />

      <Confirm
        {...dialogProps('rename')}
        returnFocus={menuButton}
        title="Rename party"
        description="Everyone in the party sees the new name."
        confirmLabel="Save"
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

      <Confirm
        {...dialogProps('code')}
        returnFocus={menuButton}
        title="Make a new invite code?"
        description="The current code stops working. Members stay in the party."
        confirmLabel="New code"
        onConfirm={async () => {
          onParty((await remote.rotatePartyCode()).party);
        }}
      />

      <Dialog {...dialogProps('members')}>
        <DialogContent onCloseAutoFocus={() => menuButton.current?.focus()}>
          <DialogHeader>
            <DialogTitle>Manage members</DialogTitle>
            <DialogDescription>
              Someone you remove can only come back with an invite code.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-1 text-sm">
            {party.members
              .filter((member) => member.id !== selfId)
              .map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate">{member.username}</span>
                  <Confirm
                    trigger={
                      <Button
                        variant="outline"
                        size="xs"
                        aria-label={`Remove ${member.username}`}
                      >
                        Remove
                      </Button>
                    }
                    title={`Remove ${member.username}?`}
                    description="Their pops this week stay with the party. They can only come back with an invite code."
                    confirmLabel="Remove"
                    destructive
                    onConfirm={async () => {
                      const { party: next } = await remote.removePartyMember(
                        member.id
                      );
                      onParty(next);
                      // Nobody left to manage.
                      if (next?.members.length === 1) setDialog(null);
                    }}
                  />
                </li>
              ))}
          </ul>
        </DialogContent>
      </Dialog>

      <Confirm
        {...dialogProps('leave')}
        returnFocus={menuButton}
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
    </section>
  );
};
