// 🕶️ 潜入アクション: sneak through a base without being seen.
// Grid map, patrolling guards with vision cones, alert phases, crouch / wall press,
// sleep chop from behind, tranquilizer gun, radar. Sizes are in u = hip height / 0.9.
import * as THREE from 'three';
import { stand, smooth } from './motions.js';
import { sfx, unlockAudio, isMuted, setMuted } from './sfx.js';
import { music } from './music.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clamp01 = (v) => clamp(v, 0, 1);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const wrapAng = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const $ = (id) => document.getElementById(id);

// ---------- maps ----------
// '#' wall, 'c' low crate (cover), '.' floor, 'P' start, 'E' exit
// patrols: [[col,row], ...] waypoints (looped). A single point = a sentry that looks around.
export const MAPS = {
  outer: {
    name: '基地の外周',
    floor: 0x7d7a68,
    wall: 0x8c8f96,
    sky: [0x8fb6d8, 0xd8c8a0],
    grid: [
      '########################',
      '#P.....#.......c.......#',
      '#......#.......c.......#',
      '#..cc..#...........##..#',
      '#......#....###....##..#',
      '#...........#.#........#',
      '#####..#....###...cc...#',
      '#......#...............#',
      '#..c.......cc....#######',
      '#..c.......cc....#.....#',
      '#.......##.......#.....#',
      '#.......##..........E..#',
      '#..####..........#.....#',
      '#..#..........c..#######',
      '#..#..........c........#',
      '#......cc..............#',
      '#......................#',
      '########################',
    ],
    patrols: [
      [[10, 2], [21, 2], [21, 7], [10, 7]],
      [[5, 9], [2, 16], [12, 16], [12, 11]],
      [[15, 14], [22, 14], [22, 16], [14, 16]],
      [[16, 11]],
    ],
  },
};

// ---------- the player's pose ----------
const S = {
  move: 0, run: false, phase: 0, crouch: 0, wall: 0, wallLook: 0, chop: -1, aim: 0, recoil: 0,
  flash: [], flashT: 0, dead: -1, cheer: 0, props: [['rightHand', 'gun']],
};

function sneakPose(P, t) {
  stand(P, t);
  const h = P.h;
  if (S.dead >= 0) {
    const k = smooth(clamp01(S.dead / 0.7));
    P.set('leftUpperLeg', -1.35 * k, 0, 0.12 * k);
    P.set('rightUpperLeg', -1.35 * k, 0, -0.12 * k);
    P.set('leftLowerLeg', 2.4 * k, 0, 0);
    P.set('rightLowerLeg', 2.4 * k, 0, 0);
    P.move(0, -0.5 * h * k, 0);
    P.set('spine', 0.4 * k, 0, 0);
    P.set('head', 0.45 * k, 0, 0.15 * k);
    P.face('sad', 0.8 * k);
    P.face('blink', 0.5 * k);
    return;
  }
  const c = S.crouch;
  const a = S.move;
  // legs
  if (a > 0.05) {
    const ph = S.phase;
    const sw = Math.sin(ph);
    const amp = (S.run ? 0.85 : 0.5) * (1 - 0.35 * c);
    P.set('leftUpperLeg', -amp * sw * a - 1.0 * c, 0, 0.04);
    P.set('rightUpperLeg', amp * sw * a - 1.0 * c, 0, -0.04);
    P.set('leftLowerLeg', a * (0.25 + 0.8 * Math.max(0, Math.cos(ph))) + 1.6 * c, 0, 0);
    P.set('rightLowerLeg', a * (0.25 + 0.8 * Math.max(0, -Math.cos(ph))) + 1.6 * c, 0, 0);
    P.set('leftFoot', -0.5 * c, 0, 0);
    P.set('rightFoot', -0.5 * c, 0, 0);
    P.move(0, -0.04 * h * a - 0.3 * h * c + Math.abs(Math.cos(ph)) * 0.03 * h * a, 0);
    P.add('spine', (S.run ? 0.15 : 0.08) * a + 0.3 * c, 0, 0);
  } else {
    P.set('leftUpperLeg', -1.05 * c, 0, 0.1);
    P.set('rightUpperLeg', -0.95 * c, 0, -0.1);
    P.set('leftLowerLeg', 1.75 * c, 0, 0);
    P.set('rightLowerLeg', 1.6 * c, 0, 0);
    P.set('leftFoot', -0.6 * c, 0, 0);
    P.set('rightFoot', -0.5 * c, 0, 0);
    P.move(0, -0.33 * h * c, 0);
    P.add('spine', 0.3 * c, 0, 0);
  }
  // arms: sneaking hands, or the gun
  if (S.aim > 0) {
    const k = S.aim;
    const rc = S.recoil;
    P.set('rightUpperArm', (-0.05 - rc * 0.15) * k, 1.42 * k, 1.25 * (1 - k) + 0.05 * k);
    P.set('rightLowerArm', 0, 0.2 * (1 - k), 0);
    P.set('rightHand', 0, 0, -rc * 0.3);
    P.set('leftUpperArm', 0, -0.9 * k, -1.25 + 0.7 * k);
    P.set('leftLowerArm', 0, -1.2 * k, 0);
    P.add('spine', 0, 0.2 * k, 0);
    P.add('head', 0, -0.2 * k, 0);
    P.hand('right', 'fist');
  } else {
    // ready hands, close to the body
    P.set('rightUpperArm', -0.2, 0.3, 1.05);
    P.set('rightLowerArm', 0, 1.3, 0);
    P.set('leftUpperArm', -0.2, -0.3, -1.05);
    P.set('leftLowerArm', 0, -1.3, 0);
    P.hand('both', 'relax');
  }
  // back against the wall
  if (S.wall > 0) {
    const k = S.wall;
    P.set('leftUpperArm', 0.45 * k, 0, -1.15);
    P.set('rightUpperArm', 0.45 * k, 0, 1.15);
    P.set('leftLowerArm', 0, -0.1, 0);
    P.set('rightLowerArm', 0, 0.1, 0);
    P.hand('both', 'open');
    P.add('spine', -0.08 * k, 0, 0);
    P.set('head', -0.05 * k, S.wallLook * 0.9 * k, 0);
  }
  // sleep chop
  if (S.chop >= 0) {
    const p = S.chop;
    const up = Math.sin(clamp01(p / 0.45) * Math.PI * 0.5);
    const down = smooth(clamp01((p - 0.45) / 0.2));
    P.set('rightUpperArm', -1.6 * up + 1.3 * down, 0.9, 0.6 * (1 - up));
    P.set('rightLowerArm', 0, 1.4 * up * (1 - down), 0);
    P.set('rightHand', 0, 0, 0);
    P.set('leftUpperArm', 0, -1.3, -0.2);
    P.set('leftLowerArm', 0, -0.6, 0);
    P.hand('right', 'open');
    P.face('angry', 0.8);
  }
  if (S.cheer > 0) {
    const k = Math.sin(clamp01(S.cheer) * Math.PI);
    P.set('leftUpperArm', -0.3 * k, -0.3 * k, -1.05 + 2.2 * k);
    P.set('leftLowerArm', 0, -0.4 * k, 0);
    P.hand('left', 'peace');
    P.face('happy', 0.9 * k);
  }
  if (S.flashT > 0) P.fx.flash = S.flash;
}

