// Home screen: a card for each simulator in the gold value chain (Mavis Beacon style).
// Playable cards open the shift setup; the others show "Coming soon".
import { stages } from '../core/data';
const ICONS: Record<string, string> = {
  find: '<circle cx="21" cy="21" r="11"/><path d="M29 29l10 10"/>',
  mine: '<path d="M10 14c8-6 20-6 28 0"/><path d="M24 11v28"/>',
  process: '<path d="M14 14h20v22a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z"/><path d="M14 22h20"/><path d="M24 6v8"/>',
  recover: '<path d="M19 6h10M21 6v12l-9 18a3 3 0 0 0 3 4h18a3 3 0 0 0 3-4l-9-18V6"/><path d="M15 30h18"/>',
  value: '<path d="M10 34l5-14h18l5 14z"/><path d="M17 20l3-8h8l3 8"/>',
  chain: '<rect x="6" y="18" width="18" height="12" rx="6"/><rect x="24" y="18" width="18" height="12" rx="6"/>',
};
export function setupHome(onPlay: (id: string) => void) {
  const $ = (id: string) => document.getElementById(id)!;
  $('homeTag').textContent = stages.tagline;
  const grid = $('homeGrid'); grid.innerHTML = '';
  for (const s of stages.list) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'scard' + (s.status === 'play' ? ' play' : ''); b.disabled = s.status !== 'play';
    b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[s.icon] ?? ''}</svg><b></b><span></span><em>${s.status === 'play' ? 'Play' : 'Coming soon'}</em>`;
    b.querySelector('b')!.textContent = s.title; b.querySelector('span')!.textContent = s.line;
    if (s.status === 'play') b.onclick = () => onPlay(s.id);
    grid.appendChild(b);
  }
  $('setupBack').onclick = () => { $('intro').classList.remove('on'); $('home').classList.add('on'); };
}
