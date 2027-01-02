// Exploration core engine: procedural generation from a shift code. Pure logic (no DOM, no three.js), unit-tested.
// Every part of the stage has its own list of problems; each shift picks and tweaks them from the seed,
// then checks the shift is solvable and fair for its difficulty (world bible 0d).
import goldRaw from '../../data/explore/gold.json';

export type MineralData = typeof goldRaw;
export const MINERALS: Record<string, MineralData> = { gold: goldRaw };
export const MINERAL_CODE: Record<string, string> = { gold: 'AU' };
export type Diff = 'starter' | 'operator' | 'expert';
const DIFF_LETTER: Record<string, Diff> = { S: 'starter', O: 'operator', E: 'expert' };
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** Small, fast seeded random generator (mulberry32). */
export function makeRandom(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hashStr = (s: string) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

export function makeCode(mineral: string, diff: Diff, rnd: () => number = Math.random) {
  let s = ''; for (let i = 0; i < 6; i++) s += ALPHA[Math.floor(rnd() * ALPHA.length)];
  return `AUR-EXP-${MINERAL_CODE[mineral] ?? 'AU'}-${diff[0].toUpperCase()}-${s}`;
}
export function parseCode(code: string): { mineral: string; diff: Diff; seed: number; code: string } | null {
  const m = /^AUR-EXP-([A-Z]{2})-([SOE])-([2-9A-HJ-NP-Z]{6})$/.exec(code.trim().toUpperCase()); if (!m) return null;
  const mineral = Object.keys(MINERAL_CODE).find((k) => MINERAL_CODE[k] === m[1]); if (!mineral || !MINERALS[mineral]) return null;
  const c = m[0]; return { mineral, diff: DIFF_LETTER[m[2]], seed: hashStr(c), code: c };
}
export const cellLabel = (i: number, n: number) => `${String.fromCharCode(65 + (i % n))}${Math.floor(i / n) + 1}`;

export type Problem = MineralData['problems'][number];
export type World = ReturnType<typeof generate>;

/** Build one shift's world from its code. Same code → same world, always. */
export function generate(codeStr: string) {
  const parsed = parseCode(codeStr); if (!parsed) throw new Error('bad shift code');
  const { mineral, diff, seed, code } = parsed; const M = MINERALS[mineral]; const D = M.difficulty[diff];
  const r = makeRandom(seed); const N = M.grid; const cells = N * N;
  const rr = (a: number, b: number) => a + (b - a) * r(); const ri = (a: number, b: number) => Math.floor(rr(a, b + 1));
  const gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  // 1. problems for this shift: weighted pick without repeats
  const pool = [...M.problems]; const problems: Problem[] = [];
  for (let k = 0; k < D.problems && pool.length; k++) {
    const tot = pool.reduce((s, p) => s + p.weight, 0); let x = r() * tot; let j = 0;
    for (; j < pool.length - 1; j++) { x -= pool[j].weight; if (x <= 0) break; }
    problems.push(pool.splice(j, 1)[0]);
  }
  const has = (id: string) => problems.some((p) => p.id === id);

  // 2. the land: smooth value-noise heights on an (N+1)² lattice (0..1)
  const L = N + 1; const lat = Array.from({ length: L * L }, () => r());
  const heights = new Float32Array(L * L);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    let s = 0, w = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= L || Y >= L) continue; const k = 1 / (1 + dx * dx + dy * dy); s += lat[Y * L + X] * k; w += k; }
    heights[y * L + x] = s / w;
  }
  const hMin = Math.min(...heights), hMax = Math.max(...heights); for (let i = 0; i < heights.length; i++) heights[i] = (heights[i] - hMin) / (hMax - hMin || 1);

  // 3. the structure: a shear zone line through the block, the deposit along part of it
  const ang = rr(-1.1, 1.1); const dir = [Math.sin(ang), Math.cos(ang)]; const nrm = [dir[1], -dir[0]];
  const cx = N / 2 + rr(-1.5, 1.5), cy = N / 2 + rr(-1.5, 1.5);
  const noDeposit = r() < (M.noDepositChance as Record<string, number>)[diff];
  const len = rr(3, 5.2), width = rr(0.9, 1.6), s0 = rr(-2.5, 0.5);
  const peak = noDeposit ? rr(0.35, 1.0) : rr(3.2, 9);
  const faultAt = s0 + len * rr(0.35, 0.65), faultShift = has('fault_offset') ? rr(1.4, 2.1) * (r() < 0.5 ? -1 : 1) : 0;
  const along = (x: number, y: number) => (x - cx) * dir[0] + (y - cy) * dir[1];
  const across = (x: number, y: number) => { const s = along(x, y); return (x - cx) * nrm[0] + (y - cy) * nrm[1] - (s > faultAt ? faultShift : 0); };
  const grade = new Float32Array(cells), dist = new Float32Array(cells), alongS = new Float32Array(cells);
  for (let i = 0; i < cells; i++) {
    const x = (i % N) + 0.5, y = Math.floor(i / N) + 0.5; const s = along(x, y), d = across(x, y); dist[i] = d; alongS[i] = s;
    const t = (s - s0) / len; const taper = t < 0 ? Math.exp(-((t * len) ** 2) * 1.5) : t > 1 ? Math.exp(-(((t - 1) * len) ** 2) * 1.5) : 1 - 0.35 * Math.abs(t - 0.5) * 2;
    grade[i] = peak * taper * Math.exp(-((d / width) ** 2));
  }
  const ore = Array.from(grade, (g, i) => (g >= M.economicGrade ? i : -1)).filter((i) => i >= 0);

  // 4. rocks: a greenstone belt around the shear, granite on one side, sediment on the other
  const beltHalf = rr(1.8, 2.6); const rocks = Array.from(dist, (d) => (Math.abs(d) <= beltHalf ? 'greenstone' : d > 0 ? 'granite' : 'sediment'));
  const deepCover = has('deep_cover');
  const oreTop = Array.from({ length: cells }, () => Math.round(rr(8, 26) + (deepCover ? 15 : 0)));
  const oreThick = Array.from(grade, (g) => Math.round(8 + Math.min(20, g * 2.5)));

  // 5. clues from above (noisy): alteration (satellite) and magnetics (drone)
  const nz = D.noise; const alteration = new Float32Array(cells), mag = new Float32Array(cells);
  const falseBlobs = Array.from({ length: D.falseAnomalies }, () => ({ x: rr(1, N - 1), y: rr(1, N - 1), k: rr(0.5, 0.9) }));
  for (let i = 0; i < cells; i++) {
    const x = (i % N) + 0.5, y = Math.floor(i / N) + 0.5; const s = alongS[i], d = dist[i];
    const inLen = Math.exp(-(Math.max(0, s0 - s, s - (s0 + len)) ** 2) / 3);
    let a = (noDeposit ? 0.35 : 0.9) * inLen * Math.exp(-((d / 2.2) ** 2));
    for (const b of falseBlobs) a += b.k * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / 2.5);
    alteration[i] = Math.max(0, Math.min(1, a + gauss() * 0.12 * nz));
    mag[i] = Math.max(0, Math.min(1, 0.6 + (rocks[i] === 'granite' ? 0.15 : 0) - 0.55 * Math.exp(-((d / 0.9) ** 2)) + gauss() * 0.08 * nz));
  }

  // 6. access and community problems on the map
  const steep = new Array(cells).fill(false), river = new Array(cells).fill(false), farm = new Array(cells).fill(false), sacred = new Array(cells).fill(false), riverSide = new Array(cells).fill(0);
  if (has('steep')) { const cut = 0.62; for (let i = 0; i < cells; i++) { const x = i % N, y = Math.floor(i / N); const h = (heights[y * L + x] + heights[y * L + x + 1] + heights[(y + 1) * L + x] + heights[(y + 1) * L + x + 1]) / 4; steep[i] = h > cut; } }
  let riverY: number[] = [];
  if (has('river')) {
    const base = rr(2, N - 2), amp = rr(0.6, 1.4), ph = rr(0, 6); riverY = Array.from({ length: N }, (_, x) => base + amp * Math.sin(x * 0.7 + ph));
    for (let i = 0; i < cells; i++) { const x = i % N, y = Math.floor(i / N); const ry = riverY[x]; if (Math.abs(y + 0.5 - ry) < 0.5) river[i] = true; riverSide[i] = y + 0.5 < ry ? 0 : 1; }
  }
  const startSide = 0; // the camp and track are on the north side
  if (has('objection')) { const fx = ri(1, N - 4), fy = ri(1, N - 4); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 3; dx++) farm[(fy + dy) * N + fx + dx] = true; }
  if (has('sacred')) {
    let tries = 0, placed = false;
    while (!placed && tries++ < 50) { const sx = ri(0, N - 2), sy = ri(0, N - 1); const a = sy * N + sx, b = a + 1; if (grade[a] < M.economicGrade * 1.5 && grade[b] < M.economicGrade * 1.5 && !farm[a] && !farm[b]) { sacred[a] = sacred[b] = true; placed = true; } }
  }
  let contamination = -1;
  if (has('contamination')) { let tries = 0; while (tries++ < 60) { const c = ri(0, cells - 1); if (grade[c] < 0.3 && !sacred[c]) { contamination = c; break; } } }
  const brokenGround = has('broken_ground');

  // 7. weather and delays
  let days = D.days; let budget = D.budget;
  const rainy = new Array(days + 40).fill(false);
  if (has('rain')) for (let d = 3; d < rainy.length; d++) rainy[d] = r() < 0.22;
  const labDays = has('lab_delay') ? 3 : 0, licenceDelay = has('licence_delay') ? 4 : 0;

  // 8. fairness: the budget and time always allow a sensible plan (licence, meeting, free map, drone mag, 20 soils, 4 RC holes, clean-up)
  const rcCost = M.drilling.rc.cost * (has('steep') ? 1.25 : 1);
  const minCost = M.licence.cost + M.community.cost + (has('river') ? 4000 : 0) + M.surveys.reduce((s, v) => s + (v.id === 'satellite' ? 0 : v.cost), 0) + 20 * M.sampling.soil.cost + 4 * rcCost + 4 * 400 + 4000;
  const rainFactor = has('rain') ? 1.3 : 1;
  const minDays = Math.ceil((M.licence.days + licenceDelay + M.community.days + 1 + 2 + 4 * M.drilling.rc.days + M.sampling.soil.labDays + labDays + 2) * rainFactor);
  if (budget < minCost * 1.2) budget = Math.ceil((minCost * 1.2) / 1000) * 1000;
  if (days < minDays + 3) days = minDays + 3;

  const trueBand = bandOf(ore.length ? ore.reduce((s, i) => s + grade[i], 0) / ore.length : 0);
  return {
    code, mineral, diff, M, D, N, L, heights, problems, noDeposit, grade, ore, rocks, oreTop, oreThick, alteration, mag,
    steep, river, riverY, riverSide, startSide, farm, sacred, contamination, brokenGround, deepCover, nugget: has('nugget'),
    rainy, labDays, licenceDelay, budget, days, trueBand, fair: { minCost, minDays }, shear: { ang, cx, cy, dir, nrm, faultAt, faultShift, s0, len }, seed,
  };
}

