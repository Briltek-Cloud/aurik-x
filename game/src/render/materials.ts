// Procedural textures + all materials, coloured from data/theme.json.
import * as THREE from 'three';
import type { Theme } from '../core/config';
import { makeRng } from '../core/rng';

const rnd = makeRng(7);
export function canvasTex(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

export function makeMaterials(theme: Theme) {
  const M = theme.materials; const col = (k: string, d: string) => M[k] ?? d;
  const soilTex = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = col('soil', '#a4542c'); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const r = rnd(); x.fillStyle = r < .5 ? `rgba(120,55,28,${.25 * rnd()})` : r < .8 ? `rgba(196,112,62,${.25 * rnd()})` : `rgba(90,60,40,${.35 * rnd()})`; const s = 1 + rnd() * 6; x.fillRect(rnd() * w, rnd() * h, s, s); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(80,40,20,${.08 * rnd()})`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 60, 10 + rnd() * 40, rnd() * 3, 0, 7); x.fill(); }
  });
  soilTex.repeat.set(60, 60);
  const concreteTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = col('concrete', '#a39d92'); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '70,66,60' : '200,196,188'},${.15 * rnd()})`; x.fillRect(rnd() * w, rnd() * h, 2, 2); }
    const g = x.createLinearGradient(0, h * .6, 0, h); g.addColorStop(0, 'rgba(150,70,35,0)'); g.addColorStop(1, 'rgba(150,70,35,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const steelTex = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = col('steel', '#d9d3c6'); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { x.fillStyle = `rgba(0,0,0,${.03 + .03 * rnd()})`; x.fillRect(0, i * h / 12, w, 2); }
    for (let i = 0; i < 90; i++) { const sx = rnd() * w, sy = rnd() * h * .4, len = 40 + rnd() * 220, wd = 2 + rnd() * 6; const g = x.createLinearGradient(0, sy, 0, sy + len); g.addColorStop(0, `rgba(150,70,25,${.5 * rnd()})`); g.addColorStop(1, 'rgba(150,70,25,0)'); x.fillStyle = g; x.fillRect(sx, sy, wd, len); }
    const g = x.createLinearGradient(0, h * .82, 0, h); g.addColorStop(0, 'rgba(120,55,25,0)'); g.addColorStop(1, 'rgba(120,55,25,.75)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const woodTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#7a5130'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(40,25,10,${.2 * rnd()})`; x.beginPath(); x.moveTo(0, rnd() * h); x.lineTo(w, rnd() * h); x.stroke(); } });
  const corrTex = canvasTex(128, 128, (x, w, h) => { for (let i = 0; i < w; i += 8) { const g = x.createLinearGradient(i, 0, i + 8, 0); g.addColorStop(0, '#8c8f90'); g.addColorStop(.5, '#c9cccd'); g.addColorStop(1, '#8c8f90'); x.fillStyle = g; x.fillRect(i, 0, 8, h); } for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(140,70,30,${.3 * rnd()})`; x.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 10, 2 + rnd() * 20); } });
  const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  return {
    soilTex,
    soil: S({ map: soilTex, roughness: 1 }),
    concrete: S({ map: concreteTex, roughness: 0.92 }),
    steel: S({ map: steelTex, roughness: 0.55, metalness: 0.35 }),
    dark: S({ color: 0x3a3a38, roughness: 0.5, metalness: 0.6 }),
    rail: S({ color: col('rail', '#e8b23a'), roughness: 0.45, metalness: 0.3 }),
    pipe: S({ color: col('pipe', '#3f78b5'), roughness: 0.4, metalness: 0.4 }),
    motor: S({ color: col('motor', '#2e5f8f'), roughness: 0.4, metalness: 0.5 }),
    carbon: S({ color: col('carbon', '#2a2b2c'), roughness: 0.45, metalness: 0.55 }),
    silo: S({ map: steelTex, color: 0xf2efe8, roughness: 0.5, metalness: 0.2 }),
    wood: S({ map: woodTex, roughness: 0.9 }),
    roof: S({ map: corrTex, roughness: 0.5, metalness: 0.6 }),
    water: S({ color: col('water', '#55767a'), roughness: 0.18, metalness: 0.35 }),
    slurry: S({ color: 0x6b5a45, roughness: 0.25, metalness: 0.1 }),
    liner: S({ color: 0x151515, roughness: 0.3 }),
    bark: S({ color: col('bark', '#4f3a28'), roughness: 1 }),
    leaf: S({ color: col('leaf', '#5f7d34'), roughness: 0.9 }),
    grass: S({ color: col('grass', '#c2a25a'), roughness: 1, side: THREE.DoubleSide }),
    rock: S({ color: col('rock', '#8a6a52'), roughness: 0.95, flatShading: true }),
  };
}
export type Materials = ReturnType<typeof makeMaterials>;

export function mesh(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, parent?: THREE.Object3D) {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent?.add(o); return o;
}
