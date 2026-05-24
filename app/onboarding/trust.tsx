import { useRouter } from 'expo-router';
import React from 'react';

import { OnboardingShell } from '../../components/onboarding/Shell';
import { Text } from '../../components/Text';
import { space } from '../../lib/theme';

/** Screen 7 — The Trust Line. */
export default function Trust(): React.ReactElement {
  const router = useRouter();
  return (
    <OnboardingShell
      primary={{
        label: 'I understand',
        onPress: () => router.push('/onboarding/threshold'),
      }}
    >
      <Text
        variant="displayItalic"
        size={20}
        style={{ lineHeight: 32, marginBottom: space.lg }}
      >
        One promise.
      </Text>
      <Text variant="body" size={16} style={{ lineHeight: 26, marginBottom: space.lg }}>
        What you share with me stays between us — encrypted, never sold, never
        shown to anyone.
      </Text>
      <Text variant="body" size={16} style={{ lineHeight: 26 }}>
        And you can ask me to forget anything, any time. You can see and delete
        everything I remember, whenever you like.
      </Text>
    </OnboardingShell>
  );
}
