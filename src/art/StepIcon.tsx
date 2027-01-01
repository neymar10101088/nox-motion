import type { SceneOf } from '../engine/schema';
import { tint, type Palette } from '../engine/theme';

type Icon = NonNullable<SceneOf<'timeline'>['nodes'][number]['icon']>;
const paths: Record<Icon, [string, string]> = {
  test: [
    'M42 26H94L120 52V126Q120 134 112 134H42Q34 134 34 126V34Q34 26 42 26ZM92 27V54H119',
    'M53 62H73M53 82H99M53 102H83M93 110L102 119L128 91',
  ],
  target: [
    'M128 67A53 53 0 1 1 96 33M107 76A31 31 0 1 1 86 53M78 74A8 8 0 1 0 86 82',
    'M78 82L134 26M103 57L105 34L125 14L124 36L146 35L126 55Z',
  ],
  price: [
    'M30 57C30 25 131 25 131 57S30 89 30 57ZM30 57V104C30 138 131 138 131 104V57M30 81C30 114 131 114 131 81',
    'M50 78V119M66 81V125M82 82V126M98 81V125M114 76V119',
  ],
  brief: [
    'M46 30H109Q128 30 128 49V88Q128 108 109 108H75L45 131L47 108Q25 108 25 88V50Q25 30 46 30Z',
    'M48 60H105M48 80H82',
  ],
  image: [
    'M30 58V116Q30 129 43 129H118Q131 129 131 116V79M30 59Q30 46 43 46H78M31 105L58 77L89 108L106 92L130 116',
    'M108 16Q108 44 80 44Q108 44 108 72Q108 44 136 44Q108 44 108 16Z',
  ],
  send: [
    'M23 70L135 25L96 136L73 90ZM73 90L135 25M72 90V121L86 112',
    'M30 104L15 118M47 113L25 135M52 131L44 139',
  ],
};

export function StepIcon({
  icon,
  theme,
  progress,
}: {
  icon: Icon;
  theme: Palette;
  progress: number;
}) {
  const [outline, detail] = paths[icon];
  return (
    <svg
      viewBox="0 0 160 160"
      width="100%"
      height="100%"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle
        cx="80"
        cy="80"
        r={76}
        fill={tint(theme.accent, 0.055)}
        stroke={tint(theme.accent, 0.32)}
        strokeWidth={1.3}
        strokeDasharray="1.6 7"
        transform={`rotate(${progress * 41} 80 80)`}
      />
      <g transform="translate(11 11) scale(.86)" strokeWidth="5">
        <path d={outline} stroke={tint(theme.muted, 0.54)} />
        <path
          d={outline}
          stroke={theme.accent}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - progress}
        />
        <path
          d={detail}
          stroke={theme.warm ? theme.accent : theme.dark ? theme.hot : theme.cool}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - progress}
          opacity={progress}
        />
      </g>
    </svg>
  );
}
