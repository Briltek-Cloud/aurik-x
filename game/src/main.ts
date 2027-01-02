// Aurik boot: load data → check sign-in → build the world from prefabs → run the systems every frame.
import * as THREE from 'three';
import { theme, flags, difficulties, scenarios, progression, tutorial, applyOverrides, configInfo } from './core/data';
import { issues } from './core/config';
import { world } from './core/world';
import { bus } from './core/events';
import { pickQuality, params, isLocalDev } from './core/quality';
import type { Game } from './core/game';
import { createStage } from './render/stage';
import { makeMaterials } from './render/materials';
import { buildFromSpec } from './prefabs';
import { buildScenery } from './entities/scenery';
import { buildOperator, type Character } from './entities/operator';
import { createShift, tankSpecs } from './sim/shift';
import { createInput } from './systems/input';
import { movementSystem } from './systems/movement';
import { cameraSystem } from './systems/camera';
import { plantSystem, interactionSystem, startFault, log } from './systems/plant';
import { visualsSystem } from './systems/visuals';
import { initAudio, setMusic, setVoice, setPlant, setPlantLevel } from './systems/audio';
import { setupHud, hudSystem } from './ui/hud';
import { loadSettings, setupSettingsUI } from './ui/settings';
import { setupFeedback, flushQueue, setupCrashReports } from './ui/feedback';
import { waitForSignIn, showGate } from './ui/gate';
import { setupHome } from './ui/home';
import { showInduction, showMineralPick, hookOf } from './ui/induction';
import { setupProfile } from './ui/profile';
import { startTutorial, tutorialSystem } from './systems/tutorial';
import { loadProgress, flushResults } from './systems/progress';
import { unlockedFaults, scenarioUnlocked } from './sim/progress';
import { hourOfDay } from './sim/shift';

declare const __VERSION__: string;
const VERSION = typeof __VERSION__ !== 'undefined' ? __VERSION__ : 'dev';
const $ = (id: string) => document.getElementById(id)!;

