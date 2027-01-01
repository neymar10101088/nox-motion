import { spawn } from 'node:child_process';
import { randomUUID, createHash } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { resolve, relative, extname, isAbsolute, sep } from 'node:path';
import { z } from 'zod';
import { formats, readScript, scriptSchema, type Script } from '../src/engine/schema';
import { planFilm } from '../src/engine/timeline';
import type { Job, Project, RenderRequest } from '../workbench/api';
import { uiRoot } from './workbench-build';

const maxBytes = 1024 * 1024;
const publicRoot = resolve('public');
const projectPath = resolve('script.json');
// 只公开工作目录的指纹，用于区分同一端口上先后运行的多个本地工程。
export const workspaceId = createHash('sha256')
  .update(realpathSync('.'))
  .digest('hex')
  .slice(0, 24);
const jobs = new Map<string, Job>();
const jobSchema = z.strictObject({
  doc: scriptSchema,
  format: z.enum([...formats, 'both']),
  draft: z.boolean(),
  frame: z.number().int().nonnegative().optional(),
});
const audioPattern = /\.(wav|mp3|m4a|aac|ogg|flac|opus|webm)$/i;
const writeSchema = z.strictObject({ doc: scriptSchema, revision: z.string().length(64) });

function response(res: ServerResponse, status: number, value: unknown) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(value));
}

export function safePath(dir: string, name: string) {
  if (
    !name ||
    isAbsolute(name) ||
    /[\\:\0]/.test(name) ||
    name.split('/').some((k) => !k || k === '.' || k === '..')
  )
    return null;
  const path = resolve(dir, name);
  if (!existsSync(path) || !statSync(path).isFile()) return null;
  const real = realpathSync(path),
    inside = relative(realpathSync(dir), real);
  if (inside === '..' || inside.startsWith('..' + sep) || isAbsolute(inside)) return null;
  return real;
}

function source() {
  const raw = readFileSync(projectPath, 'utf8');
  return { raw, revision: createHash('sha256').update(raw).digest('hex') };
}
function project(): Project {
  const { raw, revision } = source();
  const audio = readdirSync(publicRoot, { recursive: true, encoding: 'utf8' })
    .map((n) => n.split(sep).join('/'))
    .filter(
      (n) =>
        audioPattern.test(n) && safePath(publicRoot, n) && !/^audio\/(whoosh|pop)\.wav$/.test(n),
    );
  try {
    const doc = readScript(JSON.parse(raw.replace(/^\uFEFF/, '')));
    planFilm(doc);
    return { doc, revision, audio, workspaceId };
  } catch {
    return { doc: null, revision, audio, workspaceId };
  }
}

// 所有写入都由本地页面明确触发。保存前比较版本并保留原稿，导出永远读独立快照。
function save(doc: Script, revision: string) {
  const old = source();
  if (old.revision !== revision) return null;
  const archive = resolve('.cache/nox-history');
  mkdirSync(archive, { recursive: true });
  writeFileSync(resolve(archive, Date.now() + '-' + revision.slice(0, 10) + '.json'), old.raw, {
    flag: 'wx',
  });
  const next = resolve('.cache', randomUUID() + '.json');
  writeFileSync(next, JSON.stringify({ ...doc, $schema: './script.schema.json' }, null, 2) + '\n', {
    flag: 'wx',
  });
  if (source().revision !== revision) return null;
  renameSync(next, projectPath);
  return { revision: source().revision };
}

function launch({ doc, format, draft, frame }: RenderRequest): Job {
  const id = randomUUID(),
    base = resolve('.cache', 'nox-exports', id);
  const output = 'out/nox/' + id.slice(0, 12),
    target = resolve(output);
  mkdirSync(base, { recursive: true });
  mkdirSync(target, { recursive: true });
  const snapshot = resolve(base, 'nox.json');
  writeFileSync(snapshot, JSON.stringify(doc));
  const job: Job = { id, status: 'running', progress: 0, files: [], output };
  jobs.set(id, job);
  const args = [
    '--import',
    'tsx',
    'tools/render.ts',
    '--script',
    snapshot,
    '--format',
    format,
    '--out',
    target,
  ];
  if (draft) args.push('--draft');
  if (frame !== undefined) args.push('--still', '--at', String(frame / 60));
  const child = spawn(process.execPath, args, {
    windowsHide: true,
    shell: false,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let done = 0,
    tail = '',
    log = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (s: string) => {
    log += s;
    const lines = (tail + s).split(/\r?\n/);
    tail = lines.pop() ?? '';
    for (const line of lines) {
      const p = /^\s*(\d+)%/.exec(line);
      if (p)
        job.progress = Math.min(
          99,
          Math.round((done * 100 + Number(p[1])) / (format === 'both' ? 2 : 1)),
        );
      if (/^✓ .*\.mp4$/.test(line)) done++;
    }
  });
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (s: string) => {
    log += s;
  });
  child.on('error', () => {
    job.status = 'failed';
    job.reason = 'render';
  });
  child.on('close', (code) => {
    writeFileSync(resolve(base, 'render.log'), log);
    const files = readdirSync(target).filter((n) => /^nox-[a-z0-9-]+\.(mp4|png|srt)$/.test(n));
    const expected = format === 'both' ? 2 : 1;
    if (code !== 0 || files.filter((n) => /\.(mp4|png)$/.test(n)).length !== expected) {
      job.status = 'failed';
      job.reason = 'render';
      console.error('Nox Motion · ' + resolve(base, 'render.log'));
      return;
    }
    job.files = files.map((name) => ({ name, url: '/download/' + id + '/' + name }));
    job.progress = 100;
    job.status = 'ready';
  });
  return job;
}

