import React, { useEffect } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

export interface FadeInProps {
  readonly delay?: number; // ms
  readonly duration?: number; // ms
  readonly translateY?: number; // px to rise from
  readonly children: React.ReactNode;
  readonly style?: ViewStyle;
}

/**
 * Calm staggered fade-in. Renders an Animated.View that fades from 0→1 and
 * rises slightly. Used to give Home its breathing entrance. Reanimated
 * shared values keep the work on the UI thread.
 */
export function FadeIn({
  delay = 0,
  duration = 600,
  translateY = 14,
  children,
  style,
}: FadeInProps): React.ReactElement {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration, easing: Easing.out(Easing.cubic) }),
    );
  }, [delay, duration, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * translateY }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
