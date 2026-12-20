// Tiny synthesized sound effects (WebAudio, no files).
let ctx = null;
let master = null;
let muted = false;
try {
  muted = localStorage.getItem('vrmviewer.mute') === '1';
} catch {
  /* ignore */
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    // a short echo on everything, like the old 16-bit consoles
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.17;
    const fb = ctx.createGain();
    fb.gain.value = 0.3;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
    master.connect(delay);
    delay.connect(lp).connect(fb).connect(delay);
    lp.connect(wet).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// user-supplied sound files replace the synthesized ones (slot -> AudioBuffer)
const custom = new Map();
export function setCustomSound(slot, buffer) {
  const list = Array.isArray(buffer) ? buffer.filter(Boolean) : buffer ? [buffer] : [];
  if (list.length) custom.set(slot, list);
  else custom.delete(slot);
}
export function hasCustomSound(slot) {
  return custom.has(slot);
}
export async function decodeSound(arrayBuffer) {
  const c = ac();
  if (!c) throw new Error('no audio');
  return await c.decodeAudioData(arrayBuffer.slice(0));
}
// bundled CC0 recordings (used when the player has not chosen their own sound)
const builtin = new Map();
let builtinOn = false;
try {
  builtinOn = localStorage.getItem('vrmviewer.sfxBuiltin') === '1'; // synthesized sounds by default
} catch {
  /* ignore */
}
export function setBuiltinSound(slot, list) {
  if (list && list.length) builtin.set(slot, list);
  else builtin.delete(slot);
}
export const hasBuiltinSound = (slot) => builtin.has(slot);
export const isBuiltinOn = () => builtinOn;
export function setBuiltinOn(on) {
  builtinOn = !!on;
  try {
    localStorage.setItem('vrmviewer.sfxBuiltin', on ? '1' : '0');
  } catch {
    /* ignore */
  }
}
export function playCustom(slot, vol = 1, vary = 0.06) {
  const c = ac();
  const list = custom.get(slot) || (builtinOn ? builtin.get(slot) : null);
  if (!c || !list || muted) return false;
  const src = c.createBufferSource();
  src.buffer = list[Math.floor(Math.random() * list.length)]; // several takes: pick one at random
  src.playbackRate.value = 1 + (Math.random() * 2 - 1) * vary;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(g).connect(master);
  src.start();
  return true;
}

export function setMuted(m) {
  muted = m;
  try {
    localStorage.setItem('vrmviewer.mute', m ? '1' : '0');
  } catch {
    /* ignore */
  }
}
export const isMuted = () => muted;
export function unlockAudio() {
  ac();
}
/** for the music player */
export function audioOut() {
  const c = ac();
  return c ? { ctx: c, out: master } : null;
}

function noise(dur) {
  const c = ctx;
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

function env(node, t0, a, peak, d) {
  node.gain.setValueAtTime(0.0001, t0);
  node.gain.exponentialRampToValueAtTime(peak, t0 + a);
  node.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
}

function burst(freq, q, dur, vol, type = 'bandpass') {
  const c = ac();
  if (!c || muted) return;
  const t = c.currentTime;
  const n = noise(dur + 0.05);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  env(g, t, 0.004, vol, dur);
  n.connect(f).connect(g).connect(master);
  n.start(t);
  n.stop(t + dur + 0.05);
}

function tone(f0, f1, dur, vol, type = 'sine', delay = 0) {
  const c = ac();
  if (!c || muted) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = c.createGain();
  env(g, t, 0.01, vol, dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// heavy fighting-game impacts, layered like the real thing:
//  a sub boom (the weight), a meaty slap (the body), a sharp crack (the snap) and a short room tail,
//  all pushed through hard saturation and a compressor so they hit loud and fat.
let hitBus = null;
function bus(c) {
  if (hitBus) return hitBus;
  const input = c.createGain();
  const shaper = c.createWaveShaper();
  const n = 2048;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * 5) * 0.95;
  }
  shaper.curve = curve;
  shaper.oversample = '2x';
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 6;
  comp.ratio.value = 10;
  comp.attack.value = 0.001;
  comp.release.value = 0.12;
  const out = c.createGain();
  out.gain.value = 1.3;
  input.connect(shaper).connect(comp).connect(out).connect(master);
  // a short, dark room tail gives the hit a sense of space and weight
  const conv = c.createConvolver();
  const len = Math.floor(c.sampleRate * 0.28);
  const ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3.5);
  }
  conv.buffer = ir;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1800;
  const wet = c.createGain();
  wet.gain.value = 0.35;
  comp.connect(conv);
  conv.connect(lp).connect(wet).connect(master);
  hitBus = input;
  return hitBus;
}
function env2(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function impact({ boomF = 70, boomEnd = 32, boomDur = 0.3, boomVol = 1.2, slapF = 320, slapQ = 3, slapDur = 0.12, slapVol = 1.0,
  snapF = 2600, snapDur = 0.025, snapVol = 0.7, bodyF = 900, bodyDur = 0.16, bodyVol = 0.9, ring = 0, delay = 0 }) {
  const c = ac();
  if (!c || muted) return;
  const out = bus(c);
  const t = c.currentTime + delay;
  // 1) sub boom: a sine that drops in pitch, plus its octave for punch on small speakers
  for (const [mul, vol] of [[1, boomVol], [2, boomVol * 0.75], [3, boomVol * 0.25]]) {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(boomF * mul * 1.8, t);
    o.frequency.exponentialRampToValueAtTime(boomF * mul, t + 0.02);
    o.frequency.exponentialRampToValueAtTime(boomEnd * mul, t + boomDur);
    const g = c.createGain();
    env2(g, t, 0.003, vol, boomDur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + boomDur + 0.05);
  }
  // 2) meaty slap: resonant band of noise sweeping down
  const ns = noise(slapDur + 0.05);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = slapQ;
  bp.frequency.setValueAtTime(slapF * 2.2, t);
  bp.frequency.exponentialRampToValueAtTime(slapF * 0.6, t + slapDur);
  const sg = c.createGain();
  env2(sg, t, 0.002, slapVol, slapDur);
  ns.connect(bp).connect(sg).connect(out);
  ns.start(t);
  ns.stop(t + slapDur + 0.05);
  // 3) body thud: low-passed noise
  const nb = noise(bodyDur + 0.05);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 1.5;
  lp.frequency.setValueAtTime(bodyF, t);
  lp.frequency.exponentialRampToValueAtTime(bodyF * 0.18, t + bodyDur);
  const bg = c.createGain();
  env2(bg, t, 0.002, bodyVol, bodyDur);
  nb.connect(lp).connect(bg).connect(out);
  nb.start(t);
  nb.stop(t + bodyDur + 0.05);
  // 4) snap: a very short bright crack at the very front
  const nc = noise(snapDur + 0.02);
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = snapF;
  const cg = c.createGain();
  env2(cg, t, 0.001, snapVol * 1.6, snapDur);
  nc.connect(hp).connect(cg).connect(master); // keep the crack crisp: it skips the compressor
  nc.start(t);
  nc.stop(t + snapDur + 0.02);
  // a metallic ring for pipes
  if (ring) {
    for (const f of [ring, ring * 2.76, ring * 5.4]) {
      const r = c.createOscillator();
      r.type = 'triangle';
      r.frequency.value = f;
      const rg = c.createGain();
      env2(rg, t, 0.001, 0.16, 0.45);
      r.connect(rg).connect(master);
      r.start(t);
      r.stop(t + 0.5);
    }
  }
}

export const sfx = {
  // light jab "bishi", body blow "doka", big hit "dokoo", finisher "bakii", pipe "gakin", taking a hit "dosu", falling "dosun"
  punch(kind = 'mid') {
    if (playCustom(kind, 1.6)) return;
    const v = 0.92 + Math.random() * 0.16;
    if (kind === 'light') impact({ boomF: 85 * v, boomEnd: 45, boomDur: 0.16, boomVol: 0.8, slapF: 520 * v, slapDur: 0.07, slapVol: 0.9, snapVol: 0.6, bodyF: 1200, bodyDur: 0.08, bodyVol: 0.6 });
    else if (kind === 'mid') impact({ boomF: 72 * v, boomEnd: 36, boomDur: 0.26, boomVol: 1.1, slapF: 380 * v, slapDur: 0.11, slapVol: 1.0, snapVol: 0.65, bodyF: 950, bodyDur: 0.14, bodyVol: 0.85 });
    else if (kind === 'heavy') {
      impact({ boomF: 60 * v, boomEnd: 28, boomDur: 0.42, boomVol: 1.4, slapF: 300 * v, slapQ: 2.5, slapDur: 0.16, slapVol: 1.1, snapF: 2000, snapDur: 0.035, snapVol: 0.8, bodyF: 800, bodyDur: 0.22, bodyVol: 1.0 });
      impact({ boomF: 45, boomEnd: 25, boomDur: 0.35, boomVol: 0.8, slapF: 200, slapDur: 0.14, slapVol: 0.5, snapVol: 0.2, bodyF: 500, bodyDur: 0.2, bodyVol: 0.6, delay: 0.045 });
    } else if (kind === 'pipe') impact({ boomF: 80 * v, boomEnd: 40, boomDur: 0.22, boomVol: 1.0, slapF: 700, slapDur: 0.08, slapVol: 0.7, snapF: 3200, snapVol: 0.9, bodyF: 1400, bodyDur: 0.1, bodyVol: 0.6, ring: 760 * v });
    else if (kind === 'hurt') impact({ boomF: 62 * v, boomEnd: 30, boomDur: 0.32, boomVol: 1.2, slapF: 280 * v, slapDur: 0.14, slapVol: 1.0, snapVol: 0.45, bodyF: 700, bodyDur: 0.18, bodyVol: 0.9 });
    else if (kind === 'thud') impact({ boomF: 50, boomEnd: 24, boomDur: 0.5, boomVol: 1.3, slapF: 180, slapQ: 1.5, slapDur: 0.2, slapVol: 0.8, snapVol: 0.15, bodyF: 400, bodyDur: 0.3, bodyVol: 1.0 });
  },

  whoosh(tier = 1) {
    if (playCustom('whoosh', 1.0, 0.1)) return;
    burst(900 + tier * 300, 0.8, 0.08 + tier * 0.04, 0.15 + tier * 0.05, 'bandpass');
  },
  hit(tier = 1) {
    burst(260 - tier * 50, 1.2, 0.08 + tier * 0.05, 0.6 + tier * 0.15, 'lowpass');
    tone(180 - tier * 30, 50, 0.12 + tier * 0.05, 0.5);
    if (tier >= 3) burst(2500, 0.7, 0.12, 0.25);
  },
  guard() {
    tone(1200, 900, 0.06, 0.25, 'square');
    burst(3000, 2, 0.05, 0.2);
  },
  fireball() {
    tone(220, 660, 0.25, 0.25, 'sawtooth');
    burst(1500, 0.6, 0.3, 0.2);
  },
  fireballHit() {
    burst(600, 0.8, 0.25, 0.6, 'lowpass');
    tone(300, 60, 0.3, 0.4);
  },
  shout() {
    tone(500, 320, 0.18, 0.18, 'triangle');
  },
  superFlash() {
    tone(120, 1200, 0.6, 0.3, 'sawtooth');
    tone(240, 2400, 0.6, 0.15, 'square', 0.05);
  },
  beam() {
    burst(400, 0.5, 1.1, 0.4, 'lowpass');
    tone(110, 90, 1.1, 0.3, 'sawtooth');
  },
  ko() {
    tone(160, 30, 1.2, 0.7);
    burst(200, 0.6, 0.8, 0.6, 'lowpass');
  },
  bell() {
    tone(880, 870, 0.8, 0.3);
    tone(1320, 1300, 0.6, 0.15);
  },
  jump() {
    tone(300, 600, 0.1, 0.12, 'triangle');
  },
  land() {
    burst(150, 1, 0.08, 0.3, 'lowpass');
  },
  dash() {
    burst(1800, 0.7, 0.12, 0.2);
  },
  laugh() {
    // a few quick "ha" bursts
    for (let i = 0; i < 3; i++) {
      const f = 520 + Math.random() * 120;
      tone(f, f * 0.8, 0.07, 0.12, 'triangle', i * 0.09);
    }
  },
  breath(strength = 0.5) {
    // a soft "haa": filtered noise in and out
    burst(900, 0.6, 0.35, 0.08 + strength * 0.12, 'lowpass');
  },
  pop() {
    tone(500, 900, 0.08, 0.2, 'triangle');
  },
  win() {
    // C major arpeggio over a chord
    [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 0.16, 'square', i * 0.08));
    [523, 659, 784].forEach((f) => tone(f, f, 0.6, 0.07, 'triangle', 0.32));
  },
  lose() {
    tone(500, 300, 0.35, 0.2, 'triangle');
    tone(380, 200, 0.45, 0.2, 'triangle', 0.3);
  },
  shot(kind = 'pistol') {
    if (kind === 'shotgun') {
      burst(500, 0.6, 0.28, 0.75, 'lowpass');
      burst(2200, 0.5, 0.12, 0.3);
      tone(140, 40, 0.25, 0.4);
    } else if (kind === 'mg') {
      burst(1400, 0.7, 0.05, 0.35);
      tone(260, 90, 0.05, 0.25, 'square');
    } else {
      burst(1100, 0.6, 0.09, 0.45);
      tone(320, 80, 0.08, 0.3, 'square');
    }
  },
  elev() {
    tone(220, 330, 0.5, 0.12, 'sawtooth');
    tone(660, 660, 0.12, 0.12, 'triangle', 0.05);
  },
  knock() {
    burst(300, 2, 0.06, 0.5, 'bandpass');
    burst(300, 2, 0.06, 0.5, 'bandpass');
    setTimeout(() => burst(320, 2, 0.06, 0.5, 'bandpass'), 160);
  },
  huh() {
    tone(500, 800, 0.15, 0.15, 'square');
  },
  spotted() {
    tone(880, 880, 0.08, 0.25, 'square');
    tone(1320, 1320, 0.25, 0.25, 'square', 0.08);
    burst(2500, 1, 0.3, 0.2);
  },
  dart() {
    burst(2500, 1.5, 0.05, 0.3);
    tone(1800, 600, 0.06, 0.12, 'triangle');
  },
  zzz() {
    tone(400, 300, 0.4, 0.12, 'triangle');
  },
  levelUp() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.12, 0.14, 'square', i * 0.06));
    [392, 523, 659].forEach((f) => tone(f, f, 0.7, 0.07, 'triangle', 0.3));
  },
  psy() {
    tone(300, 1200, 0.3, 0.16, 'sine');
    tone(450, 1800, 0.3, 0.1, 'triangle', 0.03);
    burst(3000, 1, 0.25, 0.12);
  },
  lock() {
    tone(1320, 1320, 0.05, 0.12, 'square');
    tone(1760, 1760, 0.05, 0.1, 'square', 0.05);
  },
  missile() {
    burst(900, 0.5, 0.4, 0.4);
    tone(200, 500, 0.35, 0.2, 'sawtooth');
  },
  empty() {
    tone(1500, 1400, 0.03, 0.15, 'square');
  },
  reload(stage = 0) {
    if (stage >= 1) {
      tone(700, 1100, 0.05, 0.2, 'square');
      tone(1200, 1500, 0.04, 0.15, 'square', 0.07);
    } else tone(500, 350, 0.06, 0.18, 'square');
  },
  enemyShot() {
    tone(900, 300, 0.12, 0.12, 'sawtooth');
  },
  hitMark() {
    tone(1800, 1700, 0.03, 0.08, 'triangle');
  },
  explode(size = 1) {
    burst(260, 0.7, 0.35 + size * 0.15, 0.55 + size * 0.1, 'lowpass');
    tone(110, 35, 0.4 + size * 0.1, 0.45);
  },
  pickup() {
    tone(880, 880, 0.07, 0.15, 'square');
    tone(1109, 1109, 0.07, 0.15, 'square', 0.06);
    tone(1319, 1319, 0.16, 0.15, 'square', 0.12);
    tone(659, 659, 0.3, 0.08, 'triangle', 0.12);
  },
  alarm() {
    for (let i = 0; i < 3; i++) tone(520, 760, 0.22, 0.18, 'sawtooth', i * 0.3);
  },
  throwHit() {
    burst(180, 1, 0.3, 0.7, 'lowpass');
    tone(120, 40, 0.35, 0.5);
  },
};
