// Keyboard, arrow pad, touch joystick and camera drag.
import { touch } from '../core/quality';
export function createInput(canvas: HTMLCanvasElement, onAct: () => void) {
  const keys: Record<string, boolean> = {};
  const pad: Record<string, number> = { up: 0, down: 0, left: 0, right: 0, rl: 0, rr: 0 };
  const joy = { x: 0, y: 0, id: null as number | null, ox: 0, oy: 0 }; let drag: { id: number; x: number } | null = null; let yawDelta = 0;
  const typing = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT' || a.tagName === 'SELECT'); };
  addEventListener('keydown', (e) => { if (typing()) return; keys[e.key.toLowerCase()] = true; if (e.key === 'e' || e.key === ' ') onAct(); });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  document.querySelectorAll<HTMLElement>('[data-dir]').forEach((b) => {
    const d = b.dataset.dir!; const on = (e: Event) => { e.preventDefault(); pad[d] = 1; b.classList.add('on'); }, off = () => { pad[d] = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => b.addEventListener(t, off));
  });
  const stick = document.getElementById('stick')!, knob = document.getElementById('knob')!;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.clientX < innerWidth * .45 && touch) { joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; stick.style.display = 'block'; stick.style.left = e.clientX - 60 + 'px'; stick.style.top = e.clientY - 60 + 'px'; }
    else drag = { id: e.pointerId, x: e.clientX };
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId === joy.id) { let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const l = Math.hypot(dx, dy), m = 50; if (l > m) { dx *= m / l; dy *= m / l; } joy.x = dx / m; joy.y = dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; }
    if (drag && e.pointerId === drag.id) { yawDelta -= (e.clientX - drag.x) * .006; drag.x = e.clientX; }
  });
  addEventListener('pointerup', (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; stick.style.display = 'none'; knob.style.transform = ''; } if (drag && e.pointerId === drag.id) drag = null; });
  return {
    move() { const k = keys; return { x: (k.d || k.arrowright || pad.right ? 1 : 0) - (k.a || k.arrowleft || pad.left ? 1 : 0) + joy.x, z: (k.s || k.arrowdown || pad.down ? 1 : 0) - (k.w || k.arrowup || pad.up ? 1 : 0) + joy.y, run: !!k.shift }; },
    turn(dt: number) { const d = yawDelta + (pad.rl - pad.rr) * dt * 1.8; yawDelta = 0; return d; },
  };
}
export type Input = ReturnType<typeof createInput>;
