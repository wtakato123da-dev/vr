// 車・人物の見た目と物理、交通と警備隊の AI
import * as T from '../vendor/three.module.min.js';
import { faceMat, faceGeo, mood } from './faces.js';
import { CLOTH, METAL, NEAR, SHIRT, TIE, NOSE, chin } from './clothes.js';
import { LOCKS } from './locks.js';
import { N, P, line, HALF, EDGE, CANAL, clamp, lerp, heightAt, pushOut, shoreDist, near, hook } from './world.js';

const V = (x, y, z) => new T.Vector3(x, y, z), col = new T.Color();
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export function merge(list) { // [geometry, color] をまとめ、頂点色を付ける
  const p = [], n = [], c = [];
  for (let [g, k] of list) { g = g.index ? g.toNonIndexed() : g; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); col.set(k); for (let i = 0; i < g.attributes.position.count; i++) c.push(col.r, col.g, col.b); }
  const g = new T.BufferGeometry(); for (const [k, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); return g;
}
export const box = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z);
// (z, y) の側面形を幅 w に押し出す
export function profile(pts, w, bev = .07) {
  const s = new T.Shape(pts.map(([z, y]) => new T.Vector2(z, y)));
  return new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, steps: 1 }).translate(0, 0, -w / 2 + bev).rotateY(-Math.PI / 2);
}

/* ---------- 車種 ---------- */
export const mods = () => ({ eng: 0, tur: 0, tire: 0, brk: 0, body: 0, nos: 0, low: 0, wing: 0, neon: 0, rim: 0, nc: 0 });
export const TYPES = {
  compact: { name: 'ハマグリ', L: 3.7, W: 1.7, max: 29, acc: 10, grip: 7.5, mass: 1, wr: .32, axle: 1.18, colors: ['#e8b23a', '#7fc4bd', '#f0ead8', '#d9674a', '#a9c46c'],
    body: [[-1.75, .32], [-1.8, .85], [-1.6, 1], [.75, 1], [1.65, .82], [1.78, .6], [1.72, .32]], cab: [[-1.62, .95], [-1.35, 1.58], [.25, 1.62], [.95, .95]] },
  sedan: { name: 'ミナモ', L: 4.5, W: 1.82, max: 35, acc: 11, grip: 7.5, mass: 1.25, wr: .34, axle: 1.42, colors: ['#eceae4', '#39474f', '#8f2f2b', '#2d5f7d', '#b8bcb9', '#54664f'],
    body: [[-2.15, .32], [-2.2, .82], [-2.05, 1], [-1, 1.02], [.9, .98], [2.05, .8], [2.2, .6], [2.14, .32]], cab: [[-1.5, .96], [-.85, 1.48], [.35, 1.5], [1.15, .95]] },
  taxi: { name: 'ミナモ・タクシー', L: 4.5, W: 1.82, max: 36, acc: 12, grip: 8, mass: 1.25, wr: .34, axle: 1.42, colors: ['#f2b632'], sign: '#fff3c4', like: 'sedan' },
  sport: { name: 'トビウオ', L: 4.4, W: 1.92, max: 50, acc: 18, grip: 8.5, mass: 1.15, wr: .36, axle: 1.36, colors: ['#e2452c', '#17a2a8', '#f4c430', '#f2efe9'],
    body: [[-2.1, .28], [-2.18, .78], [-2, .98], [-1.1, .96], [.6, .84], [1.9, .6], [2.16, .42], [2.1, .28]], cab: [[-1.45, .92], [-.75, 1.22], [-.05, 1.24], [.95, .8]], spoiler: 1 },
  truck: { name: 'ヤドカリ', L: 4.1, W: 1.72, max: 27, acc: 9, grip: 7, mass: 1.4, wr: .32, axle: 1.25, colors: ['#f3f1ea', '#8fb3c1', '#5d7d52'],
    body: [[-2, .42], [-2, .72], [.75, .72], [.85, 1.05], [1.8, 1], [1.95, .7], [1.92, .36]], cab: [[.62, .9], [.62, 1.78], [1.32, 1.8], [1.82, 1]], bed: 1 },
  guard: { name: '警備車シャチ', L: 4.6, W: 1.88, max: 43, acc: 15, grip: 8.5, mass: 1.5, wr: .36, axle: 1.42, colors: ['#f4f4f0'], stripe: '#ef6c2f', bar: 1, like: 'sedan' },
  limo: { name: '黒塗りのオープンカー', L: 5.6, W: 1.9, max: 40, acc: 12, grip: 9, mass: 1.7, wr: .36, axle: 1.8, colors: ['#15171c'], open: 1,
    body: [[-2.7, .32], [-2.76, .8], [-2.6, .98], [-1.95, 1], [-1.9, .62], [.72, .62], [.78, .98], [2.55, .82], [2.76, .6], [2.7, .32]], cab: [[.62, .92], [.34, 1.4], [.4, 1.42], [.8, .92]] },
  rally: { name: 'スナガニ', L: 4, W: 1.86, max: 48, acc: 19, grip: 9.4, mass: 1.1, wr: .37, axle: 1.28, colors: ['#e2852c', '#1f6fa8', '#f4efe4', '#b8432f'], pods: 1, spoiler: 1, dirt: 1,
    body: [[-1.92, .4], [-1.98, .95], [-1.8, 1.12], [.85, 1.1], [1.8, .9], [1.96, .68], [1.9, .4]], cab: [[-1.72, 1.06], [-1.4, 1.62], [.2, 1.66], [.98, 1.04]] },
  buggy: { name: 'ハマトビ', L: 3.5, W: 1.9, max: 42, acc: 18, grip: 9, mass: .85, wr: .44, axle: 1.24, colors: ['#ffd23f', '#1f9aa3', '#d8432f', '#8a5ad8'], cage: 1, open: 1, dirt: 1, // body と cab は一人称の運転席だけに使う
    body: [[-1.5, .42], [-1.55, .82], [-.3, .86], [.5, .74], [1.6, .72], [1.72, .52], [1.6, .42]], cab: [[-1.4, .8], [-.75, 1.72], [.15, 1.72], [.8, .8]] },
  gt: { name: 'ツバメウオ', L: 4.5, W: 2, max: 60, acc: 22, grip: 11, mass: 1.1, wr: .36, axle: 1.42, colors: ['#e2452c', '#17a2a8', '#f4c430', '#f2efe9', '#5a4ad0'], spoiler: 1, wing: 1,
    body: [[-2.16, .2], [-2.22, .72], [-2.02, .9], [-1.1, .9], [.55, .74], [1.95, .48], [2.24, .32], [2.2, .2]], cab: [[-1.3, .84], [-.66, 1.14], [-.02, 1.16], [.92, .7]] },
  // ターボを積んで生まれた車。turbo は、はじめから付いている段
  hatch: { name: 'メバル・ターボ', L: 3.9, W: 1.76, max: 36, acc: 14.5, grip: 8.8, mass: 1, wr: .33, axle: 1.2, colors: ['#f4f1e8', '#d8332a', '#22262e', '#2459a8'], turbo: 1, roof: 1,
    body: [[-1.86, .3], [-1.92, .86], [-1.78, 1.02], [.72, 1.02], [1.72, .9], [1.92, .7], [1.86, .3]], cab: [[-1.76, .96], [-1.5, 1.55], [.2, 1.57], [.95, .97]] },
  kaku: { name: 'カジキ・ターボ', L: 4.6, W: 1.86, max: 48, acc: 18, grip: 9.8, mass: 1.25, wr: .37, axle: 1.42, colors: ['#eef0f2', '#8d9499', '#1d2126', '#b3202a', '#2459a8'], turbo: 2, spoiler: 1, wing: 1, flare: 1,
    body: [[-2.2, .28], [-2.26, .88], [-2.12, 1.04], [-1.05, 1.05], [.85, 1], [2.1, .88], [2.28, .72], [2.24, .28]], cab: [[-1.5, .99], [-.98, 1.45], [.25, 1.47], [1, .97]] },
  shark: { name: 'シュモク・ツインターボ', L: 4.66, W: 2.04, max: 58, acc: 22.5, grip: 11.4, mass: 1.12, wr: .37, axle: 1.44, colors: ['#f4c430', '#17191d', '#e2452c', '#7df0c8', '#f2efe9'], turbo: 3, spoiler: 1, wing: 1, flare: 1, hammer: 1,
    body: [[-2.24, .18], [-2.3, .76], [-2.1, .95], [-1.2, .96], [.3, .8], [1.9, .44], [2.3, .28], [2.26, .18]], cab: [[-1.25, .88], [-.62, 1.11], [.02, 1.13], [1.08, .68]] },
  scooter: { name: '出前号', L: 1.9, W: .7, max: 32, acc: 13, grip: 9, mass: .45, wr: .3, axle: .66, colors: ['#1f9aa3', '#d8432f', '#f0ead8'], two: 1 },
  tank: { name: '戦車オオガメ', L: 6.2, W: 3.3, max: 14.5, acc: 8, grip: 12, mass: 7, wr: 0, axle: 0, colors: ['#6f7a58'], tank: 1, armor: 4 },
  jet: { name: 'アメンボ', L: 2.9, W: 1.1, max: 33, acc: 14, grip: 2.6, mass: .6, wr: 0, axle: 0, colors: ['#f2b632', '#e2452c', '#f0ead8'], boat: 1, two: 1 },
};
for (const k in TYPES) { const t = TYPES[k]; t.key = k; if (t.like) { t.body = TYPES[t.like].body; t.cab = TYPES[t.like].cab; } }
function carGeo(t) {
  const paint = [], trim = [], lamp = [], L = t.L / 2, W = t.W;
  if (t.key === 'scooter') {
    paint.push([profile([[-.85, .5], [-.8, .78], [-.1, .8], [0, .42], [.35, .36], [.5, .95], [.62, .98], [.7, .4], [.3, .24], [-.2, .24]], .34, .05), '#fff'], [box(.2, .06, .5, 0, .64, .72), '#fff']);
    trim.push([box(.3, .1, .72, 0, .84, -.42), '#33291f'], [box(.72, .05, .05, 0, 1.12, .48), '#333'], [box(.46, .42, .46, 0, 1.08, -.98), '#f0ead8'], [box(.47, .1, .47, 0, 1.1, -.98), '#d8432f']); lamp.push([box(.18, .14, .06, 0, .92, .68), '#fff1c9'], [box(.2, .08, .05, 0, .66, -.9), '#ff4a35']);
  } else if (t.tank) {
    paint.push([profile([[-2.9, .55], [-3, 1.15], [-2.7, 1.42], [1.6, 1.42], [3, 1], [2.85, .55]], 2.3, .06), '#fff']); for (const s of [-1, 1]) { const x = s * 1.36; paint.push([box(.68, .1, 5.7, x, 1.2, -.05), '#fff'], [box(.06, .34, 4.7, s * 1.68, 1.02, -.2), '#fff']); trim.push([profile([[-2.5, .06], [-3, .5], [-2.75, 1], [2.7, 1], [3.05, .62], [2.45, .06]], .58, .03).translate(x, 0, 0), '#26292b']); for (let i = 0; i < 6; i++) trim.push([new T.CylinderGeometry(.36, .36, .64, 12).rotateZ(Math.PI / 2).translate(x, .42, -2.15 + i * .86), '#4f5648']); lamp.push([box(.26, .16, .08, s * .85, 1.12, 2.86), '#fff1c9'], [box(.22, .12, .06, s * .95, 1.12, -2.98), '#ff4a35']); }
    trim.push([box(1.5, .06, 1.1, 0, 1.45, -2.1), '#3a4146'], [box(.5, .4, .5, -.85, 1.6, -2.3), '#5d5a45'], [box(1.9, .3, .4, .1, 1.58, -2.75), '#7a6f4e']);
  } else if (t.boat) {
    paint.push([profile([[-1.35, .02], [-1.4, .4], [-.2, .5], [.5, .72], [1.45, .42], [1.1, .02]], .95, .12), '#fff']); trim.push([box(.42, .2, 1.2, 0, .62, -.55), '#2b3a40'], [box(.8, .05, .05, 0, .98, .3), '#333'], [box(.1, .4, .1, 0, .8, .38), '#333'], [box(1.02, .08, 2.3, 0, .2, -.1), '#1c6f78']); lamp.push([box(.3, .08, .05, 0, .5, 1.3), '#fff1c9']);
  } else if (t.cage) { // 骨組みだけの砂走り車
    paint.push([profile([[-1.5, .5], [-1.55, .82], [-.3, .86], [.5, .74], [1.6, .72], [1.72, .52], [1.5, .42], [-1.3, .42]], 1.14, .08), '#fff'], [box(1.5, .06, .5, 0, .92, 1.34), '#fff'], [box(1.6, .06, .55, 0, 1.0, -1.2), '#fff']); const bar = (a, b, r = .045) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V((b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l)); trim.push([new T.CylinderGeometry(r, r, l, 6).applyQuaternion(q).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), '#23282b']); };
    for (const s of [-1, 1]) { bar([s * .56, .8, .8], [s * .5, 1.72, .15]); bar([s * .5, 1.72, .15], [s * .5, 1.72, -.75]); bar([s * .5, 1.72, -.75], [s * .56, .8, -1.4]); bar([s * .5, .6, 1.24], [s * .8, .46, 1.24], .06); bar([s * .5, .6, -1.24], [s * .8, .46, -1.24], .06); trim.push([box(.46, .16, .5, s * .28, .84, -.35), '#8e1f2c'], [box(.46, .62, .14, s * .28, 1.12, -.66), '#8e1f2c']); } bar([-.5, 1.72, .15], [.5, 1.72, .15]); bar([-.5, 1.72, -.75], [.5, 1.72, -.75]); trim.push([box(.9, .5, .7, 0, .95, -1.35), '#4a5054'], [box(1.2, .08, .08, 0, 1.8, .1), '#23282b']); for (const x of [-.45, -.15, .15, .45]) lamp.push([new T.CylinderGeometry(.11, .11, .08, 12).rotateX(Math.PI / 2).translate(x, 1.88, .14), '#fff1c9']); for (const s of [-1, 1]) lamp.push([box(.2, .14, .06, s * .45, .72, 1.72), '#fff1c9'], [box(.2, .08, .05, s * .5, .8, -1.62), '#ff4a35']);
  } else {
    if (t.pods) { trim.push([box(1.3, .24, .1, 0, .98, 1.98), '#23282b'], [box(1.5, .1, .5, 0, .34, 1.8), '#23282b']); for (const x of [-.48, -.16, .16, .48]) lamp.push([new T.CylinderGeometry(.13, .13, .06, 12).rotateX(Math.PI / 2).translate(x, .98, 2.05), '#fff1c9']); trim.push([box(.5, .16, .6, 0, 1.76, -.5), '#23282b']); for (const s of [-1, 1]) trim.push([box(.3, .34, .04, s * .78, .3, -1.72), '#8e1f2c']); }
    paint.push([profile(t.body, W, .08), '#fff']); const c = t.cab, zs = c.map(p => p[0]), yt = Math.max(...c.map(p => p[1]));
    trim.push([profile(c, W - .24, .06), '#22343c']); const tp = c.filter(p => p[1] > yt - .1).map(p => p[0]), a = Math.min(...tp), b = Math.max(...tp);
    if (t.open) { for (const s of [-1, 1]) paint.push([box(.12, .36, 2.7, s * (W / 2 - .1), .8, -.6), '#fff']); for (const [z, w] of [[-.28, .62], [-1.62, 1.5]]) for (const x of w > 1 ? [0] : [-.42, .42]) trim.push([box(w, .5, .16, x, .86, z), '#8e1f2c'], [box(w, .1, .5, x, .66, z + .32), '#8e1f2c']); } else paint.push([box(W - .3, .07, b - a + .08, 0, yt + .05, (a + b) / 2), '#fff']);
    for (const s of [-1, 1]) { const x = s * (W / 2 - .12); for (const [i, j] of [[0, 1], [c.length - 2, c.length - 1]]) { const [z0, y0] = c[i], [z1, y1] = c[j], l = Math.hypot(z1 - z0, y1 - y0); paint.push([box(.07, l, .1).rotateX(Math.atan2(z1 - z0, y1 - y0)).translate(x * .985, (y0 + y1) / 2, (z0 + z1) / 2), '#fff']); }
      if (!t.bed && !t.open) paint.push([box(.05, yt - .92, .09, x * .99, (yt + .95) / 2, (a + b) / 2 - .05), '#fff']);
      trim.push([box(.16, .12, .2, s * (W / 2 + .06), .98, zs[zs.length - 1] - .25), '#2b3236']);
      lamp.push([box(.36, .13, .1, s * (W / 2 - .3), t.key === 'sport' ? .46 : .66, L - .01), '#fff1c9'], [box(.36, .13, .1, s * (W / 2 - .28), t.bed ? .56 : .76, -L - .02), '#ff4a35']); }
    trim.push([box(W * .96, .2, t.L * .97, 0, .34, 0), '#23282b'], [box(W * .5, .16, .06, 0, .5, L), '#2b3236'], [box(.36, .16, .05, 0, .5, -L), '#f4f2ea']);
    if (t.bed) { for (const s of [-1, 1]) paint.push([box(.06, .3, 2.6, s * (W / 2 - .06), .88, -.7), '#fff']); paint.push([box(W, .3, .06, 0, .88, -2), '#fff']); trim.push([box(1, .5, .8, 0, 1, -.4), '#b98a55'], [box(.7, .4, .7, .2, .95, -1.4), '#a37745']); }
    if (t.spoiler) { const y = t.pods ? 1.6 : t.wing ? 1.2 : 1.18, h = t.pods ? .5 : t.wing ? .34 : .2; paint.push([box(W * .9, .05, .3, 0, y, -1.95), '#fff'], [box(.06, h, .1, .6, y - h / 2, -1.92), '#fff'], [box(.06, h, .1, -.6, y - h / 2, -1.92), '#fff']); }
    if (t.roof) paint.push([box(W * .82, .05, .4, 0, yt + .07, a - .26), '#fff']); if (t.flare) for (const s of [-1, 1]) for (const z of [-t.axle, t.axle]) paint.push([box(.16, .17, 1.02, s * (W / 2 + .01), t.key === 'shark' ? .74 : .8, z), '#fff'], [box(.14, .2, .2, s * (W / 2 + .01), .64, z - .47), '#fff'], [box(.14, .2, .2, s * (W / 2 + .01), .64, z + .47), '#fff']);
    if (t.hammer) { trim.push([box(W * 1.1, .05, .5, 0, .17, L + .06), '#17191d']); for (const s of [-1, 1]) trim.push([box(.05, .2, .46, s * W * .55, .25, L + .06), '#17191d'], [box(.05, .3, 1.1, s * (W / 2 + .03), .55, -.35), '#17191d']); }
    if (t.stripe) trim.push([box(W + .02, .14, t.L * .8, 0, .72, 0), t.stripe]);
    if (t.sign) lamp.push([box(.6, .2, .22, 0, 1.68, -.2), t.sign]);
    if (t.bar) { lamp.push([box(.5, .14, .24, .36, 1.62, -.2), '#ff7a2f'], [box(.5, .14, .24, -.36, 1.62, -.2), '#45d6ff']); }
  }
  return [merge(paint), trim.length ? merge(trim) : null, merge(lamp)];
}

