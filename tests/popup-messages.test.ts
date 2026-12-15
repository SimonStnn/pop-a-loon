import { MESSAGE_IDS, selectMessage, type MessageId } from '@/popup/messages';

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
      selectMessage(active('recovery-code-missing'), ['recovery-code-missing'])
    ).toBeNull();
  });

  test('a dismissed reminder does not hide another one', () => {
    expect(
      selectMessage(active('recovery-code-pending'), ['recovery-code-missing'])
    ).toBe('recovery-code-pending');
  });

  test('never hides a problem', () => {
    expect(selectMessage(active('setup-failed'), ['setup-failed'])).toBe(
      'setup-failed'
    );
  });
});
