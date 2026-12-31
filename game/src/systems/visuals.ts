// Animated details: agitators, alarm lamps, slurry colour, bubbles, dust.
import type { Game } from '../core/game';
import { world } from '../core/world';
const lamps = world.with('nightLight'), spinners = world.with('spin'), machines = world.with('machine'), tanks = world.with('liquid');
export function visualsSystem(g: Game, dt: number, t: number) {
  for (const e of spinners) e.spin.obj.rotation.y += dt * e.spin.speed;
  for (const e of machines) { const l = e.machine.lamp; if (!l) continue; const m = l.material as any; const bad = e.machine.output < .9; m.color.set(bad ? 0xff5533 : 0x33dd77); m.emissive.set(bad ? 0xff5533 : 0x33dd77); m.emissiveIntensity = bad ? 1 + Math.sin(t * 8) : 2; }
  for (const e of tanks) e.liquid.slurry && (e.liquid.slurry.material as any).color.setHSL(.08, .2, .28 + .05 * (e.liquid.o2 / 8));
  for (const e of lamps) { const on = Math.max(0, (g.darkness - .25) / .75); e.nightLight.light.intensity = e.nightLight.max * on; if (e.nightLight.bulb) (e.nightLight.bulb.material as any).emissiveIntensity = 3 * on; }
  g.animateScenery(t, g.shift.air);
}
