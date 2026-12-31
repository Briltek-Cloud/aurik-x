// Saves results and progress on the phone and on the website (synced when online).
import type { Game } from '../core/game';
import { progression, achievements, configInfo } from '../core/data';
import { emptyProgress, recordResult, type Progress, type Result } from '../sim/progress';
import { sendToParent, makeQueue } from '../ui/bridge';
const KEY = 'aurikx.progress';
const Q = makeQueue('aurikx.resultQueue', 50);
export function loadProgress(remote?: unknown): Progress {
  let local: Progress = emptyProgress(); try { local = { ...emptyProgress(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* */ }
  const r = remote && typeof remote === 'object' ? { ...emptyProgress(), ...(remote as Progress) } : null;
  return r && r.shifts >= local.shifts ? r : local; // the most advanced copy wins
}
export const saveLocal = (p: Progress) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* */ } };
const send = (result: Result, progress: Progress) => sendToParent('aurikx-result', { result, progress }, 'aurikx-result-saved');
export async function flushResults(p: Progress) { const q = Q.get(); if (!q.length) return; const left = []; for (const r of q) if (!(await send(r, p))) left.push(r); Q.set(left); }

export function finishShift(g: Game, report: { score: number; stars: number; recovery: number; gold: number; safe: boolean }) {
  const r: Result = {
    scenario: g.scenario.id, difficulty: g.difficulty.id, version: g.version, config: configInfo.version, date: new Date().toISOString(),
    score: report.score, stars: report.stars, recovery: +report.recovery.toFixed(3), gold: +report.gold.toFixed(1), safe: report.safe, tutorial: g.hadTutorial,
    faults: g.shift.faults.map((f) => ({ id: f.spec.id, started: f.startedAt != null, fixed: f.fixedAt != null, seconds: f.startedAt != null && f.fixedAt != null ? +(f.fixedAt - f.startedAt).toFixed(1) : null })),
  };
  if (g.shot != null) return { earned: [], newlyMastered: [], newlyUnlocked: [] }; // test mode: nothing is saved
  const out = recordResult(g.progress, r, g.scenario, progression, achievements.list);
  saveLocal(g.progress); send(r, g.progress).then((ok) => { if (!ok) Q.push(r); });
  return out;
}
