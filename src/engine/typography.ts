import { measureText } from '@remotion/layout-utils';
import { sans } from './theme';

export const plain = (s: string) => s.replace(/\*\*|\|/g, '');
export function fit(
  lines: string[],
  width: number,
  limit: number,
  family = sans,
  weight = 600,
  spacing = -0.02,
) {
  const w = Math.max(
    1,
    ...lines.map(
      (text) =>
        measureText({
          text: plain(text),
          fontFamily: family,
          fontSize: 100,
          fontWeight: weight,
          letterSpacing: `${spacing}em`,
        }).width,
    ),
  );
  return Math.min(limit, Math.floor((width * 98.6) / w));
}

const wordSegmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });
export function splitWords(line: string) {
  const manual = line.includes('|');
  return line.split('**').flatMap((piece, index) => {
    const parts = manual
      ? piece.split('|')
      : Array.from(wordSegmenter.segment(piece), (part) => part.segment);
    return parts.filter(Boolean).map((text) => ({ text, highlight: index % 2 === 1 }));
  });
}

const closing = /^[，。！？、,.!?:：；;”）》]/u;
const visualUnits = (s: string) =>
  Array.from(s).reduce((n, c) => n + (/[\x00-\x7f]/.test(c) ? 0.55 : 1), 0);
export function captionLines(text: string) {
  if (text.includes('\n')) return text.split('\n');
  const total = visualUnits(text);
  if (total <= 16) return [text];
  const units = Array.from(text);
  let best = Infinity,
    cut = 0;
  for (let i = 1; i < units.length; i++) {
    const left = units.slice(0, i).join('');
    const cost =
      Math.abs(visualUnits(left) - total / 2) +
      (closing.test(units[i]) ? 12 : 0) +
      (/[a-zA-Z0-9]/.test(units[i - 1]) && /[a-zA-Z0-9]/.test(units[i]) ? 8 : 0) -
      (/[，。、？！；：,; ]$/.test(left) ? 2.8 : 0);
    if (cost < best) {
      cut = i;
      best = cost;
    }
  }
  return [units.slice(0, cut).join('').trim(), units.slice(cut).join('').trim()];
}