export const BANDS = ['Below 1 g/t', '1 to 3 g/t', '3 to 6 g/t', 'Above 6 g/t'];
export function bandOf(g: number) { return g < 1 ? 0 : g < 3 ? 1 : g < 6 ? 2 : 3; }

/** Soil sample result (ppb) for a square. */
export function soilResult(w: World, i: number, rnd: () => number) {
  const N = w.N; let g = 0, k = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = (i % N) + dx, y = Math.floor(i / N) + dy; if (x < 0 || y < 0 || x >= N || y >= N) continue; const wt = dx || dy ? 0.5 : 1; g += w.grade[y * N + x] * wt; k += wt; }
  const cover = w.deepCover ? 0.45 : 1; let ppb = 4 + 45 * (g / k) * cover;
  ppb *= Math.exp((rnd() - 0.5) * 0.9 * w.D.noise);
  if (w.contamination >= 0) { const cxx = w.contamination % N, cyy = Math.floor(w.contamination / N), x = i % N, y = Math.floor(i / N); const dd = Math.abs(x - cxx) + Math.abs(y - cyy); if (dd === 0) ppb += 320 + rnd() * 250; else if (dd === 1) ppb += 40 + rnd() * 40; }
  return Math.max(1, Math.round(ppb));
}
/** Rock chip sample: the rock type and a surface assay (only where rock shows through). */
export function rockResult(w: World, i: number, rnd: () => number) {
  const exposed = !w.deepCover || rnd() < 0.3; const ppb = exposed ? Math.round(Math.max(2, w.grade[i] * 90 * Math.exp((rnd() - 0.5) * w.D.noise))) : null;
  return { rock: w.rocks[i], ppb, vein: exposed && w.grade[i] > 0.8 && rnd() < 0.8 };
}
export type Interval = { from: number; to: number; grade: number };
/** Drill a hole: returns 10 m intervals with assays, or a lost hole in broken ground. */
export function drillResult(w: World, i: number, method: 'rc' | 'diamond', rnd: () => number) {
  const depth = w.M.drilling[method].depth; const broken = w.brokenGround && Math.abs(distOf(w, i)) < 1.6;
  if (method === 'rc' && broken && rnd() < 0.5) { const at = 20 + Math.floor(rnd() * 3) * 10; return { lost: true as const, lostAt: at, intervals: [] as Interval[], best: null as string | null, veins: 0 }; }
  const top = w.oreTop[i], thick = w.oreThick[i], g = w.grade[i]; const sigma = w.nugget ? 0.9 : 0.35; const intervals: Interval[] = [];
  for (let d = 0; d < depth; d += 10) {
    const mid = d + 5; const inOre = mid >= top && mid <= top + thick; const base = inOre ? g : 0.02 + g * 0.04;
    intervals.push({ from: d, to: d + 10, grade: +Math.max(0.01, base * Math.exp(gaussFrom(rnd) * sigma)).toFixed(2) });
  }
  // best run of consecutive intervals above 0.5 g/t
  let best: string | null = null, bestGm = 0;
  for (let a = 0; a < intervals.length; a++) { let sum = 0; for (let b = a; b < intervals.length && intervals[b].grade >= 0.5; b++) { sum += intervals[b].grade * 10; const m = (b - a + 1) * 10; if (sum > bestGm) { bestGm = sum; best = `${m} m at ${(sum / m).toFixed(1)} g/t from ${intervals[a].from} m`; } } }
  const veins = method === 'diamond' ? Math.round(g > 0.8 ? 2 + g : g > 0.3 ? 1 : 0) : 0;
  return { lost: false as const, lostAt: null as number | null, intervals, best, veins };
}
const gaussFrom = (rnd: () => number) => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
function distOf(w: World, i: number) { const N = w.N, x = (i % N) + 0.5, y = Math.floor(i / N) + 0.5, s = w.shear; const a = (x - s.cx) * s.dir[0] + (y - s.cy) * s.dir[1]; return (x - s.cx) * s.nrm[0] + (y - s.cy) * s.nrm[1] - (a > s.faultAt ? s.faultShift : 0); }
export const inBrokenGround = (w: World, i: number) => w.brokenGround && Math.abs(distOf(w, i)) < 1.6;

