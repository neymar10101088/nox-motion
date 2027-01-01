import { z } from 'zod';

export const FPS = 60;
export const formats = ['horizontal', 'vertical'] as const;
export const themes = ['nox-violet', 'apple-dark', 'editorial-warm', 'cyber-clean'] as const;
export type Format = (typeof formats)[number];
export type ThemeName = (typeof themes)[number];
export const sizeFor = (format: Format) =>
  format === 'vertical' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };

const line = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[^\n\r]+$/, '请将多行文案拆成数组');
const headline = line(32).refine(
  (s) => s.split('**').length % 2 === 1 && s.replace(/[*| ]/g, '').length > 0,
  '请用成对的 ** 标记重点，并填入可见文字',
);
const lines = z.array(headline).min(1).max(3);
const captionText = z
  .string()
  .trim()
  .min(1)
  .max(96)
  .refine(
    (s) => s.split('\n').length <= 2 && s.split('\n').every((l) => l.trim()),
    '每条字幕最多两行，每行均需有文字',
  );
const timedCaption = z.strictObject({
  start: z.number().nonnegative(),
  end: z.number().positive(),
  text: captionText,
});
const captions = z.union([z.array(captionText), z.array(timedCaption)]);
const common = {
  duration: z.number().min(1.5).max(120).optional(),
  eyebrow: line(36).optional(),
  captions: captions.optional(),
  sfx: z.enum(['whoosh', 'pop', 'none']).optional(),
};
const amount = z.number().min(-1e12).max(1e12);
const side = z.strictObject({
  title: line(18),
  items: z.array(line(28)).min(1).max(3),
});
export const sceneSchema = z.discriminatedUnion('type', [
  z.strictObject({
    ...common,
    type: z.literal('title'),
    lines,
    art: z.enum(['nox', 'chip', 'coin', 'orbit']).default('nox'),
    deck: line(42).optional(),
  }),
  z.strictObject({
    ...common,
    type: z.literal('stat'),
    title: headline,
    value: amount,
    from: amount.default(0),
    decimals: z.number().int().min(0).max(4).optional(),
    prefix: line(6).optional(),
    suffix: line(8).optional(),
    metric: line(30),
    note: line(72).optional(),
    bars: z
      .array(
        z.strictObject({
          label: line(18),
          value: z.number().min(0).max(1e12),
          display: line(20).optional(),
          highlight: z.boolean().optional(),
        }),
      )
      .min(2)
      .max(5),
  }),
  z.strictObject({
    ...common,
    type: z.literal('compare'),
    title: headline,
    left: side,
    right: side,
  }),
  z.strictObject({
    ...common,
    type: z.literal('timeline'),
    title: headline,
    nodes: z
      .array(
        z.strictObject({
          label: line(18),
          detail: line(26),
          at: z.number().nonnegative().optional(),
          icon: z.enum(['test', 'target', 'price', 'brief', 'image', 'send']).optional(),
        }),
      )
      .min(2)
      .max(5),
  }),
  z.strictObject({
    ...common,
    type: z.literal('quote'),
    lines,
    attribution: line(52).optional(),
  }),
  z.strictObject({
    ...common,
    type: z.literal('outro'),
    lines,
    cta: line(26),
  }),
]);

const src = z
  .string()
  .trim()
  .min(1)
  .refine(
    (p) =>
      !p.startsWith('/') &&
      !/[:\\?#\0]/.test(p) &&
      p.split('/').every((part) => part && part !== '..' && part !== '.'),
    '请填写 public 目录中的相对路径，例如 audio/music.mp3',
  );
const gain = z.number().min(0).max(1);
const audioSchema = z.strictObject({
  music: z
    .strictObject({
      src,
      volume: gain.default(0.22),
      fadeIn: z.number().min(0).default(0.8),
      fadeOut: z.number().min(0).default(1.6),
      loop: z.boolean().default(true),
    })
    .nullish(),
  voiceover: z
    .strictObject({
      src,
      volume: gain.default(1),
      start: z.number().min(0).default(0),
    })
    .nullish(),
  sfx: gain.default(0.33),
});
export const scriptSchema = z.strictObject({
  $schema: z.string().optional(),
  title: line(80),
  duration: z.number().min(1.5).max(12000).optional(),
  theme: z.enum(themes).default('nox-violet'),
  format: z.enum(formats).default('horizontal'),
  brand: line(16).default('夜喵动效'),
  logo: z.enum(['nox', 'iris', 'none']).default('nox'),
  series: line(32).optional(),
  episode: line(12).optional(),
  subtitles: z.boolean().default(true),
  captions: z.array(timedCaption).optional(),
  audio: audioSchema.prefault({}),
  scenes: z.array(sceneSchema).min(1).max(100),
});

export type Script = z.infer<typeof scriptSchema>;
export type Scene = Script['scenes'][number];
export type SceneOf<T extends Scene['type']> = Extract<Scene, { type: T }>;
export type TimedCaption = z.infer<typeof timedCaption>;

export function readScript(data: unknown): Script {
  const parsed = scriptSchema.safeParse(data);
  if (parsed.success) return parsed.data;
  const issues = parsed.error.issues.map((i) => `  ${i.path.join('.') || 'script'} → ${i.message}`);
  throw new Error(`剧本格式有误（数组序号从 0 开始）\n${issues.join('\n')}`);
}
