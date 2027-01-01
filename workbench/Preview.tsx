import { Player, Thumbnail, type PlayerRef } from '@remotion/player';
import { memo, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Film } from '../src/Film';
import { FPS, sizeFor, type Script } from '../src/engine/schema';
import type { Plan, Shot } from '../src/engine/timeline';
import { kindName, num, seconds, timecode, useT } from './model';
import { Icon } from './Icon';
import { Tool } from './Controls';

export type Head = RefObject<PlayerRef | null>;
type MainProps = { doc: Script; plan: Plan; active: number; jump: (n: number) => void };
export const safeStart = (shot: Shot) =>
  shot.from +
  Math.floor(
    Math.min(shot.frames * 0.44, shot.scene.type === 'timeline' ? shot.frames * 0.32 : 100),
  );

const Still = memo(function Still({
  poster,
  shot,
  frames,
}: {
  poster: Script;
  shot: Shot;
  frames: number;
}) {
  const { width, height } = sizeFor(poster.format);
  const inputProps = useMemo(() => ({ script: poster }), [poster]);
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(shot.index < 7);
  useEffect(() => {
    if (poster.scenes.length <= 9) {
      setShow(true);
      return;
    }
    const listener = new IntersectionObserver(([entry]) => setShow(entry.isIntersecting), {
      rootMargin: '80px',
    });
    if (ref.current) listener.observe(ref.current);
    return () => listener.disconnect();
  }, [poster.scenes.length]);
  return (
    <div className="miniature" ref={ref}>
      {show && (
        <Thumbnail
          component={Film}
          inputProps={inputProps}
          compositionWidth={width}
          compositionHeight={height}
          fps={FPS}
          durationInFrames={frames}
          style={{ height: '100%', aspectRatio: String(width / height), pointerEvents: 'none' }}
          frameToDisplay={
            shot.from + Math.floor(shot.frames * (shot.scene.type === 'timeline' ? 0.87 : 0.74))
          }
        />
      )}
    </div>
  );
});
export function Scenes({
  doc,
  plan,
  active,
  jump,
  add,
  manage,
  write,
}: MainProps & { add: () => void; manage: (n: number) => void; write: () => void }) {
  const t = useT();
  const poster = useMemo<Script>(
    () => ({ ...doc, subtitles: false, audio: { music: null, voiceover: null, sfx: 0 } }),
    [doc],
  );
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current?.children[active] as HTMLElement | undefined;
    const box = list.current;
    if (el && box && box.scrollHeight > box.clientHeight) {
      const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (top < 0) box.scrollTop += top - 5;
      else if (top + el.offsetHeight > box.clientHeight)
        box.scrollTop += top + el.offsetHeight - box.clientHeight + 5;
    }
  }, [active]);
  return (
    <aside className="storyboard pane" aria-label={t('分镜列表', 'Storyboard')}>
      <div className="scene-heading">
        <h2>
          <Icon name="layers" size={18} />
          {t('分镜', 'Scenes')}
          <small>{num(plan.shots.length)}</small>
        </h2>
        <Tool icon="add" label={t('添加分镜', 'Add scene')} onClick={add} />
      </div>
      <div className="scene-list" ref={list}>
        {plan.shots.map((shot, i) => {
          const label = kindName(t)[shot.scene.type];
          return (
            <div className={'shot ' + (i === active ? 'active' : '')} key={i}>
              <button
                type="button"
                className="scene-button"
                aria-current={i === active ? 'step' : undefined}
                aria-label={num(i + 1) + ' ' + label}
                title={t('点击定位，双击编辑', 'Click to preview, double-click to edit')}
                onClick={() => jump(i)}
                onDoubleClick={() => write()}
              >
                <span className="scene-num">{num(i + 1)}</span>
                <Still poster={poster} frames={plan.frames} shot={shot} />
                <span className="scene-copy">
                  <b>{label}</b>
                  <small>
                    {seconds(shot.frames)} {t('秒', 's')}
                  </small>
                </span>
              </button>
              <Tool
                icon="more"
                className="shot-more"
                label={t('管理分镜 ', 'Manage scene ') + num(i + 1)}
                size={16}
                onClick={() => manage(i)}
              />
            </div>
          );
        })}
      </div>
      <button type="button" className="add-shot" onClick={add}>
        <Icon name="add" size={16} />
        {t('添加分镜', 'Add scene')}
      </button>
    </aside>
  );
}

