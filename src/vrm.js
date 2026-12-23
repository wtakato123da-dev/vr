// VRM モデル: 端末のファイルから読みこみ、主人公の体として動かす。写しは IndexedDB に置き、外へは送らない
import * as T from '../vendor/three.module.min.js';
import { FACE } from './faces.js';
export const list = []; // { id, name, author, terms, blob }
let db = null, saved = true; export const persists = () => saved;
const open = () => new Promise((ok, ng) => { const r = indexedDB.open('shiodoki-vrm', 1); r.onupgradeneeded = () => r.result.createObjectStore('models', { keyPath: 'id', autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); });
const act = (mode, f) => new Promise((ok, ng) => { const t = db.transaction('models', mode), r = f(t.objectStore('models')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ng(t.error); });
export const ready = (async () => { try { db = await open(); list.push(...await act('readonly', s => s.getAll())); } catch { db = null; saved = false; } })();
let lib; const load = () => lib ||= import('../vendor/three-vrm.min.js');
// 絵は読むときに端末に合わせて縮める (通信も blob: の URL も使わない)
class Images { constructor(p, max) { this.name = 'SHIODOKI_images'; p.loadImageSource = i => { const c = p.sourceCache; c[i] ||= (async () => { const s = p.json.images[i]; let blob; if (s.bufferView !== undefined) blob = new Blob([await p.getDependency('bufferView', s.bufferView)], { type: s.mimeType }); else if (/^data:/.test(s.uri || '')) { const [h, d] = s.uri.split(','); blob = new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))], { type: h.slice(5).split(';')[0] }); } else throw new Error('絵が別のファイルになっています'); const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let b = await createImageBitmap(blob, o); if (Math.max(b.width, b.height) > max) { const k = max / Math.max(b.width, b.height), w = Math.max(1, Math.round(b.width * k)), h = Math.max(1, Math.round(b.height * k)); const n = await createImageBitmap(b, { ...o, resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }); b.close(); b = n; } const t = new T.Texture(b); t.needsUpdate = true; return t; })(); return c[i].then(t => { const q = t.clone(); q.needsUpdate = true; return q; }); }; } }
const USE1 = { onlyAuthor: '作者だけ', onlySeparatelyLicensedPerson: '許可された人だけ', everyone: 'だれでも' }, USE0 = { OnlyAuthor: '作者だけ', ExplicitlyLicensedPerson: '許可された人だけ', Everyone: 'だれでも' };
function about(m = {}) { const v1 = m.metaVersion === '1', use = v1 ? USE1[m.avatarPermission] : USE0[m.allowedUserName], hit = v1 ? m.allowExcessivelyViolentUsage : m.violentUssageName === 'Allow'; return { name: (v1 ? m.name : m.title) || '', author: (v1 ? (m.authors || []).join('、') : m.author) || '', terms: [use && `使える人: ${use}`, hit !== undefined && `暴力表現: ${hit ? 'よい' : '不可'}`].filter(Boolean).join(' ・ ') }; }
async function parse(blob, low, max = low ? 1024 : 2048) {
  const { GLTFLoader, VRMLoaderPlugin, VRMUtils } = await load(), l = new GLTFLoader(); l.register(p => new Images(p, max)); l.register(p => new VRMLoaderPlugin(p));
  const gltf = await l.parseAsync(await blob.arrayBuffer(), ''), vrm = gltf.userData.vrm; if (!vrm?.humanoid) throw new Error('VRMの人型モデルではありません'); try { VRMUtils.removeUnnecessaryVertices(gltf.scene); VRMUtils.combineSkeletons?.(gltf.scene); } catch { /* 軽くできないだけ */ } VRMUtils.rotateVRM0(vrm);
  const done = new Set(); vrm.scene.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; for (const m of [].concat(o.material)) if (m.isMToonMaterial && !m.isOutline && !done.has(m)) { done.add(m); m.color?.multiplyScalar(.82); m.shadeColorFactor?.multiplyScalar(.82); } if (low) for (const m of [].concat(o.material)) if (m.isOutline) m.visible = false; }); if (vrm.lookAt) vrm.lookAt.target = null; return vrm; }
