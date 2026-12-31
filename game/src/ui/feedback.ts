// In-game feedback. The signed-in website saves it to the aurikx_feedback table for the member.
// The game never talks to the database itself: it hands the comment to the parent page.
import type { Game } from '../core/game';
import { bus } from '../core/events';
import { getParentOrigin } from './gate';
const QKEY = 'aurikx.feedbackQueue';
const $ = (id: string) => document.getElementById(id)!;
let rating = 0;

function context(g: Game) {
  return { scenario: g.scenario.id, difficulty: g.difficulty.id, gameSeconds: Math.round(g.shift.t), plantTime: ($('clock').textContent || ''), shiftOver: g.shift.over,
    device: matchMedia('(pointer: coarse)').matches ? 'touch' : 'desktop', screen: `${innerWidth}x${innerHeight}`, quality: g.quality, fps: Math.round(g.fps), version: g.version,
    settings: { ...g.settings } };
}
function send(item: any): Promise<boolean> {
  const origin = getParentOrigin(); if (!origin) return Promise.resolve(false);
  return new Promise((res) => {
    const id = Math.random().toString(36).slice(2); const t = setTimeout(() => { removeEventListener('message', on); res(false); }, 8000);
    function on(e: MessageEvent) { if (e.origin === origin && e.data?.type === 'aurikx-feedback-saved' && e.data.id === id) { clearTimeout(t); removeEventListener('message', on); res(!!e.data.ok); } }
    addEventListener('message', on); window.parent.postMessage({ type: 'aurikx-feedback', id, feedback: item }, origin);
  });
}
const queue = () => { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch { return []; } };
const setQueue = (q: any[]) => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-20))); } catch { /* */ } };
export async function flushQueue() { const q = queue(); if (!q.length) return; const left = []; for (const it of q) if (!(await send(it))) left.push(it); setQueue(left); }

export function setupFeedback(g: Game) {
  if (!g.flags.feedback) { $('mFb').style.display = 'none'; $('rFb').style.display = 'none'; return; }
  const stars = $('fbStars'); stars.innerHTML = '';
  for (let i = 1; i <= 5; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '★'; b.setAttribute('aria-label', `${i} star${i > 1 ? 's' : ''}`); b.onclick = () => { rating = i; [...stars.children].forEach((c, j) => c.classList.toggle('sel', j < i)); }; stars.appendChild(b); }
  const open = () => { $('fbMsg').textContent = ''; $('feedback').classList.add('on'); };
  $('mFb').onclick = open; $('rFb').onclick = open; $('fbClose').onclick = () => $('feedback').classList.remove('on');
  $('fbSend').onclick = async () => {
    const comment = ($('fbText') as HTMLTextAreaElement).value.trim().slice(0, 1000), category = ($('fbCat') as HTMLSelectElement).value;
    if (!comment && !rating) { $('fbMsg').textContent = 'Add a rating or a comment first.'; return; }
    const item = { rating: rating || null, category, comment, context: context(g), createdAt: new Date().toISOString() };
    $('fbSend').setAttribute('disabled', ''); $('fbMsg').textContent = 'Sending…';
    const ok = await send(item); if (!ok) setQueue([...queue(), item]);
    $('fbSend').removeAttribute('disabled'); bus.emit('feedback.sent', { ok });
    $('fbMsg').textContent = ok ? 'Thank you! Your feedback was sent.' : getParentOrigin() ? 'Saved. It will be sent when the connection is back.' : 'Saved on this device (test mode, not signed in through the website).';
    if (ok || !getParentOrigin()) { ($('fbText') as HTMLTextAreaElement).value = ''; rating = 0; [...stars.children].forEach((c) => c.classList.remove('sel')); setTimeout(() => $('feedback').classList.remove('on'), 1600); }
  };
}

/** Automatic crash report: free, uses the same feedback path. At most one per session, no personal data. */
let crashSent = false;
export function setupCrashReports(g: Game) {
  const report = (what: string) => {
    if (crashSent) return; crashSent = true;
    const item = { rating: null, category: 'bug', comment: `[auto crash report] ${what}`.slice(0, 1000), context: { ...context(g), auto: true }, createdAt: new Date().toISOString() };
    send(item).then((ok) => { if (!ok) setQueue([...queue(), item]); });
  };
  addEventListener('error', (e) => report(`${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}`));
  addEventListener('unhandledrejection', (e) => report(`unhandled: ${String((e as PromiseRejectionEvent).reason).slice(0, 300)}`));
  g.stage.renderer.domElement.addEventListener('webglcontextlost', () => report('graphics memory lost (WebGL context lost)'));
}
