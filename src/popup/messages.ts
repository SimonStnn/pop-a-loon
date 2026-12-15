/** Messages the header can show, ordered from most to least important. */
export const MESSAGE_IDS = [
  'needs-recovery',
  'remote-unavailable',
  'setup-failed',
  'missing-permissions',
  'recovery-code-pending',
  'recovery-code-missing',
] as const;
export type MessageId = (typeof MESSAGE_IDS)[number];

/**
 * Reminders the user may hide. Everything else describes something that is
 * currently broken and disappears by itself once it is resolved.
 */
export const DISMISSIBLE_MESSAGES: readonly MessageId[] = [
  'recovery-code-pending',
  'recovery-code-missing',
];

/** Pick the most important active message the user has not dismissed. */
export function selectMessage(
  active: Record<MessageId, boolean>,
  dismissed: readonly MessageId[] = []
): MessageId | null {
  return (
    MESSAGE_IDS.find(
      (id) =>
        active[id] &&
        !(DISMISSIBLE_MESSAGES.includes(id) && dismissed.includes(id))
    ) ?? null
  );
}
