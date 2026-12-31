// Terrain, savanna vegetation, dust and aeration bubbles.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Materials } from '../render/materials';
import type { Flags } from '../core/config';
import type { Collider } from '../core/world';
import { makeRng } from '../core/rng';

export function buildScenery(scene: THREE.Scene, mat: Materials, Q: { grass: number; trees: number; dust: number }, flags: Flags, tankXs: number[]) {
  const rnd = makeRng(11);
  const tg = new THREE.PlaneGeometry(700, 700, 180, 180); const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), d = Math.hypot(x, y); let h = 0.15 * Math.sin(x * .3) * Math.cos(y * .27); if (d > 75) h += Math.pow((d - 75) / 55, 1.7) * 5 * (1 + .5 * Math.sin(x * .025 + 1) + .4 * Math.cos(y * .031)); tp.setZ(i, h); }
  tg.computeVertexNormals();
  const ground = new THREE.Mesh(tg, mat.soil); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const scatter = (n: number, rMin: number, rMax: number, avoid?: (x: number, z: number) => boolean) => { const out: [number, number][] = []; let guard = 0; while (out.length < n && guard++ < n * 20) { const a = rnd() * Math.PI * 2, d = rMin + rnd() * (rMax - rMin); const x = Math.cos(a) * d, z = Math.sin(a) * d; if (avoid && avoid(x, z)) continue; out.push([x, z]); } return out; };
  const nearPlant = (x: number, z: number) => Math.abs(x) < 42 && z > -16 && z < 40;
  const colliders: Collider[] = [];
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

  const trees = scatter(Q.trees, 45, 170, nearPlant);
  const trunkG = mergeGeometries([new THREE.CylinderGeometry(.25, .45, 4, 6).translate(0, 2, 0), new THREE.CylinderGeometry(.15, .22, 2, 5).rotateZ(.7).translate(.8, 4.2, 0), new THREE.CylinderGeometry(.15, .22, 2, 5).rotateZ(-.7).translate(-.8, 4.2, 0)]);
  const canopyG = mergeGeometries([new THREE.CylinderGeometry(3.4, 2.6, 1.1, 12).translate(0, 5.3, 0), new THREE.CylinderGeometry(2.2, 1.8, .8, 10).translate(1.2, 5.9, .4)]);
  const trunks = new THREE.InstancedMesh(trunkG, mat.bark, trees.length), canopies = new THREE.InstancedMesh(canopyG, mat.leaf, trees.length);
  trees.forEach(([x, z], i) => { const s = .8 + rnd() * .8; qq.setFromAxisAngle(up, rnd() * 6); m4.compose(pv.set(x, 0, z), qq, sc.set(s, s * (.9 + rnd() * .3), s)); trunks.setMatrixAt(i, m4); canopies.setMatrixAt(i, m4); });
  [trunks, canopies].forEach((m) => { m.castShadow = m.receiveShadow = true; scene.add(m); });
  trees.filter(([x, z]) => Math.hypot(x, z) < 70).forEach(([x, z]) => colliders.push({ kind: 'circle', x, z, r: .7 }));

  if (flags.grass) {
    const blade = (a: number, lean: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.05, 0, 0, .05, 0, 0, lean, .9, 0], 3)); g.computeVertexNormals(); return g.rotateY(a); };
    const grassG = mergeGeometries([0, 1, 2, 3, 4, 5, 6].map((i) => blade(i * .9, (i % 3 - 1) * .18).translate(Math.cos(i) * .12, 0, Math.sin(i) * .12)));
    const grass = new THREE.InstancedMesh(grassG, mat.grass, Q.grass);
    scatter(Q.grass, 26, 140, (x, z) => Math.abs(x) < 26 && z > -11 && z < 37).forEach(([x, z], i) => { const s = .6 + rnd() * 1.1; qq.setFromAxisAngle(up, rnd() * 6); m4.compose(pv.set(x, 0, z), qq, sc.set(s, s, s)); grass.setMatrixAt(i, m4); });
    grass.receiveShadow = true; scene.add(grass);
  }
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat.rock, 60);
  scatter(60, 28, 120, nearPlant).forEach(([x, z], i) => { const s = .3 + rnd() * 1.2; qq.setFromEuler(new THREE.Euler(rnd(), rnd() * 6, rnd())); m4.compose(pv.set(x, s * .3, z), qq, sc.set(s * 1.3, s * .7, s)); rocks.setMatrixAt(i, m4); });
  rocks.castShadow = rocks.receiveShadow = true; scene.add(rocks);

  // dust motes
  const nDust = flags.dust ? Q.dust : 0;
  const dustG = new THREE.BufferGeometry(); const dv = new Float32Array(nDust * 3); for (let i = 0; i < nDust; i++) dv.set([-60 + rnd() * 120, rnd() * 12, -40 + rnd() * 90], i * 3);
  dustG.setAttribute('position', new THREE.BufferAttribute(dv, 3));
  scene.add(new THREE.Points(dustG, new THREE.PointsMaterial({ color: 0xf3d9b0, size: .09, transparent: true, opacity: .55, depthWrite: false })));
  // aeration bubbles
  const per = 60, bubG = new THREE.BufferGeometry(); bubG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tankXs.length * per * 3), 3));
  scene.add(new THREE.Points(bubG, new THREE.PointsMaterial({ color: 0xe9e2d2, size: .14, transparent: true, opacity: .8 })));

  function animate(t: number, air: number) {
    const pos = bubG.attributes.position as THREE.BufferAttribute;
    tankXs.forEach((tx, i) => { for (let j = 0; j < per; j++) { const idx = (i * per + j) * 3, a = j * 2.4 + t * .7, r = .4 + (j % 10) * .33, on = air > .5 || j % 4 === 0; pos.array[idx] = tx + Math.cos(a) * r; pos.array[idx + 1] = on ? 7.65 + ((t * .6 + j * .13) % .25) : -50; pos.array[idx + 2] = Math.sin(a) * r; } });
    pos.needsUpdate = true;
    const dp = dustG.attributes.position as THREE.BufferAttribute; for (let i = 0; i < nDust; i++) { dp.array[i * 3] += Math.sin(t * .2 + i) * .004; dp.array[i * 3 + 1] += .003; if (dp.array[i * 3 + 1] > 12) dp.array[i * 3 + 1] = 0; } dp.needsUpdate = true;
  }
  return { colliders, animate };
}
