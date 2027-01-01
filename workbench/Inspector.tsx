import { useRef } from 'react';
import { formats, themes, type Scene, type Script } from '../src/engine/schema';
import { planFilm } from '../src/engine/timeline';
import { changeLength, formatName, kindName, seconds, themeName, useT, type Commit } from './model';
import { Field, Level, Switch, ThemeArt, Tool } from './Controls';
import { Icon } from './Icon';

export type Tab = 'look' | 'text' | 'sound';
type Props = {
  doc: Script;
  tab: Tab;
  choose: (tab: Tab) => void;
  commit: Commit;
  index: number;
  tracks: string[];
  invalid: (e: unknown) => void;
  editJson: () => void;
};

function Appearance({ doc, commit }: Pick<Props, 'doc' | 'commit'>) {
  const t = useT();
  const restore = useRef<Script['logo']>('nox');
  if (doc.logo !== 'none') restore.current = doc.logo;
  return (
    <>
      <section>
        <h4>{t('视频画幅', 'Aspect ratio')}</h4>
        <div className="ratio-grid">
          {formats.map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={doc.format === f}
              aria-label={formatName(t)[f] + (f === 'vertical' ? ' 9:16' : ' 16:9')}
              onClick={() => commit({ ...doc, format: f })}
            >
              <Icon name={f} size={20} />
              <span>{formatName(t)[f]}</span>
              <small>{f === 'vertical' ? '9:16' : '16:9'}</small>
            </button>
          ))}
        </div>
      </section>
      <section>
        <h4>{t('视觉主题', 'Theme')}</h4>
        <div className="theme-grid">
          {themes.map((name) => (
            <button
              key={name}
              type="button"
              className={'swatch ' + name}
              aria-pressed={doc.theme === name}
              onClick={() => commit({ ...doc, theme: name })}
            >
              <ThemeArt name={name} />
              <span>{themeName(t)[name]}</span>
              {doc.theme === name && (
                <i>
                  <Icon name="check" size={12} />
                </i>
              )}
            </button>
          ))}
        </div>
      </section>
      <section className="switches">
        <Switch
          label={t('显示字幕', 'Subtitles')}
          icon="CC"
          on={doc.subtitles}
          toggle={() => commit({ ...doc, subtitles: !doc.subtitles })}
        />
        <Switch
          label={t('品牌标识', 'Branding')}
          icon="star"
          on={doc.logo !== 'none'}
          toggle={() => commit({ ...doc, logo: doc.logo === 'none' ? restore.current : 'none' })}
        />
      </section>
    </>
  );
}

