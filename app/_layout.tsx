import * as SplashScreen from 'expo-splash-screen';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider } from '../lib/ThemeProvider';
import { getItem, StorageKeys } from '../lib/storage';
import { ensureAnonUser, isConfigured } from '../lib/supabase';
import type { RoopId } from '../lib/roops.config';
import { isRoopId } from '../lib/roops.config';

SplashScreen.preventAutoHideAsync().catch(() => {
  /* ignore */
});

/**
 * Root layout.
 *  - Mounts ThemeProvider (with the persisted arrival roop, if any) so the
 *    whole tree re-themes when the active roop changes.
 *  - Mounts an onboarding gate: on first run, /onboarding is the entry; once
 *    complete, the tab group is.
 *  - Voice is a modal route, declared at the root stack with presentation:'modal'.
 */
export default function RootLayout(): React.ReactElement | null {
  const [ready, setReady] = useState(false);
  const [initialRoop, setInitialRoop] = useState<RoopId>('sakha');
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [done, savedRoop] = await Promise.all([
        getItem(StorageKeys.onboardingComplete),
        getItem(StorageKeys.arrivalRoop),
      ]);
      if (cancelled) return;
      setNeedsOnboarding(done !== 'true');
      if (savedRoop && isRoopId(savedRoop)) {
        setInitialRoop(savedRoop);
      }
      // Bootstrap anonymous auth so /converse has a JWT. Best-effort: if
      // Supabase isn't configured yet (dev preview), the chat falls back
      // to a local canned reply.
      if (isConfigured()) {
        ensureAnonUser().catch(() => {
          /* swallow — will retry on first /converse call */
        });
      }
      setReady(true);
      SplashScreen.hideAsync().catch(() => {
        /* ignore */
      });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider initialRoop={initialRoop}>
          <StatusBar style="light" />
          <OnboardingGate needsOnboarding={needsOnboarding} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
              animation: 'fade',
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="wisdom" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen
              name="voice"
              options={{
                presentation: 'modal',
                animation: 'fade',
                gestureEnabled: true,
              }}
            />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Replaces the route once on mount based on the persisted onboarding flag.
 * Lives inside ThemeProvider so it can use Reanimated context safely.
 */
function OnboardingGate({
  needsOnboarding,
}: {
  readonly needsOnboarding: boolean;
}): null {
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const inOnboarding = segments[0] === 'onboarding';
    if (needsOnboarding && !inOnboarding) {
      router.replace('/onboarding/breath');
    } else if (!needsOnboarding && inOnboarding) {
      router.replace('/');
    }
    // run once after mount; subsequent route changes are user-driven
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
