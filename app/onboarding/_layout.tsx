import { Stack } from 'expo-router';
import React from 'react';

import { Cosmos } from '../../components/Cosmos';
import { OnboardingStateProvider } from '../../lib/OnboardingState';

/**
 * Onboarding stack. All screens share the Cosmos background and an in-memory
 * answer store. Each screen pushes the next; users can always go back.
 */
export default function OnboardingLayout(): React.ReactElement {
  return (
    <OnboardingStateProvider>
      <Cosmos>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
            animation: 'fade',
            gestureEnabled: false,
          }}
        />
      </Cosmos>
    </OnboardingStateProvider>
  );
}
