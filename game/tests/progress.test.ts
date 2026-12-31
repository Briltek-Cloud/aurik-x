import { describe, it, expect } from 'vitest';
import { scenarios, progression, achievements } from '../src/core/data';
import { emptyProgress, recordResult, unlockedFaults, isMastered, type Result } from '../src/sim/progress';
const sc = scenarios['leach-day-shift'];
const res = (o: Partial<Result> = {}): Result => ({ scenario: sc.id, difficulty: 'operator', version: 't', config: 'repo', date: '2027-01-01', score: 80, stars: 2, recovery: 0.9, gold: 50, safe: true, tutorial: false, faults: [{ id: 'blower', started: true, fixed: true, seconds: 10 }], ...o });

describe('progression', () => {
  it('a new player only gets the first challenge', () => { expect(unlockedFaults(sc, emptyProgress(), progression)).toEqual(['blower']); });
  it('mastering the blower (2 passes with 2+ stars) unlocks the lime feeder', () => {
    const p = emptyProgress();
    let out = recordResult(p, res(), sc, progression, achievements.list); expect(out.newlyUnlocked).toEqual([]);
    out = recordResult(p, res(), sc, progression, achievements.list);
    expect(isMastered(p, 'blower', progression)).toBe(true); expect(out.newlyUnlocked).toEqual(['Lime']); expect(unlockedFaults(sc, p, progression)).toContain('lime');
  });
  it('a 1-star pass does not count towards mastery', () => { const p = emptyProgress(); recordResult(p, res({ stars: 1 }), sc, progression, []); recordResult(p, res({ stars: 1 }), sc, progression, []); expect(isMastered(p, 'blower', progression)).toBe(false); });
  it('unlockAll opens everything (admin switch)', () => { expect(unlockedFaults(sc, emptyProgress(), { ...progression, unlockAll: true })).toEqual(['blower', 'lime']); });
});
describe('achievements', () => {
  it('first shift, quick hands and gold digger are earned once', () => {
    const p = emptyProgress(); const ids = recordResult(p, res(), sc, progression, achievements.list).earned.map((a) => a.id);
    expect(ids).toEqual(expect.arrayContaining(['first-shift', 'fast-blower', 'recovery-90']));
    expect(recordResult(p, res(), sc, progression, achievements.list).earned.map((a) => a.id)).not.toContain('first-shift');
  });
  it('safety streak resets after an unsafe shift', () => { const p = emptyProgress(); for (let i = 0; i < 4; i++) recordResult(p, res(), sc, progression, []); recordResult(p, res({ safe: false }), sc, progression, []); expect(p.safeStreak).toBe(0); });
  it('keeps every result tagged with the game version', () => { const p = emptyProgress(); recordResult(p, res({ version: 'v0.3.0' }), sc, progression, []); expect(p.results[0].version).toBe('v0.3.0'); });
});