export const SNEAK_MOTION = {
  id: '_sneak',
  label: '',
  icon: '',
  blendIn: 0.15,
  get props() {
    return S.aim > 0.3 ? S.props : [];
  },
  fn: sneakPose,
};

// ---------- guards ----------
function guardMesh(u) {
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x4f5b44, metalness: 0.4, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2e2a, metalness: 0.5, roughness: 0.5 });
  const visorM = new THREE.MeshStandardMaterial({ color: 0x40e0ff, emissive: 0x40e0ff, emissiveIntensity: 1.4 });
  const box = (w, h, d, x, y, z, m, parent = g) => {
    const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mm.position.set(x, y, z);
    parent.add(mm);
    return mm;
  };
  const torso = new THREE.Group();
  torso.position.y = 0.95;
  g.add(torso);
  box(0.46, 0.55, 0.3, 0, 0.28, 0, body, torso);
  box(0.3, 0.26, 0.28, 0, 0.7, 0, body, torso);
  const visor = box(0.26, 0.07, 0.02, 0, 0.72, 0.15, visorM, torso);
  box(0.08, 0.1, 0.42, 0.2, 0.25, 0.25, dark, torso); // rifle
  const legs = [];
  for (const x of [-0.12, 0.12]) {
    const piv = new THREE.Group();
    piv.position.set(x, 0.95, 0);
    box(0.14, 0.9, 0.16, 0, -0.45, 0, dark, piv);
    g.add(piv);
    legs.push(piv);
  }
  g.scale.setScalar(u);
  return { obj: g, torso, legs, visor };
}

function coneMesh(range, fov) {
  const geo = new THREE.CircleGeometry(range, 24, -Math.PI / 2 - fov / 2, fov);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffe060, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.03;
  return m;
}

const LINES = {
  start: ['潜入開始…しずかにね', 'よし、行こう', '見つからないように…'],
  spotted: ['見つかった！？', 'やばっ！', 'しまった！'],
  evaded: ['ふぅ…まいたかな', 'セーフ…！'],
  sleep: ['おやすみなさーい', 'ぐっすりどうぞ', 'しーっ…'],
  hurt: ['いたっ！', 'うっ…！'],
  clear: ['ミッションクリア！', '潜入成功！'],
  over: ['うぅ…捕まっちゃった…', 'もう一回…！'],
};
const GUARD_LINES = {
  sus: ['ん？', '今なにか…', '気のせいか…？', '誰かいるのか？'],
  alert: ['いたぞ！', '侵入者だ！', '止まれ！'],
  lost: ['見失った…', 'どこへ行った？'],
  back: ['異常なし、か', '持ち場に戻るか'],
  wake: ['はっ…寝てた！？', 'う～ん…'],
};

// ---------- the game ----------
export class Stealth {
  /** ctx: { scene, camera, controls, fx, vrm(), hipsY(), baseRotY(), setMotion(m), react(kind, dur), grid, onExit(), playerName() } */
  constructor(ctx) {
    this.ctx = ctx;
    this.active = false;
    this.g = null;
    this.input = { mx: 0, my: 0 };
    this.music = music;
    this.bindUI();
  }

