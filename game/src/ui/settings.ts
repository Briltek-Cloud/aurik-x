// Player settings (saved on this device) + difficulty picker.
import type { Settings } from '../core/game';
import type { Flags } from '../core/config';
import { difficulties, DIFFICULTY_ORDER } from '../core/data';
const KEY = 'aurikx.settings';
const LABELS: Record<string, string> = { plantSounds: 'Plant sounds and alarms', music: 'Music', voice: "Tekena's voice", captions: 'Coach captions', waypointArrow: 'Waypoint arrow', equipmentTags: 'Equipment labels' };

export function loadSettings(flags: Flags): Settings {
  const base: Settings = { plantSounds: true, music: flags.music, voice: flags.voice, captions: flags.captions, waypointArrow: flags.waypointArrow, equipmentTags: flags.equipmentTags, difficulty: 'operator' };
  try { const saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k of Object.keys(base)) if (typeof saved[k] === typeof (base as any)[k]) (base as any)[k] = saved[k]; } catch { /* storage unavailable */ }
  if (!difficulties[base.difficulty]) base.difficulty = 'operator';
  return base;
}
export function saveSettings(s: Settings) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } }

export function setupSettingsUI(s: Settings, flags: Flags, apply: (k: keyof Settings) => void, lockedDifficulty: () => boolean) {
  const $ = (id: string) => document.getElementById(id)!;
  // difficulty buttons (intro card + settings)
  for (const host of [$('diffPick'), $('setDiff')]) {
    host.innerHTML = '';
    DIFFICULTY_ORDER.forEach((id) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = difficulties[id].label; b.dataset.d = id; b.onclick = () => {
      if (lockedDifficulty() && host.id === 'setDiff') { s.difficulty = id; saveSettings(s); location.reload(); return; }
      s.difficulty = id; saveSettings(s); refresh(); apply('difficulty'); }; host.appendChild(b); });
  }
  const list = $('setToggles'); list.innerHTML = '';
  flags.playerToggles.filter((k) => k in LABELS).forEach((k) => {
    const row = document.createElement('label'); row.className = 'tog'; const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = (s as any)[k];
    cb.onchange = () => { (s as any)[k] = cb.checked; saveSettings(s); apply(k as keyof Settings); refresh(); }; row.append(cb, ' ' + LABELS[k]); list.appendChild(row);
  });
  function refresh() {
    document.querySelectorAll<HTMLButtonElement>('[data-d]').forEach((b) => b.classList.toggle('sel', b.dataset.d === s.difficulty));
    $('mMusic').classList.toggle('off', !s.music); $('mVoice').classList.toggle('off', !s.voice);
    list.querySelectorAll('input').forEach((cb, i) => { (cb as HTMLInputElement).checked = (s as any)[flags.playerToggles.filter((k) => k in LABELS)[i]]; });
  }
  $('mMusic').onclick = () => { s.music = !s.music; saveSettings(s); apply('music'); refresh(); };
  $('mVoice').onclick = () => { s.voice = !s.voice; saveSettings(s); apply('voice'); refresh(); };
  $('mSet').onclick = () => $('settings').classList.add('on'); $('setClose').onclick = () => $('settings').classList.remove('on');
  refresh();
}
