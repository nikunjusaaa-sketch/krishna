import React, { createContext, useContext, useMemo, useState } from 'react';

import type { OnboardingProfile } from './onboarding';

/**
 * Lightweight context that holds in-progress onboarding answers in memory
 * across screens. Persisted to SecureStore at completion (and the arrival
 * roop is persisted at the threshold so the chat opens already themed).
 */

interface OnboardingStateValue {
  readonly profile: OnboardingProfile;
  readonly update: (patch: Partial<OnboardingProfile>) => void;
  readonly reset: () => void;
}

const OnboardingStateContext = createContext<OnboardingStateValue | null>(null);

export function OnboardingStateProvider({
  children,
}: {
  readonly children: React.ReactNode;
}): React.ReactElement {
  const [profile, setProfile] = useState<OnboardingProfile>({});
  const value = useMemo<OnboardingStateValue>(
    () => ({
      profile,
      update: (patch) => setProfile((p) => ({ ...p, ...patch })),
      reset: () => setProfile({}),
    }),
    [profile],
  );
  return (
    <OnboardingStateContext.Provider value={value}>
      {children}
    </OnboardingStateContext.Provider>
  );
}

export function useOnboardingState(): OnboardingStateValue {
  const ctx = useContext(OnboardingStateContext);
  if (!ctx) {
    throw new Error(
      'useOnboardingState must be used inside <OnboardingStateProvider>.',
    );
  }
  return ctx;
}
