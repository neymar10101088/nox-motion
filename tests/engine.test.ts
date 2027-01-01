import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { z } from 'zod';
import tech from '../examples/inference.json';
import business from '../examples/side-job.json';
import starter from '../starter.json';
import { FPS, readScript, scriptSchema, sizeFor, themes } from '../src/engine/schema';
import {
  frameAt,
  musicGain,
  nodeBeats,
  planFilm,
  sceneDurations,
  srt,
} from '../src/engine/timeline';
import { captionLines, plain, splitWords } from '../src/engine/typography';
import { ease } from '../src/engine/motion';

const title = { type: 'title', lines: ['新标题', '**闪亮登场**'] };
const base = { title: '新的一期', scenes: [title] };
const plan = (doc: unknown) => planFilm(readScript(doc));

test('画幅均保持全高清和 60 帧', () => {
  assert.equal(FPS, 60);
  assert.deepEqual(sizeFor('vertical'), { width: 1080, height: 1920 });
  assert.deepEqual(sizeFor('horizontal'), { width: 1920, height: 1080 });
});

test('默认配置支持不带配乐和人声的最简剧本，只有内置转场音开启', () => {
  const story = readScript(base);
  assert.equal(story.theme, 'nox-violet');
  assert.equal(story.logo, 'nox');
  assert.equal(story.brand, '夜喵动效');
  assert.equal(story.format, 'horizontal');
  assert.equal(story.audio.sfx, 0.33);
  assert.equal(story.audio.music, undefined);
  assert.equal(story.audio.voiceover, undefined);
  assert.equal(planFilm(story).frames, 270);
});

for (const doc of [tech, business])
  test(`示例完整性 · ${doc.title}`, () => {
    for (const theme of themes) {
      const result = plan({ ...doc, theme });
      assert.equal(result.frames, 38 * FPS);
      assert.deepEqual(
        result.shots.map((s) => s.scene.type),
        ['title', 'stat', 'compare', 'timeline', 'quote', 'outro'],
      );
      for (const [i, s] of result.shots.entries()) {
        assert.equal(s.from + s.frames, result.shots[i + 1]?.from ?? result.frames);
        assert.ok(result.cues.some((c) => c.from >= s.from && c.from < s.from + s.frames));
      }
      for (const [i, c] of result.cues.entries()) {
        assert.ok(c.frames > 0);
        assert.ok(c.from + c.frames <= (result.cues[i + 1]?.from ?? result.frames));
        assert.equal(captionLines(c.text).length, 2);
      }
    }
  });

test('无旁白模板会把自动字幕和 6 个分镜一起缩放到目标长度', () => {
  for (const duration of [30, 45, 60]) {
    const doc = readScript({ ...starter, duration });
    const { frames, shots, cues } = planFilm(doc);
    assert.equal(frames, duration * FPS);
    assert.equal(doc.audio.voiceover, null);
    assert.equal(shots.length, 6);
    assert.equal(cues.length, 9);
    for (const shot of shots) {
      const pages = cues.filter((c) => c.from >= shot.from && c.from < shot.from + shot.frames);
      assert.equal(pages.length, shot.scene.captions?.length);
      assert.equal(pages[0].from, shot.from + 4);
      const last = pages.at(-1)!;
      assert.equal(last.from + last.frames, shot.from + shot.frames - 6);
    }
  }
});

test('30、45、60 秒的自动编排保留指定镜头，最后一帧不漂移', () => {
  for (const duration of [30, 45, 60]) {
    const doc = readScript({
      ...base,
      duration,
      scenes: [
        { ...title, duration: 5 },
        title,
        { type: 'quote', lines: ['金句'] },
        title,
        { type: 'outro', lines: ['再见'], cta: '关注' },
      ],
    });
    const frames = planFilm(doc);
    assert.equal(frames.frames, duration * 60);
    assert.equal(frames.shots[0].frames, 300);
    assert.ok(sceneDurations(doc)[2] > sceneDurations(doc)[1]);
  }
  assert.throws(
    () => plan({ ...base, duration: 3, scenes: [title, title, title] }),
    /duration 不足/,
  );
  assert.throws(
    () => plan({ ...base, duration: 30, scenes: [{ ...title, duration: 5 }] }),
    /固定时长之和/,
  );
});

test('连续小数秒镜头和贴满整镜的字幕公用同一个取整边界', () => {
  const duration = 1.512;
  const scene = { ...title, duration, captions: [{ start: 0, end: duration, text: '测试' }] };
  const result = plan({ ...base, scenes: Array(31).fill(scene) });
  assert.equal(result.frames, frameAt(duration * 31));
  for (const [i, s] of result.shots.entries()) {
    assert.equal(result.cues[i].from, s.from);
    assert.equal(result.cues[i].frames, s.frames);
  }
});

test('自动配时给长句更多时间，允许字幕间留白', () => {
  const result = plan({
    ...base,
    scenes: [{ ...title, captions: ['短句', '长句应该留出更多阅读时间'] }, title],
  });
  assert.equal(result.cues.length, 2);
  assert.ok(result.cues[0].frames < result.cues[1].frames);
  assert.equal(result.cues[0].frames + result.cues[0].from, result.cues[1].from);
  assert.ok(result.cues[1].endMs < 4500);
});

