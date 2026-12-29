import storage from '@/managers/storage';
import { sendMessage } from '@/utils';

/**
 * Nothing may be sent to the server before the player agreed. Someone who
 * already has an account keeps playing, also when their account needs recovery.
 */
export const needsConsent = async (): Promise<boolean> =>
  !(await storage.sync.get('consentedAt')) &&
  !(await storage.sync.get('accountInitialized')) &&
  !(await storage.sync.get('token'));

/**
 * Remember that the player agreed and let the background create the account.
 * Resolves to whether that worked. If not, the background tries again later.
 */
export const giveConsent = async (): Promise<boolean> => {
  await storage.sync.set('consentedAt', Date.now());
  return Boolean(await sendMessage({ action: 'consentGiven' }));
};
