import { createDeleteUserSchema } from '@/popup/components/forms/deleteUserSchema';

const accepts = (username: string | undefined, confirmation: string) =>
  createDeleteUserSchema(username).safeParse({ confirmation }).success;

describe('createDeleteUserSchema', () => {
  describe('anonymous account (no username)', () => {
    test('accepts the literal DELETE confirmation', () => {
      expect(accepts(undefined, 'DELETE')).toBe(true);
    });

    test.each(['', 'delete', 'Delete', 'DELETE ', 'NOPE'])(
      'rejects %p',
      (confirmation) => {
        expect(accepts(undefined, confirmation)).toBe(false);
      }
    );
  });

  describe('named account', () => {
    test('accepts the exact username', () => {
      expect(accepts('BalloonPopper', 'BalloonPopper')).toBe(true);
    });

    test('reads the username through a getter at validation time', () => {
      let username: string | undefined;
      const schema = createDeleteUserSchema(() => username);
      expect(schema.safeParse({ confirmation: 'DELETE' }).success).toBe(true);

      username = 'BalloonPopper';
      expect(schema.safeParse({ confirmation: 'DELETE' }).success).toBe(false);
      expect(
        schema.safeParse({ confirmation: 'BalloonPopper' }).success
      ).toBe(true);
    });

    test.each(['', 'balloonpopper', 'BalloonPopper ', 'BalloonPopper1'])(
      'rejects %p',
      (confirmation) => {
        expect(accepts('BalloonPopper', confirmation)).toBe(false);
      }
    );
  });
});
