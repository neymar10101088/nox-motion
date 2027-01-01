import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PlayerRef } from '@remotion/player';
import { NoxMark } from '../src/art/NoxMark';
import type { Script } from '../src/engine/schema';
import { planFilm } from '../src/engine/timeline';
import { api, type Job, type Project, type RenderRequest } from './api';
import {
  brandNames,
  cacheDoc,
  demo,
  draftKey,
  editSequence,
  equal,
  getDraft,
  jobKey,
  LanguageContext,
  localeKey,
  localGet,
  localizeDemo,
  localPut,
  localError,
  makeScene,
  pick,
  valid,
  type Kind,
  type Language,
} from './model';
import { Icon } from './Icon';
import { Tool } from './Controls';
import { Inspector, type Tab } from './Inspector';
import { Preview, Scenes, safeStart } from './Preview';
import { Timeline } from './Timeline';
import {
  About,
  CodeEditor,
  ExportDialog,
  Help,
  ProjectPicker,
  SaveDialog,
  SceneDialog,
  type ModalId,
} from './Dialogs';
import '../src/index.css';
import './style.css';
import './timeline.css';
import './dialogs.css';
import './responsive.css';

const preferred = (): Language => (localGet(localeKey) === 'en' ? 'en' : 'zh');
type Edits = { past: Script[]; doc: Script; future: Script[] };
function emptyHistory(doc: Script): Edits {
  return { doc, past: [], future: [] };
}

