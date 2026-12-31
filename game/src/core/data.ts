// Loads every data file and runs it through the settings checker.
import themeRaw from '../../data/theme.json';
import flagsRaw from '../../data/flags.json';
import { ThemeSchema, FlagsSchema, DifficultySchema, ScenarioSchema, parse } from './config';

const diffFiles = import.meta.glob('../../data/difficulty/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const scenFiles = import.meta.glob('../../data/scenarios/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const name = (p: string) => p.split('/').pop()!.replace('.json', '');

export const theme = parse(ThemeSchema, themeRaw, 'theme.json');
export const flags = parse(FlagsSchema, flagsRaw, 'flags.json');
export const difficulties = Object.fromEntries(Object.entries(diffFiles).map(([p, v]) => [name(p), parse(DifficultySchema, v, `difficulty/${name(p)}.json`)]));
export const scenarios = Object.fromEntries(Object.entries(scenFiles).map(([p, v]) => [name(p), parse(ScenarioSchema, v, `scenarios/${name(p)}.json`)]));
export const DIFFICULTY_ORDER = ['starter', 'operator', 'expert'].filter((k) => difficulties[k]);
