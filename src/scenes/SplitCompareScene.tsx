import { between, clamp, ease, useShot } from '../engine/motion';
import type { SceneOf } from '../engine/schema';
import { tint, type Palette } from '../engine/theme';
import { SceneHeading, SingleLine } from '../ui/Type';
import type { SceneProps } from './types';

function Mark({
  positive,
  p,
  color,
  size,
}: {
  positive: boolean;
  p: number;
  color: string;
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeWidth="5.5"
    >
      <circle cx="30" cy="30" r="28" fill={tint(color, 0.11)} stroke="none" />
      {positive ? (
        <path
          d="M16 31l9 9 19-21"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - p}
          strokeLinejoin="round"
        />
      ) : (
        <>
          <path
            d="M19 19l22 22"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - clamp(p * 1.82)}
          />
          <path
            d="M41 19L19 41"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - clamp(p * 2.25 - 1.25)}
          />
        </>
      )}
    </svg>
  );
}

function Panel({
  theme,
  data,
  positive,
  change,
}: {
  theme: Palette;
  data: SceneOf<'compare'>['left'];
  positive: boolean;
  change: number;
}) {
  const { v, frame, frames, beat } = useShot();
  const shift = ease(frame, frames * 0.235, Math.min(81, frames * 0.28));
  const show = positive
    ? ease(frame, frames * 0.278, Math.min(74, frames * 0.24))
    : ease(frame, 9 * beat, 66 * beat);
  const focus = positive ? change : 1 - change;
  const color = positive ? theme.accent : theme.negative;
  const width = v ? 902 : 809,
    height = v ? 405 : 427;
  const base = positive ? Math.max(32 * beat, frames * 0.341) : 25 * beat;
  const displacement = positive ? (1 - show) * 147 : (1 - shift) * (v ? 232.5 : 436.5);
  const count = data.items.length;
  const lineHeight = v ? (count >= 3 ? 62 : 72) : count >= 3 ? 64 : 80;
  return (
    <div
      className="relative flex shrink-0 flex-col justify-center overflow-hidden"
      style={{
        width,
        height,
        opacity: show * between(0.84, 1, focus),
        transform: `translate(${v ? 0 : displacement}px,${v ? displacement : 0}px) scale(${0.961 + focus * 0.039 + (positive ? 0 : 0.085 * (1 - shift))})`,
        padding: v ? '0 61px' : '0 59px',
        borderRadius: theme.radius,
        backgroundColor: positive ? theme.highSheet : theme.sheet,
        backgroundImage: `radial-gradient(ellipse at 105% -20%, ${tint(color, positive ? 0.17 : 0.085)}, transparent 73%)`,
        border: `2px solid ${tint(positive ? theme.accent : theme.muted, positive ? 0.31 + 0.4 * focus : 0.24)}`,
        boxShadow: theme.dark
          ? `0 32px 75px #0004, inset 0 1.5px 0 #ffffff13,0 0 55px ${tint(color, positive ? 0.09 * focus : 0)}`
          : theme.warm
            ? `0 9px 0 ${tint(theme.muted, 0.13)}`
            : '0 20px 48px #3a64a114',
      }}
    >
      <div
        className="flex items-center justify-between"
        style={{ marginBottom: count === 3 ? 25 : 39 }}
      >
        <SingleLine
          text={data.title}
          family={theme.display}
          width={width - 254}
          weight={theme.weight}
          max={v ? 64 : 60}
          spacing={-0.035}
          style={{ color: positive ? theme.accent : theme.ink }}
        />
        <div className="relative grid place-items-center" style={{ width: 78, height: 70 }}>
          <svg viewBox="0 0 86 68" fill="none" width={76} height={60}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <path
                stroke={color}
                key={i}
                opacity={0.18 + i * 0.1}
                strokeWidth="4.4"
                strokeLinecap="round"
                d={
                  positive
                    ? `M${i * 10 + 7} 60v${-8 - i * 6.4}`
                    : `M${i * 10 + 7} 60v${-45 + (i % 3) * 9}`
                }
              />
            ))}
          </svg>
        </div>
      </div>
      <div
        className="w-full"
        style={{
          height: 2,
          backgroundColor: tint(color, 0.25),
          marginBottom: count === 3 ? 15 : 29,
        }}
      />
      {data.items.map((item, i) => {
        const start = base + i * Math.min(frames * 0.072, 26);
        const inRow = ease(frame, start, 48 * beat);
        const p = ease(frame, start + 6 * beat, 36 * beat, 'snap');
        return (
          <div
            key={i}
            className="flex items-center gap-[22px]"
            style={{
              height: lineHeight,
              transform: `translateX(${20 * (1 - inRow)}px)`,
              opacity: inRow,
            }}
          >
            <Mark p={p} color={color} positive={positive} size={v ? 53 : 48} />
            <SingleLine
              text={item}
              width={width - 214}
              max={v ? 43 : 39}
              weight={530}
              spacing={-0.01}
            />
          </div>
        );
      })}
    </div>
  );
}

export function SplitCompareScene({ scene, theme }: SceneProps<'compare'>) {
  const { v, frames, frame } = useShot();
  const change = ease(frame, frames * 0.34, Math.min(frames * 0.28, 75));
  return (
    <>
      <div className="absolute" style={{ left: v ? 82 : 116, top: v ? 258 : 166 }}>
        <SceneHeading theme={theme} title={scene.title} eyebrow={scene.eyebrow} />
      </div>
      <div
        className={`absolute inset-x-0 flex items-center justify-center ${v ? 'flex-col' : ''}`}
        style={{ top: v ? 500 : 376, gap: v ? 60 : 64 }}
      >
        <Panel theme={theme} data={scene.left} positive={false} change={change} />
        <Panel theme={theme} data={scene.right} positive change={change} />
        <div
          className="absolute grid place-items-center rounded-full"
          style={{
            width: v ? 88 : 90,
            height: v ? 88 : 90,
            border: `2px solid ${theme.line}`,
            backgroundColor: theme.bg,
            color: theme.accent,
            boxShadow: '0 6px 20px #0001',
            transform: `rotate(${v ? 90 : 0}deg) scale(${ease(frame, frames * 0.287, Math.min(50, frames * 0.2), 'pop')})`,
          }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            style={{ transform: `translateX(${Math.sin(change * Math.PI) * 6}px)` }}
          >
            <path
              d="M6 24h34m-14-14l14 14-14 14"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>
      </div>
    </>
  );
}
