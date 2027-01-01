import { createContext, useContext } from 'react';
import { FPS, readScript, type Scene, type Script, type ThemeName } from '../src/engine/schema';
import { planFilm, sceneDurations } from '../src/engine/timeline';
import zh from '../presets/nox.zh.json';
import en from '../presets/nox.en.json';
import tech from '../examples/inference.json';
import story from '../examples/side-job.json';
import start from '../starter.json';
import type { Glyph } from './Icon';
export type Language = 'zh' | 'en';
export type Translate = (zh: string, en: string) => string;
export const pick: Record<Language, Translate> = { zh: (cn) => cn, en: (_, english) => english };
export const LanguageContext = createContext<Language>('zh');
export const useT = () => pick[useContext(LanguageContext)];
export const brandNames = { zh: '夜喵动效', en: 'Nox Motion' };
export const brandNotice = {
  zh: '© 2026–2027 NOX 原创出品，归属 NOX 个人品牌系列作品，未经授权禁止冒用名义二次打包或商业分发。',
  en: '© 2026–2027 NOX. This original work is part of the NOX personal brand series. You may not repackage it under the NOX name or distribute it commercially without permission.',
};
export const demo = { zh: readScript(zh), en: readScript(en) };
export const templates = [demo.zh, demo.en, readScript(tech), readScript(story), readScript(start)];
export const sceneType = ['title', 'stat', 'compare', 'timeline', 'quote', 'outro'] as const;
export type Kind = Scene['type'];
export const kindIcon: Record<Kind, Glyph> = {
  title: 'title',
  stat: 'stat',
  compare: 'compare',
  timeline: 'steps',
  quote: 'quote',
  outro: 'outro',
};
export const kindName = (t: Translate): Record<Kind, string> => ({
  title: t('开场标题', 'Opening'),
  stat: t('数据展示', 'Numbers'),
  compare: t('双栏对比', 'Comparison'),
  timeline: t('时间轴', 'Steps'),
  quote: t('金句卡片', 'Quote'),
  outro: t('片尾引导', 'Outro'),
});
export const themeName = (t: Translate): Record<ThemeName, string> => ({
  'nox-violet': t('夜喵紫', 'Nox Violet'),
  'apple-dark': t('深空黑', 'Apple Dark'),
  'editorial-warm': t('暖调杂志', 'Editorial Warm'),
  'cyber-clean': t('科技蓝', 'Cyber Clean'),
});
export const formatName = (t: Translate) => ({
  horizontal: t('横屏', 'Landscape'),
  vertical: t('竖屏', 'Portrait'),
  both: t('横竖双版', 'Both formats'),
});
export type Commit = (next: Script) => boolean;
export const seconds = (frames: number) => Number((frames / FPS).toFixed(2));
export const num = (value: number) => String(value).padStart(2, '0');
export function timecode(frame: number, withSub = true) {
  const seconds = Math.floor(frame / FPS);
  return (
    num(Math.floor(seconds / 60)) +
    ':' +
    num(seconds % 60) +
    (withSub ? '.' + num(Math.floor(((frame % FPS) * 100) / FPS)) : '')
  );
}
export function valid(input: unknown) {
  const doc = readScript(input);
  planFilm(doc);
  return doc;
}
export function equal(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}
// 内置双语样片共用播放位置。只要改动过片名、字幕或任意镜头，就保持用户原文。
export function localizeDemo(doc: Script, lang: Language) {
  for (const original of Object.values(demo)) {
    if (
      doc.title === original.title &&
      doc.brand === original.brand &&
      !doc.captions &&
      equal(doc.scenes, original.scenes)
    ) {
      const target = demo[lang];
      return { ...doc, title: target.title, brand: target.brand, scenes: target.scenes };
    }
  }
  return doc;
}
export function makeScene(type: Kind, lang: Language): Scene {
  const scene = structuredClone(demo[lang].scenes.find((s) => s.type === type)!);
  if (scene.type === 'title') {
    scene.lines = lang === 'zh' ? ['新的**灵感**'] : ['A **new idea**'];
    delete scene.deck;
  }
  delete scene.captions;
  return scene;
}

