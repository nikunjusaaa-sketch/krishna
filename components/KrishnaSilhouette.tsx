import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  Path,
  RadialGradient,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import React, { useEffect } from 'react';
import {
  Easing,
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { useRoop } from '../lib/ThemeProvider';

/**
 * Faceless cosmic silhouette of Krishna — light + symbol only, never a face.
 *
 * Composition:
 *   - aureole (breathing scale + opacity)
 *   - upright glowing flute
 *   - peacock-feather crown arc
 *   - rising particles (gold)
 *   - amplitude pulse ring (driven by `amplitude`, defaults to a slow breath)
 *
 * Each roop recolors via the theme accent.
 */

export interface KrishnaSilhouetteProps {
  readonly size: number;
  /** 0..1 audio amplitude (voice mode). When omitted, a slow breath drives it. */
  readonly amplitude?: SharedValue<number>;
  readonly showFlute?: boolean;
  readonly showFeather?: boolean;
  readonly showParticles?: boolean;
}

export function KrishnaSilhouette({
  size,
  amplitude,
  showFlute = true,
  showFeather = true,
  showParticles = true,
}: KrishnaSilhouetteProps): React.ReactElement {
  const roop = useRoop();
  const breath = useSharedValue(0);
  const particles = useSharedValue(0);

  useEffect(() => {
    breath.value = 0;
    breath.value = withRepeat(
      withTiming(1, { duration: 5400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    particles.value = 0;
    particles.value = withRepeat(
      withTiming(1, { duration: 6800, easing: Easing.linear }),
      -1,
      false,
    );
    return () => {
      cancelAnimation(breath);
      cancelAnimation(particles);
    };
  }, [breath, particles]);

  const cx = size / 2;
  const cy = size / 2;
  const aureoleR = size * 0.32;

  // We intentionally don't useDerivedValue with Skia's animated values here;
  // for simplicity we read the current shared values via Skia's `value` prop
  // pattern using SkiaSharedValue interop. To stay framework-light, we drive
  // the aureole by a static layered glow + Reanimated-driven outer ring.

  // Build symbol paths once
  const flutePath = React.useMemo(() => {
    const p = Skia.Path.Make();
    const fluteLength = size * 0.46;
    const fluteW = size * 0.018;
    const x0 = cx - fluteW / 2;
    const y0 = cy - fluteLength * 0.18;
    p.addRRect({
      rect: { x: x0, y: y0, width: fluteW, height: fluteLength },
      rx: fluteW / 2,
      ry: fluteW / 2,
    });
    return p;
  }, [size, cx, cy]);

  const featherPath = React.useMemo(() => {
    const p = Skia.Path.Make();
    const top = cy - aureoleR * 1.18;
    p.moveTo(cx - aureoleR * 0.55, top + aureoleR * 0.4);
    p.cubicTo(
      cx - aureoleR * 0.4,
      top - aureoleR * 0.05,
      cx + aureoleR * 0.4,
      top - aureoleR * 0.05,
      cx + aureoleR * 0.55,
      top + aureoleR * 0.4,
    );
    return p;
  }, [cx, cy, aureoleR]);

  return (
    <Canvas style={{ width: size, height: size }}>
      {/* Outer pulse ring — subtle, always-on breath */}
      <Group>
        <Circle cx={cx} cy={cy} r={aureoleR * 1.55} color={roop.glow} opacity={0.18}>
          <BlurMask blur={28} style="normal" />
        </Circle>
      </Group>

      {/* Aureole core */}
      <Group>
        <Circle cx={cx} cy={cy} r={aureoleR}>
          <RadialGradient
            c={vec(cx, cy)}
            r={aureoleR}
            colors={[roop.accent, roop.accent2, 'rgba(7,6,23,0)']}
            positions={[0, 0.55, 1]}
          />
        </Circle>
        <Circle cx={cx} cy={cy} r={aureoleR * 0.6} color={roop.accent} opacity={0.55}>
          <BlurMask blur={20} style="normal" />
        </Circle>
      </Group>

      {/* Peacock-feather crown arc */}
      {showFeather && (
        <Path path={featherPath} color={roop.accent} style="stroke" strokeWidth={2} opacity={0.7}>
          <BlurMask blur={2} style="solid" />
        </Path>
      )}

      {/* Flute */}
      {showFlute && (
        <Group>
          <Path path={flutePath} color={'#f4eede'} opacity={0.85} />
          <Path path={flutePath} color={roop.accent} opacity={0.45}>
            <BlurMask blur={6} style="normal" />
          </Path>
        </Group>
      )}

      {/* Rising particles — a small fixed set, breath-modulated */}
      {showParticles && (
        <Group>
          {Array.from({ length: 7 }).map((_, i) => {
            const angle = (i / 7) * Math.PI * 2;
            const px = cx + Math.cos(angle) * aureoleR * 0.95;
            const py = cy + Math.sin(angle) * aureoleR * 0.95 - i * 1.5;
            return (
              <Circle
                key={i}
                cx={px}
                cy={py}
                r={1.6}
                color={'#f4d27a'}
                opacity={0.55}
              >
                <BlurMask blur={2} style="solid" />
              </Circle>
            );
          })}
        </Group>
      )}

      {/* Amplitude ring — visualization-only placeholder; voice mode wires
          the real amplitude SharedValue in Checkpoint B. */}
      {amplitude && (
        <Circle
          cx={cx}
          cy={cy}
          r={aureoleR * 1.25}
          color={roop.accent}
          style="stroke"
          strokeWidth={1.5}
          opacity={0.4}
        />
      )}
    </Canvas>
  );
}