  // ----- map helpers -----
  cellAt(x, z) {
    const g = this.g;
    const col = Math.floor(x / g.cs + g.cols / 2);
    const row = Math.floor(z / g.cs + g.rows / 2);
    return [col, row];
  }
  cellCenter(col, row) {
    const g = this.g;
    return new THREE.Vector3((col - g.cols / 2 + 0.5) * g.cs, 0, (row - g.rows / 2 + 0.5) * g.cs);
  }
  tile(col, row) {
    const g = this.g;
    if (row < 0 || row >= g.rows || col < 0 || col >= g.cols) return '#';
    return g.map.grid[row][col];
  }
  solid(col, row, crateToo = true) {
    const t = this.tile(col, row);
    return t === '#' || (crateToo && t === 'c');
  }
  // line of sight on the grid (walls always block, crates block only low targets)
  sees(a, b, low) {
    const g = this.g;
    const d = b.clone().sub(a);
    const len = Math.hypot(d.x, d.z);
    const steps = Math.ceil(len / (g.cs * 0.2));
    for (let i = 1; i < steps; i++) {
      const p = a.clone().addScaledVector(d, i / steps);
      const [c, r] = this.cellAt(p.x, p.z);
      const t = this.tile(c, r);
      if (t === '#') return false;
      if (t === 'c' && low && i / steps > 0.15) return false;
    }
    return true;
  }
  // BFS path on the grid, returns list of cell centers
  path(from, to) {
    const g = this.g;
    const [c0, r0] = this.cellAt(from.x, from.z);
    const [c1, r1] = this.cellAt(to.x, to.z);
    const key = (c, r) => r * g.cols + c;
    const prev = new Map([[key(c0, r0), -1]]);
    const q = [[c0, r0]];
    while (q.length) {
      const [c, r] = q.shift();
      if (c === c1 && r === r1) break;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (this.solid(nc, nr) || prev.has(key(nc, nr))) continue;
        prev.set(key(nc, nr), key(c, r));
        q.push([nc, nr]);
      }
    }
    if (!prev.has(key(c1, r1))) return [];
    const out = [];
    let k = key(c1, r1);
    while (k !== -1 && k !== key(c0, r0)) {
      out.unshift(this.cellCenter(k % g.cols, Math.floor(k / g.cols)));
      k = prev.get(k);
    }
    return out;
  }
  // push a circle out of walls / crates
  collide(pos, r) {
    const g = this.g;
    const [c, rw] = this.cellAt(pos.x, pos.z);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const cc = c + dc;
        const rr = rw + dr;
        if (!this.solid(cc, rr)) continue;
        const ctr = this.cellCenter(cc, rr);
        const h = g.cs / 2;
        const qx = clamp(pos.x, ctr.x - h, ctr.x + h);
        const qz = clamp(pos.z, ctr.z - h, ctr.z + h);
        const dx = pos.x - qx;
        const dz = pos.z - qz;
        const d = Math.hypot(dx, dz);
        if (d < r) {
          if (d > 1e-5) {
            pos.x += (dx / d) * (r - d);
            pos.z += (dz / d) * (r - d);
          } else pos.x += r;
        }
      }
    }
  }

  // ----- lifecycle -----
  start(mapId = 'outer') {
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    unlockAudio();
    if (this.g) this.cleanup();
    const u = c.hipsY() / 0.9;
    const map = MAPS[mapId];
    this.lastMap = mapId;
    const root = new THREE.Group();
    c.scene.add(root);
    this.active = true;
    const g = (this.g = {
      u, map, root, cs: 2 * u, rows: map.grid.length, cols: map.grid[0].length, t: 0,
      pos: new THREE.Vector3(), yaw: 0, hp: 100, maxHp: 100, ammo: 8, crouch: false, wall: null, wallT: 0,
      chopT: -1, aimT: 0, cool: 0, guards: [], bullets: [], marks: [], phase: 'normal', phaseT: 0,
      alerts: 0, slept: 0, damage: 0, over: false, overT: 0, clear: false, sayCd: 0, noiseT: 0,
      lastSeen: null, camPos: null, exit: null, hurtT: 0,
    });
    this.buildMap();
    // save + replace the scene look
    this.savedLook = { bg: c.scene.background, fog: c.scene.fog, grid: c.grid.visible, fov: c.camera.fov };
    c.scene.background = new THREE.Color(map.sky[0]);
    c.scene.fog = new THREE.Fog(map.sky[0], 22 * u, 60 * u);
    c.grid.visible = false;
    c.camera.fov = 58;
    c.camera.updateProjectionMatrix();
    c.controls.enabled = false;
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = false;
    Object.assign(S, { move: 0, crouch: 0, wall: 0, chop: -1, aim: 0, recoil: 0, dead: -1, cheer: 0, flashT: 0 });
    c.setMotion(SNEAK_MOTION);
    document.body.classList.add('in-battle', 'in-stealth');
    for (const id of ['st-hud', 'st-pad', 'st-radar']) $(id).hidden = false;
    $('st-result').hidden = true;
    $('st-mute').textContent = isMuted() ? '🔇' : '🔊';
    const help = $('st-help');
    help.hidden = false;
    clearTimeout(this._helpT);
    this._helpT = setTimeout(() => (help.hidden = true), 8000);
    music.play('sneak');
    this.say(pick(LINES.start));
    this.renderHUD();
  }

  buildMap() {
    const g = this.g;
    const u = g.u;
    const map = g.map;
    const W = g.cols * g.cs;
    const D = g.rows * g.cs;
    // floor with a subtle tile pattern
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#' + map.floor.toString(16).padStart(6, '0');
    cx.fillRect(0, 0, 128, 128);
    cx.strokeStyle = 'rgba(0,0,0,0.18)';
    cx.lineWidth = 3;
    cx.strokeRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      cx.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
      cx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(g.cols, g.rows);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, D * 3), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    tex.repeat.set(g.cols * 3, g.rows * 3);
    floor.rotation.x = -Math.PI / 2;
    g.root.add(floor);
    // walls and crates as instanced boxes
    const walls = [];
    const crates = [];
    map.grid.forEach((line, r) =>
      [...line].forEach((ch, c) => {
        if (ch === '#') walls.push([c, r]);
        else if (ch === 'c') crates.push([c, r]);
        else if (ch === 'P') g.pos.copy(this.cellCenter(c, r));
        else if (ch === 'E') g.exit = this.cellCenter(c, r);
      })
    );
    const m4 = new THREE.Matrix4();
    const wallH = 2.0 * u;
    const wm = new THREE.InstancedMesh(new THREE.BoxGeometry(g.cs, wallH, g.cs), new THREE.MeshStandardMaterial({ color: map.wall, roughness: 0.8 }), walls.length);
    walls.forEach(([c, r], i) => {
      const p = this.cellCenter(c, r);
      wm.setMatrixAt(i, m4.makeTranslation(p.x, wallH / 2, p.z));
    });
    g.root.add(wm);
    // top stripe so walls read well from above
    const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(g.cs * 1.001, 0.06 * u, g.cs * 1.001), new THREE.MeshStandardMaterial({ color: 0x5a5d63 }), walls.length);
    walls.forEach(([c, r], i) => {
      const p = this.cellCenter(c, r);
      tm.setMatrixAt(i, m4.makeTranslation(p.x, wallH, p.z));
    });
    g.root.add(tm);
    if (crates.length) {
      const ch = 0.95 * u;
      const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(g.cs * 0.92, ch, g.cs * 0.92), new THREE.MeshStandardMaterial({ color: 0x8a6a3e, roughness: 0.85 }), crates.length);
      crates.forEach(([c, r], i) => {
        const p = this.cellCenter(c, r);
        cm.setMatrixAt(i, m4.makeTranslation(p.x, ch / 2, p.z));
      });
      g.root.add(cm);
    }
    // exit pad
    if (g.exit) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8 * u, 0.8 * u, 0.06 * u, 32),
        new THREE.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x1a8a44, emissiveIntensity: 1.2, transparent: true, opacity: 0.85 })
      );
      pad.position.copy(g.exit).setY(0.03 * u);
      g.root.add(pad);
      g.exitPad = pad;
    }
    // guards
    map.patrols.forEach((pts, i) => this.addGuard(pts.map(([c, r]) => this.cellCenter(c, r)), i));
    // radar background
    this.drawRadarBase();
  }

  addGuard(points) {
    const g = this.g;
    const u = g.u;
    const m = guardMesh(u);
    const cone = coneMesh(7 * u, 1.45);
    g.root.add(m.obj, cone);
    m.obj.position.copy(points[0]);
    const gd = {
      ...m, cone, points, wp: points.length > 1 ? 1 : 0, yaw: 0, state: 'patrol', stateT: 0, wait: 0, aware: 0,
      target: null, pathPts: [], repath: 0, look: 0, sleepT: 0, shootT: 1, sentry: points.length === 1, baseYaw: 0, phase: rand(0, 6),
      mark: null, sayT: 0,
    };
    if (gd.sentry) gd.yaw = gd.baseYaw = Math.atan2(-1, 0); // facing west
    else {
      const d = points[1].clone().sub(points[0]);
      gd.yaw = Math.atan2(d.x, d.z);
    }
    g.guards.push(gd);
    return gd;
  }

  stop() {
    if (!this.active) return;
    const c = this.ctx;
    this.cleanup();
    this.active = false;
    music.stop();
    const vrm = c.vrm();
    if (vrm) {
      vrm.scene.position.set(0, 0, 0);
      vrm.scene.rotation.y = c.baseRotY();
    }
    if (this.savedLook) {
      c.scene.background = this.savedLook.bg;
      c.scene.fog = this.savedLook.fog;
      c.grid.visible = this.savedLook.grid;
      c.camera.fov = this.savedLook.fov;
      c.camera.updateProjectionMatrix();
    }
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = true;
    c.controls.enabled = true;
    document.body.classList.remove('in-battle', 'in-stealth');
    for (const id of ['st-hud', 'st-pad', 'st-radar', 'st-result', 'st-help', 'st-say', 'st-phase']) $(id).hidden = true;
    $('st-marks').innerHTML = '';
    c.onExit();
  }

  cleanup() {
    const g = this.g;
    if (!g) return;
    this.ctx.scene.remove(g.root);
    g.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    for (const b of g.bullets) this.ctx.scene.remove(b.obj);
    this.ctx.fx.clear();
    $('st-marks').innerHTML = '';
    this.g = null;
  }

  // ----- UI -----
  bindUI() {
    const pad = $('st-stick');
    const knob = $('st-knob');
    let pid = null;
    const upd = (e) => {
      const r = pad.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const max = r.width * 0.36;
      const len = Math.hypot(dx, dy);
      const k = len > max ? max / len : 1;
      knob.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
      const m = Math.min(1, len / max);
      this.input.mx = len > 4 ? (dx / len) * m : 0;
      this.input.my = len > 4 ? (-dy / len) * m : 0;
    };
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      unlockAudio();
      pid = e.pointerId;
      pad.setPointerCapture && pad.setPointerCapture(pid);
      upd(e);
    });
    pad.addEventListener('pointermove', (e) => e.pointerId === pid && upd(e));
    const end = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      knob.style.transform = 'translate(-50%, -50%)';
      this.input.mx = this.input.my = 0;
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    const tap = (id, fn) =>
      $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        fn();
      });
    tap('st-crouch', () => this.toggleCrouch());
    tap('st-act', () => this.action());
    tap('st-shoot', () => this.shoot());
    $('st-quit').addEventListener('click', () => this.stop());
    $('st-again').addEventListener('click', () => this.start(this.lastMap || 'outer'));
    $('st-end').addEventListener('click', () => this.stop());
    $('st-mute').addEventListener('click', () => {
      setMuted(!isMuted());
      $('st-mute').textContent = isMuted() ? '🔇' : '🔊';
    });
  }

  say(text, sec = 2) {
    const el = $('st-say');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => (el.hidden = true), sec * 1000);
    if (this.g) this.g.sayCd = 2.5;
  }

  renderHUD() {
    const g = this.g;
    if (!g) return;
    $('st-hp').style.width = `${Math.max(0, (g.hp / g.maxHp) * 100)}%`;
    $('st-ammo').textContent = `💉 ${g.ammo}`;
    $('st-crouch').classList.toggle('on', g.crouch);
    $('st-crouch').querySelector('span').textContent = g.crouch ? 'たつ' : 'しゃがむ';
  }

  toggleCrouch() {
    const g = this.g;
    if (!g || g.over || g.clear) return;
    g.crouch = !g.crouch;
    this.renderHUD();
  }

  // the context button: sleep chop from behind / knock on a wall
  contextAction() {
    const g = this.g;
    const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
    for (const gd of g.guards) {
      if (gd.state === 'sleep') continue;
      const to = gd.obj.position.clone().sub(g.pos);
      const d = Math.hypot(to.x, to.z);
      if (d > 1.35 * g.u) continue;
      // must be roughly behind the guard and facing it
      const gf = new THREE.Vector3(Math.sin(gd.yaw), 0, Math.cos(gd.yaw));
      const behind = gf.dot(to.clone().normalize()) > 0.2; // guard looks away from us
      const facing = fwd.dot(to.clone().normalize()) > 0.3;
      if ((behind || gd.state === 'sus') && facing && gd.state !== 'alert') return { kind: 'chop', gd };
    }
    // near a wall → knock
    const [c, r] = this.cellAt(g.pos.x, g.pos.z);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (this.tile(c + dc, r + dr) !== '#') continue;
      const ctr = this.cellCenter(c + dc, r + dr);
      const d = Math.max(Math.abs(ctr.x - g.pos.x), Math.abs(ctr.z - g.pos.z)) - g.cs / 2;
      if (d < 0.45 * g.u) return { kind: 'knock' };
    }
    return null;
  }

  action() {
    const g = this.g;
    if (!g || g.over || g.clear || g.chopT >= 0) return;
    const a = this.contextAction();
    if (!a) return;
    if (a.kind === 'chop') {
      g.chopT = 0;
      g.chopTarget = a.gd;
      const to = a.gd.obj.position.clone().sub(g.pos);
      g.yaw = Math.atan2(to.x, to.z);
      sfx.whoosh(1);
    } else {
      sfx.knock();
      this.noise(g.pos.clone(), 7 * g.u, true);
      this.popMark(g.pos.clone().setY(2 * g.u), 'コンコン', 'knock');
    }
  }

  noise(pos, radius, knock = false) {
    for (const gd of this.g.guards) {
      if (gd.state === 'sleep' || gd.state === 'alert') continue;
      if (gd.obj.position.distanceTo(pos) < radius) this.suspect(gd, pos, knock ? 'knock' : 'noise');
    }
  }

  suspect(gd, pos, why) {
    if (gd.state === 'alert') return;
    const g = this.g;
    if (gd.state !== 'sus') {
      this.guardSay(gd, why === 'knock' ? '今の音は…？' : pick(GUARD_LINES.sus));
      sfx.huh();
    }
    gd.state = 'sus';
    gd.stateT = 6;
    gd.target = pos.clone();
    gd.pathPts = this.path(gd.obj.position, pos);
    g.lastSus = g.t;
  }

  shoot() {
    const g = this.g;
    if (!g || g.over || g.clear || g.cool > 0) return;
    if (g.ammo <= 0) {
      sfx.empty();
      this.say('麻酔弾がない！', 1.2);
      return;
    }
    // aim at the best visible guard in front, else straight ahead
    const fwd = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
    let best = null;
    let bestS = Infinity;
    const eye = g.pos.clone().setY(1.2 * g.u);
    for (const gd of g.guards) {
      if (gd.state === 'sleep') continue;
      const to = gd.obj.position.clone().sub(g.pos);
      const d = Math.hypot(to.x, to.z);
      if (d > 10 * g.u) continue;
      const ang = Math.acos(clamp(fwd.dot(to.clone().setY(0).normalize()), -1, 1));
      if (ang > 1.0 || !this.sees(eye, gd.obj.position.clone().setY(1.2 * g.u), false)) continue;
      const sc = ang * 4 + d / g.u;
      if (sc < bestS) {
        bestS = sc;
        best = gd;
      }
    }
    g.ammo--;
    g.cool = 0.45;
    g.aimT = 0.8;
    S.recoil = 1;
    S.flash = ['rightHand'];
    S.flashT = 0.06;
    sfx.dart();
    const from = eye.clone().addScaledVector(fwd, 0.4 * g.u);
    let to;
    if (best) {
      g.yaw = Math.atan2(best.obj.position.x - g.pos.x, best.obj.position.z - g.pos.z);
      to = best.obj.position.clone().setY(1.3 * g.u);
      setTimeout(() => this.g === g && this.sleepGuard(best, true), 250);
    } else to = from.clone().addScaledVector(fwd, 8 * g.u);
    this.tracer(from, to);
    this.renderHUD();
  }

  sleepGuard(gd, dart) {
    const g = this.g;
    if (gd.state === 'sleep') return;
    const wasAlert = gd.state === 'alert';
    gd.state = 'sleep';
    gd.sleepT = rand(35, 45);
    gd.stateT = 0;
    g.slept++;
    sfx.zzz();
    if (g.sayCd <= 0) this.say(pick(LINES.sleep), 1.4);
    if (dart && !wasAlert) {
      // a sleeping body may be noticed later; for now nothing else happens
    }
  }

  tracer(from, to) {
    const g = this.g;
    const len = from.distanceTo(to);
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01 * g.u, 0.01 * g.u, 1, 5, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xaaffcc, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    m.scale.y = len;
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    g.root.add(m);
    setTimeout(() => {
      g.root.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }, 90);
  }

  guardSay(gd, text) {
    gd.sayText = text;
    gd.sayT = 1.8;
  }

  popMark(pos, text, cls) {
    const g = this.g;
    g.marks.push({ pos, text, cls, t: 1.2 });
  }

  // ----- update -----
  update(dt) {
    const g = this.g;
    if (!this.active || !g) return;
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    g.t += dt;
    g.sayCd -= dt;
    g.cool -= dt;
    this.updatePlayer(dt, vrm);
    this.updateGuards(dt);
    this.updateBullets(dt);
    this.updatePhase(dt);
    this.updateCamera(dt);
    this.updateMarks();
    this.drawRadar();
    c.fx.update(dt);
    S.flashT -= dt;
    S.recoil = Math.max(0, S.recoil - dt * 6);
    if (S.cheer > 0) S.cheer = Math.max(0, S.cheer - dt / 1.6);
    if (g.hurtT > 0) {
      g.hurtT -= dt;
      $('st-hurt').style.opacity = String(clamp01(g.hurtT / 0.4) * 0.8);
    }
    if (g.exitPad) g.exitPad.material.emissiveIntensity = 1 + Math.sin(g.t * 4) * 0.5;
    if (g.over) {
      g.overT += dt;
      S.dead = g.overT;
      if (g.overT > 2.2 && $('st-result').hidden) this.showResult(false);
    }
  }

  updatePlayer(dt, vrm) {
    const g = this.g;
    const u = g.u;
    let mv = new THREE.Vector3(this.input.mx, 0, -this.input.my); // screen up = -Z
    const amt = Math.min(1, mv.length());
    if (g.over || g.clear || g.chopT >= 0) mv.set(0, 0, 0);
    const run = amt > 0.85 && !g.crouch;
    const speed = (g.crouch ? 1.4 : run ? 3.6 : 2.2) * u * (g.over || g.clear ? 0 : amt);
    // wall press: pushing into a wall for a moment sticks your back to it
    const [pc, pr] = this.cellAt(g.pos.x, g.pos.z);
    if (amt > 0.3 && !g.over && !g.clear) {
      const dir = mv.clone().normalize();
      const ac = Math.abs(dir.x) > Math.abs(dir.z) ? [Math.sign(dir.x), 0] : [0, Math.sign(dir.z)];
      const ctr = this.cellCenter(pc + ac[0], pr + ac[1]);
      const near = this.tile(pc + ac[0], pr + ac[1]) === '#' && Math.max(Math.abs(ctr.x - g.pos.x), Math.abs(ctr.z - g.pos.z)) - g.cs / 2 < 0.4 * u;
      if (near && Math.abs(dir.x * ac[0] + dir.z * ac[1]) > 0.85) {
        g.wallT += dt;
        if (g.wallT > 0.35 && !g.wall) g.wall = { n: new THREE.Vector3(-ac[0], 0, -ac[1]) };
      } else g.wallT = 0;
      // slide along the wall, leave it by pulling away
      if (g.wall && mv.clone().normalize().dot(g.wall.n) > 0.6) g.wall = null;
    } else g.wallT = 0;
    if (g.wall) {
      const n = g.wall.n;
      const along = mv.clone().sub(n.clone().multiplyScalar(mv.dot(n)));
      mv = along;
      g.wallLook = along.length() > 0.1 ? Math.sign(new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 1, 0)).dot(along)) : g.wallLook || 0;
    }
    if (mv.lengthSq() > 1e-4) {
      const m = mv.clone().normalize();
      g.pos.addScaledVector(m, speed * dt);
      if (!g.wall) g.yaw += wrapAng(Math.atan2(m.x, m.z) - g.yaw) * (1 - Math.exp(-dt * 14));
    }
    if (g.wall) g.yaw = Math.atan2(g.wall.n.x, g.wall.n.z);
    this.collide(g.pos, 0.3 * u);
    // running is noisy
    g.noiseT -= dt;
    if (run && amt > 0.1 && g.noiseT <= 0) {
      g.noiseT = 0.6;
      this.noise(g.pos.clone(), 3.2 * u);
    }
    // chop
    if (g.chopT >= 0) {
      g.chopT += dt / 0.7;
      S.chop = g.chopT;
      if (g.chopT >= 0.6 && g.chopTarget) {
        const gd = g.chopTarget;
        g.chopTarget = null;
        if (gd.state !== 'alert' && gd.obj.position.distanceTo(g.pos) < 1.8 * u) {
          sfx.hit(1);
          this.ctx.fx.spark(gd.obj.position.clone().setY(1.6 * u), 1, 'hit');
          this.sleepGuard(gd, false);
        }
      }
      if (g.chopT >= 1) {
        g.chopT = -1;
        S.chop = -1;
      }
    }
    g.aimT -= dt;
    S.aim = clamp01(S.aim + (g.aimT > 0 ? dt * 8 : -dt * 4));
    S.move = g.wall ? Math.min(0.6, mv.length()) : speed > 0 ? amt : 0;
    S.run = run;
    S.phase += dt * (run ? 11 : 8) * S.move;
    S.crouch += ((g.crouch ? 1 : 0) - S.crouch) * (1 - Math.exp(-dt * 10));
    S.wall += ((g.wall ? 1 : 0) - S.wall) * (1 - Math.exp(-dt * 10));
    S.wallLook = g.wallLook || 0;
    vrm.scene.position.copy(g.pos);
    vrm.scene.rotation.y = this.ctx.baseRotY() + g.yaw;
    // the context button label
    const a = !g.over && !g.clear ? this.contextAction() : null;
    const btn = $('st-act');
    btn.classList.toggle('off', !a);
    btn.firstChild.textContent = a ? (a.kind === 'chop' ? '😴' : '✊') : '…';
    btn.querySelector('span').textContent = a ? (a.kind === 'chop' ? '眠らせる' : '壁を叩く') : 'アクション';
    // reached the exit?
    if (g.exit && !g.clear && !g.over && Math.hypot(g.pos.x - g.exit.x, g.pos.z - g.exit.z) < 0.8 * u) this.missionClear();
  }

  // how visible is the player to this guard right now (0 = not at all)
  visibility(gd) {
    const g = this.g;
    const u = g.u;
    const to = g.pos.clone().sub(gd.obj.position);
    const d = Math.hypot(to.x, to.z);
    const range = (gd.state === 'alert' ? 10 : gd.state === 'sus' ? 8 : 7) * u * (g.crouch ? 0.65 : 1);
    if (d > range) return 0;
    const ang = Math.abs(wrapAng(Math.atan2(to.x, to.z) - gd.yaw));
    const fov = gd.state === 'alert' ? 1.2 : 0.73;
    if (ang > fov) return 0;
    const eye = gd.obj.position.clone().setY(1.65 * u);
    const target = g.pos.clone().setY((g.crouch ? 0.6 : 1.3) * u);
    if (!this.sees(eye, target, g.crouch)) return 0;
    let v = 1 - d / range;
    v = 0.35 + v * 0.9;
    if (g.crouch) v *= 0.6;
    if (S.move > 0.1 && !g.crouch) v *= 1.3;
    return v;
  }

  updateGuards(dt) {
    const g = this.g;
    const u = g.u;
    for (const gd of g.guards) {
      gd.sayT -= dt;
      gd.stateT -= dt;
      const p = gd.obj.position;
      let moveTo = null;
      let speed = 1.3 * u;
      if (gd.state === 'sleep') {
        gd.sleepT -= dt;
        gd.obj.rotation.x = THREE.MathUtils.lerp(gd.obj.rotation.x, -Math.PI / 2, 1 - Math.exp(-dt * 6));
        gd.obj.position.y = 0.15 * u;
        gd.cone.visible = false;
        if (Math.random() < dt * 0.8) this.popMark(p.clone().setY(0.8 * u), 'Zzz', 'zzz');
        if (gd.sleepT <= 0) {
          gd.state = 'sus';
          gd.stateT = 5;
          gd.target = p.clone();
          gd.pathPts = [];
          gd.obj.rotation.x = 0;
          gd.obj.position.y = 0;
          gd.cone.visible = true;
          this.guardSay(gd, pick(GUARD_LINES.wake));
        }
        continue;
      }
      // seeing the player
      const vis = g.over || g.clear ? 0 : this.visibility(gd);
      if (vis > 0) {
        gd.aware = Math.min(1.2, gd.aware + vis * dt * (gd.state === 'sus' ? 2.2 : 1.5));
        if (gd.aware > 0.3 && gd.state === 'patrol') this.suspect(gd, g.pos, 'sight');
        if (gd.state === 'sus') {
          gd.target = g.pos.clone();
          gd.stateT = 6;
        }
        if (gd.aware >= 1 && gd.state !== 'alert') this.spotted(gd);
        if (gd.state === 'alert') {
          g.lastSeen = g.pos.clone();
          g.phase = 'alert';
          g.phaseT = 20;
        }
      } else gd.aware = Math.max(0, gd.aware - dt * 0.25);

      if (gd.state === 'patrol') {
        if (gd.sentry) {
          gd.look += dt;
          gd.yaw = gd.baseYaw + Math.sin(gd.look * 0.6) * 0.9;
          if (p.distanceTo(gd.points[0]) > 0.3 * u) moveTo = gd.points[0];
        } else if (gd.wait > 0) {
          gd.wait -= dt;
          gd.yaw += Math.sin(g.t * 1.5 + gd.phase) * dt * 0.8;
        } else {
          // walk the grid path to the next waypoint
          if (!gd.pathPts.length) gd.pathPts = this.path(p, gd.points[gd.wp]);
          if (gd.pathPts.length) {
            moveTo = gd.pathPts[0];
            if (p.distanceTo(moveTo) < 0.15 * u) gd.pathPts.shift();
          }
          if (!gd.pathPts.length && p.distanceTo(gd.points[gd.wp]) < 0.5 * u) {
            gd.wp = (gd.wp + 1) % gd.points.length;
            gd.wait = rand(1, 2.5);
            moveTo = null;
          }
        }
      } else if (gd.state === 'sus') {
        speed = 1.6 * u;
        if (gd.pathPts.length) {
          moveTo = gd.pathPts[0];
          if (p.distanceTo(moveTo) < 0.2 * u) gd.pathPts.shift();
        } else if (gd.target && p.distanceTo(gd.target) > 0.6 * u && this.sees(p.clone().setY(1 * u), gd.target.clone().setY(1 * u), false)) {
          moveTo = gd.target;
        } else {
          gd.yaw += dt * 1.6; // look around
        }
        if (gd.stateT <= 0) this.backToPatrol(gd);
      } else if (gd.state === 'alert') {
        speed = 3.0 * u;
        const seeNow = vis > 0;
        const tgt = seeNow ? g.pos : g.lastSeen || g.pos;
        const d = p.distanceTo(tgt);
        gd.repath -= dt;
        if (gd.repath <= 0) {
          gd.repath = 0.5;
          gd.pathPts = this.path(p, tgt);
        }
        if (seeNow && d < 6 * u) {
          // stop and shoot
          gd.yaw = Math.atan2(g.pos.x - p.x, g.pos.z - p.z);
          gd.shootT -= dt;
          if (gd.shootT <= 0) {
            gd.shootT = rand(0.7, 1.2);
            this.guardShoot(gd);
          }
          if (d > 3 * u && gd.pathPts.length) moveTo = gd.pathPts[0];
        } else if (gd.pathPts.length) {
          moveTo = gd.pathPts[0];
          if (p.distanceTo(moveTo) < 0.2 * u) gd.pathPts.shift();
        } else gd.yaw += dt * 2;
        if (g.phase !== 'alert') {
          // the alert ended for everyone: search the area a little more
          gd.state = 'sus';
          gd.stateT = 6;
          gd.target = g.lastSeen ? g.lastSeen.clone() : p.clone();
          gd.pathPts = this.path(p, gd.target);
        }
      }
      if (moveTo) {
        const dir = moveTo.clone().sub(p).setY(0);
        const len = dir.length();
        if (len > 1e-3) {
          dir.divideScalar(len);
          p.addScaledVector(dir, Math.min(len, speed * dt));
          gd.yaw += wrapAng(Math.atan2(dir.x, dir.z) - gd.yaw) * (1 - Math.exp(-dt * 8));
        }
        gd.walk = (gd.walk || 0) + dt * speed * 4.5;
        const sw = Math.sin(gd.walk) * 0.55;
        gd.legs[0].rotation.x = sw;
        gd.legs[1].rotation.x = -sw;
      } else {
        gd.legs[0].rotation.x *= 0.85;
        gd.legs[1].rotation.x *= 0.85;
      }
      this.collide(p, 0.3 * u);
      gd.obj.rotation.y = gd.yaw;
      gd.cone.position.set(p.x, 0.03, p.z);
      gd.cone.rotation.z = gd.yaw;
      const col = gd.state === 'alert' ? 0xff3030 : gd.state === 'sus' ? 0xffa030 : 0xffe060;
      gd.cone.material.color.setHex(col);
      gd.cone.material.opacity = gd.state === 'alert' ? 0.3 : 0.22;
      gd.visor.material.color.setHex(gd.state === 'alert' ? 0xff3030 : 0x40e0ff);
      gd.visor.material.emissive.setHex(gd.state === 'alert' ? 0xff3030 : 0x40e0ff);
    }
  }

  spotted(gd) {
    const g = this.g;
    gd.state = 'alert';
    gd.shootT = 0.8;
    gd.pathPts = [];
    this.guardSay(gd, pick(GUARD_LINES.alert));
    if (g.phase !== 'alert') {
      g.alerts++;
      sfx.spotted();
      music.play('boss');
      this.say(pick(LINES.spotted), 1.4);
      $('st-flash').classList.remove('on');
      void $('st-flash').offsetWidth;
      $('st-flash').classList.add('on');
    }
    g.phase = 'alert';
    g.phaseT = 20;
    g.lastSeen = g.pos.clone();
    // call the others nearby
    for (const o of g.guards) {
      if (o === gd || o.state === 'sleep' || o.state === 'alert') continue;
      if (o.obj.position.distanceTo(gd.obj.position) < 14 * g.u) {
        o.state = 'alert';
        o.shootT = 1.2;
        o.pathPts = [];
        o.repath = 0;
      }
    }
  }

  backToPatrol(gd) {
    gd.state = 'patrol';
    gd.aware = 0;
    gd.pathPts = [];
    // walk back to the nearest waypoint
    let bi = 0;
    let bd = Infinity;
    gd.points.forEach((pt, i) => {
      const d = pt.distanceTo(gd.obj.position);
      if (d < bd) {
        bd = d;
        bi = i;
      }
    });
    gd.wp = bi;
    if (Math.random() < 0.6) this.guardSay(gd, pick(GUARD_LINES.back));
  }

  updatePhase(dt) {
    const g = this.g;
    const el = $('st-phase');
    if (g.phase === 'alert') {
      const anySee = g.guards.some((gd) => gd.state === 'alert' && this.visibility(gd) > 0);
      if (!anySee) g.phaseT -= dt;
      if (g.phaseT <= 0) {
        g.phase = 'evasion';
        g.phaseT = 15;
        music.play('battle');
        for (const gd of g.guards) if (gd.state === 'alert') this.guardSay(gd, pick(GUARD_LINES.lost));
      }
    } else if (g.phase === 'evasion') {
      g.phaseT -= dt;
      if (g.phaseT <= 0) {
        g.phase = 'normal';
        music.play('sneak');
        if (g.sayCd <= 0) this.say(pick(LINES.evaded), 1.6);
        for (const gd of g.guards) if (gd.state === 'sus') this.backToPatrol(gd);
      }
    }
    if (g.phase === 'normal') el.hidden = true;
    else {
      el.hidden = false;
      el.className = g.phase;
      el.textContent = `${g.phase === 'alert' ? '⚠ ALERT' : '👀 EVASION'}  ${g.phaseT.toFixed(1)}`;
    }
  }

  guardShoot(gd) {
    const g = this.g;
    const u = g.u;
    const from = gd.obj.position.clone().setY(1.25 * u).add(new THREE.Vector3(Math.sin(gd.yaw), 0, Math.cos(gd.yaw)).multiplyScalar(0.45 * u));
    const target = g.pos.clone().setY((g.crouch ? 0.6 : 1.1) * u).add(new THREE.Vector3(rand(-0.4, 0.4), 0, rand(-0.4, 0.4)).multiplyScalar(u));
    const vel = target.sub(from).normalize().multiplyScalar(9 * u);
    const s = this.ctx.fx.sprite(this.ctx.fx.glowGold, 0xffa040, 0.22 * u, from);
    g.bullets.push({ obj: s, vel, t: 0 });
    sfx.enemyShot();
  }

  updateBullets(dt) {
    const g = this.g;
    const u = g.u;
    g.bullets = g.bullets.filter((b) => {
      b.t += dt;
      b.obj.position.addScaledVector(b.vel, dt);
      const p = b.obj.position;
      const [c, r] = this.cellAt(p.x, p.z);
      let gone = b.t > 3 || this.tile(c, r) === '#' || (this.tile(c, r) === 'c' && p.y < 0.95 * u);
      const top = (g.crouch ? 0.9 : 1.6) * u;
      if (!gone && !g.over && Math.hypot(p.x - g.pos.x, p.z - g.pos.z) < 0.3 * u && p.y < top) {
        gone = true;
        this.hurt(12);
      }
      if (gone) {
        this.ctx.scene.remove(b.obj);
        b.obj.material.dispose();
      }
      return !gone;
    });
  }

  hurt(dmg) {
    const g = this.g;
    if (g.over || g.clear) return;
    g.hp -= dmg;
    g.damage += dmg;
    g.hurtT = 0.45;
    sfx.hit(1);
    this.ctx.react('hit', 0.4);
    if (g.hp <= 0) {
      g.hp = 0;
      g.over = true;
      g.overT = 0;
      sfx.ko();
      music.jingle('over', null);
      this.say(pick(LINES.over), 2.5);
      $('st-pad').hidden = true;
    } else if (g.sayCd <= 0 && Math.random() < 0.4) this.say(pick(LINES.hurt), 1);
    this.renderHUD();
  }

  missionClear() {
    const g = this.g;
    g.clear = true;
    S.cheer = 1;
    sfx.win();
    music.jingle('clear', null);
    this.say(pick(LINES.clear), 2);
    $('st-pad').hidden = true;
    setTimeout(() => this.g === g && this.showResult(true), 2000);
  }

  rank() {
    const g = this.g;
    let pts = 100 - g.alerts * 25 - g.damage * 0.3 - Math.max(0, g.t - 120) * 0.2;
    if (g.alerts === 0) pts += 10;
    if (pts >= 95) return ['S', '伝説の忍び'];
    if (pts >= 75) return ['A', 'プロの潜入員'];
    if (pts >= 50) return ['B', '新人エージェント'];
    return ['C', 'お散歩中の観光客'];
  }

  showResult(ok) {
    const g = this.g;
    $('st-r-title').textContent = ok ? 'MISSION CLEAR' : 'MISSION FAILED';
    const [r, title] = ok ? this.rank() : ['-', '捕まってしまった…'];
    $('st-r-rank').textContent = r;
    $('st-r-name').textContent = title;
    const m = Math.floor(g.t / 60);
    const s = Math.floor(g.t % 60);
    $('st-r-stats').innerHTML = `タイム ${m}:${String(s).padStart(2, '0')}<br>発見された回数 ${g.alerts}　眠らせた数 ${g.slept}<br>受けたダメージ ${Math.round(g.damage)}`;
    $('st-result').hidden = false;
  }

  updateCamera(dt) {
    const g = this.g;
    const u = g.u;
    const cam = this.ctx.camera;
    // high three-quarter view from the south, slightly ahead of where you face
    const look = g.pos.clone().add(new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw)).multiplyScalar(0.8 * u));
    const portrait = window.innerHeight > window.innerWidth;
    const want = look.clone().add(portrait ? new THREE.Vector3(0, 15 * u, 8.5 * u) : new THREE.Vector3(0, 11 * u, 7 * u));
    if (g.clear || g.over) {
      // swing round to the face
      const f = new THREE.Vector3(Math.sin(g.yaw), 0, Math.cos(g.yaw));
      want.copy(g.pos).addScaledVector(f, 2.4 * u).setY((g.over ? 0.9 : 1.5) * u);
      look.copy(g.pos).setY((g.over ? 0.6 : 1.3) * u);
    }
    if (!g.camPos) g.camPos = want.clone();
    g.camPos.lerp(want, 1 - Math.exp(-dt * (g.clear || g.over ? 3 : 8)));
    if (!g.camLook) g.camLook = look.clone();
    g.camLook.lerp(look, 1 - Math.exp(-dt * 8));
    cam.position.copy(g.camPos);
    cam.lookAt(g.camLook);
  }

  // "?" "!" marks and speech above guards
  updateMarks() {
    const g = this.g;
    const cam = this.ctx.camera;
    const box = $('st-marks');
    const W = window.innerWidth;
    const H = window.innerHeight;
    const items = [];
    for (const gd of g.guards) {
      const top = gd.obj.position.clone().setY(2.1 * g.u);
      if (gd.state === 'alert') items.push([top, '！', 'alert']);
      else if (gd.state === 'sus') items.push([top, '？', 'sus']);
      if (gd.sayT > 0 && gd.sayText) items.push([top.clone().setY(2.6 * g.u), gd.sayText, 'talk']);
    }
    g.marks = g.marks.filter((m) => (m.t -= 1 / 60) > 0);
    for (const m of g.marks) items.push([m.pos, m.text, m.cls]);
    let i = 0;
    for (const [pos, text, cls] of items) {
      const v = pos.clone().project(cam);
      if (v.z > 1) continue;
      let el = box.children[i];
      if (!el) {
        el = document.createElement('div');
        box.append(el);
      }
      el.className = `st-mark ${cls}`;
      el.textContent = text;
      el.style.left = `${((v.x + 1) / 2) * W}px`;
      el.style.top = `${((1 - v.y) / 2) * H}px`;
      i++;
    }
    while (box.children.length > i) box.lastChild.remove();
  }

  // ----- radar -----
  drawRadarBase() {
    const g = this.g;
    const cv = document.createElement('canvas');
    const k = 6;
    cv.width = g.cols * k;
    cv.height = g.rows * k;
    const cx = cv.getContext('2d');
    cx.fillStyle = 'rgba(10,40,30,0.85)';
    cx.fillRect(0, 0, cv.width, cv.height);
    g.map.grid.forEach((line, r) =>
      [...line].forEach((ch, c) => {
        if (ch === '#') cx.fillStyle = 'rgba(120,255,180,0.55)';
        else if (ch === 'c') cx.fillStyle = 'rgba(120,255,180,0.25)';
        else if (ch === 'E') cx.fillStyle = 'rgba(255,255,120,0.8)';
        else return;
        cx.fillRect(c * k, r * k, k, k);
      })
    );
    g.radarBase = cv;
    g.radarK = k;
    const rc = $('st-radar');
    rc.width = cv.width;
    rc.height = cv.height;
  }

  drawRadar() {
    const g = this.g;
    const rc = $('st-radar');
    const cx = rc.getContext('2d');
    const k = g.radarK;
    if (g.phase === 'alert') {
      // jammed during an alert
      cx.fillStyle = '#111';
      cx.fillRect(0, 0, rc.width, rc.height);
      for (let i = 0; i < 300; i++) {
        cx.fillStyle = `rgba(255,255,255,${Math.random() * 0.5})`;
        cx.fillRect(Math.random() * rc.width, Math.random() * rc.height, 2, 2);
      }
      cx.fillStyle = '#ff5050';
      cx.font = 'bold 14px sans-serif';
      cx.fillText('JAMMING', rc.width / 2 - 34, rc.height / 2 + 5);
      return;
    }
    cx.drawImage(g.radarBase, 0, 0);
    const toR = (p) => [(p.x / g.cs + g.cols / 2) * k, (p.z / g.cs + g.rows / 2) * k];
    for (const gd of g.guards) {
      const [x, y] = toR(gd.obj.position);
      if (gd.state !== 'sleep') {
        cx.fillStyle = gd.state === 'sus' ? 'rgba(255,170,50,0.35)' : 'rgba(255,240,120,0.3)';
        cx.beginPath();
        cx.moveTo(x, y);
        const r = (7 / 2) * k;
        // canvas angle: x right, y down (z). yaw is measured from +z towards +x
        const a0 = Math.PI / 2 - gd.yaw - 0.73;
        cx.arc(x, y, r, a0, a0 + 1.46);
        cx.closePath();
        cx.fill();
      }
      cx.fillStyle = gd.state === 'sleep' ? '#7a9' : gd.state === 'sus' ? '#ffb030' : '#ff4040';
      cx.fillRect(x - 2.5, y - 2.5, 5, 5);
    }
    const [px, py] = toR(g.pos);
    cx.fillStyle = '#fff';
    cx.beginPath();
    cx.arc(px, py, 3.5, 0, TAU);
    cx.fill();
  }
}
