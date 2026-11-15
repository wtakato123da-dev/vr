// 3D battle effects: hit sparks, energy balls and the super beam (additive sprites/meshes).
import * as THREE from 'three';

function glowTexture(inner, outer) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.35, outer);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function starTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.translate(64, 64);
  const grd = g.createRadialGradient(0, 0, 0, 0, 0, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.3, 'rgba(255,255,255,0.8)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  for (let i = 0; i < 8; i++) {
    g.rotate(Math.PI / 4);
    g.beginPath();
    g.moveTo(0, -6);
    g.lineTo(i % 2 ? 40 : 62, 0);
    g.lineTo(0, 6);
    g.closePath();
    g.fill();
  }
  g.beginPath();
  g.arc(0, 0, 18, 0, Math.PI * 2);
  g.fill();
  return new THREE.CanvasTexture(c);
}

export class BattleFX {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.star = starTexture();
    this.glowBlue = glowTexture('rgba(255,255,255,1)', 'rgba(90,170,255,0.9)');
    this.glowGold = glowTexture('rgba(255,255,230,1)', 'rgba(255,190,60,0.9)');
  }

  sprite(tex, color, size, pos) {
    const m = new THREE.SpriteMaterial({ map: tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false });
    const s = new THREE.Sprite(m);
    s.position.copy(pos);
    s.scale.setScalar(size);
    s.renderOrder = 10;
    this.scene.add(s);
    return s;
  }

  /** tier: 1..3, kind: 'hit' | 'guard' | 'counter' */
  spark(pos, tier = 1, kind = 'hit') {
    const color = kind === 'guard' ? 0x66ccff : kind === 'counter' ? 0xff5050 : tier >= 3 ? 0xffd34d : tier === 2 ? 0xffa060 : 0xffffff;
    const size = (0.25 + tier * 0.12) * (kind === 'guard' ? 0.8 : 1);
    const s = this.sprite(this.star, color, size, pos);
    s.material.rotation = Math.random() * Math.PI;
    this.items.push({ obj: s, t: 0, life: 0.22 + tier * 0.04, grow: size * 1.8, kind: 'spark' });
    // a few flying particles
    for (let i = 0; i < 4 + tier * 2; i++) {
      const p = this.sprite(this.glowGold, color, 0.05 + Math.random() * 0.04, pos);
      const v = new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 2.5, (Math.random() - 0.5) * 3);
      this.items.push({ obj: p, t: 0, life: 0.35, vel: v, kind: 'particle' });
    }
  }

  /** an energy ball that you move yourself (returns a handle with .obj and .remove()) */
  ball(pos, big = false) {
    const g = new THREE.Group();
    g.position.copy(pos);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(big ? 0.16 : 0.11, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    g.add(core);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowBlue, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    halo.scale.setScalar(big ? 0.9 : 0.6);
    g.add(halo);
    this.scene.add(g);
    const item = { obj: g, t: 0, life: Infinity, kind: 'ball', halo };
    this.items.push(item);
    return {
      obj: g,
      remove: () => {
        item.life = 0;
      },
    };
  }

  /** a beam from `from` towards +dir along X for `len` metres */
  beam(from, dir, len, dur) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, len, 20, 1, true), mat);
    core.rotation.z = Math.PI / 2;
    core.position.x = (dir * len) / 2;
    g.add(core);
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, len, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    inner.rotation.z = Math.PI / 2;
    inner.position.x = (dir * len) / 2;
    g.add(inner);
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowBlue, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    head.scale.setScalar(1.1);
    g.add(head);
    g.position.copy(from);
    this.scene.add(g);
    this.items.push({ obj: g, t: 0, life: dur, kind: 'beam', core, inner });
  }

  update(dt) {
    for (const it of this.items) {
      it.t += dt;
      const k = Math.min(1, it.t / it.life);
      if (it.kind === 'spark') {
        it.obj.scale.setScalar(it.grow * (0.5 + k * 0.7));
        it.obj.material.opacity = 1 - k;
      } else if (it.kind === 'particle') {
        it.vel.y -= 6 * dt;
        it.obj.position.addScaledVector(it.vel, dt);
        it.obj.material.opacity = 1 - k;
      } else if (it.kind === 'ball') {
        const s = 1 + Math.sin(it.t * 30) * 0.12;
        it.halo.scale.setScalar(0.6 * s * (it.obj.userData.big ? 1.5 : 1));
        it.obj.rotation.x += dt * 10;
      } else if (it.kind === 'beam') {
        const w = (k < 0.1 ? k / 0.1 : k > 0.85 ? (1 - k) / 0.15 : 1) * (1 + Math.sin(it.t * 40) * 0.08);
        it.core.scale.set(Math.max(0.01, w), 1, Math.max(0.01, w));
        it.inner.scale.set(Math.max(0.01, w), 1, Math.max(0.01, w));
      }
    }
    const keep = [];
    for (const it of this.items) {
      if (it.t >= it.life) {
        this.scene.remove(it.obj);
        it.obj.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
      } else keep.push(it);
    }
    this.items = keep;
  }

  clear() {
    for (const it of this.items) it.life = 0;
    this.update(0);
  }
}
