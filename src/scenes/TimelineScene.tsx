import { ease, useShot } from '../engine/motion';
import { nodeBeats } from '../engine/timeline';
import { tint } from '../engine/theme';
import { SceneHeading, SingleLine } from '../ui/Type';
import type { SceneProps } from './types';
import { StepIcon } from '../art/StepIcon';

export function TimelineScene({ scene, theme }: SceneProps<'timeline'>) {
  const { frame, frames, v, beat, enter } = useShot();
  const times = nodeBeats(scene.nodes, frames);
  const n = times.length;
  const gap = v ? (n === 2 ? 508 : 789 / (n - 1)) : n === 2 ? 1000 : Math.min(631, 1660 / n);
  const size = v ? (n === 5 ? 91 : 112) : n === 5 ? 81 : 91;
  const start = v ? 118 : (1920 - (n - 1) * gap) / 2;
  const icons = scene.nodes.some((node) => node.icon);
  const top = v ? (n === 2 ? 718 : 567) : icons ? 602 : 517;
  return (
    <>
      <div className="absolute" style={{ left: v ? 82 : 116, top: v ? 236 : 166 }}>
        <SceneHeading theme={theme} title={scene.title} eyebrow={scene.eyebrow} />
      </div>
      <div className="absolute" style={{ left: start, top }}>
        {scene.nodes.map((node, i) => {
          const at = times[i];
          const p = ease(frame, at, 53 * beat, 'pop');
          const on = ease(frame, at, 44 * beat);
          const load = enter(8 + i * 6, 43);
          const track = i < n - 1 ? ease(frame, at, Math.max(10, times[i + 1] - at), 'glide') : 0;
          const active = frame >= at;
          const pulse = ease(frame, at, 82 * beat);
          const w = v ? (icons ? 485 : 703) : Math.min(620, gap - 34);
          const iconSize = v ? (n === 5 ? 126 : 166) : 145;
          return (
            <div
              className="absolute"
              key={i}
              style={{ left: v ? 0 : i * gap, top: v ? i * gap : 0 }}
            >
              {i < n - 1 && (
                <div
                  className="absolute"
                  style={{
                    top: v ? 0 : -2.5,
                    left: v ? -2.5 : 0,
                    height: v ? gap : 5,
                    width: v ? 5 : gap,
                    backgroundColor: tint(theme.muted, 0.28),
                    opacity: load,
                  }}
                >
                  <div
                    className="absolute inset-0 origin-top-left"
                    style={{
                      transform: v ? `scaleY(${track})` : `scaleX(${track})`,
                      background: `linear-gradient(${v ? 180 : 90}deg,${theme.accent},${theme.hot})`,
                    }}
                  />
                  <div
                    className="absolute rounded-full"
                    style={{
                      top: v ? gap * track - 6 : -4,
                      left: v ? -4 : gap * track - 6,
                      width: 13,
                      height: 13,
                      opacity: Math.sin(track * Math.PI),
                      background: theme.hot,
                      boxShadow: `0 0 22px 8px ${tint(theme.hot, 0.33)}`,
                    }}
                  />
                </div>
              )}
              {node.icon && (
                <div
                  className="absolute"
                  style={{
                    width: iconSize,
                    height: iconSize,
                    top: v ? -iconSize / 2 : -iconSize - 82,
                    left: v ? 758 - iconSize / 2 : -iconSize / 2,
                    opacity: load * (0.24 + on * 0.76),
                    transform: `scale(${0.88 + 0.12 * p})`,
                  }}
                >
                  <StepIcon icon={node.icon} progress={on} theme={theme} />
                </div>
              )}
              <div
                className="absolute rounded-full"
                style={{
                  width: size,
                  height: size,
                  left: -size / 2,
                  top: -size / 2,
                  transform: `scale(${1 + pulse * 1.05})`,
                  border: `2px solid ${theme.accent}`,
                  opacity: 0.55 * Math.sin(pulse * Math.PI),
                }}
              />
              <div
                className="absolute grid place-items-center rounded-full"
                style={{
                  width: size,
                  height: size,
                  left: -size / 2,
                  top: -size / 2,
                  opacity: load,
                  transform: `scale(${0.84 + 0.16 * p})`,
                  border: `2px solid ${active ? theme.accent : theme.line}`,
                  backgroundColor: theme.bg,
                  boxShadow: active
                    ? `0 0 45px ${tint(theme.accent, theme.dark ? 0.25 : 0.09)}`
                    : undefined,
                }}
              >
                <div
                  className="absolute inset-[7px] rounded-full"
                  style={{
                    backgroundColor: theme.accent,
                    transform: `scale(${on})`,
                    opacity: on,
                  }}
                />
                <span
                  className="tabular relative"
                  style={{
                    fontWeight: 650,
                    fontSize: size * 0.387,
                    letterSpacing: '-0.035em',
                    color: on > 0.43 ? theme.accentInk : theme.muted,
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <div
                className="absolute flex flex-col justify-center"
                style={{
                  width: w,
                  height: v ? 168 : 173,
                  alignItems: v ? 'flex-start' : 'center',
                  gap: v ? 13 : 17,
                  top: v ? -84 : 65,
                  left: v ? 130 : -w / 2,
                  opacity: load * (0.45 + 0.55 * on),
                  transform: v
                    ? `translateX(${(1 - on) * 21}px)`
                    : `translateY(${(1 - on) * 18}px)`,
                }}
              >
                <SingleLine
                  text={node.label}
                  width={w}
                  max={v ? 60 : n > 3 ? 50 : 57}
                  family={theme.display}
                  weight={theme.weight}
                  spacing={-0.03}
                />
                <SingleLine
                  text={node.detail}
                  width={w}
                  max={v ? 44 : n > 3 ? 34 : 38}
                  weight={540}
                  spacing={0}
                  style={{ color: active ? theme.accent : theme.muted }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
