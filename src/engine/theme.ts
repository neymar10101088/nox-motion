import type { ThemeName } from './schema';

export const sans = '"Inter Tight Variable","Noto Sans SC Variable",sans-serif';
export const serif = '"Noto Serif SC Variable",serif';
export const mono = '"SFMono-Regular",Consolas,"Liberation Mono",monospace';
export const palettes = {
  'nox-violet': {
    bg: '#100d1d',
    ink: '#fcf9ff',
    muted: '#beb5d5',
    line: '#46395f',
    accent: '#c5a1ff',
    hot: '#71f6d3',
    cool: '#9256ed',
    negative: '#ffa4ba',
    sheet: '#211a34',
    highSheet: '#312047',
    accentInk: '#180f2a',
    display: sans,
    weight: 790,
    radius: 42,
  },
  'apple-dark': {
    bg: '#060710',
    ink: '#f6f7fc',
    muted: '#a1abc1',
    line: '#32374a',
    accent: '#9cb9ff',
    hot: '#8eebf7',
    cool: '#aa94ff',
    negative: '#ff8e86',
    sheet: '#161929',
    highSheet: '#172346',
    accentInk: '#0b1129',
    display: sans,
    weight: 740,
    radius: 40,
  },
  'editorial-warm': {
    bg: '#f5efdf',
    ink: '#261f1c',
    muted: '#776655',
    line: '#cfc1aa',
    accent: '#b5391e',
    hot: '#e76239',
    cool: '#863522',
    negative: '#806652',
    sheet: '#faf6eb',
    highSheet: '#f4dfca',
    accentInk: '#fff9ed',
    display: serif,
    weight: 860,
    radius: 8,
  },
  'cyber-clean': {
    bg: '#f4f8fe',
    ink: '#0c1b35',
    muted: '#4e637f',
    line: '#c8d8ef',
    accent: '#0757f4',
    hot: '#1598ff',
    cool: '#173cd3',
    negative: '#637996',
    sheet: '#ffffff',
    highSheet: '#e4f0ff',
    accentInk: '#ffffff',
    display: sans,
    weight: 770,
    radius: 20,
  },
};
export type Theme = (typeof palettes)[ThemeName];
export function colors(name: ThemeName) {
  return {
    ...palettes[name],
    name,
    nox: name === 'nox-violet',
    dark: name === 'apple-dark' || name === 'nox-violet',
    warm: name === 'editorial-warm',
    cyber: name === 'cyber-clean',
  };
}
export type Palette = ReturnType<typeof colors>;
export const tint = (hex: string, opacity: number) =>
  hex +
  Math.round(Math.max(0, Math.min(1, opacity)) * 255)
    .toString(16)
    .padStart(2, '0');
