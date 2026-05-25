import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Route =
  | { readonly name: 'onboarding'; readonly step: OnboardingStep }
  | { readonly name: 'home' }
  | { readonly name: 'chat'; readonly seed?: string }
  | { readonly name: 'voice' }
  | { readonly name: 'wisdom' }
  | { readonly name: 'gallery' }
  | { readonly name: 'memory' };

export type OnboardingStep =
  | 'breath'
  | 'welcome'
  | 'name'
  | 'mode'
  | 'heart'
  | 'language'
  | 'trust'
  | 'threshold';

interface RouterValue {
  readonly route: Route;
  readonly navigate: (route: Route) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

export function RouterProvider({
  initial,
  children,
}: {
  readonly initial: Route;
  readonly children: ReactNode;
}) {
  const [route, setRoute] = useState<Route>(initial);
  const navigate = useCallback((next: Route) => setRoute(next), []);
  const value = useMemo<RouterValue>(() => ({ route, navigate }), [route, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be inside <RouterProvider>');
  return ctx;
}
