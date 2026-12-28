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

/** Links that open a chat or mail app with the message filled in. */
export function buildShareLinks(message: string, storeUrl: string) {
  const text = encodeURIComponent(message);
  // Telegram wants the link apart, and would otherwise show it twice.
  const withoutUrl = message.replace(storeUrl, '').replace(/[\s:]+$/, '');
  return {
    whatsapp: `https://wa.me/?text=${text}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(storeUrl)}&text=${encodeURIComponent(withoutUrl)}`,
    email: `mailto:?subject=${encodeURIComponent('Join my Pop-a-loon party')}&body=${text}`,
  };
}

/**
 * Colors for party members. No yellow: gold is kept for a reached goal. At
 * least as many as the biggest party, or two members have to share a color.
 */
export const MEMBER_COLORS = [
  '#e11d48', // rose
  '#fb923c', // orange
  '#a3d65c', // green
  '#2dd4bf', // teal
  '#60a5fa', // blue
  '#4338ca', // indigo
  '#a78bfa', // violet
  '#e879f9', // pink
];

/**
 * Gives every member a color based on their id, so everyone in the party sees
 * the same colors. When a color is taken, the member who joined later gets the
 * next free one: a newcomer never changes the color of someone else.
 *
 * @param members In the order they joined, as the backend sends them.
 */
export function assignMemberColors(
  members: Pick<PartyMember, 'id'>[]
): Record<string, string> {
  const colors: Record<string, string> = {};
  let free = [...MEMBER_COLORS];
  for (const { id } of members) {
    if (free.length === 0) free = [...MEMBER_COLORS];
    let hash = 0;
    for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    let index = hash % MEMBER_COLORS.length;
    while (!free.includes(MEMBER_COLORS[index]))
      index = (index + 1) % MEMBER_COLORS.length;
    colors[id] = MEMBER_COLORS[index];
    free = free.filter((color) => color !== colors[id]);
  }
  return colors;
}

/** Pops this season by players who have left the party since. */
export function formerMembersCount(
  party: Pick<Party, 'seasonCount' | 'members'>
): number {
  const current = party.members.reduce((sum, m) => sum + m.seasonCount, 0);
  return Math.max(0, party.seasonCount - current);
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