async function body(req: IncomingMessage) {
  let length = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    length += chunk.length;
    if (length > maxBytes) throw Error('size');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.flac': 'audio/flac',
  '.ogg': 'audio/ogg',
  '.aac': 'audio/aac',
  '.webm': 'audio/webm',
  '.opus': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.srt': 'application/x-subrip',
};
function serveFile(req: IncomingMessage, res: ServerResponse, path: string | null, name?: string) {
  if (!path) return response(res, 404, { error: 'missing' });
  const size = statSync(path).size;
  let start = 0,
    end = size - 1;
  res.setHeader('Content-Type', mime[extname(path).toLowerCase()] ?? 'application/octet-stream');
  res.setHeader('Accept-Ranges', 'bytes');
  if (name) res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  const { range } = req.headers;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      if (m[1]) start = Number(m[1]);
      else start = Math.max(0, size - Number(m[2]));
      if (m[1] && m[2]) end = Math.min(Number(m[2]), size - 1);
    }
    if (!m || start >= size || start > end) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + size });
      res.end();
      return;
    }
    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  }
  res.setHeader('Content-Length', Math.max(0, end - start + 1));
  if (req.method === 'HEAD' || !size) {
    res.end();
    return;
  }
  const stream = createReadStream(path, { start, end });
  res.on('close', () => stream.destroy());
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

export function makeWorkbench() {
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; object-src 'none'; frame-ancestors 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self' blob:; connect-src 'self' blob:; base-uri 'none'",
    );
    const host = req.headers.host;
    if (
      !host ||
      !['localhost', '127.0.0.1'].some((h) => host === h + ':' + req.socket.localPort) ||
      (req.headers.origin && req.headers.origin !== 'http://' + host)
    )
      return response(res, 403, { error: 'origin' });
    try {
      const route = decodeURIComponent(new URL(req.url ?? '/', 'http://' + host).pathname);
      if (req.method === 'POST') {
        if (
          req.headers['x-nox-request'] !== 'editor' ||
          !req.headers['content-type']?.startsWith('application/json')
        )
          return response(res, 403, { error: 'origin' });
        const value = await body(req);
        if (route !== '/api/save' && route !== '/api/export')
          return response(res, 404, { error: 'missing' });
        const parsed = route === '/api/save' ? writeSchema.parse(value) : jobSchema.parse(value);
        const { doc } = parsed,
          plan = planFilm(doc);
        for (const clip of [doc.audio.voiceover, doc.audio.music]) {
          if (clip && (!audioPattern.test(clip.src) || !safePath(publicRoot, clip.src)))
            return response(res, 400, { error: 'audio' });
        }
        if ('revision' in parsed) {
          const result = save(doc, parsed.revision);
          return response(res, result ? 200 : 409, result ?? { error: 'conflict' });
        }
        if (parsed.frame !== undefined && parsed.frame >= plan.frames)
          return response(res, 400, { error: 'frame' });
        if ([...jobs.values()].some((j) => j.status === 'running'))
          return response(res, 409, { error: 'busy' });
        return response(res, 202, launch(parsed));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD')
        return response(res, 405, { error: 'method' });
      if (route === '/api/project') return response(res, 200, project());
      if (route === '/api/workspace') return response(res, 200, { workspaceId });
      if (route === '/api/revision') return response(res, 200, { revision: source().revision });
      if (route.startsWith('/api/jobs/')) {
        const job = jobs.get(route.slice(10));
        return response(res, job ? 200 : 404, job ?? { error: 'missing' });
      }
      if (route.startsWith('/download/')) {
        const [, , id, name] = route.split('/');
        const job = jobs.get(id);
        return serveFile(
          req,
          res,
          job?.files.some((f) => f.name === name) ? safePath(resolve(job.output), name) : null,
          name,
        );
      }
      const name = route === '/' ? 'index.html' : route.slice(1);
      const base =
        name === 'grain.png' || name === 'brand/nox.png' || audioPattern.test(name)
          ? publicRoot
          : uiRoot;
      return serveFile(req, res, safePath(base, name));
    } catch (err) {
      if (res.headersSent) return res.end();
      return response(res, 400, {
        error: err instanceof Error && err.message === 'size' ? 'size' : 'invalid',
      });
    }
  });
}
