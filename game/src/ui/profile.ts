// The app's own account controls: an avatar menu on the welcome screen (and in a shift),
// and a Profile & progress page. Works without the website around it.
import type { Game } from '../core/game';
import { achievements, progression, difficulties, scenarios } from '../core/data';
import { isMastered, unlockedFaults } from '../sim/progress';
const $ = (id: string) => document.getElementById(id)!;
const SITE = 'https://aurikprime.com';

export function setupProfile(g: Game, plan: string | undefined, onTutorial: () => void) {
  const initial = () => (Array.from(g.nickname.trim())[0] ?? '?').toUpperCase();
  const paint = () => { document.querySelectorAll('.avatar-face').forEach((el) => (el.textContent = initial())); $('acName').textContent = g.nickname; };
  $('acPlan').textContent = plan ?? ''; $('acPlan').style.display = plan ? 'block' : 'none';
  paint();
  const menu = $('acMenu'), btn = $('acBtn');
  const close = () => { menu.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = (e) => { e.stopPropagation(); const on = !menu.classList.contains('on'); menu.classList.toggle('on', on); btn.setAttribute('aria-expanded', String(on)); };
  addEventListener('pointerdown', (e) => { if (!$('account').contains(e.target as Node)) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  const item = (id: string, fn: () => void) => { $(id).onclick = () => { close(); fn(); }; };
  item('acProfile', () => { renderProfile(g); $('profile').classList.add('on'); });
  item('acSettings', () => $('settings').classList.add('on'));
  item('acFeedback', () => $('mFb').click());
  item('acTutorial', onTutorial);
  $('profClose').onclick = () => $('profile').classList.remove('on');
  // website links open the real page (leaving the game when it is embedded)
  ($('acAccount') as HTMLAnchorElement).href = `${SITE}/account`;
  ($('acSite') as HTMLAnchorElement).href = `${SITE}/aurik-x`;
  return { repaint: paint };
}

function renderProfile(g: Game) {
  const p = g.progress; const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
  $('profName').textContent = g.nickname;
  $('profOp').textContent = `${p.profile?.character === 'female' ? 'Female' : 'Male'} operator`;
  const earned = achievements.list.filter((a) => p.achievements[a.id]).length;
  $('profStats').innerHTML = [['Shifts played', String(p.shifts)], ['Safe-shift streak', String(p.safeStreak)], ['Badges', `${earned} of ${achievements.list.length}`]]
    .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  // best score per shift and difficulty
  const rows: string[] = [];
  for (const sc of Object.values(scenarios)) for (const d of Object.values(difficulties)) { const b = p.best[`${sc.id}/${d.id}`]; if (b != null) rows.push(`<li><span>${esc(sc.title.replace(/^.*· /, ''))} · ${esc(d.label)}</span><b>${b}</b></li>`); }
  $('profBest').innerHTML = rows.join('') || '<li class="muted">Finish a shift to see your best scores.</li>';
  // challenges: mastered / open / locked
  const sc = g.scenario, open = new Set(unlockedFaults(sc, p, progression));
  $('profChal').innerHTML = sc.faults.map((f) => {
    const name = esc(f.reportLabel.replace(/ response$/i, '')); const m = isMastered(p, f.id, progression);
    const state = m ? 'Mastered' : open.has(f.id) ? `${p.mastery[f.id] ?? 0} of ${progression.masteryPasses} passes` : 'Locked';
    return `<li class="${m ? 'done' : open.has(f.id) ? '' : 'muted'}"><span>${name}</span><b>${state}</b></li>`;
  }).join('') + `<li class="muted"><span>More challenges</span><b>Coming soon</b></li>`;
  $('profBadges').innerHTML = achievements.list.map((a) => `<li class="${p.achievements[a.id] ? 'done' : 'muted'}" title="${esc(a.text)}"><span>${p.achievements[a.id] ? '🏅' : '🔒'} ${esc(a.title)}</span><small>${esc(a.text)}</small></li>`).join('');
}
