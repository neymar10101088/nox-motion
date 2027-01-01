import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { build } from 'esbuild';

// Studio 与网页播放器共用 Film 和同一份 Tailwind CSS。字体资源只从本地读取。
export const uiRoot = resolve('workbench-dist');
export async function buildWorkbench() {
  await mkdir(uiRoot, { recursive: true });
  await build({
    entryPoints: { app: resolve('workbench/index.tsx') },
    bundle: true,
    platform: 'browser',
    format: 'esm',
    target: 'es2022',
    jsx: 'automatic',
    outdir: uiRoot,
    assetNames: 'assets/[name]-[hash]',
    legalComments: 'eof',
    minify: true,
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
    plugins: [
      {
        name: 'film-tailwind',
        setup(ctx) {
          ctx.onLoad({ filter: /[\\/]src[\\/]index\.css$/ }, async ({ path }) => {
            const base = dirname(path);
            const tw = await compile(await readFile(path, 'utf8'), {
              base,
              onDependency: () => {},
            });
            const scan = new Scanner({ sources: [{ base, pattern: '**/*.tsx', negated: false }] });
            return { contents: tw.build(scan.scan()), loader: 'css', resolveDir: base };
          });
        },
      },
    ],
  });
  await writeFile(resolve(uiRoot, 'index.html'), await readFile('workbench/index.html', 'utf8'));
}
