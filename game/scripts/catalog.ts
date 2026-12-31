// Writes docs/game-catalog.md from the game's data files: the readable "database" of how Aurik X works.
// Run: npm run catalog (also checked by the tests, so it never goes out of date).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname, data = join(root, 'data');
const read = (p: string) => JSON.parse(readFileSync(join(data, p), 'utf8'));
export function buildCatalog() {
  const L: string[] = ['# Aurik X game catalog', '', '_Generated from `game/data/` by `npm run catalog`. Do not edit by hand: change the data files instead._', ''];
  L.push('## Layers', '', '| Layer | What it is | Where it lives |', '|---|---|---|',
    '| Stage | Part of the gold value chain (Exploration, Mining, Processing, Refining, Marketing) | `data/stages.json` (only Processing is playable) |',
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
    L.push('### Challenges', '', '| # | Challenge | Machine | Starts at | What breaks | Alarm | Fix | Score | Unlocks after mastering |', '|---|---|---|---|---|---|---|---|---|');
    s.faults.forEach((x: any, i: number) => L.push(`| ${i + 1} | ${x.id} | ${x.entity} | ${x.at} s | output drops to ${Math.round(x.breakOutput * 100)}% | ${x.alarm} | ${x.actionLabel} | up to ${x.score.max} pts (−${x.score.perSecond}/s) | ${(x.requires ?? []).join(', ') || 'open from the start'} |`));
    L.push('', '### Goals', '', ...s.goals.map((g: any) => `- ${g.text}`), '', '### Equipment', '', '| Prefab | Tag | Position (x, z) |', '|---|---|---|');
    s.entities.forEach((e: any) => L.push(`| ${e.prefab} | ${e.label ?? e.id ?? '—'} | ${e.x}, ${e.z} |`));
    L.push('', '### Chemistry (teaching model)', '', '| Setting | Value |', '|---|---|');
    for (const [k, v] of Object.entries(s.chemistry)) L.push(`| ${k} | ${typeof v === 'object' ? JSON.stringify(v) : v} |`);
    L.push('');
  }
  const pr = read('progression.json'), tu = read('tutorial.json'), ac = read('achievements.json');
  L.push('## Progression', '', `A challenge is **mastered** after ${pr.masteryPasses} passes with at least ${pr.masteryMinStars} stars. Mastering a challenge unlocks the ones that require it.${pr.unlockAll ? ' (Admin switch: everything unlocked.)' : ''}`, '');
  L.push('## Guided first shift', '', `${tu.enabled ? 'On' : 'Off'} for a player's first shift (can be replayed from Settings). Faults wait until the steps are done.`, '', '| Step | Guide text | Done when |', '|---|---|---|');
  tu.steps.forEach((s: any, i: number) => L.push(`| ${i + 1} | ${s.text} | ${s.until === 'read' ? `${s.seconds ?? 6} s to read` : s.until === 'move' ? 'player walks 4 m' : s.until === 'turn' ? 'camera turned' : s.until === 'near' ? `near ${s.target}` : `inspects ${s.target}`} |`));
  L.push('', '## Achievements', '', '| Badge | How to earn it |', '|---|---|', ...ac.list.map((a: any) => `| ${a.title} | ${a.text} |`), '');
  return L.join('\n');
}
