import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { availableParallelism } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { enableTailwind } from '@remotion/tailwind-v4';
import {
  FPS,
  formats,
  readScript,
  sizeFor,
  themes,
  type Format,
  type Script,
} from '../src/engine/schema';
import { frameAt, planFilm, srt } from '../src/engine/timeline';
import { captionLines } from '../src/engine/typography';
import { browserExecutable } from './browser';

const help = `夜喵动效 / Nox Motion  ·  JSON → Remotion → MP4
npm run render -- [选项]
  --script path.json          单个剧本，默认 script.json
  --dir folder                批量读取目录第一层的 .json 剧本
  --format horizontal|vertical|both
  --theme nox-violet|apple-dark|editorial-warm|cyber-clean
  --out folder                默认 out
  --concurrency N             同时渲染的帧数
  --no-subtitles              不烧录字幕，仍导出 SRT
  --no-voice                  关闭旁白
  --draft                     半分辨率快速检查，仍为 60 fps
  --still --at 2.4            输出第 2.4 秒的 PNG
  --check                     仅检查剧本、时间轴与音频路径`;

function load(file: string, muteVoice: boolean) {
  try {
    const story = readScript(JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')));
    if (muteVoice) story.audio.voiceover = null;
    const plan = planFilm(story);
    const clips = [story.audio.music?.src, story.audio.voiceover?.src];
    if (story.audio.sfx > 0) clips.push('audio/whoosh.wav', 'audio/pop.wav');
    for (const clip of clips) {
      if (!clip) continue;
      const asset = resolve('public', clip);
      if (!existsSync(asset) || !statSync(asset).isFile() || statSync(asset).size === 0)
        throw new Error(`音频文件缺失或为空 → public/${clip}`);
    }
    console.log(
      `✓ ${file}  ·  ${plan.shots.length} 镜  ·  ${plan.cues.length} 条字幕  ·  ${(plan.frames / FPS).toFixed(2)} s  ·  ${plan.frames} 帧`,
    );
    return { file, story, plan };
  } catch (error) {
    throw new Error(`${file}\n${error instanceof Error ? error.message : error}`);
  }
}

function list(dir: string) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.json$/i.test(d.name) && !/\.schema\.json$/i.test(d.name))
    .map((d) => join(dir, d.name))
    .sort();
}

