import { Chip } from '../art/Chip';
import { Coin } from '../art/Coin';
import { Orbit } from '../art/Orbit';
import { NoxArt, NoxWaves } from '../art/Nox';
import { useShot } from '../engine/motion';
import { tint } from '../engine/theme';
import { fit, splitWords } from '../engine/typography';
import { Eyebrow, SingleLine, accentStyle } from '../ui/Type';
import type { SceneProps } from './types';

const arts = { nox: NoxArt, chip: Chip, coin: Coin, orbit: Orbit };
export function KineticTitleScene({ scene, theme }: SceneProps<'title'>) {
  const { v, enter, frame, beat } = useShot();
  const Art = arts[scene.art];
  const cat = scene.art === 'nox';
  const size = fit(
    scene.lines,
    v ? 910 : cat ? 790 : 918,
    scene.lines.length === 3 ? (v ? 108 : 128) : v ? 148 : cat ? 185 : 154,
    theme.display,
    theme.weight,
    -0.05,
  );
  const words = scene.lines.map(splitWords);
  const count = words.flat().length;
  const launch = enter(-19, 100);
  const textWidth = v ? 920 : 928;
  let word = 0;
  return (
    <>
      {cat && <NoxWaves theme={theme} />}
      <div
        className="absolute"
        style={{
          width: cat ? (v ? 897 : 1070) : v ? 806 : 934,
          height: cat ? (v ? 897 : 1070) : v ? 736 : 862,
          left: cat ? (v ? 92 : 856) : v ? 137 : 941,
          top: cat ? (v ? 85 : 12) : v ? 175 : 73,
          transformOrigin: cat ? 'center bottom' : undefined,
          transform: `scale(${0.89 + 0.11 * launch})`,
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse closest-side,${tint(theme.hot, theme.dark ? 0.17 : 0.1)},${tint(theme.cool, theme.dark ? 0.18 : 0.055)} 54%,transparent)`,
            opacity: 0.89 + Math.cos(frame / 43) * 0.1,
          }}
        />
        <div className="absolute inset-0">
          <Art theme={theme} />
        </div>
      </div>
      <div
        className="absolute flex flex-col justify-center"
        style={{
          left: v ? 82 : cat ? 137 : 112,
          top: v ? (cat ? 975 : 897) : 190,
          width: textWidth,
          height: v ? 548 : 660,
        }}
      >
        <div style={{ marginBottom: v ? 32 : 38, opacity: 0.85 + 0.15 * enter(-8, 44) }}>
          {cat && scene.eyebrow ? (
            <div
              className="flex items-center"
              style={{ gap: 22, color: theme.nox ? theme.hot : theme.accent }}
            >
              <svg width="74" height="43" viewBox="0 0 74 43" aria-hidden>
                {[13, 24, 38, 21, 34, 19, 10].map((h, i) => {
                  const half = h * (0.42 + 0.08 * Math.sin(frame / 7 + i));
                  return (
                    <path
                      key={i}
                      d={`M${5 + i * 10.6} ${21 - half}v${2 * half}`}
                      stroke="currentColor"
                      strokeWidth="6.3"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
              <SingleLine text={scene.eyebrow} width={790} max={31} weight={680} spacing={0.12} />
            </div>
          ) : (
            <Eyebrow text={scene.eyebrow} theme={theme} />
          )}
        </div>
        <div
          style={{
            fontFamily: theme.display,
            fontWeight: theme.weight,
            fontSize: size,
            letterSpacing: '-0.05em',
            lineHeight: theme.warm ? 1.23 : 1.16,
          }}
        >
          {words.map((row, i) => (
            <div className="whitespace-pre" key={i}>
              {row.map(({ text, highlight }, j) => {
                const index = word++;
                const wait = index * Math.min(6, 40 / count);
                const p = enter(wait - 9, 57, 'pop');
                const lead = enter(wait - 4, 54);
                const bright = enter(wait + 10, 64);
                const length = row
                  .filter((t) => t.highlight)
                  .reduce((n, t) => n + t.text.length, 0);
                const before = row
                  .slice(0, j)
                  .filter((t) => t.highlight)
                  .reduce((n, t) => n + t.text.length, 0);
                return (
                  <span
                    key={j}
                    className="relative inline-block"
                    style={{
                      opacity: 0.84 + 0.16 * lead,
                      transformOrigin: 'bottom left',
                      transform:
                        p === 1
                          ? 'none'
                          : `perspective(850px) translateY(${(1 - p) * size * 0.15}px) rotateX(${(1 - p) * -14}deg) scale(${0.93 + 0.07 * p})`,
                    }}
                  >
                    <span
                      style={
                        highlight
                          ? {
                              ...accentStyle(theme),
                              backgroundSize: `${(length / text.length) * 100}% 100%`,
                              backgroundPositionX: `${(before / Math.max(length - text.length, 1)) * 100}%`,
                            }
                          : undefined
                      }
                    >
                      {text}
                    </span>
                    {highlight && theme.warm && (
                      <svg
                        viewBox="0 0 100 10"
                        preserveAspectRatio="none"
                        className="absolute left-0 w-full"
                        style={{ bottom: '-0.06em', height: '0.09em', opacity: 0.7 }}
                      >
                        <path
                          d="M0 6 Q45 -2 100 5 L100 8 Q44 7 0 10Z"
                          fill={theme.accent}
                          transform={`scale(${bright} 1)`}
                        />
                      </svg>
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        {scene.deck && (
          <SingleLine
            text={scene.deck}
            width={textWidth - 10}
            max={v ? 35 : 34}
            weight={500}
            spacing={0.008}
            style={{
              marginTop: v ? 42 : 50,
              color: theme.muted,
              opacity: 0.74 + 0.26 * enter(33, 49),
              transform: `translateY(${(1 - enter(33, 49)) * beat * 18}px)`,
            }}
          />
        )}
      </div>
    </>
  );
}
