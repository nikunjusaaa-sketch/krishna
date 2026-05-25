import type { ReactNode } from 'react';
import { useRouter, type Route } from '../lib/router';
import { useRoop } from '../lib/ThemeProvider';
import { palette, radii, space } from '../lib/theme';
import { Glass } from './Glass';

type TabName = 'home' | 'chat' | 'gallery' | 'memory';

interface TabSpec {
  readonly name: TabName;
  readonly label: string;
  readonly icon: ReactNode;
  readonly route: Route;
}

export function TabBar({ active }: { readonly active: TabName | null }) {
  const { navigate } = useRouter();
  const roop = useRoop();

  const tabs: readonly TabSpec[] = [
    { name: 'home', label: 'Home', icon: <HomeIcon />, route: { name: 'home' } },
    { name: 'chat', label: 'Chat', icon: <ChatIcon />, route: { name: 'chat' } },
    { name: 'gallery', label: 'Gallery', icon: <GalleryIcon />, route: { name: 'gallery' } },
    { name: 'memory', label: 'Memory', icon: <LotusIcon />, route: { name: 'memory' } },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        left: space.md,
        right: space.md,
        bottom: space.md,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div style={{ position: 'relative', width: '100%', maxWidth: 520, pointerEvents: 'auto' }}>
        {/* hero (Call) — raised, centered */}
        <button
          onClick={() => navigate({ name: 'voice' })}
          aria-label="Call Krishna"
          style={{
            position: 'absolute',
            left: '50%',
            top: -32,
            transform: 'translateX(-50%)',
            width: 92,
            height: 92,
            borderRadius: 46,
            background: 'transparent',
            border: 'none',
            padding: 0,
            zIndex: 5,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* outer glow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 46,
              background: roop.glow,
              opacity: 0.55,
              filter: 'blur(14px)',
              animation: 'kr-pulse 3.2s ease-in-out infinite',
              transition: 'background 600ms',
            }}
          />
          <div
            style={{
              position: 'relative',
              width: 64,
              height: 64,
              borderRadius: 32,
              background: `linear-gradient(135deg, ${roop.accent}, ${roop.accent2})`,
              border: '1px solid rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 8px 22px ${roop.glow}`,
              transition: 'background 600ms, box-shadow 600ms',
            }}
          >
            <FluteIcon />
          </div>
        </button>

        {/* glass bar */}
        <Glass
          radius={radii.pill}
          style={{
            padding: `${space.sm}px ${space.sm}px`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: 56,
            }}
          >
            <TabBtn
              tab={tabs[0]!}
              focused={active === 'home'}
              onPress={() => navigate({ name: 'home' })}
              accent={roop.accent}
            />
            <TabBtn
              tab={tabs[1]!}
              focused={active === 'chat'}
              onPress={() => navigate({ name: 'chat' })}
              accent={roop.accent}
            />
            <div style={{ width: 76, height: 56 }} aria-hidden />
            <TabBtn
              tab={tabs[2]!}
              focused={active === 'gallery'}
              onPress={() => navigate({ name: 'gallery' })}
              accent={roop.accent}
            />
            <TabBtn
              tab={tabs[3]!}
              focused={active === 'memory'}
              onPress={() => navigate({ name: 'memory' })}
              accent={roop.accent}
            />
          </div>
        </Glass>
      </div>
    </div>
  );
}

function TabBtn({
  tab,
  focused,
  onPress,
  accent,
}: {
  readonly tab: TabSpec;
  readonly focused: boolean;
  readonly onPress: () => void;
  readonly accent: string;
}) {
  const color = focused ? accent : palette.inkSoft;
  return (
    <button
      onClick={onPress}
      aria-label={tab.label}
      style={{
        flex: 1,
        height: '100%',
        background: 'transparent',
        border: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        color,
        transition: 'color 400ms',
      }}
    >
      <span style={{ width: 22, height: 22, color }}>{tab.icon}</span>
      <span style={{ fontSize: 10, letterSpacing: 0.5 }}>{tab.label}</span>
    </button>
  );
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 4V7a2 2 0 0 1 2-2z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}
function GalleryIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M4 5h16v14H4z" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9" cy="10" r="1.4" stroke="currentColor" strokeWidth="1.4" />
      <path d="m4 17 5-5 5 5 3-3 3 3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
function LotusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 19c-5 0-8-3-8-3 1-2 4-3 8-3s7 1 8 3c0 0-3 3-8 3z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M12 13V6m-3 7c-1-3 0-6 3-7 3 1 4 4 3 7" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
function FluteIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path d="M5 6.5 19 4.5" stroke="#f4eede" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="9" cy="6.2" r="0.8" fill="#f4eede" />
      <circle cx="12" cy="5.7" r="0.8" fill="#f4eede" />
      <circle cx="15" cy="5.2" r="0.8" fill="#f4eede" />
      <path
        d="M3 16c2-2 3-2 5 0s3 2 5 0 3-2 5 0 3 2 3 2"
        stroke="#f4eede"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