const m = new T.Matrix4(), m2 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), p3 = V(), s3 = V(1, 1, 1), SQ = V(1.08, .42, 1.04);
const CAP = 24, ZERO = new T.Matrix4().makeScale(0, 0, 0);
export class Fleet {
  constructor(scene) {
    this.cars = []; this.sets = {};
    const paint = new T.MeshStandardMaterial({ roughness: .32, metalness: .15 }), trim = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .1 }), lamp = new T.MeshBasicMaterial({ vertexColors: true });
    const mk = (g, mat, n, sh) => { const o = new T.InstancedMesh(g, mat, n); o.castShadow = sh; o.receiveShadow = sh; o.frustumCulled = false; o.count = 0; scene.add(o); return o; };
    for (const k in TYPES) { const [a, b, c] = carGeo(TYPES[k]); this.sets[k] = [mk(a, paint, CAP, true), mk(b, trim, CAP, true), mk(c, lamp, CAP, false)]; this.sets[k][0].setColorAt(0, col.set('#fff')); }
    const w = merge([[new T.CylinderGeometry(1, 1, .7, 16).rotateZ(Math.PI / 2), '#1d2022'], [new T.CylinderGeometry(.58, .58, .74, 10).rotateZ(Math.PI / 2), '#b9bfc0'], [box(.76, .16, .9), '#6b7376']]);
    this.wheels = mk(w, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), 320, true);
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(20, 128); g.lineTo(0, 0); g.lineTo(64, 0); g.lineTo(44, 128); g.fill();
    this.glowMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: '#ffe6b0', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
    this.glow = mk(new T.PlaneGeometry(5, 13).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, .1, 8.6), this.glowMat, 100, false);
  }
  spawn(type, x, z, h, mode = 'parked', o = {}) {
    if (this.cars.filter(c => c.type.key === type).length >= CAP) return null;
    const t = TYPES[type], c = { type: t, x, z, y: 0, h, vx: 0, vz: 0, vy: 0, mode, col: pick(t.colors), hp: 100, pitch: 0, roll: 0, lean: 0, spin: 0, steer: 0, stall: 0, air: 0, ctl: { throttle: 0, steer: 0, hand: 0 }, stuck: 0, rev: 0, crew: 1, t: 0, ...o }; if (t.turbo && !c.mods) c.mods = { ...mods(), tur: t.turbo };
    c.y = heightAt(x, z, 0); this.cars.push(c); return c;
  }
  remove(c) { const i = this.cars.indexOf(c); if (i >= 0) this.cars.splice(i, 1); c.gone = true; }
  render(night, time) {
    const n = {}; let w = 0, gl = 0; this.glowMat.opacity = night * .5;
    for (const c of this.cars) {
      const t = c.type, set = this.sets[t.key], i = n[t.key] = (n[t.key] ?? -1) + 1;
      e.set(c.pitch, c.h, c.roll + c.lean); q.setFromEuler(e); m.compose(p3.set(c.x, c.y - (c.mods?.low ? .1 : 0), c.z), q, c.flat ? SQ : s3); for (const o of set) o.setMatrixAt(i, c === this.hide ? ZERO : m); const rim = c.mods?.rim || 0, wy = c.mods?.low ? .1 : 0;
      col.set(c.glint || c.col); if (c.hp < 45) col.multiplyScalar(.55 + c.hp / 100); set[0].setColorAt(i, col);
      if (t.wr) for (const zz of [1, -1]) for (const xx of t.two ? [0] : [1, -1]) {
        e.set(c.spin, zz > 0 ? -c.steer * .5 : 0, 0); q.setFromEuler(e); m2.compose(p3.set(xx * (t.W / 2 - .13), t.wr + wy, zz * t.axle), q, V(t.two ? .2 : .32, t.wr, t.wr)); this.wheels.setColorAt(w, col.set(c.mods?.rc || hook.rims?.[rim] || '#fff')); this.wheels.setMatrixAt(w++, m2.premultiply(m));
      }
      if (!t.boat && c.mode !== 'parked' && c.hp > 0) { const on = c.y > -.5; this.glow.setMatrixAt(gl++, on ? m : ZERO); }
    }
    for (const k in this.sets) for (const o of this.sets[k]) { o.count = (n[k] ?? -1) + 1; o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    this.wheels.count = w; this.wheels.instanceMatrix.needsUpdate = true; if (this.wheels.instanceColor) this.wheels.instanceColor.needsUpdate = true; this.glow.count = gl; this.glow.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- 車の物理 ---------- */
const OUT = {}, pt = { x: 0, z: 0 };
export function stepCar(c, dt, g) {
  const t = c.type, u = c.ctl, sn = Math.sin(c.h), cs = Math.cos(c.h); let vf = c.vx * sn + c.vz * cs, vl = c.vx * cs - c.vz * sn;
  const under = t.boat && c.y < -.9 ? 2 : 0; // 水に浮く船には、橋や桟橋は足場ではなく頭の上のもの
  c.stall = Math.max(0, c.stall - dt); const ground = heightAt(c.x, c.z, c.y - under), depth = g.tide - c.y, dead = c.hp <= 0 || c.stall > 0;
  let max = t.max, acc = t.acc, grip = u.hand && !t.tank ? 1.3 : t.grip, th = dead ? 0 : u.throttle, brk = 25; const fx = c.mods && hook.tune(c, Math.abs(vf)); if (fx) { max *= fx.max; acc *= fx.acc; if (!u.hand) grip *= fx.grip; brk *= fx.brk; } if (hook.grip) { const k = hook.grip(c.x, c.z, c); if (k !== 1) { grip *= k; acc *= .7 + k * .3; brk *= .55 + k * .45; } }
  const floating = t.boat && g.tide - ground > .3;
  if (t.boat) { if (!floating) { max = 2; grip = 8; } } else {
    if (depth > .45) { max *= .3; acc *= .6; vf *= Math.exp(-1.6 * dt); } if (depth > 1.25) { th = 0; vf *= Math.exp(-2 * dt); if (!c.flood) { c.flood = 1; } } else if (depth < .3) c.flood = 0;
    if (ground < -.05 && depth <= .45) { max *= .85; grip *= .55; } }
  const grounded = c.air <= 0;
  if (grounded) {
    if (th > 0) vf += th * acc * Math.max(0, 1 - vf / max) * (vf < 0 ? 2.4 : 1) * dt * 1.25; else if (th < 0) vf += th * (vf > .5 ? brk : 9 * Math.max(0, 1 + vf / 9)) * dt; else vf *= Math.exp(-.45 * dt);
    if (u.hand && !t.boat) vf *= Math.exp(-(t.tank ? 4 : .9) * dt); if (vf > max) vf = lerp(vf, max, 1 - Math.exp(-1.5 * dt));
    if (c.grade && Math.abs(vf) > .6 && !t.boat) vf -= c.grade * 7 * dt; if (Math.abs(vf) < .15 && !th) vf = 0; vl *= Math.exp(-grip * dt);
  }
  c.steer = lerp(c.steer, u.steer, 1 - Math.exp(-9 * dt)); const av = Math.abs(vf);
  const turn = t.tank ? dead ? 0 : c.steer * 1.05 * (grounded ? 1 : 0) : c.steer * clamp(vf / 7, -1, 1) * 2.5 / (1 + av / 26) * (u.hand ? 1.45 : 1) * (grounded ? 1 : .25); c.h -= turn * dt; c.slip = Math.abs(vl); c.vf = vf;
  c.vx = vf * sn + vl * cs; c.vz = vf * cs - vl * sn;
  // 段差は壁として扱う
  const ox = c.x, oz = c.z; c.x += c.vx * dt; c.z += c.vz * dt; const sp = Math.hypot(c.vx, c.vz) || 1, tip = t.L * .45;
  const ng = heightAt(c.x, c.z, c.y - under), tg = heightAt(c.x + c.vx / sp * tip, c.z + c.vz / sp * tip, c.y - under);
  if (ng - c.y > .75 || tg - c.y > 1.2) { c.x = ox; c.z = oz; g.crash?.(c, sp); c.vx *= -.3; c.vz *= -.3; }
  const sd = shoreDist(c.x, c.z); if (c.z < -EDGE - 60 && c.x < 430 && c.z > -1240) { if (c.z < -1035 && Math.abs(c.x + 60) < 12) ; else { const k = 1.5 * dt; c.vx += (Math.max(0, -390 - c.x) - Math.max(0, c.x - 360)) * k; c.vz += (Math.max(0, -1120 - c.z)) * k; } } else if (sd > 150) { const k = (sd - 150) * 1.5 * dt; c.vx -= Math.sign(c.x) * k * (Math.abs(c.x) > EDGE ? 1 : 0); c.vz -= Math.sign(c.z) * k * (Math.abs(c.z) > EDGE ? 1 : 0); }
  // 上下
  const gr = heightAt(c.x, c.z, c.y - under), base = floating ? Math.max(gr, g.tide - .12 + Math.sin(g.time * 2 + c.x) * .06) : gr;
  if (c.air <= 0) { const dy = base - c.y; if (dy < -.32 || (c.vy > 2.2 && dy < .02)) c.air = .001; else { // 坂をのぼり続けた車だけが飛ぶ。縁石のような一段は、車輪が乗りこえて終わり
    c.up = dy > .004 ? (c.up || 0) + dt : 0; if (dy > .06 && c.up <= dt * 1.01 && !floating) { g.kerb?.(c, sp); if (sp > 3) { c.vx *= .985; c.vz *= .985; } } c.vy = floating || t.boat ? 0 : dy > 0 && c.up < .07 ? 0 : clamp(dy / dt, -9, 12); c.y = base; } }
  if (c.air > 0) { c.air += dt; c.vy -= 15 * dt; c.y += c.vy * dt; if (c.y <= base) { c.y = base; if (c.vy < -9) g.crash?.(c, -c.vy * .9, true); g.land?.(c, c.air); c.air = 0; c.vy = 0; } }
  // 建物・小物
  let hit = 0; for (const k of [.3, -.3]) {
    pt.x = c.x + Math.sin(c.h) * t.L * k; pt.z = c.z + Math.cos(c.h) * t.L * k; const x = pt.x, z = pt.z;
    if (pushOut(pt, t.W * .56, c.y, OUT)) { c.x += pt.x - x; c.z += pt.z - z; const vn = c.vx * OUT.nx + c.vz * OUT.nz; if (vn < 0) { c.vx -= OUT.nx * vn * 1.3; c.vz -= OUT.nz * vn * 1.3; hit = Math.max(hit, -vn); const side = OUT.nx * Math.cos(c.h) - OUT.nz * Math.sin(c.h); c.h += side * Math.sign(k) * Math.min(-vn, 12) * .012; } }
  }
  if (hit > 3) g.crash?.(c, hit); if (c.z < -EDGE) hook.car?.(c, dt, g);
  // 見た目の傾き
  const f = heightAt(c.x + Math.sin(c.h) * 1.3, c.z + Math.cos(c.h) * 1.3, c.y + .3 - under), b = heightAt(c.x - Math.sin(c.h) * 1.3, c.z - Math.cos(c.h) * 1.3, c.y + .3 - under);
  c.grade = c.air > 0 || Math.abs(f - b) > 1.6 ? 0 : (f - b) / 2.6; const tp = c.air > 0 ? clamp(-c.vy * .035, -.35, .35) : floating ? -clamp(vf * .006, 0, .2) : Math.abs(f - b) < 2 ? -Math.atan2(f - b, 2.6) : 0; c.pitch = lerp(c.pitch, tp + clamp(-th * .015, -.02, .03), 1 - Math.exp(-10 * dt));
  c.lean = lerp(c.lean, t.two ? c.steer * clamp(av / 18, 0, 1) * .45 : -c.steer * clamp(av / 25, 0, 1) * .05, 1 - Math.exp(-8 * dt)); if (t.wr) c.spin += vf * dt / t.wr;
}
export function carPairs(cars, g) {
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
    const a = cars[i], b = cars[j]; if (Math.abs(a.x - b.x) > 6 || Math.abs(a.z - b.z) > 6 || Math.abs(a.y - b.y) > 1.6 || a.mode === 'parked' && b.mode === 'parked' || a.flat || b.flat) continue;
    for (const ka of [.28, -.28]) for (const kb of [.28, -.28]) {
      const dx = b.x + Math.sin(b.h) * b.type.L * kb - a.x - Math.sin(a.h) * a.type.L * ka, dz = b.z + Math.cos(b.h) * b.type.L * kb - a.z - Math.cos(a.h) * a.type.L * ka, r = (a.type.W + b.type.W) * .54, d = Math.hypot(dx, dz); if (d >= r || d < 1e-4) continue;
      const nx = dx / d, nz = dz / d, ma = a.type.mass, mb = b.type.mass, w = mb / (ma + mb), o = r - d; a.x -= nx * o * w; a.z -= nz * o * w; b.x += nx * o * (1 - w); b.z += nz * o * (1 - w);
      const vn = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (vn >= 0) continue; const J = -vn * 1.35; a.vx -= nx * J * w; a.vz -= nz * J * w; b.vx += nx * J * (1 - w); b.vz += nz * J * (1 - w);
      if (-vn > 1.5) { for (const c of [a, b]) if (c.mode === 'traffic' || c.mode === 'parked' || c.mode === 'rural') { c.wasDriven = c.mode !== 'parked'; c.mode = 'loose'; c.t = 0; } a.h += (Math.random() - .5) * -vn * .02; b.h += (Math.random() - .5) * -vn * .02; g.bump?.(a, b, -vn); }
    }
  }
}

/* ---------- 交通 (左側通行) ---------- */
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], LANE = 3.3, IN = 10;
const ok = (i, j) => i >= 0 && j >= 0 && i <= N && j <= N;
export function placeTraffic(c, i, j, d, s) { c.i = i; c.j = j; c.d = d; c.s = s; c.v = 8; c.turn = null; c.cruise = 9 + Math.random() * 5; lanePos(c); c.y = 0; }
function lanePos(c) { const [dx, dz] = DIRS[c.d]; c.x = line(c.i) + dx * c.s + dz * LANE; c.z = line(c.j) + dz * c.s - dx * LANE; c.h = Math.atan2(dx, dz); }
export function randomLane(px, pz, r0, r1) {
  for (let k = 0; k < 14; k++) { const i = Math.random() * (N + 1) | 0, j = Math.random() * (N + 1) | 0, d = Math.random() * 4 | 0; if (!ok(i + DIRS[d][0], j + DIRS[d][1])) continue; const s = IN + Math.random() * (P - 26), x = line(i) + DIRS[d][0] * s, z = line(j) + DIRS[d][1] * s, D = Math.hypot(x - px, z - pz); if (D > r0 && D < r1) return { i, j, d, s, x, z }; } return null;
}
export function stepTraffic(c, dt, g) {
  c.stall = Math.max(0, c.stall - dt); const fx = Math.sin(c.h), fz = Math.cos(c.h); let want = c.turn ? 6 : c.cruise, blockedBy = null;
  const see = (x, z, r, y) => { if (Math.abs(y - c.y) > 2) return; const dx = x - c.x, dz = z - c.z, a = dx * fx + dz * fz, b = Math.abs(dx * fz - dz * fx); if (a > 0 && a < 7 + c.v * .9 && b < r) { const w = Math.max(0, (a - 5.2) * 1.2); if (w < want) { want = w; blockedBy = 1; } } };
  c.nudge = Math.max(0, (c.nudge || 0) - dt); // 見合って動けないときは、少しの間ゆずり合わずに徐行で抜ける
  for (const o of g.cars) if (o !== c && !(c.nudge && o.mode !== 'player') && Math.abs(o.x - c.x) < 22 && Math.abs(o.z - c.z) < 22) see(o.x, o.z, 1.7, o.y); if (!g.player.car) see(g.player.x, g.player.z, 1.5, g.player.y); for (const h of g.peds) if (Math.abs(h.x - c.x) < 14 && Math.abs(h.z - c.z) < 14) see(h.x, h.z, 1.3, h.y);
  const [dx, dz] = DIRS[c.d], ni = c.i + dx, nj = c.j + dz; if (!c.turn && c.s > P - 34) { const rem = P - 13.5 - c.s; if (rem > -1 && !g.world.green(ni, nj, dx ? 1 : 0, g.time)) want = Math.min(want, Math.max(0, rem * .9)); }
  if (c.nudge) want = Math.min(want, 3.5); if (c.stall) want = 0; c.v += clamp(want - c.v, -16 * dt, 5 * dt); if (blockedBy && c.v < .5) { c.wait = (c.wait || 0) + dt; if (c.wait > 4) { c.wait = 0; c.nudge = 2 + Math.random() * 1.5; g.honk?.(c); } } else c.wait = 0;
  const x0 = c.x, z0 = c.z;
  if (c.turn) { const t = c.turn; t.t = Math.min(1, t.t + c.v * dt / t.len); const a = 1 - t.t, b = t.t; c.x = a * a * t.p[0] + 2 * a * b * t.p[2] + b * b * t.p[4]; c.z = a * a * t.p[1] + 2 * a * b * t.p[3] + b * b * t.p[5]; const tx = a * (t.p[2] - t.p[0]) + b * (t.p[4] - t.p[2]), tz = a * (t.p[3] - t.p[1]) + b * (t.p[5] - t.p[3]); c.steer = clamp(-angDiff(Math.atan2(tx, tz), c.h) * 8, -1, 1); c.h = Math.atan2(tx, tz); if (t.t >= 1) { c.i = t.i; c.j = t.j; c.d = t.d; c.s = IN; c.turn = null; } }
  else { c.steer = 0; c.s += c.v * dt; lanePos(c); if (c.s >= P - IN) {
    const opts = [0, 1, 3].map(k => (c.d + k) % 4).filter(d => ok(ni + DIRS[d][0], nj + DIRS[d][1])), d = opts.length ? pick(opts.concat(opts.filter(o => o === c.d))) : (c.d + 2) % 4, [ex, ez] = DIRS[d], X = line(ni), Z = line(nj);
    const p = [c.x, c.z, 0, 0, X + ex * IN + ez * LANE, Z + ez * IN - ex * LANE]; if (d === c.d) { p[2] = (p[0] + p[4]) / 2; p[3] = (p[1] + p[5]) / 2; } else { p[2] = X + dz * LANE + ez * LANE; p[3] = Z - dx * LANE - ex * LANE; } c.turn = { p, t: 0, i: ni, j: nj, d, len: Math.hypot(p[4] - p[0], p[5] - p[1]) * 1.1 }; } }
  c.vx = (c.x - x0) / dt; c.vz = (c.z - z0) / dt; c.y = heightAt(c.x, c.z, 0); c.vf = c.v; c.spin += c.v * dt / c.type.wr;
}

