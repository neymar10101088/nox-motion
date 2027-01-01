import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, useShot } from '../engine/motion';
import type { Script } from '../engine/schema';
import { tint, type Palette } from '../engine/theme';
import type { Plan } from '../engine/timeline';
import { SingleLine } from './Type';
import { NoxMark } from '../art/NoxMark';

export function Iris({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill={color}>
      {Array.from({ length: 6 }, (_, i) => (
        <path
          d="M28 1 Q31 0 34 1 L49.5 10 L25 10 L13.5 29.8 L13.5 10 Z"
          transform={`rotate(${i * 60} 30 30)`}
          key={i}
        />
      ))}
    </svg>
  );
}

export function Stage({ theme }: { theme: Palette }) {
  const { v, frame } = useShot();
  const pulse = Math.sin(frame / 108);
  const sky = theme.nox
    ? [
        `radial-gradient(ellipse 58% 80% at ${80 + 3 * pulse}% 53%,#4d267aa6, transparent 80%)`,
        'radial-gradient(ellipse 72% 60% at 40% 120%,#56289099, transparent 88%)',
        'linear-gradient(130deg,#151125,#100d1e 50%,#1c1432)',
      ].join(',')
    : theme.dark
      ? [
          `radial-gradient(ellipse ${v ? '84% 27%' : '46% 62%'} at ${v ? '57% 43%' : '77% 48%'}, #16275388, transparent 78%)`,
          `radial-gradient(ellipse 50% 67% at ${32 + pulse * 5}% 115%, #28154688, transparent 69%)`,
          `radial-gradient(ellipse 49% 52% at 103% ${78 + pulse * 7}%, #0c3c4b59, transparent 74%)`,
          'linear-gradient(120deg,#080911,#04050b 62%,#0a0a17)',
        ].join(',')
      : theme.warm
        ? [
            'radial-gradient(ellipse at 26% 13%, #fffcf3a8, transparent 77%)',
            'radial-gradient(ellipse at 99% 100%, #e6d3ac4d, transparent 74%)',
          ].join(',')
        : 'linear-gradient(118deg,#fbfdff,#eef5ff)';
  const gridLine = 'rgba(52, 102, 174, 0.084)';
  return (
    <div className="absolute inset-0" style={{ backgroundColor: theme.bg, backgroundImage: sky }}>
      {theme.cyber && (
        <div
          className="absolute inset-0"
          style={{
            backgroundSize: '72px 72px',
            backgroundPosition: 'center',
            backgroundImage: `linear-gradient(${gridLine} 1.5px,transparent 1.5px),linear-gradient(90deg,${gridLine} 1.5px,transparent 1.5px)`,
            maskImage: 'radial-gradient(ellipse at 65% 49%, black 25%, #0005 90%)',
          }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("${staticFile('grain.png')}")`,
          opacity: theme.warm ? 0.059 : theme.dark ? 0.023 : 0.014,
        }}
      />
    </div>
  );
}

export function Masthead({ theme, script, plan }: { theme: Palette; script: Script; plan: Plan }) {
  const frame = useCurrentFrame();
  const { height, width } = useVideoConfig();
  const v = height > width;
  const current = plan.shots.findIndex((s) => frame < s.from + s.frames);
  const n = plan.shots.length;
  return (
    <div
      className="absolute flex items-center justify-between"
      style={{
        left: v ? 78 : 108,
        right: v ? 78 : 108,
        top: v ? 114 : 61,
        color: theme.ink,
        height: 52,
      }}
    >
      <div className="flex items-center gap-[17px]">
        {script.logo === 'iris' ? (
          <Iris size={v ? 48 : 43} color={theme.warm ? theme.accent : theme.ink} />
        ) : (
          <NoxMark size={v ? 61 : 58} mono={theme.dark ? undefined : theme.accent} />
        )}
        <SingleLine
          width={v ? 186 : 360}
          max={v ? 35 : 32}
          text={script.brand}
          weight={770}
          spacing={0.04}
        />
        {script.series && (
          <>
            <div
              style={{ height: 25, width: 2, background: tint(theme.muted, 0.45), margin: '0 5px' }}
            />
            <SingleLine
              text={script.series}
              width={v ? 228 : 440}
              max={v ? 27 : 25}
              weight={520}
              spacing={0.08}
              style={{ color: theme.muted }}
            />
          </>
        )}
      </div>
      <div className="flex items-center gap-[26px]" style={{ color: theme.muted }}>
        {script.episode && (
          <SingleLine
            width={v ? 135 : 210}
            max={v ? 23 : 21}
            text={script.episode}
            spacing={0.11}
            weight={650}
          />
        )}
        <div className="flex items-center gap-[7px]">
          {n <= 9 ? (
            plan.shots.map(({ from, index }) => {
              const expand =
                (index === 0 ? 1 : ease(frame, from, 24)) -
                (index + 1 < n ? ease(frame, plan.shots[index + 1].from, 24) : 0);
              return (
                <div
                  key={index}
                  style={{
                    backgroundColor: index <= current ? theme.accent : tint(theme.muted, 0.36),
                    opacity: index < current ? 0.62 : 1,
                    height: 6,
                    width: 14 + expand * 25,
                    borderRadius: theme.cyber ? 0 : 8,
                  }}
                />
              );
            })
          ) : (
            <div style={{ fontSize: 23 }}>
              {current + 1} / {n}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
