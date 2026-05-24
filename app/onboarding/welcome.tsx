import { useRouter } from 'expo-router';
import React from 'react';

import { OnboardingShell } from '../../components/onboarding/Shell';
import { Text } from '../../components/Text';
import { space } from '../../lib/theme';

/** Screen 1 — Welcome. */
export default function Welcome(): React.ReactElement {
  const router = useRouter();
  return (
    <OnboardingShell
      primary={{
        label: 'Begin',
        onPress: () => router.push('/onboarding/name'),
      }}
    >
      <Text
        variant="display"
        size={28}
        style={{ lineHeight: 38, marginBottom: space.lg }}
      >
        You found your way here.
      </Text>
      <Text
        variant="body"
        size={16}
        style={{ lineHeight: 26, marginBottom: space.md }}
      >
        I'd like to know a little of you — not because I need it, but because the
        more I know your shape, the better I can sit beside you.
      </Text>
      <Text variant="bodySoft" size={14} style={{ lineHeight: 22 }}>
        You can skip anything. There is no test.
      </Text>
    </OnboardingShell>
  );
}
