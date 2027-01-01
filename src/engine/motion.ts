import { createContext, useContext } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FPS } from './schema';

type Motion = 'glide' | 'snap' | 'pop';
const curves = {
  glide: { damping: 24, stiffness: 140, mass: 1, overshootClamping: true },
  snap: { damping: 20, stiffness: 190, mass: 0.86, overshootClamping: true },
  pop: { damping: 15, stiffness: 190, mass: 0.86 },
};
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const between = (a: number, b: number, p: number) => a + (b - a) * p;

export function ease(frame: number, start = 0, duration = 52, kind: Motion = 'glide') {
  if (frame <= start) return 0;
  if (frame >= start + duration) return 1;
  return spring({
    frame: frame - start,
    fps: FPS,
    config: curves[kind],
    durationInFrames: Math.max(1, Math.round(duration)),
  });
}

// 组件时间全部相对当前 Sequence。短镜头压缩入场，长镜头保留呼吸时间。
export const ShotLength = createContext<number | null>(null);
export function useShot() {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const frames = useContext(ShotLength) ?? durationInFrames;
  const beat = Math.min(1, frames / 226);
  const enter = (start = 0, duration = 52, kind: Motion = 'glide') =>
    ease(frame, start * beat, duration * beat, kind);
  const reveal = (start = 0, distance = 40, duration = 55) => {
    const p = enter(start, duration);
    return { opacity: clamp(p * 1.6), transform: `translateY(${distance * (1 - p)}px)` };
  };
  return { frame, frames, width, height, v: height > width, enter, reveal, beat };
}
