import { useState } from 'react';
import './styles.css';
import { Cosmos } from './components/Cosmos';
import { TabBar } from './components/TabBar';
import { RouterProvider, useRouter } from './lib/router';
import { ThemeProvider } from './lib/ThemeProvider';
import type { OnboardingProfile } from './lib/onboarding';
import { Onboarding } from './screens/Onboarding';
import { Home } from './screens/Home';
import { Chat } from './screens/Chat';
import { Voice } from './screens/Voice';
import { Wisdom } from './screens/Wisdom';
import { Gallery } from './screens/Gallery';
import { Memory } from './screens/Memory';

export function App() {
  return (
    <ThemeProvider initialRoop="sakha">
      <RouterProvider initial={{ name: 'onboarding', step: 'breath' }}>
        <Frame />
      </RouterProvider>
    </ThemeProvider>
  );
}

function Frame() {
  const { route } = useRouter();
  const [profile, setProfile] = useState<OnboardingProfile>({});

  const tabName =
    route.name === 'home'
      ? 'home'
      : route.name === 'chat'
        ? 'chat'
        : route.name === 'gallery'
          ? 'gallery'
          : route.name === 'memory'
            ? 'memory'
            : null;

  // Voice has its own Cosmos; everything else shares the outer one.
  if (route.name === 'voice') {
    return (
      <div style={{ height: '100dvh', position: 'relative' }}>
        <Voice profile={profile} />
      </div>
    );
  }

  return (
    <div style={{ height: '100dvh', position: 'relative' }}>
      <Cosmos>
        {route.name === 'onboarding' && (
          <Onboarding step={route.step} profile={profile} setProfile={setProfile} />
        )}
        {route.name === 'home' && <Home profile={profile} />}
        {route.name === 'chat' && <Chat seed={route.seed} profile={profile} />}
        {route.name === 'wisdom' && <Wisdom />}
        {route.name === 'gallery' && <Gallery />}
        {route.name === 'memory' && <Memory />}
      </Cosmos>
      {tabName && <TabBar active={tabName} />}
    </div>
  );
}
