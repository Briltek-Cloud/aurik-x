// Exploration stage (world bible 9a): find a hidden gold deposit on a limited budget.
// Licence & community → surveys → field sampling → drilling → interpretation → clean-up → report.
// The ground comes from the procedural engine (gen.ts); this file is the 3D view and the UI.
import * as THREE from 'three';
import { theme, flags, stages } from '../core/data';
import { pickQuality, isLocalDev, params } from '../core/quality';
import { createStage } from '../render/stage';
import { sendToParent, makeQueue } from '../ui/bridge';
import { saveLocal } from '../systems/progress';
import { showInduction, hookOf } from '../ui/induction';
import type { Progress } from '../sim/progress';
import { generate, makeCode, parseCode, cellLabel, soilResult, rockResult, drillResult, scoreShift, inBrokenGround, BANDS, makeRandom, type Diff, type World, type Decision, type Interval } from './gen';
import { EXPLORE_CSS } from './style';

type Ctx = { member: { id: string; name?: string; plan?: string }; progress: Progress; locked: (f: string) => boolean; version: string; mineral: string; code?: string | null };
const $ = (id: string) => document.getElementById(id)!;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const Q = makeQueue('aurikx.resultQueue', 50);

// ---------- small sounds (no voice lines: owner asked for prompts and simple sounds for now) ----------
let ac: AudioContext | null = null;
function beep(f = 660, d = 0.08, type: OscillatorType = 'sine', vol = 0.05) {
  try { ac ??= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.value = vol; g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch { /* no audio */ }
}
const sfx = { tap: () => beep(880, 0.05), pay: () => { beep(520, 0.06); setTimeout(() => beep(780, 0.08), 60); }, warn: () => beep(220, 0.25, 'square', 0.03), drill: () => beep(110, 0.4, 'sawtooth', 0.025), good: () => { beep(660, 0.1); setTimeout(() => beep(880, 0.1), 90); setTimeout(() => beep(1320, 0.16), 180); } };

export function bootExplore(ctx: Ctx) {
  const style = document.createElement('style'); style.textContent = EXPLORE_CSS; document.head.appendChild(style);
  document.title = 'Aurik · Exploration · Gold';
  ['home', 'intro'].forEach((id) => $(id).classList.remove('on'));
  document.querySelectorAll('.top, #pad, .rot, #act, .snd, #coach, #tut, #way, #wayTxt, #panel, #tags').forEach((e) => ((e as HTMLElement).style.display = 'none'));
  const root = document.createElement('div'); root.id = 'xp'; document.body.appendChild(root);
  const ex = ((ctx.progress as any).explore ??= { plays: 0, best: {} as Record<string, number>, skillBest: 0, last: '' });

  // ---------- start card: the loading page (hook in bold), difficulty and shift code ----------
  const stageTitle = stages.list.find((s) => s.id === 'find')?.title ?? 'Exploration';
  root.innerHTML = `<div class="ov on" id="xStart"><div class="card">
    <button class="back" id="xHome">← All stages</button>
    <p class="xbrand">AURIK · ${esc(stageTitle)} · Gold</p><strong class="hook">${esc(hookOf('find'))}</strong>
    <p class="lead">A new block of ground every shift. Get permits, survey, sample and drill, then decide: is there gold worth mining here?</p>
    <p class="lbl">Difficulty</p><div class="pick" id="xDiff"></div>
    <p class="lbl">Shift code <span class="note">(leave empty for new ground, or type a friend's code)</span></p>
    <input id="xCode" maxlength="24" placeholder="AUR-EXP-AU-O-XXXXXX" aria-label="Shift code">
    <p class="note" id="xCodeMsg"></p>
    <button class="go" id="xGo">Start shift</button>
    ${ex.plays ? `<p class="note">Your best: ${Math.max(0, ...Object.values(ex.best as Record<string, number>))}/100 · Equipment skill best: ${ex.skillBest}/100</p>` : ''}
  </div></div>`;
  let diff: Diff = 'operator';
  const dHost = $('xDiff');
  (['starter', 'operator', 'expert'] as Diff[]).forEach((d) => {
    const b = document.createElement('button'); b.type = 'button'; const lock = d === 'expert' && ctx.locked('expert');
    b.textContent = (lock ? '🔒 ' : '') + d[0].toUpperCase() + d.slice(1); b.disabled = lock; if (lock) b.title = 'Members only';
    b.onclick = () => { diff = d; dHost.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b)); sfx.tap(); };
    if (d === diff) b.classList.add('sel'); dHost.appendChild(b);
  });
  $('xHome').onclick = () => location.reload();
  const fromUrl = ctx.code || (isLocalDev ? params.get('code') : null); if (fromUrl) ($('xCode') as HTMLInputElement).value = fromUrl;
  $('xGo').onclick = () => {
    const typed = ($('xCode') as HTMLInputElement).value.trim();
    let code = typed ? parseCode(typed)?.code : makeCode(ctx.mineral, diff);
    if (!code) { $('xCodeMsg').textContent = 'That code is not valid. Check it, or leave it empty for new ground.'; sfx.warn(); return; }
    const p = parseCode(code)!; if (p.diff === 'expert' && ctx.locked('expert')) { $('xCodeMsg').textContent = 'Expert codes are for members.'; return; }
    $('xStart').classList.remove('on');
    showInduction('find', () => startShift(code!));
  };
  (window as any).__ready = true;
  if (isLocalDev && params.get('xauto') === '1') startShift(fromUrl && parseCode(fromUrl) ? parseCode(fromUrl)!.code : 'AUR-EXP-AU-O-7K3F2Q');

  // ---------- the shift ----------
  function startShift(code: string) {
    $('xStart').remove();
    const w = generate(code); const N = w.N; const M = w.M; const rnd = makeRandom(w.seed ^ 0x9e3779b9);
    type Sample = { soil?: { ready: number; ppb: number }; rock?: { ready: number; r: ReturnType<typeof rockResult> } };
    type Hole = { cell: number; method: 'rc' | 'diamond'; ready: number; r: ReturnType<typeof drillResult> };
    const S = {
      spent: 0, day: 0, frac: 0, licence: false, meeting: false, meetingBeforeField: true, fieldStarted: false, baseline: false, crossing: false,
      surveys: new Set<string>(['geomap'].filter(() => false)), samples: new Map<number, Sample>(), holes: [] as Hole[], marked: new Set<number>(),
      band: -1, decision: null as Decision | null, cleanup: new Set<string>(), sacredDisturbed: false, over: false, sel: -1, step: 0,
      layer: 'ground', under: false, known: new Set<string>(w.D.showProblems ? w.problems.map((p) => p.id) : []), rainLost: 0, farmBlocked: false,
    };
    const STEPS = ['Permits', 'Surveys', 'Field', 'Drilling', 'Interpret', 'Clean-up'];

    // ---------- 3D: terrain, trees, camp, pins, drill holes, orebody ----------
    const canvas = $('c') as HTMLCanvasElement; const quality = pickQuality();
    const stage = createStage(canvas, theme, flags, quality, isLocalDev && params.get('xauto') === '1'); stage.setTimeOfDay(10.5);
    const scene = stage.scene, camera = stage.camera; const SIZE = 60, CELL = SIZE / N, HS = 7;
    (scene.fog as THREE.Fog).near = 70; (scene.fog as THREE.Fog).far = 260;
    const hAt = (x: number, z: number) => { // world x,z → height (bilinear over the lattice)
      const gx = Math.max(0, Math.min(N - 0.001, (x + SIZE / 2) / CELL)), gz = Math.max(0, Math.min(N - 0.001, (z + SIZE / 2) / CELL));
      const x0 = Math.floor(gx), z0 = Math.floor(gz), fx = gx - x0, fz = gz - z0, L = w.L, H = w.heights;
      const a = H[z0 * L + x0], b = H[z0 * L + x0 + 1], c = H[(z0 + 1) * L + x0], d = H[(z0 + 1) * L + x0 + 1];
      return ((a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz) * HS;
    };
    const cellCenter = (i: number) => new THREE.Vector3(((i % N) + 0.5) * CELL - SIZE / 2, 0, (Math.floor(i / N) + 0.5) * CELL - SIZE / 2);
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, 120, 120); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), z = pos.getZ(k); const rough = Math.sin(x * 1.7) * Math.cos(z * 1.3) * 0.12 + Math.sin(x * 4.1 + z * 3.3) * 0.05; pos.setY(k, hAt(x, z) + rough); }
    geo.computeVertexNormals();
    const TEX = 768; const tc = document.createElement('canvas'); tc.width = tc.height = TEX; const tg = tc.getContext('2d')!;
    const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const terrainMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0, transparent: true, opacity: 1 });
    const terrain = new THREE.Mesh(geo, terrainMat); terrain.receiveShadow = true; scene.add(terrain);
    // skirt (soil cross-section at the block edge) so the block reads as a 3D slab
    const skirtMat = new THREE.MeshStandardMaterial({ color: '#6b4a2f', roughness: 1, transparent: true, opacity: 1 });
    for (let s = 0; s < 4; s++) {
      const pts: number[] = []; const idx: number[] = []; const seg = 60;
      for (let k = 0; k <= seg; k++) { const t = -SIZE / 2 + (SIZE * k) / seg; const [x, z] = s === 0 ? [t, -SIZE / 2] : s === 1 ? [t, SIZE / 2] : s === 2 ? [-SIZE / 2, t] : [SIZE / 2, t]; pts.push(x, hAt(x, z), z, x, -16, z); if (k < seg) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g2.setIndex(idx); g2.computeVertexNormals();
      scene.add(new THREE.Mesh(g2, skirtMat.clone()).translateY(0)); (scene.children.at(-1) as THREE.Mesh).material = skirtMat; ((scene.children.at(-1) as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide;
    }
    // surrounding savanna plain
    const plain = new THREE.Mesh(new THREE.CircleGeometry(300, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#9a8a55', roughness: 1 })); plain.position.y = -0.2; plain.receiveShadow = true; scene.add(plain);
    // trees (instanced) avoiding river and camp
    const treeN = 140; const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 1, 5), new THREE.MeshStandardMaterial({ color: '#5a4030' }), treeN);
    const crown = new THREE.InstancedMesh(new THREE.SphereGeometry(0.7, 7, 5).scale(1.3, 0.55, 1.3), new THREE.MeshStandardMaterial({ color: '#5f7d3a', roughness: 0.9 }), treeN);
    const m4 = new THREE.Matrix4(); const tr = makeRandom(w.seed + 17); let placed = 0;
    for (let t = 0; t < 600 && placed < treeN; t++) {
      const out = tr() < 0.45; const x = out ? (tr() - 0.5) * 160 : (tr() - 0.5) * (SIZE - 2), z = out ? (tr() - 0.5) * 160 : (tr() - 0.5) * (SIZE - 2);
      if (out && Math.abs(x) < SIZE / 2 + 3 && Math.abs(z) < SIZE / 2 + 3) continue;
      const ci = Math.floor((z + SIZE / 2) / CELL) * N + Math.floor((x + SIZE / 2) / CELL); if (!out && (w.river[ci] || w.sacred[ci])) continue;
      const y = out ? -0.2 : hAt(x, z); const s = 0.7 + tr() * 0.8;
      m4.makeScale(s, s * 1.6, s).setPosition(x, y + 0.8 * s, z); trunk.setMatrixAt(placed, m4); m4.makeScale(s, s, s).setPosition(x, y + 1.6 * s * 1.0 + 0.2, z); crown.setMatrixAt(placed, m4); placed++;
    }
    trunk.count = crown.count = placed; trunk.castShadow = crown.castShadow = true; scene.add(trunk, crown);
    // camp: two tents and a vehicle on the north edge
    const camp = new THREE.Group(); const tentM = new THREE.MeshStandardMaterial({ color: '#E8B23A', roughness: 0.8 });
    for (let k = 0; k < 2; k++) { const tent = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 4), tentM); tent.position.set(k * 3.2, 0.8, 0); tent.rotation.y = Math.PI / 4; tent.castShadow = true; camp.add(tent); }
    const truck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.2), new THREE.MeshStandardMaterial({ color: '#f2efe6', roughness: 0.5 })); truck.position.set(6.5, 0.7, 0); truck.castShadow = true; camp.add(truck);
    camp.position.set(-4, -0.2, -SIZE / 2 - 5); scene.add(camp);
    // sacred grove marker, river water strip
    const water = new THREE.MeshStandardMaterial({ color: '#3F9FD0', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 });
    if (w.riverY.length) {
      const pts: THREE.Vector3[] = []; for (let x = 0; x <= N; x += 0.25) { const ry = w.riverY[Math.min(N - 1, Math.floor(x))]; const X = x * CELL - SIZE / 2, Z = ry * CELL - SIZE / 2; pts.push(new THREE.Vector3(X, hAt(X, Z) + 0.15, Z)); }
      const curve = new THREE.CatmullRomCurve3(pts); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.55, 6), water); tube.scale.y = 0.25; tube.position.y = (pts[0].y * 0.75); scene.add(tube);
    }
    const groups = { pins: new THREE.Group(), holes: new THREE.Group(), ore: new THREE.Group(), marks: new THREE.Group() }; Object.values(groups).forEach((g) => scene.add(g));
    const sel = new THREE.Mesh(new THREE.RingGeometry(CELL * 0.36, CELL * 0.46, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#E8B23A', transparent: true, opacity: 0.95, depthTest: false })); sel.renderOrder = 5; sel.visible = false; scene.add(sel);

    const gradeColor = (g: number) => (g >= 3 ? '#FFC22E' : g >= 1 ? '#E8B23A' : g >= 0.3 ? '#a8865a' : '#6f6a60');
    const ppbColor = (p: number) => (p >= 60 ? '#FFC22E' : p >= 25 ? '#E8B23A' : p >= 10 ? '#b59a62' : '#8c8676');
    function drawMap() {
      const g = tg, px = TEX / N;
      for (let i = 0; i < N * N; i++) {
        const x = (i % N) * px, y = Math.floor(i / N) * px; const h = (w.heights[Math.floor(i / N) * w.L + (i % N)] + w.heights[(Math.floor(i / N) + 1) * w.L + (i % N) + 1]) / 2;
        let c = `hsl(${78 - h * 30},${30 + h * 10}%,${44 - h * 12}%)`;
        if (S.layer === 'rocks' && S.surveys.has('geomap')) c = M.rocks.find((r) => r.id === w.rocks[i])!.color;
        if (S.layer === 'alteration' && S.surveys.has('satellite')) { const a = w.alteration[i]; c = `rgb(${120 + a * 135},${110 + a * 60},${90 - a * 40})`; }
        if (S.layer === 'mag' && S.surveys.has('drone_mag')) { const m = w.mag[i]; c = `hsl(${240 - m * 240},70%,${35 + m * 20}%)`; }
        g.fillStyle = c; g.fillRect(x, y, px + 1, px + 1);
      }
      // texture noise for a natural ground look
      if (S.layer === 'ground') { const r2 = makeRandom(3); for (let k = 0; k < 2600; k++) { g.fillStyle = r2() < 0.5 ? '#0000000f' : '#ffffff0c'; g.fillRect(r2() * TEX, r2() * TEX, 3 + r2() * 6, 3 + r2() * 6); } }
      // known features
      for (let i = 0; i < N * N; i++) {
        const x = (i % N) * px, y = Math.floor(i / N) * px;
        if (w.steep[i]) { g.strokeStyle = '#00000035'; g.lineWidth = 2; for (let k = -px; k < px; k += 10) { g.beginPath(); g.moveTo(x + k, y + px); g.lineTo(x + k + px, y); g.stroke(); } }
        if (S.meeting && w.farm[i]) { g.fillStyle = '#d9c27a66'; g.fillRect(x, y, px, px); g.strokeStyle = '#8A6410'; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, px - 6, px - 6); }
        if (S.meeting && w.sacred[i]) { g.fillStyle = '#F08A3C55'; g.fillRect(x, y, px, px); g.strokeStyle = '#F08A3C'; g.lineWidth = 4; g.setLineDash([8, 6]); g.strokeRect(x + 4, y + 4, px - 8, px - 8); g.setLineDash([]); }
        if (S.marked.has(i)) { g.fillStyle = '#FFC22E55'; g.fillRect(x, y, px, px); g.strokeStyle = '#FFC22E'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, px - 4, px - 4); }
      }
      // grid and labels
      g.strokeStyle = '#ffffff30'; g.lineWidth = 1; for (let k = 0; k <= N; k++) { g.beginPath(); g.moveTo(k * px, 0); g.lineTo(k * px, TEX); g.moveTo(0, k * px); g.lineTo(TEX, k * px); g.stroke(); }
      g.fillStyle = '#ffffffcc'; g.font = '600 14px Inter,Arial'; for (let k = 0; k < N; k++) { g.fillText(String.fromCharCode(65 + k), k * px + 4, 15); g.fillText(String(k + 1), 3, k * px + px - 5); }
      tex.needsUpdate = true;
    }
    // pins and holes
    const pinGeo = new THREE.SphereGeometry(0.32, 10, 8), stickGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.1, 5);
    function drawPins() {
      groups.pins.clear();
      S.samples.forEach((s, i) => {
        const c = cellCenter(i); const y = hAt(c.x, c.z); const rs = s.soil && s.soil.ready <= S.day ? s.soil.ppb : null; const rr = s.rock && s.rock.ready <= S.day ? s.rock.r : null;
        const col = rs != null ? ppbColor(rs) : rr?.ppb != null ? ppbColor(rr.ppb) : '#ffffff';
        const pin = new THREE.Mesh(pinGeo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: rs != null && rs >= 25 ? 0.6 : 0.1 })); pin.position.set(c.x + (s.rock ? 0.6 : 0), y + 1.2, c.z); groups.pins.add(pin);
        const st = new THREE.Mesh(stickGeo, new THREE.MeshStandardMaterial({ color: '#ddd' })); st.position.set(pin.position.x, y + 0.55, c.z); groups.pins.add(st);
      });
      groups.holes.clear();
      for (const h of S.holes) {
        const c = cellCenter(h.cell); const y = hAt(c.x, c.z); const k = 0.16; // 10 m per 1.6 units underground
        const rig = new THREE.Group(); const mast = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 0.25), new THREE.MeshStandardMaterial({ color: h.method === 'diamond' ? '#E8B23A' : '#d94f2b' })); mast.position.y = 1.6; mast.rotation.z = 0.12;
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.9), new THREE.MeshStandardMaterial({ color: '#3a3a36' })); base.position.y = 0.25; rig.add(mast, base); rig.position.set(c.x, y, c.z); rig.visible = h.ready > S.day; groups.holes.add(rig);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 10), new THREE.MeshStandardMaterial({ color: h.method === 'diamond' ? '#E8B23A' : '#d94f2b' })); collar.position.set(c.x, y + 0.1, c.z); groups.holes.add(collar);
        if (h.ready <= S.day) {
          const ints = h.r.lost ? [{ from: 0, to: h.r.lostAt!, grade: 0.01 }] : h.r.intervals;
          for (const it of ints) { const len = (it.to - it.from) * k; const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, len, 6), new THREE.MeshStandardMaterial({ color: gradeColor(it.grade), emissive: it.grade >= 1 ? '#FFC22E' : '#000', emissiveIntensity: it.grade >= 1 ? 0.5 : 0 })); seg.position.set(c.x, y - it.from * k - len / 2, c.z); seg.visible = S.under; seg.userData.under = true; groups.holes.add(seg); }
        }
      }
      groups.holes.children.forEach((o) => { if (o.userData.under) o.visible = S.under; });
    }
    function revealOre() {
      groups.ore.clear(); const mat = new THREE.MeshStandardMaterial({ color: '#FFC22E', emissive: '#c48a1e', emissiveIntensity: 0.5, transparent: true, opacity: 0.85, metalness: 0.6, roughness: 0.3 });
      for (const i of w.ore) { const c = cellCenter(i); const y = hAt(c.x, c.z); const k = 0.16; const top = w.oreTop[i] * k, th = w.oreThick[i] * k; const b = new THREE.Mesh(new THREE.BoxGeometry(CELL * 0.92, th, CELL * 0.92), mat); b.position.set(c.x, y - top - th / 2, c.z); groups.ore.add(b); }
    }

    // ---------- camera: orbit with drag, zoom with wheel or pinch; tap selects a square ----------
    const cam = { yaw: -0.6, pitch: 0.82, dist: innerWidth < 760 ? 100 : 66, target: new THREE.Vector3(innerWidth < 760 ? 0 : -8, 0, innerWidth < 760 ? 14 : 2) };
    const placeCam = () => { const d = cam.dist; camera.position.set(cam.target.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * d, cam.target.y + Math.sin(cam.pitch) * d, cam.target.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * d); camera.lookAt(cam.target); };
    const ptrs = new Map<number, { x: number; y: number }>(); let moved = 0, pinch = 0;
    canvas.style.touchAction = 'none';
    canvas.onpointerdown = (e) => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; canvas.setPointerCapture(e.pointerId); };
    canvas.onpointermove = (e) => {
      const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) cam.dist = Math.max(30, Math.min(140, cam.dist * (pinch / d))); pinch = d; return; }
      cam.yaw -= dx * 0.006; cam.pitch = Math.max(0.2, Math.min(1.35, cam.pitch + dy * 0.004));
    };
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    canvas.onpointerup = (e) => {
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (moved > 8) return;
      ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObject(terrain)[0]; if (!hit) return;
      const cx = Math.floor((hit.point.x + SIZE / 2) / CELL), cz = Math.floor((hit.point.z + SIZE / 2) / CELL); if (cx < 0 || cz < 0 || cx >= N || cz >= N) return;
      pickCell(cz * N + cx);
    };
    canvas.onwheel = (e) => { cam.dist = Math.max(30, Math.min(140, cam.dist * (1 + Math.sign(e.deltaY) * 0.08))); e.preventDefault(); };

    // ---------- UI ----------
    root.insertAdjacentHTML('beforeend', `
      <div id="xTop"><div class="xchip brand"><b>AURIK</b><span>Exploration · Gold</span></div>
        <div class="xchip"><span>Budget left</span><b id="xBudget"></b></div><div class="xchip"><span>Day</span><b id="xDay"></b></div>
        <div class="xchip"><span>Weather</span><b id="xWx"></b></div><button class="xchip code" id="xCodeBtn" title="Copy shift code"><span>Shift code</span><b>${code}</b></button></div>
      <div id="xSide"><div id="xTabs"></div><div id="xBody"></div><div id="xCell"></div></div>
      <div id="xLayers"></div>
      <div id="xToast"></div>
      <div class="ov" id="xEvent"><div class="card"><span id="xEvTag"></span><h1 id="xEvTitle" style="font-size:24px;letter-spacing:0"></h1><div id="xEvBody"></div><button class="go" id="xEvOk">OK</button></div></div>
      <div class="ov" id="xReport"><div class="card wide"><div id="xRep"></div></div></div>`);
    $('xCodeBtn').onclick = () => { navigator.clipboard?.writeText(code).then(() => toast('Shift code copied. Send it to a friend to play the same ground.'), () => toast(code)); };
    let toastT = 0; function toast(t: string, warn = false) { const el = $('xToast'); el.textContent = t; el.className = 'on' + (warn ? ' warn' : ''); clearTimeout(toastT); toastT = window.setTimeout(() => (el.className = ''), 3800); if (warn) sfx.warn(); }
    let evDone: (() => void) | null = null;
    function event(tag: string, title: string, html: string, then?: () => void) { $('xEvTag').textContent = tag; $('xEvTitle').textContent = title; $('xEvBody').innerHTML = html; $('xEvent').classList.add('on'); evDone = then ?? null; }
    $('xEvOk').onclick = () => { $('xEvent').classList.remove('on'); const f = evDone; evDone = null; f?.(); };
    const problem = (id: string) => w.problems.find((p) => p.id === id);
    function meet(id: string) { const p = problem(id); if (!p || S.known.has(id)) return; S.known.add(id); sfx.warn(); event('New challenge', p.label, `<p>${esc(p.text)}</p>`); }

    const left = () => w.budget - S.spent; const daysLeft = () => w.days - S.day;
    function pay(cost: number) { if (cost > left() + 0.01) { toast(`Not enough budget: this costs ${money(cost)}, you have ${money(left())}.`, true); return false; } S.spent += cost; if (cost) sfx.pay(); return true; }
    function work(days: number, outdoor: boolean) {
      let done = 0; while (done < days) { if (S.day >= w.days) break; S.day++; if (outdoor && w.rainy[S.day]) { S.rainLost++; meet('rain'); continue; } done++; }
      if (S.day >= w.days) { toast('Time is up. Finish your interpretation and submit the report.', true); S.step = Math.max(S.step, 4); }
      return done === days;
    }
    const canField = (i: number, drilling = false) => {
      if (!S.licence) { toast('Get the exploration licence first (Permits).', true); S.step = 0; return false; }
      if (S.day >= w.days) { toast('No field days left.', true); return false; }
      if (w.river[i] && drilling) { toast('You cannot drill in the river. Pick a square on the bank.', true); return false; }
      if (w.riverSide[i] !== w.startSide && w.riverY.length && !S.crossing) { meet('river'); toast('That square is across the river. Build a crossing first (Permits).', true); return false; }
      if (w.sacred[i] && S.meeting) { toast('This is a sacred site. It must not be disturbed.', true); return false; }
      if (w.farm[i] && !S.meeting) { meet('objection'); S.meetingBeforeField = false; work(2, false); toast('A family farms this land and stopped your team: 2 days lost. Hold the community meeting to agree access.', true); return false; }
      if (!S.meeting) S.meetingBeforeField = false;
      if (w.sacred[i] && !S.meeting) { S.sacredDisturbed = true; meet('sacred'); event('Community', 'You disturbed a sacred site', '<p>Elders stop the work. Meeting the community first would have shown you where it is. This costs your community and environment score.</p>'); }
      S.fieldStarted = true; return true;
    };
    function sampleCost(kind: 'soil' | 'rock') { return M.sampling[kind].cost; }
    function takeSample(i: number, kind: 'soil' | 'rock', quiet = false) {
      const s = S.samples.get(i) ?? {}; if (s[kind]) { if (!quiet) toast('Already sampled here.'); return false; }
      if (!canField(i)) return false; if (!pay(sampleCost(kind))) return false;
      S.frac += 1 / M.sampling[kind].perDay; if (S.frac >= 1) { S.frac -= 1; work(1, true); }
      const ready = S.day + M.sampling[kind].labDays + w.labDays + (S.frac > 0 ? 1 : 0);
      if (w.labDays) meet('lab_delay');
      if (kind === 'soil') s.soil = { ready, ppb: soilResult(w, i, rnd) }; else s.rock = { ready, r: rockResult(w, i, rnd) };
      S.samples.set(i, s); return true;
    }
    function drill(i: number, method: 'rc' | 'diamond') {
      if (S.holes.some((h) => h.cell === i)) { toast('There is already a hole in this square.'); return; }
      if (!canField(i, true)) return; const D = M.drilling[method]; const steep = w.steep[i];
      if (steep) meet('steep');
      const cost = D.cost * (steep ? 1.5 : 1); if (!pay(cost)) return; sfx.drill();
      work(D.days + (steep ? 1 : 0), true); const r = drillResult(w, i, method, rnd);
      if (r.lost) { meet('broken_ground'); toast(`Hole lost at ${r.lostAt} m in broken ground. Diamond core copes better here.`, true); }
      S.holes.push({ cell: i, method, ready: S.day + 2 + w.labDays, r }); if (w.labDays) meet('lab_delay');
    }

    function pickCell(i: number) {
      sfx.tap(); S.sel = i; const c = cellCenter(i); sel.position.set(c.x, hAt(c.x, c.z) + 0.25, c.z); sel.visible = true;
      if (S.step === 4 && !S.over) { if (S.marked.has(i)) S.marked.delete(i); else S.marked.add(i); drawMap(); }
      render();
    }

    // ----- panel content per step -----
    const btn = (id: string, label: string, sub = '', disabled = false, cls = 'xbtn') => `<button class="${cls}" data-a="${id}" ${disabled ? 'disabled' : ''}><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
    const hint = (t: string) => (w.D.hints ? `<p class="xhint">Tip: ${esc(t)}</p>` : '');
    function body() {
      const st = S.step;
      if (S.over) return '<p>Shift over. See your report.</p>';
      if (st === 0) return `<h3>Permits and community</h3>
        ${btn('licence', S.licence ? '✓ Exploration licence granted' : 'Apply for exploration licence', S.licence ? '' : `${money(M.licence.cost)} · ${M.licence.days}${w.licenceDelay && S.known.has('licence_delay') ? '+' + w.licenceDelay : ''} days`, S.licence)}
        ${btn('meeting', S.meeting ? '✓ Community meeting held' : 'Hold a community meeting', S.meeting ? 'Farms and sacred sites are on your map' : `${money(M.community.cost)} · 1 day · shows farms and sacred sites`, S.meeting)}
        ${btn('baseline', S.baseline ? '✓ Environmental baseline done' : 'Environmental baseline study', S.baseline ? '' : `${money(M.baseline.cost)} · 1 day · record water, soil and plants before you work`, S.baseline)}
        ${w.riverY.length && S.known.has('river') ? btn('crossing', S.crossing ? '✓ River crossing built' : 'Build a river crossing', S.crossing ? '' : '$4,000 · 1 day', S.crossing) : ''}
        ${hint('Meet the community before any field work. It is fair, and it saves days later.')}`;
      if (st === 1) return `<h3>Surveys from above</h3>${M.surveys.map((s) => btn('survey:' + s.id, (S.surveys.has(s.id) ? '✓ ' : '') + s.label, S.surveys.has(s.id) ? 'Bought · see the map layers' : `${s.cost ? money(s.cost) : 'Free'}${s.days ? ` · ${s.days} day` : ''} · ${s.text}`, S.surveys.has(s.id))).join('')}
        ${hint('Gold here sits in greenstone along a shear zone. Drone magnetics shows the shear as a low (blue) line.')}`;
      if (st === 2) return `<h3>Sampling on foot</h3><p class="note">Tap a square on the map, then sample it. Results come back from the lab in ${M.sampling.soil.labDays}${S.known.has('lab_delay') ? '+' + w.labDays : ''} days.</p>
        ${S.sel >= 0 ? `${btn('soil', 'Soil sample at ' + cellLabel(S.sel, N), money(sampleCost('soil')))}${btn('rock', 'Rock chip sample at ' + cellLabel(S.sel, N), money(sampleCost('rock')))}${btn('soilRow', 'Soil line across row ' + (Math.floor(S.sel / N) + 1), `${N} samples · ${money(N * sampleCost('soil'))}`)}${btn('soilCol', 'Soil line down column ' + String.fromCharCode(65 + (S.sel % N)), `${N} samples · ${money(N * sampleCost('soil'))}`)}` : '<p class="xhint">Tap a square to sample it.</p>'}
        ${btn('wait', 'Wait one day for results', '', false, 'xbtn ghosty')}
        ${hint('Run soil lines across the shear zone (across the blue magnetic low). High numbers (gold pins) show where gold may be.')}`;
      if (st === 3) return `<h3>Drilling</h3><p class="note">Tap a square, then choose the rig. Assays return 2${S.known.has('lab_delay') ? '+' + w.labDays : ''} days after the hole.</p>
        ${S.sel >= 0 ? `${btn('rc', 'RC hole at ' + cellLabel(S.sel, N), `${money(M.drilling.rc.cost * (w.steep[S.sel] ? 1.5 : 1))} · ${M.drilling.rc.days + (w.steep[S.sel] ? 1 : 0)} day · ${M.drilling.rc.text}`)}${btn('diamond', 'Diamond core at ' + cellLabel(S.sel, N), `${money(M.drilling.diamond.cost * (w.steep[S.sel] ? 1.5 : 1))} · ${M.drilling.diamond.days + (w.steep[S.sel] ? 1 : 0)} days · ${M.drilling.diamond.text}`)}` : '<p class="xhint">Tap a square to drill it.</p>'}
        ${btn('wait', 'Wait one day for assays', '', false, 'xbtn ghosty')}${btn('under', S.under ? 'Hide underground view' : 'Show underground view', 'See your drill holes below the surface', false, 'xbtn ghosty')}
        ${hint('Drill where soil results are highest, along the structure. Use RC for most holes; one diamond hole shows the veins.')}`;
      if (st === 4) return `<h3>Interpret</h3><p class="note">Tap squares to mark where you think the ore body is (${S.marked.size} marked). Then choose its grade and your decision.</p>
        <p class="lbl">Average grade of the ore</p><div class="pick wrap">${BANDS.map((b, k) => `<button data-a="band:${k}" class="${S.band === k ? 'sel' : ''}">${b}</button>`).join('')}</div>
        <p class="lbl">Your decision</p><div class="pick wrap col">
          <button data-a="dec:study" class="${S.decision === 'study' ? 'sel' : ''}">It pays: go to a resource study</button>
          <button data-a="dec:drill_more" class="${S.decision === 'drill_more' ? 'sel' : ''}">Not sure yet: drill more next season</button>
          <button data-a="dec:walk" class="${S.decision === 'walk' ? 'sel' : ''}">No economic gold: walk away</button></div>
        ${btn('clear', 'Clear my marks', '', !S.marked.size, 'xbtn ghosty')}
        ${hint('Mark the squares where your holes hit above 1.5 g/t, and the ground between them along the structure.')}`;
      const plugCost = S.holes.length * 400;
      return `<h3>Clean-up and report</h3>
        ${M.cleanup.map((c) => { const cost = c.perHole ? plugCost : c.cost; return `<label class="tog"><input type="checkbox" data-c="${c.id}" ${S.cleanup.has(c.id) ? 'checked' : ''}> ${esc(c.label)} <span class="note">${cost ? money(cost) : 'Free'}</span></label>`; }).join('')}
        <button class="go" data-a="submit" ${S.band < 0 || !S.decision ? 'disabled' : ''}>Submit report</button>
        ${S.band < 0 || !S.decision ? '<p class="note">Pick the grade and your decision in Interpret first.</p>' : ''}
        ${hint('Leave the land as you found it: plug holes, restore pads, remove waste and report back to the community.')}`;
    }
    function cellInfo() {
      if (S.sel < 0) return '<p class="note">Tap any square on the map to see what you know about it.</p>';
      const i = S.sel; const rows: string[] = []; const s = S.samples.get(i);
      if (S.surveys.has('geomap')) rows.push(`<div><span>Rock</span><b>${esc(M.rocks.find((r) => r.id === w.rocks[i])!.label)}</b></div>`);
      if (S.surveys.has('satellite')) rows.push(`<div><span>Alteration</span><b>${w.alteration[i] > 0.55 ? 'Strong' : w.alteration[i] > 0.3 ? 'Weak' : 'None'}</b></div>`);
      if (S.surveys.has('drone_mag')) rows.push(`<div><span>Magnetics</span><b>${w.mag[i] < 0.35 ? 'Low (shear?)' : w.mag[i] > 0.7 ? 'High' : 'Normal'}</b></div>`);
      if (s?.soil) rows.push(`<div><span>Soil</span><b>${s.soil.ready <= S.day ? s.soil.ppb + ' ppb Au' : 'At the lab (day ' + s.soil.ready + ')'}</b></div>`);
      if (s?.rock) rows.push(`<div><span>Rock chip</span><b>${s.rock.ready <= S.day ? `${esc(M.rocks.find((r) => r.id === s.rock!.r.rock)!.label.split(' (')[0])}${s.rock.r.ppb != null ? ' · ' + s.rock.r.ppb + ' ppb' : ' · no outcrop'}${s.rock.r.vein ? ' · quartz veins' : ''}` : 'At the lab (day ' + s.rock.ready + ')'}</b></div>`);
      const h = S.holes.find((x) => x.cell === i);
      let holeHtml = '';
      if (h) {
        if (h.ready > S.day) holeHtml = `<p class="note">${h.method === 'rc' ? 'RC' : 'Diamond'} hole: assays due day ${h.ready}.</p>`;
        else if (h.r.lost) holeHtml = `<p class="note">${h.method === 'rc' ? 'RC' : 'Diamond'} hole lost at ${h.r.lostAt} m.</p>`;
        else holeHtml = `<p class="lbl">${h.method === 'rc' ? 'RC' : 'Diamond'} hole · best: ${h.r.best ? esc(h.r.best) : 'no gold above 0.5 g/t'}</p><div class="xlog">${h.r.intervals.map((it: Interval) => `<i style="height:${Math.min(100, 8 + it.grade * 14)}%;background:${gradeColor(it.grade)}" title="${it.from}–${it.to} m: ${it.grade} g/t"></i>`).join('')}</div><p class="note">0 m ← depth → ${h.r.intervals.at(-1)?.to ?? 0} m${h.method === 'diamond' ? ` · ${h.r.veins} quartz vein sets seen in the core` : ''}</p>`;
      }
      const tags = [w.steep[i] ? 'Steep' : '', w.river[i] ? 'River' : '', S.meeting && w.farm[i] ? 'Farmland (access agreed)' : '', S.meeting && w.sacred[i] ? 'Sacred site: keep out' : '', S.marked.has(i) ? 'Marked as ore' : ''].filter(Boolean);
      return `<h4>Square ${cellLabel(i, N)}</h4>${tags.length ? `<p class="xtags">${tags.map((t) => `<em>${t}</em>`).join('')}</p>` : ''}<div class="grid">${rows.join('') || '<div><span>Nothing known yet</span><b>Buy surveys or sample</b></div>'}</div>${holeHtml}`;
    }
    function layers() {
      const L = [['ground', 'Ground', true], ['rocks', 'Rocks', S.surveys.has('geomap')], ['alteration', 'Satellite', S.surveys.has('satellite')], ['mag', 'Magnetics', S.surveys.has('drone_mag')]] as const;
      return L.map(([id, label, ok]) => `<button data-l="${id}" class="${S.layer === id ? 'sel' : ''}" ${ok ? '' : 'disabled'}>${ok ? '' : '🔒 '}${label}</button>`).join('') + `<button data-l="under" class="${S.under ? 'sel' : ''}">Underground</button>`;
    }
    function render() {
      $('xBudget').textContent = money(left()); $('xBudget').parentElement!.classList.toggle('warn', left() < w.budget * 0.15);
      $('xDay').textContent = `${S.day} / ${w.days}`; $('xDay').parentElement!.classList.toggle('warn', daysLeft() <= 3);
      $('xWx').textContent = w.rainy[S.day + 1] && S.known.has('rain') ? 'Rain tomorrow' : 'Dry';
      $('xTabs').innerHTML = STEPS.map((s, k) => `<button data-t="${k}" class="${S.step === k ? 'sel' : ''}">${k + 1}. ${s}</button>`).join('');
      $('xBody').innerHTML = body(); $('xCell').innerHTML = cellInfo(); $('xLayers').innerHTML = layers();
      const unknown = w.problems.length - [...S.known].filter((id) => problem(id)).length;
      $('xTabs').insertAdjacentHTML('beforeend', `<span class="xchal">${S.known.size ? 'Challenges: ' + [...S.known].map((id) => problem(id)?.label).filter(Boolean).join(', ') : ''}${unknown > 0 ? `${S.known.size ? ' · ' : ''}${unknown} hidden` : ''}</span>`);
      drawPins();
    }
    $('xSide').onclick = (e) => {
      const t = (e.target as HTMLElement).closest('button'); if (!t || t.disabled) return;
      if (t.dataset.t) { S.step = +t.dataset.t; sfx.tap(); if (S.step === 4) { S.under = false; } return render(); }
      const a = t.dataset.a; if (!a || S.over) return; const i = S.sel;
      if (a === 'licence' && pay(M.licence.cost)) { if (w.licenceDelay) meet('licence_delay'); work(M.licence.days + w.licenceDelay, false); S.licence = true; toast('Licence granted. You may now work on the ground.'); }
      else if (a === 'meeting' && pay(M.community.cost)) { work(M.community.days, false); S.meeting = true; if (w.farm.some(Boolean)) meet('objection'); if (w.sacred.some(Boolean)) meet('sacred'); toast('Meeting held. Farmland and sacred sites are now on your map.'); drawMap(); }
      else if (a === 'baseline' && pay(M.baseline.cost)) { work(1, true); S.baseline = true; toast('Baseline recorded: water, soil and plants before work.'); }
      else if (a === 'crossing' && pay(4000)) { work(1, true); S.crossing = true; toast('River crossing built.'); }
      else if (a.startsWith('survey:')) { const sv = M.surveys.find((s) => 'survey:' + s.id === a)!; if (sv.id !== 'geomap' && !S.licence && sv.id === 'drone_mag') { toast('Drone flights need the licence first.', true); } else if (pay(sv.cost)) { if (sv.days) work(sv.days, true); S.surveys.add(sv.id); S.layer = sv.layer === 'rocks' ? 'rocks' : sv.layer; drawMap(); toast(`${sv.label} added. Switch map layers at the bottom.`); } }
      else if ((a === 'soil' || a === 'rock') && i >= 0) { if (takeSample(i, a)) toast(`${a === 'soil' ? 'Soil' : 'Rock chip'} sample taken at ${cellLabel(i, N)}.`); }
      else if ((a === 'soilRow' || a === 'soilCol') && i >= 0) { let n = 0; for (let k = 0; k < N; k++) { const c = a === 'soilRow' ? Math.floor(i / N) * N + k : k * N + (i % N); if (w.sacred[c] && S.meeting) continue; if (S.samples.get(c)?.soil) continue; if (!takeSample(c, 'soil', true)) break; n++; } if (n) toast(`${n} soil samples taken.`); }
      else if (a === 'wait') { work(1, false); toast(`Day ${S.day}.`); }
      else if ((a === 'rc' || a === 'diamond') && i >= 0) drill(i, a);
      else if (a === 'under') { S.under = !S.under; terrainMat.opacity = S.under ? 0.35 : 1; }
      else if (a.startsWith('band:')) S.band = +a.slice(5);
      else if (a.startsWith('dec:')) S.decision = a.slice(4) as Decision;
      else if (a === 'clear') { S.marked.clear(); drawMap(); }
      else if (a === 'submit') return submit();
      render();
    };
    $('xSide').onchange = (e) => { const cb = e.target as HTMLInputElement; if (cb.dataset.c) { if (cb.checked) S.cleanup.add(cb.dataset.c); else S.cleanup.delete(cb.dataset.c); } };
    $('xLayers').onclick = (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b || b.disabled) return; const l = b.dataset.l!; if (l === 'under') { S.under = !S.under; terrainMat.opacity = S.under ? 0.35 : 1; } else S.layer = l; sfx.tap(); drawMap(); render(); };

    function submit() {
      const plugCost = S.holes.length * 400; let cost = 0;
      for (const c of M.cleanup) if (S.cleanup.has(c.id)) cost += c.perHole ? plugCost : c.cost;
      if (cost > left()) { toast(`Clean-up costs ${money(cost)} but only ${money(left())} is left. Untick something.`, true); return; }
      S.spent += cost; S.over = true;
      const rec = { spent: S.spent, licence: S.licence, meetingBeforeField: S.meeting && S.meetingBeforeField, meeting: S.meeting, baseline: S.baseline, reportBack: S.cleanup.has('report'), holes: S.holes.map((h) => ({ cell: h.cell, method: h.method })), plugged: S.cleanup.has('plug'), rehab: S.cleanup.has('rehab'), waste: S.cleanup.has('waste'), sacredDisturbed: S.sacredDisturbed, surveys: [...S.surveys] };
      const sc = scoreShift(w, { cells: [...S.marked], band: S.band, decision: S.decision! }, rec);
      revealOre(); S.under = true; terrainMat.opacity = 0.3; skirtMat.opacity = 0.5; groups.holes.children.forEach((o) => { if (o.userData.under) o.visible = true; }); sfx.good();
      const key = `explore-${w.mineral}/${w.diff}`; const prevBest = ex.best[key] ?? 0, prevSkill = ex.skillBest;
      ex.plays++; ex.best[key] = Math.max(prevBest, sc.score); ex.skillBest = Math.max(prevSkill, sc.skill); ex.last = code; ctx.progress.shifts++;
      const result = { scenario: `explore-${w.mineral}`, stage: 'find', mineral: w.mineral, code, difficulty: w.diff, version: ctx.version, config: 'repo', date: new Date().toISOString(), score: sc.score, stars: sc.stars, parts: sc.parts, skill: { id: 'equipment-selection', score: sc.skill }, safe: !S.sacredDisturbed, tutorial: false, recovery: 0, gold: 0, faults: [] };
      if (!(isLocalDev && params.get('xauto') === '1')) { saveLocal(ctx.progress); sendToParent('aurikx-result', { result, progress: ctx.progress }, 'aurikx-result-saved').then((ok) => { if (!ok) Q.push(result as any); }); }
      const P = sc.parts; const truthTxt = w.ore.length ? `There was an ore body of ${w.ore.length} squares averaging ${BANDS[w.trueBand]}. The right call: resource study.` : 'There was no economic gold in this block. The right call: walk away.';
      const stars = '★'.repeat(sc.stars) + '☆'.repeat(3 - sc.stars);
      $('xRep').innerHTML = `<p class="xbrand">AURIK · Exploration report</p><strong class="hook">${esc(hookOf('find'))}</strong>
        <h1 style="font-size:30px;letter-spacing:0">${stars} · ${sc.score}/100 ${sc.score > prevBest && prevBest ? '<span class="pb">New best!</span>' : ''}</h1>
        <p>${esc(truthTxt)}</p>
        <div class="grid">
          <div><span>Interpretation (40)</span><b>${P.interpretation}</b></div><div><span>Grade call (10)</span><b>${P.grade}</b></div>
          <div><span>Decision (15)</span><b>${P.decision}</b></div><div><span>Budget (10)</span><b>${P.budget}</b></div>
          <div><span>Safety and environment (15)</span><b>${P.environment}</b></div><div><span>Community (10)</span><b>${P.community}</b></div></div>
        <div class="xskill"><span>SKILL · Equipment selection</span><b>${sc.skill}/100</b><em>${esc(hookOf('skill') || 'Try to beat your own design.')}</em><small>Your best: ${Math.max(prevSkill, sc.skill)}/100${sc.skill > prevSkill && prevSkill ? ' · new best' : ''}</small></div>
        <p class="note">Spent ${money(S.spent)} of ${money(w.budget)} · ${S.day} of ${w.days} days · ${S.holes.length} holes · ${S.samples.size} squares sampled${S.rainLost ? ` · ${S.rainLost} days lost to rain` : ''}</p>
        <p class="note">Challenges this shift: ${w.problems.map((p) => esc(p.label)).join(', ') || 'none'}</p>
        <p class="note">Shift code <b>${code}</b>: anyone who types it gets the same ground.</p>
        <button class="go" id="xNew">New ground</button><button class="ghost" id="xSame">Replay this code (beat your score)</button><button class="ghost" id="xCopy">Copy shift code</button><button class="ghost" id="xLook">Look at the ore body</button><button class="ghost" id="xBack">All stages</button>`;
      $('xReport').classList.add('on');
      const again = (c: string | null) => { try { localStorage.setItem('aurik.next', JSON.stringify({ stage: 'find', mineral: w.mineral, code: c })); } catch { /* */ } location.reload(); };
      $('xNew').onclick = () => again(null); $('xSame').onclick = () => again(code); $('xBack').onclick = () => location.reload();
      $('xCopy').onclick = () => navigator.clipboard?.writeText(code).then(() => toast('Copied.'));
      $('xLook').onclick = () => { $('xReport').classList.remove('on'); toast('Drag to look around. Gold blocks show the real ore body.'); $('xSide').insertAdjacentHTML('afterbegin', '<button class="go" id="xRepBack" style="margin:0 0 10px">Back to the report</button>'); $('xRepBack').onclick = () => $('xReport').classList.add('on'); };
      render();
      (window as any).__aurikx.explore = { score: sc, code };
    }

    // ---------- first look: this shift's challenges ----------
    drawMap(); render(); placeCam();
    if (w.D.showProblems && w.problems.length) event('This shift', 'Challenges on this block', `<ul>${w.problems.map((p) => `<li><b>${esc(p.label)}:</b> ${esc(p.text)}</li>`).join('')}</ul><p class="note">Budget ${money(w.budget)} · ${w.days} days · Code ${code}</p>`);
    else event('This shift', 'New ground', `<p>${w.problems.length} hidden challenges. You will find them as you work.</p><p class="note">Budget ${money(w.budget)} · ${w.days} days · Code ${code}</p>`);
    (window as any).__aurikx.exploreWorld = w;
    if (isLocalDev && params.get('xauto') === '1') { $('xEvent').classList.remove('on'); S.surveys.add('geomap'); S.surveys.add('drone_mag'); S.layer = 'mag'; S.licence = S.meeting = true; for (let k = 0; k < N; k++) takeSample(5 * N + k, 'soil', true); S.day += 4; drawMap(); pickCell(5 * N + 5); }

    const clock = new THREE.Clock();
    (function loop() { const dt = Math.min(clock.getDelta(), 0.05); cam.yaw += S.over && !ptrs.size ? dt * 0.08 : 0; placeCam(); sel.material.opacity = 0.6 + Math.sin(clock.elapsedTime * 5) * 0.35; try { stage.render(dt); } catch (e) { console.error('[aurik] explore frame', e); } requestAnimationFrame(loop); })();
  }
  return { world: null as World | null };
}
