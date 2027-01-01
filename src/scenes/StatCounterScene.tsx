import { between, clamp, ease, useShot } from '../engine/motion';
import { sans, tint, type Palette } from '../engine/theme';
import type { SceneOf } from '../engine/schema';
import { SceneHeading, SingleLine } from '../ui/Type';
import type { SceneProps } from './types';

const digitsAfter = (amount: number) => Math.min(4, (String(amount).split('.')[1] ?? '').length);

// 计数器的每一位只在进位附近开始翻动。预留最大位数，避免每帧重排。
function Counter({
  scene,
  theme,
  width,
}: {
  scene: SceneOf<'stat'>;
  theme: Palette;
  width: number;
}) {
  const { frame, frames, v, beat } = useShot();
  const places = scene.decimals ?? Math.max(digitsAfter(scene.value), digitsAfter(scene.from));
  const multiplier = 10 ** places;
  const duration = Math.min(frames * 0.68, 185);
  const progress = ease(frame, 20 * beat, duration);
  const start = Number(scene.from.toFixed(places)),
    end = Number(scene.value.toFixed(places));
  // 避免由大数向小数递减时出现相消误差，保证末帧与指定精度一致。
  const actual = progress === 1 ? end : between(start, end, progress);
  const scaled = Math.abs(actual) * multiplier;
  const value = progress === 0 || progress === 1 ? Math.round(scaled) : scaled;
  const columns = Math.max(
    1,
    Math.floor(Math.max(Math.abs(start), Math.abs(end))).toString().length,
  );
  const total = columns + places;
  const signed = scene.from < 0 || scene.value < 0;
  const descending = Math.abs(start) > Math.abs(end);
  const prefix = scene.prefix ?? '',
    suffix = scene.suffix ?? '';
  const digitWidth = 0.62;
  const occupied =
    total * digitWidth +
    (places ? 0.24 : 0) +
    (signed ? 0.65 : 0) +
    (prefix ? 0.56 * prefix.length + 0.08 : 0) +
    (suffix ? 0.53 * suffix.length + 0.065 : 0);
  const size = Math.min(Math.floor(width / occupied), v ? 266 : 248);
  return (
    <div
      className="tabular flex items-baseline whitespace-pre"
      style={{
        fontFamily: sans,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: '-0.035em',
        color: theme.accent,
      }}
    >
      {signed && actual < 0 && <span style={{ width: '0.65em' }}>−</span>}
      {prefix && (
        <span style={{ fontSize: '0.55em', fontWeight: 600, marginRight: '0.14em' }}>{prefix}</span>
      )}
      {Array.from({ length: total }, (_, i) => {
        const divisor = 10 ** (total - 1 - i);
        const raw = value / divisor;
        const a = Math.floor(raw + 1e-8);
        const fraction = clamp((raw - a - 1) * divisor + 1);
        const digit = a % 10;
        // 向下跨过十进位或跨零时收起多余的数位，让符号贴近有效数字。
        const leading = i < columns - 1 && a === 0;
        const fade = leading ? clamp(raw * 5 - 4) : 1;
        const slot = descending || signed ? fade : 1;
        return (
          <div key={i} className="flex items-baseline">
            {places > 0 && i === columns && (
              <span style={{ width: '0.24em', textAlign: 'center' }}>.</span>
            )}
            <div
              className="relative overflow-hidden text-center"
              style={{
                width: `${digitWidth * slot}em`,
                height: '1.04em',
                maskImage: 'linear-gradient(transparent, black 12%,black 88%,transparent)',
                opacity: fade,
              }}
            >
              <div style={{ transform: `translateY(${-fraction * 1.04}em)` }}>
                <div style={{ height: '1.04em' }}>{leading ? '\u00a0' : digit}</div>
                <div style={{ height: '1.04em' }}>{(digit + 1) % 10}</div>
              </div>
            </div>
          </div>
        );
      })}
      {suffix && (
        <span style={{ fontSize: '0.52em', fontWeight: 600, marginLeft: '0.095em' }}>{suffix}</span>
      )}
    </div>
  );
}

