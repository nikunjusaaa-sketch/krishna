import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Glass } from '../../components/Glass';
import { OnboardingShell } from '../../components/onboarding/Shell';
import { Text } from '../../components/Text';
import { useOnboardingState } from '../../lib/OnboardingState';
import { fonts, palette, radii, space } from '../../lib/theme';

/** Screen 6 — Language. */
export default function Language(): React.ReactElement {
  const router = useRouter();
  const { profile, update } = useOnboardingState();
  const [choice, setChoice] = useState(profile.language);
  const [other, setOther] = useState(profile.languageOther ?? '');

  const next = () => {
    update({ language: choice, languageOther: choice === 'other' ? other.trim() || undefined : undefined });
    router.push('/onboarding/trust');
  };

  return (
    <OnboardingShell
      primary={{ label: 'Continue', onPress: next, disabled: !choice }}
    >
      <Text
        variant="display"
        size={26}
        style={{ lineHeight: 34, marginBottom: space.xl }}
      >
        Which language feels most like home?
      </Text>
      <View style={{ gap: space.md }}>
        <LangBtn
          label="हिन्दी"
          variant="devanagari"
          selected={choice === 'hi'}
          onPress={() => setChoice('hi')}
        />
        <LangBtn
          label="English"
          selected={choice === 'en'}
          onPress={() => setChoice('en')}
        />
        <LangBtn
          label="Hinglish"
          selected={choice === 'hinglish'}
          onPress={() => setChoice('hinglish')}
        />
        <LangBtn
          label="Another"
          selected={choice === 'other'}
          onPress={() => setChoice('other')}
        />
        {choice === 'other' && (
          <Glass radius={radii.pill} style={styles.input}>
            <TextInput
              value={other}
              onChangeText={setOther}
              placeholder="Tell me which one"
              placeholderTextColor={palette.inkFaint}
              style={{
                color: palette.ink,
                fontFamily: fonts.body,
                fontSize: 15,
                paddingVertical: 6,
              }}
            />
          </Glass>
        )}
      </View>
    </OnboardingShell>
  );
}

function LangBtn({
  label,
  selected,
  onPress,
  variant,
}: {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
  readonly variant?: 'devanagari';
}): React.ReactElement {
  return (
    <Pressable onPress={onPress}>
      <Glass
        radius={radii.card}
        style={[
          styles.langBtn,
          selected ? { borderColor: 'rgba(255,255,255,0.45)' } : null,
        ]}
      >
        <Text
          variant={variant === 'devanagari' ? 'devanagari' : 'display'}
          size={18}
          color={selected ? palette.ink : palette.inkSoft}
        >
          {label}
        </Text>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  langBtn: {
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
    alignItems: 'flex-start',
  },
  input: { paddingHorizontal: space.md, paddingVertical: space.sm },
});
