import { useRoop } from '../lib/ThemeProvider';

export function BreathingCircle({ size = 220 }: { readonly size?: number }) {
  const roop = useRoop();
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: roop.accent,
          opacity: 0.35,
          boxShadow: `0 0 60px ${roop.accent}`,
          animation: 'kr-breath 7s ease-in-out infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: size * 0.42,
          height: size * 0.42,
          marginLeft: -(size * 0.42) / 2,
          marginTop: -(size * 0.42) / 2,
          borderRadius: '50%',
          border: `1px solid ${roop.accent}`,
          opacity: 0.55,
        }}
      />
    </div>
  );
}
