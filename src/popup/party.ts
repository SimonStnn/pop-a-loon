import type { Party, PartyMember } from '@/const';

export const PARTY_NAME_MAX_LENGTH = 24;

/**
 * Turns what a player typed or pasted into an invite code, or `null` when it is
 * not one. Accepts `LOON-7K3Q`, `loon7k3q`, `7k3q`, and a pasted invite text.
 */
export function normalizeInviteCode(input: string): string | null {
  const text = input.trim().toUpperCase();
  const match =
    text.match(/\bLOON-([A-Z0-9]{4})\b/) ??
    text.match(/^(?:LOON)?([A-Z0-9]{4})$/);
  return match ? `LOON-${match[1]}` : null;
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
  party: Pick<Party, 'name' | 'inviteCode'>,
  storeUrl: string
): string {
  return `Join my Pop-a-loon party "${party.name}"! Install Pop-a-loon, open the Party page and enter code ${party.inviteCode}: ${storeUrl}`;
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
 * What to tell the player when a party request fails. The backend explains
 * itself, for example a full party or the wait after leaving one.
 */
export function describePartyError(error: unknown): string {
  const { serverMessage } = (error ?? {}) as { serverMessage?: string };
  return serverMessage || "Couldn't reach Pop-a-loon. Try again.";
}

/** "3 days left", "5 hours left" or "Less than an hour left". */
export function formatSeasonRemaining(
  seasonEndsAt: string,
  now: Date = new Date()
): string {
  const hours = Math.floor(
    (new Date(seasonEndsAt).getTime() - now.getTime()) / 3_600_000
  );
  if (hours >= 48) return `${Math.floor(hours / 24)} days left`;
  if (hours >= 1) return `${hours} ${hours === 1 ? 'hour' : 'hours'} left`;
  return 'Less than an hour left';
}