test('全片字幕的优先级高于镜头字幕，SRT 保留毫秒与双行', () => {
  const result = plan({
    ...base,
    scenes: [{ ...title, captions: ['本镜'] }, title],
    captions: [{ start: 4.25, end: 4.75, text: '上行\n下行' }],
  });
  assert.equal(result.cues.length, 1);
  assert.equal(result.cues[0].from, 255);
  assert.equal(srt(result.cues), '1\n00:00:04,250 --> 00:00:04,750\n上行\n下行\n');
});

test('拒绝错别字段、非法数组、错误的高亮符号、负柱值及越权路径', () => {
  assert.throws(() => readScript({ ...base, them: 'dark' }), /them/);
  assert.throws(() => readScript({ ...base, scenes: [] }), /scenes/);
  assert.throws(
    () => readScript({ ...base, scenes: [{ ...title, lines: ['**没闭合'] }] }),
    /lines/,
  );
  assert.throws(
    () =>
      readScript({
        ...base,
        scenes: [
          {
            ...tech.scenes[1],
            bars: [
              { label: '负数', value: -1 },
              { label: '零', value: 0 },
            ],
          },
        ],
      }),
    /bars/,
  );
  for (const src of [
    '../clip.wav',
    'C:\\clip.wav',
    'https://bad.invalid',
    '/root.wav',
    'audio/../song.mp3',
  ])
    assert.throws(() => readScript({ ...base, audio: { voiceover: { src } } }), /public/);
});

test('拒绝倒序、重叠、越界、超两行与不足一帧的字幕', () => {
  const a = { start: 1, end: 2, text: '第一句' };
  for (const captions of [
    [a, a],
    [{ ...a, end: 1 }],
    [{ ...a, end: 5 }],
    [{ ...a, end: 1.001 }],
    ['三\n行\n字'],
  ]) {
    assert.throws(() => plan({ ...base, scenes: [{ ...title, captions }] }), /captions/);
  }
});

test('时间轴节点可用秒指定，也可自动安排，越界和倒序可定位', () => {
  assert.deepEqual(nodeBeats([{ at: 0 }, { at: 2.5 }, { at: 4 }], 300), [0, 150, 240]);
  assert.deepEqual(nodeBeats([{}, {}, {}], 300), [27, 117, 207]);
  const invalid = (at: number) =>
    plan({
      ...base,
      scenes: [
        {
          type: 'timeline',
          duration: 4,
          title: '测试',
          nodes: [
            { at: 1, label: '甲', detail: '第一个' },
            { at, label: '乙', detail: '第二个' },
          ],
        },
      ],
    });
  assert.throws(() => invalid(0.2), /nodes.1.at/);
  assert.throws(() => invalid(4), /nodes.1.at/);
});

test('旁白不能在片尾以外开始，背景音乐按整片而非每次循环淡入淡出', () => {
  assert.throws(
    () => plan({ ...base, audio: { voiceover: { src: 'audio/v.wav', start: 5 } } }),
    /voiceover.start/,
  );
  const gains = Array.from({ length: 600 }, (_, f) => musicGain(f, 600, 1, 2));
  assert.equal(gains[0], 0);
  assert.equal(gains[599], 0);
  assert.ok(gains[30] > 0.49 && gains[30] < 0.51);
  assert.equal(gains[120], 1);
  assert.equal(gains[240], 1);
  assert.equal(musicGain(0, 60, 0, 0), 1);
  assert.ok(gains.every((v) => v >= 0 && v <= 1));
});

test('中文分词和人工分拍保留原文，自动断行不拆单词，不把逗号放在行首', () => {
  assert.deepEqual(
    splitWords('人工|**智能**|时代').map((t) => t.text),
    ['人工', '智能', '时代'],
  );
  const phrase = '快看 **AI 模型** 的变化';
  assert.equal(
    splitWords(phrase)
      .map((t) => t.text)
      .join(''),
    plain(phrase),
  );
  const text = '把数字放回同一个时间区间，才能看清推理价格的变化';
  const lines = captionLines(text);
  assert.equal(lines.length, 2);
  assert.equal(lines.join(''), text);
  assert.ok(!lines[1].startsWith('，'));
});

test('弹簧动画在任意跳帧顺序下都可重现，不产生线性中点', () => {
  const f = (t: number) => ease(t, 10, 60);
  assert.equal(f(10), 0);
  assert.equal(f(70), 1);
  assert.ok(f(40) > 0.65);
  assert.equal(f(31), f(31));
  assert.deepEqual([12, 30, 49, 60].map(f), [60, 49, 30, 12].map(f).reverse());
});

test('内置音效为 48 kHz 双声道 PCM，非静音且头尾过零', () => {
  for (const name of ['whoosh', 'pop']) {
    const buf = readFileSync(`public/audio/${name}.wav`);
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.readUInt32LE(24), 48000);
    assert.equal(buf.readUInt16LE(22), 2);
    assert.equal(buf.readUInt16LE(34), 16);
    assert.equal(buf.readInt16LE(44), 0);
    assert.equal(buf.readInt16LE(buf.length - 2), 0);
    assert.ok(buf.subarray(44).some((byte) => byte > 0));
  }
});

test('编辑器 JSON 补全与运行时剧本结构同步', () => {
  assert.deepEqual(
    JSON.parse(readFileSync('script.schema.json', 'utf8')),
    z.toJSONSchema(scriptSchema, { io: 'input', target: 'draft-7' }),
  );
});
