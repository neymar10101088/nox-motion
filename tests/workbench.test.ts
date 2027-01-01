import assert from 'node:assert/strict';
import { once } from 'node:events';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import test from 'node:test';
import { FPS, themes, type Script } from '../src/engine/schema';
import { planFilm, sceneDurations } from '../src/engine/timeline';
import { makeWorkbench, safePath } from '../tools/workbench-server';
import type { Project } from '../workbench/api';
import {
  brandNames,
  brandNotice,
  changeLength,
  demo,
  editSequence,
  kindName,
  localizeDemo,
  makeScene,
  pick,
  sceneType,
  templates,
  themeName,
  timecode,
  valid,
} from '../workbench/model';
import { waveform } from '../workbench/Timeline';
import starter from '../starter.json';

test('工作台与两份说明文档的 NOX 声明一致，完整版样片页同步中英文', () => {
  const gallery = 'Nox-Preview.html';
  for (const lang of ['zh', 'en'] as const) {
    const readme = readFileSync(lang === 'zh' ? 'README.md' : 'README.en.md', 'utf8');
    assert.ok(readme.trimEnd().endsWith(brandNotice[lang]));
    // 精简源码包不附带离线样片页。
    if (existsSync(gallery)) {
      assert.ok(readFileSync(gallery, 'utf8').includes(`data-${lang}="${brandNotice[lang]}"`));
    }
  }
});

test('中英文手记同为 30 秒，六种分镜的起点、长度与配乐一致', () => {
  const shots = (doc: Script) =>
    planFilm(doc).shots.map(({ scene, from, frames }) => [scene.type, from, frames]);
  assert.deepEqual(shots(demo.zh), shots(demo.en));
  assert.deepEqual(demo.zh.audio, demo.en.audio);
  for (const lang of ['zh', 'en'] as const) {
    const doc = demo[lang],
      plan = planFilm(doc);
    assert.equal(doc.brand, brandNames[lang]);
    assert.equal(doc.logo, 'nox');
    assert.equal(doc.theme, 'nox-violet');
    assert.ok(doc.scenes[0].type === 'title' && doc.scenes[0].art === 'nox');
    assert.equal(plan.frames, FPS * 30);
    assert.equal(plan.cues.length, 9);
    assert.deepEqual(
      doc.scenes.map((s) => s.type),
      sceneType,
    );
    assert.ok(plan.cues.every((c) => c.text.split('\n').length === 2));
    if (lang === 'en') assert.doesNotMatch(JSON.stringify(doc), /\p{Script=Han}/u);
    for (const k of sceneType) {
      assert.ok(kindName(pick[lang])[k].length);
      const scene = makeScene(k, lang);
      assert.equal(scene.type, k);
      assert.equal(scene.captions, undefined);
      assert.ok(valid({ title: 'Test', scenes: [scene] }));
    }
    for (const theme of themes) assert.ok(themeName(pick[lang])[theme]);
  }
});

test('界面语言只替换未改写的双语样片，画幅、主题、轨道与字幕开关继续沿用', () => {
  const source: Script = {
    ...structuredClone(demo.zh),
    format: 'vertical',
    theme: 'cyber-clean',
    subtitles: false,
    logo: 'none',
    audio: { sfx: 0.13 },
  };
  const en = localizeDemo(source, 'en');
  assert.equal(en.title, demo.en.title);
  assert.equal(en.brand, 'Nox Motion');
  assert.deepEqual(en.scenes, demo.en.scenes);
  assert.deepEqual(localizeDemo(en, 'zh'), source);
  assert.equal(en.format, 'vertical');
  assert.equal(en.theme, 'cyber-clean');
  assert.equal(en.subtitles, false);
  assert.deepEqual(en.audio, source.audio);
  assert.equal(en.logo, 'none');
});

