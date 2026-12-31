// Generative calm music (pads, mbira plucks, wind) + Tekena's voice lines, with ducking.
import { bus } from '../core/events';
let AC: AudioContext | null = null, master: GainNode, musicBus: GainNode, voiceBus: GainNode; let cur: AudioBufferSourceNode | null = null;
const vo: Record<string, AudioBuffer> = {}; const state = { music: true, voice: true, plant: true };
let plantBus: GainNode | null = null, humGain: GainNode, bubbleGain: GainNode, alarmTimer: any = null, alarms = 0;
const MUSIC = .32, DUCK = .1;

export function initAudio(voiceKeys: string[]) {
  if (AC) { AC.resume(); return; }
  AC = new (window.AudioContext || (window as any).webkitAudioContext)(); const ac = AC;
  master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
  musicBus = ac.createGain(); musicBus.gain.value = state.music ? MUSIC : 0; musicBus.connect(master);
  voiceBus = ac.createGain(); voiceBus.connect(master);
  const verb = ac.createConvolver(), len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
  verb.buffer = ir; const wet = ac.createGain(); wet.gain.value = .5; verb.connect(wet); wet.connect(musicBus);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(musicBus); lp.connect(verb);
  const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
  const chords = [[57, 60, 64, 71], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 66]]; let ci = 0;
  const pad = () => { const t = ac.currentTime; chords[ci++ % 4].forEach((m, k) => [0, 7].forEach((det) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = k ? 'sine' : 'triangle'; o.frequency.value = mtof(m - 12); o.detune.value = det - 3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + 3); g.gain.linearRampToValueAtTime(.035, t + 7); g.gain.linearRampToValueAtTime(0, t + 10.5); o.connect(g); g.connect(lp); o.start(t); o.stop(t + 11); })); };
  pad(); setInterval(pad, 8000);
  const scale = [69, 72, 74, 76, 79, 81, 84, 86];
  const pluck = () => { const t = ac.currentTime + .05, f = mtof(scale[Math.floor(Math.random() * scale.length)]); const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain(); o.frequency.value = f; o2.frequency.value = f * 4.02; g2.gain.value = .25; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + 2.2); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); o.start(t); o2.start(t); o.stop(t + 2.3); o2.stop(t + 2.3); setTimeout(pluck, 700 + Math.random() * 2300); };
  setTimeout(pluck, 1500);
  const nb = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ns = ac.createBufferSource(); ns.buffer = nb; ns.loop = true; const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 500; nf.Q.value = .6; const ng = ac.createGain(); ng.gain.value = .05; ns.connect(nf); nf.connect(ng); ng.connect(master); ns.start();
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .07; lg.gain.value = .03; lfo.connect(lg); lg.connect(ng.gain); lfo.start();
  // plant sounds: pump/blower hum, aeration bubbling, alarm
  plantBus = ac.createGain(); plantBus.gain.value = state.plant ? .5 : 0; plantBus.connect(master);
  const hum = ac.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 49; const hum2 = ac.createOscillator(); hum2.type = 'sine'; hum2.frequency.value = 98;
  const hf = ac.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 260; humGain = ac.createGain(); humGain.gain.value = .05;
  hum.connect(hf); hum2.connect(hf); hf.connect(humGain); humGain.connect(plantBus); hum.start(); hum2.start();
  const bsrc = ac.createBufferSource(); bsrc.buffer = nb; bsrc.loop = true; const bf = ac.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 900; bf.Q.value = 3;
  bubbleGain = ac.createGain(); bubbleGain.gain.value = .0; const blfo = ac.createOscillator(), blg = ac.createGain(); blfo.type = 'square'; blfo.frequency.value = 7; blg.gain.value = .02; blfo.connect(blg); blg.connect(bubbleGain.gain);
  bsrc.connect(bf); bf.connect(bubbleGain); bubbleGain.connect(plantBus); bsrc.start(); blfo.start();
  [...new Set(voiceKeys)].forEach((n) => fetch(`assets/vo/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).then((buf) => { vo[n] = buf; }).catch(() => console.warn(`[aurikx] voice line "${n}" missing`)));
}

export function say(name?: string) {
  if (!name || !AC || !state.voice) return; const ac = AC;
  const play = () => { const buf = vo[name]; if (!buf) return; try { cur?.stop(); } catch { /* already stopped */ }
    const src = ac.createBufferSource(); src.buffer = buf; src.connect(voiceBus); const t = ac.currentTime;
    musicBus.gain.cancelScheduledValues(t); musicBus.gain.setTargetAtTime(state.music ? DUCK : 0, t, .15);
    src.onended = () => { if (cur === src) musicBus.gain.setTargetAtTime(state.music ? MUSIC : 0, ac.currentTime, .6); }; src.start(); cur = src; };
  if (vo[name]) play(); else setTimeout(play, 1200);
}
export function setMusic(on: boolean) { state.music = on; if (AC) musicBus.gain.setTargetAtTime(on ? MUSIC : 0, AC.currentTime, .2); }
export function setVoice(on: boolean) { state.voice = on; if (!on) { try { cur?.stop(); } catch { /* */ } } }
bus.on('coach', (c) => say(c?.voice));

/** Called every frame with the blower output (0..1) so the hum and bubbling follow the plant. */
export function setPlantLevel(air: number) { if (!AC || !plantBus) return; const t = AC.currentTime; humGain.gain.setTargetAtTime(.02 + .05 * air, t, .3); bubbleGain.gain.setTargetAtTime(.035 * air, t, .3); }
export function setPlant(on: boolean) { state.plant = on; if (AC && plantBus) plantBus.gain.setTargetAtTime(on ? .5 : 0, AC.currentTime, .2); }
function beep() {
  if (!AC || !plantBus || !alarms) return; const ac = AC, t = ac.currentTime;
  [0, .28].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = i ? 660 : 880; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.05, t + d + .02); g.gain.linearRampToValueAtTime(0, t + d + .22); o.connect(g); g.connect(plantBus!); o.start(t + d); o.stop(t + d + .25); });
}
bus.on('fault.started', () => { alarms++; beep(); clearInterval(alarmTimer); alarmTimer = setInterval(beep, 2500); });
bus.on('fault.fixed', () => { alarms = Math.max(0, alarms - 1); if (!alarms) clearInterval(alarmTimer); });
bus.on('shift.ended', () => { alarms = 0; clearInterval(alarmTimer); });
bus.on('shift.paused', () => clearInterval(alarmTimer));
bus.on('shift.resumed', () => { if (alarms) alarmTimer = setInterval(beep, 2500); });