/* ---------- 目的地へ走る AI (警備車・レース相手) ---------- */
export const node = v => clamp(Math.round(v / P + N / 2), 0, N);
export function driveTo(c, tx, tz, dt, speed = 1, direct = 45) {
  const D = Math.hypot(tx - c.x, tz - c.z); let gx = tx, gz = tz;
  const onRoad = Math.abs(c.x - line(node(c.x))) < 9 || Math.abs(c.z - line(node(c.z))) < 9, same = Math.min(Math.abs(tx - c.x), Math.abs(tz - c.z)) < 7;
  if (D > 14 && !(same && onRoad && D < 90) && D > (direct > 20 ? 16 : 14)) {
    const bi = node(tx), bj = node(tz); if (!c.wp) c.wp = [node(c.x + Math.sin(c.h) * 14), node(c.z + Math.cos(c.h) * 14)];
    const [i, j] = c.wp; if (Math.hypot(line(i) - c.x, line(j) - c.z) < 13) { const di = bi - i, dj = bj - j; if (di || dj) c.wp = (Math.abs(line(bi) - line(i)) >= Math.abs(line(bj) - line(j))) ? [i + Math.sign(di), j] : [i, j + Math.sign(dj)]; else c.wp = null; }
    if (c.wp) { gx = line(c.wp[0]); gz = line(c.wp[1]); }
  } else c.wp = null;
  const a = angDiff(Math.atan2(gx - c.x, gz - c.z), c.h), u = c.ctl, gd = Math.hypot(gx - c.x, gz - c.z), vf = c.vf || 0; u.hand = 0;
  if (c.rev > 0) { c.rev -= dt; u.throttle = -1; u.steer = clamp(a * 2, -1, 1); return D; }
  u.steer = clamp(-a * 2.2, -1, 1); const lim = c.type.max * speed * (Math.abs(a) > .5 ? .3 : 1), corner = c.wp ? 13 + Math.max(0, gd - 14) * .75 : 60; u.throttle = vf < Math.min(lim, corner) ? 1 : vf > Math.min(lim, corner) + 3 ? -.9 : 0;
  c.stuck = Math.abs(vf) < 1.2 && u.throttle > 0 && !c.stall ? c.stuck + dt : 0; if (c.stuck > 1.1) { c.stuck = 0; c.rev = 1.1; c.wp = null; } return D;
}