test('改过的标题、品牌、镜头或字幕在语言切换后逐字保留', () => {
  const modified = structuredClone(demo.en);
  modified.scenes[0].eyebrow = '我改过的眉题';
  const ownCaption = structuredClone(demo.zh);
  ownCaption.scenes[2].captions = ['New text'];
  for (const doc of [
    { ...demo.zh, title: '自定义视频' },
    { ...demo.en, brand: 'Independent' },
    { ...demo.zh, captions: [{ start: 0.2, end: 1.2, text: '独立字幕' }] },
    modified,
    ownCaption,
    ...templates.slice(2),
  ]) {
    assert.equal(localizeDemo(doc, 'en'), doc);
    assert.equal(localizeDemo(doc, 'zh'), doc);
  }
});

test('所有模板使用夜喵标识，两支解说的末句、关注按钮与旁白一致', () => {
  const narrated = templates.filter((t) => t.audio.voiceover);
  assert.equal(narrated.length, 2);
  for (const doc of templates) {
    assert.equal(doc.logo, 'nox');
    assert.ok(Object.values(brandNames).includes(doc.brand));
  }
  for (const doc of narrated) {
    const last = doc.scenes.at(-1);
    assert.ok(last?.type === 'outro' && last.cta === '关注夜喵');
    const plan = planFilm(doc);
    assert.ok(plan.cues.at(-1)?.text.startsWith('关注夜喵'));
    const path = safePath('public', doc.audio.voiceover!.src);
    assert.ok(path);
    const wav = readFileSync(path);
    assert.equal(wav.subarray(0, 4).toString(), 'RIFF');
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal((wav.length - 44) / wav.readUInt32LE(28), plan.frames / FPS);
  }
});

test('可撤销的增删、移动、复制不改变原稿，手动锁定总长时其他镜头配时稳定', () => {
  const start = valid(starter),
    original = structuredClone(start);
  const copy = editSequence(start, 'duplicate', 2);
  assert.equal(copy.index, 3);
  assert.notEqual(copy.doc.scenes[3], copy.doc.scenes[2]);
  assert.deepEqual(copy.doc.scenes[3].captions, copy.doc.scenes[2].captions);
  assert.ok(Math.abs(copy.doc.duration! - 30 - sceneDurations(start)[2]) < 1e-7);
  const removed = editSequence(copy.doc, 'remove', 3);
  assert.deepEqual(removed.doc, start);
  const added = editSequence(start, 'add', 1, makeScene('quote', 'zh'));
  assert.equal(added.index, 2);
  assert.equal(added.doc.scenes[2].type, 'quote');
  assert.equal(added.doc.duration!, 34.5);
  const moved = editSequence(added.doc, 'up', 2);
  assert.equal(moved.index, 1);
  assert.deepEqual(editSequence(moved.doc, 'down', 1).doc, added.doc);
  assert.equal(editSequence(start, 'up', 0).doc, start);
  assert.deepEqual(start, original);
  const only = valid({ title: '一镜', scenes: [makeScene('title', 'zh')] });
  assert.throws(() => editSequence(only, 'remove', 0), /last/);
});

test('分镜时长调整会缩放时间码及节点，不改变其他镜头的长度', () => {
  const doc = valid({
    title: '时间码',
    duration: 10,
    scenes: [
      {
        type: 'timeline',
        duration: 4,
        title: '节点',
        nodes: [
          { label: 'A', detail: '甲', at: 0.5 },
          { label: 'B', detail: '乙', at: 3 },
        ],
        captions: [{ start: 0.4, end: 3.6, text: '上行\n下行' }],
      },
      { type: 'title', lines: ['标题'] },
    ],
  });
  const longer = changeLength(doc, 0, 8);
  assert.equal(longer.duration, 14);
  assert.deepEqual(sceneDurations(longer), [8, 6]);
  const scene = longer.scenes[0];
  assert.ok(scene.type === 'timeline');
  assert.deepEqual(
    scene.nodes.map((n) => n.at),
    [1, 6],
  );
  assert.deepEqual(scene.captions, [{ start: 0.8, end: 7.2, text: '上行\n下行' }]);
  assert.equal(planFilm(changeLength(demo.en, 0, 7)).frames, 32 * FPS);
  for (const input of [1.49, 121, Infinity, NaN])
    assert.throws(() => changeLength(doc, 0, input), /duration/);
});

