import { useState, type ChangeEvent } from 'react';
import { version } from '../package.json';
import { FPS, formats, sizeFor, type Script } from '../src/engine/schema';
import { planFilm } from '../src/engine/timeline';
import { Modal } from './Controls';
import { Icon } from './Icon';
import {
  brandNames,
  brandNotice,
  formatName,
  kindIcon,
  kindName,
  num,
  sceneType,
  templates,
  themeName,
  timecode,
  useT,
  valid,
  type Commit,
  type Kind,
  type Language,
} from './model';
import type { Job, RenderRequest } from './api';

type Close = { close: () => void };
export type ModalId =
  'add' | 'manage' | 'project' | 'script' | 'save' | 'export' | 'still' | 'help' | 'about' | null;
type PickFile = (doc: Script, fromDisk: boolean) => void;
function downloadDoc(doc: Script) {
  const src = URL.createObjectURL(
    new Blob([JSON.stringify({ ...doc, $schema: './script.schema.json' }, null, 2) + '\n'], {
      type: 'application/json',
    }),
  );
  const a = document.createElement('a');
  a.href = src;
  a.download = 'script.json';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(src), 2000);
}
export function ProjectPicker({
  local,
  pickFile,
  close,
  lang,
  openScript,
  invalid,
}: Close & {
  local: Script | null;
  lang: Language;
  pickFile: PickFile;
  openScript: () => void;
  invalid: (e: unknown) => void;
}) {
  const t = useT();
  async function fromFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw Error('size');
      const doc = valid(JSON.parse((await file.text()).replace(/^\uFEFF/, '')));
      pickFile(doc, false);
    } catch {
      invalid(Error('invalid'));
    }
    e.target.value = '';
  }
  const labels = [
    t('夜喵的动效手记 · 中文', 'Nox’s Motion Notes · Chinese'),
    t('夜喵的动效手记 · 英文', 'Nox’s Motion Notes · English'),
    t('大模型推理，便宜了多少？', 'The cost of AI inference'),
    t('AI 副业，接一单赚多少？', 'How much does a gig pay?'),
    t('一份剧本，两种画幅', 'One script, two formats'),
  ];
  return (
    <Modal label={t('选择项目', 'Projects')} close={close}>
      <div className="modal-content">
        <div className="profile-row">
          <img src="/brand/nox.png" alt="" />
          <div>
            <h3>{brandNames[lang]}</h3>
            <p>{t('本机工作区', 'Local workspace')}</p>
          </div>
          <label className="secondary upload">
            <Icon name="upload" size={16} />
            {t('导入 JSON', 'Import JSON')}
            <input type="file" accept=".json,application/json" onChange={fromFile} />
          </label>
        </div>
        <button
          className="project-item"
          disabled={!local}
          type="button"
          onClick={() => local && pickFile(local, true)}
        >
          <Icon name="folder" size={20} />
          <b>script.json</b>
          <span>
            {local ? t('从磁盘重新载入', 'Reload from disk') : t('文件格式错误', 'Invalid script')}
          </span>
          <Icon name="right" size={15} />
        </button>
        <h4>{t('内置剧本', 'Templates')}</h4>
        <div className="project-list">
          {templates.map((doc, i) => (
            <button className="project-item" key={i} onClick={() => pickFile(doc, false)}>
              <i className={'theme-chip ' + doc.theme} />
              <b>{labels[i]}</b>
              <span>
                {lang === 'en' && i >= 2 && (doc.audio.voiceover ? 'Mandarin · ' : 'Chinese · ')}
                {planFilm(doc).frames / FPS} {t('秒', 's')}
              </span>
              <Icon name="right" size={15} />
            </button>
          ))}
        </div>
        <p className="helper">
          {t(
            '载入后可撤销。保存前不会替换磁盘上的剧本。',
            'Opening a template is undoable. It does not replace script.json until you save.',
          )}
        </p>
      </div>
      <div className="actions">
        <button className="secondary" type="button" onClick={openScript}>
          <Icon name="code" size={16} />
          {t('编辑 JSON 剧本', 'Edit script JSON')}
        </button>
        <button type="button" className="secondary" onClick={close}>
          {t('取消', 'Cancel')}
        </button>
      </div>
    </Modal>
  );
}