/* ---------- 人物 ---------- */
const cap = (r, l, y) => new T.CapsuleGeometry(r, l, 4, 8).translate(0, y, 0);
const PARTS = {
  torso: [new T.CapsuleGeometry(.19, .3, 4, 10).scale(1.12, 1, .78).translate(0, .29, 0), 1, 'top'], hips: [new T.CapsuleGeometry(.17, .08, 4, 10).scale(1.08, 1, .8), 1, 'hips'],
  head: [new T.SphereGeometry(.155, 14, 12).scale(.95, 1.12, 1).translate(0, .16, 0), 1, 'skin'], nose: [merge([[new T.SphereGeometry(.019, 7, 6).translate(0, .118, .158), '#fff']]), 1, 'skin'],
  eyes: [faceGeo(), 1, 'eye'],
  hair: [new T.SphereGeometry(.172, 14, 10, 0, 6.3, 0, 1.75).scale(1, 1.08, 1.05).rotateX(-.42).translate(0, .185, -.012), 1, 'hair'], bun: [new T.SphereGeometry(.085, 10, 8).translate(0, .3, -.15), 1, 'bun'],
  hat: [merge([[new T.CylinderGeometry(.17, .18, .1, 14).translate(0, .29, 0), '#fff'], [box(.24, .02, .14, 0, .25, .2), '#fff']]), 1, 'hat'], bag: [new T.BoxGeometry(.4, .44, .24).translate(0, .32, -.27), 1, 'bag'],
  shades: [merge([[box(.118, .085, .02, .068, .155, .165).rotateY(.12), '#fff'], [box(.118, .085, .02, -.068, .155, .165).rotateY(-.12), '#fff'], [box(.3, .02, .024, 0, .19, .156), '#fff'], [box(.015, .02, .18, .155, .18, .07), '#fff'], [box(.015, .02, .18, -.155, .18, .07), '#fff']]), 1, 'shades'], vest: [new T.CapsuleGeometry(.205, .2, 4, 10).scale(1.14, 1, .86).translate(0, .28, 0), 1, 'vest'], scarf: [merge([[new T.TorusGeometry(.115, .05, 6, 14).rotateX(1.5).translate(0, .52, 0), '#fff'], [box(.1, .4, .035, .07, .33, -.2).rotateX(.12), '#fff']]), 1, 'scarf'], ears: [merge([[new T.SphereGeometry(.185, 12, 9, 0, 6.3, 0, 1.5).translate(0, .2, -.01), '#fff'], [new T.SphereGeometry(.06, 8, 6).translate(.12, .37, 0), '#fff'], [new T.SphereGeometry(.06, 8, 6).translate(-.12, .37, 0), '#fff']]), 1, 'ears'],
  crown: [merge([[new T.CylinderGeometry(.15, .135, .07, 16, 1, true).translate(0, .33, -.01), '#fff'], ...[0, 1, 2, 3, 4, 5].map(i => [new T.ConeGeometry(.045, .11, 4).translate(Math.sin(i * 1.047) * .142, .41, Math.cos(i * 1.047) * .142 - .01), '#fff'])]), 1, 'crown'],
  bob: [new T.SphereGeometry(.186, 14, 10, 0, 6.3, 0, 2.05).scale(1.02, 1.08, 1.04).rotateX(-.62).translate(0, .165, -.018), 1, 'bob'], long: [merge([[new T.SphereGeometry(.184, 14, 10, 0, 6.3, 0, 1.95).scale(1, 1.08, 1.04).rotateX(-.6).translate(0, .17, -.016), '#fff'], [new T.CapsuleGeometry(.12, .34, 4, 10).scale(1.25, 1, .55).translate(0, -.1, -.13), '#fff']]), 1, 'long'],
  pony: [merge([[new T.SphereGeometry(.055, 8, 6).translate(0, .27, -.18), '#fff'], [new T.CapsuleGeometry(.062, .26, 4, 8).rotateX(.42).translate(0, .08, -.27), '#fff']]), 1, 'pony'], twin: [merge([1, -1].flatMap(s => [[new T.SphereGeometry(.05, 8, 6).translate(s * .17, .22, -.05), '#fff'], [new T.CapsuleGeometry(.055, .28, 4, 8).rotateZ(s * .22).translate(s * .235, .02, -.07), '#fff']])), 1, 'twin'],
  spike: [merge([[0, .36, .05, .5], [0, .4, -.06, -.1], [.1, .35, 0, -.1], [-.1, .35, 0, -.1], [.09, .31, -.12, -.7], [-.09, .31, -.12, -.7], [0, .28, -.18, -1.1]].map(([x, y, z, r]) => [new T.ConeGeometry(.075, .2, 6).rotateX(r).rotateZ(-x * 5).translate(x, y, z), '#fff'])), 1, 'spike'], afro: [new T.IcosahedronGeometry(.27, 2).scale(1.05, .95, .95).translate(0, .27, -.07), 1, 'afro'],
  skirt: [new T.CylinderGeometry(.185, .31, .42, 16, 1, true).translate(0, -.15, 0), 1, 'skirt'], robe: [new T.CylinderGeometry(.2, .26, .74, 16, 1, true).translate(0, -.33, 0), 1, 'robe'], coat: [new T.CylinderGeometry(.215, .27, .46, 14, 1, true, .45, 5.4).translate(0, -.14, 0), 1, 'coat'], hood: [new T.SphereGeometry(.13, 12, 8).scale(1.15, .8, .8).translate(0, .5, -.12), 1, 'hood'], shirt: [SHIRT(), 1, 'shirt'], mask: [new T.SphereGeometry(.166, 14, 12, 0, 6.3, 0, 1.42).scale(.97, 1.14, 1.03).rotateX(-.16).translate(0, .172, -.004), 1, 'mask'], tie: [TIE(), 1, 'tie'], sash: [new T.CylinderGeometry(.222, .222, .13, 16).scale(1.02, 1, .82).translate(0, .06, 0), 1, 'sash'],
  // 悪役の持ち物: 肩にかけた羽織、立て襟、ひげ、白い面、頭巾、赤い遮光眼鏡、軍帽、鉄の腕、杖、刀、短刀、大槌、傷あと
  mantle: [merge([[new T.CylinderGeometry(.245, .37, .92, 20, 1, true, .5, 5.28).scale(1.27, 1, .98).translate(0, .01, 0), '#fff'], [new T.SphereGeometry(.25, 18, 7, .5 + Math.PI / 2, 5.28, .42, 1.15).scale(1.25, .4, .96).translate(0, .462, 0), '#fff']]), 1, 'mantle'], trim: [merge([1, -1].map(s => [box(.05, .86, .025, s * .16, .02, .24).rotateX(-.13), '#fff'])), 1, 'trim'], collar: [new T.CylinderGeometry(.165, .125, .15, 16, 1, true, .45, 5.4).translate(0, .53, -.01), 1, 'collar'],
  beard: [merge([[new T.ConeGeometry(.062, .2, 10).rotateX(Math.PI).scale(1, 1, .62).translate(0, -.035, .115), '#fff'], [box(.12, .018, .03, 0, .092, .148), '#fff']]), 1, 'beard'], fmask: [new T.SphereGeometry(.168, 20, 14, Math.PI / 2 - 1.3, 2.6, .42, 2.25).scale(.97, 1.14, 1.12).translate(0, .162, .004), 1, 'fmask'], fslit: [merge([[box(.07, .026, .02, 0, 0, 0).rotateZ(.16).rotateY(.36).translate(.063, .165, .174), '#fff'], [box(.07, .026, .02, 0, 0, 0).rotateZ(-.16).rotateY(-.36).translate(-.063, .165, .174), '#fff'], [box(.012, .06, .014, 0, 0, 0).rotateX(.3).rotateY(.36).translate(.066, .112, .168), '#fff']]), 1, 'fslit'], specs: [merge([[new T.TorusGeometry(.05, .007, 6, 20).rotateY(.12).translate(.066, .152, .168), '#fff'], [new T.TorusGeometry(.05, .007, 6, 20).rotateY(-.12).translate(-.066, .152, .168), '#fff'], [box(.04, .01, .01, 0, .16, .176), '#fff'], [box(.01, .012, .17, .148, .17, .08), '#fff'], [box(.01, .012, .17, -.148, .17, .08), '#fff']]), 1, 'specs'], cowl: [new T.SphereGeometry(.2, 16, 12, 0, 6.3, 0, 1.98).scale(1, 1.08, 1.06).rotateX(-.86).translate(0, .162, -.02), 1, 'cowl'],
  visor: [new T.CylinderGeometry(.167, .163, .075, 18, 1, true, -1.2, 2.4).scale(.98, 1, 1.03).translate(0, .176, 0), 1, 'visor'], mcap: [merge([[new T.CylinderGeometry(.215, .168, .085, 18).translate(0, .335, -.01), '#fff'], [new T.CylinderGeometry(.172, .172, .06, 18).translate(0, .275, -.005), '#fff']]), 1, 'mcap'], brim: [merge([[box(.25, .018, .13, 0, .245, .19).rotateX(.08), '#fff'], [box(.05, .05, .02, 0, .3, .185), '#fff']]), 1, 'brim'], gaunt: [merge([[cap(.072, .16, -.13), '#fff'], [new T.SphereGeometry(.09, 10, 8).translate(0, -.31, 0), '#fff'], [new T.TorusGeometry(.078, .018, 6, 12).rotateX(1.57).translate(0, -.2, 0), '#fff'], [new T.TorusGeometry(.078, .018, 6, 12).rotateX(1.57).translate(0, -.06, 0), '#fff']]), 1, 'gaunt'], pauld: [new T.SphereGeometry(.12, 12, 8).scale(1, .85, 1.05).translate(.02, -.01, 0), 1, 'gaunt'],
  // ヒーローと黒幕座の持ち物: 目もとの仮面、鍋のかぶと、鍋のふた、背中のぜんまい、ひだの襟、角
  domino: [merge([[new T.SphereGeometry(.1562, 26, 8, Math.PI / 2 - 1.42, 2.84, Math.PI / 2 - .4, .74).scale(.952, 1.12, 1).translate(0, .16, 0), '#fff'], ...[1, -1].map(s => [new T.ConeGeometry(.03, .1, 5).scale(1, 1, .3).rotateZ(-s * 1.05).translate(s * .178, .205, .02), '#fff'])]), 1, 'domino'], pot: [merge([[new T.CylinderGeometry(.19, .185, .15, 18, 1, true).translate(0, .29, -.01), '#fff'], [new T.CylinderGeometry(.19, .19, .012, 18).translate(0, .365, -.01), '#fff'], ...[1, -1].map(s => [new T.TorusGeometry(.04, .012, 6, 10).rotateX(1.57).translate(s * .225, .33, -.01), '#fff'])]), 1, 'pot'], lid: [merge([[new T.CylinderGeometry(.34, .36, .03, 26).rotateX(Math.PI / 2).translate(.03, -.2, .11), '#fff'], [new T.SphereGeometry(.33, 22, 8, 0, 6.3, 0, .9).scale(1, .42, 1).rotateX(Math.PI / 2).translate(.03, -.2, .02), '#fff'], [new T.CylinderGeometry(.05, .035, .07, 12).rotateX(Math.PI / 2).translate(.03, -.2, .2), '#fff']]), 1, 'lid'],
  windup: [merge([[new T.CylinderGeometry(.022, .022, .2, 8).rotateX(Math.PI / 2).translate(0, .33, -.25), '#fff'], ...[1, -1].map(s => [new T.TorusGeometry(.085, .026, 6, 14).translate(s * .1, .33, -.34), '#fff'])]), 1, 'windup'], ruff: [merge([[new T.CylinderGeometry(.24, .12, .07, 22, 1, true).translate(0, .52, 0), '#fff'], [new T.CylinderGeometry(.12, .23, .05, 22, 1, true).translate(0, .5, 0), '#fff']]), 1, 'ruff'], horns: [merge([1, -1].map(s => [new T.ConeGeometry(.04, .24, 7).rotateZ(-s * .5).translate(s * .13, .41, .02), '#fff'])), 1, 'horns'],
  cane: [merge([[new T.CylinderGeometry(.015, .012, .84, 8).translate(0, -.7, .02), '#fff'], [new T.SphereGeometry(.036, 8, 6).translate(0, -.27, .02), '#fff']]), 1, 'cane'], blade: [merge([[box(.012, .92, .042, 0, -.84, 0), '#fff'], [new T.CylinderGeometry(.05, .05, .015, 12).translate(0, -.375, 0), '#fff']]), 1, 'blade'], knife: [merge([[box(.012, .3, .036, 0, -.5, 0), '#fff'], [box(.02, .02, .09, 0, -.35, 0), '#fff']]), 1, 'knife'], hammer: [merge([[new T.CylinderGeometry(.024, .024, 1.05, 8).translate(0, -.62, 0), '#fff'], [new T.CylinderGeometry(.17, .17, .52, 12).rotateX(Math.PI / 2).translate(0, -1.14, 0), '#fff']]), 1, 'hammer'], ken: [merge([[box(.018, .95, .15, 0, -.86, 0), '#fff'], [new T.ConeGeometry(.075, .13, 4).rotateX(Math.PI).scale(.17, 1, 1.4).translate(0, -1.4, 0), '#fff'], [box(.026, .8, .03, 0, -.82, 0), '#8fd4e8']]), 1, 'ken'], tsuka: [merge([[box(.05, .05, .36, 0, -.375, 0), '#fff'], [new T.CylinderGeometry(.022, .022, .24, 8).translate(0, -.25, 0), '#8a4a34'], [new T.SphereGeometry(.036, 8, 6).translate(0, -.12, 0), '#fff']]), 1, 'tsuka'], iwa: [(() => { const g = new T.IcosahedronGeometry(.27, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (Math.sin(x * 31) + Math.sin(y * 27 + 2) + Math.sin(z * 29 + 4)) * .06; P.setXYZ(i, x * k, y * k, z * k * 1.12); } g.computeVertexNormals(); return g.translate(0, -1.3, 0); })(), 1, 'iwa'], enp: [merge([[new T.CylinderGeometry(.062, .062, 1.02, 6, 1, true).toNonIndexed(), '#ffc02e', 1], [new T.CylinderGeometry(.062, .012, .24, 6, 1, true).translate(0, -.63, 0).toNonIndexed(), '#ecc894', 1], [new T.CylinderGeometry(.026, .001, .1, 6).translate(0, -.72, 0).toNonIndexed(), '#2b2730', 1], [new T.CylinderGeometry(.066, .066, .1, 10).translate(0, .55, 0), '#c9d2da'], [new T.CylinderGeometry(.06, .062, .1, 10).translate(0, .645, 0), '#ff8f9c']].map(([g, c, f]) => { if (f) g.computeVertexNormals(); return [g.scale(1.12, 1, 1.12).translate(0, -.8, 0), c]; })), 1, 'enp'], scar: [box(.012, .13, .012, .068, .2, .158).rotateZ(.12), 1, 'scar'], hand: [new T.SphereGeometry(.052, 8, 6).translate(0, -.29, 0), 2, 'skin'],
  // キャラメイクの前髪と三つ編み
  bangA: [new T.SphereGeometry(.176, 18, 6, Math.PI / 2 - 1.15, 2.3, .55, .72).scale(.98, 1.12, 1.04).translate(0, .162, -.002), 1, 'bangA'], bangB: [merge([-3, -2, -1, 0, 1, 2, 3].map(i => [new T.ConeGeometry(.045, .15, 6).scale(1, 1, .45).rotateX(Math.PI - .18).translate(0, .262 + Math.abs(i) * -.004, .158).rotateY(i * .33), '#fff'])), 1, 'bangB'],
  bangC: [merge([-3, -2, -1, 0, 1, 2, 3].map(i => [new T.ConeGeometry(.05, .17, 6).scale(1, 1, .45).rotateX(Math.PI - .16).rotateZ(-.75).translate(0, .274 + i * .009, .156).rotateY(i * .32), '#fff'])), 1, 'bangC'], bangD: [merge([1, -1].flatMap(s => [0, 1, 2].map(i => [new T.ConeGeometry(.055, .2, 6).scale(1, 1, .45).rotateX(Math.PI - .12).rotateZ(s * (.62 - i * .14)).translate(0, .262 - i * .026, .154).rotateY(s * (.36 + i * .34)), '#fff']))), 1, 'bangD'],
  braid: [merge([1, -1].flatMap(s => [0, 1, 2, 3, 4].map(i => [new T.SphereGeometry(.05 - i * .004, 8, 6).scale(1, .9, 1).translate(s * (.16 + i * .012), .1 - i * .072, .02 + i * .022), '#fff']))), 1, 'braid'],
  ...Object.fromEntries(Object.entries(LOCKS).map(([k, [, f]]) => [k, [f(), 1, k.replace(/\d$/, '')]])),
  ...Object.fromEntries(Object.entries(CLOTH).map(([k, [, q, n, f]]) => [k, [f(), n, q]])),
  uarm: [cap(.058, .2, -.13), 2, 'uarm'], larm: [cap(.045, .2, -.13), 2, 'sleeve'], uleg: [cap(.082, .28, -.2), 2, 'uleg'], lleg: [cap(.062, .28, -.2), 2, 'lleg'], shoe: [new T.SphereGeometry(.085, 8, 6).scale(.9, .75, 1.6).translate(0, -.41, .045), 2, 'shoe'],
};
// 剣を横に大きく振る。s は 1 で右から左
const ken = (J, k, s) => { const e = k < .35 ? 0 : clamp((k - .35) / .3, 0, 1), y = s * lerp(-1.05, 1.15, e * e * (3 - 2 * e)); J.body.position.y -= .1; J.body.rotation.set(.16, y, 0); J.ua1.rotation.set(-1.5, 0, s * lerp(-.45, .55, e)); J.la1.rotation.x = -.12; J.ua0.rotation.set(-1.3, 0, -.6); J.la0.rotation.x = -.5; J.head.rotation.y = -y * .7; J.ul0.rotation.x = -.55; J.ll0.rotation.x = .5; J.ul1.rotation.x = .5; J.ll1.rotation.x = .25; };
// 芝居と立ち回りの姿勢。w は 0→1→0、k は 0→1
const STAGE = {
  ken1: (J, a, w, k) => ken(J, k, 1), ken2: (J, a, w, k) => ken(J, k, -1), ken3: (J, a, w, k) => { const e = k < .4 ? k / .4 : 1, d = clamp((k - .4) / .12, 0, 1); J.body.position.y -= .08 + d * .16; J.body.rotation.x = -.25 * e + d * 1; for (const s of [0, 1]) { J['ua' + s].rotation.set(lerp(-.6 - e * 2.3, -.75, d), 0, (s ? 1 : -1) * .3); J['la' + s].rotation.x = lerp(-.7, -.08, d); J['ul' + s].rotation.x = s ? .45 - d * .3 : -.5 - d * .55; J['ll' + s].rotation.x = .3 + d * .5; } },
  kens: (J, a, w, k) => { J.body.position.y -= .14; J.body.rotation.set(.18, (a.act?.t ?? k) * 19, 0); J.ua1.rotation.set(-1.5, 0, 1.05); J.la1.rotation.x = -.05; J.ua0.rotation.set(-1.35, 0, -.75); J.la0.rotation.x = -.4; J.ul0.rotation.set(-.4, 0, .25); J.ll0.rotation.x = .6; J.ul1.rotation.set(.35, 0, -.25); J.ll1.rotation.x = .4; }, kenj: (J, a, w, k) => STAGE.ken3(J, a, w, k),
  cross: J => { for (const s of [0, 1]) { const m = s ? -1 : 1; J['ua' + s].rotation.set(-.62, 0, m * .12); J['la' + s].rotation.set(-1.35, 0, -m * 1.1); } }, point: J => { J.ua1.rotation.set(-1.5, -.1, 0); J.la1.rotation.x = -.05; }, raise: J => { J.ua1.rotation.set(-2.85, 0, -.12); J.la1.rotation.x = -.15; }, talk: (J, a) => { const q = Math.sin((a.ph2 || 0) * 3.1) * .16; J.ua1.rotation.set(-.55 + q, 0, -.22); J.la1.rotation.x = -1 - q; J.spine.rotation.y = q * .3; }, phone: J => { J.ua1.rotation.set(-.8, 0, -.35); J.la1.rotation.set(-2.25, 0, .3); },
  bow: J => { J.body.rotation.x = .72; J.body.position.y -= .04; for (const s of [0, 1]) { J['ul' + s].rotation.x = -.72; J['ua' + s].rotation.set(-.35, 0, 0); } }, kneel: J => { J.body.position.y = .5; J.body.rotation.x = .2; J.ul0.rotation.x = -1.65; J.ll0.rotation.x = 1.5; J.ul1.rotation.x = -.15; J.ll1.rotation.x = 1.75; J.ua0.rotation.set(-.9, 0, .05); J.la0.rotation.x = -.5; J.ua1.rotation.set(-.3, 0, -.1); J.head.rotation.x = .28; }, cower: J => { J.body.position.y = .5; J.body.rotation.x = .75; for (const s of [0, 1]) { J['ul' + s].rotation.x = -2; J['ll' + s].rotation.x = 2.1; J['ua' + s].rotation.set(-2.2, 0, (s ? -1 : 1) * .2); J['la' + s].rotation.x = -1.2; } }, shoulder: J => { J.ua1.rotation.set(-.35, 0, -.3); J.la1.rotation.set(-2.5, 0, 0); }, lean: J => { J.ua1.rotation.set(-.32, 0, .1); J.la1.rotation.x = -.1; J.ua0.rotation.set(-.4, 0, -.34); J.la0.rotation.x = -.5; }, hug: J => { for (const s of [0, 1]) { J['ua' + s].rotation.set(-1.25, 0, (s ? -1 : 1) * .18); J['la' + s].rotation.x = -.75; } J.head.rotation.x = .2; }, eat: (J, a) => { const q = Math.max(0, Math.sin((a.ph2 || 0) * 2.2)); J.body.position.y = .56; for (const s of [0, 1]) { const m = s ? -1 : 1; J['ul' + s].rotation.set(-1.5, 0, m * .1); J['ll' + s].rotation.x = 1.5; J['ua' + s].rotation.set(-.75 - (s ? q * .3 : 0), 0, m * -.1); J['la' + s].rotation.x = -1.1 - (s ? q * .7 : 0); } J.head.rotation.x = .3 - q * .12; },
  iai: J => { J.body.position.y -= .2; J.body.rotation.set(.32, .75, 0); J.head.rotation.set(-.2, -.7, 0); J.ul0.rotation.x = -.85; J.ll0.rotation.x = .75; J.ul1.rotation.x = .45; J.ll1.rotation.x = .55; J.ua1.rotation.set(-.75, 0, .75); J.la1.rotation.x = -.7; J.ua0.rotation.set(-.4, 0, .15); J.la0.rotation.x = -1; }, slash: (J, a, w, k) => { J.body.position.y -= .16; J.body.rotation.set(.25, .8 - k * 1.7, 0); J.ua1.rotation.set(-1.5, 0, .9 - k * 1.9); J.la1.rotation.x = -.1; J.ul0.rotation.x = -.8; J.ll0.rotation.x = .6; J.ul1.rotation.x = .6; J.ll1.rotation.x = .3; J.ua0.rotation.set(.4, 0, .5); }, sword: (J, a) => { const q = Math.sin((a.ph2 || 0) * 1.7) * .03; J.body.position.y -= .08; J.body.rotation.y = .3; J.ua1.rotation.set(-1.05 + q, 0, .2); J.la1.rotation.x = -.35; J.ua0.rotation.set(-.95 + q, 0, -.42); J.la0.rotation.x = -.6; J.ul0.rotation.x = -.35; J.ll0.rotation.x = .3; J.ul1.rotation.x = .25; },
  push: J => { J.body.rotation.x = .3; for (const s of [0, 1]) { const m = s ? -1 : 1; J['ua' + s].rotation.set(-1.75, 0, m * .1); J['la' + s].rotation.x = -.12; } J.ul0.rotation.x = -.85; J.ll0.rotation.x = .7; J.ul1.rotation.x = .2; },
  heave: J => { J.body.rotation.x = -.18; for (const s of [0, 1]) { J['ua' + s].rotation.set(-2.75, 0, (s ? 1 : -1) * .12); J['la' + s].rotation.x = -.55; J['ul' + s].rotation.x = s ? .3 : -.35; J['ll' + s].rotation.x = .25; } }, smash: J => { J.body.position.y -= .22; J.body.rotation.x = .75; for (const s of [0, 1]) { J['ua' + s].rotation.set(-1.05, 0, (s ? 1 : -1) * .14); J['la' + s].rotation.x = -.1; J['ul' + s].rotation.x = s ? -.1 : -1.15; J['ll' + s].rotation.x = .8; } }, cast: (J, a, w) => { J.body.rotation.y = -.4 + w * .9; J.ua1.rotation.set(-1.2 - w * .4, 0, -1.2 + w * 1.2); J.la1.rotation.x = -1.2 * (1 - w); J.ua0.rotation.set(-.5, 0, .3); J.la0.rotation.x = -1; J.ul0.rotation.x = -.4; J.ul1.rotation.x = .3; } };
