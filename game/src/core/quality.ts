// Picks low / medium / high from the device, with ?q= to override.
export type QualityName = 'low' | 'med' | 'high';
export const QUALITY = {
  low: { dpr: 1, shadow: 1024, post: false, grass: 500, trees: 30, dust: 150 },
  med: { dpr: 1.5, shadow: 2048, post: true, grass: 1400, trees: 60, dust: 400 },
  high: { dpr: 2, shadow: 4096, post: true, grass: 3000, trees: 110, dust: 900 },
};
export const params = new URLSearchParams(location.search);
/** Developer machine only: test modes (?shot=, ?dev=1, ?scenario= without unlocking) never work on the live site. */
export const isLocalDev = typeof location !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && window.parent === window;
export const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
export function pickQuality(): QualityName {
  const q = params.get('q') as QualityName | null; if (q && q in QUALITY) return q;
  const mem = (navigator as any).deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
  return touch ? (mem >= 6 && cores >= 8 ? 'med' : 'low') : cores >= 8 ? 'high' : 'med';
}
