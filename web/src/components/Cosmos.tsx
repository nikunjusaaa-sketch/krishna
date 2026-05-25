import type { CSSProperties, ReactNode } from 'react';
import { useRoop } from '../lib/ThemeProvider';

export function Cosmos({ children }: { readonly children?: ReactNode }) {
  const roop = useRoop();
  const [c0, c1, c2] = roop.bgGradient;

  const bgStyle: CSSProperties = {
    position: 'absolute',
    inset: 0,
    background: `linear-gradient(180deg, ${c0} 0%, ${c1} 55%, ${c2} 100%)`,
    transition: `background ${roop.transitionMs}ms cubic-bezier(0.22,1,0.36,1)`,
  };

  return (
    <div style={{ position: 'relative', height: '100%', overflow: 'hidden', background: '#070617' }}>
      <div style={bgStyle} />
      <Nebula left="18%" top="22%" size={360} color={roop.accent2} delay={0} />
      <Nebula left="78%" top="34%" size={420} color={roop.accent2} delay={6} />
      <Nebula left="45%" top="78%" size={340} color={roop.accent2} delay={12} />
      <Stars />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(7,6,23,0.25)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', height: '100%', zIndex: 1 }}>{children}</div>
    </div>
  );
}

function Nebula({
  left,
  top,
  size,
  color,
  delay,
}: {
  readonly left: string;
  readonly top: string;
  readonly size: number;
  readonly color: string;
  readonly delay: number;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: '50%',
        background: color,
        opacity: 0.28,
        filter: 'blur(60px)',
        animation: `kr-drift 24s ease-in-out ${delay}s infinite alternate`,
        pointerEvents: 'none',
        transition: 'background 1200ms cubic-bezier(0.22,1,0.36,1)',
      }}
    />
  );
}

function Stars() {
  // deterministic star positions
  const stars: Array<{ x: number; y: number; r: number; o: number; d: number }> = [];
  let s = 7;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < 60; i++) {
    stars.push({
      x: rnd(),
      y: rnd(),
      r: rnd() < 0.85 ? 1 : 1.6,
      o: 0.18 + rnd() * 0.4,
      d: rnd() * 4,
    });
  }
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {stars.map((star, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${star.x * 100}%`,
            top: `${star.y * 100}%`,
            width: star.r * 2,
            height: star.r * 2,
            borderRadius: '50%',
            background: '#f4eede',
            opacity: star.o,
            animation: `kr-twinkle 3.6s ease-in-out ${star.d}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}
