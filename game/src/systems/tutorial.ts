// Guided first shift: steps from data/tutorial.json. The plant (and its faults) waits until the steps are done.
import type { Game } from '../core/game';
import { tutorial } from '../core/data';
import { byId } from '../core/world';
import { bus } from '../core/events';
const $ = (id: string) => document.getElementById(id)!;
let i = -1, stepT = 0, startPos = { x: 0, z: 0 }, startYaw = 0, inspected = '';

export function startTutorial(g: Game) {
  if (!tutorial.enabled || !tutorial.steps.length) return false;
  g.tutorial = true; i = -1; bus.on('inspect', (e) => { inspected = e?.id ?? ''; });
  $('tutSkip').onclick = () => finish(g, true); next(g); return true;
}
function next(g: Game) {
  i++; if (i >= tutorial.steps.length) return finish(g, false);
  const s = tutorial.steps[i]; stepT = 0; inspected = ''; const p = g.player.object3d.position; startPos = { x: p.x, z: p.z }; startYaw = g.camYaw;
  $('tutN').textContent = `Guided shift · step ${i + 1} of ${tutorial.steps.length}`; $('tutTxt').textContent = s.text; $('tut').classList.add('on');
  if (s.voice) bus.emit('coach', { voice: s.voice }); // voice only; the text is shown in the guide box
}
function finish(g: Game, skipped: boolean) {
  g.tutorial = false; $('tut').classList.remove('on'); try { localStorage.removeItem('aurikx.tutorialNext'); } catch { /* */ }
  bus.emit('tutorial.done', { skipped }); bus.emit('coach', { text: tutorial.doneText });
}
export function tutorialSystem(g: Game, dt: number) {
  if (!g.tutorial || g.paused || i < 0) return; const s = tutorial.steps[i]; stepT += dt; const p = g.player.object3d.position;
  const target = s.target ? byId(s.target) : null, tp = target?.actionPoint ?? target?.position;
  const done = s.until === 'read' ? stepT >= s.seconds
    : s.until === 'move' ? Math.hypot(p.x - startPos.x, p.z - startPos.z) > 4
    : s.until === 'turn' ? Math.abs(g.camYaw - startYaw) > 0.6
    : s.until === 'near' ? !!tp && Math.hypot(p.x - tp.x, p.z - tp.z) < s.radius
    : s.until === 'inspect' ? inspected === s.target : false;
  if (done) next(g);
}
