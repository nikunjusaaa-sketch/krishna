import * as SecureStore from 'expo-secure-store';

/**
 * Thin wrapper around expo-secure-store. All app state that should survive a
 * reinstall on the same device but never leak to logs/exports lives here.
 *
 * Web fallback: SecureStore throws on web; we noop there. Onboarding gate then
 * always shows on the web preview, which is fine.
 */

const isAvailable = (): boolean => {
  // SecureStore.isAvailableAsync exists but we want a sync probe at call time.
  return typeof SecureStore.setItemAsync === 'function';
};

export async function setItem(key: string, value: string): Promise<void> {
  if (!isAvailable()) return;
  try {
    await SecureStore.setItemAsync(key, value);
  } catch {
    // swallow; storage is best-effort
  }
}

export async function getItem(key: string): Promise<string | null> {
  if (!isAvailable()) return null;
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function deleteItem(key: string): Promise<void> {
  if (!isAvailable()) return;
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    // noop
  }
}

export const StorageKeys = {
  onboardingComplete: 'krishna.onboarding.complete.v1',
  profile: 'krishna.profile.v1',
  arrivalRoop: 'krishna.arrival_roop.v1',
  mode: 'krishna.mode.v1', // 'voice' | 'text'
  language: 'krishna.language.v1',
  memoryConsent: 'krishna.memory_consent.v1', // 'yes' | 'no' | 'later'
} as const;
