import { useEffect, useState, type ReactNode } from 'react';
import { useDelayRender } from 'remotion';
import type { Script } from '../engine/schema';
import '@fontsource-variable/inter-tight';
import '@fontsource-variable/noto-sans-sc';
import '@fontsource-variable/noto-serif-sc';

// 使用 Fontsource 的 unicode-range 分包，只加载当前剧本真正需要的字形。
// 首次度量前等待字体，防止首帧回退字体的宽度进入 measureText 的缓存。
export function Fonts({ script, children }: { script: Script; children: ReactNode }) {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [ready, setReady] = useState('');
  const key = JSON.stringify(script);
  useEffect(() => {
    const handle = delayRender('正在加载本地中英文字体');
    let disposed = false;
    const chars = [...new Set(key + '¥$.,%0123456789+−–×“” /')].join('');
    const families = ['Inter Tight Variable', 'Noto Sans SC Variable'];
    if (script.theme === 'editorial-warm') families.push('Noto Serif SC Variable');
    Promise.all(families.map((f) => document.fonts.load(`600 60px "${f}"`, chars)))
      .then(() => {
        if (!disposed) {
          setReady(key);
          continueRender(handle);
        }
      })
      .catch((err: Error) => {
        if (!disposed) cancelRender(err);
      });
    return () => {
      disposed = true;
      continueRender(handle);
    };
  }, [key, script.theme, delayRender, continueRender, cancelRender]);
  return ready === key ? <>{children}</> : null;
}
