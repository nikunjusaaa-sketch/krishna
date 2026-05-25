import { ROOP_LIST } from '../lib/roops';
import { useTheme } from '../lib/ThemeProvider';
import { fonts, palette, radii, space } from '../lib/theme';

export function Gallery() {
  const { setRoop } = useTheme();
  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: `${space.xl}px ${space.lg}px 160px` }}>
      <h1 style={{ fontFamily: fonts.display, fontSize: 28, color: palette.ink, margin: 0 }}>Darshan</h1>
      <p
        style={{
          fontFamily: fonts.body,
          fontSize: 14,
          color: palette.inkSoft,
          margin: `4px 0 ${space.lg}px`,
        }}
      >
        The seven roops Krishna arrives in. Tap any card to re-theme the world.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: space.md,
        }}
      >
        {ROOP_LIST.map((roop) => (
          <button
            key={roop.id}
            onClick={() => setRoop(roop.id)}
            style={{
              background: 'transparent',
              border: 'none',
              padding: 0,
              borderRadius: radii.card,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                position: 'relative',
                aspectRatio: '3 / 4',
                borderRadius: radii.card,
                overflow: 'hidden',
                background: `linear-gradient(180deg, ${roop.bgGradient[0]}, ${roop.bgGradient[1]}, ${roop.bgGradient[2]})`,
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '32%',
                  width: 80,
                  height: 80,
                  marginLeft: -40,
                  marginTop: -40,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${roop.accent} 0%, ${roop.accent2} 60%, transparent 100%)`,
                  filter: 'blur(2px)',
                  opacity: 0.85,
                  boxShadow: `0 0 40px ${roop.glow}`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: space.lg,
                  background: 'linear-gradient(180deg, transparent 0%, rgba(7,6,23,0.7) 100%)',
                }}
              >
                <p style={{ fontFamily: fonts.display, fontSize: 18, color: palette.ink, margin: 0 }}>
                  {roop.displayName}
                </p>
                <p
                  style={{
                    fontFamily: fonts.body,
                    fontSize: 12,
                    color: palette.inkSoft,
                    margin: '2px 0 0',
                  }}
                >
                  {roop.subtitle}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
