import { describe, it, expect } from 'vitest';
import { issues, ScenarioSchema, DifficultySchema, parse } from '../src/core/config';
import { scenarios, difficulties, theme, flags } from '../src/core/data';
import { createShift, stepChemistry, dueFaults, scoreShift, finalRecovery } from '../src/sim/shift';
import { Bus } from '../src/core/events';
import { buildCatalog } from '../scripts/catalog';
import { readFileSync } from 'node:fs';

const sc = scenarios['leach-day-shift'];
const d = difficulties['operator'];

function run(opts: { fixAfter?: Record<string, number | null> } = {}) {
  const s = createShift(sc); const dt = 1 / 30;
  while (s.t < d.shiftSeconds) {
    for (const f of dueFaults(s, d)) { f.startedAt = s.t; if (f.spec.id === 'blower') s.air = f.spec.breakOutput; else s.lime = f.spec.breakOutput; }
    for (const f of s.faults) {
      const wait = opts.fixAfter?.[f.spec.id];
      if (f.startedAt != null && f.fixedAt == null && wait != null && s.t - f.startedAt >= wait) { f.fixedAt = s.t; if (f.spec.id === 'blower') s.air = 1; else s.lime = 1; }
    }
    stepChemistry(s, sc, d, dt);
  }
  return s;
}

describe('data files', () => {
  it('all data files pass the settings checker with no problems', () => {
    expect(theme && flags && sc && d).toBeTruthy();
    expect(issues).toEqual([]);
  });
  it('has the three difficulty levels', () => { expect(Object.keys(difficulties).sort()).toEqual(['expert', 'operator', 'starter']); });
  it('a broken value falls back to a safe default instead of crashing', () => {
    const before = issues.length;
    const bad = parse(DifficultySchema, { shiftSeconds: 'abc', scoring: { recovery: -5 } }, 'test');
    expect(bad.shiftSeconds).toBe(150); expect(bad.scoring.recovery).toBe(60);
    const s2 = parse(ScenarioSchema, { faults: [{ id: 'broken' }], entities: [{ prefab: 'leachTank', x: 1 }, { nope: 1 }] }, 'test');
    expect(s2.faults).toEqual([]); expect(s2.entities.length).toBe(1);
    expect(issues.length).toBeGreaterThan(before); issues.length = before;
  });
});

describe('shift simulation', () => {
  it('fast responses give a high score and good recovery', () => {
    const s = run({ fixAfter: { blower: 8, lime: 6 } }); const r = scoreShift(s, sc, d);
    expect(finalRecovery(s)).toBeGreaterThan(0.85); expect(r.score).toBeGreaterThanOrEqual(70); expect(r.safe).toBe(true);
  });
  it('ignoring the blower lowers recovery', () => {
    const good = finalRecovery(run({ fixAfter: { blower: 8, lime: 6 } }));
    const bad = finalRecovery(run({ fixAfter: { blower: null, lime: 6 } }));
    expect(bad).toBeLessThan(good);
  });
  it('ignoring the lime feeder creates an HCN gas risk', () => {
    const s = run({ fixAfter: { blower: 8, lime: null } });
    expect(s.hcn).toBeGreaterThan(0); expect(scoreShift(s, sc, d).safe).toBe(false);
  });
  it('score always stays between 0 and 100', () => {
    for (const fx of [{}, { blower: 0, lime: 0 }, { blower: 60, lime: 60 }]) { const r = scoreShift(run({ fixAfter: fx as any }), sc, d); expect(r.score).toBeGreaterThanOrEqual(0); expect(r.score).toBeLessThanOrEqual(100); }
  });
});

describe('event bus', () => {
  it('one broken listener does not stop the others', () => {
    const b = new Bus(); let ok = 0; const err = console.error; console.error = () => {};
    b.on('x', () => { throw new Error('boom'); }); b.on('x', () => ok++); b.emit('x'); console.error = err;
    expect(ok).toBe(1);
  });
});

describe('game catalog', () => {
  it('docs/game-catalog.md matches the data files (run npm run catalog)', () => {
    expect(readFileSync(new URL('../../docs/game-catalog.md', import.meta.url), 'utf8')).toBe(buildCatalog());
  });
});

import { applyOverrides, theme, flags } from '../src/core/data';
describe('admin overrides', () => {
  it('apply on top of the repo values and reject bad values safely', () => {
    const before = issues.length;
    applyOverrides({ version: 'test-1', theme: { sky: { top: '#112233' }, fog: { far: 'lots' } }, difficulty: { operator: { walkSpeed: 9 } } });
    expect(theme.sky.top).toBe('#112233'); expect(theme.fog.far).toBe(380); expect(difficulties.operator.walkSpeed).toBe(9); expect(flags.music).toBe(true);
    expect(issues.length).toBeGreaterThan(before); issues.length = before;
  });
});
