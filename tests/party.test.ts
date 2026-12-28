import {
  MEMBER_COLORS,
  assignMemberColors,
  averagePerMember,
  buildPartyInviteText,
  buildShareLinks,
  describeFeedItem,
  formatTimeAgo,
  formerMembersCount,
  goalProgress,
  ownPartyPlacement,
  describePartyError,
  formatSeasonRemaining,
  normalizeInviteCode,
  validatePartyName,
} from '@/popup/party';
import type { PartyMember } from '@/const';

const member = (id: string, seasonCount: number): PartyMember => ({
  id,
  username: id,
  seasonCount,
});

describe('normalizeInviteCode', () => {
  test.each([
    ['LOON-7K3Q', 'LOON-7K3Q'],
    ['loon-7k3q', 'LOON-7K3Q'],
    ['  LOON-7K3Q ', 'LOON-7K3Q'],
    ['loon7k3q', 'LOON-7K3Q'],
    ['7k3q', 'LOON-7K3Q'],
    [
      'Join my Pop-a-loon party "Golden Guests"! Install Pop-a-loon, open the Party page and enter code LOON-7K3Q: https://example.com',
      'LOON-7K3Q',
    ],
  ])('reads %p as %p', (input, expected) => {
    expect(normalizeInviteCode(input)).toBe(expected);
  });

  test.each(['', 'LOON-7K3', 'LOON-7K3QX', 'hello there'])(
    'rejects %p',
    (input) => {
      expect(normalizeInviteCode(input)).toBeNull();
    }
  );
});

describe('validatePartyName', () => {
  test('accepts a normal name', () => {
    expect(validatePartyName('Golden Guests')).toBeNull();
  });

  test('rejects an empty or blank name', () => {
    expect(validatePartyName('')).not.toBeNull();
    expect(validatePartyName('   ')).not.toBeNull();
  });

  test('rejects a name over 24 characters', () => {
    expect(validatePartyName('a'.repeat(24))).toBeNull();
    expect(validatePartyName('a'.repeat(25))).not.toBeNull();
  });
});

describe('buildPartyInviteText', () => {
  test('holds the party, the code and the store link', () => {
    const text = buildPartyInviteText(
      { name: 'Golden Guests', inviteCode: 'LOON-7K3Q' },
      'https://store.example'
    );
    expect(text).toContain('Golden Guests');
    expect(text).toContain('LOON-7K3Q');
    expect(text).toContain('https://store.example');
  });

  test('can be pasted back into the join field', () => {
    const text = buildPartyInviteText(
      { name: 'LOON TEAM', inviteCode: 'LOON-AB12' },
      'https://store.example'
    );
    expect(normalizeInviteCode(text)).toBe('LOON-AB12');
  });
});

describe('buildShareLinks', () => {
  const url = 'https://store.example/a';
  const message = buildPartyInviteText(
    { name: 'Tom & Jerry #1?', inviteCode: 'LOON-7K3Q' },
    url
  );
  const links = buildShareLinks(message, url);

  test('carries the whole message, also with special characters', () => {
    expect(new URL(links.whatsapp).searchParams.get('text')).toBe(message);
    expect(new URL(links.email).searchParams.get('body')).toBe(message);
  });

  test('gives Telegram the link apart from the text', () => {
    const { searchParams } = new URL(links.telegram);
    expect(searchParams.get('url')).toBe(url);
    expect(searchParams.get('text')).toMatch(/Tom & Jerry #1\?.*LOON-7K3Q$/);
  });
});

describe('assignMemberColors', () => {
  const ids = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      id: `6623b79f2fc0a498832e99${i.toString(16).padStart(2, '0')}`,
    }));

  test('never gives two members of a party the same color', () => {
    // Many different full parties, so colors collide in every way.
    const all = ids(200);
    for (let i = 0; i + MEMBER_COLORS.length <= all.length; i++) {
      const members = all.slice(i, i + MEMBER_COLORS.length);
      const colors = Object.values(assignMemberColors(members));
      expect(new Set(colors).size).toBe(MEMBER_COLORS.length);
    }
  });

  test('a newcomer never changes the color of others', () => {
    const members = ids(MEMBER_COLORS.length);
    for (let i = 1; i < members.length; i++) {
      const before = assignMemberColors(members.slice(0, i));
      const after = assignMemberColors(members.slice(0, i + 1));
      expect(after).toMatchObject(before);
    }
  });

  test('uses every color across players', () => {
    const colors = ids(200).map(
      (member) => assignMemberColors([member])[member.id]
    );
    expect(new Set(colors).size).toBe(MEMBER_COLORS.length);
  });

  test('reuses colors when there are more members than colors', () => {
    const members = ids(MEMBER_COLORS.length + 3);
    const colors = Object.values(assignMemberColors(members));
    expect(colors).toHaveLength(members.length);
    expect(colors.every((color) => MEMBER_COLORS.includes(color))).toBe(true);
  });
});

