// Heads-up display: chips, equipment tags, goals, waypoint arrow, coach captions, inspect panel, report.
import * as THREE from 'three';
import type { Game } from '../core/game';
import { world, byId, type Entity } from '../core/world';
import { bus } from '../core/events';
import { plantClock, scoreShift } from '../sim/shift';
import { currentGoal } from '../systems/plant';
import { finishShift } from '../systems/progress';
import { shareCard } from './share';

const $ = (id: string) => document.getElementById(id)!;
const tagged = world.with('tag');
const v3 = new THREE.Vector3();
let inspected: Entity | null = null; let coachTimer: any;

export function setupHud(g: Game) {
  $('area').textContent = g.scenario.area;
  $('goals').innerHTML = '<h4>SHIFT GOALS</h4>' + g.scenario.goals.map((o) => `<div id="goal-${o.id}"></div>`).join('');
  g.scenario.goals.forEach((o) => ($(`goal-${o.id}`).textContent = o.text));
  $('o2Label').textContent = `O₂ · ${g.scenario.hud.o2Tank}`;
  const layer = $('tags'); for (const e of tagged) { const el = document.createElement('div'); el.className = 'tag'; layer.appendChild(el); e.tag.el = el; }
  $('act').onclick = () => g.action?.run();
  $('panelX').onclick = () => { inspected = null; $('panel').classList.remove('on'); };
  bus.on('inspect', (e: Entity) => { inspected = e; $('panel').classList.add('on'); });
  bus.on('coach', (c) => {
    if (!c?.text || !g.settings.captions) return; $('coachTxt').textContent = c.text; $('coach').classList.add('on');
    clearTimeout(coachTimer); coachTimer = setTimeout(() => $('coach').classList.remove('on'), 9000);
  });
  bus.on('shift.ended', () => showReport(g));
}

function chip(id: string, val: string, warn: boolean) { const e = $(id); e.querySelector('b')!.textContent = val; e.classList.toggle('warn', warn); }

export function hudSystem(g: Game) {
  const s = g.shift, h = g.scenario.hud, n = s.tanks.length || 1;
  const avgPH = s.tanks.reduce((a, k) => a + k.ph, 0) / n, last = s.tanks[s.tanks.length - 1], watch = s.tanks.find((t) => t.id === h.o2Tank) ?? last;
  $('clock').textContent = plantClock(s, g.scenario, g.difficulty);
  chip('cRec', Math.round((last?.x ?? 0) * 100) + '%', (last?.x ?? 1) < h.recWarn && s.t > h.recWarnAfter);
  chip('cPH', avgPH.toFixed(1), avgPH < h.phWarn);
  chip('cO2', watch ? watch.o2.toFixed(1) : '–', !!watch && watch.o2 < h.o2Warn);
  chip('cCN', String(Math.round(s.tanks.reduce((a, k) => a + k.cn, 0) / n)), false);
  chip('cAu', s.gold.toFixed(1) + ' g', false);
  $('cSafe').querySelector('b')!.textContent = s.hcn > 0 ? 'HCN risk' : 'Clear'; $('cSafe').classList.toggle('warn', s.hcn > 0 && avgPH < g.scenario.chemistry.hcnPh);
  for (const o of g.scenario.goals) {
    const f = o.fault ? s.faults.find((x) => x.spec.id === o.fault) : null;
    $(`goal-${o.id}`).className = f ? (f.fixedAt != null ? 'done' : f.startedAt != null ? 'now' : '') : o.finalRecovery != null && s.over ? ((last?.x ?? 0) >= o.finalRecovery ? 'done' : '') : '';
  }
  if (inspected?.liquid) { $('panelT').textContent = `${inspected.id} · Leach tank ${inspected.liquid.stage + 1}`; $('pO2').textContent = inspected.liquid.o2.toFixed(1) + ' mg/L'; $('pPH').textContent = inspected.liquid.ph.toFixed(2); $('pX').textContent = Math.round(inspected.liquid.x * 100) + '%'; }

  // equipment tags
  const pulse = g.difficulty.tagPulse;
  for (const e of tagged) {
    const t = e.tag, el = t.el!; const low = t.watchO2 && e.liquid && e.liquid.o2 < h.o2Warn;
    const alarm = !!t.alarm || !!low; const p = e.position ?? { x: 0, z: 0 };
    v3.set(p.x, t.y, p.z); const dist = g.camera.position.distanceTo(v3); v3.project(g.camera);
    const vis = (g.settings.equipmentTags || alarm) && v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && (dist < 42 || alarm);
    el.style.display = vis ? 'block' : 'none'; if (!vis) continue;
    el.style.transform = `translate(${(v3.x + 1) / 2 * innerWidth}px,${(1 - v3.y) / 2 * innerHeight}px) translate(-50%,-100%)`;
    const txt = t.label + (t.alarm ? ` · ${t.alarm}` : low ? ' · Low O₂' : '');
    if (el.dataset.t !== txt) { el.innerHTML = '<i></i>'; el.append(txt); el.dataset.t = txt; }
    el.classList.toggle('alarm', alarm); el.classList.toggle('still', !pulse);
  }
  // action button
  const act = $('act'); act.style.display = g.action ? 'flex' : 'none'; if (g.action && act.textContent !== g.action.label) act.textContent = g.action.label;
  // waypoint
  const goal = g.settings.waypointArrow && g.difficulty.waypointArrow ? currentGoal(g) : null, p = g.player.object3d.position;
  if (goal) {
    v3.set(goal.x, 1, goal.z).project(g.camera); const on = v3.z < 1 && Math.abs(v3.x) < .9 && Math.abs(v3.y) < .9;
    const ang = Math.atan2(goal.x - p.x, goal.z - p.z) - g.camYaw, d = Math.hypot(goal.x - p.x, goal.z - p.z);
    $('way').style.display = on ? 'none' : 'block'; $('way').style.transform = `translateX(-50%) rotate(${(-ang + Math.PI) * 180 / Math.PI}deg)`;
    $('wayTxt').textContent = Math.round(d) + ' m'; $('wayTxt').style.display = on ? 'none' : 'block';
  } else { $('way').style.display = 'none'; $('wayTxt').style.display = 'none'; }
}

