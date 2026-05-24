import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
  interpolateColor,
} from 'react-native-reanimated';

import { useTheme } from '../lib/ThemeProvider';
import { palette } from '../lib/theme';

/**
 * <Cosmos> — the living background that sits behind every screen.
 *
 * Composition (back → front):
 *   1. 3-stop linear gradient driven by the active roop's bgGradient,
 *      crossfading from the previous roop's gradient when the roop changes.
 *   2. 2–3 soft "nebula" blobs that slowly drift.
 *   3. A faint starfield (deterministic positions, gentle twinkle).
 *   4. Subtle grain.
 *
 * Performance: all motion uses Reanimated shared values on the UI thread.
 * Asset video loops (when present in /assets/roops) will be wired in
 * Checkpoint B; here the gradient is the canonical fallback so the screen
 * is "finished" without assets.
 */

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface NebulaSpec {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly amp: number; // drift amplitude
  readonly period: number; // drift period in ms
  readonly opacity: number;
}

const NEBULAE: readonly NebulaSpec[] = [
  { x: 0.18, y: 0.22, size: 360, amp: 28, period: 18000, opacity: 0.32 },
  { x: 0.78, y: 0.34, size: 420, amp: 36, period: 22000, opacity: 0.28 },
  { x: 0.45, y: 0.78, size: 340, amp: 24, period: 26000, opacity: 0.22 },
];

interface StarSpec {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly o: number;
  readonly tw: number; // twinkle period
}

function makeStars(count: number, seed = 7): readonly StarSpec[] {
  // tiny deterministic PRNG so star positions are stable across renders
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const stars: StarSpec[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd(),
      y: rnd(),
      r: rnd() < 0.85 ? 1 : 1.6,
      o: 0.18 + rnd() * 0.4,
      tw: 2400 + rnd() * 4200,
    });
  }
  return stars;
}

const STARS = makeStars(64);

export interface CosmosProps {
  readonly children?: React.ReactNode;
}

export function Cosmos({ children }: CosmosProps): React.ReactElement {
  const { roop, previousRoop, animated } = useTheme();

  // Local breathing for nebulae & stars (independent of roop progress)
  const drift = useSharedValue(0);
  const twinkle = useSharedValue(0);

  useEffect(() => {
    drift.value = 0;
    drift.value = withRepeat(
      withTiming(1, { duration: 24000, easing: Easing.linear }),
      -1,
      true,
    );
    twinkle.value = 0;
    twinkle.value = withRepeat(
      withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [drift, twinkle]);

  // Crossfade gradients on roop change. Reanimated can't animate
  // LinearGradient `colors` directly, so we render two stacked gradients
  // and animate the top one's opacity with `progress`.
  const fromGradient = useMemo(
    () => previousRoop?.bgGradient ?? roop.bgGradient,
    [previousRoop, roop.bgGradient],
  );
  const toGradient = roop.bgGradient;

  const topGradientStyle = useAnimatedStyle(() => ({
    opacity: animated.progress.value,
  }));

  return (
    <View style={styles.root} pointerEvents="box-none">
      {/* base (previous) */}
      <LinearGradient
        colors={fromGradient as unknown as [string, string, string]}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      {/* incoming (current) — fades in over transitionMs */}
      <Animated.View style={[StyleSheet.absoluteFill, topGradientStyle]}>
        <LinearGradient
          colors={toGradient as unknown as [string, string, string]}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Nebulae */}
      {NEBULAE.map((n, i) => (
        <Nebula key={i} spec={n} drift={drift} color={roop.accent2} />
      ))}

      {/* Starfield */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {STARS.map((star, i) => (
          <Star key={i} spec={star} twinkle={twinkle} />
        ))}
      </View>

      {/* Subtle vignette / grain placeholder */}
      <View pointerEvents="none" style={styles.vignette} />

      {/* Foreground */}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

interface NebulaInnerProps {
  readonly spec: NebulaSpec;
  readonly drift: Animated.SharedValue<number>;
  readonly color: string;
}

function Nebula({ spec, drift, color }: NebulaInnerProps): React.ReactElement {
  const animatedStyle = useAnimatedStyle(() => {
    const t = drift.value;
    const dx = interpolate(t, [0, 1], [-spec.amp, spec.amp]);
    const dy = interpolate(t, [0, 1], [spec.amp, -spec.amp]);
    return {
      transform: [{ translateX: dx }, { translateY: dy }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: SCREEN_W * spec.x - spec.size / 2,
          top: SCREEN_H * spec.y - spec.size / 2,
          width: spec.size,
          height: spec.size,
          borderRadius: spec.size / 2,
          backgroundColor: color,
          opacity: spec.opacity,
        },
        animatedStyle,
      ]}
    >
      {/* Soft inner glow via stacked translucent layers (no native blur required). */}
      <View
        style={{
          flex: 1,
          borderRadius: spec.size / 2,
          backgroundColor: color,
          opacity: 0.5,
          transform: [{ scale: 0.7 }],
        }}
      />
    </Animated.View>
  );
}

interface StarInnerProps {
  readonly spec: StarSpec;
  readonly twinkle: Animated.SharedValue<number>;
}

function Star({ spec, twinkle }: StarInnerProps): React.ReactElement {
  const style = useAnimatedStyle(() => {
    const o = interpolateColor(
      twinkle.value,
      [0, 1],
      [`rgba(244,238,222,${spec.o})`, `rgba(244,238,222,${spec.o * 0.4})`],
    );
    return { backgroundColor: o };
  });
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: SCREEN_W * spec.x,
          top: SCREEN_H * spec.y,
          width: spec.r * 2,
          height: spec.r * 2,
          borderRadius: spec.r,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.void,
  },
  content: {
    flex: 1,
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7,6,23,0.18)',
  },
});
