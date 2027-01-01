import { useId } from 'react';
import { useShot } from '../engine/motion';
import type { Palette } from '../engine/theme';

const indexes = (n: number) => Array.from({ length: n }, (_, i) => i);
const rad = (n: number) => (n * Math.PI) / 180;
const point = (radius: number, a: number) =>
  `${Math.cos(rad(a)) * radius} ${Math.sin(rad(a)) * radius}`;
const ridges = indexes(150)
  .map((i) => `M${point(170, i * 2.4)}L${point(182, i * 2.4)}`)
  .join('');
const guilloche = indexes(84)
  .map((i) => {
    const start = (i * 360) / 84;
    return `M${point(110, start)}Q${point(225, start + 16)} ${point(112, start + 28)}`;
  })
  .join('');

export function Coin({ theme }: { theme: Palette }) {
  const uid = 'm' + useId().replaceAll(':', '');
  const id = (key: string) => uid + key;
  const paint = (key: string) => `url(#${id(key)})`;
  const { frame, enter } = useShot();
  const { warm, cyber, dark } = theme;
  const hi = warm ? '#fff4c6' : cyber ? '#e6faff' : '#ebfaff';
  const lo = warm ? '#773019' : cyber ? '#073eb5' : '#193e74';
  const flash = warm ? '#ffd185' : cyber ? '#69c5ff' : '#8ebcfe';
  const mid = warm ? '#c9672e' : cyber ? '#327afa' : '#687ade';
  const black = warm ? '#461a11' : cyber ? '#001258' : '#181833';
  const copper = [lo, mid, hi, mid, lo, flash, hi, flash, mid, lo, black, lo, mid, hi, mid, lo];
  const gold = [mid, hi, flash, mid, flash, hi, mid, lo, flash, mid, hi, mid, lo, flash, mid, hi];
  const gradient = (key: string, colors: string[], angle = 0) => (
    <linearGradient id={id(key)} gradientTransform={`rotate(${angle} 0.5 0.5)`}>
      {colors.map((v, i) => (
        <stop stopColor={v} key={i} offset={i / (colors.length - 1)} />
      ))}
    </linearGradient>
  );
  const lift = enter(-10, 92);
  const mark =
    'M-108 -111H-61L0 -18L61 -111H108L34 -5H82V22H21V46H82V73H21V113H-21V73H-82V46H-21V22H-82V-5H-34Z';

  // 在局部坐标内压扁圆面，沿法线挤出滚花边。高光和压印有不同的转动速度。
  const piece = (
    x: number,
    y: number,
    r: number,
    tilt: number,
    rotation: number,
    depth: number,
    spin: number,
    main = false,
  ) => {
    const scale = r / 200,
      t = depth / scale;
    return (
      <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
        <path
          d={`M-200 0H200V${t}A200 ${200 * tilt} 0 0 1 -200 ${t}Z`}
          fill={paint('edge')}
          stroke={lo}
          strokeWidth="1.4"
        />
        <path
          d={indexes(88)
            .map((i) => {
              const a = ((i + 0.5) * Math.PI) / 88;
              return `M${Math.cos(a) * 200} ${Math.sin(a) * 200 * tilt}v${t - 2}`;
            })
            .join(' ')}
          stroke={black}
          strokeOpacity={0.47}
          strokeWidth={2.6}
        />
        <path
          d={`M-199 ${t - 3}A199 ${199 * tilt} 0 0 0 199 ${t - 3}`}
          fill="none"
          stroke={hi}
          opacity={0.47}
          strokeWidth={1.4}
        />
        <g transform={`scale(1 ${tilt})`}>
          <circle r="200" fill={paint('rim')} stroke={hi} strokeWidth={2} />
          <circle r="194" fill={paint('face')} stroke={lo} strokeWidth={1.5} />
          <circle r="188" fill="none" stroke={paint('rim')} strokeWidth={5} />
          {main ? (
            <g transform={`rotate(${spin})`}>
              <path d={ridges} stroke={lo} strokeWidth={2.95} />
              <path d={ridges} stroke={hi} strokeWidth={1.8} transform="rotate(0.66)" />
              <circle r="164" stroke={paint('rim')} strokeWidth={4.6} fill={paint('flat')} />
              <path d={guilloche} fill="none" stroke={lo} strokeOpacity="0.75" strokeWidth={0.9} />
              <path
                d={guilloche}
                fill="none"
                stroke={hi}
                strokeOpacity="0.88"
                strokeWidth={0.9}
                transform="rotate(1.8)"
              />
              <circle r="124" fill={paint('face')} stroke={paint('rim')} strokeWidth={4} />
              <circle
                r="115"
                fill="none"
                stroke={lo}
                strokeDasharray="1.6 3.6"
                strokeWidth={1.75}
              />
              <g transform="scale(.83)">
                <path d={mark} transform="translate(-2 10)" fill={black} opacity="0.57" />
                <path d={mark} transform="translate(0 6)" fill={lo} />
                <path
                  d={mark}
                  fill={paint('emboss')}
                  stroke={hi}
                  strokeWidth={2.2}
                  strokeLinejoin="round"
                />
              </g>
            </g>
          ) : (
            <>
              <circle r="158" stroke={lo} fill="transparent" strokeWidth="3" />
              <path d={ridges} fill="none" stroke={lo} strokeWidth="2.3" />
              <circle r="146" fill={paint('flat')} stroke={hi} strokeWidth={4} />
              <path d={mark} fill={paint('rim')} stroke={lo} strokeWidth="2" />
            </>
          )}
          <circle r="196" fill={paint('flash')} opacity={main ? 0.43 : 0.22} />
        </g>
      </g>
    );
  };
  const mainTilt = 0.82 + Math.sin(frame / 88) * 0.055 - (1 - lift) * 0.35;
  return (
    <svg viewBox="0 0 960 900" width="100%" height="100%">
      <defs>
        {gradient('edge', copper)}
        {gradient('rim', gold, 26)}
        {gradient('flat', [flash, hi, mid, flash], 53)}
        {gradient('face', [hi, flash, mid, flash, hi], 52)}
        {gradient('emboss', [lo, mid, lo, black, mid], 55)}
        <linearGradient
          id={id('flash')}
          gradientTransform={`rotate(${36 + Math.sin(frame / 62) * 12} .5 .5)`}
        >
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".28" stopColor="white" stopOpacity="0.48" />
          <stop offset=".5" stopColor="white" stopOpacity="0" />
          <stop offset=".8" stopColor="white" stopOpacity="0.42" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id('shadow')}>
          <stop stopColor={dark ? mid : black} stopOpacity="0.48" />
          <stop offset="1" stopColor={black} stopOpacity="0" />
        </radialGradient>
        <pattern
          id={id('dots')}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(15)"
        >
          <circle cx="3.5" cy="3.5" r="1.7" fill={theme.accent} />
        </pattern>
      </defs>
      <g transform={`translate(484 428) scale(${0.91 + 0.09 * lift})`}>
        <circle r="338" fill={paint('dots')} opacity={warm ? 0.46 : 0.2} />
        <circle r="356" fill="none" stroke={theme.accent} strokeOpacity={0.38} strokeWidth="1.5" />
        <circle
          r="370"
          fill="none"
          stroke={theme.accent}
          strokeOpacity={0.63}
          strokeDasharray="12 46"
          strokeWidth="3"
          transform={`rotate(${16 * lift})`}
        />
      </g>
      <ellipse cx="515" cy="763" rx="408" ry="82" fill={paint('shadow')} />
      <ellipse cx="525" cy="758" rx="288" ry="49" fill={paint('shadow')} />
      {indexes(4).map((i) => (
        <g key={i}>
          {piece(
            507 - i * 3,
            706 - i * (41 + Math.sin(i) * 2) - enter(0, 82) * i * 2,
            255,
            0.31,
            3 - i * 0.8,
            39,
            i * 3,
          )}
        </g>
      ))}
      <ellipse cx="493" cy="557" rx="184" ry="44" fill={paint('shadow')} />
      {piece(
        473,
        294 + Math.cos(frame / 52) * 11 + 45 * (1 - lift),
        272,
        mainTilt,
        -28 + Math.sin(frame / 93) * 6,
        34,
        14 + 30 * (1 - lift) + Math.sin(frame / 75) * 9,
        true,
      )}
      <ellipse cx="211" cy="735" rx="156" ry="39" fill={paint('shadow')} />
      {piece(212, 636 + Math.cos(frame / 71) * 8, 139, 0.48, 23 - 14 * (1 - lift), 24, -7, true)}
    </svg>
  );
}
