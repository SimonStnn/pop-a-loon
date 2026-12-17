import type { Party, PartyMember } from '@/const';

export const PARTY_NAME_MAX_LENGTH = 24;

/** Emoji a party can pick from. Kept short so the picker fits the popup. */
export const PARTY_EMOJIS = [
  '🎈',
  '🥇',
  '🎉',
  '🚀',
  '🔥',
  '🦄',
  '🐙',
  '🍕',
  '👻',
  '⭐',
] as const;

const INVITE_CODE_PATTERN = /^LOON-[A-Z0-9]{4}$/;

/**
 * Turns what a player typed or pasted into an invite code, or `null` when it is
 * not one. Accepts lower case, spaces, a missing dash, a missing `LOON-`
 * prefix, and a code inside a pasted invite text.
 */
export function normalizeInviteCode(input: string): string | null {
  const text = input.toUpperCase();
  const inText = text.match(/\bLOON-([A-Z0-9]{4})\b/);
  if (inText) return `LOON-${inText[1]}`;

  const compact = text.replace(/[^A-Z0-9]/g, '').replace(/^LOON/, '');
  const code = `LOON-${compact}`;
  return INVITE_CODE_PATTERN.test(code) ? code : null;
}

/** Error for a party name, or `null` when it is fine. */
export function validatePartyName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return 'Give your party a name';
  if (trimmed.length > PARTY_NAME_MAX_LENGTH)
    return `Use at most ${PARTY_NAME_MAX_LENGTH} characters`;
  return null;
}

/** The text a player sends to friends to invite them. */
export function buildPartyInviteText(
  party: Pick<Party, 'name' | 'emoji' | 'inviteCode'>,
  storeUrl: string
): string {
  return `Join my Pop-a-loon party ${party.emoji} ${party.name}! Install Pop-a-loon, open the Party page and enter code ${party.inviteCode}: ${storeUrl}`;
}

/** Members from most to fewest pops this season; the host first on a tie. */
export function sortMembers(members: PartyMember[]): PartyMember[] {
  return [...members].sort(
    (a, b) =>
      b.seasonCount - a.seasonCount ||
      Number(b.role === 'host') - Number(a.role === 'host') ||
      a.joinedAt.localeCompare(b.joinedAt)
  );
}

/**
 * Width of a member's bar, in percent of the member with the most pops. The
 * top member fills the bar, so even small parties show clear differences.
 */
export function memberBarWidth(
  member: PartyMember,
  members: PartyMember[]
): number {
  const top = Math.max(0, ...members.map((m) => m.seasonCount));
  if (top === 0) return 0;
  return Math.round((member.seasonCount / top) * 100);
}

/**
 * What to tell the player when a party request fails. Takes any thrown value;
 * a `RemoteRequestError` carries the status and the backend's own message.
 */
export function describePartyError(error: unknown): string {
  const { status, serverMessage } = (error ?? {}) as {
    status?: number;
    serverMessage?: string;
  };
  if (serverMessage) return serverMessage;
  switch (status) {
    case 404:
      return 'No party found with that code. Check it and try again.';
    case 409:
      return "You can't join this party right now. It may be full.";
    case 429:
      return 'Too many tries. Wait a moment and try again.';
    default:
      return "Couldn't reach Pop-a-loon. Try again.";
  }
}

/** "3 days", "5 hours" or "less than an hour" until `date`. */
export function formatTimeUntil(date: string, now: Date = new Date()): string {
  const hours = Math.floor(
    (new Date(date).getTime() - now.getTime()) / 3_600_000
  );
  if (hours >= 48) return `${Math.floor(hours / 24)} days`;
  if (hours >= 1) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  return 'less than an hour';
}

/** "3 days left", "5 hours left" or "Less than an hour left". */
export function formatSeasonRemaining(
  seasonEndsAt: string,
  now: Date = new Date()
): string {
  const remaining = formatTimeUntil(seasonEndsAt, now);
  return `${remaining[0].toUpperCase()}${remaining.slice(1)} left`;
}
