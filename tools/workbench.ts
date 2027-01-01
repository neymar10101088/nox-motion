import { spawn } from 'node:child_process';
import { buildWorkbench } from './workbench-build';
import { makeWorkbench, workspaceId } from './workbench-server';

function openBrowser(url: string) {
  const [command, ...args] =
    process.platform === 'win32'
      ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url]
      : [process.platform === 'darwin' ? 'open' : 'xdg-open', url];
  spawn(command, args, { windowsHide: true, stdio: 'ignore', detached: true })
    .on('error', () => console.log(url))
    .unref();
}

async function sameWorkspace(url: string) {
  try {
    const reply = await fetch(url + 'api/workspace', {
      signal: AbortSignal.timeout(1500),
      redirect: 'error',
    });
    return reply.ok && (await reply.json()).workspaceId === workspaceId;
  } catch {
    return false;
  }
}

async function start() {
  if (process.argv.includes('--build')) {
    await buildWorkbench();
    console.log('✓ 夜喵动效 · workbench-dist/');
    return;
  }
  const port = Number(process.env.NOX_PORT ?? 3211);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid NOX_PORT');
  const url = `http://127.0.0.1:${port}/`;
  const open = process.argv.includes('--open');
  if (await sameWorkspace(url)) {
    console.log(`夜喵动效 · Nox Motion 已在运行  ${url}`);
    if (open) openBrowser(url);
    return;
  }
  await buildWorkbench();
  const server = makeWorkbench();
  server.on('error', (err: NodeJS.ErrnoException) => {
    console.error(
      err.code === 'EADDRINUSE'
        ? `端口 ${port} 已占用。可设置 NOX_PORT 更换端口。 / Set NOX_PORT to choose a different port.`
        : err.message,
    );
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`\n  夜喵动效 · Nox Motion\n  ${url}\n  Ctrl+C 关闭本地工作台 / Stop server\n`);
    if (open) openBrowser(url);
  });
}
start().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