function SceneFields({
  doc,
  index,
  commit,
  invalid,
  editJson,
}: Pick<Props, 'doc' | 'index' | 'commit' | 'invalid' | 'editJson'>) {
  const t = useT();
  const shot = planFilm(doc).shots[index];
  const scene = shot.scene;
  const patch = (changes: Partial<Scene>) =>
    commit({
      ...doc,
      scenes: doc.scenes.map((s, i) => (i === index ? ({ ...s, ...changes } as Scene) : s)),
    });
  const multi = (s: string) =>
    s
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  const editDuration = (s: string) => {
    try {
      return commit(changeLength(doc, index, Number(s)));
    } catch (e) {
      invalid(e);
      return false;
    }
  };
  return (
    <>
      <section className="fields">
        <div className="section-top">
          <h4>
            {String(index + 1).padStart(2, '0')} · {kindName(t)[scene.type]}
          </h4>
          <Tool icon="code" label={t('编辑完整剧本', 'Edit JSON')} onClick={editJson} />
        </div>
        <Field
          type="number"
          label={t('时长（秒）', 'Duration (s)')}
          value={seconds(shot.frames)}
          step={0.1}
          onCommit={editDuration}
        />
        <Field
          label={t('眉题', 'Kicker')}
          value={scene.eyebrow ?? ''}
          limit={36}
          onCommit={(s) => patch({ eyebrow: s.trim() || undefined })}
        />
        {'lines' in scene ? (
          <Field
            label={t('标题 · 每行一段', 'Headline · one per line')}
            value={scene.lines.join('\n')}
            lines={3}
            onCommit={(s) => patch({ lines: multi(s) })}
          />
        ) : (
          <Field
            label={t('标题', 'Headline')}
            value={scene.title}
            limit={32}
            onCommit={(s) => patch({ title: s })}
          />
        )}
        <small className="helper">
          {t('用 **关键词** 标亮，离开输入框后生效。', 'Use **emphasis**. Click outside to apply.')}
        </small>
        {scene.type === 'title' && (
          <>
            <Field
              label={t('副标题', 'Subtitle')}
              value={scene.deck ?? ''}
              limit={42}
              onCommit={(s) => patch({ deck: s.trim() || undefined })}
            />
            <label className="field">
              <span>{t('主视觉', 'Artwork')}</span>
              <select
                value={scene.art}
                onChange={(e) => patch({ art: e.target.value as typeof scene.art })}
              >
                <option value="nox">{t('耳机黑猫 · 夜喵', 'Nox · Headphone cat')}</option>
                <option value="chip">{t('分层芯片', 'Chip')}</option>
                <option value="coin">{t('硬币', 'Coin')}</option>
                <option value="orbit">{t('轨道', 'Orbit')}</option>
              </select>
            </label>
          </>
        )}
        {scene.type === 'quote' && (
          <Field
            label={t('署名', 'Attribution')}
            value={scene.attribution ?? ''}
            onCommit={(s) => patch({ attribution: s.trim() || undefined })}
          />
        )}
        {scene.type === 'outro' && (
          <Field
            label={t('引导语', 'Call to action')}
            value={scene.cta}
            onCommit={(s) => patch({ cta: s })}
          />
        )}
        {scene.type === 'stat' && (
          <>
            <Field
              label={t('核心数值', 'Value')}
              type="number"
              value={scene.value}
              onCommit={(s) => patch({ value: Number(s) })}
            />
            <Field
              label={t('单位', 'Unit')}
              value={scene.suffix ?? ''}
              onCommit={(s) => patch({ suffix: s.trim() || undefined })}
            />
            <Field
              label={t('说明', 'Description')}
              value={scene.metric}
              onCommit={(s) => patch({ metric: s })}
            />
            {scene.bars.map((b, i) => (
              <div className="paired" key={i}>
                <Field
                  label={t('柱形', 'Bar') + ' ' + (i + 1)}
                  value={b.label}
                  onCommit={(s) =>
                    patch({ bars: scene.bars.map((x, j) => (j === i ? { ...b, label: s } : x)) })
                  }
                />
                <Field
                  label={t('数值', 'Value')}
                  value={b.value}
                  type="number"
                  onCommit={(s) =>
                    patch({
                      bars: scene.bars.map((x, j) =>
                        j === i ? { ...b, value: Number(s), display: undefined } : x,
                      ),
                    })
                  }
                />
              </div>
            ))}
          </>
        )}
        {scene.type === 'compare' &&
          (['left', 'right'] as const).map((key) => (
            <div key={key} className="fields">
              <Field
                label={key === 'left' ? t('第一栏', 'First panel') : t('第二栏', 'Second panel')}
                value={scene[key].title}
                onCommit={(s) => patch({ [key]: { ...scene[key], title: s } })}
              />
              <Field
                label={t('要点', 'Points')}
                value={scene[key].items.join('\n')}
                lines={3}
                onCommit={(s) => patch({ [key]: { ...scene[key], items: multi(s) } })}
              />
            </div>
          ))}
        {scene.type === 'timeline' &&
          scene.nodes.map((n, i) => (
            <div className="fields" key={i}>
              <Field
                label={t('节点', 'Step') + ' ' + (i + 1)}
                value={n.label}
                onCommit={(s) =>
                  patch({ nodes: scene.nodes.map((x, j) => (j === i ? { ...n, label: s } : x)) })
                }
              />
              <Field
                label={t('说明', 'Details')}
                value={n.detail}
                onCommit={(s) =>
                  patch({ nodes: scene.nodes.map((x, j) => (j === i ? { ...n, detail: s } : x)) })
                }
              />
            </div>
          ))}
      </section>
      <section className="fields">
        <h4>{t('字幕', 'Captions')}</h4>
        {doc.captions ? (
          <button className="secondary" onClick={editJson}>
            {t('编辑全片字幕', 'Edit global captions')}
          </button>
        ) : (
          <>
            {scene.captions?.map((c, i) => (
              <Field
                key={i}
                lines={2}
                label={
                  typeof c === 'string'
                    ? t('自动配时', 'Auto') + ' ' + (i + 1)
                    : c.start + ' – ' + c.end + ' s'
                }
                value={typeof c === 'string' ? c : c.text}
                onCommit={(s) => {
                  const all = scene.captions!.map((item, j) =>
                    i !== j ? item : typeof item === 'string' ? s : { ...item, text: s },
                  );
                  if (!s.trim()) all.splice(i, 1);
                  return patch({ captions: all as Scene['captions'] });
                }}
              />
            ))}
            {(!scene.captions?.length || typeof scene.captions[0] === 'string') && (
              <Field
                label={t('追加自动字幕', 'Add a caption')}
                key={String(scene.captions?.length) + 'add'}
                lines={2}
                hint={t('最多两行', 'Up to two lines')}
                value=""
                onCommit={(s) =>
                  s.trim()
                    ? patch({ captions: [...((scene.captions ?? []) as string[]), s] })
                    : false
                }
              />
            )}
          </>
        )}
      </section>
      <section className="fields">
        <h4>{t('项目与品牌', 'Project & brand')}</h4>
        <Field
          label={t('项目名称', 'Project name')}
          value={doc.title}
          limit={80}
          onCommit={(title) => commit({ ...doc, title })}
        />
        <Field
          label={t('频道名称', 'Channel')}
          value={doc.brand}
          limit={16}
          onCommit={(brand) => commit({ ...doc, brand })}
        />
        <Field
          label={t('系列名称', 'Series')}
          value={doc.series ?? ''}
          limit={32}
          onCommit={(s) => commit({ ...doc, series: s.trim() || undefined })}
        />
        <Field
          label={t('期数', 'Episode')}
          value={doc.episode ?? ''}
          limit={12}
          onCommit={(s) => commit({ ...doc, episode: s.trim() || undefined })}
        />
        <label className="field">
          <span>{t('标识图案', 'Logo')}</span>
          <select
            value={doc.logo}
            onChange={(e) => commit({ ...doc, logo: e.target.value as Script['logo'] })}
          >
            <option value="nox">{t('夜喵 · 耳机黑猫', 'Nox · Headphone cat')}</option>
            <option value="iris">{t('镜头光圈', 'Iris')}</option>
            <option value="none">{t('隐藏品牌', 'Hide branding')}</option>
          </select>
        </label>
      </section>
    </>
  );
}

