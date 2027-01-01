import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import type { Plan } from '../src/engine/timeline';
import { FPS, type Script } from '../src/engine/schema';
import { Icon } from './Icon';
import { Tool } from './Controls';
import { kindIcon, kindName, num, timecode, useT } from './model';
import type { Head } from './Preview';

export function waveform(
  samples: Float32Array,
  rate: number,
  length: number,
  loop: boolean,
  count: number,
  startSeconds = 0,
) {
  const bins: number[] = [];
  const size = (rate * length) / count;
  const start = Math.round(rate * startSeconds);
  // 对很长的草稿逐段抽样，保持整条时间轴的比例并限制主线程工作量。
  const stride = Math.max(1, Math.ceil(size / 4096));
  for (let i = 0; i < count; i++) {
    const from = Math.floor(i * size) - start,
      to = Math.floor((i + 1) * size) - start;
    let sum = 0,
      peak = 0;
    for (let j = Math.max(from, 0); j < to; j += stride) {
      const v = Math.abs((loop ? samples[j % samples.length] : samples[j]) ?? 0);
      sum += v * v;
      peak = Math.max(peak, v);
    }
    bins.push(Math.sqrt(sum / Math.max(1, Math.ceil((to - from) / stride))) * 0.7 + peak * 0.3);
  }
  const factor = Math.max(...bins, 0.0001);
  return bins.map((x) => Math.pow(x / factor, 0.75));
}

const Waveform = memo(function Waveform({
  src,
  length,
  loop,
  start,
}: {
  src: string;
  length: number;
  loop: boolean;
  start: number;
}) {
  const [peaks, set] = useState<number[]>([]);
  useEffect(() => {
    const ctrl = new AbortController();
    set([]);
    if (!src) return;
    async function read() {
      const res = await fetch('/' + src.split('/').map(encodeURIComponent).join('/'), {
        signal: ctrl.signal,
      });
      if (!res.ok) return;
      const decoder = new OfflineAudioContext(1, 1, 16000);
      const track = await decoder.decodeAudioData(await res.arrayBuffer());
      if (ctrl.signal.aborted) return;
      set(waveform(track.getChannelData(0), track.sampleRate, length, loop, 560, start));
    }
    read().catch(() => {});
    return () => ctrl.abort();
  }, [src, length, loop, start]);
  return (
    <svg viewBox="0 0 1680 44" preserveAspectRatio="none" className="waveform" aria-hidden>
      {peaks.length > 0 ? (
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.66"
          strokeLinecap="round"
          d={peaks
            .map((h, i) => {
              const a = (1 + h * 19) * Math.min(1, (i + 2) / 12, (peaks.length - i) / 20);
              return `M${i * 3 + 1} ${22 - a}v${2 * a}`;
            })
            .join(' ')}
        />
      ) : (
        <path d="M0 22H1680" stroke="currentColor" />
      )}
    </svg>
  );
});