function App({ initial }: { initial: Project }) {
  const [lang, setLang] = useState(preferred);
  const t = pick[lang];
  const [project, setProject] = useState(initial);
  const key = draftKey(initial.workspaceId);
  const [draft] = useState(() => getDraft(key));
  const [revision, setRevision] = useState(() => draft?.revision ?? initial.revision);
  const [edits, setEdits] = useState<Edits>(() =>
    emptyHistory(draft?.doc ?? localizeDemo(initial.doc ?? demo[lang], lang)),
  );
  const { doc, past, future } = edits;
  const plan = useMemo(() => planFilm(doc), [doc]);
  const [focus, setFocus] = useState(0);
  const active = Math.min(focus, doc.scenes.length - 1);
  const [tab, choose] = useState<Tab>('look');
  const [modal, setModal] = useState<ModalId>(null);
  const [frame, setFrame] = useState<number | undefined>();
  const [job, setJob] = useState<Job | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const player = useRef<PlayerRef>(null);
  const [notice, say] = useState('');
  const countdown = useRef<number | undefined>(undefined);
  const [mobile, setMobile] = useState<'scenes' | 'edit'>('scenes');
  const [stored, store] = useState(true);
  const dirty = !project.doc || !equal(doc, localizeDemo(project.doc, lang));
  const conflict = revision !== project.revision;
  const notify = useCallback((text: string) => {
    window.clearTimeout(countdown.current);
    say(text);
    countdown.current = window.setTimeout(() => say(''), 4100);
  }, []);
  const invalid = (err: unknown) => notify(localError(t, err));
  const open = (id: ModalId) => {
    player.current?.pause();
    say('');
    setModal(id);
  };
  const close = () => setModal(null);

  const commit = (next: Script) => {
    try {
      const normalized = valid(next);
      setEdits((prev) =>
        equal(prev.doc, normalized)
          ? prev
          : { past: [...prev.past.slice(-39), prev.doc], doc: normalized, future: [] },
      );
      return true;
    } catch (e) {
      invalid(e);
      return false;
    }
  };
  const restore = (back: boolean) => {
    player.current?.pause();
    setEdits((prev) => {
      const stack = back ? prev.past : prev.future;
      const entry = stack.at(-1);
      if (!entry) return prev;
      return {
        doc: entry,
        past: back ? stack.slice(0, -1) : [...prev.past, prev.doc],
        future: back ? [...prev.future, prev.doc] : stack.slice(0, -1),
      };
    });
  };
  function language(next: Language) {
    if (next === lang) return;
    setLang(next);
    localPut(localeKey, next);
    say('');
    const translate = (entry: Script) => localizeDemo(entry, next);
    setEdits((prev) => ({
      doc: translate(prev.doc),
      past: prev.past.map(translate),
      future: prev.future.map(translate),
    }));
  }
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = brandNames[lang] + ' · ' + doc.title;
  }, [lang, doc.title]);
  useEffect(() => {
    store(dirty ? cacheDoc(key, doc, revision) : localPut(key, null));
  }, [key, doc, dirty, revision]);

  // 外部修改 script.json 时，只更新干净的编辑器。未保存的草稿总是留在本页。
  useEffect(() => {
    let done = false;
    const refresh = async () => {
      if (document.hidden || modal || document.activeElement?.matches('input,textarea,select'))
        return;
      try {
        const rev = await api<{ revision: string }>('revision');
        if (done || rev.revision === project.revision) return;
        const latest = await api<Project>('project');
        if (done) return;
        setProject(latest);
        if (latest.doc && !dirty && !modal) {
          setRevision(latest.revision);
          setEdits(emptyHistory(localizeDemo(latest.doc, lang)));
        }
      } catch {
        /* 暂时断开时，编辑器仍可在本地继续工作。 */
      }
    };
    const timer = window.setInterval(refresh, 3000);
    return () => {
      done = true;
      window.clearInterval(timer);
    };
  }, [project.revision, dirty, lang, modal]);

  useEffect(() => {
    const p = player.current!;
    let last = -1;
    const changed = () => {
      const f = p.getCurrentFrame();
      const index = plan.shots.findIndex((s) => f >= s.from && f < s.from + s.frames);
      if (index !== -1 && last !== index) {
        setFocus(index);
        last = index;
      }
    };
    if (p.getCurrentFrame() >= plan.frames) p.seekTo(plan.frames - 1);
    changed();
    p.addEventListener('frameupdate', changed);
    p.addEventListener('seeked', changed);
    return () => {
      p.removeEventListener('frameupdate', changed);
      p.removeEventListener('seeked', changed);
    };
  }, [plan]);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.isComposing) return;
      const el = e.target as HTMLElement;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!modal) {
          el.blur();
          open('save');
        }
        return;
      }
      if (modal) return;
      if (el.closest('input,textarea,select,[contenteditable=true]')) return;
      if (e.metaKey || e.ctrlKey) {
        const k = e.key.toLowerCase();
        if (k === 'z' || k === 'y') {
          e.preventDefault();
          restore(k === 'z' && !e.shiftKey);
        }
        return;
      }
      if (e.altKey) return;
      if (e.code === 'Space' && !el.closest('button,a')) {
        e.preventDefault();
        player.current?.toggle();
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const p = player.current!;
        p.pause();
        p.seekTo(
          Math.min(
            plan.frames - 1,
            Math.max(
              0,
              p.getCurrentFrame() + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 60 : 1),
            ),
          ),
        );
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  function jump(i: number) {
    const shot = plan.shots[i];
    const p = player.current;
    if (!p || !shot) return;
    p.pause();
    p.seekTo(i === 0 ? 0 : safeStart(shot));
    setFocus(i);
  }
  function load(next: Script, fromDisk: boolean) {
    if (fromDisk) setRevision(project.revision);
    const file = fromDisk ? localizeDemo(next, lang) : next;
    if (commit(file)) {
      close();
      choose('look');
      requestAnimationFrame(() => player.current?.seekTo(0));
    }
  }
  function edit(op: Parameters<typeof editSequence>[1], type?: Kind) {
    try {
      const res = editSequence(doc, op, active, type ? makeScene(type, lang) : undefined);
      if (!commit(res.doc)) return;
      close();
      requestAnimationFrame(() =>
        player.current?.seekTo(safeStart(planFilm(res.doc).shots[res.index])),
      );
      if (op === 'add') {
        choose('text');
        setMobile('edit');
      }
    } catch (e) {
      close();
      invalid(e);
    }
  }
  async function save() {
    try {
      const res = await api<{ revision: string }>('save', { doc, revision });
      setRevision(res.revision);
      setProject({ ...project, revision: res.revision, doc });
      close();
      notify(t('已保存到 script.json', 'Saved to script.json'));
    } catch (e) {
      close();
      invalid(e);
    }
  }
  useEffect(() => {
    const last = localGet(jobKey);
    if (last)
      api<Job>('jobs/' + last)
        .then(setJob)
        .catch(() => localPut(jobKey, null));
  }, []);
  useEffect(() => {
    if (job?.status !== 'running') return;
    let done = false;
    const refresh = async () => {
      try {
        const next = await api<Job>('jobs/' + job.id);
        if (done) return;
        setJob(next);
        if (next.status === 'ready')
          notify(t('导出完成，可查看文件', 'Export complete. Your files are ready.'));
      } catch (e) {
        if (!done) {
          setJob(null);
          localPut(jobKey, null);
          notify(localError(t, e));
        }
      }
    };
    const timer = window.setInterval(refresh, 950);
    return () => {
      done = true;
      window.clearInterval(timer);
    };
  }, [job?.status, job?.id, notify, t]);
  async function start(req: RenderRequest) {
    if (submitting) return;
    setSubmitting(true);
    try {
      const data = await api<Job>('export', req);
      setJob(data);
      localPut(jobKey, data.id);
    } catch (e) {
      close();
      invalid(e);
    } finally {
      setSubmitting(false);
    }
  }
  function resetJob() {
    setJob(null);
    localPut(jobKey, null);
  }
  function openExport(still = false) {
    if (still && job?.status !== 'running') resetJob();
    setFrame(still ? player.current?.getCurrentFrame() : undefined);
    open(still ? 'still' : 'export');
  }
  function write() {
    close();
    choose('text');
    setMobile('edit');
  }
  const mobileLabels = { scenes: t('分镜', 'Scenes'), edit: t('编辑', 'Edit') };
  const exportLabel =
    job?.status === 'running'
      ? t('导出进度 ', 'Export progress ') + job.progress + '%'
      : job?.status === 'ready'
        ? t('查看导出', 'View files')
        : t('导出视频', 'Export');
  const status = !project.doc
    ? t('原稿格式有误', 'Invalid script')
    : conflict
      ? t('磁盘版已更新', 'Disk changed')
      : !stored
        ? t('草稿未存储', 'Draft not stored')
        : dirty
          ? t('本地草稿', 'Local draft')
          : !equal(doc, project.doc)
            ? t('中文预览', 'English preview')
            : t('已同步', 'Synced');
  return (
    <LanguageContext.Provider value={lang}>
      <div className="desk" data-mobile={mobile}>
        <header className="topbar">
          <h1>
            <button
              type="button"
              className="brand"
              title={t('关于夜喵动效', 'About Nox Motion')}
              aria-label={t('关于夜喵动效', 'About Nox Motion')}
              aria-haspopup="dialog"
              onClick={() => open('about')}
            >
              <NoxMark size={43} />
              <span>{brandNames[lang]}</span>
            </button>
          </h1>
          <span className="header-sep" />
          <button
            className="project-name"
            onClick={() => open('project')}
            aria-label={t('打开项目与示例', 'Open projects and templates') + ' · ' + doc.title}
            title={t('打开项目与示例', 'Open projects and templates')}
          >
            <Icon name="folder" size={17} />
            <span>{doc.title}</span>
            <Icon name="down" size={14} />
          </button>
          <span
            className={'save-status ' + (conflict || !project.doc || !stored ? 'attention' : '')}
          >
            <i />
            {status}
          </span>
          <div className="header-tools">
            <div className="language" role="group" aria-label={t('界面语言', 'Interface language')}>
              <Icon name="globe" size={16} />
              <button lang="zh-CN" aria-pressed={lang === 'zh'} onClick={() => language('zh')}>
                中文
              </button>
              <span>/</span>
              <button
                lang="en"
                title="English"
                aria-label="English"
                aria-pressed={lang === 'en'}
                onClick={() => language('en')}
              >
                EN
              </button>
            </div>
            <span className="header-sep" />
            <Tool
              icon="info"
              className="help"
              label={t('使用帮助', 'Help')}
              onClick={() => open('help')}
            />
            <button
              type="button"
              className="secondary save"
              title={t('保存剧本', 'Save project')}
              aria-label={t('保存剧本', 'Save project')}
              onClick={() => open('save')}
            >
              <Icon name="save" size={16} />
              <span>{t('保存', 'Save')}</span>
            </button>
            <button
              type="button"
              className="primary export"
              aria-label={exportLabel}
              title={exportLabel}
              onClick={() => openExport()}
            >
              <Icon name={job?.status === 'ready' ? 'check' : 'export'} size={17} />
              <span>{job?.status === 'running' ? job.progress + '%' : exportLabel}</span>
            </button>
          </div>
        </header>
        <main
          className="workspace"
          onFocusCapture={(e) => {
            if ((e.target as HTMLElement).closest('.fields input,.fields textarea,.fields select'))
              player.current?.pause();
          }}
        >
          <nav className="mobile-tabs">
            {(['scenes', 'edit'] as const).map((k) => (
              <button key={k} aria-pressed={mobile === k} onClick={() => setMobile(k)}>
                {mobileLabels[k]}
              </button>
            ))}
            <Tool
              icon="undo"
              label={t('撤销', 'Undo')}
              disabled={!past.length}
              onClick={() => restore(true)}
            />
            <Tool
              icon="redo"
              label={t('重做', 'Redo')}
              disabled={!future.length}
              onClick={() => restore(false)}
            />
          </nav>
          <Scenes
            doc={doc}
            plan={plan}
            active={active}
            jump={jump}
            add={() => open('add')}
            manage={(i) => {
              jump(i);
              open('manage');
            }}
            write={write}
          />
          <Preview
            doc={doc}
            plan={plan}
            active={active}
            jump={jump}
            player={player}
            poster={() => openExport(true)}
          />
          <Inspector
            doc={doc}
            tab={tab}
            choose={choose}
            commit={commit}
            index={active}
            tracks={project.audio}
            invalid={invalid}
            editJson={() => open('script')}
          />
        </main>
        <Timeline
          player={player}
          doc={doc}
          plan={plan}
          active={active}
          undo={() => restore(true)}
          redo={() => restore(false)}
          past={!!past.length}
          future={!!future.length}
          audio={() => {
            choose('sound');
            setMobile('edit');
          }}
          scene={jump}
        />
        {notice && (
          <div className="toast" role="status">
            {notice}
            <Tool icon="close" size={15} label={t('关闭', 'Close')} onClick={() => say('')} />
          </div>
        )}
        {modal === 'project' && (
          <ProjectPicker
            local={project.doc}
            pickFile={load}
            lang={lang}
            openScript={() => open('script')}
            close={close}
            invalid={(err) => {
              close();
              invalid(err);
            }}
          />
        )}
        {modal === 'script' && <CodeEditor doc={doc} commit={commit} close={close} />}
        {modal === 'save' && <SaveDialog doc={doc} save={save} close={close} />}
        {(modal === 'manage' || modal === 'add') && (
          <SceneDialog
            mode={modal}
            index={active}
            doc={doc}
            close={close}
            handle={edit}
            write={write}
          />
        )}
        {modal === 'help' && <Help close={close} />}
        {modal === 'about' && <About close={close} />}
        {(modal === 'export' || modal === 'still') && (
          <ExportDialog
            doc={doc}
            job={job}
            close={() => {
              if (job?.status !== 'running') resetJob();
              close();
            }}
            reset={resetJob}
            start={start}
            frame={frame}
            submitting={submitting}
          />
        )}
      </div>
    </LanguageContext.Provider>
  );
}

const root = createRoot(document.getElementById('root')!);
function boot() {
  const t = pick[preferred()];
  root.render(
    <div className="splash">
      <NoxMark size={66} />
      {t('正在打开夜喵动效…', 'Opening Nox Motion…')}
    </div>,
  );
  api<Project>('project')
    .then((initial) => root.render(<App initial={initial} />))
    .catch(() =>
      root.render(
        <div className="splash">
          <NoxMark size={66} />
          <p>{t('本地工作台连接失败', 'Local workbench unavailable')}</p>
          <button className="primary" onClick={boot}>
            {t('重试', 'Retry')}
          </button>
        </div>,
      ),
    );
}
boot();
