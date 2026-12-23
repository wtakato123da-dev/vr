// 効果音とラジオ。音源ファイルは使わず、すべてその場で合成する
let A, out, eng, engG, engF, skid, skidG, sir, sirG, waveG, radG, windG;
import { SONGS } from './citypop.js';
import * as my from './mymusic.js';
export const STATIONS = [{ name: 'ラジオ切' }, ...SONGS.map(s => ({ name: s.name, on: 1 })), { name: 'マイ・ミュージック', on: 1, my: 1 }], MINE = STATIONS.length - 1;
const RUSH = { bpm: 148, root: 57, wave: 'sawtooth', prog: [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 12, 17, 21], [7, 14, 19, 23]], mel: [12, 14, 16, 19, 21, 24, 26, 28], dens: .85 };
const CFG = 'shiodoki-music', cfg = (() => { try { return JSON.parse(localStorage.getItem(CFG)) || {}; } catch { return {}; } })();
export const audio = { on: false, station: clampSt(cfg.station ?? 1), vol: Math.min(1, Math.max(0, cfg.vol ?? .7)), shuffle: !!cfg.shuffle, muted: false, rush: false };
function clampSt(v) { return v >= 0 && v < STATIONS.length ? v | 0 : 1; }
export const saveMusic = () => { try { localStorage.setItem(CFG, JSON.stringify({ station: audio.station, vol: audio.vol, shuffle: audio.shuffle })); } catch {} };
// 曲は裏の作業場で一曲分を合成し、輪にして流す。持っておくのは流している一曲だけ
let worker, songG, mineG, src, cur = -1, want = -1;
function made(r) { if (r.i !== want || !A) return; const b = A.createBuffer(2, r.L.length, r.sr); b.copyToChannel(r.L, 0); b.copyToChannel(r.R, 1); src?.stop(); src = A.createBufferSource(); src.buffer = b; src.loop = true; src.connect(songG); src.start(A.currentTime + .05); cur = r.i; console.info('shiodoki:song=' + r.i); }
function here(i) { import('./citypop.js').then(m => made({ i, ...m.renderSong(i) })); }
function compose(i) { if (want === i) return; want = i; if (cur !== i) { src?.stop(); src = null; cur = -1; } try { if (!worker) { worker = new Worker(new URL('./music-worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => made(e.data); worker.onerror = () => { worker = { postMessage: here }; here(want); }; } worker.postMessage(i); } catch { worker = { postMessage: here }; here(i); } }
export const songReady = () => cur === audio.station - 1;
export const stationName = () => { const s = STATIONS[audio.station]; return s.my ? my.nowPlaying() || s.name : s.name; };
export function tune(i) { audio.station = clampSt(i); saveMusic(); if (STATIONS[audio.station].my) my.play(); }
// 次へ・前へ: 自分の曲を流しているときは曲送り、ラジオなら次の曲
export function skip(d) { if (STATIONS[audio.station].my && my.list.length > 1) return my.skip(d, audio.shuffle); let i = audio.station; do i = (i + d + STATIONS.length) % STATIONS.length; while (!STATIONS[i].on || STATIONS[i].my && !my.list.length); tune(i); }
export function radioNext() { let i = (audio.station + 1) % STATIONS.length; if (STATIONS[i].my && !my.list.length) i = 0; tune(i); }
let noise, next = 0, step = 0, mel = 2;
export function startAudio() {
  if (A) { A.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { A = new C(); } catch { return; } out = A.createGain(); out.gain.value = audio.muted ? 0 : .6; const cmp = A.createDynamicsCompressor(); out.connect(cmp).connect(A.destination);
  noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const G = v => { const g = A.createGain(); g.gain.value = v; return g; }, F = (t, f, q = 1) => { const x = A.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q; return x; }, L = () => { const s = A.createBufferSource(); s.buffer = noise; s.loop = true; s.start(); return s; };
  engF = F('lowpass', 500, 2); engG = G(0); eng = [1, .5, 1.505].map((m, i) => { const o = A.createOscillator(); o.type = i ? 'square' : 'sawtooth'; o.frequency.value = 40 * m; const g = G(i ? .3 : .5); o.connect(g).connect(engF); o.start(); return [o, m]; }); engF.connect(engG).connect(out);
  skidG = G(0); skid = F('bandpass', 1500, 5); L().connect(skid).connect(skidG).connect(out);
  sir = A.createOscillator(); sir.type = 'triangle'; sirG = G(0); sir.connect(sirG).connect(out); sir.start(); waveG = G(.03); L().connect(F('lowpass', 420, .6)).connect(waveG).connect(out); windG = G(0); L().connect(F('bandpass', 900, .5)).connect(windG).connect(out); radG = G(0); radG.connect(out); songG = G(0); songG.connect(out); mineG = G(0); mineG.connect(out); my.attach(A, mineG, () => audio.shuffle); audio.on = true;
}
export function wind(v) { if (A && windG) windG.gain.setTargetAtTime(v * v * .5, A.currentTime, .12); }
export function mute(v) { audio.muted = v; if (A) out.gain.setTargetAtTime(v ? 0 : .6, A.currentTime, .05); }
export const suspend = v => { my.sleep(v); if (A) v ? A.suspend() : A.resume(); };
function tone(f, t, d, v, type = 'triangle', to = out, f2) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .02); }
function hiss(t, d, v, f, type = 'highpass', to = out) { const s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + d); }
export function sfx(k, v = 1) {
  if (!A || A.state !== 'running') return; const t = A.currentTime;
  if (k === 'crash') { hiss(t, .35, .5 * v, 700, 'lowpass'); tone(120, t, .2, .4 * v, 'square', out, 45); hiss(t + .03, .25, .12 * v, 3500); }
  // 銃: 0 拳銃 1 短機関銃 2 散弾 3 狙撃 4 花火砲
  if (k === 'shot') { const [d, a, f, b] = [[.16, .5, 1500, 190], [.09, .34, 1900, 230], [.34, .7, 900, 120], [.5, .65, 1200, 150], [.3, .4, 500, 110]][v]; hiss(t, d, a, f, 'bandpass'); hiss(t, d * .4, a * .6, 3200); tone(b, t, d * .7, a * .7, 'sine', out, 45); if (v > 1) hiss(t + .09, d * 1.8, a * .14, 700, 'lowpass'); }
  if (k === 'hush') { hiss(t, .09, .22, 2400, 'bandpass'); tone(320, t, .06, .12, 'sine', out, 120); } if (k === 'reload') { for (const [q, f] of [[0, 1500], [.22, 1100], [.4, 2100]]) hiss(t + q, .04, .25, f, 'bandpass'); } if (k === 'clink') tone(1900 + Math.random() * 900, t, .12, .07, 'triangle', out, 900); if (k === 'ping') { tone(1320 * v, t, .1, .13, 'triangle'); tone(1980 * v, t + .05, .16, .1, 'sine'); }
  if (k === 'blast') { hiss(t, .8, .6, 380, 'lowpass'); tone(95, t, .6, .6, 'sine', out, 28); hiss(t + .1, .9, .12, 2400); } if (k === 'growl') { tone(92, t, .8, .32 * v, 'sawtooth', out, 58); tone(131, t + .04, .6, .16 * v, 'square', out, 70); hiss(t, .6, .1, 420, 'lowpass'); } if (k === 'squeal') { tone(520, t, .22, .11 * v, 'sawtooth', out, 760); tone(690, t + .16, .3, .1 * v, 'sawtooth', out, 330); }
  if (k === 'carve') hiss(t, .2, .12 * v, 2600, 'bandpass'); if (k === 'land') { hiss(t, .28, .32 * v, 900, 'lowpass'); tone(85, t, .14, .3 * v, 'sine', out, 45); } if (k === 'beep') tone(1760, t, .07, .12 * v, 'square'); if (k === 'rumble') { hiss(t, .5, .4 * v, 210, 'lowpass'); tone(44, t, .4, .25 * v, 'sine', out, 34); }
  if (k === 'pulse') { tone(900, t, .4, .35, 'sine', out, 70); hiss(t, .3, .2, 900, 'bandpass'); }
  if (k === 'pick') [76, 83, 88].forEach((n, i) => tone(mid(n), t + i * .07, .3, .2)); if (k === 'win') [67, 71, 74, 79, 83, 86].forEach((n, i) => tone(mid(n), t + i * .11, .6, .2));
  if (k === 'fail') [62, 59, 55].forEach((n, i) => tone(mid(n), t + i * .2, .5, .2, 'square')); if (k === 'alert') [81, 76, 81].forEach((n, i) => tone(mid(n), t + i * .1, .14, .16, 'square'));
  if (k === 'nitro') { hiss(t, 1.1, .4, 700, 'bandpass'); tone(90, t, .8, .3, 'sawtooth', out, 260); }
  if (k === 'cheer') for (let i = 0; i < 5; i++) hiss(t + i * .09, .7 + Math.random() * .5, .07 * v, 700 + Math.random() * 900, 'bandpass'); if (k === 'cheer' && v > .7) for (let i = 0; i < 4; i++) tone(500 + Math.random() * 420, t + Math.random() * .3, .5, .02 * v, 'triangle', out, 700 + Math.random() * 400);
  if (k === 'gong') { tone(131, t, 3.4, .34 * v, 'sine'); tone(311, t, 2.2, .14 * v, 'sine'); tone(523, t, .9, .07 * v, 'triangle'); hiss(t, .06, .12, 1200, 'bandpass'); }
  if (k === 'bell') { tone(1180, t, .3, .1 * v, 'triangle'); tone(1770, t, .2, .05 * v, 'sine'); }
  if (k === 'punch') { tone(210, t, .09, .5 * v, 'sine', out, 70); hiss(t, .06, .4 * v, 1400, 'bandpass'); } if (k === 'kick') { tone(150, t, .18, .65, 'sine', out, 42); hiss(t, .1, .5, 900, 'bandpass'); } if (k === 'whoosh') hiss(t, .12, .13 * v, 1100, 'bandpass');
  if (k === 'scream') for (let i = 0; i < 5; i++) tone(620 + i * 90 + Math.random() * 60, t + i * .05, 1.1, .035, 'triangle', out, 900 + i * 70); if (k === 'boom') { tone(70, t, .5, .22, 'sine', out, 32); hiss(t + .05, .9, .05, 2600); }
  if (k === 'tease') for (let i = 0; i < 2 + v; i++) tone(mid(72 + i * 4), t + i * .07, .2, .1 + v * .02); if (k === 'reach') [69, 69, 76].forEach((n, i) => tone(mid(n), t + i * .13, .22, .16, 'square'));
  if (k === 'freeze') { tone(55, t, 1.6, .5, 'sawtooth', out, 30); tone(mid(93), t + 1.7, 1.2, .25, 'sine'); } if (k === 'rush') [60, 64, 67, 72, 76, 79, 84, 88, 91].forEach((n, i) => { tone(mid(n), t + i * .08, .7, .16); tone(mid(n - 12), t + i * .08, .5, .1, 'square'); });
  if (k === 'add') [79, 84, 91].forEach((n, i) => tone(mid(n), t + i * .05, .35, .2, 'square')); if (k === 'end') [72, 67, 64, 60].forEach((n, i) => tone(mid(n), t + i * .22, .6, .16));
  if (k === 'chop') { hiss(t, .07, .2 * v, 260, 'lowpass'); return; } if (k === 'pin') tone(2300 + Math.random() * 900, t, .035, .05, 'sine'); if (k === 'door') hiss(t, .12, .4, 500, 'lowpass'); if (k === 'horn') { tone(392, t, .4, .13, 'square'); tone(494, t, .4, .13, 'square'); } if (k === 'splash') hiss(t, .7, .35, 1000, 'bandpass'); if (k === 'hit') tone(170, t, .15, .5, 'sine', out, 60); if (k === 'ui') tone(660, t, .07, .12);
}
const mid = n => 440 * 2 ** ((n - 69) / 12);
export function audioFrame(car, siren, tideNear, shop = 0) {
  if (!A || A.state !== 'running') return; const t = A.currentTime, set = (p, v, k = .06) => p.setTargetAtTime(v, t, k);
  if (car && car.hp > 0) { const s = Math.abs(car.vf || 0), g = car.type.max / 4.2, r = .35 + (s % g) / g * .65, f = (car.type.two ? 62 : 38) * (1 + r * 1.9) * (s < 1 ? .62 : 1); for (const [o, m] of eng) set(o.frequency, f * m); set(engF.frequency, 260 + r * 700 + Math.abs(car.ctl.throttle) * 500); set(engG.gain, .1 + Math.abs(car.ctl.throttle) * .06); set(skidG.gain, car.air <= 0 && !car.type.boat ? Math.min(.2, Math.max(0, (car.slip || 0) - 3.5) * .03) : 0); } else { set(engG.gain, 0); set(skidG.gain, 0); }
  set(sir.frequency, 700 + Math.sin(t * 5) * 210, .02); set(sirG.gain, siren * .07, .2); set(waveG.gain, .02 + tideNear * .14, .3);
  // 音楽: ラッシュ中だけは専用の曲にゆずる
  const st = STATIONS[audio.station], lv = audio.rush ? 0 : (car ? 1 : shop) * audio.vol; if (st.on && !st.my) compose(audio.station - 1); set(songG.gain, st.on && !st.my ? lv * .8 : 0, .2); set(mineG.gain, st.my ? lv : 0, .2); my.hold(!st.my || audio.rush); set(radG.gain, audio.rush ? .2 : 0, .15); if (!audio.rush) return; const S = RUSH, sp = 60 / S.bpm / 4; if (next < t) next = t + .05;
  while (next < t + .15) { const b = step % 16, ch = S.prog[(step >> 4) % 4], T = next + (b % 2 ? sp * .16 : 0);
    if (b % 8 === 0 || b === 10) tone(110, T, .22, .7, 'sine', radG, 42); if (b % 8 === 4) hiss(T, .16, .32, 1700, 'highpass', radG); if (b % 2 === 0) hiss(T, .04, .1, 7500, 'highpass', radG);
    if ([0, 3, 6, 8, 11, 14].includes(b)) tone(mid(S.root - 12 + ch[0]), T, sp * 2.2, .34, 'triangle', radG); if (b === 0 || b === 6 || b === 12) ch.forEach(n => tone(mid(S.root + n), T, sp * 5, .055, S.wave, radG));
    if (b % 2 === 0 && Math.random() < S.dens) { mel = Math.max(0, Math.min(S.mel.length - 1, mel + (Math.random() * 3 | 0) - 1)); tone(mid(S.root + S.mel[mel] + ch[0] * 0), T, sp * 3, .13, 'triangle', radG); } next += sp; step++; }
}