type Props = {
  player: Head;
  doc: Script;
  plan: Plan;
  active: number;
  undo: () => void;
  redo: () => void;
  past: boolean;
  future: boolean;
  audio: () => void;
  scene: (n: number) => void;
};
const clipColors = ['#ba96ff', '#89adff', '#c7a4ff', '#86cbdf', '#e5a1cc', '#ab9aff'];
export function Timeline({
  player,
  doc,
  plan,
  active,
  undo,
  redo,
  past,
  future,
  audio,
  scene,
}: Props) {
  const t = useT();
  const [scale, set] = useState(1);
  const ruler = useRef<HTMLDivElement>(null),
    pin = useRef<HTMLDivElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  const total = plan.frames / FPS;
  const { music, voiceover } = doc.audio;
  const src = music?.volume ? music.src : voiceover?.volume ? voiceover.src : '';
  const graduations = useMemo(() => {
    const desired = total / (scale * 8);
    const step =
      [0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 300, 600, 1200, 2400].find(
        (n) => n >= desired,
      ) ?? 3600;
    return Array.from({ length: Math.min(200, Math.floor(total / step) + 1) }, (_, i) => ({
      at: (i * step) / total,
      frame: Math.round(i * step * FPS),
    }));
  }, [total, scale]);
  useEffect(() => {
    const p = player.current!;
    const tick = () => {
      if (!pin.current) return;
      const ratio = p.getCurrentFrame() / plan.frames;
      pin.current.style.left = ratio * 100 + '%';
      pin.current.setAttribute('aria-valuenow', String(p.getCurrentFrame()));
      const box = scroll.current;
      if (box && p.isPlaying() && scale > 1) {
        const x = box.scrollWidth * ratio;
        if (x > box.clientWidth + box.scrollLeft - 10 || x < box.scrollLeft)
          box.scrollLeft = Math.max(0, x - 20);
      }
    };
    tick();
    p.addEventListener('frameupdate', tick);
    p.addEventListener('seeked', tick);
    return () => {
      p.removeEventListener('frameupdate', tick);
      p.removeEventListener('seeked', tick);
    };
  }, [player, plan, scale]);
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    const box = ruler.current!.getBoundingClientRect();
    const frame = Math.round(((e.clientX - box.left) / box.width) * plan.frames);
    player.current?.seekTo(Math.max(0, Math.min(frame, plan.frames - 1)));
  };
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    player.current?.pause();
    seek(e);
  }
  function zoom(level: number) {
    const factor = Math.min(4, Math.max(1, level));
    set(factor);
    requestAnimationFrame(() => {
      const box = scroll.current;
      if (box)
        box.scrollLeft = Math.max(
          0,
          (box.scrollWidth * (player.current?.getCurrentFrame() ?? 0)) / plan.frames -
            box.clientWidth / 2,
        );
    });
  }
  return (
    <section className="timeline pane" aria-label={t('时间轴', 'Timeline')}>
      <div className="timeline-head">
        <h2>
          <Icon name="timeline" size={18} />
          {t('时间轴', 'Timeline')}
        </h2>
        <span className="sep" />
        <Tool label={t('撤销', 'Undo')} icon="undo" disabled={!past} onClick={undo} size={16} />
        <Tool label={t('重做', 'Redo')} icon="redo" disabled={!future} onClick={redo} size={16} />
        <div className="timeline-zoom">
          <Tool
            label={t('缩小', 'Zoom out')}
            icon="minus"
            size={15}
            disabled={scale <= 1}
            onClick={() => zoom(scale - 0.5)}
          />
          <input
            type="range"
            min={1}
            max={4}
            step={0.25}
            value={scale}
            aria-label={t('时间轴缩放', 'Timeline zoom')}
            onChange={(e) => zoom(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right,var(--lilac) ${((scale - 1) / 3) * 100}%,var(--line2) ${((scale - 1) / 3) * 100}%)`,
            }}
          />
          <Tool
            label={t('放大', 'Zoom in')}
            icon="add"
            size={15}
            disabled={scale >= 4}
            onClick={() => zoom(scale + 0.5)}
          />
          <span className="sep" />
          <Tool
            label={t('适应时间轴', 'Fit timeline')}
            icon="short"
            size={17}
            onClick={() => zoom(1)}
          />
        </div>
      </div>
      <div className="timeline-body">
        <div className="track-tags">
          <span>{t('轨道', 'Tracks')}</span>
          <span>
            <Icon name="film" size={16} />
            {t('画面', 'Video')}
          </span>
          <button type="button" onClick={audio} title={t('调整音频', 'Edit audio')}>
            <Icon name="music" size={16} />
            {music?.volume ? t('配乐', 'Music') : t('音频', 'Audio')}
          </button>
        </div>
        <div className="tracks-scroll" ref={scroll}>
          <div
            className="tracks"
            ref={ruler}
            style={{ width: scale * 100 + '%' }}
            onPointerDown={drag}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e);
            }}
          >
            <div className="scale-line">
              {graduations.map(({ at, frame }, i) => (
                <span key={i} className={at >= 0.99 ? 'last' : ''} style={{ left: 100 * at + '%' }}>
                  {timecode(frame, total / scale < 5)}
                </span>
              ))}
            </div>
            <div className="video-strip">
              {plan.shots.map(({ scene: shot, frames, index }, i) => (
                <button
                  key={index}
                  className={'clip ' + (active === i ? 'chosen' : '')}
                  type="button"
                  style={
                    {
                      width: (frames / plan.frames) * 100 + '%',
                      '--clip': clipColors[i % clipColors.length],
                    } as CSSProperties
                  }
                  aria-label={t('定位到 ', 'Jump to ') + kindName(t)[shot.type]}
                  onClick={(e) => {
                    if (!e.detail) scene(i);
                  }}
                >
                  <Icon name={kindIcon[shot.type]} size={16} />
                  <span>
                    {num(i + 1)}&nbsp; {kindName(t)[shot.type]}
                  </span>
                </button>
              ))}
            </div>
            <div className={'audio-strip ' + (!src ? 'silent' : '')}>
              {src ? (
                <Waveform
                  src={src}
                  length={total}
                  loop={music?.volume ? music.loop : false}
                  start={music?.volume ? 0 : (voiceover?.start ?? 0)}
                />
              ) : (
                <span>{t('未选择音频', 'No track selected')}</span>
              )}
            </div>
            <div
              className="playhead"
              ref={pin}
              tabIndex={0}
              role="slider"
              aria-label={t('播放头', 'Playhead')}
              aria-valuemin={0}
              aria-valuemax={plan.frames - 1}
              aria-valuenow={0}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