async function main() {
  const { values: args } = parseArgs({
    options: {
      script: { type: 'string' },
      dir: { type: 'string' },
      format: { type: 'string' },
      theme: { type: 'string' },
      out: { type: 'string', default: 'out' },
      concurrency: { type: 'string' },
      check: { type: 'boolean' },
      still: { type: 'boolean' },
      at: { type: 'string' },
      draft: { type: 'boolean' },
      'no-subtitles': { type: 'boolean' },
      'no-voice': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (args.help) {
    console.log(help);
    return;
  }
  if (args.script && args.dir) throw new Error('请在 --script 和 --dir 中选择一个');
  if (args.format && ![...formats, 'both'].includes(args.format))
    throw new Error('画幅仅支持 horizontal、vertical 或 both');
  const theme = themes.find((t) => t === args.theme);
  if (args.theme && !theme) throw new Error(`主题仅支持 ${themes.join(' / ')}`);
  const concurrency = Number(
    args.concurrency ?? Math.min(5, Math.max(1, Math.floor(availableParallelism() / 2))),
  );
  if (!Number.isInteger(concurrency) || concurrency < 1)
    throw new Error('--concurrency 需要正整数');
  if (args.at !== undefined && !args.still) throw new Error('--at 仅用于 --still 静帧');
  const files = args.dir
    ? list(args.dir)
    : args.script
      ? [args.script]
      : args.check
        ? ['script.json', 'starter.json', ...list('examples'), ...list('presets')]
        : ['script.json'];
  if (!files.length) throw new Error('目录中未找到 JSON 剧本');
  const jobs = files
    .map((file) => load(file, !!args['no-voice']))
    .flatMap(({ file, story, plan }) => {
      const requested: readonly Format[] =
        args.format === 'both' ? formats : [formats.find((f) => f === args.format) ?? story.format];
      const at = frameAt(Number(args.at ?? Math.min(2, (plan.frames / FPS) * 0.5)));
      if (args.still && (!Number.isInteger(at) || at < 0 || at >= plan.frames))
        throw new Error(`${file} 的截帧时间超出范围`);
      return requested.map((format) => {
        const options: Script = {
          ...story,
          format,
          theme: theme ?? story.theme,
          subtitles: story.subtitles && !args['no-subtitles'],
        };
        const base = basename(file, extname(file));
        const name = `${base}-${options.theme}-${format}${args['no-voice'] ? '-music' : ''}${args['no-subtitles'] ? '-clean' : ''}${args.draft ? '-draft' : ''}`;
        const target = resolve(args.out, name);
        return { options, plan, at, target };
      });
    });
  if (args.check) return;
  console.log('正在打包本地字体、动效和音频…');
  // 同一批只打包一次。不同批次与 npm run build 各用独立目录，防止修改下一稿时干扰正在渲染的影片。
  const cache = resolve('.cache');
  mkdirSync(cache, { recursive: true });
  const temp = mkdtempSync(join(cache, 'render-'));
  try {
    const serveUrl = await bundle({
      entryPoint: resolve('src/index.ts'),
      outDir: temp,
      bundlerOverride: enableTailwind,
    });
    const browser = await openBrowser('chrome', { browserExecutable });
    try {
      for (const { options, at, plan, target } of jobs) {
        const inputProps = {
          story: options,
          format: options.format,
          theme: options.theme,
          subtitles: options.subtitles,
          voiceover: !args['no-voice'],
          sfx: true,
          music: true,
        };
        const common = {
          serveUrl,
          browserExecutable,
          puppeteerInstance: browser,
          inputProps,
          timeoutInMilliseconds: 90000,
        };
        const composition = await selectComposition({ ...common, id: 'Film' });
        const expected = sizeFor(options.format);
        if (
          composition.durationInFrames !== plan.frames ||
          composition.width !== expected.width ||
          composition.height !== expected.height ||
          composition.fps !== FPS
        )
          throw new Error('合成时长或画幅与剧本不一致');
        const scale = args.draft ? 0.5 : 1;
        mkdirSync(dirname(target), { recursive: true });
        if (args.still) {
          const output = `${target}-f${at}.png`;
          await renderStill({
            ...common,
            composition,
            frame: at,
            output,
            scale,
            imageFormat: 'png',
            overwrite: true,
          });
          console.log(`✓ ${output}`);
          continue;
        }
        let last = -1;
        console.log(
          `▶ ${options.title}  ·  ${expected.width * scale}×${expected.height * scale}  ${FPS} fps`,
        );
        await renderMedia({
          ...common,
          composition,
          outputLocation: target + '.mp4',
          overwrite: true,
          codec: 'h264',
          crf: args.draft ? 22 : 16,
          imageFormat: 'jpeg',
          jpegQuality: args.draft ? 89 : 96,
          x264Preset: args.draft ? 'veryfast' : 'medium',
          pixelFormat: 'yuv420p',
          colorSpace: 'bt709',
          audioCodec: 'aac',
          audioBitrate: '192k',
          sampleRate: 48000,
          concurrency,
          scale,
          metadata: { title: options.title },
          onProgress: ({ progress, renderedFrames }) => {
            const step = Math.floor(progress * 20);
            if (step > last) {
              console.log(`  ${step * 5}%   ${renderedFrames} / ${plan.frames}`);
              last = step;
            }
          },
        });
        if (plan.cues.length) {
          const pages = plan.cues.map((c) => ({ ...c, text: captionLines(c.text).join('\n') }));
          writeFileSync(target + '.srt', srt(pages), 'utf8');
        }
        console.log(`✓ ${target}.mp4`);
      }
    } finally {
      await browser.close({ silent: true });
    }
  } finally {
    if (dirname(temp) === cache && basename(temp).startsWith('render-')) {
      rmSync(temp, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 });
    }
  }
}
main().catch((err) => {
  console.error(`\n导出失败  ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
