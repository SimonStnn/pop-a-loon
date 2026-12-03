import { z } from 'zod';

/**
 * Builds the confirmation schema for deleting an account. Named accounts must
 * retype their exact username; anonymous accounts (no username) must type
 * DELETE, since there is nothing else to confirm against.
 */
export function createDeleteUserSchema(username?: string) {
  return z.object({
    confirmation: z.string().superRefine((value, ctx) => {
      if (username) {
        if (value !== username) {
          ctx.addIssue({
            code: 'custom',
            message: `Enter your username "${username}" exactly to continue`,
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
