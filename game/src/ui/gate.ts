// Sign-in gate. Aurik X only runs inside the signed-in page on aurikprime.com.
// The site sends {type:'aurikx-session', member} after the game says it is ready.
// Local development (localhost) is allowed for building and tests.
import type { Flags } from '../core/config';
export type Member = { id: string; name?: string; plan?: string } | null;
export type Session = { member: Member; progress?: unknown; config?: unknown };
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
export const embedded = window.parent !== window;
let parentOrigin: string | null = null;
export const getParentOrigin = () => parentOrigin;

function allowed(origin: string, list: string[]) {
  return list.some((p) => p.includes('*') ? new RegExp('^' + p.replace(/[.]/g, '\\.').replace('*', '[a-z0-9-]+') + '$').test(origin) : p === origin);
}
export function waitForSignIn(flags: Flags, timeoutMs = 6000): Promise<Session> {
  if (!flags.requireSignIn || (local && !embedded)) return Promise.resolve({ member: { id: 'local-dev', name: 'Developer' } });
  if (!embedded) return Promise.resolve({ member: null });
  return new Promise((resolve) => {
    const t = setTimeout(() => { removeEventListener('message', on); resolve({ member: null }); }, timeoutMs);
    function on(e: MessageEvent) {
      if (!allowed(e.origin, flags.allowedParents) && !(local && e.origin.startsWith('http://localhost'))) return;
      if (e.data?.type === 'aurikx-session' && e.data.member?.id) { parentOrigin = e.origin; clearTimeout(t); removeEventListener('message', on); resolve({ member: e.data.member, progress: e.data.progress, config: e.data.config }); }
    }
    addEventListener('message', on);
    window.parent.postMessage({ type: 'aurikx-ready' }, '*'); // contains no data, safe to broadcast
  });
}
export function showGate(flags: Flags) {
  const el = document.getElementById('gate')!; (el.querySelector('a') as HTMLAnchorElement).href = flags.signInUrl; el.classList.add('on');
}