const ARM = [new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -Math.PI / 2), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2)], INV = ARM.map(q => q.clone().invert()), Q = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler(), ID = new T.Quaternion(), V = new T.Vector3(), W = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
const FEEL = { [FACE.happy]: ['happy', 1], [FACE.smile]: ['happy', .55], [FACE.calm]: ['happy', .5], [FACE.wow]: ['surprised', .9], [FACE.angry]: ['angry', .9], [FACE.sharp]: ['angry', .6], [FACE.sneer]: ['angry', .5], [FACE.focus]: ['angry', .35], [FACE.ouch]: ['sad', .8], [FACE.ko]: ['sad', 1], [FACE.sad]: ['sad', 1], [FACE.sleepy]: ['relaxed', 1] }, SHUT = new Set([FACE.blink, FACE.ouch, FACE.ko]), FIST = /^(fists|wind|windkick|punch|kick|hook|upper|drop|guard|windl|big|gun|aim|ride|lock|throw|carry|sword|slash|iai|fish|load)/;
export async function remove(id, av) { const i = list.findIndex(q => q.id === id); if (i < 0) return; list.splice(i, 1); for (const a of [].concat(av || [])) if (a.id === id) a.drop(); if (db && id > 0) try { await act('readwrite', s => s.delete(id)); } catch { /* もう無い */ } }
export class Avatar {
  constructor(scene, low, max) { this.low = low; this.max = max; this.box = new T.Group(); this.box.visible = false; scene.add(this.box); this.vrm = null; this.o = {}; this.used = false; this.busy = 0; this.v = {}; }
  get on() { return !!this.vrm; }
  // 使うモデルを替える。0 か空なら、もとの姿
  async use(id) { const n = ++this.busy; if (this.id === id && this.vrm) return true; await ready; const m = list.find(q => q.id === id); if (!m) { this.drop(); return false; } const vrm = await parse(m.blob, this.low, this.max); if (n !== this.busy) { const { VRMUtils } = await load(); VRMUtils.deepDispose(vrm.scene); return false; } this.put(vrm); this.id = id; return true; }
  async add(file) { await ready; if (file.size > 150e6) throw new Error('150MBまでのファイルを選んでください'); const n = ++this.busy, vrm = await parse(file, this.low, this.max), a = about(vrm.meta); let m = { name: a.name || file.name.replace(/\.[^.]+$/, ''), author: a.author, terms: a.terms, blob: new Blob([await file.arrayBuffer()]) }; const old = list.find(q => q.name === m.name && q.author === m.author && q.blob.size === m.blob.size); if (old) m = old; else { try { if (!db) throw 0; m.id = await act('readwrite', s => s.add({ ...m })); } catch { saved = false; m.id = -Date.now(); } list.push(m); } if (n === this.busy) { this.put(vrm); this.id = m.id; } return m; }
  drop() { this.busy++; const v = this.vrm; this.vrm = null; this.id = 0; this.box.visible = false; if (v) { this.box.remove(v.scene); load().then(l => l.VRMUtils.deepDispose(v.scene)); } }
  put(vrm) {
    if (this.vrm) this.drop(); this.vrm = vrm; const H = vrm.humanoid, b = n => H.getNormalizedBoneNode(n), r = n => H.getRawBoneNode(n); this.old = vrm.meta?.metaVersion === '0'; vrm.scene.updateMatrixWorld(true); this.box.add(vrm.scene);
    const y = n => { const o = r(n); return o ? vrm.scene.worldToLocal(o.getWorldPosition(new T.Vector3())).y : 0; }; this.hip = b('hips').position.clone(); this.headY = Math.max(.2, y('head')); this.B = { hips: b('hips'), spine: b('spine'), chest: b('chest') || b('upperChest'), neck: b('neck'), head: b('head') }; ['left', 'right'].forEach((s, i) => { const q = this.B; q['ua' + i] = b(s + 'UpperArm'); q['la' + i] = b(s + 'LowerArm'); q['ul' + i] = b(s + 'UpperLeg'); q['ll' + i] = b(s + 'LowerLeg'); q['fg' + i] = ['Index', 'Middle', 'Ring', 'Little'].flatMap(f => ['Proximal', 'Intermediate', 'Distal'].map(k => b(s + f + k))).filter(Boolean); }); this.raw = { head: r('head'), h0: r('leftHand'), h1: r('rightHand') }; this.at = null; }
  begin() { this.used = false; }
  end() { this.box.visible = this.used; }
  turn(o, q) { if (!o) return; o.quaternion.copy(q); if (this.old) { o.quaternion.x *= -1; o.quaternion.z *= -1; } }
  // ゲームの骨組み J の姿勢を、モデルの骨へ写す
  pose(a, J, cell) {
    if (!this.vrm || this.used) return false; this.used = true; const v = this.vrm, B = this.B, o = this.o, now = performance.now() / 1000, dt = Math.min(.05, Math.max(0, now - (this.now || now))); this.now = now;
    const f = 1.47 / this.headY * (o.size || 1) * (a.scale || 1), k = this.hip.y / .86, g = this.old ? -1 : 1; this.box.position.copy(J.root.position); this.box.quaternion.copy(J.root.quaternion); this.box.scale.setScalar(f);
    B.hips.position.set(this.hip.x + J.body.position.x * k * g, this.hip.y + (J.body.position.y - .86) * k, this.hip.z + J.body.position.z * k * g); this.turn(B.hips, J.body.quaternion); if (B.chest) { Q.copy(ID).slerp(J.spine.quaternion, .5); this.turn(B.spine, Q); this.turn(B.chest, Q); } else this.turn(B.spine, J.spine.quaternion); if (B.neck) { Q.copy(ID).slerp(J.head.quaternion, .5); this.turn(B.neck, Q); this.turn(B.head, Q); } else this.turn(B.head, J.head.quaternion);
    const grip = FIST.test(a.pose || '') || a.gk ? 1.25 : .32; for (const i of [0, 1]) { const m = i ? -1 : 1; Q2.setFromEuler(E.set(0, 0, m * (.06 + (o.arm || 0)))); Q.copy(J['ua' + i].quaternion).multiply(Q2).multiply(ARM[i]); this.turn(B['ua' + i], Q); Q.copy(INV[i]).multiply(J['la' + i].quaternion).multiply(ARM[i]); this.turn(B['la' + i], Q); this.turn(B['ul' + i], J['ul' + i].quaternion); this.turn(B['ll' + i], J['ll' + i].quaternion); Q.setFromEuler(E.set(0, 0, -m * grip)); for (const n of B['fg' + i]) this.turn(n, Q); }
    const X = v.expressionManager; if (X) { const w = {}, q = FEEL[cell]; if (q) w[q[0]] = q[1]; if (SHUT.has(cell)) w.blink = cell === FACE.blink ? 1 : .8; if (cell === FACE.talk || cell === FACE.sharp2) w.aa = .75; for (const n of ['happy', 'angry', 'sad', 'relaxed', 'surprised', 'blink', 'aa']) { const t = w[n] || 0, c = this.v[n] = (this.v[n] || 0) + (t - (this.v[n] || 0)) * (n === 'blink' ? 1 : Math.min(1, dt * 14)); X.setValue(n, c); } }
    if (this.raw.head) this.raw.head.scale.setScalar(a.fp ? .0001 : 1); const p = this.box.position; if (!this.at || this.at.distanceTo(p) > 2.5 || this.f !== f) { v.scene.updateMatrixWorld(true); v.springBoneManager?.reset(); this.at = p.clone(); this.f = f; } this.at.copy(p); v.update(dt); this.box.updateMatrixWorld(true); return true; }
  // 手に持つ物の位置。武器の形は、ゲームの前腕 (手まで .29) を基準に作ってある
  hold(out, i, J) { const h = this.raw['h' + i], j = J['la' + i]; if (!h) return out.copy(j.matrixWorld); j.matrixWorld.decompose(V, Q, W); h.getWorldPosition(V); W.set(0, .27, 0).applyQuaternion(Q); return out.compose(V.add(W), Q, ONE); }
}
// 主人公のほかの人たち。だれがどのモデルを着るかは save.vc。重いので、近くにいる人の分だけ順に読み、いなくなったら手放す
export class Troupe {
  constructor(g, scene, low) { this.g = g; this.scene = scene; this.low = low; this.cap = low ? 4 : 6; this.m = {}; this.bad = {}; this.busy = null; }
  get set() { return this.g.save.vc ||= {}; }
  get all() { return Object.values(this.m); }
  slot(k) { return this.m[k] ||= Object.assign(new Avatar(this.scene, true, this.low ? 512 : 1024), { seen: performance.now() }); }
  drop(k) { const A = this.m[k]; if (!A) return; A.drop(); this.scene.remove(A.box); delete this.m[k]; }
  // 着る人が要る。true なら、まだ支度の途中
  want(k) { const id = this.set[k]?.id, now = performance.now(); if (!id) { if (this.m[k] && this.busy !== k) this.drop(k); return false; } const A = this.m[k]; if (A) A.seen = now; if (A?.vrm && A.id === id) return false; if (this.bad[k] === id) return false; if (this.busy) return true;
    if (!A && this.all.length >= this.cap) { const old = Object.keys(this.m).filter(q => now - this.m[q].seen > 1500).sort((a, b) => this.m[a].seen - this.m[b].seen)[0]; if (!old) return false; this.drop(old); } this.load(k, id).catch(() => {}); return true; }
  async load(k, id) { this.busy = k; const A = this.slot(k); try { if (!await A.use(id)) throw new Error('モデルがない'); delete this.bad[k]; } catch (e) { console.warn('shiodoki:vrm', k, e); this.bad[k] = id; this.drop(k); throw e; } finally { this.busy = null; A.seen = performance.now(); } }
  get(a) { const k = a.look.ch, s = this.set[k]; if (!s?.id && !this.m[k]) return null; const c = this.g.cam.position; if (s?.id && !this.m[k] && Math.hypot(a.x - c.x, a.z - c.z) > 60) return null; this.want(k); const A = this.m[k]; if (!A?.vrm || A.used || A.id !== s?.id) return null; A.o = s; return A; }
  // 場面の前に、出る人の支度をする
  wait(keys) { let w = false; for (const k of new Set(keys)) if (this.want(k)) w = true; return w; }
  forget(id) { for (const k in this.set) if (this.set[k].id === id) { delete this.set[k]; this.drop(k); } }
  begin() { for (const k in this.m) this.m[k].begin(); }
  end() { const now = performance.now(); for (const k in this.m) { const A = this.m[k]; A.end(); if (k !== this.busy && now - A.seen > 45000) this.drop(k); } }
}
