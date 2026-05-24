import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  useSharedValue,
  withTiming,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';

import {
  DEFAULT_ROOP,
  ROOPS,
  type Roop,
  type RoopId,
} from './roops.config';

/**
 * ThemeProvider holds the current roop and exposes Reanimated shared values
 * that animate between roop accents/gradients. Components can read the
 * static `roop` (for sizing/non-animated props) and the `animated` shared
 * values (for `useAnimatedStyle`) to re-theme the whole app smoothly.
 */
export interface ThemeAnimated {
  // Driven 0 → 1 over the active roop's transitionMs each time the roop changes.
  // Used by Cosmos to crossfade gradients.
  readonly progress: SharedValue<number>;
}

export interface ThemeContextValue {
  readonly roop: Roop;
  readonly previousRoop: Roop | null;
  readonly setRoop: (id: RoopId) => void;
  readonly animated: ThemeAnimated;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  readonly children: React.ReactNode;
  readonly initialRoop?: RoopId;
}

export function ThemeProvider({
  children,
  initialRoop = DEFAULT_ROOP,
}: ThemeProviderProps): React.ReactElement {
  const [roopId, setRoopId] = useState<RoopId>(initialRoop);
  const [previousId, setPreviousId] = useState<RoopId | null>(null);
  const progress = useSharedValue<number>(1);

  const setRoop = useCallback(
    (next: RoopId) => {
      setRoopId((current) => {
        if (current === next) return current;
        setPreviousId(current);
        return next;
      });
    },
    [],
  );

  const roop = ROOPS[roopId];

  // Animate transition progress every time the roop changes.
  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: roop.transitionMs,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
  }, [roopId, roop.transitionMs, progress]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      roop,
      previousRoop: previousId ? ROOPS[previousId] : null,
      setRoop,
      animated: { progress },
    }),
    [roop, previousId, setRoop, progress],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside <ThemeProvider>.');
  }
  return ctx;
}

export function useRoop(): Roop {
  return useTheme().roop;
}
