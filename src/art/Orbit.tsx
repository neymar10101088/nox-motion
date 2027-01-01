import { useId } from 'react';
import { useShot } from '../engine/motion';
import type { Palette } from '../engine/theme';

export function Orbit({ theme, wide = false }: { theme: Palette; wide?: boolean }) {
  const { frame, enter } = useShot();
  const id = 'o' + useId().replaceAll(':', '');
  const amount = wide ? 56 : 74;
  const progress = enter(-18, 104);
  return (
    <svg viewBox="0 0 960 900" width="100%" height="100%">
      <defs>
        <linearGradient id={id} x1="0" x2=".8" y1="0" y2=".87">
          <stop stopColor={theme.cool} />
          <stop offset=".26" stopColor={theme.hot} />
          <stop offset=".56" stopColor={theme.dark ? '#f2e0ff' : theme.accent} />
          <stop offset=".81" stopColor={theme.cool} />
          <stop offset="1" stopColor={theme.hot} />
        </linearGradient>
      </defs>
      <g
        transform={`translate(480 450) rotate(${-35 + 18 * progress + 11 * Math.sin(frame / 132)})`}
      >
        {Array.from({ length: amount }, (_, i) => {
          const t = i / (amount - 1);
          const a = t * Math.PI * 2;
          const y = 220 * Math.sin(a),
            x = 246 * Math.cos(a);
          const turn = 360 * t + 39 * Math.sin(a * 2 + frame / 96) + 50 * (1 - progress);
          return (
            <ellipse
              key={i}
              cx={0}
              cy={0}
              rx={144}
              ry={46 + Math.abs(Math.cos(a + frame / 97)) * 68}
              transform={`translate(${x} ${y}) rotate(${turn})`}
              fill="none"
              stroke={`url(#${id})`}
              strokeWidth={wide ? 2.4 : 3.5}
              opacity={0.48 + 0.4 * Math.cos(a + frame / 90) ** 2}
            />
          );
        })}
      </g>
    </svg>
  );
}
