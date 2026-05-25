import type { ReactNode } from 'react';
import { Glass } from '../components/Glass';
import { fonts, palette, radii, space } from '../lib/theme';

export interface OnboardingShellProps {
  readonly children: ReactNode;
  readonly primary?: { readonly label: string; readonly onClick: () => void; readonly disabled?: boolean };
  readonly secondary?: { readonly label: string; readonly onClick: () => void };
}

export function OnboardingShell({ children, primary, secondary }: OnboardingShellProps) {
  return (
    <div
      style={{
        height: '100%',
        padding: `${space.xxl}px ${space.xl}px`,
        display: 'flex',
        flexDirection: 'column',
        animation: 'kr-fade-in 600ms ease-out both',
      }}
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {children}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: space.md,
          paddingBottom: space.xl,
        }}
      >
        {primary && (
          <button
            onClick={primary.onClick}
            disabled={primary.disabled}
            style={{
              opacity: primary.disabled ? 0.4 : 1,
              border: 'none',
              padding: 0,
              background: 'transparent',
            }}
          >
            <Glass
              radius={radii.pill}
              style={{
                padding: `${space.md}px ${space.xxl}px`,
                minWidth: 200,
                textAlign: 'center',
              }}
            >
              <span style={{ fontFamily: fonts.display, fontSize: 16, color: palette.ink }}>
                {primary.label}
              </span>
            </Glass>
          </button>
        )}
        {secondary && (
          <button
            onClick={secondary.onClick}
            style={{
              background: 'transparent',
              border: 'none',
              padding: space.sm,
              color: palette.inkSoft,
              fontFamily: fonts.body,
              fontSize: 13,
            }}
          >
            {secondary.label}
          </button>
        )}
      </div>
    </div>
  );
}
