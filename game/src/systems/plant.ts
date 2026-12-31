// Faults, chemistry and interaction: the plant's behaviour, driven by the scenario file.
import type { Game } from '../core/game';
import { world, byId } from '../core/world';
import { bus } from '../core/events';
import { stepChemistry, dueFaults, plantClock, type FaultState } from '../sim/shift';

const machines = world.with('machine');
const tanks = world.with('liquid');

export function log(g: Game, kind: 'ok' | 'warn', text: string) { g.shift.events.push({ time: plantClock(g.shift, g.scenario, g.difficulty), kind, text }); }

export function startFault(g: Game, f: FaultState) {
  f.startedAt = g.shift.t; const e = byId(f.spec.entity);
  if (e?.machine) e.machine.output = f.spec.breakOutput; if (e?.tag) e.tag.alarm = f.spec.alarm;
  log(g, 'warn', f.spec.startLog); bus.emit('fault.started', f); bus.emit('coach', f.spec.startCoach);
}
export function fixFault(g: Game, f: FaultState) {
  if (f.startedAt == null || f.fixedAt != null) return;
  f.fixedAt = g.shift.t; const e = byId(f.spec.entity);
  if (e?.machine) e.machine.output = 1; if (e?.tag) e.tag.alarm = null;
  log(g, 'ok', f.spec.fixLog); bus.emit('fault.fixed', f); bus.emit('coach', f.spec.fixCoach);
}

export function plantSystem(g: Game, dt: number) {
  const s = g.shift; if (!s.running || s.over) return;
  for (const f of dueFaults(s, g.difficulty)) startFault(g, f);
  // machines feed the chemistry
  let air = 1, lime = 1, nAir = 0, sumAir = 0;
  for (const m of machines) { if (m.machine.role === 'air') { nAir++; sumAir += m.machine.output; } if (m.machine.role === 'lime') lime = Math.min(lime, m.machine.output); }
  if (nAir) air = sumAir / nAir; s.air = air; s.lime = lime;
  stepChemistry(s, g.scenario, g.difficulty, dt);
  for (const e of tanks) { const k = s.tanks.find((t) => t.id === e.id); if (k) Object.assign(e.liquid, { o2: k.o2, ph: k.ph, cn: k.cn, x: k.x }); }
  if (s.t >= g.difficulty.shiftSeconds) { s.over = true; s.running = false; bus.emit('shift.ended'); }
}

export function interactionSystem(g: Game) {
  const p = g.player.object3d.position; g.action = null; if (g.shift.over) return;
  for (const f of g.shift.faults) {
    if (f.startedAt == null || f.fixedAt != null) continue; const e = byId(f.spec.entity); const ap = e?.actionPoint ?? e?.position; if (!ap) continue;
    if (Math.hypot(p.x - ap.x, p.z - ap.z) < f.spec.actionRadius) { g.action = { label: f.spec.actionLabel, run: () => fixFault(g, f) }; return; }
  }
  const ins = g.scenario.inspect; if (ins) { const e = byId(ins.entity); if (e?.position && Math.hypot(p.x - e.position.x, p.z - e.position.z) < ins.radius) g.action = { label: ins.label, run: () => bus.emit('inspect', e) }; }
}

/** Where the player should go next (first unfixed fault). */
export function currentGoal(g: Game) {
  const f = g.shift.faults.find((f) => f.startedAt != null && f.fixedAt == null); if (!f) return null;
  const e = byId(f.spec.entity); return e?.actionPoint ?? e?.position ?? null;
}