function Transport({
  player,
  plan,
  active,
  jump,
  loop,
  setLoop,
  expanded,
  fullscreen,
}: {
  player: Head;
  plan: Plan;
  active: number;
  jump: (i: number) => void;
  loop: boolean;
  setLoop: (v: boolean) => void;
  expanded: boolean;
  fullscreen: () => void;
}) {
  const t = useT();
  const [on, setOn] = useState(false);
  const [mute, setMute] = useState(false);
  const time = useRef<HTMLSpanElement>(null);
  const progress = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const p = player.current!;
    const play = () => setOn(true),
      pause = () => setOn(false),
      changed = () => setMute(p.isMuted());
    const tick = () => {
      const f = p.getCurrentFrame();
      if (time.current) time.current.textContent = timecode(f);
      if (progress.current) {
        progress.current.value = String(f);
        progress.current.style.setProperty('--progress', (100 * f) / (plan.frames - 1) + '%');
      }
    };
    tick();
    changed();
    setOn(p.isPlaying());
    p.addEventListener('frameupdate', tick);
    p.addEventListener('seeked', tick);
    p.addEventListener('play', play);
    p.addEventListener('pause', pause);
    p.addEventListener('ended', pause);
    p.addEventListener('mutechange', changed);
    return () => {
      p.removeEventListener('frameupdate', tick);
      p.removeEventListener('seeked', tick);
      p.removeEventListener('play', play);
      p.removeEventListener('pause', pause);
      p.removeEventListener('ended', pause);
      p.removeEventListener('mutechange', changed);
    };
  }, [plan, player]);
  return (
    <div className="transport">
      <input
        type="range"
        className="mobile-progress"
        ref={progress}
        min={0}
        max={plan.frames - 1}
        aria-label={t('播放进度', 'Seek')}
        defaultValue={0}
        onChange={(e) => player.current?.seekTo(Number(e.target.value))}
      />
      <div className="counter-time">
        <span ref={time}>{timecode(0)}</span>
        <b>/</b>
        <span>{timecode(plan.frames)}</span>
      </div>
      <div className="transport-middle">
        <Tool
          icon="prev"
          size={17}
          label={t('上一镜', 'Previous scene')}
          onClick={() => (active ? jump(active - 1) : player.current?.seekTo(0))}
        />
        <Tool
          className="play"
          icon={on ? 'pause' : 'play'}
          size={19}
          label={on ? t('暂停', 'Pause') : t('播放', 'Play')}
          onClick={(e) => player.current?.toggle(e)}
        />
        <Tool
          icon="next"
          size={17}
          label={t('下一镜', 'Next scene')}
          onClick={() =>
            active < plan.shots.length - 1
              ? jump(active + 1)
              : player.current?.seekTo(plan.frames - 1)
          }
        />
      </div>
      <div className="transport-right">
        <Tool
          icon="loop"
          size={17}
          label={t('循环播放', 'Loop')}
          aria-pressed={loop}
          onClick={() => setLoop(!loop)}
        />
        <Tool
          icon={mute ? 'mute' : 'volume'}
          label={mute ? t('取消预览静音', 'Unmute preview') : t('预览静音', 'Mute preview')}
          onClick={() => (mute ? player.current?.unmute() : player.current?.mute())}
        />
        <Tool
          icon="fit"
          label={expanded ? t('退出全屏', 'Exit fullscreen') : t('全屏预览', 'Fullscreen')}
          aria-pressed={expanded}
          onClick={fullscreen}
        />
      </div>
    </div>
  );
}

export function Preview({
  doc,
  plan,
  active,
  jump,
  player,
  poster,
}: MainProps & { player: Head; poster: () => void }) {
  const { width, height } = sizeFor(doc.format);
  const [loop, setLoop] = useState(false);
  const screen = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  // 浏览器嵌入窗口可能禁用系统全屏，在这里保留相同的播放器和控制栏。
  async function fullscreen() {
    if (expanded) {
      if (document.fullscreenElement === screen.current)
        await document.exitFullscreen().catch(() => {});
      setExpanded(false);
      return;
    }
    setExpanded(true);
    if (document.fullscreenEnabled && screen.current?.requestFullscreen) {
      try {
        await screen.current.requestFullscreen();
      } catch {
        /* 保留窗口内全屏。 */
      }
    }
  }
  useEffect(() => {
    const native = () => setExpanded(document.fullscreenElement === screen.current);
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (document.fullscreenElement && document.fullscreenElement === screen.current)
        void document.exitFullscreen().catch(() => {});
      setExpanded(false);
    };
    document.addEventListener('fullscreenchange', native);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('fullscreenchange', native);
      document.removeEventListener('keydown', key);
    };
  }, []);
  const t = useT();
  const inputProps = useMemo(() => ({ script: doc }), [doc]);
  return (
    <section
      ref={screen}
      className={'preview pane' + (expanded ? ' expanded' : '')}
      aria-label={t('视频预览', 'Preview')}
    >
      <div className="preview-head">
        <h2>
          <i className="live-dot" />
          {t('实时预览', 'Live preview')}
        </h2>
        <div>
          <span>
            {width} × {height}
          </span>
          <i />
          {FPS} fps
        </div>
        <Tool
          icon="camera"
          size={17}
          label={t('导出当前帧', 'Export current frame')}
          onClick={poster}
        />
      </div>
      <div className="stage" onDoubleClick={fullscreen}>
        <div className={'stage-box ' + doc.format}>
          <Player
            component={Film}
            ref={player}
            inputProps={inputProps}
            durationInFrames={plan.frames}
            compositionWidth={width}
            compositionHeight={height}
            fps={FPS}
            style={{ width: '100%', height: '100%' }}
            controls={false}
            clickToPlay
            doubleClickToFullscreen={false}
            spaceKeyToPlayOrPause={false}
            moveToBeginningWhenEnded={false}
            loop={loop}
            initialFrame={0}
            errorFallback={() => (
              <div className="preview-error">
                {t(
                  '预览中断，请检查素材或重新载入剧本。',
                  'Preview interrupted. Check media or reload the script.',
                )}
              </div>
            )}
          />
        </div>
      </div>
      <Transport
        player={player}
        plan={plan}
        active={active}
        jump={jump}
        loop={loop}
        setLoop={setLoop}
        expanded={expanded}
        fullscreen={fullscreen}
      />
    </section>
  );
}