// 固定总时长的剧本增删分镜时同步更新总长，既有镜头保持原配时。
export function editSequence(
  doc: Script,
  op: 'up' | 'down' | 'duplicate' | 'remove' | 'add',
  index: number,
  scene?: Scene,
) {
  const scenes = [...doc.scenes];
  let next = index;
  const durations = sceneDurations(doc);
  let duration = doc.duration;
  if (op === 'remove') {
    if (scenes.length <= 1) throw Error('last');
    scenes.splice(index, 1);
    if (duration !== undefined) duration = Number((duration - durations[index]).toFixed(8));
    next = Math.min(index, scenes.length - 1);
  } else if (op === 'up' || op === 'down') {
    next = index + (op === 'up' ? -1 : 1);
    if (next < 0 || next >= scenes.length) return { doc, index };
    [scenes[index], scenes[next]] = [scenes[next], scenes[index]];
  } else {
    const item = structuredClone(scene ?? scenes[index]);
    next = index + 1;
    if (duration !== undefined) {
      const added = item.duration ?? durations[index];
      item.duration = added;
      duration = Number((duration + added).toFixed(8));
    }
    scenes.splice(next, 0, item);
  }
  return { doc: valid({ ...doc, duration, scenes }), index: next };
}

export function changeLength(doc: Script, index: number, length: number) {
  if (!Number.isFinite(length) || length < 1.5 || length > 120) throw Error('duration');
  const original = doc.scenes[index],
    before = sceneDurations(doc)[index];
  const scale = length / before;
  const factor = (s: number) => Number((s * scale).toFixed(6));
  const next = { ...original, duration: length };
  if (next.captions?.length && typeof next.captions[0] !== 'string') {
    next.captions = next.captions.map((c) =>
      typeof c === 'string'
        ? { start: 0, end: length, text: c }
        : { ...c, start: factor(c.start), end: factor(c.end) },
    );
  }
  if (next.type === 'timeline')
    next.nodes = next.nodes.map((n) => (n.at === undefined ? n : { ...n, at: factor(n.at) }));
  const duration =
    doc.duration === undefined ? undefined : Number((doc.duration + length - before).toFixed(8));
  return valid({ ...doc, duration, scenes: doc.scenes.map((s, i) => (i === index ? next : s)) });
}

export const draftKey = (workspaceId: string) => 'nox.motion.v1.draft.' + workspaceId;
export const localeKey = 'nox.motion.v1.lang';
export const jobKey = 'nox.motion.v1.job';
export function localGet(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function localPut(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
export const cacheDoc = (key: string, doc: Script, revision: string) =>
  localPut(key, JSON.stringify({ doc, revision }));
export function getDraft(key: string): { doc: Script; revision: string } | null {
  try {
    const pending = JSON.parse(localGet(key) ?? 'null');
    return pending ? { doc: valid(pending.doc), revision: String(pending.revision) } : null;
  } catch {
    return null;
  }
}
export function localError(t: Translate, err: unknown) {
  const code = err instanceof Error ? err.message : String(err);
  const messages: Record<string, string> = {
    missing: t('文件已不可用，请重新导出。', 'File unavailable. Export a new copy.'),
    audio: t(
      '找不到音频，请检查 public 下的文件。',
      'Audio missing. Check the files under public/.',
    ),
    conflict: t(
      '磁盘上的剧本已更新。请先下载本页草稿，再从项目菜单载入磁盘版。',
      'File changed. Download your draft and reopen the file from Projects.',
    ),
    busy: t(
      '已有导出任务运行中，请稍后再试。',
      'Another export is running. Try again when it finishes.',
    ),
    duration: t('单个分镜可设为 1.5 至 120 秒。', 'A scene must last 1.5 to 120 seconds.'),
    last: t('至少需要一个分镜。', 'Keep at least one scene.'),
    render: t(
      '渲染失败，请查看本地终端中的日志路径。',
      'Render failed. Find the log path in your terminal.',
    ),
    size: t('JSON 剧本超过 1 MB。', 'Script exceeds 1 MB.'),
    invalid: t('请检查剧本格式和各镜时间。', 'Check the script format and timing.'),
    unavailable: t(
      '未能连接本地工作台，请检查终端。',
      'Cannot reach the local workbench. Check your terminal.',
    ),
  };
  if (messages[code]) return messages[code];
  if (code.includes('captions'))
    return t(
      '请检查字幕，确保时间顺序正确且未超过片长。',
      'Check subtitle order and keep cues within the video.',
    );
  if (code.includes('duration'))
    return t(
      '总时长与分镜长度冲突，请检查 duration。',
      'The total duration and scene lengths conflict.',
    );
  if (code.includes('.at '))
    return t('节点时间需要在镜头内递增。', 'Node times must increase within this scene.');
  if (code.includes('voiceover.start'))
    return t('旁白起点超出影片时间。', 'Voice-over starts after the video ends.');
  if (code.includes('剧本格式')) {
    const path = /\n\s+([^\s]+) →/.exec(code)?.[1] ?? 'script';
    return t(
      '请检查剧本字段 ' + path + '，必填项不能留空。',
      'Check field ' + path + '. Required fields cannot be empty.',
    );
  }
  return messages.unavailable;
}
