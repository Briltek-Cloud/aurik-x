// Moves the operator, keeps them out of equipment, and swings the limbs.
import type { Game } from '../core/game';
import type { Input } from './input';
import type { Collider } from '../core/world';

export function collide(p: { x: number; z: number }, colliders: Collider[], bounds: number, r = .45) {
  for (const c of colliders) {
    if (c.kind === 'circle') { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1e-6, m = c.r + r; if (d < m) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; } }
    else if (p.x > c.x0 - r && p.x < c.x1 + r && p.z > c.z0 - r && p.z < c.z1 + r) {
      const dl = p.x - (c.x0 - r), dr = c.x1 + r - p.x, dt = p.z - (c.z0 - r), db = c.z1 + r - p.z, m = Math.min(dl, dr, dt, db);
      if (m === dl) p.x = c.x0 - r; else if (m === dr) p.x = c.x1 + r; else if (m === dt) p.z = c.z0 - r; else p.z = c.z1 + r;
    }
  }
  const d = Math.hypot(p.x, p.z); if (d > bounds) { p.x *= bounds / d; p.z *= bounds / d; }
}

let walkT = 0;
export function movementSystem(g: Game, input: Input, dt: number) {
  g.camYaw += input.turn(dt);
  const op = g.player.object3d, rig = g.player.player!.rig; let { x: mx, z: mz, run } = input.move();
  const ml = Math.hypot(mx, mz); let speed = 0;
  if (ml > .1 && !g.shift.over) {
    mx /= Math.max(1, ml); mz /= Math.max(1, ml); const s = Math.sin(g.camYaw), c = Math.cos(g.camYaw);
    const vx = mx * c + mz * s, vz = -mx * s + mz * c, v = g.difficulty.walkSpeed * (run ? 1.5 : 1);
    op.position.x += vx * v * dt; op.position.z += vz * v * dt; speed = Math.min(1, ml);
    let dy = Math.atan2(vx, vz) - op.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); op.rotation.y += dy * Math.min(1, dt * 12);
  }
  collide(op.position, g.colliders, g.scenario.bounds);
  walkT += dt * (speed ? 9 : 0); const sw = Math.sin(walkT) * .7 * speed;
  rig.legL.rotation.x = sw; rig.legR.rotation.x = -sw; rig.armL.rotation.x = -sw * .8; rig.armR.rotation.x = sw * .8;
  rig.torso.position.y = 1.35 + Math.abs(Math.sin(walkT)) * .05 * speed;
}
