import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { palette, radii } from '../lib/theme';

export interface GlassProps {
  readonly children?: React.ReactNode;
  readonly style?: StyleProp<ViewStyle>;
  readonly tint?: string; // override with the active roop's glassTint
  readonly intensity?: number; // BlurView intensity (default 18)
  readonly radius?: number; // border radius
  readonly bordered?: boolean;
}

/**
 * Liquid-glass primitive — translucent gradient + dark blur + 1px border +
 * soft shadow + inner top highlight. Used everywhere (cards, bubbles, pills,
 * tab bar, input).
 */
export function Glass({
  children,
  style,
  tint,
  intensity = 18,
  radius = radii.card,
  bordered = true,
}: GlassProps): React.ReactElement {
  const gradientColors: readonly [string, string] = tint
    ? [tint, 'rgba(255,255,255,0.02)']
    : [palette.glassHigh, palette.glassLow];

  return (
    <View
      style={[
        styles.container,
        { borderRadius: radius },
        bordered && styles.bordered,
        style,
      ]}
    >
      {/* Blur sits behind the gradient; on web BlurView is partial — we keep
          the gradient strong enough to read either way. */}
      <BlurView
        intensity={Platform.OS === 'web' ? 0 : intensity}
        tint="dark"
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      <LinearGradient
        colors={gradientColors as unknown as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      {/* Inner top highlight — fakes the inset 0 1px 0 highlight from CSS */}
      <View
        pointerEvents="none"
        style={[
          styles.highlight,
          { borderRadius: radius, borderTopLeftRadius: radius, borderTopRightRadius: radius },
        ]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: 'transparent',
    // soft drop shadow (iOS) / elevation (Android)
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  bordered: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.glassBorder,
  },
  highlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 1,
    backgroundColor: palette.glassHighlight,
    opacity: 0.6,
  },
  content: {
    position: 'relative',
  },
});
