// The second character for 2体モード. A lighter copy of the main character pipeline:
// motion crossfade, additive reaction, VRM 0.x flip, hips offset, face + blink, props.
import * as THREE from 'three';
import { VRMUtils } from '@pixiv/three-vrm';
import { PoseBuilder, applyHandShape, mirrorLR, REACTIONS } from './motions.js';
import { makeProp } from './props.js';
import { limitEyeClosing, applyFaceAdjust } from './eyes.js';

const _e = new THREE.Euler();
const toQuat = (e, out) => (e.isQuaternion ? out.set(e.x, e.y, e.z, e.w) : out.setFromEuler(_e.set(e[0], e[1], e[2], 'XYZ')));
const smoothstep = (v) => {
  v = Math.min(1, Math.max(0, v));
  return v * v * (3 - 2 * v);
};

export class Partner {
  constructor(scene) {
    this.scene = scene;
    this.vrm = null;
    this.rec = null;
    this.hipsRest = null;
    this.baseRotY = 0;
    this.motion = null;
    this.prevMotion = null;
    this.time = 0;
    this.prevTime = 0;
    this.blend = 1;
    this.reaction = null;
    this.expr = {};
    this.blinkTimer = 2;
    this.blinkPhase = -1;
    this.props = new Map();
  }

  get isVRM0() {
    return !!this.vrm && this.vrm.meta && this.vrm.meta.metaVersion === '0';
  }

  async load(loader, buf, rec, camera) {
    const gltf = await loader.parseAsync(buf, '');
    const v = gltf.userData.vrm;
    if (!v) throw new Error('VRMデータが見つかりません');
    this.dispose();
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.combineSkeletons(gltf.scene);
    VRMUtils.rotateVRM0(v);
    v.scene.traverse((o) => (o.frustumCulled = false));
    if (v.lookAt) v.lookAt.target = camera;
    this.vrm = v;
    this.rec = rec;
    this.baseRotY = v.scene.rotation.y;
    const hips = v.humanoid.getNormalizedBoneNode('hips');
    this.hipsRest = hips ? hips.position.clone() : null;
    this.scene.add(v.scene);
  }

  dispose() {
    if (!this.vrm) return;
    this.props.clear();
    this.scene.remove(this.vrm.scene);
    VRMUtils.deepDispose(this.vrm.scene);
    this.vrm = null;
  }

  place(x, angle, y = 0) {
    if (!this.vrm) return;
    this.vrm.scene.position.set(x, y, 0);
    this.vrm.scene.rotation.y = this.baseRotY + angle;
  }

  setMotion(m, force = false) {
    if (m === this.motion && !force) return;
    this.prevMotion = this.motion;
    this.prevTime = this.time;
    this.motion = m;
    this.time = 0;
    this.blend = this.prevMotion ? 0 : 1;
  }

  react(kind, dur = 1.0) {
    this.reaction = { fn: REACTIONS[kind], t: 0, dur };
  }

  headNode() {
    return this.vrm ? this.vrm.humanoid.getNormalizedBoneNode('head') : null;
  }

  build(m, t, mirror) {
    const P = new PoseBuilder();
    P.h = this.hipsRest ? this.hipsRest.y : 0.9;
    m.fn(P, t);
    if (mirror) mirrorLR(P);
    for (const side of ['left', 'right']) if (P.hands[side]) applyHandShape(P, side, P.hands[side]);
    return P;
  }

