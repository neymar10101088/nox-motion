import { Orbit } from '../art/Orbit';
import { useShot } from '../engine/motion';
import { tint } from '../engine/theme';
import { fit } from '../engine/typography';
import { Rich, SingleLine } from '../ui/Type';
import type { SceneProps } from './types';

export function QuoteCardScene({ scene, theme }: SceneProps<'quote'>) {
  const { v, enter, frame, reveal } = useShot();
  const rise = enter(-3, 69);
  const compact = !v && scene.lines.length === 3;
  const size = fit(
    scene.lines,
    v ? 748 : 1232,
    v ? 100 : compact ? 88 : 112,
    theme.display,
    theme.weight,
    -0.037,
  );
  const width = v ? 902 : 1414;
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          maskImage: v
            ? 'linear-gradient(transparent 9%, black 19%,black 69%,transparent 84%)'
            : 'linear-gradient(transparent 8%,black 26%,black 70%,#0002 97%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(ellipse 45% 56% at ${24 + Math.sin(frame / 75) * 8}% 41%,${tint(theme.cool, theme.dark ? 0.49 : 0.18)},transparent), radial-gradient(ellipse 36% 60% at 78% ${66 + Math.cos(frame / 80) * 11}%,${tint(theme.hot, theme.dark ? 0.34 : 0.18)},transparent)`,
          }}
        />
        <div
          className="absolute"
          style={{
            left: v ? -450 : -364,
            top: v ? 37 : -374,
            width: v ? 1450 : 1710,
            height: v ? 1710 : 1740,
            transform: `rotate(${-16 + 8 * Math.sin(frame / 130)}deg)`,
            opacity: theme.warm ? 0.54 : 0.75,
          }}
        >
          <Orbit theme={theme} wide />
        </div>
        <div
          className="absolute"
          style={{
            right: v ? -374 : -191,
            bottom: v ? 222 : -186,
            width: v ? 935 : 959,
            height: v ? 1010 : 1014,
            transform: `rotate(${40 - 19 * Math.sin(frame / 113)}deg)`,
            opacity: theme.warm ? 0.48 : 0.75,
          }}
        >
          <Orbit theme={theme} />
        </div>
      </div>
      <div
        className="absolute flex flex-col items-center justify-center text-center"
        style={{
          left: v ? 89 : 253,
          top: v ? 429 : 200,
          width,
          height: v ? 880 : 608,
          opacity: rise,
          transform:
            rise === 1
              ? 'none'
              : `perspective(1500px) translateY(${(1 - rise) * 55}px) rotateX(${-8 * (1 - rise)}deg) scale(${0.94 + 0.06 * rise})`,
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            borderRadius: theme.warm ? 10 : theme.radius + 8,
            backdropFilter: 'blur(32px) saturate(1.24)',
            background: `linear-gradient(130deg, ${tint(theme.sheet, 0.44)}, ${tint(theme.sheet, theme.dark ? 0.64 : 0.74)} 54%, ${tint(theme.sheet, 0.52)})`,
            border: `2px solid ${theme.dark ? '#d4e2ff40' : theme.warm ? '#b28a6a69' : '#ffffffee'}`,
            boxShadow: theme.dark
              ? '0 34px 100px #0007, inset 0 2px 2px #ffffff22'
              : '0 30px 86px #19263e1a,inset 0 2px 1px #fff9',
          }}
        />
        <div
          className="relative flex items-center justify-center"
          style={{ gap: 18, marginBottom: v ? 60 : compact ? 23 : 32, ...reveal(9, 27) }}
        >
          <svg width={v ? 92 : 70} height={v ? 73 : 55} viewBox="0 0 102 80" fill={theme.accent}>
            {[0, 55].map((x) => (
              <path
                key={x}
                transform={`translate(${x} 0)`}
                d="M43 0C15 8 0 27 0 54Q0 80 24 80Q46 80 46 58Q46 38 22 37Q24 23 46 12Z"
              />
            ))}
          </svg>
          {scene.eyebrow && (
            <SingleLine
              text={scene.eyebrow}
              width={v ? 567 : 660}
              max={23}
              spacing={0.14}
              weight={690}
              style={{ color: theme.accent }}
            />
          )}
        </div>
        <div
          className="relative"
          style={{
            fontSize: size,
            fontFamily: theme.display,
            fontWeight: theme.weight,
            letterSpacing: '-0.037em',
            lineHeight: 1.27,
          }}
        >
          {scene.lines.map((line, i) => (
            <div key={i} className="whitespace-pre" style={reveal(14 + i * 14, 43)}>
              <Rich text={line} theme={theme} />
            </div>
          ))}
        </div>
        {scene.attribution && (
          <SingleLine
            text={scene.attribution}
            width={width - 145}
            max={v ? 35 : 32}
            weight={510}
            spacing={0.005}
            style={{ marginTop: v ? 66 : compact ? 28 : 43, color: theme.muted, ...reveal(53, 26) }}
          />
        )}
      </div>
    </>
  );
}
