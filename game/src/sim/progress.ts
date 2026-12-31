// Player progress: results (tagged with game version), mastery, unlocks and achievements. Pure logic, unit-tested.
import type { Scenario, Progression, Achievement } from '../core/config';

export type Result = {
  scenario: string; difficulty: string; version: string; config: string; date: string;
  score: number; stars: number; recovery: number; gold: number; safe: boolean; tutorial: boolean;
  faults: { id: string; started: boolean; fixed: boolean; seconds: number | null }[];
};
export type Profile = { character: 'male' | 'female'; name: string };
export type Progress = { profile?: Profile; shifts: number; safeStreak: number; mastery: Record<string, number>; achievements: Record<string, string>; best: Record<string, number>; results: Result[] };
export const emptyProgress = (): Progress => ({ shifts: 0, safeStreak: 0, mastery: {}, achievements: {}, best: {}, results: [] });

export const isMastered = (p: Progress, fault: string, prog: Progression) => (p.mastery[fault] ?? 0) >= prog.masteryPasses;

/** Challenges available this shift: those whose required challenges are mastered. */
export function unlockedFaults(sc: Scenario, p: Progress, prog: Progression) {
  return sc.faults.filter((f) => prog.unlockAll || f.requires.every((r) => isMastered(p, r, prog))).map((f) => f.id);
}

export function recordResult(p: Progress, r: Result, sc: Scenario, prog: Progression, achs: Achievement[]) {
  const before = new Set(unlockedFaults(sc, p, prog)), wasMastered = new Set(Object.keys(p.mastery).filter((k) => isMastered(p, k, prog)));
  p.shifts++; p.safeStreak = r.safe ? p.safeStreak + 1 : 0;
  const key = `${r.scenario}/${r.difficulty}`; p.best[key] = Math.max(p.best[key] ?? 0, r.score);
  if (r.stars >= prog.masteryMinStars) for (const f of r.faults) if (f.fixed) p.mastery[f.id] = (p.mastery[f.id] ?? 0) + 1;
  p.results = [...p.results, r].slice(-100);
  const newlyMastered = Object.keys(p.mastery).filter((k) => isMastered(p, k, prog) && !wasMastered.has(k));
  const newlyUnlocked = unlockedFaults(sc, p, prog).filter((f) => !before.has(f)).map((id) => sc.faults.find((f) => f.id === id)!.reportLabel.replace(/ response$/i, ''));
  const earned: Achievement[] = [];
  for (const a of achs) {
    if (p.achievements[a.id]) continue;
    const fx = a.fault ? r.faults.find((f) => f.id === a.fault) : null;
    const ok = a.type === 'firstShift' ? p.shifts >= 1
      : a.type === 'stars' ? r.stars >= (a.stars ?? 3)
      : a.type === 'fixFast' ? !!fx?.fixed && fx.seconds != null && fx.seconds <= (a.seconds ?? 20)
      : a.type === 'safeStreak' ? p.safeStreak >= (a.count ?? 5)
      : a.type === 'shifts' ? p.shifts >= (a.count ?? 10)
      : a.type === 'recovery' ? r.recovery >= (a.min ?? 0.9)
      : a.type === 'mastered' ? !!a.fault && isMastered(p, a.fault, prog) : false;
    if (ok) { p.achievements[a.id] = r.date; earned.push(a); }
  }
  return { earned, newlyMastered, newlyUnlocked };
}

/** Shifts (scenarios) the player can choose: those whose required challenges are mastered. */
export function scenarioUnlocked(sc: Scenario, p: Progress, prog: Progression) { return prog.unlockAll || sc.requires.every((r) => isMastered(p, r, prog)); }
