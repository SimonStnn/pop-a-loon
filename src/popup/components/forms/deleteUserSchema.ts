import { z } from 'zod';

/**
 * A username, or a getter for it. The getter keeps the schema stable while the
 * user profile loads asynchronously, since react-hook-form only reads the
 * resolver once.
 */
export type DeleteUserUsernameSource =
  | string
  | (() => string | undefined)
  | undefined;

/**
 * Builds the confirmation schema for deleting an account. Named accounts must
 * retype their exact username; anonymous accounts (no username) must type
 * DELETE, since there is nothing else to confirm against.
 */
export function createDeleteUserSchema(username?: DeleteUserUsernameSource) {
  const getUsername =
    typeof username === 'function' ? username : () => username;

  return z.object({
    confirmation: z.string().superRefine((value, ctx) => {
      const expected = getUsername();
      if (expected) {
        if (value !== expected) {
          ctx.addIssue({
            code: 'custom',
            message: `Enter your username "${expected}" exactly to continue`,
          });
        }
        return;
      }

      if (value !== 'DELETE') {
        ctx.addIssue({
          code: 'custom',
          message: 'Type DELETE in capital letters to continue',
        });
      }
    }),
  });
}
