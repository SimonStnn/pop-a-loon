import {
  DISMISS_DURATION_MS,
  MESSAGE_IDS,
  selectMessage,
  type MessageId,
} from '@/popup/messages';

const active = (...ids: MessageId[]) =>
  Object.fromEntries(MESSAGE_IDS.map((id) => [id, ids.includes(id)])) as Record<
    MessageId,
    boolean
  >;

describe('selectMessage', () => {
  test('shows nothing when nothing is wrong', () => {
    expect(selectMessage(active())).toBeNull();
  });

  test('shows problems before reminders', () => {
    expect(
      selectMessage(active('recovery-code-missing', 'remote-unavailable'))
    ).toBe('remote-unavailable');
  });

  test('hides dismissed reminders', () => {
    expect(
      selectMessage(active('recovery-code-missing'), {
        'recovery-code-missing': Date.now(),
      })
    ).toBeNull();
  });

  test('brings a dismissed reminder back after 30 days', () => {
    const select = (now: number) =>
      selectMessage(
        active('recovery-code-missing'),
        { 'recovery-code-missing': 1000 },
        now
      );
    expect(select(1000 + DISMISS_DURATION_MS - 1)).toBeNull();
    expect(select(1000 + DISMISS_DURATION_MS)).toBe('recovery-code-missing');
  });

  test('missing permissions do not hide an unsaved recovery code', () => {
    expect(
      selectMessage(active('missing-permissions', 'recovery-code-pending'))
    ).toBe('recovery-code-pending');
  });

  test('a dismissed reminder does not hide another one', () => {
    expect(
      selectMessage(active('recovery-code-pending'), {
        'recovery-code-missing': Date.now(),
      })
    ).toBe('recovery-code-pending');
  });

  test('access to some websites can be a choice, no access never is', () => {
    const dismissed = {
      'limited-permissions': Date.now(),
      'missing-permissions': Date.now(),
    };
    expect(selectMessage(active('limited-permissions'), dismissed)).toBeNull();
    expect(selectMessage(active('missing-permissions'), dismissed)).toBe(
      'missing-permissions'
    );
  });

  test('never hides a problem', () => {
    expect(
      selectMessage(active('setup-failed'), { 'setup-failed': Date.now() })
    ).toBe('setup-failed');
  });
});
