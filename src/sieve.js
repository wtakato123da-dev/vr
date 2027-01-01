// たくさん並ぶ同じ形 (木、街灯、信号、コースの旗) のうち、いま見える分だけを描く。書きこむ側は、もとの番号のまま使える
import * as T from '../vendor/three.module.min.js';
const L = [], F = new T.Frustum(), M = new T.Matrix4(), P = new T.Vector3(), D = new T.Vector3(), S = new T.Sphere(), NEAR = 100; // 近くは、影のために見えなくても残す
let at = new T.Vector3(1e9), dir = new T.Vector3(), lens = '', shift = 0, was = true; export const sieve = { on: true, far: 1e9 }; // far: 細かい物 (small) を描く距離
export function sift(o, small) {
  const n = o.count, all = o.instanceMatrix.array.slice(), tint = o.instanceColor?.array.slice(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere, e = { o, n, all, tint, r: b.center.length() + b.radius, dirty: true, shift: -1, small };
  o.setMatrixAt = (i, m) => { m.toArray(all, i * 16); e.dirty = true; }; if (tint) o.setColorAt = (i, c) => { c.toArray(tint, i * 3); e.dirty = true; }; o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.instanceColor?.setUsage(T.DynamicDrawUsage); L.push(e); return o; }
// 目が動いたときだけ選び直す。少し動いても欠けないよう、広めに残す
export function look(cam) {
  cam.updateMatrixWorld(); cam.getWorldPosition(P); cam.getWorldDirection(D); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const k = `${cam.fov},${cam.aspect},${cam.far},${sieve.far}`; if (P.distanceTo(at) > 3 || D.dot(dir) < .9985 || k !== lens || sieve.on !== was) { was = sieve.on; at.copy(P); dir.copy(D); lens = k; shift++; }
  for (const e of L) { const { o, n, all, tint } = e; if (e.shift === shift && !e.dirty) continue; let v = o; while (v && v.visible) v = v.parent; if (v) continue; e.shift = shift; e.dirty = false; const m = o.instanceMatrix.array, c = o.instanceColor?.array; let q = 0;
    for (let i = 0; i < n; i++) { const j = i * 16, x = all[j + 12], y = all[j + 13], z = all[j + 14], s = Math.hypot(all[j], all[j + 1], all[j + 2]); if (!s) continue; const d = Math.hypot(x - P.x, y - P.y, z - P.z); if (sieve.on && d > NEAR) { if (e.small && d > sieve.far) continue; S.center.set(x, y, z); S.radius = e.r * s + 5 + d * .08; if (!F.intersectsSphere(S)) continue; } for (let t = 0; t < 16; t++) m[q * 16 + t] = all[j + t]; if (tint) for (let t = 0; t < 3; t++) c[q * 3 + t] = tint[i * 3 + t]; q++; }
    o.count = q; o.instanceMatrix.needsUpdate = true; if (tint) o.instanceColor.needsUpdate = true; } }
// 人: 遠くて画面の外なら描かない。look のあとで使う
export function seen(a) { if (!sieve.on || Math.hypot(a.x - P.x, a.z - P.z) < 30) return true; S.center.set(a.x, a.y + .9, a.z); S.radius = 3; return F.intersectsSphere(S); }
