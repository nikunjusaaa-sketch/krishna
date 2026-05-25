import { useRoop } from '../lib/ThemeProvider';

/**
 * Faceless cosmic silhouette — light + symbol only, never a face.
 * Web port: SVG instead of Skia. Same composition: aureole, flute,
 * peacock-feather arc, particles, optional amplitude pulse ring.
 */
export interface KrishnaSilhouetteProps {
  readonly size: number;
  /** 0..1 — when set, the outer ring scales with this (voice mode). */
  readonly amplitude?: number;
}

export function KrishnaSilhouette({ size, amplitude }: KrishnaSilhouetteProps) {
  const roop = useRoop();
  const cx = size / 2;
  const cy = size / 2;
  const aureoleR = size * 0.32;

  // amplitude drives ring radius; if absent, CSS animation handles the breath
  const ringR = amplitude !== undefined ? aureoleR * (1.45 + amplitude * 0.45) : aureoleR * 1.55;
  const ringOpacity = amplitude !== undefined ? 0.25 + amplitude * 0.45 : 0.4;

  const id = `aureole-${roop.id}`;
  const glowId = `glow-${roop.id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={roop.accent} stopOpacity={1} />
          <stop offset="55%" stopColor={roop.accent2} stopOpacity={0.85} />
          <stop offset="100%" stopColor="#070617" stopOpacity={0} />
        </radialGradient>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* Outer soft glow */}
      <circle
        cx={cx}
        cy={cy}
        r={aureoleR * 1.55}
        fill={roop.glow}
        opacity={0.18}
        filter={`url(#${glowId})`}
      />

      {/* Amplitude / breath ring */}
      <circle
        cx={cx}
        cy={cy}
        r={ringR}
        fill="none"
        stroke={roop.accent}
        strokeWidth={1.5}
        opacity={ringOpacity}
        style={{
          transition: amplitude !== undefined ? 'r 120ms linear, opacity 120ms linear' : undefined,
          animation: amplitude === undefined ? 'kr-ring-breath 5.4s ease-in-out infinite' : undefined,
          transformOrigin: `${cx}px ${cy}px`,
        }}
      />

      {/* Aureole core */}
      <circle
        cx={cx}
        cy={cy}
        r={aureoleR}
        fill={`url(#${id})`}
        style={{
          animation: 'kr-aureole-breath 5.4s ease-in-out infinite',
          transformOrigin: `${cx}px ${cy}px`,
        }}
      />

      {/* Inner core glow */}
      <circle
        cx={cx}
        cy={cy}
        r={aureoleR * 0.6}
        fill={roop.accent}
        opacity={0.55}
        filter={`url(#${glowId})`}
      />

      {/* Peacock-feather crown arc */}
      <path
        d={featherPath(cx, cy, aureoleR)}
        stroke={roop.accent}
        strokeWidth={2}
        fill="none"
        opacity={0.7}
      />

      {/* Flute */}
      <FluteShape cx={cx} cy={cy} size={size} accent={roop.accent} />

      {/* Rising particles around aureole */}
      {Array.from({ length: 7 }).map((_, i) => {
        const angle = (i / 7) * Math.PI * 2;
        const px = cx + Math.cos(angle) * aureoleR * 0.95;
        const py = cy + Math.sin(angle) * aureoleR * 0.95 - i * 1.5;
        return <circle key={i} cx={px} cy={py} r={1.6} fill="#f4d27a" opacity={0.55} />;
      })}
    </svg>
  );
}

function featherPath(cx: number, cy: number, aureoleR: number): string {
  const top = cy - aureoleR * 1.18;
  const x1 = cx - aureoleR * 0.55;
  const y1 = top + aureoleR * 0.4;
  const cx1 = cx - aureoleR * 0.4;
  const cy1 = top - aureoleR * 0.05;
  const cx2 = cx + aureoleR * 0.4;
  const cy2 = top - aureoleR * 0.05;
  const x2 = cx + aureoleR * 0.55;
  const y2 = top + aureoleR * 0.4;
  return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
}

function FluteShape({
  cx,
  cy,
  size,
  accent,
}: {
  readonly cx: number;
  readonly cy: number;
  readonly size: number;
  readonly accent: string;
}) {
  const fluteLength = size * 0.46;
  const fluteW = size * 0.018;
  const x0 = cx - fluteW / 2;
  const y0 = cy - fluteLength * 0.18;
  return (
    <g>
      <rect x={x0} y={y0} width={fluteW} height={fluteLength} rx={fluteW / 2} fill="#f4eede" opacity={0.85} />
      <rect
        x={x0}
        y={y0}
        width={fluteW}
        height={fluteLength}
        rx={fluteW / 2}
        fill={accent}
        opacity={0.45}
        style={{ filter: 'blur(3px)' }}
      />
    </g>
  );
}
