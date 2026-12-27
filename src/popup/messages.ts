/** Messages the header can show, ordered from most to least important. */
export const MESSAGE_IDS = [
  'needs-recovery',
  'remote-unavailable',
  'setup-failed',
  // Ignoring this one can cost the user their account, so it goes first.
  'recovery-code-pending',
  'missing-permissions',
  'limited-permissions',
  'recovery-code-missing',
] as const;
export type MessageId = (typeof MESSAGE_IDS)[number];

/**
 * Reminders the user may hide for a while. Everything else describes something
 * that is currently broken and disappears by itself once it is resolved.
 */
export const DISMISSIBLE_MESSAGES: readonly MessageId[] = [
  'recovery-code-pending',
  // Only allowing some websites can be a deliberate choice.
  'limited-permissions',
  'recovery-code-missing',
];

/** A dismissed reminder returns after 30 days. */
export const DISMISS_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

/** Pick the most important active message the user has not dismissed. */
export function selectMessage(
  active: Record<MessageId, boolean>,
  dismissedAt: Partial<Record<MessageId, number>> = {},
  now = Date.now()
): MessageId | null {
  const isDismissed = (id: MessageId) => {
    const at = dismissedAt[id];
    return (
      DISMISSIBLE_MESSAGES.includes(id) &&
      at !== undefined &&
      now - at < DISMISS_DURATION_MS
    );
  };
  return MESSAGE_IDS.find((id) => active[id] && !isDismissed(id)) ?? null;
}
