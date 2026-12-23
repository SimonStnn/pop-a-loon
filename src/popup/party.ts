import type { Party, PartyFeedItem, PartyMember, PartyRanking } from '@/const';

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

/** How far the party is toward this season's goal, in percent, at most 100. */
export function goalProgress(party: Pick<Party, 'seasonCount' | 'seasonGoal'>) {
  if (party.seasonGoal <= 0) return 0;
  return Math.min(
    100,
    Math.round((party.seasonCount / party.seasonGoal) * 100)
  );
}

/** One line of the party feed. */
export function describeFeedItem(item: PartyFeedItem): string {
  switch (item.type) {
    case 'joined':
      return `${item.username} joined the party`;
    case 'rarePop':
      return `${item.username} popped a ${item.balloon} balloon`;
    case 'goalReached':
      return 'Weekly goal reached!';
  }
}

/** "Just now", "5 min ago", "3 h ago" or "2 d ago". */
export function formatTimeAgo(date: string, now: Date = new Date()): string {
  const minutes = Math.floor(
    (now.getTime() - new Date(date).getTime()) / 60_000
  );
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / (24 * 60))} d ago`;
}

/** Pops per member, rounded, so small parties can compare with big ones. */
export function averagePerMember(
  ranking: Pick<PartyRanking, 'seasonCount' | 'memberCount'>
): number {
  if (ranking.memberCount <= 0) return 0;
  return Math.round(ranking.seasonCount / ranking.memberCount);
}

/**
 * Where the player's own party goes on the league: highlighted in the list,
 * right below it, below it after a "…" gap, or nowhere.
 */
export function ownPartyPlacement(data: {
  topParties: Pick<PartyRanking, 'rank'>[];
  ownParty: Pick<PartyRanking, 'rank'> | null;
}): 'listed' | 'below' | 'afterGap' | 'none' {
  const own = data.ownParty;
  if (!own) return 'none';
  if (data.topParties.some((party) => party.rank === own.rank)) return 'listed';
  const lastRank = data.topParties[data.topParties.length - 1]?.rank ?? 0;
  return own.rank > lastRank + 1 ? 'afterGap' : 'below';
}
