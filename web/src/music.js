// A tiny 16-bit-style music player: pulse lead with vibrato, string pad chords, triangle bass,
// arpeggios and noise drums, all synthesized (no files). Songs are original.
import { audioOut, isMuted } from './sfx.js';

const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function midi(n) {
  const m = /^([A-G](?:#|b)?)(-?\d)$/.exec(n);
  return m ? 12 * (Number(m[2]) + 1) + NOTE[m[1]] : null;
}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function chordNotes(sym) {
  const m = /^([A-G](?:#|b)?)(m?)(7?)$/.exec(sym);
  if (!m) return [];
  const root = NOTE[m[1]];
  const third = m[2] ? 3 : 4;
  const out = [root, root + third, root + 7];
  if (m[3]) out.push(root + (m[2] ? 10 : 10));
  return out;
}

// melody helper: "A4:4 C5:2 r:2" → [[note, steps], ...]
const mel = (str) => str.trim().split(/\s+/).map((tok) => {
  const [n, l] = tok.split(':');
  return [n, Number(l)];
});

export const SONGS = {
  battle: {
    bpm: 150,
    loop: true,
    chords: ['Am', 'Am', 'F', 'F', 'G', 'G', 'Em', 'E', 'Am', 'Am', 'F', 'G', 'Dm', 'Dm', 'E', 'E'],
    lead: mel(`
      A4:4 C5:2 E5:2 A5:4 G5:2 E5:2   F5:2 E5:2 D5:2 C5:2 E5:6 r:2
      F4:4 A4:2 C5:2 F5:4 E5:2 C5:2   D5:2 C5:2 A4:2 C5:2 A4:6 r:2
      G4:4 B4:2 D5:2 G5:4 F5:2 D5:2   E5:2 D5:2 B4:2 D5:2 G5:6 r:2
      E5:4 G5:2 B5:2 A5:4 G5:2 E5:2   G#5:4 E5:2 B4:2 G#4:4 B4:4
      A5:6 G5:2 E5:4 C5:4             D5:2 E5:2 C5:2 A4:2 E5:8
      F5:6 E5:2 C5:4 A4:4             B4:2 C5:2 D5:2 G5:2 F5:4 D5:4
      D5:4 F5:4 A5:4 F5:4             G5:2 F5:2 E5:2 D5:2 F5:4 A5:4
      G#5:4 B5:4 E6:6 D6:2            B5:2 G#5:2 E5:2 D5:2 E5:4 r:4`),
    drums: ['k.h.s.hkk.h.s.h.', 'k.h.s.hkk.h.s.hs'],
    fill: 'k.s.s.ssk.ssssss',
    arp: true,
  },
  boss: {
    bpm: 168,
    loop: true,
    chords: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'A'],
    lead: mel(`
      D5:2 D5:2 F5:2 D5:2 A5:4 G5:2 F5:2   E5:2 F5:2 E5:2 D5:2 C#5:4 D5:4
      D5:2 F5:2 Bb5:4 A5:2 G5:2 F5:4      E5:2 G5:2 C6:4 Bb5:2 A5:2 G5:4
      A5:4 D6:4 C6:2 A5:2 F5:4            G5:2 A5:2 F5:2 E5:2 D5:8
      G5:4 Bb5:4 D6:4 C6:2 Bb5:2          A5:4 C#6:4 E6:4 r:4`),
    drums: ['k.hhs.hhk.kks.hh'],
    fill: 'kksskksskkssssss',
    bass16: true,
  },
  brawl: {
    bpm: 144,
    loop: true,
    chords: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'B'],
    lead: mel(`
      E5:2 E5:2 G5:2 E5:2 A5:2 G5:2 E5:4     D5:2 E5:2 G5:2 B5:4 A5:2 G5:4
      C6:4 B5:2 G5:2 E5:4 G5:4               F#5:2 G5:2 A5:4 D6:4 C6:2 A5:2
      E5:2 E5:2 G5:2 E5:2 A5:2 G5:2 E5:4     B5:4 A5:2 G5:2 E5:8
      E5:2 G5:2 C6:4 B5:2 C6:2 E6:4          D#6:4 B5:4 F#5:4 B4:4`),
    drums: ['k.h.s.h.k.k.s.h.', 'k.h.s.hkk.h.s.hh'],
    fill: 'k.s.s.s.ssssssss',
    bass16: true,
  },
  sneak: {
    bpm: 96,
    loop: true,
    chords: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'Am', 'B'],
    lead: mel(`
      r:8 E5:2 r:2 G5:2 r:2         F#5:4 E5:4 r:8
      r:8 E5:2 r:2 C5:2 r:2         D5:8 r:8
      r:8 E5:2 r:2 G5:2 r:2         B5:4 A5:4 r:8
      r:8 A4:2 r:2 C5:2 r:2         B4:8 D#5:8`),
    drums: ['k.......h...h...', 'k.....k.h...h...'],
    fill: 'k.......h.h.s.ss',
    soft: true,
  },
  clear: {
    bpm: 160,
    loop: false,
    chords: ['C', 'C'],
    lead: mel('C5:2 E5:2 G5:2 C6:6 B5:2 C6:2 D6:2 E6:10 r:4'),
    drums: ['k...s...k.k.s...', 'k...............'],
    padHold: true,
  },
  over: {
    bpm: 84,
    loop: false,
    chords: ['Am', 'Dm', 'E', 'Am'],
    lead: mel('E5:4 D#5:4 D5:4 C#5:4 C5:4 B4:4 G#4:8 A4:16 r:16'),
    drums: ['................'],
    padHold: true,
  },
};

class Player {
  constructor() {
    this.song = null;
    this.timer = null;
    this.gain = null;
    this.pulse = null;
  }

  setup() {
    const a = audioOut();
    if (!a) return null;
    const c = a.ctx;
    if (!this.gain) {
      this.gain = c.createGain();
      this.gain.gain.value = 0.32;
      this.gain.connect(a.out);
      // 25% pulse wave for the lead
      const n = 32;
      const re = new Float32Array(n);
      const im = new Float32Array(n);
      for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25);
      this.pulse = c.createPeriodicWave(re, im);
      const nb = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb;
    }
    return c;
  }

  play(name) {
    const song = SONGS[name];
    if (!song) return;
    if (this.song === song && this.timer) return;
    this.stop();
    const c = this.setup();
    if (!c) return;
    this.song = song;
    this.name = name;
    this.step = 0;
    this.stepDur = 60 / song.bpm / 4;
    this.next = c.currentTime + 0.08;
    this.total = song.chords.length * 16;
    // lead: note start steps
    this.leadAt = new Map();
    let s = 0;
    for (const [n, l] of song.lead) {
      if (n !== 'r') this.leadAt.set(s, [n, l]);
      s += l;
    }
    this.gain.gain.cancelScheduledValues(c.currentTime);
    this.gain.gain.setValueAtTime(0.32, c.currentTime);
    this.timer = setInterval(() => this.tick(), 25);
    this.tick();
  }

  /** play a one-shot jingle, then go back to `resume` */
  jingle(name, resume) {
    const song = SONGS[name];
    if (!song) return;
    this.play(name);
    this.after = resume || null;
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.song = null;
    this.after = null;
  }

  tick() {
    const c = this.setup();
    if (!c || !this.song) return;
    this.gain.gain.value = isMuted() ? 0 : 0.32;
    while (this.next < c.currentTime + 0.15) {
      if (this.step >= this.total) {
        if (this.song.loop) this.step = 0;
        else {
          const after = this.after;
          this.stop();
          if (after) this.play(after);
          return;
        }
      }
      this.schedule(c, this.step, this.next);
      this.step++;
      this.next += this.stepDur;
    }
  }

  schedule(c, step, t) {
    const song = this.song;
    const bar = Math.floor(step / 16);
    const s16 = step % 16;
    const chord = chordNotes(song.chords[bar]);
    const sd = this.stepDur;
    // pad: chord at the start of each bar (held) or on beats
    if (s16 === 0) for (const n of chord) this.voice(c, 'pad', hz(60 + n), t, sd * (song.padHold ? 16 : 15), 0.05);
    // bass
    if (chord.length) {
      const root = 36 + chord[0];
      if (song.bass16) this.voice(c, 'bass', hz(root + (s16 % 4 === 2 ? 7 : s16 % 8 === 6 ? 12 : 0)), t, sd * 0.9, 0.22);
      else if (s16 % 2 === 0 && !song.padHold) this.voice(c, 'bass', hz(root + (s16 % 4 === 2 ? 12 : 0)), t, sd * 1.8, 0.24);
      else if (song.padHold && s16 === 0) this.voice(c, 'bass', hz(root), t, sd * 14, 0.2);
    }
    // arpeggio
    if (song.arp && chord.length) {
      const n = chord[s16 % chord.length] + 72 + (s16 % 8 >= 4 ? 12 : 0);
      this.voice(c, 'arp', hz(n), t, sd * 0.8, 0.035);
    }
    // lead
    const L = this.leadAt.get(step);
    if (L) {
      const m = midi(L[0]);
      if (m) this.voice(c, 'lead', hz(m), t, sd * L[1] * 0.95, 0.11);
    }
    // drums
    const pats = song.drums;
    const isFill = song.fill && bar === song.chords.length - 1;
    const pat = isFill ? song.fill : pats[bar % pats.length];
    const d = pat[s16];
    if (d === 'k') this.drum(c, 'kick', t);
    else if (d === 's') this.drum(c, 'snare', t);
    else if (d === 'h') this.drum(c, 'hat', t);
  }

  voice(c, kind, f, t, dur, vol) {
    const g = c.createGain();
    g.connect(this.gain);
    if (kind === 'pad') {
      // two detuned saws through a soft lowpass: a string section
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1600;
      lp.connect(g);
      for (const det of [-7, 7]) {
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.3);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.25, dur * 0.3));
      g.gain.setValueAtTime(vol, t + dur * 0.85);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.25);
      return;
    }
    const o = c.createOscillator();
    if (kind === 'lead') o.setPeriodicWave(this.pulse);
    else o.type = kind === 'bass' ? 'triangle' : kind === 'arp' ? 'square' : 'square';
    o.frequency.value = f;
    if (kind === 'lead' && dur > 0.25) {
      // delayed vibrato on long notes
      const lfo = c.createOscillator();
      lfo.frequency.value = 5.5;
      const depth = c.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(dur, 0.35));
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.1);
    }
    o.connect(g);
    const a = kind === 'bass' ? 0.005 : 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setTargetAtTime(vol * (kind === 'lead' ? 0.7 : 0.5), t + a, dur * 0.4);
    g.gain.setValueAtTime(vol * 0.5, t + dur);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.06);
    o.start(t);
    o.stop(t + dur + 0.1);
  }

  drum(c, kind, t) {
    const g = c.createGain();
    g.connect(this.gain);
    if (kind === 'kick') {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.2);
      return;
    }
    const n = c.createBufferSource();
    n.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = kind === 'hat' ? 'highpass' : 'bandpass';
    f.frequency.value = kind === 'hat' ? 7000 : 1800;
    const dur = kind === 'hat' ? 0.04 : 0.14;
    g.gain.setValueAtTime(kind === 'hat' ? 0.08 : 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.connect(f).connect(g);
    n.start(t);
    n.stop(t + dur + 0.02);
    if (kind === 'snare') {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(220, t);
      o.frequency.exponentialRampToValueAtTime(120, t + 0.08);
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.18, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(g2).connect(this.gain);
      o.start(t);
      o.stop(t + 0.12);
    }
  }
}

export const music = new Player();
