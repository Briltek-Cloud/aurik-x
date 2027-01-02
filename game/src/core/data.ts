// Loads every data file and runs it through the settings checker.
// The website can send admin overrides (validated the same way) which are merged on top.
import themeRaw from '../../data/theme.json';
import flagsRaw from '../../data/flags.json';
import progressionRaw from '../../data/progression.json';
import tutorialRaw from '../../data/tutorial.json';
import achievementsRaw from '../../data/achievements.json';
import stagesRaw from '../../data/stages.json';
import mineralsRaw from '../../data/minerals.json';
import inductionRaw from '../../data/induction.json';
import { ThemeSchema, FlagsSchema, DifficultySchema, ScenarioSchema, ProgressionSchema, TutorialSchema, AchievementsSchema, StagesSchema, MineralsSchema, InductionSchema, parse } from './config';

const diffFiles = import.meta.glob('../../data/difficulty/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const scenFiles = import.meta.glob('../../data/scenarios/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const name = (p: string) => p.split('/').pop()!.replace('.json', '');
const rawDiffs = Object.fromEntries(Object.entries(diffFiles).map(([p, v]) => [name(p), v]));
const rawScens = Object.fromEntries(Object.entries(scenFiles).map(([p, v]) => [name(p), v]));

export const theme = parse(ThemeSchema, themeRaw, 'theme.json');
export const flags = parse(FlagsSchema, flagsRaw, 'flags.json');
export const progression = parse(ProgressionSchema, progressionRaw, 'progression.json');
export const tutorial = parse(TutorialSchema, tutorialRaw, 'tutorial.json');
export const achievements = parse(AchievementsSchema, achievementsRaw, 'achievements.json');
export const stages = parse(StagesSchema, stagesRaw, 'stages.json');
export const minerals = parse(MineralsSchema, mineralsRaw, 'minerals.json');
export const induction = parse(InductionSchema, inductionRaw, 'induction.json');
export const difficulties = Object.fromEntries(Object.entries(rawDiffs).map(([k, v]) => [k, parse(DifficultySchema, v, `difficulty/${k}.json`)]));
export const scenarios = Object.fromEntries(Object.entries(rawScens).map(([k, v]) => [k, parse(ScenarioSchema, v, `scenarios/${k}.json`)]));
export const DIFFICULTY_ORDER = ['starter', 'operator', 'expert'].filter((k) => difficulties[k]);
export const configInfo = { version: 'repo', source: 'repo' as 'repo' | 'admin' };

const isObj = (v: unknown): v is Record<string, any> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** Deep merge: objects merge key by key; arrays and values replace. */
export function merge(base: any, over: any): any {
  if (!isObj(base) || !isObj(over)) return over === undefined ? base : over;
  const out: Record<string, any> = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = merge(base[k], v);
  return out;
}
const replaceInto = (target: Record<string, any>, value: Record<string, any>) => { for (const k of Object.keys(target)) delete target[k]; Object.assign(target, value); };

export type Overrides = { version?: string; theme?: unknown; flags?: unknown; progression?: unknown; tutorial?: unknown; achievements?: unknown; difficulty?: Record<string, unknown>; scenarios?: Record<string, unknown> };
/** Apply admin overrides from the website. Each section is checked; bad values fall back to the repo's values. */
export function applyOverrides(o: Overrides | null | undefined) {
  if (!isObj(o)) return;
  if (o.theme) replaceInto(theme, parse(ThemeSchema, merge(themeRaw, o.theme), 'admin theme'));
  if (o.flags) replaceInto(flags, parse(FlagsSchema, merge(flagsRaw, o.flags), 'admin flags'));
  if (o.progression) replaceInto(progression, parse(ProgressionSchema, merge(progressionRaw, o.progression), 'admin progression'));
  if (o.tutorial) replaceInto(tutorial, parse(TutorialSchema, merge(tutorialRaw, o.tutorial), 'admin tutorial'));
  if (o.achievements) replaceInto(achievements, parse(AchievementsSchema, merge(achievementsRaw, o.achievements), 'admin achievements'));
  for (const [k, v] of Object.entries(isObj(o.difficulty) ? o.difficulty : {})) if (rawDiffs[k]) difficulties[k] = parse(DifficultySchema, merge(rawDiffs[k], v), `admin difficulty/${k}`);
  for (const [k, v] of Object.entries(isObj(o.scenarios) ? o.scenarios : {})) if (rawScens[k]) scenarios[k] = parse(ScenarioSchema, merge(rawScens[k], v), `admin scenarios/${k}`);
  configInfo.version = String(o.version ?? 'admin'); configInfo.source = 'admin';
}