function showReport(g: Game) {
  const r = scoreShift(g.shift, g.scenario, g.difficulty);
  $('rScore').textContent = String(r.score); $('rStars').textContent = '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars);
  $('rDiff').textContent = g.difficulty.label;
  const cell = (label: string, val: string, small = false) => `<div><span>${label}</span><b${small ? ' style="font-size:14px"' : ''}>${val}</b></div>`;
  $('rGrid').innerHTML = cell('Final recovery', Math.round(r.recovery * 100) + '%') + cell('Gold recovered', r.gold.toFixed(1) + ' g') + cell('Reagent + power', '$' + Math.round(r.cost))
    + cell('Safety', r.safe ? 'No incidents' : `pH dropped below ${g.scenario.chemistry.hcnPh}: gas risk`, true)
    + r.responses.map((x) => cell(x.label, x.plantMinutes != null ? `${x.plantMinutes.toFixed(0)} min (plant time)` : x.started ? 'Not fixed' : '—', true)).join('');
  const ul = $('rLog'); ul.innerHTML = ''; g.shift.events.forEach((e) => { const li = document.createElement('li'); li.className = e.kind; const sp = document.createElement('span'); sp.textContent = e.time; li.append(sp, e.text); ul.appendChild(li); });
  const out = finishShift(g, r);
  const notes: string[] = [];
  out.newlyUnlocked.forEach((n) => notes.push(`🔓 New challenge unlocked: ${n}`));
  out.newlyMastered.forEach((id) => notes.push(`✔ Challenge mastered: ${g.scenario.faults.find((f) => f.id === id)?.reportLabel.replace(/ response$/i, '') ?? id}`));
  out.earned.forEach((a) => notes.push(`🏅 ${a.title}: ${a.text}`));
  const best = g.progress.best[`${g.scenario.id}/${g.difficulty.id}`]; if (best === r.score && g.progress.shifts > 1) notes.push('⭐ New personal best');
  const nl = $('rNotes'); nl.innerHTML = ''; notes.forEach((t) => { const li = document.createElement('li'); li.textContent = t; nl.appendChild(li); }); nl.style.display = notes.length ? 'block' : 'none';
  $('rShare').onclick = () => shareCard({ nickname: g.nickname, title: g.scenario.title, difficulty: g.difficulty.label, score: r.score, stars: r.stars, recovery: r.recovery, gold: r.gold });
  $('report').classList.add('on');
  bus.emit('coach', r.stars === 3 ? g.scenario.coach.endGood : g.scenario.coach.endRetry);
  bus.emit('shift.report', r);
}
export { byId };
