import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ROOPS, type Roop, type RoopId } from './roops';

interface ThemeContextValue {
  readonly roop: Roop;
  readonly setRoop: (id: RoopId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  readonly initialRoop?: RoopId;
  readonly children: ReactNode;
}

export function ThemeProvider({ initialRoop = 'sakha', children }: ThemeProviderProps) {
  const [roopId, setRoopId] = useState<RoopId>(initialRoop);
  const setRoop = useCallback((id: RoopId) => setRoopId(id), []);
  const roop = ROOPS[roopId];
  const value = useMemo<ThemeContextValue>(() => ({ roop, setRoop }), [roop, setRoop]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

export function useRoop(): Roop {
  return useTheme().roop;
}