function SoundPanel({ doc, commit, tracks }: Pick<Props, 'doc' | 'commit' | 'tracks'>) {
  const t = useT();
  const { music, voiceover, sfx } = doc.audio;
  const patch = (audio: Partial<Script['audio']>) =>
    commit({ ...doc, audio: { ...doc.audio, ...audio } });
  const files = (list: string[], active?: string) =>
    [...new Set([...list, ...(active ? [active] : [])])].map((src) => (
      <option key={src} value={src}>
        {src.split('/').at(-1)}
      </option>
    ));
  const musicFiles = tracks.filter((x) => !x.endsWith('.wav') || x === music?.src);
  const voiceFiles = [...tracks].sort(
    (a, b) => Number(b.endsWith('.wav')) - Number(a.endsWith('.wav')),
  );
  return (
    <>
      <section className="fields">
        <h4>
          <Icon name="music" size={16} />
          {t('背景音乐', 'Soundtrack')}
        </h4>
        <select
          aria-label={t('背景音乐', 'Soundtrack')}
          value={music?.src ?? ''}
          onChange={(e) =>
            patch({
              music: e.target.value
                ? {
                    volume: 0.42,
                    loop: true,
                    fadeIn: 0.6,
                    fadeOut: 1.5,
                    ...music,
                    src: e.target.value,
                  }
                : null,
            })
          }
        >
          <option value="">{t('关闭', 'Off')}</option>
          {files([...musicFiles, ...tracks], music?.src)}
        </select>
        {music && (
          <>
            <Level
              label={t('音量', 'Volume')}
              value={music.volume}
              onCommit={(volume) => patch({ music: { ...music, volume } })}
            />
            <div className="paired">
              <Field
                label={t('淡入（秒）', 'Fade in (s)')}
                value={music.fadeIn}
                type="number"
                step={0.1}
                onCommit={(s) => patch({ music: { ...music, fadeIn: Number(s) } })}
              />
              <Field
                label={t('淡出（秒）', 'Fade out (s)')}
                value={music.fadeOut}
                type="number"
                step={0.1}
                onCommit={(s) => patch({ music: { ...music, fadeOut: Number(s) } })}
              />
            </div>
            <Switch
              label={t('循环配乐', 'Loop track')}
              on={music.loop}
              toggle={() => patch({ music: { ...music, loop: !music.loop } })}
            />
          </>
        )}
      </section>
      <section className="fields">
        <h4>
          <Icon name="voice" size={16} />
          {t('旁白', 'Voice-over')}
        </h4>
        <select
          aria-label={t('旁白', 'Voice-over')}
          value={voiceover?.src ?? ''}
          onChange={(e) =>
            patch({
              voiceover: e.target.value
                ? { volume: 1, start: 0, ...voiceover, src: e.target.value }
                : null,
            })
          }
        >
          <option value="">{t('无旁白', 'No voice-over')}</option>
          {files(voiceFiles, voiceover?.src)}
        </select>
        {voiceover && (
          <>
            <Level
              label={t('音量', 'Volume')}
              value={voiceover.volume}
              onCommit={(volume) => patch({ voiceover: { ...voiceover, volume } })}
            />
            <Field
              label={t('开始时间（秒）', 'Start time (s)')}
              value={voiceover.start}
              type="number"
              step={0.1}
              onCommit={(s) => patch({ voiceover: { ...voiceover, start: Number(s) } })}
            />
          </>
        )}
        <small className="helper">
          {t('把音频放入 public/audio 后刷新页面。', 'Add tracks to public/audio and reload.')}
        </small>
      </section>
      <section className="fields">
        <h4>
          <Icon name="audio" size={16} />
          {t('转场与节点音效', 'Sound effects')}
        </h4>
        <Level label={t('音量', 'Volume')} value={sfx} onCommit={(sfx) => patch({ sfx })} />
      </section>
    </>
  );
}

export function Inspector(props: Props) {
  const { tab, choose, editJson } = props;
  const t = useT();
  return (
    <aside className="inspector pane" aria-label={t('属性设置', 'Inspector')}>
      <div className="inspect-tabs">
        {(
          [
            ['look', 'controls', t('画面', 'Design')],
            ['text', 'title', t('文案', 'Text')],
            ['sound', 'audio', t('音频', 'Audio')],
          ] as const
        ).map(([id, icon, label]) => (
          <button type="button" key={id} aria-pressed={tab === id} onClick={() => choose(id)}>
            <Icon name={icon} size={17} />
            {label}
          </button>
        ))}
      </div>
      <div className="inspect-scroll" key={tab + (tab === 'text' ? props.index : 0)}>
        {tab === 'look' ? (
          <Appearance {...props} />
        ) : tab === 'text' ? (
          <SceneFields {...props} />
        ) : (
          <SoundPanel {...props} />
        )}
        <button className="json-link" type="button" onClick={editJson}>
          <Icon name="code" size={17} />
          {t('编辑 JSON 剧本', 'Edit script JSON')}
          <Icon name="right" size={14} />
        </button>
      </div>
    </aside>
  );
}
