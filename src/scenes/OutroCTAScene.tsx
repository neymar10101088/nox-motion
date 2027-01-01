import { useShot } from '../engine/motion';
import { tint } from '../engine/theme';
import { fit } from '../engine/typography';
import { Iris } from '../ui/Stage';
import { NoxMark } from '../art/NoxMark';
import type { Script } from '../engine/schema';
import { Rich, SingleLine } from '../ui/Type';
import type { SceneProps } from './types';

export function OutroCTAScene({
  scene,
  theme,
  logo,
}: SceneProps<'outro'> & { logo: Script['logo'] }) {
  const { v, enter, frame, reveal } = useShot();
  const p = enter(-5, 70, 'pop');
  const cta = enter(43, 64, 'pop');
  const size = fit(
    scene.lines,
    v ? 910 : 1450,
    v ? 127 : scene.lines.length > 2 ? 99 : 132,
    theme.display,
    theme.weight,
    -0.043,
  );
  return (
    <>
      <div
        className="absolute"
        style={{
          width: v ? 1500 : 2150,
          height: v ? 1640 : 1480,
          left: v ? -210 : -115,
          top: v ? 56 : -244,
          background: `radial-gradient(ellipse closest-side,${tint(theme.accent, theme.dark ? 0.17 : 0.075)},transparent 85%)`,
        }}
      />
      <div
        className="absolute inset-x-0 flex flex-col items-center justify-center text-center"
        style={{ height: v ? 1220 : 720, top: v ? 254 : 152 }}
      >
        <div
          className="relative"
          style={{
            display: logo === 'none' ? 'none' : undefined,
            marginBottom: v ? 89 : 48,
            transform: `rotate(${-77 * (1 - p)}deg) scale(${p})`,
          }}
        >
          {logo === 'nox' ? (
            <NoxMark size={v ? 149 : 123} mono={theme.dark ? undefined : theme.accent} />
          ) : logo === 'iris' ? (
            <Iris size={v ? 136 : 102} color={theme.accent} />
          ) : null}
          {[1, 2, 3].map((i) => {
            const pulse = enter(9 * i, 110);
            return (
              <div
                key={i}
                className="absolute inset-0 rounded-full"
                style={{
                  opacity: 0.44 * Math.sin(pulse * Math.PI),
                  border: `1.7px solid ${theme.accent}`,
                  transform: `scale(${1.2 + pulse * 2})`,
                }}
              />
            );
          })}
        </div>
        {scene.eyebrow && (
          <SingleLine
            text={scene.eyebrow}
            width={v ? 860 : 1000}
            max={25}
            spacing={0.14}
            style={{ color: theme.muted, marginBottom: 20, ...reveal(10) }}
          />
        )}
        <div
          style={{
            fontSize: size,
            lineHeight: 1.2,
            fontFamily: theme.display,
            fontWeight: theme.weight,
            letterSpacing: '-0.043em',
          }}
        >
          {scene.lines.map((text, i) => (
            <div key={i} className="whitespace-pre" style={reveal(7 + i * 11, 52)}>
              <Rich text={text} theme={theme} />
            </div>
          ))}
        </div>
        <div
          className="flex items-center justify-center"
          style={{
            marginTop: v ? 98 : 60,
            gap: 26,
            backgroundColor: theme.accent,
            color: theme.accentInk,
            padding: v ? '28px 56px' : '22px 46px',
            borderRadius: theme.warm ? 6 : theme.cyber ? 18 : 100,
            boxShadow: `0 18px 66px ${tint(theme.accent, theme.dark ? 0.2 : 0.14)}`,
            opacity: cta,
            transform: `scale(${0.87 + 0.13 * cta}) translateY(${(1 - cta) * 42}px)`,
          }}
        >
          <SingleLine
            text={scene.cta}
            width={v ? 622 : 1024}
            max={v ? 45 : 37}
            weight={680}
            spacing={0.018}
          />
          <svg
            viewBox="0 0 48 48"
            width={v ? 46 : 39}
            height={v ? 46 : 39}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ transform: `translateX(${3 * Math.sin(frame / 17)}px)` }}
          >
            <path d="M8 40L39 9M11 9H39V37" />
          </svg>
        </div>
      </div>
    </>
  );
}
