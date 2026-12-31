// Renderer, camera, sky, lights, environment and post effects — all from theme + quality.
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, SMAAEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import type { Theme, Flags } from '../core/config';
import { QUALITY, type QualityName } from '../core/quality';

export function createStage(canvas: HTMLCanvasElement, theme: Theme, flags: Flags, qName: QualityName, keepBuffer: boolean) {
  const Q = QUALITY[qName]; const post = Q.post && flags.bloom;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !post, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: keepBuffer });
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.dpr)); renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = post ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(innerHeight > innerWidth ? 72 : 55, innerWidth / innerHeight, 0.1, 700);
  scene.fog = new THREE.Fog(theme.fog.color, theme.fog.near, theme.fog.far);

  const sunDir = new THREE.Vector3().fromArray(theme.sun.direction as number[]).normalize();
  const skyU = { top: { value: new THREE.Color(theme.sky.top) }, mid: { value: new THREE.Color(theme.sky.mid) }, hor: { value: new THREE.Color(theme.sky.horizon) }, sunDir: { value: sunDir }, glow: { value: theme.sky.sunGlow } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 mid;uniform vec3 hor;uniform vec3 sunDir;uniform float glow;varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 c=mix(hor,mid,smoothstep(0.,0.18,h));c=mix(c,top,smoothstep(0.18,0.8,h));float s=max(dot(vP,sunDir),0.);c+=vec3(1.,.82,.55)*pow(s,280.)*glow+vec3(1.,.7,.4)*pow(s,8.)*.25;gl_FragColor=vec4(c,1.);}',
  }));
  scene.add(sky);

  const hemi = new THREE.HemisphereLight(theme.hemi.sky, theme.hemi.ground, theme.hemi.intensity); scene.add(hemi);
  const sun = new THREE.DirectionalLight(theme.sun.color, theme.sun.intensity);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160 });
  scene.add(sun, sun.target);

  new RGBELoader().load('assets/quarry_01_1k.hdr', (t) => {
    t.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromEquirectangular(t).texture; scene.environmentIntensity = theme.environmentIntensity; t.dispose(); pm.dispose();
  }, undefined, () => console.warn('[aurikx] environment map failed to load; continuing without it'));

  let composer: EffectComposer | null = null; let bloom: BloomEffect | null = null, vignette: VignetteEffect | null = null;
  if (post) {
    composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
    composer.addPass(new RenderPass(scene, camera));
    bloom = new BloomEffect({ intensity: theme.post.bloom, luminanceThreshold: theme.post.bloomThreshold, mipmapBlur: true });
    vignette = new VignetteEffect({ darkness: theme.post.vignette, offset: 0.3 });
    composer.addPass(new EffectPass(camera, new SMAAEffect(), bloom, vignette, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));
  }
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = innerHeight > innerWidth ? 72 : 55; camera.updateProjectionMatrix(); composer?.setSize(innerWidth, innerHeight); });

  /** Re-apply theme values live (used by the dev panel). */
  function applyTheme(t: Theme) {
    skyU.top.value.set(t.sky.top); skyU.mid.value.set(t.sky.mid); skyU.hor.value.set(t.sky.horizon); skyU.glow.value = t.sky.sunGlow;
    (scene.fog as THREE.Fog).color.set(t.fog.color); (scene.fog as THREE.Fog).near = t.fog.near; (scene.fog as THREE.Fog).far = t.fog.far;
    sun.color.set(t.sun.color); sun.intensity = t.sun.intensity; hemi.intensity = t.hemi.intensity; scene.environmentIntensity = t.environmentIntensity;
    if (bloom) bloom.intensity = t.post.bloom; if (vignette) vignette.darkness = t.post.vignette;
  }
  /** Light the world for an hour of the day (0..24) from theme.timeOfDay keyframes. Returns darkness 0..1. */
  const cA = new THREE.Color(), cB = new THREE.Color();
  function setTimeOfDay(hour: number, t: Theme = theme) {
    const k = t.timeOfDay; if (!k.length) return 0;
    let i = k.findIndex((x) => x.hour > hour); if (i <= 0) i = 1; const a = k[i - 1], b = k[i] ?? a; const f = b.hour === a.hour ? 0 : (hour - a.hour) / (b.hour - a.hour);
    const mix = (x: string, y: string, out: THREE.Color) => out.copy(cA.set(x)).lerp(cB.set(y), f);
    mix(a.top, b.top, skyU.top.value); mix(a.mid, b.mid, skyU.mid.value); mix(a.horizon, b.horizon, skyU.hor.value); mix(a.fog, b.fog, (scene.fog as THREE.Fog).color);
    mix(a.sunColor, b.sunColor, sun.color); const lerp = (x: number, y: number) => x + (y - x) * f;
    sun.intensity = lerp(a.sunIntensity, b.sunIntensity); hemi.intensity = lerp(a.hemiIntensity, b.hemiIntensity); scene.environmentIntensity = lerp(a.envIntensity, b.envIntensity); skyU.glow.value = lerp(a.glow, b.glow);
    // the sun rises in the east (06:00), is overhead at noon and sets in the west (18:00)
    const ang = ((hour - 6) / 12) * Math.PI, elev = Math.sin(ang);
    sunOffset.set(Math.cos(ang) * 60, Math.max(4, elev * 70), 25); skyU.sunDir.value.copy(sunOffset).normalize(); if (elev < 0) skyU.sunDir.value.y = elev;
    return Math.max(0, Math.min(1, 1 - hemi.intensity / 0.5));
  }
  const sunOffset = new THREE.Vector3().fromArray(theme.sun.direction as number[]);
  const render = (dt: number) => (composer ? composer.render(dt) : renderer.render(scene, camera));
  return { renderer, scene, camera, sun, sunOffset, composer, render, applyTheme, setTimeOfDay, Q };
}
export type Stage = ReturnType<typeof createStage>;
