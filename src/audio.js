// 効果音とラジオ。音源ファイルは使わず、すべてその場で合成する
let A, out, eng, engG, engF, skid, skidG, sir, sirG, waveG, radG, windG;
export const STATIONS = [
  { name: 'ラジオ切', bpm: 0 },
  { name: 'FM潮風 86.4', bpm: 92, root: 57, wave: 'triangle', prog: [[0, 7, 10, 15], [-4, 3, 8, 15], [-2, 5, 9, 14], [-5, 2, 7, 12]], mel: [12, 15, 17, 19, 22, 24], dens: .38 },
  { name: '深夜運河 77.1', bpm: 118, root: 50, wave: 'sawtooth', prog: [[0, 7, 12, 14], [0, 7, 12, 15], [3, 10, 15, 17], [-2, 5, 10, 14]], mel: [12, 14, 17, 19, 21, 24], dens: .5 },
  { name: '下町ビート 90.9', bpm: 104, root: 55, wave: 'square', prog: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], mel: [12, 14, 16, 19, 21, 23], dens: .6 },
];
const RUSH = { bpm: 148, root: 57, wave: 'sawtooth', prog: [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 12, 17, 21], [7, 14, 19, 23]], mel: [12, 14, 16, 19, 21, 24, 26, 28], dens: .85 };
export const audio = { on: false, station: 1, muted: false, rush: false };
let noise, next = 0, step = 0, mel = 2;
export function startAudio() {
  if (A) { A.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { A = new C(); } catch { return; } out = A.createGain(); out.gain.value = audio.muted ? 0 : .6; const cmp = A.createDynamicsCompressor(); out.connect(cmp).connect(A.destination);
  noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const G = v => { const g = A.createGain(); g.gain.value = v; return g; }, F = (t, f, q = 1) => { const x = A.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q; return x; }, L = () => { const s = A.createBufferSource(); s.buffer = noise; s.loop = true; s.start(); return s; };
  engF = F('lowpass', 500, 2); engG = G(0); eng = [1, .5, 1.505].map((m, i) => { const o = A.createOscillator(); o.type = i ? 'square' : 'sawtooth'; o.frequency.value = 40 * m; const g = G(i ? .3 : .5); o.connect(g).connect(engF); o.start(); return [o, m]; }); engF.connect(engG).connect(out);
  skidG = G(0); skid = F('bandpass', 1500, 5); L().connect(skid).connect(skidG).connect(out);
  sir = A.createOscillator(); sir.type = 'triangle'; sirG = G(0); sir.connect(sirG).connect(out); sir.start(); waveG = G(.03); L().connect(F('lowpass', 420, .6)).connect(waveG).connect(out); windG = G(0); L().connect(F('bandpass', 900, .5)).connect(windG).connect(out); radG = G(.32); radG.connect(out); audio.on = true;
}
export function wind(v) { if (A && windG) windG.gain.setTargetAtTime(v * v * .5, A.currentTime, .12); }
export function mute(v) { audio.muted = v; if (A) out.gain.setTargetAtTime(v ? 0 : .6, A.currentTime, .05); }
export const suspend = v => { if (A) v ? A.suspend() : A.resume(); };
function tone(f, t, d, v, type = 'triangle', to = out, f2) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .02); }
function hiss(t, d, v, f, type = 'highpass', to = out) { const s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + d); }
export function sfx(k, v = 1) {
  if (!A || A.state !== 'running') return; const t = A.currentTime;
  if (k === 'crash') { hiss(t, .35, .5 * v, 700, 'lowpass'); tone(120, t, .2, .4 * v, 'square', out, 45); hiss(t + .03, .25, .12 * v, 3500); }
  if (k === 'pulse') { tone(900, t, .4, .35, 'sine', out, 70); hiss(t, .3, .2, 900, 'bandpass'); }
  if (k === 'pick') [76, 83, 88].forEach((n, i) => tone(mid(n), t + i * .07, .3, .2)); if (k === 'win') [67, 71, 74, 79, 83, 86].forEach((n, i) => tone(mid(n), t + i * .11, .6, .2));
  if (k === 'fail') [62, 59, 55].forEach((n, i) => tone(mid(n), t + i * .2, .5, .2, 'square')); if (k === 'alert') [81, 76, 81].forEach((n, i) => tone(mid(n), t + i * .1, .14, .16, 'square'));
  if (k === 'nitro') { hiss(t, 1.1, .4, 700, 'bandpass'); tone(90, t, .8, .3, 'sawtooth', out, 260); }
  if (k === 'bell') { tone(1180, t, .3, .1 * v, 'triangle'); tone(1770, t, .2, .05 * v, 'sine'); }
  if (k === 'punch') { tone(210, t, .09, .5 * v, 'sine', out, 70); hiss(t, .06, .4 * v, 1400, 'bandpass'); } if (k === 'kick') { tone(150, t, .18, .65, 'sine', out, 42); hiss(t, .1, .5, 900, 'bandpass'); } if (k === 'whoosh') hiss(t, .12, .13 * v, 1100, 'bandpass');
  if (k === 'scream') for (let i = 0; i < 5; i++) tone(620 + i * 90 + Math.random() * 60, t + i * .05, 1.1, .035, 'triangle', out, 900 + i * 70); if (k === 'boom') { tone(70, t, .5, .22, 'sine', out, 32); hiss(t + .05, .9, .05, 2600); }
  if (k === 'tease') for (let i = 0; i < 2 + v; i++) tone(mid(72 + i * 4), t + i * .07, .2, .1 + v * .02); if (k === 'reach') [69, 69, 76].forEach((n, i) => tone(mid(n), t + i * .13, .22, .16, 'square'));
  if (k === 'freeze') { tone(55, t, 1.6, .5, 'sawtooth', out, 30); tone(mid(93), t + 1.7, 1.2, .25, 'sine'); } if (k === 'rush') [60, 64, 67, 72, 76, 79, 84, 88, 91].forEach((n, i) => { tone(mid(n), t + i * .08, .7, .16); tone(mid(n - 12), t + i * .08, .5, .1, 'square'); });
  if (k === 'add') [79, 84, 91].forEach((n, i) => tone(mid(n), t + i * .05, .35, .2, 'square')); if (k === 'end') [72, 67, 64, 60].forEach((n, i) => tone(mid(n), t + i * .22, .6, .16));
  if (k === 'pin') tone(2300 + Math.random() * 900, t, .035, .05, 'sine'); if (k === 'door') hiss(t, .12, .4, 500, 'lowpass'); if (k === 'horn') { tone(392, t, .4, .13, 'square'); tone(494, t, .4, .13, 'square'); } if (k === 'splash') hiss(t, .7, .35, 1000, 'bandpass'); if (k === 'hit') tone(170, t, .15, .5, 'sine', out, 60); if (k === 'ui') tone(660, t, .07, .12);
}
const mid = n => 440 * 2 ** ((n - 69) / 12);
export function audioFrame(car, siren, tideNear, shop = 0) {
  if (!A || A.state !== 'running') return; const t = A.currentTime, set = (p, v, k = .06) => p.setTargetAtTime(v, t, k);
  if (car && car.hp > 0) { const s = Math.abs(car.vf || 0), g = car.type.max / 4.2, r = .35 + (s % g) / g * .65, f = (car.type.two ? 62 : 38) * (1 + r * 1.9) * (s < 1 ? .62 : 1); for (const [o, m] of eng) set(o.frequency, f * m); set(engF.frequency, 260 + r * 700 + Math.abs(car.ctl.throttle) * 500); set(engG.gain, .1 + Math.abs(car.ctl.throttle) * .06); set(skidG.gain, car.air <= 0 && !car.type.boat ? Math.min(.2, Math.max(0, car.slip - 3.5) * .03) : 0); } else { set(engG.gain, 0); set(skidG.gain, 0); }
  set(sir.frequency, 700 + Math.sin(t * 5) * 210, .02); set(sirG.gain, siren * .07, .2); set(waveG.gain, .02 + tideNear * .14, .3);
  const S = audio.rush ? RUSH : STATIONS[audio.station]; if (audio.rush) shop = .2; set(radG.gain, S.bpm ? car ? .3 : shop : 0, .15); if (!S.bpm) return; const sp = 60 / S.bpm / 4; if (next < t) next = t + .05;
  while (next < t + .15) { const b = step % 16, ch = S.prog[(step >> 4) % 4], T = next + (b % 2 ? sp * .16 : 0);
    if (b % 8 === 0 || b === 10) tone(110, T, .22, .7, 'sine', radG, 42); if (b % 8 === 4) hiss(T, .16, .32, 1700, 'highpass', radG); if (b % 2 === 0) hiss(T, .04, .1, 7500, 'highpass', radG);
    if ([0, 3, 6, 8, 11, 14].includes(b)) tone(mid(S.root - 12 + ch[0]), T, sp * 2.2, .34, 'triangle', radG); if (b === 0 || b === 6 || b === 12) ch.forEach(n => tone(mid(S.root + n), T, sp * 5, .055, S.wave, radG));
    if (b % 2 === 0 && Math.random() < S.dens) { mel = Math.max(0, Math.min(S.mel.length - 1, mel + (Math.random() * 3 | 0) - 1)); tone(mid(S.root + S.mel[mel] + ch[0] * 0), T, sp * 3, .13, 'triangle', radG); } next += sp; step++; }
}
