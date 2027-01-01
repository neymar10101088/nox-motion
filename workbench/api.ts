import type { Format, Script } from '../src/engine/schema';

export type Project = {
  doc: Script | null;
  revision: string;
  audio: string[];
  workspaceId: string;
};
export type RenderRequest = {
  doc: Script;
  format: Format | 'both';
  draft: boolean;
  frame?: number;
};
export type Job = {
  id: string;
  status: 'running' | 'ready' | 'failed';
  progress: number;
  files: { name: string; url: string }[];
  output: string;
  reason?: string;
};
export async function api<T>(path: string, data?: unknown): Promise<T> {
  const res = await fetch('/api/' + path, {
    cache: 'no-store',
    ...(data !== undefined
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Nox-Request': 'editor' },
          body: JSON.stringify(data),
        }
      : {}),
  });
  const answer = await res.json();
  if (!res.ok) throw new Error(answer.error ?? 'unavailable');
  return answer as T;
}
