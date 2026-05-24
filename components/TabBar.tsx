import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRoop } from '../lib/ThemeProvider';
import { palette, radii, space } from '../lib/theme';
import { Glass } from './Glass';
import { Text } from './Text';
import { TabIcon, type TabIconName } from './TabIcons';

/**
 * Custom bottom tab bar. Five slots, in order:
 *   Home · Chat · Call(hero) · Gallery · Memory
 *
 * The Call slot is rendered as a raised glowing circular button that opens
 * the /voice modal. Other tabs are flat glass items tinted to the active
 * roop accent when focused.
 */
export function TabBar(props: BottomTabBarProps): React.ReactElement {
  const { state, navigation } = props;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const roop = useRoop();

  const breath = useSharedValue(0);
  useEffect(() => {
    breath.value = withRepeat(
      withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [breath]);

  const heroAnimated = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + breath.value * 0.04 }],
    shadowOpacity: 0.55 + breath.value * 0.25,
  }));

  // Map registered route names → presentation
  type Slot =
    | { kind: 'tab'; name: string; label: string; icon: TabIconName }
    | { kind: 'hero' };

  const SLOTS: readonly Slot[] = [
    { kind: 'tab', name: 'index', label: 'Home', icon: 'home' },
    { kind: 'tab', name: 'chat', label: 'Chat', icon: 'chat' },
    { kind: 'hero' },
    { kind: 'tab', name: 'gallery', label: 'Gallery', icon: 'gallery' },
    { kind: 'tab', name: 'memory', label: 'Memory', icon: 'memory' },
  ];

  const focusedRoute = state.routes[state.index];

  const onTabPress = (routeName: string) => {
    const target = state.routes.find((r) => r.name === routeName);
    if (!target) return;
    const event = navigation.emit({
      type: 'tabPress',
      target: target.key,
      canPreventDefault: true,
    });
    if (!event.defaultPrevented) {
      navigation.navigate(routeName as never);
    }
  };

  const onHeroPress = () => {
    router.push('/voice');
  };

  return (
    <View
      style={[
        styles.wrap,
        { paddingBottom: insets.bottom > 0 ? insets.bottom : space.md },
      ]}
    >
      {/* Hero raised button — sits on top of the bar, centered */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Call Krishna"
        onPress={onHeroPress}
        style={styles.heroPressable}
        hitSlop={10}
      >
        <Animated.View
          style={[
            styles.heroOuterGlow,
            {
              backgroundColor: roop.glow,
              shadowColor: roop.accent,
            },
            heroAnimated,
          ]}
        />
        <View
          style={[
            styles.heroInner,
            { borderColor: 'rgba(255,255,255,0.18)' },
          ]}
        >
          <LinearGradient
            colors={[roop.accent, roop.accent2]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <TabIcon name="call" size={26} color={palette.ink} />
        </View>
      </Pressable>

      {/* Glass bar */}
      <Glass radius={radii.pill} style={styles.bar} bordered>
        <View style={styles.row}>
          {SLOTS.map((slot, i) => {
            if (slot.kind === 'hero') {
              return <View key={`hero-${i}`} style={styles.heroSpacer} />;
            }
            const focused = focusedRoute?.name === slot.name;
            return (
              <Pressable
                key={slot.name}
                onPress={() => onTabPress(slot.name)}
                style={styles.tab}
                accessibilityRole="button"
                accessibilityLabel={slot.label}
              >
                <TabIcon
                  name={slot.icon}
                  size={22}
                  color={focused ? roop.accent : palette.inkSoft}
                />
                <Text
                  variant="body"
                  size={10}
                  color={focused ? roop.accent : palette.inkFaint}
                  style={{ marginTop: 2, letterSpacing: 0.5 }}
                >
                  {slot.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Glass>
    </View>
  );
}

const HERO_SIZE = 64;
const HERO_GLOW = HERO_SIZE + 28;

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: space.md,
    right: space.md,
    bottom: 0,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  heroSpacer: {
    width: HERO_SIZE + 12,
    height: 56,
  },
  heroPressable: {
    position: 'absolute',
    top: -HERO_SIZE / 2 - 4,
    alignItems: 'center',
    justifyContent: 'center',
    width: HERO_GLOW,
    height: HERO_GLOW,
    zIndex: 5,
  },
  heroOuterGlow: {
    position: 'absolute',
    width: HERO_GLOW,
    height: HERO_GLOW,
    borderRadius: HERO_GLOW / 2,
    opacity: 0.45,
    shadowOpacity: 0.6,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    ...Platform.select({ android: { elevation: 12 } }),
  },
  heroInner: {
    width: HERO_SIZE,
    height: HERO_SIZE,
    borderRadius: HERO_SIZE / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
