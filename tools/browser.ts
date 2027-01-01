import { existsSync } from 'node:fs';
import { join } from 'node:path';

const roots = [
  process.env.ProgramFiles,
  process.env['ProgramFiles(x86)'],
  process.env.LOCALAPPDATA,
];
const windowsBrowsers = roots.flatMap((root) =>
  root
    ? [
        join(root, 'Google/Chrome/Application/chrome.exe'),
        join(root, 'Microsoft/Edge/Application/msedge.exe'),
      ]
    : [],
);
// 已安装 Chrome 的 Windows 机器可直接离线渲染，其余环境使用 Remotion 默认浏览器。
export const browserExecutable =
  process.env.REMOTION_BROWSER_EXECUTABLE ||
  (process.platform === 'win32' ? windowsBrowsers.find((file) => existsSync(file)) : undefined);
