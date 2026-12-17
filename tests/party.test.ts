import {
  buildPartyInviteText,
  describePartyError,
  formatSeasonRemaining,
  formatTimeUntil,
  memberBarWidth,
  normalizeInviteCode,
  sortMembers,
  validatePartyName,
} from '@/popup/party';
import type { PartyMember } from '@/const';

const member = (
  id: string,
  seasonCount: number,
  role: PartyMember['role'] = 'member',
  joinedAt = '2026-12-14T00:00:00Z'
): PartyMember => ({ id, username: id, role, joinedAt, seasonCount });

describe('normalizeInviteCode', () => {
  test.each([
    ['LOON-7K3Q', 'LOON-7K3Q'],
    ['loon-7k3q', 'LOON-7K3Q'],
    ['  LOON 7K3Q ', 'LOON-7K3Q'],
    ['loon7k3q', 'LOON-7K3Q'],
    ['7k3q', 'LOON-7K3Q'],
    [
      'Join my Pop-a-loon party 🥇 Golden Guests! Install Pop-a-loon, open the Party page and enter code LOON-7K3Q: https://example.com',
      'LOON-7K3Q',
    ],
  ])('reads %p as %p', (input, expected) => {
    expect(normalizeInviteCode(input)).toBe(expected);
  });

  test.each(['', 'LOON', 'LOON-7K3', 'LOON-7K3QX', 'hello there'])(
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
      { name: 'Golden Guests', emoji: '🥇', inviteCode: 'LOON-7K3Q' },
      'https://store.example'
    );
    expect(text).toContain('🥇 Golden Guests');
    expect(text).toContain('LOON-7K3Q');
    expect(text).toContain('https://store.example');
  });

  test('can be pasted back into the join field', () => {
    const text = buildPartyInviteText(
      { name: 'LOON TEAM', emoji: '🎈', inviteCode: 'LOON-AB12' },
      'https://store.example'
    );
    expect(normalizeInviteCode(text)).toBe('LOON-AB12');
  });
});

describe('sortMembers', () => {
  test('orders by pops, then host, then who joined first', () => {
    const sorted = sortMembers([
      member('late', 5, 'member', '2026-12-16T00:00:00Z'),
      member('top', 9),
      member('early', 5, 'member', '2026-12-15T00:00:00Z'),
      member('host', 5, 'host', '2026-12-17T00:00:00Z'),
    ]);
    expect(sorted.map((m) => m.id)).toEqual(['top', 'host', 'early', 'late']);
  });

  test('does not change the original list', () => {
    const members = [member('a', 1), member('b', 2)];
    sortMembers(members);
    expect(members.map((m) => m.id)).toEqual(['a', 'b']);
  });
});

describe('memberBarWidth', () => {
  test('is relative to the member with the most pops', () => {
    const members = [member('a', 200), member('b', 50)];
    expect(memberBarWidth(members[0], members)).toBe(100);
    expect(memberBarWidth(members[1], members)).toBe(25);
  });

  test('is 0 when nobody popped anything', () => {
    const members = [member('a', 0), member('b', 0)];
    expect(memberBarWidth(members[0], members)).toBe(0);
  });
});

describe('formatTimeUntil', () => {
  const now = new Date('2026-12-18T12:00:00Z');

  test.each([
    ['2026-12-21T12:00:00Z', '3 days'],
    ['2026-12-20T12:00:00Z', '2 days'],
    ['2026-12-19T11:00:00Z', '23 hours'],
    ['2026-12-18T13:00:00Z', '1 hour'],
    ['2026-12-18T12:30:00Z', 'less than an hour'],
    ['2026-12-18T11:00:00Z', 'less than an hour'],
  ])('until %p is %p', (date, expected) => {
    expect(formatTimeUntil(date, now)).toBe(expected);
  });

  test('formatSeasonRemaining starts with a capital', () => {
    expect(formatSeasonRemaining('2026-12-18T12:30:00Z', now)).toBe(
      'Less than an hour left'
    );
    expect(formatSeasonRemaining('2026-12-21T12:00:00Z', now)).toBe(
      '3 days left'
    );
  });
});

describe('describePartyError', () => {
  test("prefers the backend's own message", () => {
    expect(
      describePartyError({ status: 409, serverMessage: 'This party is full' })
    ).toBe('This party is full');
  });

  test('explains common statuses', () => {
    expect(describePartyError({ status: 404 })).toMatch(/no party/i);
    expect(describePartyError({ status: 409 })).toMatch(/full/i);
  });

  test('falls back for anything else', () => {
    expect(describePartyError(new Error('offline'))).toMatch(/try again/i);
    expect(describePartyError(undefined)).toMatch(/try again/i);
  });
});
