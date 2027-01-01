import { useId } from 'react';
import { Img, staticFile } from 'remotion';
import { useShot } from '../engine/motion';
import type { Palette } from '../engine/theme';

// 画面中的裁切窗用原图的 1254 × 1254 坐标定义。原始 PNG 仍可在其他版式中完整使用。
const silhouette =
  'M223 1254 C230 1181 266 1149 309 1110 Q210 1084 216 973 Q216 939 269 910 L249 888 Q206 912 172 864 C118 877 86 778 86 694 Q87 570 188 522 L196 489 L205 468 C196 363 212 224 267 210 Q313 181 433 275 Q622 194 819 275 C910 198 965 184 997 225 Q1048 323 1030 455 L1058 517 Q1146 561 1154 687 C1154 786 1114 882 1067 866 Q1023 910 994 891 L977 907 Q1043 958 1005 1041 Q993 1091 932 1111 Q1003 1167 1027 1254Z';
// 耳机梁与头顶间的空隙，采用偶奇规则。
const fur = Array.from({ length: 90 }, (_, i) => {
  const x = 716 - i * 2.03;
  const y = 345 + 0.00168 * (x - 625) ** 2 + 1.6 * Math.sin(i * 4) + 1.4 * Math.cos(i * 9.4);
  return `L${x.toFixed(1)} ${y.toFixed(1)}`;
}).join('');
const head =
  silhouette + ' M492 316 Q625 285 758 317 Q739 335 718 359 ' + fur + ' Q514 337 492 316Z';

export function NoxArt({ theme }: { theme: Palette }) {
  const { v, frame, enter } = useShot();
  const id = 'ear-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const accent = theme.dark ? '#d2afff' : theme.accent;
  const pop = enter(-14, 72, 'glide');
  return (
    <div
      className="absolute inset-0"
      style={{ transformOrigin: 'center bottom', transform: `scale(${0.93 + 0.07 * pop})` }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse closest-side at 51% 58%,${theme.dark ? '#9e60eead' : '#ce96f480'},transparent)`,
          transform: 'scale(1.46)',
        }}
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1254 1254">
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path d={head} transform={`scale(${1 / 1254})`} clipRule="evenodd" />
          </clipPath>
        </defs>
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            cx={626}
            cy={693}
            rx={535 + i * 38}
            ry={465 + i * 23}
            transform={`rotate(${-28 + 8 * Math.sin(frame / 88)} 626 693)`}
            stroke={accent}
            fill="none"
            strokeOpacity={0.28 - i * 0.072}
            strokeWidth={i ? 1.8 : 3}
            strokeDasharray={i === 1 ? '4 13' : undefined}
          />
        ))}
      </svg>
      <div
        className="absolute inset-0"
        style={{
          filter: theme.dark
            ? 'drop-shadow(0 -6px 35px #bc83ff60)'
            : 'drop-shadow(0 22px 36px #59427a33)',
          maskImage: v ? 'linear-gradient(black 86%,transparent 100%)' : undefined,
        }}
      >
        <Img
          src={staticFile('brand/nox.png')}
          className="h-full w-full"
          alt=""
          style={{ clipPath: `url(#${id})` }}
        />
      </div>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1254 1254" aria-hidden>
        {[
          [100, 341, 43],
          [1141, 394, 27],
          [29, 868, 22],
          [1060, 193, 17],
          [136, 261, 13],
          [1114, 978, 50],
          [237, 1009, 12],
        ].map(([x, y, r], i) => {
          const f = 0.87 + 0.13 * Math.sin(frame / 19 + i * 2);
          return (
            <path
              d="M0-1 Q.09-.09 1 0 Q.09.09 0 1 Q-.09.09 -1 0 Q-.09-.09 0-1"
              key={i}
              transform={`translate(${x} ${y + Math.sin(frame / 53 + i) * 8}) scale(${r * f * enter(i * 3, 52, 'pop')}) rotate(${i % 2 ? 10 : 0})`}
              fill={i % 3 === 0 ? theme.hot : i % 2 ? accent : theme.ink}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function NoxWaves({ theme }: { theme: Palette }) {
  const { frame, v } = useShot();
  const id = 'pulse-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={id}>
          <stop stopColor={theme.accent} />
          <stop offset=".42" stopColor={theme.cool} />
          <stop offset="1" stopColor={theme.hot} />
        </linearGradient>
      </defs>
      <g transform={v ? 'translate(0 -153) scale(1 .67)' : ''} opacity={theme.dark ? 0.8 : 0.52}>
        {Array.from({ length: 24 }, (_, i) => {
          const n = i / 23,
            w = Math.sin(frame / 63 + i / 16);
          return (
            <path
              key={i}
              fill="none"
              stroke={`url(#${id})`}
              strokeOpacity={0.23 + 0.16 * (1 - n)}
              strokeWidth={1.4}
              d={`M-50 ${803 + n * 190 + w * 17} C420 ${1020 + n * 247},730 ${945 - n * 218 + w * 34},1075 ${764 + n * 87} S1648 ${865 + n * 215 + w * 50},1980 ${504 + n * 220 + w * 34}`}
            />
          );
        })}
      </g>
      {Array.from({ length: 54 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 873.3) % 1910}
          cy={((i * 517.7) % 1010) + 30}
          r={(i % 3) + 1}
          fill={theme.accent}
          opacity={0.2 + 0.18 * Math.sin(i + frame / 32)}
        />
      ))}
    </svg>
  );
}
