// Messages to the signed-in website page that hosts the game. Nothing is sent when not embedded.
import { getParentOrigin } from './gate';
export function sendToParent(type: string, body: Record<string, unknown>, ackType: string, timeoutMs = 8000): Promise<boolean> {
  const origin = getParentOrigin(); if (!origin) return Promise.resolve(false);
  return new Promise((res) => {
    const id = Math.random().toString(36).slice(2); const t = setTimeout(() => { removeEventListener('message', on); res(false); }, timeoutMs);
    function on(e: MessageEvent) { if (e.origin === origin && e.data?.type === ackType && e.data.id === id) { clearTimeout(t); removeEventListener('message', on); res(!!e.data.ok); } }
    addEventListener('message', on); window.parent.postMessage({ type, id, ...body }, origin);
  });
}
/** A small queue on the phone for things that could not be sent yet (offline). */
export function makeQueue(key: string, max = 20) {
  const get = (): any[] => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } };
  const set = (q: any[]) => { try { localStorage.setItem(key, JSON.stringify(q.slice(-max))); } catch { /* storage unavailable */ } };
  return { get, set, push: (x: any) => set([...get(), x]) };
}
