// Prefabs: one builder per kind of equipment. The scenario file lists which to place and where.
// Add equipment = add a builder here + an entry in data/scenarios/*.json. Unknown prefabs are skipped safely.
import * as THREE from 'three';
import type { Entity, Collider } from '../core/world';
import type { EntitySpecT, Scenario } from '../core/config';
import { mesh, type Materials } from '../render/materials';

export type PrefabCtx = { scene: THREE.Scene; mat: Materials; scenario: Scenario };
type Builder = (c: PrefabCtx, s: EntitySpecT & Record<string, any>) => Entity[];
const circle = (x: number, z: number, r: number): Collider => ({ kind: 'circle', x, z, r });
const box = (x: number, z: number, w: number, d: number): Collider => ({ kind: 'box', x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
const lampMat = () => new THREE.MeshStandardMaterial({ color: 0x33dd77, emissive: 0x33dd77, emissiveIntensity: 2 });

export const prefabs: Record<string, Builder> = {
  bund({ scene, mat }, s) {
    const w = s.w ?? 46, d = s.d ?? 18, gap = s.gap ?? 6, g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g);
    mesh(new THREE.BoxGeometry(w, 0.3, d), mat.concrete, 0, 0.15, 0, g);
    const wall = (bw: number, bd: number, x: number, z: number) => { mesh(new THREE.BoxGeometry(bw, 1.3, bd), mat.concrete, x, 0.95, z, g); return box(s.x + x, s.z + z, bw + 0.1, bd + 0.1); };
    const side = (w - gap) / 2;
    return [{ prefab: 'bund', object3d: g, colliders: [wall(w, .5, 0, -d / 2), wall(side, .5, -(gap / 2 + side / 2), d / 2), wall(side, .5, gap / 2 + side / 2, d / 2), wall(.5, d, -w / 2, 0), wall(.5, d, w / 2, 0)] }];
  },
  leachTank({ scene, mat }, s) {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g);
    mesh(new THREE.CylinderGeometry(3.8, 3.8, 7.5, 48, 1, true), mat.steel, 0, 4.05, 0, g);
    mesh(new THREE.CylinderGeometry(3.95, 3.95, .35, 48), mat.dark, 0, 7.85, 0, g);
    const slurry = mesh(new THREE.CircleGeometry(3.75, 40), mat.slurry.clone(), 0, 7.6, 0, g); slurry.rotation.x = -Math.PI / 2;
    mesh(new THREE.BoxGeometry(8.6, .35, 1.1), mat.dark, 0, 8.2, 0, g);
    mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), mat.motor, 0, 9, 0, g);
    const ag = new THREE.Group(); ag.position.set(0, 8.2, 0); g.add(ag);
    mesh(new THREE.CylinderGeometry(.12, .12, 1.6, 8), mat.dark, 0, .8, 0, ag); mesh(new THREE.BoxGeometry(1.8, .12, .25), mat.rail, 0, 1.65, 0, ag);
    for (const y of [2.2, 5.5]) mesh(new THREE.TorusGeometry(3.82, .07, 6, 48), mat.dark, 0, y, 0, g).rotation.x = Math.PI / 2;
    for (let k = 0; k < 2; k++) mesh(new THREE.BoxGeometry(.08, 7.6, .08), mat.rail, k ? .35 : -.35, 4.1, 3.9, g);
    for (let i = 0; i < 14; i++) mesh(new THREE.BoxGeometry(.7, .06, .06), mat.rail, 0, .8 + i * .52, 3.9, g);
    return [{
      id: s.id, prefab: 'leachTank', object3d: g, position: { x: s.x, z: s.z }, colliders: [circle(s.x, s.z, 4.25)],
      liquid: { stage: s.stage ?? 0, o2: 7.6, ph: 10.6, cn: 250, x: s.x0 ?? 0.3, slurry },
      tag: { label: s.label ?? s.id ?? 'Tank', y: 10.4, watchO2: !!s.watchO2 }, spin: { obj: ag, speed: 2.4 },
    }];
  },
  tankTrain({ scene, mat, scenario }) {
    // launders, walkway, railings and air header that join all leach tanks
    const xs = scenario.entities.filter((e) => e.prefab === 'leachTank').map((e) => e.x).sort((a, b) => a - b);
    if (!xs.length) return [];
    const x0 = xs[0] - 5, x1 = xs[xs.length - 1] + 5, mid = (x0 + x1) / 2, len = x1 - x0;
    for (let i = 0; i < xs.length - 1; i++) mesh(new THREE.BoxGeometry(xs[i + 1] - xs[i] - 4.4, .45, .8), mat.dark, (xs[i] + xs[i + 1]) / 2, 7.1, 0, scene);
    mesh(new THREE.BoxGeometry(len, .2, 1.8), mat.dark, mid, 8.05, -5, scene);
    for (let x = x0; x <= x1 + .01; x += 2) mesh(new THREE.BoxGeometry(.07, 1.1, .07), mat.rail, x, 8.7, -5.9, scene);
    mesh(new THREE.BoxGeometry(len, .07, .07), mat.rail, mid, 9.25, -5.9, scene);
    for (let x = x0; x <= x1 + .01; x += 10) mesh(new THREE.BoxGeometry(.3, 8, .3), mat.dark, x, 4, -5.6, scene);
    mesh(new THREE.CylinderGeometry(.32, .32, len - 6, 14), mat.pipe, mid, 9.6, -6.8, scene).rotation.z = Math.PI / 2;
    xs.forEach((x) => { mesh(new THREE.CylinderGeometry(.18, .18, 7.4, 10), mat.pipe, x, 6, -3.4, scene).rotation.x = .48; });
    // floodlights on poles in front of the tanks (they come on as it gets dark)
    const lights: Entity[] = [];
    for (const [lx, lz] of [[x0 + 4, 9.5], [x1 - 4, 9.5], [mid, 13]]) {
      mesh(new THREE.CylinderGeometry(.12, .15, 9, 8), mat.dark, lx, 4.5, lz, scene);
      const bulb = mesh(new THREE.BoxGeometry(1, .4, .6), new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xfff1d0, emissiveIntensity: 0 }), lx, 9, lz, scene);
      const light = new THREE.PointLight(0xffe6b8, 0, 45, 1.6); light.position.set(lx, 8.6, lz); scene.add(light);
      lights.push({ prefab: 'floodlight', nightLight: { light, max: 140, bulb }, colliders: [{ kind: 'circle', x: lx, z: lz, r: .3 }] });
    }
    return lights;
  },
  blower({ scene, mat }, s) {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g);
    mesh(new THREE.BoxGeometry(4.2, 2.4, 3), mat.motor, 0, 1.2, 0, g);
    mesh(new THREE.CylinderGeometry(.9, .9, 3, 20), mat.dark, 2.6, 1.2, 0, g).rotation.z = Math.PI / 2;
    const lamp = mesh(new THREE.SphereGeometry(.25, 12, 8), lampMat(), -1.4, 2.6, 1.2, g);
    mesh(new THREE.CylinderGeometry(.32, .32, 8, 12), mat.pipe, 0, 5.2, -1.2, g);
    mesh(new THREE.CylinderGeometry(.32, .32, 22, 12), mat.pipe, 0, 9.2, -10.7, g).rotation.x = Math.PI / 2;
    return [{ id: s.id, prefab: 'blower', object3d: g, position: { x: s.x, z: s.z }, actionPoint: { x: s.x, z: s.z }, colliders: [box(s.x, s.z, 4.4, 3.2)], machine: { role: s.role ?? 'air', output: 1, lamp }, tag: { label: s.label ?? s.id, y: 3.4 } }];
  },
  limeSilo({ scene, mat }, s) {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g);
    mesh(new THREE.CylinderGeometry(2.3, 2.3, 9, 32), mat.silo, 0, 7.5, 0, g);
    mesh(new THREE.ConeGeometry(2.3, 2.6, 32), mat.silo, 0, 1.75, 0, g).rotation.x = Math.PI;
    for (const [dx, dz] of [[1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]]) mesh(new THREE.BoxGeometry(.2, 4, .2), mat.dark, dx, 2, dz, g);
    mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), mat.rail, 3, .6, 3, g);
    mesh(new THREE.CylinderGeometry(.18, .18, 12, 8), mat.dark, 9, 1.2, 1, g).rotation.z = Math.PI / 2;
    const lamp = mesh(new THREE.SphereGeometry(.18, 12, 8), lampMat(), 3, 1.35, 3.85, g);
    const f = { x: s.x + 3, z: s.z + 3 };
    return [{ id: s.id, prefab: 'limeSilo', object3d: g, position: f, actionPoint: f, colliders: [circle(s.x, s.z, 3)], machine: { role: s.role ?? 'lime', output: 1, lamp }, tag: { label: s.label ?? s.id, y: 2 } }];
  },
  carbonColumns({ scene, mat }, s) {
    const n = s.count ?? 3, cols: Collider[] = [];
    for (let i = 0; i < n; i++) { const z = s.z - 3.4 + i * 3.4; mesh(new THREE.CylinderGeometry(1.2, 1.2, 7, 24), mat.carbon, s.x, 3.5, z, scene); cols.push(circle(s.x, z, 1.5)); }
    return [{ id: s.id, prefab: 'carbonColumns', position: { x: s.x, z: s.z }, colliders: cols, tag: { label: s.label ?? 'Carbon columns', y: 7.8 } }];
  },
  goldRoom({ scene, mat }, s) {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g);
    mesh(new THREE.BoxGeometry(8, 3.4, 6), mat.concrete, 0, 1.7, 0, g);
    mesh(new THREE.BoxGeometry(8.8, .2, 6.8), mat.roof, 0, 3.6, 0, g).rotation.x = .08;
    mesh(new THREE.BoxGeometry(1.6, 2.4, .1), mat.rail, -2, 1.2, 3.02, g);
    return [{ id: s.id, prefab: 'goldRoom', object3d: g, position: { x: s.x, z: s.z }, colliders: [box(s.x, s.z, 8.2, 6.2)], tag: { label: s.label ?? 'Gold room', y: 4.4 } }];
  },
  drums({ scene }, s) {
    for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(.6, .6, 1.7, 18), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x2f6f96 : 0x1f6b40, roughness: .5, metalness: .4 }), s.x - 1.4 + (i % 3) * 1.4, .85, s.z - .7 + Math.floor(i / 3) * 1.4, scene);
    return [{ prefab: 'drums', colliders: [circle(s.x, s.z, 2.4)] }];
  },
  tailingsPond({ scene, mat }, s) {
    mesh(new THREE.BoxGeometry(20, .1, 13), mat.liner, s.x, .05, s.z, scene);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 11.6), mat.water); w.rotation.x = -Math.PI / 2; w.position.set(s.x, .16, s.z); scene.add(w);
    return [];
  },
  stockpile({ scene, mat }, s) {
    mesh(new THREE.ConeGeometry(7, 5, 40), new THREE.MeshStandardMaterial({ map: mat.soilTex, color: 0xb88a6a, roughness: 1 }), s.x, 2.5, s.z, scene);
    return [{ prefab: 'stockpile', colliders: [circle(s.x, s.z, 6.5)] }];
  },
};

export function buildFromSpec(c: PrefabCtx, spec: EntitySpecT, warn: (m: string) => void): Entity[] {
  const b = prefabs[spec.prefab];
  if (!b) { warn(`unknown prefab "${spec.prefab}" skipped`); return []; }
  try { return b(c, spec as any); } catch (e) { warn(`prefab "${spec.prefab}" failed: ${(e as Error).message}`); return []; }
}