export type Decision = 'walk' | 'drill_more' | 'study';
export type Answers = { cells: number[]; band: number; decision: Decision };
export type Record_ = {
  spent: number; licence: boolean; meetingBeforeField: boolean; meeting: boolean; baseline: boolean; reportBack: boolean;
  holes: { cell: number; method: 'rc' | 'diamond' }[]; plugged: boolean; rehab: boolean; waste: boolean; sacredDisturbed: boolean; surveys: string[];
};

/** Score the report out of 100, plus the equipment-selection skill (0–100). */
export function scoreShift(w: World, a: Answers, rec: Record_) {
  const truth = new Set(w.ore), marked = new Set(a.cells);
  let inter = 0;
  if (!truth.size) inter = marked.size === 0 ? 40 : Math.max(0, 40 * (1 - marked.size / 6));
  else { let both = 0; for (const c of marked) if (truth.has(c)) both++; const union = new Set([...truth, ...marked]).size; inter = 40 * (union ? both / union : 0); }
  const band = !truth.size ? (a.band === 0 ? 10 : a.band === 1 ? 5 : 0) : a.band === w.trueBand ? 10 : Math.abs(a.band - w.trueBand) === 1 ? 5 : 0;
  const right: Decision = truth.size ? 'study' : 'walk';
  const decision = a.decision === right ? 15 : a.decision === 'drill_more' ? (truth.size ? 9 : 6) : 0;
  const left = w.budget - rec.spent; const budget = Math.round(10 * Math.max(0, Math.min(1, left / (0.25 * w.budget))));
  const env = rec.sacredDisturbed ? 0 : (rec.plugged || !rec.holes.length ? 5 : 0) + (rec.rehab ? 4 : 0) + (rec.waste ? 3 : 0) + (rec.baseline ? 3 : 0);
  const community = (rec.meetingBeforeField ? 5 : rec.meeting ? 2 : 0) + (rec.reportBack ? 5 : 0);
  const parts = { interpretation: Math.round(inter), grade: band, decision, budget, environment: env, community };
  const score = Math.max(0, Math.min(100, Object.values(parts).reduce((s, v) => s + v, 0)));
  const stars = score >= 85 ? 3 : score >= 65 ? 2 : score >= 40 ? 1 : 0;
  return { score, stars, parts, right, skill: equipmentSkill(w, rec) };
}
/** Skill: equipment selection (world bible 0e0). Right survey and drill method for the ground. */
export function equipmentSkill(w: World, rec: Record_) {
  const marks: number[] = [];
  marks.push(rec.surveys.includes('geomap') ? 1 : 0);
  marks.push(rec.surveys.includes('drone_mag') ? 1 : 0.4);
  if (!rec.holes.length) marks.push(0, 0); // no drilling: the key equipment choice was never made
  let firstCoreOnOre = false;
  for (const h of rec.holes) {
    const broken = inBrokenGround(w, h.cell), oreCell = w.grade[h.cell] >= w.M.economicGrade;
    if (broken) marks.push(h.method === 'diamond' ? 1 : 0.3);
    else if (h.method === 'rc') marks.push(1);
    else if (oreCell && !firstCoreOnOre) { firstCoreOnOre = true; marks.push(1); } else marks.push(0.6);
  }
  return Math.round((100 * marks.reduce((s, v) => s + v, 0)) / marks.length);
}
