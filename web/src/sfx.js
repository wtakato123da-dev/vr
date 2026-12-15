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

// heavy beat-'em-up impacts: a low thump + a crack of noise, slightly overdriven
let drive = null;
function driveNode(c) {
  if (drive) return drive;
  drive = c.createWaveShaper();
  const n = 1024;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * 3.2);
  }
  drive.curve = curve;
  const g = c.createGain();
  g.gain.value = 0.9;
  drive.connect(g).connect(master);
  return drive;
}
function impact({ thumpF = 120, thumpEnd = 38, thumpDur = 0.16, thumpVol = 0.9, crackF = 1800, crackQ = 0.9, crackDur = 0.05, crackVol = 0.7, bodyF = 420, bodyDur = 0.09, bodyVol = 0.6, ring = 0, delay = 0 }) {
  const c = ac();
  if (!c || muted) return;
  const out = driveNode(c);
  const t = c.currentTime + delay;
  // the thump
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(thumpF, t);
  o.frequency.exponentialRampToValueAtTime(thumpEnd, t + thumpDur);
  const og = c.createGain();
  og.gain.setValueAtTime(thumpVol, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + thumpDur);
  o.connect(og).connect(out);
  o.start(t);
  o.stop(t + thumpDur + 0.02);
  // the body ("doka")
  const nb = noise(bodyDur + 0.05);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(bodyF * 2.5, t);
  lp.frequency.exponentialRampToValueAtTime(bodyF * 0.5, t + bodyDur);
  const bg = c.createGain();
  bg.gain.setValueAtTime(bodyVol, t);
  bg.gain.exponentialRampToValueAtTime(0.001, t + bodyDur);
  nb.connect(lp).connect(bg).connect(out);
  nb.start(t);
  nb.stop(t + bodyDur + 0.05);
  // the crack ("baki")
  const nc = noise(crackDur + 0.03);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = crackF;
  bp.Q.value = crackQ;
  const cg = c.createGain();
  cg.gain.setValueAtTime(crackVol, t);
  cg.gain.exponentialRampToValueAtTime(0.001, t + crackDur);
  nc.connect(bp).connect(cg).connect(out);
  nc.start(t);
  nc.stop(t + crackDur + 0.03);
  // a metallic ring for pipes
  if (ring) {
    for (const f of [ring, ring * 2.76]) {
      const r = c.createOscillator();
      r.type = 'triangle';
      r.frequency.value = f;
      const rg = c.createGain();
      rg.gain.setValueAtTime(0.18, t);
      rg.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      r.connect(rg).connect(master);
      r.start(t);
      r.stop(t + 0.37);
    }
  }
}

export const sfx = {
  // light jab "bishi", body blow "doka", big hit "dokoo", finisher "bakii", pipe "gakin", taking a hit "dosu", falling "dosun"
  punch(kind = 'mid') {
    const v = 0.9 + Math.random() * 0.2;
    if (kind === 'light') impact({ thumpF: 150 * v, thumpEnd: 60, thumpDur: 0.09, thumpVol: 0.55, crackF: 2600 * v, crackDur: 0.035, crackVol: 0.6, bodyF: 700, bodyDur: 0.05, bodyVol: 0.4 });
    else if (kind === 'mid') impact({ thumpF: 125 * v, thumpEnd: 45, thumpDur: 0.13, thumpVol: 0.8, crackF: 1900 * v, crackDur: 0.045, crackVol: 0.65, bodyF: 480, bodyDur: 0.08, bodyVol: 0.6 });
    else if (kind === 'heavy') {
      impact({ thumpF: 105 * v, thumpEnd: 32, thumpDur: 0.22, thumpVol: 1.0, crackF: 1500 * v, crackQ: 0.7, crackDur: 0.07, crackVol: 0.8, bodyF: 360, bodyDur: 0.14, bodyVol: 0.8 });
      impact({ thumpF: 70, thumpEnd: 30, thumpDur: 0.18, thumpVol: 0.5, crackF: 3200, crackDur: 0.03, crackVol: 0.35, bodyF: 260, bodyDur: 0.1, bodyVol: 0.3, delay: 0.035 });
    } else if (kind === 'pipe') impact({ thumpF: 140 * v, thumpEnd: 50, thumpDur: 0.12, thumpVol: 0.7, crackF: 3000, crackDur: 0.05, crackVol: 0.7, bodyF: 600, bodyDur: 0.07, bodyVol: 0.5, ring: 880 * v });
    else if (kind === 'hurt') impact({ thumpF: 95 * v, thumpEnd: 35, thumpDur: 0.18, thumpVol: 0.9, crackF: 1200, crackDur: 0.05, crackVol: 0.45, bodyF: 320, bodyDur: 0.12, bodyVol: 0.7 });
    else if (kind === 'thud') impact({ thumpF: 75, thumpEnd: 28, thumpDur: 0.28, thumpVol: 0.9, crackF: 700, crackDur: 0.06, crackVol: 0.3, bodyF: 200, bodyDur: 0.2, bodyVol: 0.8 });
  },
  whoosh(tier = 1) {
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
