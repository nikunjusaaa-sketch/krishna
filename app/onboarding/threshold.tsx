import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '../../components/Text';
import {
  heartToRoop,
  thresholdCopyFor,
  type Mode,
  type OnboardingProfile,
} from '../../lib/onboarding';
import { useOnboardingState } from '../../lib/OnboardingState';
import { useTheme } from '../../lib/ThemeProvider';
import { setItem, StorageKeys } from '../../lib/storage';
import { space } from '../../lib/theme';

/**
 * Screen 8 — The Threshold. ~1.5s tinted to the arrival roop, then opens
 * Chat or Voice depending on `mode`. Persists onboarding flags.
 */
export default function Threshold(): React.ReactElement {
  const router = useRouter();
  const { profile } = useOnboardingState();
  const { setRoop } = useTheme();

  const arrivalRoop = heartToRoop(
    profile.heartState,
    !!profile.crisisAtOnboarding,
  );
  const copy = thresholdCopyFor(profile.heartState);

  // Crossfade in
  const opacity = useSharedValue(0);
  useEffect(() => {
    setRoop(arrivalRoop);
    opacity.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });

    const t = setTimeout(async () => {
      await persist(profile, arrivalRoop);
      const dest = profile.mode === 'voice' ? '/voice' : '/(tabs)/chat';
      router.replace(dest);
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.root, fadeStyle]}>
      <View style={styles.center}>
        <Text
          variant="displayItalic"
          size={22}
          style={{ textAlign: 'center', lineHeight: 32 }}
        >
          {copy}
        </Text>
      </View>
    </Animated.View>
  );
}

async function persist(
  profile: OnboardingProfile,
  arrivalRoop: string,
): Promise<void> {
  await Promise.all([
    setItem(StorageKeys.onboardingComplete, 'true'),
    setItem(StorageKeys.profile, JSON.stringify(profile)),
    setItem(StorageKeys.arrivalRoop, arrivalRoop),
    profile.mode ? setItem(StorageKeys.mode, profile.mode satisfies Mode) : Promise.resolve(),
    profile.language ? setItem(StorageKeys.language, profile.language) : Promise.resolve(),
  ]);
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
