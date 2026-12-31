// Third-person follow camera.
import * as THREE from 'three';
import type { Game } from '../core/game';
import { touch } from '../core/quality';
const want = new THREE.Vector3(), look = new THREE.Vector3();
export function cameraSystem(g: Game, dt: number) {
  const p = g.player.object3d.position, dist = touch ? 13 : 12, h = touch ? 7.5 : 6.4;
  want.set(p.x + Math.sin(g.camYaw) * dist, p.y + h, p.z + Math.cos(g.camYaw) * dist);
  g.camera.position.lerp(want, g.shot != null ? 1 : Math.min(1, dt * 5)); g.camera.lookAt(look.set(p.x, 3.2, p.z));
  g.stage.sun.position.copy(p).add(g.stage.sunOffset); g.stage.sun.target.position.copy(p);
}