export function CodeEditor({ doc, close, commit }: Close & { doc: Script; commit: Commit }) {
  const t = useT();
  const [source, set] = useState(() =>
    JSON.stringify({ ...doc, $schema: './script.schema.json' }, null, 2),
  );
  const [error, report] = useState('');
  function parse(): Script | null {
    try {
      return valid(JSON.parse(source));
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      const field = /\n\s+([^\s]+) →/.exec(msg)?.[1] ?? /(scenes\.\d+(?:\.\w+)*)/.exec(msg)?.[1];
      report(
        e instanceof SyntaxError
          ? t('JSON 语法错误。', 'Invalid JSON. ') + msg
          : t('剧本有误，检查字段 ', 'Check the fields and timing in ') + (field ?? 'script.json'),
      );
      return null;
    }
  }
  return (
    <Modal label={t('编辑 JSON 剧本', 'Script editor')} wide close={close}>
      <div className="modal-content script-editor">
        <textarea
          aria-label="JSON"
          spellCheck={false}
          value={source}
          onChange={(e) => {
            set(e.target.value);
            report('');
          }}
        />
        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : (
          <p className="helper">
            {t(
              '应用到预览后，点顶部保存图标可写入 script.json。',
              'Apply changes to preview. Use Save in the toolbar to write script.json.',
            )}
          </p>
        )}
      </div>
      <div className="actions">
        <button
          type="button"
          className="secondary"
          onClick={() => {
            const doc = parse();
            if (doc) downloadDoc(doc);
          }}
        >
          <Icon name="download" size={16} /> JSON
        </button>
        <button type="button" className="secondary" onClick={close}>
          {t('取消', 'Cancel')}
        </button>
        <button
          type="button"
          className="primary"
          onClick={() => {
            const doc = parse();
            if (doc && commit(doc)) close();
          }}
        >
          {t('应用到预览', 'Apply to preview')}
        </button>
      </div>
    </Modal>
  );
}
export function SaveDialog({
  doc,
  close,
  save,
}: Close & { doc: Script; save: () => Promise<void> }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <Modal label={t('保存剧本', 'Save project')} close={close}>
      <div className="modal-content">
        <div className="project-info">
          <Icon name="script" size={27} />
          <div>
            <h3>{doc.title}</h3>
            <p>script.json</p>
          </div>
        </div>
        <p>
          {t(
            '将当前剧本写入项目根目录。旧稿会备份到 .cache/nox-history/，示例原稿保持不变。',
            'Write this project to script.json. The current file is backed up to .cache/nox-history/. Templates stay intact.',
          )}
        </p>
      </div>
      <div className="actions">
        <button type="button" className="secondary" onClick={() => downloadDoc(doc)}>
          <Icon name="download" size={16} />
          {t('另存 JSON', 'Download JSON')}
        </button>
        <button type="button" className="secondary" onClick={close}>
          {t('取消', 'Cancel')}
        </button>
        <button
          type="button"
          className="primary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await save();
            } finally {
              setBusy(false);
            }
          }}
        >
          {t('确认保存', 'Save script')}
        </button>
      </div>
    </Modal>
  );
}

