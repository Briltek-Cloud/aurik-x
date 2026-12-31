// Pure shift simulation: no graphics, so it can be unit-tested.
import type { Scenario, Difficulty, FaultSpec } from '../core/config';

export type Tank = { id: string; stage: number; o2: number; ph: number; cn: number; x: number };
export type FaultState = { spec: FaultSpec; startedAt: number | null; fixedAt: number | null };
export type Shift = {
  t: number; running: boolean; over: boolean; air: number; lime: number;
  tanks: Tank[]; gold: number; cost: number; hcn: number;
  faults: FaultState[]; events: { time: string; kind: 'ok' | 'warn'; text: string }[];
};

export function tankSpecs(sc: Scenario) {
  return sc.entities.filter((e) => e.prefab === 'leachTank').map((e: any, i) => ({ id: e.id ?? `LT-${i}`, stage: e.stage ?? i, x0: e.x0 ?? 0.3, x: e.x, z: e.z })).sort((a, b) => a.stage - b.stage);
}

export function createShift(sc: Scenario, enabledFaults?: string[]): Shift {
  return {
    t: 0, running: false, over: false, air: 1, lime: 1,
    tanks: tankSpecs(sc).map((t) => ({ id: t.id, stage: t.stage, o2: 7.6, ph: sc.chemistry.phTarget, cn: sc.chemistry.cnNormal, x: t.x0 })),
    gold: 0, cost: 0, hcn: 0, faults: sc.faults.filter((f) => !enabledFaults || enabledFaults.includes(f.id)).map((spec) => ({ spec, startedAt: null, fixedAt: null })), events: [],
  };
}

export function plantClock(s: Shift, sc: Scenario, d: Difficulty) {
  const h = (sc.startHour + Math.min(s.t / d.shiftSeconds, 1) * sc.clockHours) % 24; const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Advance the chemistry. air and lime are 0..1 outputs from the machines. */
export function stepChemistry(s: Shift, sc: Scenario, d: Difficulty, dt: number) {
  const c = sc.chemistry; s.t += dt;
  for (const k of s.tanks) {
    const weak = k.stage === c.weakStage ? c.weakPenalty * (1 - s.air) : 0;
    const targetO2 = c.o2Base + c.o2Gain - c.o2Gain * (1 - s.air) * d.o2DropFactor - weak;
    k.o2 += (targetO2 - k.o2) * dt * c.o2Rate;
    k.ph += ((s.lime > 0.5 ? c.phTarget : c.phNoLime) - k.ph) * dt * (s.lime > 0.5 ? c.phRecoverRate : d.phDropRate);
    k.cn += ((k.ph < c.cnPhLimit ? c.cnLowPh : c.cnNormal) - k.cn) * dt * c.cnRate;
    const fO2 = Math.min(1, Math.max(0, k.o2) / c.o2Full), fCN = Math.min(1, k.cn / c.cnNormal);
    const fpH = k.ph < c.phSlow ? c.phSlowFactor : k.ph < c.phMid ? c.phMidFactor : 1;
    k.x = Math.min(c.xMax, k.x + (c.xMax - k.x) * c.rate * fO2 * fCN * fpH * dt);
    if (k.ph < c.hcnPh) s.hcn += dt;
  }
  const last = s.tanks[s.tanks.length - 1];
  s.gold += c.feedGPerS * (last?.x ?? 0) * dt;
  s.cost += dt * (c.cost.base + (s.air > 0.5 ? c.cost.air : 0) + (s.lime > 0.5 ? c.cost.lime : 0));
}

/** Faults that should start now (returns them so listeners can react). */
export function dueFaults(s: Shift, d: Difficulty) {
  return s.faults.filter((f) => f.startedAt == null && s.t >= f.spec.at * d.faultTimeScale);
}

export function finalRecovery(s: Shift) { return s.tanks[s.tanks.length - 1]?.x ?? 0; }

export function scoreShift(s: Shift, sc: Scenario, d: Difficulty) {
  const rec = finalRecovery(s); let score = rec * d.scoring.recovery;
  // score is out of what was possible this shift, so shifts with fewer challenges are scored fairly
  const possible = d.scoring.recovery * sc.chemistry.xMax + s.faults.reduce((a, f) => a + f.spec.score.max * d.scoring.responseScale, 0) + d.scoring.safety;
  const responses = s.faults.map((f) => {
    const resp = f.startedAt != null && f.fixedAt != null ? f.fixedAt - f.startedAt : null;
    const pts = resp != null ? Math.max(0, f.spec.score.max - resp * f.spec.score.perSecond) * d.scoring.responseScale : (f.startedAt == null ? f.spec.score.max * d.scoring.responseScale : 0);
    score += pts;
    return { id: f.spec.id, label: f.spec.reportLabel, started: f.startedAt != null, seconds: resp, plantMinutes: resp != null ? (resp / d.shiftSeconds) * sc.clockHours * 60 : null };
  });
  if (s.hcn === 0) score += d.scoring.safety;
  score = Math.max(0, Math.min(100, Math.round((score / (possible || 1)) * 100)));
  const stars = score >= sc.stars.three ? 3 : score >= sc.stars.two ? 2 : 1;
  return { score, stars, recovery: rec, gold: s.gold, cost: s.cost, safe: s.hcn === 0, responses };
}

/** Hour of the day (0..24) right now in the shift. */
export function hourOfDay(s: Shift, sc: Scenario, d: Difficulty) { return (sc.startHour + Math.min(s.t / d.shiftSeconds, 1) * sc.clockHours) % 24; }
