import { describe, it, expect } from 'vitest';
import { generate, makeCode, parseCode, makeRandom, scoreShift, soilResult, drillResult, type Record_ } from '../src/explore/gen';

const codes = (d: 'starter' | 'operator' | 'expert', n = 40) => { const r = makeRandom(99 + d.length); return Array.from({ length: n }, () => makeCode('gold', d, r)); };
const rec = (o: Partial<Record_> = {}): Record_ => ({ spent: 0, licence: true, meetingBeforeField: true, meeting: true, baseline: true, reportBack: true, holes: [], plugged: true, rehab: true, waste: true, sacredDisturbed: false, surveys: ['geomap', 'drone_mag'], ...o });

describe('exploration engine', () => {
  it('parses shift codes and rejects bad ones', () => {
    const c = makeCode('gold', 'operator', makeRandom(1)); expect(parseCode(c)?.diff).toBe('operator');
    expect(parseCode('AUR-EXP-AU-X-AAAAAA')).toBeNull(); expect(parseCode('hello')).toBeNull();
  });
  it('same code gives the same world', () => {
    const c = codes('expert', 1)[0]; const a = generate(c), b = generate(c);
    expect(Array.from(a.grade)).toEqual(Array.from(b.grade)); expect(a.problems.map((p) => p.id)).toEqual(b.problems.map((p) => p.id));
  });
  it('different codes give different ground', () => {
    const [a, b] = codes('operator', 2).map(generate); expect(Array.from(a.grade)).not.toEqual(Array.from(b.grade));
  });
  it('problem count follows difficulty and never repeats', () => {
    for (const d of ['starter', 'operator', 'expert'] as const) for (const c of codes(d, 15)) {
      const w = generate(c); expect(w.problems.length).toBe(w.D.problems); expect(new Set(w.problems.map((p) => p.id)).size).toBe(w.problems.length);
    }
  });
  it('every shift is fair: budget and days allow a sensible plan', () => {
    for (const d of ['starter', 'operator', 'expert'] as const) for (const c of codes(d)) {
      const w = generate(c); expect(w.budget).toBeGreaterThanOrEqual(w.fair.minCost * 1.2 - 1); expect(w.days).toBeGreaterThanOrEqual(w.fair.minDays + 3);
    }
  });
  it('starter shifts always hold a deposit; harder ones sometimes do not', () => {
    for (const c of codes('starter')) expect(generate(c).ore.length).toBeGreaterThan(0);
    const none = codes('expert', 80).map(generate).filter((w) => !w.ore.length).length; expect(none).toBeGreaterThan(0); expect(none).toBeLessThan(50);
  });
  it('sacred sites never sit on the ore', () => {
    for (const c of codes('expert', 80)) { const w = generate(c); w.sacred.forEach((s, i) => { if (s) expect(w.grade[i]).toBeLessThan(w.M.economicGrade * 1.5); }); }
  });
  it('soil and drilling respond to the gold', () => {
    const w = codes('starter').map(generate).find((x) => x.ore.length > 3)!; const r = makeRandom(5);
    const hot = w.ore[0]; const cold = w.grade.findIndex((g) => g < 0.01);
    const avg = (i: number) => Array.from({ length: 20 }, () => soilResult(w, i, r)).reduce((s, v) => s + v, 0) / 20;
    expect(avg(hot)).toBeGreaterThan(avg(cold) * 2);
    const h = drillResult(w, hot, 'diamond', r); expect(h.lost).toBe(false); expect(Math.max(...h.intervals.map((x) => x.grade))).toBeGreaterThan(0.8);
  });
  it('perfect report scores 3 stars; a careless one scores low', () => {
    const w = codes('starter').map(generate).find((x) => x.ore.length > 3)!;
    const good = scoreShift(w, { cells: [...w.ore], band: w.trueBand, decision: 'study' }, rec({ spent: w.budget * 0.6, holes: [{ cell: w.ore[0], method: 'diamond' }] }));
    expect(good.stars).toBe(3);
    const bad = scoreShift(w, { cells: [0, 1, 2], band: 3, decision: 'walk' }, rec({ spent: w.budget, meetingBeforeField: false, meeting: false, reportBack: false, plugged: false, rehab: false, waste: false, sacredDisturbed: true, holes: [{ cell: 0, method: 'rc' }] }));
    expect(bad.score).toBeLessThan(30);
  });
  it('walking away from an empty block is the right call', () => {
    const w = codes('expert', 80).map(generate).find((x) => !x.ore.length)!;
    expect(scoreShift(w, { cells: [], band: 0, decision: 'walk' }, rec({ spent: w.budget * 0.5 })).parts.decision).toBe(15);
  });
});
