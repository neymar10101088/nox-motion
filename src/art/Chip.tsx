import { useId, type ReactNode } from 'react';
import { useShot } from '../engine/motion';
import { tint, type Palette } from '../engine/theme';

type Point = [number, number];
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

// 绕竖轴旋转后向相机倾斜。顶面、侧面和导线公用投影，避免层间漂移。
export function Chip({ theme }: { theme: Palette }) {
  const uid = 'c' + useId().replaceAll(':', '');
  const { frame, enter } = useShot();
  const open = enter(-9, 112);
  const angle = 0.63 + 0.115 * Math.sin(frame / 111) - 0.3 * (1 - open);
  const s = Math.sin(angle),
    c = Math.cos(angle);
  const pitch = 0.51 + 0.048 * Math.cos(frame / 95) + 0.1 * (1 - open);
  const origin = 453 + Math.cos(frame / 60) * 10;
  const matrix = (y: number) => `matrix(${c} ${s * pitch} ${-s} ${c * pitch} 480 ${origin + y})`;
  const project = (x: number, z: number, y: number): Point => [
    480 + c * x - s * z,
    origin + y + (s * x + c * z) * pitch,
  ];
  const id = (v: string) => uid + v,
    paint = (v: string) => `url(#${id(v)})`;
  const { warm, dark } = theme;
  const ink = dark ? '#11152a' : warm ? '#843823' : '#163e8a';
  const cyan = dark ? '#5cedff' : warm ? '#fc8945' : '#079fff';
  const violet = dark ? '#9b7bff' : warm ? '#bd4220' : '#0e4bf4';
  const rose = dark ? '#ff9fe4' : warm ? '#ffca70' : '#73dfff';
  const metal = dark
    ? [
        '#566179',
        '#0f1120',
        '#363a53',
        '#888fa8',
        '#272a48',
        '#04071a',
        '#646581',
        '#383951',
        '#11142a',
        '#9098b4',
      ]
    : warm
      ? [
          '#97341f',
          '#eaa875',
          '#783017',
          '#ffc28a',
          '#d4723e',
          '#8b3824',
          '#f8bd82',
          '#bc6436',
          '#91321b',
          '#fed9ae',
        ]
      : [
          '#45669c',
          '#c1d3f0',
          '#6384ba',
          '#e9f0fa',
          '#a6c6fd',
          '#415d92',
          '#f4faff',
          '#839ccc',
          '#315d9e',
          '#d5e7ff',
        ];
  const edge = [violet, '#ffffff', cyan, '#edfdff', violet, rose, '#fcffff', cyan, violet];
  const metalTop = dark
    ? ['#757d9a', '#1f2333', '#141627', '#4c5578', '#1c223e']
    : ['#eaf2fc', '#91acdb', '#f6faff', '#c4d0e6', '#ffffff'];
  const glass = dark
    ? ['#141b33', '#462d86', '#275aaf', '#0e2149', '#311a61']
    : warm
      ? ['#fcc889', '#f89253', '#faac66', '#f85b2b', '#8b321e']
      : ['#e4faff', '#61c7ff', '#1366fa', '#174bdd', '#799bff'];
  const gradient = (name: string, colors: string[], dy = 0) => (
    <linearGradient id={id(name)} x1="0" x2="1" y1="0" y2={dy}>
      {colors.map((color, i) => (
        <stop offset={i / (colors.length - 1)} stopColor={color} key={i} />
      ))}
    </linearGradient>
  );

  const plate = (
    a: number,
    y: number,
    d: number,
    top: string,
    side: string,
    rim: string,
    body?: ReactNode,
    translucency = 1,
  ) => {
    const r = a * 0.09;
    const pp = (x: number, z: number, h: number) => project(x, z, y + h).join(' ');
    // 带圆角的正面轮廓。双侧边的亮暗分界随视角移动。
    const edgePath = (h: number) => `M${pp(-a, a - r, h)} Q${pp(-a, a, h)} ${pp(-a + r, a, h)}
      L${pp(a - r, a, h)} Q${pp(a, a, h)} ${pp(a, a - r, h)} L${pp(a, -a + r, h)} Q${pp(a, -a, h)} ${pp(a - r, -a, h)}`;
    const sidePath = `${edgePath(0)} L${pp(a - r, -a, d)} Q${pp(a, -a, d)} ${pp(a, -a + r, d)}
      L${pp(a, a - r, d)} Q${pp(a, a, d)} ${pp(a - r, a, d)} L${pp(-a + r, a, d)} Q${pp(-a, a, d)} ${pp(-a, a - r, d)} Z`;
    return (
      <g>
        <g opacity={translucency}>
          <path d={sidePath} fill={paint(side)} />
          <path d={edgePath(d)} stroke={paint(rim)} fill="none" strokeWidth={2.1} />
          <path
            d={edgePath(d * 0.7)}
            stroke="#fff"
            strokeOpacity={0.32}
            fill="none"
            strokeWidth={1.15}
          />
        </g>
        <g transform={matrix(y)}>
          <rect
            x={-a}
            y={-a}
            width={2 * a}
            height={2 * a}
            rx={r}
            fill={paint(top)}
            fillOpacity={translucency}
            stroke={paint(rim)}
            strokeWidth={4.5}
          />
          <rect
            x={-a + 7}
            y={-a + 7}
            width={2 * a - 14}
            height={2 * a - 14}
            rx={r - 4}
            stroke="#fff"
            strokeWidth={1.8}
            strokeOpacity={0.54}
            fill="none"
          />
          {body}
        </g>
      </g>
    );
  };
  const tracePath = seq(20)
    .map((i) => {
      const y = (i - 9.5) * 13.6,
        dy = Math.sign(y) * ((i % 4) + 1) * 8;
      return `M132 ${y}h${24 + (i % 3) * 12} l${Math.abs(dy)} ${dy} H${244 - (i % 3) * 7}`;
    })
    .join(' ');
  const traces = (
    <g>
      {[0, 90, 180, 270].map((rot) => (
        <g key={rot} transform={`rotate(${rot})`}>
          <path d={tracePath} stroke={paint('edge')} strokeWidth="2" fill="none" />
          {seq(20).map((i) => (
            <circle
              cx={244 - (i % 3) * 7}
              cy={(i - 9.5) * 13.6 + Math.sign(i - 9.5) * ((i % 4) + 1) * 8}
              r={2.9}
              key={i}
              fill={i % 3 === 0 ? cyan : '#fff'}
            />
          ))}
          <path
            d="M169 176 L202 209 H228 M171 161 L212 202 H238 M174 144 L218 188 H241"
            fill="none"
            stroke={cyan}
            strokeWidth={1.7}
          />
        </g>
      ))}
    </g>
  );
  const spread = 0.48 + open * 0.52;
  const base = 177 * spread;
  const bus = 71 * spread + Math.sin(frame / 42) * 4;
  const die = -56 * spread + Math.sin(frame / 43 + 0.9) * 6;
  const lid = -202 * spread + Math.sin(frame / 49 + 1.5) * 8;

  return (
    <svg viewBox="0 0 960 900" width="100%" height="100%">
      <defs>
        {gradient('edge', edge)}
        {gradient('metal', metal)}
        {gradient('top', warm ? metal : metalTop, 0.55)}
        {gradient('glass', glass, 0.91)}
        {gradient('silicon', [ink, violet, ink, cyan, ink], 0.36)}
        {gradient('light', [cyan, '#fff', rose, violet, '#fff', cyan], 0.43)}
        <linearGradient id={id('column')} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={cyan} stopOpacity="0.03" />
          <stop offset="0.62" stopColor={violet} stopOpacity="0.58" />
          <stop offset="1" stopColor={cyan} stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id={id('cover')} x1="0" x2="0.78" y1="1" y2="0">
          <stop stopColor={cyan} stopOpacity="0.54" />
          <stop offset="0.21" stopColor={violet} stopOpacity="0.27" />
          <stop offset="0.48" stopColor={dark ? '#7377bb' : cyan} stopOpacity="0.17" />
          <stop offset="0.49" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.73" stopColor={cyan} stopOpacity="0.2" />
          <stop offset="1" stopColor={rose} stopOpacity="0.51" />
        </linearGradient>
        <radialGradient id={id('glow')}>
          <stop stopColor={dark ? '#91eaff' : cyan} stopOpacity="0.95" />
          <stop offset="0.35" stopColor={cyan} stopOpacity="0.54" />
          <stop offset="0.65" stopColor={violet} stopOpacity="0.36" />
          <stop offset="1" stopColor={violet} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('shadow')}>
          <stop stopColor={ink} stopOpacity="0.49" />
          <stop offset="1" stopColor={ink} stopOpacity="0" />
        </radialGradient>
        <pattern id={id('dots')} width="13" height="13" patternUnits="userSpaceOnUse">
          <rect x="2" y="2" width="8" height="8" rx="1.5" fill={dark ? '#ffe1a7' : '#ffeea6'} />
        </pattern>
        <pattern id={id('mesh')} patternUnits="userSpaceOnUse" width="15" height="15">
          <path d="M15 0H0V15" stroke="white" strokeOpacity="0.54" strokeWidth={1.2} fill="none" />
        </pattern>
        <pattern id={id('wafer')} patternUnits="userSpaceOnUse" width="58" height="58">
          <rect
            width="54"
            height="54"
            rx="4"
            fill={ink}
            fillOpacity="0.48"
            stroke="white"
            strokeOpacity={0.75}
          />
          <path
            d="M4 6H48M4 12H48M4 19H48M4 25H48M4 32H48M4 38H48M4 45H48"
            stroke={cyan}
            strokeWidth="3"
            opacity="0.7"
          />
        </pattern>
      </defs>
      <ellipse
        cx="480"
        cy="767"
        rx="393"
        ry="98"
        fill={paint('shadow')}
        opacity={dark ? 0.6 : 0.44}
      />
      <ellipse
        cx="480"
        cy="475"
        rx="492"
        ry="404"
        fill={paint('glow')}
        opacity={dark ? 0.58 : 0.26}
      />
      {plate(265, base + 30, 29, 'top', 'metal', 'metal')}
      {plate(
        274,
        base,
        29,
        'top',
        'metal',
        'edge',
        <>
          <rect x="-250" y="-250" width="500" height="500" fill={ink} rx="16" />
          <rect x="-241" y="-241" width="482" height="482" fill={paint('dots')} opacity="0.9" />
          <rect x="-177" y="-177" width="354" height="354" fill={paint('silicon')} rx="8" />
          <rect x="-161" y="-161" width="322" height="322" fill={paint('mesh')} />
        </>,
      )}
      <g opacity="0.94">
        {[0, 1].map((j) => (
          <g key={j}>
            {seq(38).map((i) => {
              const u = -235 + i * 12.7;
              const [x, y] = project(j ? 272 : u, j ? u : 272, base + 5);
              return (
                <path
                  key={i}
                  d={`M${x} ${y}v17`}
                  stroke={i % 5 === 0 ? '#ffe4b3' : dark ? '#9fa8cf' : '#32558c'}
                  strokeWidth={4.5}
                />
              );
            })}
          </g>
        ))}
      </g>
      {seq(5).map((i) => (
        <ellipse
          key={i}
          cx="480"
          cy={origin + base - i * 8}
          rx={330 - i * 6}
          ry={105 - i * 5}
          fill={paint('glow')}
          opacity={0.52 - i * 0.07}
        />
      ))}
      {plate(
        259,
        bus,
        15,
        'glass',
        'edge',
        'light',
        <>
          <rect x="-232" y="-232" width="464" height="464" fill={paint('mesh')} opacity={0.42} />
          {traces}
        </>,
        0.93,
      )}
      <ellipse cx="480" cy={origin + bus} rx="278" ry="127" fill={paint('glow')} />
      {seq(14).map((i) => {
        const angle = (i / 14) * Math.PI * 2;
        const [x, y] = project(Math.sin(angle) * 158, Math.cos(angle) * 158, 0);
        return (
          <g key={i} opacity={0.42 + Math.sin(frame / 19 + i) * 0.25}>
            <path
              d={`M${x} ${y + lid} V${y + bus}`}
              stroke={paint('column')}
              strokeWidth={i % 3 === 0 ? 11 : 3}
            />
            <circle cx={x} cy={y + bus} r={3} fill="#fff" />
          </g>
        );
      })}
      {plate(186, die + 12, 25, 'silicon', 'metal', 'light')}
      {plate(
        180,
        die,
        13,
        'silicon',
        'edge',
        'light',
        <>
          <rect x="-162" y="-162" width="324" height="324" rx="10" fill={paint('wafer')} />
          <rect
            x="-95"
            y="-95"
            width="190"
            height="190"
            rx="14"
            fill={paint('glass')}
            stroke={paint('light')}
            strokeWidth={3}
          />
          <rect
            x="-85"
            y="-85"
            width="170"
            height="170"
            rx="12"
            fill={paint('mesh')}
            opacity={0.7}
          />
          <rect
            x="-46"
            y="-46"
            width="92"
            height="92"
            rx="9"
            fill={paint('light')}
            opacity={0.78}
          />
        </>,
      )}
      <ellipse cx="480" cy={origin + die} rx="215" ry="124" fill={paint('glow')} opacity="0.62" />
      {plate(
        227,
        lid,
        19,
        'cover',
        'edge',
        'light',
        <>
          <rect
            x="-201"
            y="-201"
            width="402"
            height="402"
            rx="18"
            fill={paint('mesh')}
            opacity={0.42}
          />
          <rect
            x="-183"
            y="-183"
            width="366"
            height="366"
            rx="15"
            fill={tint(ink, dark ? 0.68 : 0.76)}
            stroke={paint('light')}
            strokeWidth={3.2}
          />
          <rect
            x="-168"
            y="-168"
            width="336"
            height="336"
            fill={paint('glass')}
            fillOpacity={0.58}
            rx="12"
          />
          <path
            d="M-163 -78V-163H-77 M163 -78V-163H77 M-163 78V163H-77 M163 78V163H77"
            fill="none"
            stroke="#fff"
            strokeWidth={3}
          />
          <path
            d="M-106 96 L-36 -99 H1 L68 96 H24 L11 53 H-51 L-64 96Z M-40 17 H0 L-20 -51Z M92 -99 H132 V96 H92Z"
            fillRule="evenodd"
            fill="#fff"
            transform="translate(-11,0) scale(.86)"
          />
          <path
            d="M-198 -146 L-146 -198 H180 L-198 31Z"
            fill="white"
            fillOpacity={0.09 + 0.06 * Math.sin(frame / 59)}
          />
          <circle cx={-194} cy={193} r={6} fill={cyan} />
        </>,
        0.82,
      )}
    </svg>
  );
}