const HCAP = 64, J = {}; { const mk = (n, par, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); par?.add(o); return J[n] = o; }; const r = mk('root', null, 0, 0, 0), b = mk('body', r, 0, .86, 0); r.rotation.order = 'YXZ'; mk('spine', b, 0, .08, 0); mk('head', J.spine, 0, .56, 0); mk('tail', J.head, 0, .12, -.15); mk('tail2', J.tail, 0, -.29, 0); mk('tailh', J.head, 0, .34, -.13); for (const [s, x] of [['0', 1], ['1', -1]]) { mk('ua' + s, J.spine, x * .255, .47, 0); mk('la' + s, J['ua' + s], 0, -.27, 0); mk('ul' + s, b, x * .1, -.04, 0); mk('ll' + s, J['ul' + s], 0, -.4, 0); } }
const PV = new T.Vector3();
const AT = { ...Object.fromEntries([...Object.entries(LOCKS), ...Object.entries(CLOTH)].map(([k, v]) => [k, v[0]])), bangA: 'head', bangB: 'head', bangC: 'head', bangD: 'head', braid: 'head', torso: 'spine', hips: 'body', head: 'head', nose: 'head', eyes: 'head', hair: 'head', bun: 'head', hat: 'head', bag: 'spine', shades: 'head', specs: 'head', vest: 'spine', scarf: 'spine', ears: 'head', crown: 'head', uarm: 'ua', larm: 'la', hand: 'la', bob: 'head', long: 'head', pony: 'head', twin: 'head', spike: 'head', afro: 'head', skirt: 'body', robe: 'body', coat: 'body', hood: 'spine', shirt: 'spine', tie: 'spine', mask: 'head', sash: 'spine', mantle: 'spine', trim: 'spine', collar: 'spine', beard: 'head', fmask: 'head', fslit: 'head', cowl: 'head', visor: 'head', mcap: 'head', brim: 'head', scar: 'head', gaunt: 'la1', pauld: 'ua1', domino: 'head', pot: 'head', horns: 'head', ruff: 'spine', windup: 'spine', lid: 'la0', cane: 'la1', blade: 'la1', knife: 'la1', hammer: 'la1', ken: 'la1', tsuka: 'la1', iwa: 'la1', enp: 'la1', uleg: 'ul', lleg: 'll', shoe: 'll' };
const SKIN = ['#f2cfae', '#e3b08a', '#c98f66', '#8f5f41', '#f5d9bf'], HAIR = ['#2a211d', '#4a3426', '#7d5230', '#b9b4aa', '#c96b3c', '#1d2430'], TOP = ['#d8432f', '#f0ead8', '#2d5f7d', '#e8b23a', '#7fc4bd', '#54664f', '#c77f9a', '#39474f', '#ef9a5c'], BOT = ['#2f3a48', '#5a4a3c', '#8a8f8c', '#c9b892', '#3d4f45'];
// 主人公の名前。台詞の中の「ナギ」を、付けた名前に置きかえて見せる
export const ME = { n: '' }, nm = s => !ME.n || !s ? s : s.replace('ナギ、か。…ナミと、ひと文字ちがいだな。', `${ME.n}、か。…目が、ナミによく似ているな。`).replace('「凪」。海が、いちばんやさしい時の名だよ。', `「${ME.n}」。海に、いちばん似合う名だよ。`).replace(/(^|[^ァ-ヶー])ナギ/g, (_, a) => a + ME.n);
export const LOOKS = {
  player: { skin: '#eebf97', hair: '#2a2523', top: '#1f9aa3', bot: '#2f3340', shoe: '#f0ead8', bag: '#f2b632', bun: '#2a2523', eye: '#241c1a' },
  guard: () => ({ skin: pick(SKIN), hair: pick(HAIR), top: '#f4f4f0', bot: '#37424a', shoe: '#23282b', hat: '#ef6c2f', eye: '#241c1a' }),
  ped: () => { const hair = pick(HAIR); return { skin: pick(SKIN), hair, top: pick(TOP), bot: pick(BOT), shoe: pick(['#23282b', '#f0ead8', '#8f4a37']), eye: '#241c1a', bun: Math.random() < .35 ? hair : null, hat: Math.random() < .18 ? pick(TOP) : null, bag: Math.random() < .15 ? pick(TOP) : null }; },
};
LOOKS.boss = { ...LOOKS.ped(), top: '#d8432f', bag: null, ch: 'client' };
// 体つき bld: [背, 横幅, 手足, 頭, 顔の幅, 顔の長さ, 鼻の大きさ, 鼻の位置, 鼻の高さ]。nz は鼻の形、cn はあごの形
const headG = () => new T.SphereGeometry(.155, 18, 16).scale(.95, 1.12, 1).translate(0, .16, 0); for (const k of [1, 2]) { PARTS['hd' + k] = [chin(headG(), k * .5), 1, 'hd' + k]; AT['hd' + k] = 'head'; } NOSE.forEach((f, i) => { if (f) { PARTS['nz' + i] = [f(), 1, 'nz' + i]; AT['nz' + i] = 'head'; } });
const FM = new T.Matrix4(), FV = new T.Vector3();
function fit(m, k, B) { if (!B) return m; const at = AT[k]; FM.copy(m); if (at === 'head' || at[0] === 't') { FM.scale(FV.set(B[3] * B[4], B[3] * B[5], B[3])); if (k === 'nose' || k[0] === 'n' && k[1] === 'z') { const s = B[6], h = s * (B[8] || 1); FM.multiply(NM.makeTranslation(0, .118 * (1 - s) + ((B[7] || 1) - 1) * .1, .15 * (1 - h))).scale(FV.set(s, s, h)); } } else if (at === 'spine' || at === 'body') FM.scale(FV.set(B[1], 1, .5 + B[1] * .5)); else FM.scale(FV.set(B[2], 1, B[2])); return FM; }
const NM = new T.Matrix4(), ARMS = new Set(['cane', 'blade', 'knife', 'hammer', 'ken', 'tsuka', 'iwa', 'enp']);
export class Crowd {
  constructor(scene) { this.m = {}; const mat = new T.MeshStandardMaterial({ roughness: .75, side: T.DoubleSide }), lock = new T.MeshStandardMaterial({ roughness: .8, side: T.DoubleSide, vertexColors: true }), metal = new T.MeshStandardMaterial({ roughness: .34, metalness: .3, side: T.DoubleSide }); for (const k in PARTS) { const o = new T.InstancedMesh(PARTS[k][0], k === 'eyes' ? faceMat() : LOCKS[k] || k === 'enp' ? lock : METAL.has(k) ? metal : mat, HCAP * PARTS[k][1]); o.castShadow = k !== 'eyes' && k !== 'nose' && !/^nz/.test(k); o.frustumCulled = false; o.count = 0; this.m[k] = o; scene.add(o); } this.cell = new T.InstancedBufferAttribute(new Float32Array(HCAP), 1); this.cell.setUsage(T.DynamicDrawUsage); PARTS.eyes[0].setAttribute('cell', this.cell);
    this.scene = scene; this.vrm = null; const G = faceGeo(), M = this.mine = new T.InstancedMesh(G, faceMat(), 4); this.cell2 = new T.InstancedBufferAttribute(new Float32Array(4), 1); this.cell2.setUsage(T.DynamicDrawUsage); G.setAttribute('cell', this.cell2); this.mg = [G, ...[.5, 1].map(k => { const q = chin(faceGeo(), k); q.setAttribute('cell', this.cell2); return q; })]; M.frustumCulled = false; M.count = 0; M.visible = false; scene.add(M); }
  // キャラメイクの顔を描き直す
  face(o) { const k = JSON.stringify(o); if (k === this.fk) return; this.fk = k; this.mine.material.userData.draw(o); }
  // h: {x,y,z,h,look,pose,ph(歩行位相),v,down,scale}
  render(list) {
    const n = Math.min(list.length, HCAP), USED = {}, CNT = {}, now = performance.now() / 1000; let mine = 0; this.vrm?.begin(); this.cast?.begin(n < list.length ? list.slice(0, n) : list);
    for (let i = 0; i < n; i++) {
      const a = list[i], run = clamp((a.v || 0) / 6, 0, 1), sw = Math.sin(a.ph || 0) * (a.v > .2 ? lerp(.35, .95, run) : 0) * (a.look.lskirt || a.look.hakama || a.look.dressl ? .62 : 1); J.root.position.set(a.x, a.y + (a.look.vrm ? 0 : a.look.lift || 0), a.z); J.root.rotation.set(0, a.h, a.roll || 0); if (a.flip) { const t = a.tilt || 0, r = a.roll || 0; J.root.rotation.x = t; PV.set(0, .9, 0).applyEuler(J.root.rotation); J.root.position.set(a.x - PV.x, a.y + .9 - PV.y, a.z - PV.z); } const B = a.look.bld, W = B ? B[1] : 1; J.root.scale.setScalar((a.scale || 1) * (B ? B[0] : 1)); J.ua0.position.x = .255 * W; J.ua1.position.x = -.255 * W; J.ul0.position.x = .1 * W; J.ul1.position.x = -.1 * W; J.body.position.y = .86 + Math.abs(Math.cos(a.ph || 0)) * .05 * run; J.body.rotation.set(run * .16, 0, 0); J.spine.rotation.set(0, sw * .2, 0); J.head.rotation.set(-run * .1, -sw * .15, 0);
      for (const s of [0, 1]) { const k = s ? -1 : 1, w = sw * k; J['ul' + s].rotation.set(-w, 0, 0); J['ll' + s].rotation.set(a.v > .2 ? Math.max(0, w * 1.1 + .25) * (.4 + run) + run * .2 : 0, 0, 0); J['ua' + s].rotation.set(w * .9, 0, k * .1); J['la' + s].rotation.set(-.15 - run * 1.2, 0, 0); }
      if (a.pose === 'ride') { J.body.position.y = .74; J.body.rotation.x = .12; for (const s of [0, 1]) { const k = s ? -1 : 1; J['ul' + s].rotation.set(-1.25, 0, k * .22); J['ll' + s].rotation.x = 1.15; J['ua' + s].rotation.set(-1.05, 0, k * .12); J['la' + s].rotation.x = -.35; } }
      else if (a.pose === 'sit') { J.body.position.y = .56; for (const s of [0, 1]) { const k = s ? -1 : 1; J['ul' + s].rotation.set(-1.5, 0, k * .1); J['ll' + s].rotation.x = 1.5; J['ua' + s].rotation.set(-.5, 0, k * .08); J['la' + s].rotation.x = -.9; } }
      else if (a.pose === 'ski' || a.pose === 'board') { const bd = a.pose === 'board', k = a.tuck || 0, q = a.gr || 0, th = lerp(.55, 1.15, Math.max(k, q * .9)), kn = th + Math.asin(Math.min(1, .4 * Math.sin(th) / .43)); J.body.position.y = .05 + .4 * Math.cos(th) + .43 * Math.cos(kn - th) + .04; J.spine.rotation.set(lerp(.4, 1.05, k) + q * .25, 0, 0); J.head.rotation.set(-lerp(.3, .85, k), 0, 0); if (bd) { J.body.rotation.y = Math.PI / 2; J.head.rotation.set(-.15 - k * .3, -1.25, 0); J.spine.rotation.x *= .55; } for (const s of [0, 1]) { const m = s ? -1 : 1; J['ul' + s].rotation.set(-th, 0, bd ? m * .3 : 0); J['ll' + s].rotation.set(kn, 0, 0); J['ua' + s].rotation.set(bd ? -.35 : lerp(-.75, -1.25, k), 0, m * (bd ? lerp(.95, .5, k) : .22)); J['la' + s].rotation.set(bd ? -.45 : lerp(-.75, -1.3, k), 0, 0); } if (q) { J.ua1.rotation.set(-.35 * q, 0, -.1); J.la1.rotation.x = -.2; J.ua0.rotation.set(-1.2 * q, 0, 1.9 * q); } }
      else if (a.pose === 'swim') { J.body.rotation.x = 1.25; J.body.position.y = 1.02; J.head.rotation.x = -1; for (const s of [0, 1]) { const w = Math.sin((a.ph || 0) + s * 3.14); J['ua' + s].rotation.set(-1.6 + w * 1.2, 0, 0); J['ul' + s].rotation.x = w * .4; J['ll' + s].rotation.x = .2; } }
      else if (a.pose === 'air') { for (const s of [0, 1]) { J['ua' + s].rotation.set(-.6, 0, (s ? -1 : 1) * .9); J['ul' + s].rotation.x = s ? -.9 : .2; J['ll' + s].rotation.x = .8; } }
      else if (a.pose === 'aim') { J.ua1.rotation.set(-1.5, 0, 0); J.la1.rotation.x = -.05; }
      else if (a.pose === 'gun') { const q = a.aimP || 0; J.body.rotation.y = .12; J.ua1.rotation.set(-1.5 - q, -.12, 0); J.la1.rotation.x = -.06; J.ua0.rotation.set(-1.28 - q, 0, -.52); J.la0.rotation.x = -.42; J.head.rotation.x = -q * .6; }
      else if (a.pose === 'carry') { J.ua1.rotation.set(-.42, 0, -.12); J.la1.rotation.x = -.75; J.ua0.rotation.set(-.62, 0, -.3); J.la0.rotation.x = -.95; }
      else if (a.pose === 'load') { J.ua1.rotation.set(-.8, 0, -.1); J.la1.rotation.x = -.9; J.ua0.rotation.set(-.75 + Math.sin(a.ph2 || 0) * .2, 0, -.35); J.la0.rotation.x = -1.3; }
      else if (a.pose === 'wave') { J.ua1.rotation.set(-2.7, 0, -.3 + Math.sin((a.ph2 || 0) * 6) * .3); }
      else if (a.pose === 'fists' || a.pose === 'wind' || a.pose === 'windkick') { const b = a.pose === 'wind' ? 1 : 0, l = a.pose === 'windkick' ? 1 : 0; J.body.position.y -= .06; J.body.rotation.y = -.35 - b * .3; J.ua0.rotation.set(-1.15, 0, .15); J.la0.rotation.x = -1.5; J.ua1.rotation.set(-1 + b * 1.5, 0, -.2); J.la1.rotation.x = -1.7; if (l) { J.ul1.rotation.x = .7; J.ll1.rotation.x = 1.2; J.spine.rotation.x = .25; } }
      else if (a.pose === 'punch0' || a.pose === 'punch1') { const k = a.pose === 'punch0' ? 0 : 1, s = k ? 1 : -1, w = Math.sin(clamp(a.at * 1.35, 0, 1) * 3.14); J.body.rotation.set(.1 * w, s * (.55 * w - .1), 0); J['ua' + k].rotation.set(-1.52 * w - .5 * (1 - w), 0, 0); J['la' + k].rotation.x = -1.7 * (1 - w); J['ua' + (1 - k)].rotation.set(-.9, 0, 0); J['la' + (1 - k)].rotation.x = -1.7; J.ul0.rotation.x = -.35 * w; J.ul1.rotation.x = .3 * w; J.ll1.rotation.x = .2; }
      else if (a.pose === 'kick') { const w = Math.sin(clamp(a.at * 1.25, 0, 1) * 3.14); J.body.rotation.set(-.38 * w, .8 * w, 0); J.ul1.rotation.set(-1.75 * w, 0, -.25 * w); J.ll1.rotation.x = 1.3 * (1 - w) * (a.at < .5 ? 1 : .4); J.ul0.rotation.x = .12 * w; for (const s of [0, 1]) { J['ua' + s].rotation.set(-.7, 0, (s ? -1 : 1) * .7 * w); J['la' + s].rotation.x = -1.3; } }
      else if (a.pose === 'hook') { const w = Math.sin(clamp(a.at * 1.3, 0, 1) * 3.14); J.body.rotation.y = .9 * w - .2; J.ua0.rotation.set(-1.45 * w - .3, 0, .9 * (1 - w)); J.la0.rotation.x = -1.3; J.ua1.rotation.set(-1, 0, 0); J.la1.rotation.x = -1.7; J.ul0.rotation.x = -.3; }
      else if (a.pose === 'upper') { const w = Math.sin(clamp(a.at * 1.2, 0, 1) * 3.14); J.body.position.y += .12 * w - .1; J.body.rotation.set(-.2 * w, -.5 * w, 0); J.ua1.rotation.set(-2.7 * w, 0, 0); J.la1.rotation.x = -1.1; J.ua0.rotation.set(-.9, 0, 0); J.la0.rotation.x = -1.7; J.ul0.rotation.x = -.4; J.ll0.rotation.x = .5 * (1 - w); }
      else if (a.pose === 'drop') { const w = Math.sin(clamp(a.at * 1.1, 0, 1) * 3.14); J.body.rotation.x = -1.25 * w; J.body.position.y += .3 * w; for (const s of [0, 1]) { J['ul' + s].rotation.x = -.35 * w; J['ll' + s].rotation.x = .1; J['ua' + s].rotation.set(-.4, 0, (s ? -1 : 1) * .9 * w); } }
      else if (a.pose === 'guard') { J.body.position.y -= .1; J.body.rotation.x = .12; for (const s of [0, 1]) { J['ua' + s].rotation.set(-1.25, 0, (s ? -1 : 1) * -.22); J['la' + s].rotation.x = -2.1; J['ul' + s].rotation.x = s ? .25 : -.35; J['ll' + s].rotation.x = .4; } }
      else if (a.pose === 'windl') { J.body.position.y -= .08; J.body.rotation.y = .5; J.ua1.rotation.set(-1.15, 0, -.15); J.la1.rotation.x = -1.6; J.ua0.rotation.set(.5, 0, .35); J.la0.rotation.x = -1.7; J.ul1.rotation.x = -.3; J.ul0.rotation.x = .3; }
      else if (a.pose === 'big') { J.body.position.y -= .2; J.body.rotation.set(.2, -.95, 0); J.ua1.rotation.set(1, 0, -.35); J.la1.rotation.x = -1; J.ua0.rotation.set(-1.2, 0, .1); J.la0.rotation.x = -1.6; for (const s of [0, 1]) { J['ul' + s].rotation.x = s ? .4 : -.7; J['ll' + s].rotation.x = .75; } }
      else if (a.pose === 'hookr') { const w = Math.sin(clamp(a.at * 1.3, 0, 1) * 3.14); J.body.rotation.y = .2 - 1.1 * w; J.ua1.rotation.set(-1.45 * w - .3, 0, -.9 * (1 - w)); J.la1.rotation.x = -1.3; J.ua0.rotation.set(-1, 0, 0); J.la0.rotation.x = -1.7; J.ul1.rotation.x = -.3; }
      else if (a.pose === 'lock') { J.body.position.y -= .1; J.body.rotation.x = .38; J.head.rotation.x = -.3; for (const s of [0, 1]) { J['ua' + s].rotation.set(-1.55, 0, (s ? -1 : 1) * .32); J['la' + s].rotation.x = -.45; J['ul' + s].rotation.x = s ? .45 : -.55; J['ll' + s].rotation.x = .5; } }
      else if (a.pose === 'throw' || a.pose === 'swing' || a.pose === 'hang') { const w = a.pose === 'hang' ? 1 : a.pose === 'swing' ? .55 : Math.sin(clamp(a.at * 1.5, 0, 1) * 3.14); if (a.pose !== 'hang') J.body.rotation.x = a.pose === 'swing' ? -.3 : .35 - .8 * a.at; for (const s of [0, 1]) { J['ua' + s].rotation.set(-2.75 * w, 0, (s ? -1 : 1) * .15); J['la' + s].rotation.x = -.2; J['ul' + s].rotation.set(a.pose === 'hang' ? -.35 : 0, 0, (s ? -1 : 1) * .2); if (a.pose === 'hang') J['ll' + s].rotation.x = .5; } }
      else if (a.pose === 'fish') { const r = a.reel || 0; J.ua0.rotation.set(-1.05 - r * .25, 0, -.15); J.la0.rotation.x = -.7; J.ua1.rotation.set(-.8, 0, .25 + Math.sin(a.ph2 || 0) * .12 * r); J.la1.rotation.x = -1.2; J.body.rotation.x = -.16 * r; }
      else if (a.pose === 'dive') { J.body.rotation.x = 1.5 + (a.pit || 0); J.body.position.y = .7; J.head.rotation.x = -.6; for (const s of [0, 1]) { const w = Math.sin((a.ph || 0) * 1.6 + s * 3.14); J['ul' + s].rotation.x = w * .4; J['ll' + s].rotation.x = .2 + w * .15; J['ua' + s].rotation.set(.25, 0, (s ? -1 : 1) * .25); J['la' + s].rotation.x = -.3; } }
      else if (a.pose === 'soar') { const f = a.fw || 0, L = .12 + f * 1.12 + (a.pit || 0) * .5, w = Math.sin((a.ph2 || now) * 3); J.body.rotation.x = L; J.body.position.y = .88; J.head.rotation.x = -L * .72; for (const s of [0, 1]) { const k = s ? -1 : 1; J['ua' + s].rotation.set(.3 + f * .45, 0, k * (.62 - f * .34)); J['la' + s].rotation.x = -.35 + f * .25; J['ul' + s].rotation.set((s ? .22 : -.42) * (1 - f) + f * .12 + w * .05 * k, 0, k * .05); J['ll' + s].rotation.x = (s ? .5 : .75) * (1 - f) + .16; } }
      else if (a.pose === 'stagger') { J.body.rotation.x = -.32; J.head.rotation.x = -.4; for (const s of [0, 1]) { J['ua' + s].rotation.set(-.5, 0, (s ? -1 : 1) * .8); J['la' + s].rotation.x = -.6; } J.ul0.rotation.x = -.3; }
      else if (a.pose === 'limp') { J.head.rotation.x = -.15; for (const s of [0, 1]) { const k = s ? -1 : 1; J['ua' + s].rotation.set(-.25, 0, k * 1.15); J['la' + s].rotation.x = -.5; J['ul' + s].rotation.set(-.18 - s * .2, 0, k * .16); J['ll' + s].rotation.x = .3 + s * .3; } }
      else if (a.pose === 'lock2') { J.head.rotation.x = -.45; for (const s of [0, 1]) { const k = s ? -1 : 1; J['ua' + s].rotation.set(-1.35, 0, k * -.12); J['la' + s].rotation.x = -.9; J['ul' + s].rotation.set(s ? -.55 : .1, 0, k * .25); J['ll' + s].rotation.x = s ? .9 : .15; } }
      else if (a.pose === 'stomp') { const w = Math.sin(clamp(a.at * 1.2, 0, 1) * 3.14); J.body.rotation.x = .15 * w; J.ul1.rotation.x = -1.35 * w; J.ll1.rotation.x = 1.3 * w; for (const s of [0, 1]) { J['ua' + s].rotation.set(-.5, 0, (s ? -1 : 1) * .5); J['la' + s].rotation.x = -1; } }
      else if (STAGE[a.pose]) STAGE[a.pose](J, a, Math.sin(clamp((a.at || 0) * 1.2, 0, 1) * 3.14), clamp(a.at || 0, 0, 1));
      // 聖剣 (岩つき) は重いので、ふだんは肩にかつぐ
      if ((a.look.ken || a.look.enp) && (!a.pose || a.pose === 'fists' || a.pose === 'air')) { J.ua1.rotation.set(-.42, 0, -.34); J.la1.rotation.set(-2.62, 0, .1); if (a.pose === 'fists') { J.ul0.rotation.x = -.35; J.ll0.rotation.x = .4; J.ul1.rotation.x = .3; J.body.rotation.y = -.25; } }
      if (a.low) { J.body.position.y -= .2; J.body.rotation.x += .3; for (const s of [0, 1]) { J['ul' + s].rotation.x -= .55; J['ll' + s].rotation.x += .75; } }
      if (a.down) { J.body.position.y = lerp(.86, .2, a.down); J.body.rotation.x = -1.5 * a.down; for (const s of [0, 1]) { J['ua' + s].rotation.set(-.4, 0, (s ? -1 : 1) * 1.2 * a.down); J['ul' + s].rotation.x = -.3; J['ll' + s].rotation.x = .5; } }
      // 長い髪: うしろに流れ、頭の傾きに合わせて垂れる。かばんがあれば、その上から背中へ落ちる
      if (a.look.veil || a.look.plait || a.look.crest || a.look.hime || a.look.half || a.look.wave) { const L = a.look.bag ? 1.02 : .1, up = clamp(-(a.vy || 0) * .07, 0, .8), lean = J.body.rotation.x + J.spine.rotation.x + J.head.rotation.x, w = Math.sin(now * 1.5 + a.x) * .025 + Math.sin((a.ph || 0) * 2) * .07 * run, r = clamp(L + run * .34 + up - lean + w, L - .04, 1.45); J.tail.rotation.set(r, 0, Math.sin(now * 1.1 + a.z) * .02 - sw * .1); J.tail2.rotation.set(clamp((a.look.bag ? .06 : .02) + run * .25 + up * .5 - lean + w * 1.6 - r, -1.4, .5), 0, -sw * .1); J.tailh.rotation.set(clamp(run * .3 + up - lean + w, -.05, 1.2), 0, -sw * .12); }
      const cell = mood(a, now), Z = a.look.vrm ? this.vrm?.on && this.vrm : this.cast?.get(a); if (Z) J.root.scale.setScalar(a.scale || 1); J.root.updateMatrixWorld(true); const V = Z && Z.pose(a, J, cell), hold = (m, s) => V ? Z.hold(m, s, J) : m.copy(J['la' + s].matrixWorld); if (a.gk) hold(a.hand ||= new T.Matrix4(), 1); if (a.gl) for (const s of [0, 1]) hold(a['gl' + s] ||= new T.Matrix4(), s);
      if (V) { for (const k in PARTS) { const w = k === 'bag' && a.look.bag && !a.fp && Z.o.bag; if (!(ARMS.has(k) && a.look[k]) && !w) continue; const j = CNT[k] || 0; CNT[k] = j + 1; USED[k] = 1; this.m[k].setMatrixAt(j, w ? J.spine.matrixWorld : hold(FM, 1)); this.m[k].setColorAt(j, col.set(a.look[k])); } continue; }
      for (const k in PARTS) { const q = PARTS[k][2]; let c = a.look[q]; if (!c) { c = q === 'sleeve' ? a.look.skin : q === 'uarm' ? a.look.top : q === 'lleg' || q === 'uleg' || q === 'hips' ? a.look.bot : null; if (!c) continue; } if (a.fp && (AT[k] === 'head' || AT[k][0] === 't' || k === 'scarf' || k === 'hood' || NEAR.has(k))) continue; if (k === 'nose' && a.look.nz || k === 'head' && a.look.cn) continue; if (k === 'eyes' && a.look.fc && mine < 4) { this.mine.geometry = this.mg[a.look.cn || 0]; this.mine.setMatrixAt(mine, fit(J.head.matrixWorld, k, B)); this.cell2.setX(mine++, cell); continue; } const j = CNT[k] || 0, M = this.m[k]; CNT[k] = j + 1; USED[k] = 1; if (k === 'eyes') this.cell.setX(j, cell); if (PARTS[k][1] === 1) { M.setMatrixAt(j, fit(J[AT[k]].matrixWorld, k, B)); M.setColorAt(j, col.set(k === 'eyes' ? '#fff' : c)); } else for (const s of [0, 1]) { M.setMatrixAt(j * 2 + s, fit(J[AT[k] + s].matrixWorld, k, B)); M.setColorAt(j * 2 + s, col.set(c)); } }
    }
    this.vrm?.end(); this.cast?.end(); this.mine.count = mine; this.mine.visible = mine > 0; if (mine) { this.mine.instanceMatrix.needsUpdate = true; this.cell2.needsUpdate = true; }
    this.cell.needsUpdate = true; for (const k in PARTS) { const o = this.m[k]; o.visible = !!USED[k]; if (!USED[k]) continue; o.count = CNT[k] * PARTS[k][1]; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
  }
}
// 歩道 (街区の外周) を回る歩行者
const SIDE = P - 16 - 4;
export function sidewalk(c, r, s) { const x0 = line(c) + 10, z0 = line(r) + 10; s = ((s % (SIDE * 4)) + SIDE * 4) % (SIDE * 4); const k = s / SIDE | 0, t = s - k * SIDE; return k === 0 ? [x0 + t, z0, Math.PI / 2] : k === 1 ? [x0 + SIDE, z0 + t, 0] : k === 2 ? [x0 + SIDE - t, z0 + SIDE, -Math.PI / 2] : [x0, z0 + SIDE - t, Math.PI]; }
export function spawnPed(px, pz, r0, r1) {
  for (let k = 0; k < 12; k++) { const c = Math.random() * N | 0, r = Math.random() * N | 0; if (c === 4) continue; const s = Math.random() * SIDE * 4, [x, z, h] = sidewalk(c, r, s), D = Math.hypot(x - px, z - pz); if (D < r0 || D > r1) continue; const dir = Math.random() < .5 ? 1 : -1; return { x, z, y: .12, h, c, r, s, dir, off: Math.random() * 2.4 - 1.4, v: 0, pace: 1.1 + Math.random() * .8, ph: Math.random() * 6, look: (LOOKS.street || LOOKS.ped)(), mode: 'walk', t: 0, vx: 0, vz: 0, vy: 0, down: 0, scale: .92 + Math.random() * .14 }; } return null;
}
export function knock(p, vx, vz) { if (p.vil && !p.ko) return; p.mode = 'fly'; p.vx = vx; p.vz = vz; p.vy = Math.min(7, 2.5 + Math.hypot(vx, vz) * .2); p.t = 0; }
export function stepPed(p, dt, g) {
  p.ph += p.v * dt * (p.v > 3 ? 2.1 : 3.4); p.t += dt;
  if (p.mode === 'walk') {
    p.s += p.dir * p.pace * dt; const [x, z, h] = sidewalk(p.c, p.r, p.s), H = p.dir > 0 ? h : h + Math.PI, nx = Math.cos(h), nz = -Math.sin(h); const tx = x + nx * p.off, tz = z + nz * p.off; p.x = lerp(p.x, tx, 1 - Math.exp(-3 * dt)); p.z = lerp(p.z, tz, 1 - Math.exp(-3 * dt)); p.h += angDiff(H, p.h) * (1 - Math.exp(-6 * dt)); p.v = p.pace;
    for (const c of g.cars) { if (c.mode === 'parked' || Math.abs(c.x - p.x) > 12 || Math.abs(c.z - p.z) > 12) continue; const s = Math.hypot(c.vx, c.vz), inB = heightAt(c.x, c.z, c.y) > .1; if (s > 6 && inB) scare(p, c.x, c.z); }
  } else if (p.mode === 'stroll') { // 里の人: 家のまわりをのんびり歩いて、ときどき立ち止まる
    if (!p.goal || p.t > 9) { p.t = 0; const a = Math.random() * 6.3, r = Math.random() * p.home[2]; p.goal = Math.random() < .4 ? [p.x, p.z] : [p.home[0] + Math.cos(a) * r, p.home[1] + Math.sin(a) * r]; } const d = Math.hypot(p.goal[0] - p.x, p.goal[1] - p.z); if (d > .6) { p.h += angDiff(Math.atan2(p.goal[0] - p.x, p.goal[1] - p.z), p.h) * (1 - Math.exp(-5 * dt)); p.v = p.pace; const ox = p.x, oz = p.z; p.x += Math.sin(p.h) * p.v * dt; p.z += Math.cos(p.h) * p.v * dt; if (heightAt(p.x, p.z, p.y) - p.y > .5) { p.x = ox; p.z = oz; p.goal = null; } if (pushOut(p, .3, p.y, OUT)) p.goal = null; } else p.v = 0; p.y = heightAt(p.x, p.z, p.y + .3);
    for (const c of g.cars) if (c.mode !== 'parked' && Math.abs(c.x - p.x) < 5 && Math.abs(c.z - p.z) < 5 && Math.hypot(c.vx, c.vz) > 9) scare(p, c.x, c.z);
  } else if (p.mode === 'flee' || p.mode === 'chase') {
    if (p.mode === 'chase') { const a = Math.atan2(g.player.x - p.x, g.player.z - p.z); p.h += angDiff(a, p.h) * (1 - Math.exp(-8 * dt)); p.v = lerp(p.v, 6.1, 1 - Math.exp(-3 * dt)); } else { p.v = lerp(p.v, 5, 1 - Math.exp(-5 * dt)); if (p.t > 6) { p.mode = 'stand'; p.t = 0; } }
    const ox = p.x, oz = p.z; p.x += Math.sin(p.h) * p.v * dt; p.z += Math.cos(p.h) * p.v * dt; if (heightAt(p.x, p.z, p.y) - p.y > .7) { p.x = ox; p.z = oz; } if (pushOut(p, .3, p.y, OUT) && p.mode === 'flee') p.h += 1.5 * dt * 6; fall(p, dt, g);
  } else if (p.mode === 'fly') { p.x += p.vx * dt; p.z += p.vz * dt; pushOut(p, .3, p.y, OUT); p.vx *= Math.exp(-1.2 * dt); p.vz *= Math.exp(-1.2 * dt); p.down = Math.min(1, p.down + dt * 6); p.v = 0; fall(p, dt, g); if (p.t > .3 && p.vy === 0) { p.vx *= Math.exp(-6 * dt); p.vz *= Math.exp(-6 * dt); if (p.ko && p.t > 1.2) { p.mode = 'ko'; p.t = 0; p.pose = ''; } else if (p.t > (p.foe ? 1.5 : 4)) { p.mode = 'rise'; p.t = 0; } } }
  else if (p.mode === 'rise') { p.down = Math.max(0, p.down - dt * 1.6); if (!p.down) { if (p.foe) p.mode = 'brawl'; else if (p.guard) p.mode = 'chase'; else scare(p, g.player.x, g.player.z); p.t = 0; } }
  else if (p.mode === 'ko') { p.down = 1; p.v = 0; if (p.t > 14) p.dead = 1; }
  else if (p.mode !== 'brawl' && p.mode !== 'hurt' && p.mode !== 'held' && p.mode !== 'gun' && p.mode !== 'act') { p.v = 0; }
}
function fall(p, dt, g) { p.vy -= 18 * dt; p.y += p.vy * dt; const h = Math.max(heightAt(p.x, p.z, p.y), g.tide - 1.2); if (p.y <= h) { p.y = h; p.vy = 0; } }
export function scare(p, x, z) { if (p.foe || p.ko || p.mode !== 'walk' && p.mode !== 'stroll' && p.mode !== 'stand' && p.mode !== 'rise') return; p.mode = 'flee'; p.t = 0; p.h = Math.atan2(p.x - x, p.z - z) + (Math.random() - .5) * .8; }
