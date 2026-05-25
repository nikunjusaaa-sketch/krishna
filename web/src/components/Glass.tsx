import type { CSSProperties, ReactNode, MouseEventHandler } from 'react';
import { palette, radii } from '../lib/theme';

export interface GlassProps {
  readonly children?: ReactNode;
  readonly tint?: string;
  readonly radius?: number;
  readonly bordered?: boolean;
  readonly style?: CSSProperties;
  readonly onClick?: MouseEventHandler<HTMLDivElement>;
  readonly as?: 'div';
}

export function Glass({
  children,
  tint,
  radius = radii.card,
  bordered = true,
  style,
  onClick,
}: GlassProps) {
  const top = tint ?? palette.glassHigh;
  const bottom = tint ? 'rgba(255,255,255,0.02)' : palette.glassLow;
  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        borderRadius: radius,
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${top}, ${bottom})`,
        backdropFilter: 'blur(18px) saturate(120%)',
        WebkitBackdropFilter: 'blur(18px) saturate(120%)',
        border: bordered ? `1px solid ${palette.glassBorder}` : 'none',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
    >
      {/* inner top highlight */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 1,
          background: palette.glassHighlight,
          opacity: 0.6,
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}