async function boot() {
  if (issues.length) console.warn('[aurikx] data problems (safe defaults used):\n' + issues.join('\n'));
  (window as any).__aurikx = { issues, version: VERSION, bus };

  const session = await waitForSignIn(flags); const member = session.member;
  if (!member) { showGate(flags); (window as any).__ready = 'gated'; return; }
  if (isLocalDev && params.get('plan')) (member as any).plan = params.get('plan'); // local testing of plan rules only
  applyOverrides(session.config as any); // admin changes from the website, checked like the data files
  const progress = loadProgress(session.progress);
  // monetisation (world bible 0e01): free to use; when the paywall switch is on, listed features need a paid plan
  const freePlan = !!member.plan && flags.freePlans.includes(String(member.plan).toLowerCase());
  const locked = (f: string) => flags.paywall && freePlan && flags.paidFeatures.includes(f);
  // which stage to open: the home screen stores the choice, then reloads into that stage
  let next: { stage?: string; mineral?: string; code?: string | null } | null = null;
  try { next = JSON.parse(localStorage.getItem('aurik.next') || 'null'); localStorage.removeItem('aurik.next'); } catch { /* */ }
  if (isLocalDev && params.get('stage')) next = { stage: params.get('stage')!, mineral: 'gold', code: params.get('code') };
  if (next?.stage === 'find') {
    const m = await import('./explore/main');
    m.bootExplore({ member, progress, locked, version: VERSION, mineral: next.mineral || 'gold', code: next.code }); return;
  }

  const settings = loadSettings(flags);
  let savedScen: string | null = null; try { savedScen = localStorage.getItem('aurikx.scenario'); } catch { /* */ }
  const wanted = scenarios[params.get('scenario') || savedScen || 'leach-day-shift'];
  const testMode = isLocalDev && (params.get('dev') === '1' || params.get('shot') != null);
  const scenario = wanted && (testMode || scenarioUnlocked(wanted, progress, progression)) ? wanted : scenarios['leach-day-shift'] ?? Object.values(scenarios)[0];
  const difficulty = structuredClone(difficulties[settings.difficulty] ?? difficulties.operator);
  const quality = pickQuality(); const shotParam = isLocalDev ? params.get('shot') : null; const shot = shotParam != null ? +shotParam : null;
  const stage = createStage($('c') as HTMLCanvasElement, theme, flags, quality, shot != null);
  const mat = makeMaterials(theme);

  const warn = (m: string) => { issues.push(`scenario: ${m}`); console.warn('[aurikx]', m); };
  for (const spec of scenario.entities) for (const e of buildFromSpec({ scene: stage.scene, mat, scenario }, spec, warn)) world.add(e);
  const scenery = buildScenery(stage.scene, mat, stage.Q, flags, tankSpecs(scenario).map((t) => t.x));
  // the player's operator: male or female, named by the player (saved with their progress)
  const profile = { character: (progress.profile?.character ?? 'male') as Character, name: progress.profile?.name || member.name || 'Player' };
  const { op, rig } = buildOperator(stage.scene, theme, profile.character);
  op.position.set(scenario.playerStart.x, 0, scenario.playerStart.z); op.rotation.y = scenario.playerStart.facing;
  const player = world.add({ id: 'player', object3d: op, player: { speed: difficulty.walkSpeed, run: 1.5, rig } }) as Game['player'];
  function setCharacter(c: Character) {
    if (c === profile.character) return; profile.character = c; const old = player.object3d; const next = buildOperator(stage.scene, theme, c);
    next.op.position.copy(old.position); next.op.rotation.copy(old.rotation); stage.scene.remove(old); player.object3d = next.op; player.player!.rig = next.rig;
    document.querySelectorAll<HTMLButtonElement>('[data-char]').forEach((b) => b.classList.toggle('sel', b.dataset.char === c));
  }
  const colliders = [...world.entities.flatMap((e) => e.colliders ?? []), ...scenery.colliders];

  const enabled = unlockedFaults(scenario, progress, progression);
  const g: Game = { stage, scene: stage.scene, camera: stage.camera, scenario, difficulty, flags, theme, settings, quality, shift: createShift(scenario, enabled), player, camYaw: 0, colliders, action: null, shot, paused: false, speed: 1, darkness: 0, tutorial: false, hadTutorial: false, progress, nickname: profile.name, fps: 60, version: VERSION, animateScenery: scenery.animate };
  (window as any).__aurikx.game = g;

  setupHud(g);
  setupSettingsUI(settings, flags, (k) => { if (k === 'music') setMusic(settings.music); if (k === 'voice') setVoice(settings.voice); if (k === 'plantSounds') setPlant(settings.plantSounds); if (k === 'difficulty') Object.assign(g.difficulty, structuredClone(difficulties[settings.difficulty])); }, () => g.shift.running || g.shift.over);
  setMusic(settings.music); setVoice(settings.voice); setPlant(settings.plantSounds);
  setupFeedback(g); setupCrashReports(g); flushQueue();
  // pause: button, P / Esc, and automatically when the player switches app or tab
  const setPaused = (on: boolean) => { if (!g.shift.running || g.shift.over) on = false; g.paused = on; $('paused').classList.toggle('on', on); bus.emit(on ? 'shift.paused' : 'shift.resumed'); };
  $('mPause').onclick = () => setPaused(!g.paused); $('resume').onclick = () => setPaused(false);
  addEventListener('keydown', (e) => { const a = document.activeElement; if (a && /TEXTAREA|INPUT|SELECT/.test(a.tagName)) return; if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') setPaused(!g.paused); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
  for (const id of ['feedback', 'settings']) new MutationObserver(() => { if ($(id).classList.contains('on')) setPaused(true); }).observe($(id), { attributes: true, attributeFilter: ['class'] });
  // fast-forward 1x / 2x / 4x; switches back to 1x when a fault starts, and is locked while one is active
  const faultActive = () => g.shift.faults.some((f) => f.startedAt != null && f.fixedAt == null);
  const showSpeed = () => { $('mSpeed').textContent = g.speed === 1 ? '▶▶' : `▶▶ ${g.speed}×`; $('mSpeed').classList.toggle('on', g.speed > 1); };
  $('mSpeed').onclick = () => { if (faultActive() || !g.shift.running) { g.speed = 1; } else g.speed = g.speed === 1 ? 2 : g.speed === 2 ? 4 : 1; showSpeed(); };
  bus.on('fault.started', () => { g.speed = 1; showSpeed(); });
  const input = createInput($('c') as HTMLCanvasElement, () => g.action?.run());
  if (isLocalDev && params.get('dev') === '1') import('./ui/devpanel').then((m) => m.setupDevPanel(g));

  document.querySelectorAll<HTMLButtonElement>('[data-char]').forEach((b) => { b.classList.toggle('sel', b.dataset.char === profile.character); b.onclick = () => setCharacter(b.dataset.char as Character); });
  const nameInput = $('opName') as HTMLInputElement; nameInput.value = profile.name;
  // shift picker: day and night shifts (night unlocks after mastering the challenges it needs)
  const pickHost = $('scenPick'); pickHost.innerHTML = '';
  Object.values(scenarios).sort((a, b) => a.startHour - b.startHour).forEach((sc) => {
    const b = document.createElement('button'); b.type = 'button'; const open = scenarioUnlocked(sc, progress, progression);
    const paid = sc.startHour >= 17 && locked('nightShifts'); const open2 = open && !paid;
    b.textContent = (open2 ? '' : '🔒 ') + sc.title.replace(/^.*· /, ''); b.disabled = !open2; b.classList.toggle('sel', sc.id === scenario.id); if (paid) b.title = 'Members only';
    if (!open) b.title = `Master: ${sc.requires.map((r) => scenario.faults.find((f) => f.id === r)?.reportLabel.replace(/ response$/i, '') ?? r).join(', ')}`;
    b.onclick = () => { if (sc.id === scenario.id) return; try { localStorage.setItem('aurikx.scenario', sc.id); } catch { /* */ } location.reload(); };
    pickHost.appendChild(b);
  });
  $('introTitle').textContent = scenario.title.replace(/ · .*$/, ''); $('introText').textContent = scenario.intro;
  // home → pick your mineral → the stage (Processing opens its setup card; Exploration reloads into its own stage)
  setupHome((id) => { $('home').classList.remove('on'); showMineralPick(id, (mineral) => {
    if (id === 'process') { $('intro').classList.add('on'); return; }
    try { localStorage.setItem('aurik.next', JSON.stringify({ stage: id, mineral })); } catch { /* */ } location.reload();
  }, () => $('home').classList.add('on')); });
  $('introHook').textContent = hookOf('process');
  if (locked('expert')) document.querySelectorAll<HTMLButtonElement>('[data-d="expert"]').forEach((b) => { b.disabled = true; b.textContent = '🔒 ' + b.textContent; b.title = 'Members only'; });
  if (locked('expert') && settings.difficulty === 'expert') { settings.difficulty = 'operator'; Object.assign(g.difficulty, structuredClone(difficulties.operator)); }
  setupProfile(g, (member as any).plan, () => $('setTut').click());
  $('homeHi').textContent = `${progress.shifts > 0 ? 'Welcome back' : 'Welcome'}, ${profile.name}`;
  flushResults(progress);
  let tutNext = false; try { tutNext = localStorage.getItem('aurikx.tutorialNext') === '1'; } catch { /* */ }
  // free accounts: the guided first shift only; full shifts are for members
  const trial = locked('fullShifts'); // old "guided shift only" mode, only if the owner adds it to the paid list
  const wantTutorial = shot == null && (trial || progress.shifts === 0 || tutNext);
  if (trial) {
    ($('trialJoin') as HTMLAnchorElement).href = flags.membershipUrl;
    $('trialAgain').onclick = () => location.reload();
    pickHost.querySelectorAll('button').forEach((b) => { if (!b.classList.contains('sel')) { b.disabled = true; b.textContent = '🔒 ' + b.textContent!.replace(/^🔒 /, ''); b.title = 'Members only'; } });
    bus.on('tutorial.done', () => { g.shift.running = false; g.paused = true; $('trial').classList.add('on'); bus.emit('trial.done'); });
  }
  $('setTut').onclick = () => { try { localStorage.setItem('aurikx.tutorialNext', '1'); } catch { /* */ } location.reload(); };
  $('again').onclick = () => location.reload();
  const voices = [...tutorialVoices(), scenario.coach.intro.voice, scenario.coach.endGood.voice, scenario.coach.endRetry.voice, ...scenario.faults.flatMap((f) => [f.startCoach.voice, f.fixCoach.voice])].filter(Boolean) as string[];
  $('start').onclick = () => { $('intro').classList.remove('on'); showInduction('process', startShift); };
  const startShift = () => {
    const nm = nameInput.value.trim().replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 20); profile.name = nm.length >= 2 ? nm : profile.name; g.nickname = profile.name;
    progress.profile = { character: profile.character, name: profile.name };
    // inside the website, go fullscreen on this click (the site no longer has its own Start cover); iPhones keep the site's full-window view
    if (window.parent !== window && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    initAudio(voices); $('intro').classList.remove('on'); g.shift.running = true; log(g, 'ok', 'Shift started'); bus.emit('shift.started');
    if (wantTutorial && startTutorial(g)) g.hadTutorial = true; else setTimeout(() => bus.emit('coach', scenario.coach.intro), 600);
  };

  if (shot != null) { // test/screenshot mode: jump to a moment in the shift
    $('intro').classList.remove('on'); $('home').classList.remove('on'); g.shift.running = true; g.shift.t = shot;
    for (const f of g.shift.faults) if (f.startedAt == null && f.spec.at * difficulty.faultTimeScale <= shot) startFault(g, f);
    g.shift.tanks.forEach((k) => (k.o2 = 4.6)); if (g.shift.tanks[2]) g.shift.tanks[2].o2 = 3.9; op.position.set(-6, 0, 17); g.camYaw = 0.5;
  }

  const clock = new THREE.Clock(); let frames = 0, fpsT = 0, lowFps = 0;
  function frame() {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    try {
      g.darkness = stage.setTimeOfDay(hourOfDay(g.shift, scenario, g.difficulty));
      if (!g.paused) { if (!g.tutorial) plantSystem(g, dt * g.speed); movementSystem(g, input, dt); tutorialSystem(g, dt); }
      setPlantLevel(g.paused ? 0 : g.shift.air); cameraSystem(g, dt); interactionSystem(g); visualsSystem(g, dt, t); hudSystem(g);
      stage.render(dt);
    } catch (e) { console.error('[aurikx] frame error', e); }
    frames++; fpsT += dt;
    if (fpsT > 2) { g.fps = frames / fpsT; frames = 0; fpsT = 0; if (g.fps < 26 && shot == null && ++lowFps >= 2 && stage.renderer.getPixelRatio() > .75) { stage.renderer.setPixelRatio(Math.max(.75, stage.renderer.getPixelRatio() - .25)); stage.composer?.setSize(innerWidth, innerHeight); lowFps = 0; } $('fps').textContent = `${Math.round(g.fps)} fps · ${quality} · ${VERSION} · cfg ${configInfo.version}`; }
    requestAnimationFrame(frame);
  }
  frame(); (window as any).__ready = true;
}
function tutorialVoices() { return tutorial.steps.map((s) => s.voice).filter(Boolean) as string[]; }
boot().catch((e) => { console.error(e); (window as any).__ready = 'error'; });
