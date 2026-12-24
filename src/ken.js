// 剣と魔法: 岩ごと抜けた聖剣と、擬音がそのまま飛んでいく四つの魔法。アルトコロ王国にいるあいだだけ使える
import * as T from '../vendor/three.module.min.js';
import { clamp, lerp, heightAt, blocked, canvas, tex, FONT } from './world.js';
import { angDiff, nm } from './actors.js';
import { sfx } from './audio.js';
import { deco } from './tenten.js';
const $ = id => document.getElementById(id), S = Math.sin, K = Math.cos, R = Math.random, H = Math.hypot;
export const SPELL = {
  fire: { name: 'ゴウゴウ', b: 'ゴウ<br>ゴウ', mp: 5, w: 0, c: '#ff8a3a', d: 'もえる音をぶつける。ねらった相手と、まわりにも当たる。紙の魔物によく効く' },
  ice: { name: 'カチコチ', b: 'カチ<br>コチ', mp: 7, w: 1, c: '#9fe4ff', d: 'まわりの相手を、こおる音でしばらく止める' },
  bolt: { name: 'ピシャーン', b: 'ピシャ<br>ーン', mp: 11, w: 2, c: '#ffe14a', d: 'おちる音を、近くの相手ぜんぶに落とす' },
  heal: { name: 'ポワワン', b: 'ポワ<br>ワン', mp: 9, w: 3, c: '#a8f0a0', d: 'ほっとする音で、体力をかなり回復する' } };