export function SceneDialog({
  doc,
  index,
  mode,
  close,
  handle,
  write,
}: Close & {
  doc: Script;
  index: number;
  mode: 'add' | 'manage';
  handle: (op: 'add' | 'duplicate' | 'remove' | 'up' | 'down', type?: Kind) => void;
  write: () => void;
}) {
  const t = useT();
  const entries = [
    ['up', 'up', t('向前移动', 'Move earlier'), index === 0],
    ['down', 'down', t('向后移动', 'Move later'), index === doc.scenes.length - 1],
    ['duplicate', 'copy', t('复制分镜', 'Duplicate'), doc.scenes.length === 100],
    ['remove', 'delete', t('删除分镜', 'Delete scene'), doc.scenes.length === 1],
  ] as const;
  return (
    <Modal
      label={
        mode === 'add'
          ? t('添加分镜', 'Add a scene')
          : num(index + 1) + ' · ' + kindName(t)[doc.scenes[index].type]
      }
      close={close}
    >
      <div className="modal-content">
        {mode === 'add' ? (
          <>
            <p>{t('插入到当前分镜之后', 'Insert after the current scene')}</p>
            <div className="scene-options">
              {sceneType.map((type) => (
                <button type="button" key={type} onClick={() => handle('add', type)}>
                  <Icon name={kindIcon[type]} size={25} />
                  {kindName(t)[type]}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <button type="button" className="project-item" onClick={write}>
              <Icon name="edit" />
              {t('编辑分镜内容', 'Edit scene text')}
            </button>
            {entries.map(([op, icon, name, disabled]) => (
              <button
                type="button"
                className={'project-item ' + (op === 'remove' ? 'danger' : '')}
                key={op}
                disabled={disabled}
                onClick={() => handle(op)}
              >
                <Icon name={icon} />
                {name}
              </button>
            ))}
          </>
        )}
        {(doc.captions || doc.audio.voiceover) && (
          <p className="helper">
            {t(
              '已挂载旁白或全片字幕。调整顺序后请检查时间码。',
              'This project uses narration or global captions. Check timing after edits.',
            )}
          </p>
        )}
      </div>
    </Modal>
  );
}
export function ExportDialog({
  doc,
  job,
  close,
  start,
  frame,
  reset,
  submitting,
}: Close & {
  doc: Script;
  job: Job | null;
  start: (req: RenderRequest) => void;
  frame?: number;
  reset: () => void;
  submitting: boolean;
}) {
  const t = useT();
  const [format, setFormat] = useState<RenderRequest['format']>(doc.format);
  const [draft, setDraft] = useState(false);
  const [clean, setClean] = useState(!doc.subtitles);
  const still = frame !== undefined;
  const dimensions = (scale: number) =>
    (format === 'both' ? formats : [format])
      .map(sizeFor)
      .map(({ width, height }) => `${width * scale} × ${height * scale}`)
      .join(' + ');
  const run = job?.status === 'running';
  return (
    <Modal
      close={close}
      label={
        job
          ? t('导出任务', 'Export')
          : still
            ? t('导出当前帧', 'Export frame')
            : t('导出视频', 'Export video')
      }
    >
      <div className="modal-content">
        {job ? (
          <>
            <h3>
              {run
                ? t('本地渲染中', 'Rendering locally')
                : job.status === 'ready'
                  ? t('导出完成', 'Export complete')
                  : t('导出失败', 'Export failed')}
            </h3>
            {run ? (
              <>
                <div className="progress-row">
                  <progress value={job.progress} max={100} />
                  <b>{job.progress}%</b>
                </div>
                <p>
                  {t(
                    '可以收起此窗口继续编辑。完成前请保持本地服务运行。',
                    'You can continue editing. Keep the local server running until the export finishes.',
                  )}
                </p>
              </>
            ) : job.status === 'ready' ? (
              <>
                <div className="project-list">
                  {job.files.map((f) => (
                    <a className="project-item" key={f.name} href={f.url} download={f.name}>
                      <Icon name="download" size={17} />
                      <b>{f.name}</b>
                    </a>
                  ))}
                </div>
                <p>
                  {t('本地文件夹', 'Saved in')}　<code>{job.output}</code>
                </p>
              </>
            ) : (
              <p className="error-text">
                {t(
                  '请检查素材和本机终端显示的渲染日志。',
                  'Check the media files and the log path in the terminal.',
                )}
              </p>
            )}
          </>
        ) : (
          <>
            <div className="project-info">
              <Icon name={still ? 'camera' : 'film'} size={27} />
              <div>
                <h3>{doc.title}</h3>
                <p>
                  {themeName(t)[doc.theme]} ·{' '}
                  {still ? timecode(frame) : timecode(planFilm(doc).frames, false)} ·{' '}
                  {still ? 'PNG' : 'H.264 / 60 fps'}
                </p>
              </div>
            </div>
            <label className="field">
              <span>{t('画幅', 'Format')}</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as RenderRequest['format'])}
              >
                {[...formats, 'both' as const].map((f) => (
                  <option key={f} value={f}>
                    {formatName(t)[f]}{' '}
                    {f === 'horizontal' ? '16:9' : f === 'vertical' ? '9:16' : '16:9 + 9:16'}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{t('清晰度', 'Output size')}</span>
              <select value={String(draft)} onChange={(e) => setDraft(e.target.value === 'true')}>
                <option value="false">
                  {t('全高清', 'Full HD')} · {dimensions(1)}
                </option>
                <option value="true">
                  {t('预审版', 'Draft')} · {dimensions(0.5)}
                </option>
              </select>
            </label>
            <label className="checkbox">
              <input type="checkbox" checked={!clean} onChange={() => setClean(!clean)} />
              {t('在画面中显示字幕', 'Burn in captions')}
            </label>
            <p className="helper">
              {t(
                '输出到项目目录 out/nox/，无需先保存。',
                'Exports to out/nox/ without replacing script.json.',
              )}
              {!still && t(' 有字幕时包含独立 SRT。', ' Includes SRT for captioned projects.')}
            </p>
          </>
        )}
      </div>
      <div className="actions">
        {job && !run && (
          <button type="button" className="secondary" onClick={reset}>
            {t('再次导出', 'New export')}
          </button>
        )}
        <button type="button" className={job ? 'primary' : 'secondary'} onClick={close}>
          {job ? (run ? t('收起', 'Minimize') : t('完成', 'Done')) : t('取消', 'Cancel')}
        </button>
        {!job && (
          <button
            type="button"
            className="primary"
            disabled={submitting}
            onClick={() => start({ doc: { ...doc, subtitles: !clean }, format, draft, frame })}
          >
            <Icon name="download" size={16} />
            {still ? t('导出 PNG', 'Export PNG') : t('开始导出', 'Start export')}
          </button>
        )}
      </div>
    </Modal>
  );
}

function BrandFooter() {
  const t = useT();
  return (
    <footer className="brand-footer">
      <h3>{t('NOX 个人品牌与版权声明', 'NOX brand and copyright notice')}</h3>
      <p>{t(brandNotice.zh, brandNotice.en)}</p>
    </footer>
  );
}

export function About({ close }: Close) {
  const t = useT();
  return (
    <Modal label={t('关于夜喵动效', 'About Nox Motion')} close={close}>
      <div className="modal-content about">
        <div className="about-brand">
          <img src="/brand/nox.png" width={94} height={94} alt="" />
          <h3>{t(brandNames.zh, brandNames.en)}</h3>
          <p>
            {t('本地动效工作台', 'Local motion studio')} · v{version}
          </p>
        </div>
        <BrandFooter />
      </div>
    </Modal>
  );
}

export function Help({ close }: Close) {
  const t = useT();
  return (
    <Modal label={t('使用帮助', 'Quick guide')} close={close}>
      <div className="modal-content guide">
        <div className="profile-row">
          <img src="/brand/nox.png" alt="" />
          <div>
            <h3>{t('夜喵动效', 'Nox Motion')}</h3>
            <p>{t('本地动效工作台', 'Local motion studio')}</p>
          </div>
        </div>
        <p>
          {t(
            '从左上角项目名切换示例，双击分镜可改文案。点击画布或按空格播放。',
            'Choose a template from the project menu. Double-click a scene to edit its text. Click the canvas or press Space to play.',
          )}
        </p>
        <p>
          {t(
            '内置夜喵示例可随界面切换语言。自己的作品和已编辑的文案会保留原文。',
            'The unedited Nox demo follows the interface language. Your own text always stays as written.',
          )}
        </p>
        <p>
          {t(
            '草稿保存在当前浏览器。点保存写入 script.json，点导出生成本地视频。',
            'Drafts stay in this browser. Save writes script.json. Export renders the current edit locally.',
          )}
        </p>
        {[
          [t('播放 / 暂停', 'Play / Pause'), 'Space'],
          [t('逐帧', 'Step one frame'), '←   →'],
          [t('撤销 / 重做', 'Undo / Redo'), 'Ctrl + Z / Y'],
          [t('保存剧本', 'Save project'), 'Ctrl + S'],
        ].map(([l, key]) => (
          <div className="shortcut" key={l}>
            <span>{l}</span>
            <kbd>{key}</kbd>
          </div>
        ))}
        <BrandFooter />
      </div>
    </Modal>
  );
}
