import type { Caption } from '@remotion/captions';
import { FPS, type Scene, type Script, type TimedCaption } from './schema';

const defaults: Record<Scene['type'], number> = {
  title: 4.5,
  stat: 6,
  compare: 6,
  timeline: 7,
  quote: 5.5,
  outro: 4,
};
export type Shot = { scene: Scene; from: number; frames: number; index: number };
export type Cue = Caption & { from: number; frames: number };
export type Plan = { shots: Shot[]; frames: number; cues: Cue[] };
// 规避 30.499999999999996 一类浮点误差导致的半帧向下取整。
export const frameAt = (seconds: number) => Math.round(seconds * FPS + 1e-8);
const ms = (frame: number) => Math.round((frame * 1000) / FPS);
export const shotNames = {
  title: '标题',
  stat: '数据',
  compare: '对比',
  timeline: '步骤',
  quote: '金句',
  outro: '结尾',
};

// 指定全片秒数时，先保留手动锁定的时长，再按分镜类型的权重分配空余时间。
export function sceneDurations({ scenes, duration }: Script): number[] {
  if (duration === undefined) return scenes.map((s) => s.duration ?? defaults[s.type]);
  const locked = scenes.reduce((sum, s) => sum + (s.duration ?? 0), 0);
  const flexible = scenes.filter((s) => s.duration === undefined);
  const remaining = duration - locked;
  if (!flexible.length) {
    if (frameAt(duration) !== frameAt(locked))
      throw new Error('全片 duration 与固定时长之和不符，请删除部分分镜的 duration 以自动分配');
    return scenes.map((s) => s.duration!);
  }
  if (remaining + 1e-8 < flexible.length * 1.5)
    throw new Error('全片 duration 不足，每个未指定时长的分镜至少需要 1.5 秒');
  const margin = Math.max(0, remaining - flexible.length * 1.5);
  const weights = flexible.reduce((sum, s) => sum + defaults[s.type] - 1.5, 0);
  return scenes.map((s) => s.duration ?? 1.5 + (margin * (defaults[s.type] - 1.5)) / weights);
}

// 时间边界只取整一次。相邻场景共用同一个边界，避免小数秒逐镜积累误差。
export function planFilm(script: Script): Plan {
  let seconds = 0;
  const durations = sceneDurations(script);
  const starts: number[] = [];
  const shots = script.scenes.map((scene, index) => {
    starts.push(seconds);
    const from = frameAt(seconds);
    const duration = durations[index];
    seconds += duration;
    const frames = frameAt(seconds) - from;
    if (scene.type === 'timeline') {
      const beats = nodeBeats(scene.nodes, frames);
      beats.forEach((at, i) => {
        if (at >= frames || at <= (beats[i - 1] ?? -1)) {
          throw new Error(`scenes.${index}.nodes.${i}.at 需要在分镜内递增，可全部省略以自动安排`);
        }
      });
    }
    return { scene, from, frames, index };
  });
  const frames = frameAt(seconds);
  const cues: Cue[] = [];
  if (script.audio.voiceover && frameAt(script.audio.voiceover.start) >= frames) {
    throw new Error('audio.voiceover.start 超过影片时长');
  }

  const append = (list: TimedCaption[], offset: number, span: number, path: string) => {
    let previous = 0;
    list.forEach(({ start, end, text }, i) => {
      const first = frameAt(offset + start);
      const last = frameAt(offset + end);
      if (start < previous || last <= first || end > span + 1e-8) {
        throw new Error(`${path}.${i} 字幕重叠、顺序错误或超出时长（${span.toFixed(3)} 秒）`);
      }
      previous = end;
      cues.push({
        text,
        from: first,
        frames: last - first,
        startMs: ms(first),
        endMs: ms(last),
        timestampMs: null,
        confidence: null,
      });
    });
  };
  if (script.captions) append(script.captions, 0, seconds, 'captions');
  else
    for (const { scene, index, frames: span, from } of shots) {
      const input = scene.captions;
      if (!input?.length) continue;
      const path = `scenes.${index}.captions`;
      if (typeof input[0] !== 'string') {
        append(input as TimedCaption[], starts[index], durations[index], path);
        continue;
      }
      // 按有效文字量分配时长，避免短句停留太久。
      const weights = (input as string[]).map((s) =>
        Math.max(5, Array.from(s.replace(/\s/g, '')).length),
      );
      const sum = weights.reduce((a, b) => a + b, 0);
      let weight = 0;
      const list = (input as string[]).map((text, i) => {
        const start = (4 + ((span - 10) * weight) / sum) / FPS;
        weight += weights[i];
        return { start, end: (4 + ((span - 10) * weight) / sum) / FPS, text };
      });
      // 自动字幕已经按取整后的镜头帧长分配，起点也必须使用该镜头的整数帧。
      append(list, from / FPS, span / FPS, path);
    }
  return { shots, frames, cues };
}

export const nodeBeats = (nodes: { at?: number }[], frames: number) =>
  nodes.map((n, i) =>
    n.at === undefined
      ? Math.round(frames * (0.09 + (0.6 * i) / (nodes.length - 1)))
      : frameAt(n.at),
  );

export const musicGain = (frame: number, total: number, fadeIn: number, fadeOut: number) => {
  const t = Math.min(
    1,
    fadeIn ? frame / (fadeIn * FPS) : 1,
    fadeOut ? (total - 1 - frame) / (fadeOut * FPS) : 1,
  );
  return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, t));
};

export const srt = (cues: Cue[]) => {
  const time = (millis: number) => new Date(millis).toISOString().slice(11, 23).replace('.', ',');
  return cues
    .map((cue, i) => `${i + 1}\n${time(cue.startMs)} --> ${time(cue.endMs)}\n${cue.text}\n`)
    .join('\n');
};
