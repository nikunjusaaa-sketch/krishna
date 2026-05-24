import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Glass } from '../../components/Glass';
import { OnboardingShell } from '../../components/onboarding/Shell';
import { Text } from '../../components/Text';
import { detectCrisis } from '../../lib/crisis';
import {
  HEART_LABELS,
  HEART_STATES,
  type HeartState,
} from '../../lib/onboarding';
import { useOnboardingState } from '../../lib/OnboardingState';
import { useTheme } from '../../lib/ThemeProvider';
import { fonts, palette, radii, space } from '../../lib/theme';

/**
 * Screen 4 — How is your heart? Selects the arrival roop. Crisis language in
 * the free text short-circuits the rest of onboarding into a Rakshak chat.
 */
export default function HeartScreen(): React.ReactElement {
  const router = useRouter();
  const { profile, update } = useOnboardingState();
  const { setRoop } = useTheme();
  const [selected, setSelected] = useState<HeartState | undefined>(
    profile.heartState,
  );
  const [free, setFree] = useState(profile.heartFreeText ?? '');

  const onContinue = (commit: boolean) => {
    const heartState = commit ? selected : undefined;
    const text = commit ? free.trim() || undefined : undefined;
    const crisis = detectCrisis(free);
    update({
      heartState,
      heartFreeText: text,
      crisisAtOnboarding: crisis,
    });

    if (crisis) {
      // Per onboarding_v2: skip rest of onboarding, open chat in Rakshak.
      setRoop('rakshak');
      router.replace('/onboarding/threshold');
      return;
    }

    router.push('/onboarding/deepen');
  };

  return (
    <OnboardingShell
      primary={{
        label: 'Continue',
        onPress: () => onContinue(true),
        disabled: !selected && free.trim().length === 0,
      }}
      secondary={{ label: 'Skip', onPress: () => onContinue(false) }}
    >
      <Text variant="display" size={24} style={{ lineHeight: 34, marginBottom: space.sm }}>
        How is your heart right now?
      </Text>
      <Text variant="bodySoft" size={14} style={{ marginBottom: space.lg }}>
        Just one word is enough.
      </Text>

      <View style={styles.chipsWrap}>
        {HEART_STATES.map((s) => (
          <HeartChip
            key={s}
            label={HEART_LABELS[s]}
            selected={selected === s}
            onPress={() =>
              setSelected((prev) => (prev === s ? undefined : s))
            }
          />
        ))}
      </View>

      <View style={{ height: space.lg }} />
      <Glass radius={radii.bubble} style={styles.input}>
        <TextInput
          value={free}
          onChangeText={setFree}
          placeholder="Or in your own words…"
          placeholderTextColor={palette.inkFaint}
          maxLength={50}
          style={{
            color: palette.ink,
            fontFamily: fonts.body,
            fontSize: 15,
            paddingVertical: 6,
          }}
        />
      </Glass>
    </OnboardingShell>
  );
}

interface ChipProps {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
}

function HeartChip({ label, selected, onPress }: ChipProps): React.ReactElement {
  return (
    <Pressable onPress={onPress}>
      <Glass
        radius={radii.pill}
        style={[
          styles.chip,
          selected ? { borderColor: 'rgba(255,255,255,0.5)' } : null,
        ]}
      >
        <Text
          variant="body"
          size={14}
          color={selected ? palette.ink : palette.inkSoft}
        >
          {label}
        </Text>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  input: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
});
