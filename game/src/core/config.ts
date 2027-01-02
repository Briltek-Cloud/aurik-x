// Settings checker: every data file is validated. A bad value is reported and replaced
// by a safe default, so an edit can never crash the game.
import { z } from 'zod';

export const issues: string[] = [];
function fb<T extends z.ZodTypeAny>(s: T, d: z.infer<T>, where: string): z.ZodCatch<T> {
  return s.catch((c) => { issues.push(`${where}: ${c.error.issues.map((i) => `${i.path.join('.') || 'value'} ${i.message}`).join('; ')}`); return d; });
}
const num = (d: number, w: string, min = -1e9, max = 1e9) => fb(z.number().min(min).max(max), d, w);
const str = (d: string, w: string) => fb(z.string(), d, w);
const bool = (d: boolean, w: string) => fb(z.boolean(), d, w);
const color = (d: string, w: string) => fb(z.string().regex(/^#[0-9a-fA-F]{6}$/), d, w);
// a group of settings: missing group = all defaults
const obj = <S extends z.ZodRawShape>(shape: S) => z.object(shape).default({} as any);
// a list where one bad item is dropped (and reported) instead of breaking the whole list
function list<T extends z.ZodTypeAny>(item: T, where: string) {
  return fb(z.array(item.catch((c) => { issues.push(`${where}: item dropped (${c.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')})`); return null as any; })), [], where)
    .transform((a) => a.filter((x) => x != null) as z.infer<T>[]);
}

// ---------- theme ----------
export const ThemeSchema = obj({
  sky: obj({ top: color('#4f86c6', 'sky.top'), mid: color('#b9d3e6', 'sky.mid'), horizon: color('#f2d4a8', 'sky.horizon'), sunGlow: num(2.5, 'sky.sunGlow', 0, 10) }),
  fog: obj({ color: color('#e3c9a6', 'fog.color'), near: num(90, 'fog.near', 1), far: num(380, 'fog.far', 10) }),
  sun: obj({ color: color('#ffe2b8', 'sun.color'), intensity: num(3.2, 'sun.intensity', 0, 20), direction: fb(z.tuple([z.number(), z.number(), z.number()]), [55, 32, 40], 'sun.direction') }),
  hemi: obj({ sky: color('#dfeaff', 'hemi.sky'), ground: color('#8a4a28', 'hemi.ground'), intensity: num(0.55, 'hemi.intensity', 0, 10) }),
  environmentIntensity: num(0.4, 'environmentIntensity', 0, 5),
  materials: fb(z.record(z.string().regex(/^#[0-9a-fA-F]{6}$/)), {}, 'materials'),
  operator: obj({ vest: color('#f1c21b', 'operator.vest'), skin: color('#5a3a28', 'operator.skin'), pants: color('#2f3a2a', 'operator.pants'), hat: color('#f4f4f2', 'operator.hat') }),
  post: obj({ bloom: num(0.35, 'post.bloom', 0, 5), bloomThreshold: num(0.92, 'post.bloomThreshold', 0, 2), vignette: num(0.42, 'post.vignette', 0, 1) }),
  ui: fb(z.record(z.string()), {}, 'ui'),
  timeOfDay: list(z.object({ hour: z.number().min(0).max(24), top: z.string(), mid: z.string(), horizon: z.string(), fog: z.string(), sunColor: z.string(), sunIntensity: z.number().min(0), hemiIntensity: z.number().min(0), envIntensity: z.number().min(0), glow: z.number().min(0) }), 'theme.timeOfDay'),
});
export type Theme = z.infer<typeof ThemeSchema>;

// ---------- feature flags ----------
export const FlagsSchema = obj({
  music: bool(true, 'flags.music'), voice: bool(true, 'flags.voice'), captions: bool(true, 'flags.captions'),
  waypointArrow: bool(true, 'flags.waypointArrow'), equipmentTags: bool(true, 'flags.equipmentTags'),
  dust: bool(true, 'flags.dust'), grass: bool(true, 'flags.grass'), bloom: bool(true, 'flags.bloom'),
  feedback: bool(true, 'flags.feedback'), requireSignIn: bool(true, 'flags.requireSignIn'),
  allowedParents: fb(z.array(z.string()), ['https://aurikprime.com', 'https://www.aurikprime.com'], 'flags.allowedParents'), signInUrl: str('https://aurikprime.com/aurik-x/app', 'flags.signInUrl'), membershipUrl: str('https://aurikprime.com/membership', 'flags.membershipUrl'), freePlans: fb(z.array(z.string()), ['free'], 'flags.freePlans'), paywall: bool(false, 'flags.paywall'), paidFeatures: fb(z.array(z.string()), ['expert', 'nightShifts', 'skillUnlimited', 'rankedBoards', 'reportDownload', 'multiplayer', 'teamCodes'], 'flags.paidFeatures'),
  playerToggles: fb(z.array(z.string()), ['music', 'voice', 'captions'], 'flags.playerToggles'),
});
export type Flags = z.infer<typeof FlagsSchema>;

// ---------- difficulty ----------
export const DifficultySchema = obj({
  id: str('operator', 'difficulty.id'), label: str('Operator', 'difficulty.label'),
  shiftSeconds: num(150, 'difficulty.shiftSeconds', 30, 1800), faultTimeScale: num(1, 'difficulty.faultTimeScale', 0.1, 5),
  o2DropFactor: num(1, 'difficulty.o2DropFactor', 0, 3), phDropRate: num(0.05, 'difficulty.phDropRate', 0, 1),
  hints: bool(true, 'difficulty.hints'), waypointArrow: bool(true, 'difficulty.waypointArrow'), tagPulse: bool(true, 'difficulty.tagPulse'),
  walkSpeed: num(6, 'difficulty.walkSpeed', 1, 20),
  scoring: obj({ recovery: num(60, 'scoring.recovery', 0, 100), safety: num(5, 'scoring.safety', 0, 100), responseScale: num(1, 'scoring.responseScale', 0, 5) }),
});
export type Difficulty = z.infer<typeof DifficultySchema>;

// ---------- scenario (one shift) ----------
const Coach = z.object({ text: z.string(), voice: z.string().optional() });
const EntitySpec = z.object({ prefab: z.string(), id: z.string().optional(), label: z.string().optional(), x: z.number().default(0), z: z.number().default(0) }).passthrough();
const Fault = z.object({
  id: z.string(), at: z.number().min(0), entity: z.string(),
  breakOutput: z.number().min(0).max(1), alarm: z.string(), actionLabel: z.string(), actionRadius: z.number().min(0.5).default(5),
  startLog: z.string(), fixLog: z.string(), startCoach: Coach, fixCoach: Coach,
  score: z.object({ max: z.number().min(0), perSecond: z.number().min(0) }), reportLabel: z.string(),
  requires: z.array(z.string()).default([]), // challenges that must be mastered first
});
export type FaultSpec = z.infer<typeof Fault>;
const Goal = z.object(
{ id: z.string(), text: z.string(), fault: z.string().optional(), finalRecovery: z.number().optional() });
export const ScenarioSchema = obj({
  id: str('leach-day-shift', 'scenario.id'), title: str('Leach plant · Day shift', 'scenario.title'), area: str('Processing · Day shift', 'scenario.area'),
  intro: str('', 'scenario.intro'), clockHours: num(12, 'scenario.clockHours', 1, 24), startHour: num(6, 'scenario.startHour', 0, 24),
  requires: fb(z.array(z.string()), [], 'scenario.requires'),
  playerStart: fb(z.object({ x: z.number(), z: z.number(), facing: z.number() }), { x: 0, z: 22, facing: Math.PI }, 'scenario.playerStart'),
  bounds: num(70, 'scenario.bounds', 10, 300),
  entities: list(EntitySpec, 'scenario.entities'),
  chemistry: obj({
    o2Base: num(2.2, 'chem.o2Base'), o2Gain: num(6, 'chem.o2Gain'), o2Rate: num(0.35, 'chem.o2Rate', 0, 10),
    weakStage: num(2, 'chem.weakStage'), weakPenalty: num(2.2, 'chem.weakPenalty'),
    phTarget: num(10.6, 'chem.phTarget', 7, 14), phNoLime: num(9.0, 'chem.phNoLime', 7, 14), phRecoverRate: num(0.25, 'chem.phRecoverRate', 0, 5),
    cnNormal: num(250, 'chem.cnNormal', 0), cnLowPh: num(200, 'chem.cnLowPh', 0), cnPhLimit: num(9.6, 'chem.cnPhLimit'), cnRate: num(0.2, 'chem.cnRate', 0, 5),
    o2Full: num(7, 'chem.o2Full', 0.1), rate: num(0.012, 'chem.rate', 0, 1), xMax: num(0.93, 'chem.xMax', 0, 1),
    phSlow: num(9.4, 'chem.phSlow'), phSlowFactor: num(0.55, 'chem.phSlowFactor', 0, 1), phMid: num(10.2, 'chem.phMid'), phMidFactor: num(0.85, 'chem.phMidFactor', 0, 1),
    hcnPh: num(9.5, 'chem.hcnPh'), feedGPerS: num(0.65, 'chem.feedGPerS', 0),
    cost: obj({ base: num(0.9, 'cost.base', 0), air: num(0.35, 'cost.air', 0), lime: num(0.15, 'cost.lime', 0) }),
  }),
  faults: list(Fault, 'scenario.faults'),
  goals: list(Goal, 'scenario.goals'),
  inspect: fb(z.object({ entity: z.string(), radius: z.number(), label: z.string() }).nullable(), null, 'scenario.inspect'),
  hud: obj({ o2Tank: str('LT-103', 'hud.o2Tank'), o2Warn: num(6, 'hud.o2Warn'), phWarn: num(10, 'hud.phWarn'), recWarn: num(0.8, 'hud.recWarn'), recWarnAfter: num(40, 'hud.recWarnAfter') }),
  stars: obj({ three: num(85, 'stars.three', 0, 100), two: num(65, 'stars.two', 0, 100) }),
  coach: obj({ intro: fb(Coach, { text: '' }, 'coach.intro'), endGood: fb(Coach, { text: 'Excellent shift.' }, 'coach.endGood'), endRetry: fb(Coach, { text: 'Shift over.' }, 'coach.endRetry') }),
});
export type Scenario = z.infer<typeof ScenarioSchema>;
export type EntitySpecT = z.infer<typeof EntitySpec>;

export function parse<T extends z.ZodTypeAny>(schema: T, data: unknown, name: string): z.infer<T> {
  const r = schema.safeParse(data ?? {});
  if (r.success) return r.data;
  issues.push(`${name}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  return schema.parse(undefined); // every field has a safe default
}

// ---------- progression (mastery + unlocks) ----------
export const ProgressionSchema = obj({
  masteryPasses: num(2, 'progression.masteryPasses', 1, 20),
  masteryMinStars: num(2, 'progression.masteryMinStars', 1, 3),
  unlockAll: bool(false, 'progression.unlockAll'),
});
export type Progression = z.infer<typeof ProgressionSchema>;

// ---------- guided first shift ----------
const Step = z.object({ id: z.string(), text: z.string(), voice: z.string().optional(), until: z.enum(['read', 'move', 'turn', 'near', 'inspect']), target: z.string().optional(), radius: z.number().default(7), seconds: z.number().default(6) });
export const TutorialSchema = obj({ enabled: bool(true, 'tutorial.enabled'), steps: list(Step, 'tutorial.steps'), doneText: str('You are ready. Watch the gauges.', 'tutorial.doneText') });
export type Tutorial = z.infer<typeof TutorialSchema>;
export type TutorialStep = z.infer<typeof Step>;

// ---------- achievements ----------
const Ach = z.object({ id: z.string(), title: z.string(), text: z.string(),
  type: z.enum(['firstShift', 'stars', 'fixFast', 'safeStreak', 'shifts', 'recovery', 'mastered']),
  fault: z.string().optional(), seconds: z.number().optional(), count: z.number().optional(), stars: z.number().optional(), min: z.number().optional() });
export const AchievementsSchema = obj({ list: list(Ach, 'achievements.list') });
export type Achievement = z.infer<typeof Ach>;

// ---------- home screen: one card per simulator in the gold value chain ----------
const StageCard = z.object({ id: z.string(), title: z.string(), line: z.string(), icon: z.string(), status: z.enum(['play', 'soon']), hook: z.string().default('') });
export const StagesSchema = obj({ tagline: str('', 'stages.tagline'), list: list(StageCard, 'stages.list') });

// ---------- minerals (the mineral template) and the induction before every shift ----------
const Mineral = z.object({ id: z.string(), label: z.string(), symbol: z.string(), status: z.enum(['play', 'soon']), line: z.string() });
export const MineralsSchema = obj({ list: list(Mineral, 'minerals.list') });
const Page = z.object({ title: z.string(), points: z.array(z.string()) });
export const InductionSchema = obj({ game: z.array(Page).default([]), stages: z.record(z.object({ stage: Page, safety: Page })).default({}) });
