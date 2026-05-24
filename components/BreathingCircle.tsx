import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useRoop } from '../lib/ThemeProvider';
import { motion } from '../lib/theme';

export interface BreathingCircleProps {
  readonly size?: number;
}

/**
 * The onboarding "one breath with me" circle. Slow expand → hold → contract.
 * Used on Screen 0 and as a subtle motif elsewhere.
 */
export function BreathingCircle({
  size = 220,
}: BreathingCircleProps): React.ReactElement {
  const roop = useRoop();
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: motion.breathInMs,
          easing: Easing.inOut(Easing.cubic),
        }),
        withTiming(0, {
          duration: motion.breathOutMs,
          easing: Easing.inOut(Easing.cubic),
        }),
      ),
      -1,
      false,
    );
    return () => cancelAnimation(t);
  }, [t]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.78 + t.value * 0.32 }],
    opacity: 0.55 + t.value * 0.35,
  }));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: roop.accent,
            shadowColor: roop.accent,
          },
          style,
        ]}
      />
      <Animated.View
        style={[
          styles.coreRing,
          {
            width: size * 0.42,
            height: size * 0.42,
            borderRadius: size * 0.21,
            borderColor: roop.accent,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    position: 'absolute',
    opacity: 0.35,
    shadowOpacity: 0.6,
    shadowRadius: 60,
    shadowOffset: { width: 0, height: 0 },
  },
  coreRing: {
    borderWidth: 1,
    opacity: 0.55,
  },
});
