// Writes docs/game-catalog.md from the game's data files: the readable "database" of how Aurik X works.
// Run: npm run catalog (also checked by the tests, so it never goes out of date).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname, data = join(root, 'data');
const read = (p: string) => JSON.parse(readFileSync(join(data, p), 'utf8'));
export function buildCatalog() {
  const L: string[] = ['# Aurik X game catalog', '', '_Generated from `game/data/` by `npm run catalog`. Do not edit by hand: change the data files instead._', ''];
  L.push('## Layers', '', '| Layer | What it is | Where it lives |', '|---|---|---|',
    '| Stage | Part of the gold value chain (Find, Mine, Process, Recover, Value) | PLAN.md (only Process is playable) |',
    '| Scenario | One playable shift in a stage | `data/scenarios/*.json` |',
    '| Challenge | A fault the player must diagnose and fix | scenario › faults |',
    '| Equipment | Things in the world, built from prefabs | scenario › entities |',
    '| Difficulty | Starter / Operator / Expert settings | `data/difficulty/*.json` |',
    '| Look and features | Colours, effects, on/off switches | `data/theme.json`, `data/flags.json` |', '');
  const diffs = readdirSync(join(data, 'difficulty')).map((f) => read(`difficulty/${f}`)).sort((a, b) => a.shiftSeconds < b.shiftSeconds ? 1 : -1);
  L.push('## Difficulty levels', '', '| Level | Shift length | Faults come | Oxygen drop | pH drop | Hints | Waypoint arrow |', '|---|---|---|---|---|---|---|');
  for (const d of diffs) L.push(`| ${d.label} | ${d.shiftSeconds} s | ×${d.faultTimeScale} time | ×${d.o2DropFactor} | ${d.phDropRate}/s | ${d.hints ? 'yes' : 'no'} | ${d.waypointArrow ? 'yes' : 'no'} |`);
  L.push('');
  for (const f of readdirSync(join(data, 'scenarios'))) {
    const s = read(`scenarios/${f}`);
    L.push(`## Scenario: ${s.title}`, '', `File \`data/scenarios/${f}\` · id \`${s.id}\` · ${s.clockHours} plant hours per shift.`, '', s.intro, '');
    L.push('### Challenges', '', '| # | Challenge | Machine | Starts at | What breaks | Alarm | Fix | Score |', '|---|---|---|---|---|---|---|---|');
    s.faults.forEach((x: any, i: number) => L.push(`| ${i + 1} | ${x.id} | ${x.entity} | ${x.at} s | output drops to ${Math.round(x.breakOutput * 100)}% | ${x.alarm} | ${x.actionLabel} | up to ${x.score.max} pts (−${x.score.perSecond}/s) |`));
    L.push('', '### Goals', '', ...s.goals.map((g: any) => `- ${g.text}`), '', '### Equipment', '', '| Prefab | Tag | Position (x, z) |', '|---|---|---|');
    s.entities.forEach((e: any) => L.push(`| ${e.prefab} | ${e.label ?? e.id ?? '—'} | ${e.x}, ${e.z} |`));
    L.push('', '### Chemistry (teaching model)', '', '| Setting | Value |', '|---|---|');
    for (const [k, v] of Object.entries(s.chemistry)) L.push(`| ${k} | ${typeof v === 'object' ? JSON.stringify(v) : v} |`);
    L.push('');
  }
  return L.join('\n');
}