describe('formerMembersCount', () => {
  test('is what the current members did not pop', () => {
    const members = [member('a', 200), member('b', 50)];
    expect(formerMembersCount({ seasonCount: 300, members })).toBe(50);
    expect(formerMembersCount({ seasonCount: 250, members })).toBe(0);
  });

  test('is never negative', () => {
    const members = [member('a', 10)];
    expect(formerMembersCount({ seasonCount: 9, members })).toBe(0);
  });
});

describe('formatSeasonRemaining', () => {
  const now = new Date('2026-12-18T12:00:00Z');

  test.each([
    ['2026-12-21T12:00:00Z', '3 days left'],
    ['2026-12-20T12:00:00Z', '2 days left'],
    ['2026-12-19T11:00:00Z', '23 hours left'],
    ['2026-12-18T13:00:00Z', '1 hour left'],
    ['2026-12-18T12:30:00Z', 'Less than an hour left'],
    ['2026-12-18T11:00:00Z', 'Less than an hour left'],
  ])('until %p is %p', (date, expected) => {
    expect(formatSeasonRemaining(date, now)).toBe(expected);
  });
});

describe('describePartyError', () => {
  test("shows the backend's own message", () => {
    expect(
      describePartyError({ status: 409, serverMessage: 'This party is full' })
    ).toBe('This party is full');
  });

  test('falls back when there is none', () => {
    expect(describePartyError(new Error('offline'))).toMatch(/try again/i);
    expect(describePartyError(undefined)).toMatch(/try again/i);
  });
});

describe('goalProgress', () => {
  test('is the share of the goal, at most 100', () => {
    expect(goalProgress({ seasonCount: 150, seasonGoal: 600 })).toBe(25);
    expect(goalProgress({ seasonCount: 900, seasonGoal: 600 })).toBe(100);
  });

  test('is 0 without a goal', () => {
    expect(goalProgress({ seasonCount: 10, seasonGoal: 0 })).toBe(0);
  });
});

describe('describeFeedItem', () => {
  test.each([
    [{ type: 'joined', username: 'Sam', at: '' }, 'Sam joined the party'],
    [
      { type: 'rarePop', username: 'Lien', balloon: 'gold', at: '' },
      'Lien popped a gold balloon',
    ],
    [{ type: 'goalReached', at: '' }, 'Weekly goal reached!'],
  ] as const)('%p reads %p', (item, expected) => {
    expect(describeFeedItem(item)).toBe(expected);
  });
});

describe('formatTimeAgo', () => {
  const now = new Date('2026-12-18T12:00:00Z');

  test.each([
    ['2026-12-18T11:59:30Z', 'Just now'],
    ['2026-12-18T11:55:00Z', '5 min ago'],
    ['2026-12-18T09:00:00Z', '3 h ago'],
    ['2026-12-16T12:00:00Z', '2 d ago'],
    ['2026-12-18T11:00:00Z', '1 h ago'],
    ['2026-12-17T12:00:00Z', '1 d ago'],
    // A clock running behind the server.
    ['2026-12-18T12:05:00Z', 'Just now'],
  ])('%p is %p', (date, expected) => {
    expect(formatTimeAgo(date, now)).toBe(expected);
  });
});

describe('averagePerMember', () => {
  test('rounds pops per member', () => {
    expect(averagePerMember({ seasonCount: 1090, memberCount: 3 })).toBe(363);
  });

  test('is 0 for an empty party', () => {
    expect(averagePerMember({ seasonCount: 10, memberCount: 0 })).toBe(0);
  });
});

describe('ownPartyPlacement', () => {
  const top = (count: number) =>
    Array.from({ length: count }, (_, i) => ({ rank: i + 1 }));

  test.each([
    ['none', { topParties: top(3), ownParty: null }],
    ['listed', { topParties: top(3), ownParty: { rank: 2 } }],
    ['below', { topParties: top(3), ownParty: { rank: 4 } }],
    ['below', { topParties: top(0), ownParty: { rank: 1 } }],
    ['afterGap', { topParties: top(10), ownParty: { rank: 12 } }],
  ] as const)('is %p for %j', (expected, data) => {
    expect(ownPartyPlacement(data)).toBe(expected);
  });
});
