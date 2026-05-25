import { useRoop } from '../lib/ThemeProvider';
import { fonts, palette, radii, space } from '../lib/theme';
import { Glass } from './Glass';

export function RoopPill({ variant = 'home' }: { readonly variant?: 'home' | 'chat' }) {
  const roop = useRoop();
  const small = variant === 'chat';
  return (
    <Glass
      radius={radii.pill}
      tint={roop.glassTint}
      style={{
        display: 'inline-flex',
        padding: small ? `4px ${space.sm}px` : `6px ${space.md}px`,
        alignSelf: 'flex-start',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span
          style={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: 4,
            background: roop.accent,
            boxShadow: `0 0 6px ${roop.accent}`,
            transition: 'background 600ms, box-shadow 600ms',
          }}
        />
        <span
          style={{
            color: palette.ink,
            fontFamily: fonts.body,
            fontSize: small ? 11 : 12,
            letterSpacing: 0.4,
          }}
        >
          {variant === 'home' ? 'Present as ' : ''}
          {roop.displayName}
        </span>
      </div>
    </Glass>
  );
}