export const TOP = 15; // 前編で上がれるレベル
export const need = lv => Math.round(10 + lv * 7 + lv * lv * 3.2);
export const STAT = lv => ({ hp: 46 + lv * 14, mp: 16 + lv * 4, pow: 8 + lv * 3, mag: 6 + lv * 3 });
// 飛び出す文字 (4 列 × 6 段) と、数字
export const WORD = ['ゴウ!', 'カチコチ', 'ピシャーン', 'ポワワン', 'ゴツン', 'ボカッ', 'ドゴォ', 'バキッ', 'ドーン', 'くしゃ', 'ビリッ', 'ミス', 'レベルアップ', 'つづく', '、', '…', '。', '・', 'えっ', 'ぺたり', 'チョキン', 'ヒヒーン', 'めでたし', 'シーン'];
const MAX = 64;
export class Words {
  constructor(scene) {
    const t = tex(canvas(1024, 1024, g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const put = (s, x, y, w, h, f) => { g.font = `${f}px ${FONT}`; const m = Math.min(1, (w - 30) / g.measureText(s).width); g.save(); g.translate(x + w / 2, y + h / 2 + 4); g.scale(m, m); g.lineWidth = 30; g.strokeStyle = '#fffdf4'; g.strokeText(s, 0, 0); g.lineWidth = 17; g.strokeStyle = '#2b2440'; g.strokeText(s, 0, 0); g.fillStyle = '#fff'; g.fillText(s, 0, 0); g.restore(); }; WORD.forEach((s, i) => put(s, i % 4 * 256, (i / 4 | 0) * 128, 256, 128, [...s].length === 1 ? 120 : 84)); [...'0123456789+!'].forEach((s, i) => put(s, i % 8 * 128, 768 + (i / 8 | 0) * 128, 128, 128, 104)); }), false);
    const G = new T.InstancedBufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); G.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); G.setIndex([0, 1, 2, 0, 2, 3]); const at = (k, n) => { const a = new T.InstancedBufferAttribute(new Float32Array(MAX * n), n); a.setUsage(T.DynamicDrawUsage); G.setAttribute(k, a); return a; }; this.P = at('at', 4); this.S = at('sz', 4); this.C = at('cell', 4); this.K = at('col', 3); G.instanceCount = 0;
    this.m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: { map: { value: t } }, transparent: true, depthWrite: false, fog: false, vertexShader: 'attribute vec4 at,sz,cell;attribute vec3 col;varying vec2 u;varying vec4 c;void main(){u=cell.xy+uv*cell.zw;c=vec4(col,sz.z);float s=sin(at.w),k=cos(at.w);vec2 p=position.xy*sz.xy;p=vec2(p.x*k-p.y*s,p.x*s+p.y*k);vec4 m=viewMatrix*vec4(at.xyz,1.);m.xy+=p;m.z+=sz.w;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform sampler2D map;varying vec2 u;varying vec4 c;void main(){vec4 t=texture2D(map,u);if(t.a<.04)discard;gl_FragColor=vec4(t.rgb*c.rgb,t.a*c.a);\n#include <colorspace_fragment>\n}' })); this.m.frustumCulled = false; this.m.renderOrder = 9; this.m.visible = false; scene.add(this.m); this.L = []; this.c = new T.Color(); }
  // q: {w 文字の番号, x, y, z, s 大きさ, c 色, life, up, r 傾き, n 数字}
  add(q) { if (this.L.length > 44) this.L.shift(); q = { t: 0, life: .7, s: 1, up: 1.1, r: 0, c: '#fff', ...q }; this.L.push(q); return q; }
  num(n, x, y, z, c = '#fff', s = .5) { const t = String(Math.round(n)); this.add({ n: [...t], x: x + (R() - .5) * .5, y, z: z + (R() - .5) * .5, s, c, life: .75, up: 1.8 }); }
  render(dt, still) { let n = 0; const put = (x, y, z, r, w, h, a, cell, c, d = .3) => { if (n >= MAX) return; this.P.setXYZW(n, x, y, z, r); this.S.setXYZW(n, w, h, a, d); this.C.setXYZW(n, ...cell); this.c.set(c); this.K.setXYZ(n++, this.c.r, this.c.g, this.c.b); };
    this.L = this.L.filter(q => !q.shown && (q.hold || q.t < q.life)); for (const q of this.L) { if (q.once) q.shown = 1; if (!still) q.t += dt; const k = q.t / q.life, pop = q.hold ? 1 : q.t < .1 ? lerp(.3, 1.25, q.t / .1) : q.t < .18 ? lerp(1.25, 1, (q.t - .1) / .08) : 1, a = q.hold ? 1 : clamp((1 - k) * 3.5, 0, 1), y = q.y + (q.hold ? 0 : q.up * k * (2 - k)); if (q.n) { q.n.forEach((d, i) => { const e = '0123456789+!'.indexOf(d), w = q.s * .62; put(q.x, y, q.z, 0, q.s * pop, q.s * pop, a, [e % 8 / 8, 1 - (7 + (e / 8 | 0)) / 8, .125, .125], q.c, .4); const o = (i - (q.n.length - 1) / 2) * w; this.off(n - 1, o); }); } else put(q.x, y, q.z, q.r, q.s * 2 * pop, q.s * pop, a, [q.w % 4 / 4, 1 - ((q.w / 4 | 0) + 1) / 8, .25, .125], q.c); }
    this.m.geometry.instanceCount = n; this.m.visible = n > 0; for (const a of [this.P, this.S, this.C, this.K]) a.needsUpdate = true; }
  // この一枚だけ出す
  now(w, x, y, z, s, c, r = 0) { this.L.push({ w, x, y, z, s, c, r, t: 0, life: 1, hold: 1, once: 1 }); }
  // 数字を画面の横方向へずらす
  off(i, o) { const e = this.right; if (!e) return; this.P.setX(i, this.P.getX(i) + e.x * o); this.P.setZ(i, this.P.getZ(i) + e.z * o); }
}
// 聖剣の技。len 長さ hit 当たる瞬間 r 届く距離 d 威力 arc 前のどこまで当たるか
export const KEN = { ken1: { len: .46, hit: .18, r: 3, d: 24, push: 4.4, all: 1, arc: .1, near: 2 }, ken2: { len: .46, hit: .18, r: 3, d: 26, push: 4.8, all: 1, arc: .1, near: 2 }, ken3: { len: .8, hit: .36, r: 3.4, d: 52, push: 9, down: 1, all: 1, arc: .2, near: 2.2 }, kenj: { len: .62, hit: .26, r: 3.6, d: 46, push: 8, down: 1, all: 1, arc: -1, near: 9 }, kens: { len: 1.05, hit: .98, r: 3.7, d: 40, push: 10, down: 1, all: 1, arc: -1, near: 9 } };
export const SEQ = ['ken1', 'ken2', 'ken3'];
export class Ken {
  constructor(g, scene, io) { this.g = g; this.io = io; this.words = new Words(scene); this.shots = []; this.mp = 20; this.ui = 0; this.H = {}; this.cd = 0; this.v = new T.Vector3(); const over = g.onKo; g.onKo = q => { over?.(q); if (this.on && q.foe && !q.paid) { q.paid = 1; this.gain(q.xp ?? (q.vil ? 60 : 8)); } }; }
  get s() { return this.g.save.ken ||= { lv: 1, exp: 0, sp: {} }; }
  get own() { return !!this.g.save.ken?.got; }
  get on() { return this.own && !this.off && this.g.ehon.in; }
  get live() { const g = this.g; return this.on && g.state === 'play' && !g.player.car; }
  get stat() { return STAT(this.s.lv); }
  get might() { return (1 + (this.s.lv - 1) * .1) * (1 + (this.s.fusen || 0) * .08); }
  // 受けるダメージ (体力の割合) は、レベルが上がるほど軽くなる
  guard(v) { v /= (1 + (this.s.lv - 1) * .065) * (1 + (this.s.nori || 0) * .075); const p = this.g.player; this.words.num(v / 100 * this.stat.hp, p.x, p.y + 1.9, p.z, '#ff7a6a', .5); return v; }
  suit(L) { if (this.own && !this.off && (this.g.ehon.in || this.show)) Object.assign(L, { ken: '#fff8e6', tsuka: '#e8b23a', iwa: this.g.save.ken.iwa === 0 ? null : '#9a958c' }); else L.ken = L.tsuka = L.iwa = null; }
  take() { const s = this.s; s.got = 1; this.mp = this.stat.mp; this.g.guns.dress(); }
  learn(k) { this.s.sp[k] = 1; this.mp = this.stat.mp; sfx('win'); this.g.ui.banner(`魔法「${SPELL[k].name}」をおぼえた`, SPELL[k].d); this.g.trophy?.set('spell', k); this.g.store(); }
  gain(n) { const s = this.s, g = this.g; if (s.lv >= TOP) return; s.exp += n; let up = 0; while (s.lv < TOP && s.exp >= need(s.lv)) { s.exp -= need(s.lv); s.lv++; up++; } if (!up) return; const p = g.player, a = STAT(s.lv - up), b = STAT(s.lv); this.mp = b.mp; p.hp = 100; sfx('win'); sfx('bell'); this.words.add({ w: 12, x: p.x, y: p.y + 2.5, z: p.z, s: 1.1, c: '#ffd23f', life: 1.6, up: .9 }); g.hydro.fx.spray(p.x, p.y + .4, p.z, { n: 40, s: 3, up: 6, c: ['#ffd23f', '#ffffff', '#ff9ec4'], r: .07, life: 1.1 }); g.ui.banner(`レベル ${s.lv}`, s.lv >= TOP ? '前編で上がれるのは、ここまで!' : `体力 +${b.hp - a.hp} ・ ちから +${b.pow - a.pow} ・ まりょく +${b.mag - a.mag}`); g.trophy?.max('ken', s.lv); g.store(); }
  /* ---------- 剣 ---------- */
  // 剣が当たったとき。文字を出して、魔力を少し戻す
  struck(q, dmg, a) { const k = a.m.down ? [6, 8] : [4, 5, 7], w = k[R() * k.length | 0]; this.words.add({ w: q.paper && R() < .3 ? 9 + (R() * 2 | 0) : w, x: q.x, y: q.y + 1.7 * (q.scale || 1) + .3, z: q.z, s: a.m.down ? 1.15 : .8, r: (R() - .5) * .5, c: a.m.down ? '#ffd23f' : '#ffffff', life: .55 }); this.mp = Math.min(this.stat.mp, this.mp + 1.2); void dmg; }
  hurtNum(q, v) { if (this.on) this.words.num(v, q.x, q.y + 1.3 * (q.scale || 1) + .5, q.z, v > 40 ? '#ffd23f' : '#ffffff', v > 40 ? .7 : .5); }
  landed(a, n) { const p = this.g.player, x = p.x + S(p.h) * (a.k === 'ken3' ? 2 : 0), z = p.z + K(p.h) * (a.k === 'ken3' ? 2 : 0); if (!a.m.down) return; sfx('crash', n ? .55 : .3); sfx('kick', 1); this.io.jolt(.22); this.g.villains.ring(x, z, a.m.r * .9, .26, { wave: 1, col: '#fff6d8' }); this.scrap(x, p.y + .2, z, a.k === 'kens' ? 16 : 11); }
  // 紙くずを散らす
  scrap(x, y, z, n = 8, C = ['#fffdf4', '#ffd98a', '#c8c0b0']) { this.g.hydro.fx.spray(x, y, z, { n, s: 5, up: 4, c: C, r: .07, k: .4, life: .8 }); }
  spin() { const g = this.g, p = g.player; if (p.car || p.downT > 0 || p.climb || p.act?.k === 'kens') return; p.act = { k: 'kens', m: { ...KEN.kens }, t: 0, n: 0 }; sfx('whoosh', 1.6); }
  /* ---------- 魔法 ---------- */
  aim(r = 17, w = 1.2) { const g = this.g, p = g.player; let b = null, bd = 1e9; for (const q of g.fight.foes()) { if (q.hide) continue; const d = H(q.x - p.x, q.z - p.z); if (d > r || Math.abs(q.y - p.y) > 6) continue; const a = Math.abs(angDiff(Math.atan2(q.x - p.x, q.z - p.z), g.camYaw)), s = d + a * 6; if ((a < w || d < 4) && s < bd) { bd = s; b = q; } } return b; }
  cast(k) {
    const g = this.g, p = g.player, D = SPELL[k], s = this.s; if (!this.live || p.downT > 0 || p.climb || this.cd > 0) return; if (!s.sp[k]) return g.ui.toast('その魔法は、まだおぼえていない'); if (this.mp < D.mp) { sfx('fail'); this.cd = .3; return g.ui.toast('魔力が足りない。剣を当てると、少し戻る'); }
    if (k === 'heal' && p.hp >= 99) return g.ui.toast('体力は、もういっぱい'); this.mp -= D.mp; this.cd = .42; this.idle = 0; s.n = (s.n || 0) + 1; const M = this.might, A = g.hydro.fx; p.act = null; p.lx = p.lz = 0; const t = this.aim(k === 'fire' ? 20 : 14, k === 'fire' ? 1.2 : 9); if (t) p.h = Math.atan2(t.x - p.x, t.z - p.z); else if (p.v < .5) p.h = g.camYaw; this.pose = { k: k === 'heal' || k === 'bolt' ? 'raise' : 'cast', t: .38, d: .38 };
    if (k === 'fire') { sfx('fire'); sfx('whoosh', 1.4); this.shots.push({ x: p.x + S(p.h) * .9, y: p.y + 1.25, z: p.z + K(p.h) * .9, h: p.h, tgt: t, t: 0, w: this.words.add({ w: 0, x: p.x, y: p.y, z: p.z, s: 1.25, c: '#ff9a3a', hold: 1 }) }); }
    if (k === 'ice') { sfx('freeze'); this.words.add({ w: 1, x: p.x, y: p.y + 2.4, z: p.z, s: 1.4, c: D.c, life: .9 }); g.villains.ring(p.x, p.z, 7.5, .35, { wave: 1, col: '#c8f0ff' }); A.spray(p.x, p.y + .5, p.z, { n: 40, s: 9, up: 2.4, c: ['#e9fdff', '#bfeaff', '#ffffff'], r: .08, life: .8 }); for (const q of g.fight.foes()) if (H(q.x - p.x, q.z - p.z) < 7.5 && Math.abs(q.y - p.y) < 4) { q.fz = g.time + (q.vil ? .1 : 3.4); this.hit(q, 15 * M, 0, 0, 0, 0); if (q.vil && !q.mv) q.cd = Math.max(q.cd || 0, 1.6); } }
    if (k === 'bolt') { sfx('thunder'); const L = g.fight.foes().map(q => [q, H(q.x - p.x, q.z - p.z)]).filter(q => q[1] < 15).sort((a, b) => a[1] - b[1]).slice(0, 5); if (!L.length) { const x = p.x + S(p.h) * 5, z = p.z + K(p.h) * 5; this.strike(x, p.y, z); } L.forEach(([q], i) => g.hydro.later.push({ t: i * .09, f: () => { this.strike(q.x, q.y, q.z); this.hit(q, 44 * M, 0, 0, 3, 1); } })); }
    if (k === 'heal') { sfx('bell'); const v = Math.min(100 - p.hp, 48); p.hp += v; this.words.add({ w: 3, x: p.x, y: p.y + 2.3, z: p.z, s: 1.2, c: D.c, life: 1 }); this.words.num(v / 100 * this.stat.hp, p.x, p.y + 1.6, p.z, '#a8f0a0', .55); A.spray(p.x, p.y + .2, p.z, { n: 30, s: 1.6, up: 4, c: ['#a8f0a0', '#ffffff', '#ffe9a8'], r: .07, life: 1.2 }); g.trophy?.add('uheal'); } g.guns.dress(); }
  strike(x, y, z) { this.words.add({ w: 2, x, y: y + 3, z, s: 1.3, c: '#ffe14a', life: .6, up: -.6, r: (R() - .5) * .4 }); const A = this.g.hydro.fx; for (let i = 0; i < 4; i++) A.prop({ k: 'col', x: x + (R() - .5) * .5, y, z: z + (R() - .5) * .5, s: [.16 - i * .03, 14, .16 - i * .03], c: i ? '#ffffff' : '#ffe14a', life: .24, o: { u: 1, w: 8 } }); A.spray(x, y + .3, z, { n: 14, s: 5, up: 5, c: ['#ffe14a', '#ffffff'], r: .06, life: .5 }); this.io.jolt(.16); }
  hit(q, d, fx, fz, push, down) { this.magic = 1; this.g.fight.hit(q, d * (.92 + R() * .16), fx, fz, push, down); this.magic = 0; }
  burst(s, q) { const g = this.g, M = this.might; s.dead = 1; s.w.hold = 0; s.w.t = s.w.life; sfx('boom', .6); this.io.jolt(.18); this.words.add({ w: 8, x: s.x, y: s.y + .9, z: s.z, s: 1.1, c: '#ff9a3a', life: .5 }); g.hydro.fx.spray(s.x, s.y, s.z, { n: 30, s: 6, up: 4, c: ['#ff6a1c', '#ffd23f', '#3a2a24'], r: .1, life: .7 }); g.villains.ring(s.x, s.z, 2.9, .24, { wave: 1, col: '#ffb43a' }); for (const o of g.fight.foes()) { const d = H(o.x - s.x, o.z - s.z); if (o !== q && (d > 2.9 || Math.abs(o.y - s.y) > 3)) continue; o.burn = g.time + 2.2; this.hit(o, (o === q ? 38 : 24) * M * (o.paper ? 1.35 : 1), (o.x - s.x) / (d || 1), (o.z - s.z) / (d || 1), 3.4, o === q && !o.vil); } }
  /* ---------- 毎こま ---------- */
  step(dt) {
    const g = this.g, p = g.player; this.cd = Math.max(0, this.cd - dt); if (this.pose && (this.pose.t -= dt) <= 0) this.pose = null; const was = this.was; this.was = this.on; if (was !== undefined && was !== this.was) { g.guns.dress(); this.mp = this.stat.mp; } if (!this.on) { if (this.shots.length) { for (const s of this.shots) s.w.hold = 0; this.shots.length = 0; } return; }
    this.idle = (this.idle || 0) + dt; this.mp = Math.min(this.stat.mp, this.mp + dt * (this.idle > 3 ? 3 : 1.1) * (1 + this.s.lv * .04));
    // 回転斬りの途中の当たり
    const a = p.act; if (a?.k === 'kens') { const n = a.t / .3 | 0; if (n > a.n && n < 4) { a.n = n; let c = 0; sfx('whoosh', 1.3); for (const q of g.fight.foes()) { const d = H(q.x - p.x, q.z - p.z); if (d < 3.4 && Math.abs(q.y - p.y) < 1.8) { g.fight.hit(q, 17 * this.might, (q.x - p.x) / (d || 1), (q.z - p.z) / (d || 1), 1.2, 0); this.struck(q, 0, a); c++; } } if (c) g.trophy?.max('kspin', c); } }
    for (const s of this.shots) { s.t += dt; if (s.tgt && !s.tgt.ko) { const h = Math.atan2(s.tgt.x - s.x, s.tgt.z - s.z); s.h += angDiff(h, s.h) * (1 - Math.exp(-7 * dt)); s.y += (s.tgt.y + 1 * (s.tgt.scale || 1) - s.y) * (1 - Math.exp(-5 * dt)); } s.x += S(s.h) * 17 * dt; s.z += K(s.h) * 17 * dt; s.y = Math.max(s.y, heightAt(s.x, s.z, s.y) + .5); Object.assign(s.w, { x: s.x, y: s.y, z: s.z, r: S(s.t * 26) * .16, s: 1.25 + S(s.t * 31) * .12 }); if (R() < dt * 50) g.hydro.fx.spray(s.x, s.y, s.z, { n: 1, s: 1.4, up: 1.6, c: ['#ff6a1c', '#ffd23f'], r: .1, life: .5 }); const q = g.fight.foes().find(q => !q.hide && H(q.x - s.x, q.z - s.z) < 1 * (q.scale || 1) + .35 && s.y > q.y - .4 && s.y < q.y + 2.3 * (q.scale || 1) + .4); if (q || s.t > 1.5 || blocked(s.x, s.y, s.z)) this.burst(s, q); } this.shots = this.shots.filter(s => !s.dead); }
  // 描く: 燃えている相手、こおった相手、剣の軌跡
  draw(dt, cam) {
    const g = this.g, p = g.player, A = g.hydro.fx, t = g.time; this.words.right = this.v.set(1, 0, 0).applyQuaternion(cam.quaternion); const show = g.ehon.live && g.state !== 'title'; if (!show) { this.words.L.length = 0; this.words.m.visible = false; if (this.ui) this.gui(); return; } deco(g, this.words); this.words.render(dt, g.state !== 'play' && g.state !== 'cine');
    for (const q of g.fight.foes()) { if (q.fz > t) A.put('ice', q.x, q.y + .1, q.z, 1.05 * (q.scale || 1), 1.7 * (q.scale || 1), 1.05 * (q.scale || 1), '#d8f4ff', { h: q.x * 3 }); if (q.burn > t) A.flame(q.x, q.y + .3, q.z, .9 * (q.scale || 1), t, q.x); }
    const a = p.act; if (g.state === 'play' && this.on && a && KEN[a.k]) { const k = clamp(a.t / a.m.len, 0, 1), y = p.y + 1; if (a.k === 'kens') { const h = p.h + a.t * 19; for (let i = 0; i < 3; i++) A.put('arc', p.x, y - .1 + i * .06, p.z, 2.7, 1, 2.7, '#fff6d8', { h: h - i * .55, a: .95 - i * .25 }); } else if ((a.k === 'ken1' || a.k === 'ken2') && k > .2 && k < .8) { const s = a.k === 'ken1' ? 1 : -1, e = (k - .2) / .6; A.put('arc', p.x, y + .1, p.z, 2.5, 1, 2.5, '#fffdf0', { h: p.h + s * lerp(1.1, -1.1, e), a: 1.1 * (1 - e) + .1, r: s * .12 }); } }
    this.gui(); }
  // 右上の棒と、丸いボタン
  gui() { const g = this.g, L = this.live, H0 = this.H, set = (k, v, f) => { if (H0[k] !== v) { H0[k] = v; f(v); } }; if (L !== !!this.ui) { this.ui = L ? 1 : 0; this.H = {}; g.hydro.hud = {}; document.body.classList.toggle('kn', L); if (!L) { $('aqua').hidden = true; $('charge').hidden = false; $('tSh').hidden = true; $('tHero').classList.remove('sp'); $('aqL').hidden = true; } else { $('aqua').hidden = false; $('charge').hidden = true; $('aqL').hidden = false; } return; } if (!L) return; const s = this.s, st = this.stat; set('l', `${s.lv}/${Math.ceil(g.player.hp / 100 * st.hp)}/${Math.floor(this.mp)}`, () => { $('aqL').textContent = `Lv${s.lv}　体力 ${Math.max(0, Math.ceil(g.player.hp / 100 * st.hp))}　魔力 ${Math.floor(this.mp)}`; }); set('w', Math.round(this.mp / st.mp * 100), v => $('aqW').style.width = v + '%'); set('u', s.lv >= TOP ? 100 : Math.round(s.exp / need(s.lv) * 100), v => $('aqU').style.width = v + '%');
    for (const [k, id] of [['ice', 'tSh'], ['heal', 'tHero']]) { set(k, !!s.sp[k], v => { $(id).hidden = !v; $(id).innerHTML = SPELL[k].b; }); } set('sp', 1, () => $('tHero').classList.add('sp')); for (const [k, id] of [['fire', 'tAim'], ['ice', 'tSh'], ['bolt', 'tGun'], ['heal', 'tHero']]) set('x' + k, this.mp < SPELL[k].mp, v => $(id).classList.toggle('out', v)); }
  // メニューに出す
  get card() { const s = this.s, t = this.stat; return { lv: s.lv, exp: s.lv >= TOP ? 0 : need(s.lv) - s.exp, ...t, sp: Object.keys(SPELL).filter(k => s.sp[k]) }; }
  reset() { this.shots.length = 0; this.words.L.length = 0; this.off = 0; this.pose = null; this.mp = this.stat.mp; this.was = undefined; }
}
export { nm };
