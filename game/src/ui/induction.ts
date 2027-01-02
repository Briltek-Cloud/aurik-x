// Induction before every shift (world bible 0c): the game, the stage, then the safety briefing.
// The stage hook is shown in bold on every page. The safety briefing can never be skipped.
import { induction, stages } from '../core/data';
const $ = (id: string) => document.getElementById(id)!;
export const hookOf = (stageId: string) => stages.list.find((s) => s.id === stageId)?.hook ?? '';

export function showInduction(stageId: string, onDone: () => void) {
  const st = induction.stages[stageId]; const pages = [...induction.game.map((p) => ({ ...p, kind: 'game' })), ...(st ? [{ ...st.stage, kind: 'stage' }, { ...st.safety, kind: 'safety' }] : [])];
  if (!pages.length) return onDone();
  let i = 0; const el = $('induct');
  const draw = () => {
    const p = pages[i]; const last = i === pages.length - 1;
    $('inHook').textContent = hookOf(stageId); $('inStep').textContent = `Induction · ${i + 1} of ${pages.length}`;
    $('inTitle').textContent = p.title; const ul = $('inList'); ul.innerHTML = '';
    for (const t of p.points) { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); }
    const safety = p.kind === 'safety'; $('inAgreeRow').style.display = safety ? 'flex' : 'none';
    const agree = $('inAgree') as HTMLInputElement; agree.checked = false;
    const next = $('inNext') as HTMLButtonElement; next.textContent = last ? 'Start shift' : 'Next'; next.disabled = safety;
    agree.onchange = () => { next.disabled = safety && !agree.checked; };
    ($('inSkip') as HTMLButtonElement).style.display = safety ? 'none' : 'block'; // skip jumps to the safety briefing, never past it
    el.classList.toggle('safety', safety);
  };
  $('inNext').onclick = () => { if (i < pages.length - 1) { i++; draw(); } else { el.classList.remove('on'); onDone(); } };
  $('inSkip').onclick = () => { i = pages.length - 1; draw(); };
  draw(); el.classList.add('on');
}

/** Pick your mineral (world bible 0a). Only gold is playable for now; the rest come as data files. */
export function showMineralPick(stageId: string, onPick: (mineral: string) => void, onBack: () => void) {
  const s = stages.list.find((x) => x.id === stageId); $('mnStage').textContent = s?.title ?? ''; $('mnHook').textContent = hookOf(stageId);
  const grid = $('mnGrid'); grid.innerHTML = '';
  import('../core/data').then(({ minerals }) => {
    for (const m of minerals.list) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mcard' + (m.status === 'play' ? ' play' : ''); b.disabled = m.status !== 'play';
      b.innerHTML = '<i></i><b></b><span></span>'; b.querySelector('i')!.textContent = m.symbol; b.querySelector('b')!.textContent = m.label; b.querySelector('span')!.textContent = m.line;
      if (m.status === 'play') b.onclick = () => { $('mineral').classList.remove('on'); onPick(m.id); };
      grid.appendChild(b);
    }
  });
  $('mnBack').onclick = () => { $('mineral').classList.remove('on'); onBack(); };
  $('mineral').classList.add('on');
}