export function StatCounterScene({ scene, theme }: SceneProps<'stat'>) {
  const { v, enter, reveal, frames, frame, beat } = useShot();
  const max = Math.max(...scene.bars.map((bar) => bar.value), 1e-12);
  const H = scene.bars.some((b) => b.highlight);
  const n = scene.bars.length;
  const chartWidth = v ? 896 : 820;
  const barHeight = n >= 4 ? (v ? 26 : 20) : v ? 42 : 36;
  const rowGap =
    n === 2 ? (v ? 78 : 68) : n === 3 ? (v ? 56 : 41) : n === 4 ? (v ? 34 : 22) : v ? 23 : 15;
  return (
    <>
      <div className="absolute" style={{ left: v ? 82 : 116, top: v ? 270 : 178 }}>
        <SceneHeading theme={theme} title={scene.title} eyebrow={scene.eyebrow} />
      </div>
      <div
        className="absolute flex flex-col justify-center"
        style={{
          top: v ? 485 : 368,
          left: v ? 82 : 108,
          width: v ? 908 : 794,
          height: v ? 343 : 411,
          gap: v ? 16 : 22,
          ...reveal(11, 54, 60),
        }}
      >
        <Counter scene={scene} theme={theme} width={v ? 905 : 782} />
        <SingleLine
          text={scene.metric}
          width={v ? 896 : 744}
          max={v ? 40 : 36}
          weight={550}
          spacing={0}
          style={{ paddingLeft: 8, color: theme.ink }}
        />
      </div>
      <div
        className="absolute flex flex-col justify-center"
        style={{
          width: chartWidth,
          left: v ? 86 : 974,
          top: v ? 877 : 342,
          height: v ? 450 : 461,
          gap: rowGap,
        }}
      >
        {scene.bars.map((bar, i) => {
          const hot = H ? bar.highlight : i === n - 1;
          const start = 21 * beat + i * Math.min(0.115 * frames, 39);
          const barP = ease(frame, start, Math.min(118, frames * 0.45));
          const progress = enter(17 + i * 10, 55);
          const color = hot ? theme.accent : theme.muted;
          const suffix =
            bar.display ?? bar.value.toLocaleString('en-US', { maximumFractionDigits: 4 });
          return (
            <div
              key={i}
              className="flex flex-col"
              style={{
                opacity: progress,
                gap: n > 3 ? 10 : 18,
                transform: `translateY(${24 * (1 - progress)}px)`,
              }}
            >
              <div
                className="flex items-center justify-between"
                style={{ height: n > 3 ? 44 : 58 }}
              >
                <SingleLine
                  text={bar.label}
                  width={chartWidth * 0.58}
                  max={v ? 37 : 32}
                  weight={530}
                  spacing={0}
                />
                <SingleLine
                  text={suffix}
                  width={chartWidth * 0.39}
                  max={n > 3 ? 40 : v ? 54 : 49}
                  weight={680}
                  spacing={-0.02}
                  style={{
                    color: hot ? theme.accent : theme.ink,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                />
              </div>
              <div
                className="relative w-full"
                style={{
                  height: barHeight,
                  borderRadius: theme.warm ? 1 : 6,
                  backgroundColor: tint(theme.line, 0.43),
                  backgroundImage: `repeating-linear-gradient(115deg,transparent,transparent 6px,${tint(theme.muted, 0.16)} 6px,${tint(theme.muted, 0.16)} 8px)`,
                }}
              >
                <div
                  className="absolute inset-y-0 left-0"
                  style={{
                    width: `${((barP * bar.value) / max) * 100}%`,
                    borderRadius: 'inherit',
                    background: hot
                      ? `linear-gradient(92deg, ${theme.cool}, ${theme.accent} 58%, ${theme.hot})`
                      : color,
                    boxShadow:
                      hot && theme.dark ? `0 0 25px ${tint(theme.accent, 0.36)}` : undefined,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      {scene.note && (
        <div
          className="absolute flex items-center gap-[15px]"
          style={{ left: v ? 88 : 974, top: v ? 1380 : 820, color: theme.muted, ...reveal(70, 24) }}
        >
          <div style={{ background: theme.muted, width: 24, height: 2 }} />
          <SingleLine
            text={scene.note}
            width={chartWidth - 44}
            max={v ? 28 : 24}
            weight={480}
            spacing={0.012}
          />
        </div>
      )}
    </>
  );
}