test('音频波形在循环时重复，非循环会补静音，时间码跨分钟正确', () => {
  const track = new Float32Array([1, 0, 0, -1]);
  assert.deepEqual(waveform(track, 4, 2, true, 8), [1, 0, 0, 1, 1, 0, 0, 1]);
  assert.deepEqual(waveform(track, 4, 2, false, 8), [1, 0, 0, 1, 0, 0, 0, 0]);
  assert.deepEqual(waveform(track, 4, 2, false, 8, 0.5), [0, 0, 1, 0, 0, 1, 0, 0]);
  assert.deepEqual(waveform(new Float32Array(4), 4, 1, false, 4), [0, 0, 0, 0]);
  assert.equal(timecode(0), '00:00.00');
  assert.equal(timecode(61.5 * FPS), '01:01.50');
  assert.equal(timecode(FPS * 30, false), '00:30');
});

test('静态文件路径只允许本地素材目录中的文件', () => {
  assert.equal(safePath('public', 'brand/nox.png'), realpathSync('public/brand/nox.png'));
  for (const p of [
    '../script.json',
    'audio/../grain.png',
    'C:\\x.wav',
    '/grain.png',
    'brand',
    'brand//nox.png',
    'a\0b',
  ])
    assert.equal(safePath('public', p), null);
});

test('工作台支持媒体分段，拒绝无效任务、跨站写入及过期版本，测试不改写剧本', async (t) => {
  const server = makeWorkbench();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const origin = `http://127.0.0.1:${address.port}`;
  const call = (path: string, options: RequestInit = {}) => fetch(origin + path, options);
  const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
    call(path, {
      method: 'POST',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        'X-Nox-Request': 'editor',
        ...headers,
      },
      body: JSON.stringify(body),
    });
  const info = await call('/api/project');
  assert.equal(info.status, 200);
  const { revision, audio, workspaceId } = (await info.json()) as Project;
  assert.match(workspaceId, /^[a-f0-9]{24}$/);
  assert.deepEqual(await (await call('/api/workspace')).json(), { workspaceId });
  assert.ok(audio.includes('audio/prism.mp3'));
  assert.ok(audio.includes('audio/nox-inference.wav'));
  assert.ok(!audio.includes('audio/pop.wav'));
  assert.equal(revision.length, 64);
  const img = await call('/brand/nox.png', { headers: { Range: 'bytes=0-7' } });
  assert.equal(img.status, 206);
  assert.equal(img.headers.get('content-type'), 'image/png');
  assert.equal(Buffer.from(await img.arrayBuffer()).toString('hex'), '89504e470d0a1a0a');
  assert.equal((await call('/grain.png', { headers: { Range: 'bytes=8-4' } })).status, 416);
  assert.equal((await call('/api/jobs/missing')).status, 404);
  assert.equal((await call('/script.json')).status, 404);
  assert.equal((await post('/api/save', {}, { Origin: 'https://other.invalid' })).status, 403);
  assert.equal((await post('/api/save', {}, { 'X-Nox-Request': '' })).status, 403);
  const stale = revision.replace(/^./, (char) => (char === 'f' ? '0' : 'f'));
  assert.equal((await post('/api/save', { doc: demo.zh, revision: stale })).status, 409);
  const req = { doc: demo.zh, format: 'both', draft: false };
  assert.equal((await post('/api/export', { ...req, frame: 1800 })).status, 400);
  assert.equal((await post('/api/export', { ...req, format: 'square' })).status, 400);
  assert.equal(
    (
      await post('/api/export', {
        ...req,
        doc: { ...demo.zh, audio: { music: { src: 'audio/missing-file-qa.mp3' } } },
      })
    ).status,
    400,
  );
  assert.deepEqual(await (await call('/api/revision')).json(), { revision });
});