  /**
   * @param {object} o  { motion, time, mirror, lookTarget }  — when `motion` is given the
   *                    partner follows it (sync/mirror); otherwise it plays its own motion.
   */
  update(dt, o = {}) {
    const v = this.vrm;
    if (!v) return;
    const h = v.humanoid;
    this.time += dt * (o.speed || 1);
    this.prevTime += dt * (o.speed || 1);
    if (this.blend < 1) this.blend = Math.min(1, this.blend + dt / ((this.motion && this.motion.blendIn) || 0.35));

    const follow = !!o.motion;
    const cur = follow ? this.build(o.motion, o.time, o.mirror) : this.motion ? this.build(this.motion, this.time, false) : new PoseBuilder();
    const prev = !follow && this.prevMotion && this.blend < 1 ? this.build(this.prevMotion, this.prevTime, false) : null;
    const w = smoothstep(this.blend);

    h.resetNormalizedPose();
    const rot = new Map();
    const bones = new Set([...cur.rot.keys(), ...(prev ? prev.rot.keys() : [])]);
    for (const b of bones) {
      const qa = cur.rot.has(b) ? toQuat(cur.rot.get(b), new THREE.Quaternion()) : new THREE.Quaternion();
      if (prev) {
        const qb = prev.rot.has(b) ? toQuat(prev.rot.get(b), new THREE.Quaternion()) : new THREE.Quaternion();
        qa.copy(qb.slerp(qa, w));
      }
      rot.set(b, qa);
    }
    let hipsOff = cur.hips.map((val, i) => (prev ? prev.hips[i] + (val - prev.hips[i]) * w : val));
    const expr = { ...cur.expr };

    if (this.reaction) {
      this.reaction.t += dt;
      const k = Math.sin(Math.min(1, this.reaction.t / this.reaction.dur) * Math.PI);
      const R = new PoseBuilder();
      this.reaction.fn(R, k);
      for (const [b, e] of R.rot) {
        const base = rot.get(b) || new THREE.Quaternion();
        rot.set(b, base.multiply(toQuat(e, new THREE.Quaternion())));
      }
      hipsOff = hipsOff.map((val, i) => val + R.hips[i]);
      for (const [n, val] of Object.entries(R.expr)) expr[n] = Math.max(expr[n] || 0, val);
      if (this.reaction.t >= this.reaction.dur) this.reaction = null;
    }

    const flip = this.isVRM0;
    for (const [b, q] of rot) {
      const node = h.getNormalizedBoneNode(b);
      if (!node) continue;
      node.quaternion.copy(q);
      if (flip) {
        node.quaternion.x *= -1;
        node.quaternion.z *= -1;
      }
    }
    const hips = h.getNormalizedBoneNode('hips');
    if (hips && this.hipsRest) {
      const s = flip ? -1 : 1;
      hips.position.set(this.hipsRest.x + s * hipsOff[0], this.hipsRest.y + hipsOff[1], this.hipsRest.z + s * hipsOff[2]);
    }

    // face
    const em = v.expressionManager;
    if (em) {
      const k = 1 - Math.exp(-dt * 14);
      let blinkW = 0;
      if (!(expr.blink > 0.1)) {
        if (this.blinkPhase < 0) {
          this.blinkTimer -= dt;
          if (this.blinkTimer <= 0) this.blinkPhase = 0;
        } else {
          this.blinkPhase += dt / 0.15;
          blinkW = this.blinkPhase < 0.5 ? this.blinkPhase * 2 : Math.max(0, 2 - this.blinkPhase * 2);
          if (this.blinkPhase >= 1) {
            this.blinkPhase = -1;
            this.blinkTimer = 2 + Math.random() * 4;
          }
        }
      }
      const out = {};
      for (const e of em.expressions) {
        const n = e.expressionName;
        const c = this.expr[n] || 0;
        this.expr[n] = c + ((expr[n] || 0) - c) * k;
        out[n] = Math.min(1, n === 'blink' ? Math.max(this.expr[n], blinkW) : this.expr[n]);
      }
      applyFaceAdjust(out, o.faceAdj || null);
      for (const n in out) em.setValue(n, out[n]);
    }
    if (v.lookAt) v.lookAt.target = o.lookTarget || null;

    this.updateProps(follow ? o.motion : this.motion, cur.fx, follow && o.mirror);
    v.update(dt);
  }

  updateProps(m, fx, mirror = false) {
    const want = new Set();
    const swap = (b) => (!mirror ? b : b.startsWith('left') ? 'right' + b.slice(4) : b.startsWith('right') ? 'left' + b.slice(5) : b);
    if (m && m.props) for (const [bone, type] of m.props) want.add(`${swap(bone)}:${type}`);
    for (const [key, obj] of this.props) {
      if (!want.has(key)) {
        obj.parent && obj.parent.remove(obj);
        this.props.delete(key);
      }
    }
    for (const key of want) {
      if (this.props.has(key)) continue;
      const [bone, type] = key.split(':');
      const node = this.vrm.humanoid.getNormalizedBoneNode(bone);
      if (!node) continue;
      const outer = new THREE.Group();
      if (this.isVRM0) outer.rotation.y = Math.PI;
      outer.add(makeProp(type, bone.startsWith('left') ? 'left' : 'right'));
      node.add(outer);
      this.props.set(key, outer);
    }
    const flashes = ((fx && fx.flash) || []).map(swap);
    for (const [key, obj] of this.props) {
      const f = obj.getObjectByName('flash');
      if (f) f.visible = flashes.includes(key.split(':')[0]);
    }
  }
}
