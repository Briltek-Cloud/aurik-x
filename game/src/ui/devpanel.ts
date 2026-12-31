// Developer panel (open with ?dev=1): tune any value live while playing. Not shown to players.
import type { Game } from '../core/game';
import { byId } from '../core/world';
import { startFault } from '../systems/plant';
export async function setupDevPanel(g: Game) {
  const { default: GUI } = await import('lil-gui');
  const gui = new GUI({ title: 'Aurik X · dev' });
  const t = g.theme, ap = () => g.stage.applyTheme(t);
  const look = gui.addFolder('Look (theme.json)');
  look.addColor(t.sky, 'top').name('sky top').onChange(ap); look.addColor(t.sky, 'horizon').name('horizon').onChange(ap); look.addColor(t.fog, 'color').name('fog').onChange(ap);
  look.add(t.fog, 'far', 100, 800).name('fog distance').onChange(ap); look.add(t.sun, 'intensity', 0, 8).name('sun').onChange(ap); look.add(t.hemi, 'intensity', 0, 2).name('sky light').onChange(ap);
  look.add(t, 'environmentIntensity', 0, 2).name('reflections').onChange(ap); look.add(t.post, 'bloom', 0, 2).onChange(ap); look.add(t.post, 'vignette', 0, 1).onChange(ap);
  const chem = gui.addFolder('Chemistry (scenario)'); const c = g.scenario.chemistry;
  chem.add(c, 'rate', 0, .05).name('dissolution rate'); chem.add(c, 'xMax', .5, 1).name('max recovery'); chem.add(c, 'o2Gain', 0, 10); chem.add(c, 'phTarget', 9, 12); chem.add(c, 'hcnPh', 8, 11).name('HCN pH limit'); chem.add(c, 'feedGPerS', 0, 3).name('gold feed g/s');
  const d = gui.addFolder('Difficulty'); d.add(g.difficulty, 'walkSpeed', 2, 15); d.add(g.difficulty, 'o2DropFactor', 0, 3); d.add(g.difficulty, 'phDropRate', 0, .3);
  const f = gui.addFolder('Faults'); g.shift.faults.forEach((x) => f.add({ go: () => { if (x.startedAt == null) startFault(g, x); } }, 'go').name(`trigger ${x.spec.id}`));
  f.add({ end: () => { g.shift.t = g.difficulty.shiftSeconds; } }, 'end').name('end shift now');
  gui.add({ tp: () => { const e = byId(g.scenario.faults[0]?.entity ?? ''); if (e?.actionPoint) g.player.object3d.position.set(e.actionPoint.x, 0, e.actionPoint.z + 3); } }, 'tp').name('teleport to first fault');
  gui.add({ copy: () => navigator.clipboard?.writeText(JSON.stringify({ theme: t, chemistry: c, difficulty: g.difficulty }, null, 2)) }, 'copy').name('copy values as JSON');
  gui.close();
}
