import type { CSSProperties } from 'react';

const paths = {
  folder:
    'M3 7V5a1.5 1.5 0 0 1 1.5-1.5H10L13 7h7a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5V7h.5 M3 9h18',
  down: 'm6 9 6 6 6-6',
  up: 'm6 15 6-6 6 6',
  right: 'm9 6 6 6-6 6',
  undo: 'M9 5 3 11l6 6 M3 11h11a7 7 0 0 1 7 7v1',
  redo: 'm15 5 6 6-6 6 M21 11H10a7 7 0 0 0-7 7v1',
  save: 'M4 3h12l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1M7 3v6h9V3M7 21v-8h10v8',
  download: 'M12 3v12M7 10l5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  upload: 'M12 15V3M7 8l5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  export:
    'M7 8H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-2M12 15V2M7 7l5-5 5 5',
  globe: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20Z',
  add: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm4 12 5 5L20 6',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  script: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6M8 12h8M8 16h6',
  board: 'M3 4h18v16H3zM3 9h18M9 9v11',
  layers: 'M2 7 12 2l10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  screen: 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 21h8M12 18v3',
  horizontal: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
  vertical: 'M6 3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3ZM11 19h2',
  fit: 'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5',
  camera:
    'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  loop: 'M16 3l4 4-4 4m4-4H7a4 4 0 0 0-4 4v2m5 8-4-4 4-4m-4 4h13a4 4 0 0 0 4-4v-2',
  audio: 'M4 10v4m4-8v12m4-15v18m4-15v12m4-8v4',
  music:
    'M9 18V5l12-3v13M9 9l12-3M9 18a3.5 2.8 0 1 1-7 0 3.5 2.8 0 0 1 7 0Zm12-3a3.5 2.8 0 1 1-7 0 3.5 2.8 0 0 1 7 0Z',
  voice: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0V5ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8',
  volume: 'M11 4 6 9H2v6h4l5 5V4Zm4 5a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  mute: 'M11 4 6 9H2v6h4l5 5V4Zm5 5 6 6m-6 0 6-6',
  play: 'M6 4.5A1.3 1.3 0 0 1 8 3.4l12.5 7.5a1.3 1.3 0 0 1 0 2.2L8 20.6a1.3 1.3 0 0 1-2-1.1Z',
  pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
  prev: 'M4 4v16M20 4 8 12l12 8V4Z',
  next: 'M20 4v16M4 4l12 8-12 8V4Z',
  timeline: 'M3 4v16M8 4v4h13V4H8Zm0 7v3h8v-3H8Zm0 6v3h11v-3H8Z',
  film: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 3v18M17 3v18M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4',
  CC: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM10.5 10a2.8 2.8 0 1 0 0 4m7-4a2.8 2.8 0 1 0 0 4',
  image: 'M3 4h18v16H3V4ZM3 17l6-6 4 4 3-3 5 5M14.5 8.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0Z',
  title: 'M4 8V4h16v4M12 4v16M8 20h8',
  stat: 'M3 20V4m0 16h18M8 16v-5m6 5V5m6 11V8',
  compare: 'M3 4h18v16H3zM12 4v16',
  steps: 'M2 12h5m3 0h4m3 0h5M8 9v6m8-6v6M4 5h6m4 14h6',
  quote: 'M4 6h6v7l-4 5H4l2-5H4V6Zm10 0h6v7l-4 5h-2l2-5h-2V6Z',
  outro: 'M4 3v18M4 4c6-5 9 5 16 0v10c-7 5-10-5-16 0',
  controls:
    'M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm4 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  reset: 'M3 9a9 9 0 1 1 .5 8M3 3v6h6',
  copy: 'M9 8h10a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H10a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1ZM15 5V3H3v12h2',
  delete: 'M3 6h18m-2 0-1 15H6L5 6m4 0V3h6v3m-5 4v7m4-7v7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  edit: 'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1 1-5Zm10-10 4 4',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.3',
  star: 'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z',
  eye: 'M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  short: 'M3 5v14M21 5v14M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4',
};
export type Glyph = keyof typeof paths;
export function Icon({
  name,
  size = 18,
  style,
}: {
  name: Glyph;
  size?: number;
  style?: CSSProperties;
}) {
  const solid = name === 'play' || name === 'pause';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={solid ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={solid ? 0 : name === 'more' ? 3.6 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
