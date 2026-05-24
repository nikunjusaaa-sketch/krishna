import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Glass } from '../../components/Glass';
import { OnboardingShell } from '../../components/onboarding/Shell';
import { Text } from '../../components/Text';
import { useOnboardingState } from '../../lib/OnboardingState';
import { fonts, palette, radii, space } from '../../lib/theme';

/**
 * Screen 5 — The Optional Deepening. One screen, all skippable. Progressive
 * fields revealed one tap at a time so it never looks like a form wall.
 */
type Step = 'birth_date' | 'birth_time' | 'birth_place' | 'current_city' | 'done';

export default function Deepen(): React.ReactElement {
  const router = useRouter();
  const { profile, update } = useOnboardingState();
  const [step, setStep] = useState<Step>('birth_date');
  const [birthDate, setBirthDate] = useState(profile.birthDate ?? '');
  const [tier, setTier] = useState<'exact' | 'rough' | 'unknown' | undefined>(
    profile.birthTimeTier,
  );
  const [exact, setExact] = useState(profile.birthTime ?? '');
  const [rough, setRough] = useState(profile.birthTimeRough);
  const [birthPlace, setBirthPlace] = useState(profile.birthPlace ?? '');
  const [currentCity, setCurrentCity] = useState(profile.currentCity ?? '');

  const next = () => {
    if (step === 'birth_date') setStep('birth_time');
    else if (step === 'birth_time') setStep('birth_place');
    else if (step === 'birth_place') setStep('current_city');
    else done(true);
  };

  const done = (commit: boolean) => {
    if (commit) {
      update({
        birthDate: birthDate.trim() || undefined,
        birthTimeTier: tier,
        birthTime: tier === 'exact' ? exact.trim() || undefined : undefined,
        birthTimeRough: tier === 'rough' ? rough : undefined,
        birthPlace: birthPlace.trim() || undefined,
        currentCity: currentCity.trim() || undefined,
      });
    }
    router.push('/onboarding/language');
  };

  return (
    <OnboardingShell
      primary={{ label: step === 'current_city' ? 'Continue' : 'Continue', onPress: next }}
      secondary={{ label: 'Tell you later', onPress: () => done(false) }}
    >
      <Text
        variant="display"
        size={22}
        style={{ lineHeight: 32, marginBottom: space.sm }}
      >
        A few small things — only if you'd like.
      </Text>
      <Text variant="bodySoft" size={13} style={{ marginBottom: space.xl }}>
        They help me know your shape. Or tell me later; there's no hurry.
      </Text>

      {/* Field 1 */}
      <Field label="When did you arrive on this earth?">
        <Glass radius={radii.bubble} style={styles.input}>
          <TextInput
            value={birthDate}
            onChangeText={setBirthDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={palette.inkFaint}
            style={inputStyle}
          />
        </Glass>
      </Field>

      {/* Field 2 — only visible after step advances past birth_date */}
      {step !== 'birth_date' && (
        <Field label="Do you know what time?">
          <View style={styles.tierRow}>
            {(['exact', 'rough', 'unknown'] as const).map((t) => (
              <TierChip
                key={t}
                label={t === 'exact' ? 'Exact' : t === 'rough' ? 'Roughly' : "I don't know"}
                selected={tier === t}
                onPress={() => setTier(t)}
              />
            ))}
          </View>
          {tier === 'exact' && (
            <Glass radius={radii.bubble} style={[styles.input, { marginTop: space.sm }]}>
              <TextInput
                value={exact}
                onChangeText={setExact}
                placeholder="HH:MM"
                placeholderTextColor={palette.inkFaint}
                style={inputStyle}
              />
            </Glass>
          )}
          {tier === 'rough' && (
            <View style={[styles.tierRow, { marginTop: space.sm }]}>
              {(
                [
                  ['pre_dawn', 'Pre-dawn'],
                  ['dawn', 'Dawn'],
                  ['morning', 'Morning'],
                  ['midday', 'Midday'],
                  ['evening', 'Evening'],
                  ['night', 'Night'],
                ] as const
              ).map(([k, l]) => (
                <TierChip
                  key={k}
                  label={l}
                  selected={rough === k}
                  onPress={() => setRough(k)}
                />
              ))}
            </View>
          )}
        </Field>
      )}

      {/* Field 3 */}
      {(step === 'birth_place' || step === 'current_city' || step === 'done') && (
        <Field label="Where were you born?">
          <Glass radius={radii.bubble} style={styles.input}>
            <TextInput
              value={birthPlace}
              onChangeText={setBirthPlace}
              placeholder="City, town, or village"
              placeholderTextColor={palette.inkFaint}
              style={inputStyle}
            />
          </Glass>
        </Field>
      )}

      {/* Field 4 */}
      {(step === 'current_city' || step === 'done') && (
        <Field label="And where do you live now?">
          <Glass radius={radii.bubble} style={styles.input}>
            <TextInput
              value={currentCity}
              onChangeText={setCurrentCity}
              placeholder="Current city"
              placeholderTextColor={palette.inkFaint}
              style={inputStyle}
            />
          </Glass>
        </Field>
      )}
    </OnboardingShell>
  );
}

function Field({
  label,
  children,
}: {
  readonly label: string;
  readonly children: React.ReactNode;
}): React.ReactElement {
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text variant="bodySoft" size={13} style={{ marginBottom: space.sm }}>
        {label}
      </Text>
      {children}
    </View>
  );
}

function TierChip({
  label,
  selected,
  onPress,
}: {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
}): React.ReactElement {
  return (
    <Pressable onPress={onPress}>
      <Glass radius={radii.pill} style={styles.tierChip}>
        <Text
          variant="body"
          size={13}
          color={selected ? palette.ink : palette.inkSoft}
        >
          {label}
        </Text>
      </Glass>
    </Pressable>
  );
}

const inputStyle = {
  color: palette.ink,
  fontFamily: fonts.body,
  fontSize: 15,
  paddingVertical: 6,
} as const;

const styles = StyleSheet.create({
  input: { paddingHorizontal: space.md, paddingVertical: space.sm },
  tierRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tierChip: { paddingHorizontal: space.md, paddingVertical: space.sm },
});
