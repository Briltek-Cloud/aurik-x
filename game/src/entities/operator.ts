// The player's operator: a simple procedural character (swap for a GLB model later).
import * as THREE from 'three';
import type { Theme } from '../core/config';
import { canvasTex, mesh } from '../render/materials';

export type Character = 'male' | 'female';
export function buildOperator(scene: THREE.Scene, theme: Theme, character: Character = 'male') {
  const o = theme.operator, op = new THREE.Group(); scene.add(op);
  const vestTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = o.vest; x.fillRect(0, 0, w, h); x.fillStyle = '#d8dde0'; x.fillRect(0, h * .55, w, h * .1); x.fillRect(0, h * .78, w, h * .08); });
  const S = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  const vest = S({ map: vestTex, roughness: .7 }), skin = S({ color: o.skin, roughness: .7 }), pants = S({ color: o.pants, roughness: .9 }), boot = S({ color: 0x2a2018, roughness: .8 }), hat = S({ color: o.hat, roughness: .35 });
  const f = character === 'female';
  const torso = mesh(new THREE.CapsuleGeometry(.36, .7, 4, 12), vest, 0, 1.35, 0, op); torso.scale.set(f ? 0.98 : 1.1, 1, f ? .76 : .8);
  mesh(new THREE.SphereGeometry(.24, 16, 12), skin, 0, 2.08, 0, op);
  mesh(new THREE.SphereGeometry(.27, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 2.14, 0, op); mesh(new THREE.CylinderGeometry(.33, .33, .03, 18), hat, 0, 2.14, .03, op);
  const limb = (len: number, r: number, m: THREE.Material, x: number, y: number) => { const g = new THREE.Group(); g.position.set(x, y, 0); op.add(g); mesh(new THREE.CapsuleGeometry(r, len, 3, 8), m, 0, -len / 2 - r, 0, g); return g; };
  if (f) { // hair bun below the hard hat + slightly slimmer, shorter build
    const hair = S({ color: 0x1c1410, roughness: .8 }); mesh(new THREE.SphereGeometry(.13, 12, 10), hair, 0, 2.02, -.24, op);
    op.scale.setScalar(.96);
  }
  const sw = f ? .43 : .47;
  const armL = limb(.55, f ? .09 : .1, vest, -sw, 1.7), armR = limb(.55, f ? .09 : .1, vest, sw, 1.7), legL = limb(.62, .13, pants, -.18, .92), legR = limb(.62, .13, pants, .18, .92);
  [legL, legR].forEach((l) => mesh(new THREE.BoxGeometry(.24, .14, .36), boot, 0, -.98, .06, l));
  return { op, rig: { torso, armL, armR, legL, legR } };
}
