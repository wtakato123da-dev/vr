// 🚶 おさんぽモード：いまの背景の中を、キャラが歩く・走る・ジャンプする。段差や台には乗れて、ベンチには座れる。
// 左スティック（PC は WASD／矢印）で移動、Shift か「走る」で走る、Space か「ジャンプ」でジャンプ、E か「座る」でベンチに座る。
// カメラは、ふだんどおりドラッグで回せて、ピンチ／ホイールで寄れる（キャラについていく）。
import * as THREE from 'three';
import { stand } from './motions.js';
import { walkMapFor } from './walkmaps.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrapAng = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const $ = (id) => document.getElementById(id);

// ---------- 体の動き（歩く・走る・空中・座る） ----------
const S = { move: 0, run: 0, phase: 0, air: 0, sitFn: null, sitK: 0 };
function strollPose(P, t) {
  if (S.sitFn && S.sitK > 0.5) return S.sitFn(P, t);
  stand(P, t);
  const m = S.move;
  const r = S.run;
  const a = S.air;
  const s = Math.sin(S.phase);
  const c = Math.cos(S.phase);
  // 足：前後にふる（走ると大きく）。ひざは、前へ出す足で曲がる
  const legA = (0.42 + r * 0.45) * m;
  const kneeA = (0.55 + r * 0.75) * m;
  P.set('leftUpperLeg', -s * legA - a * 0.55, 0, 0);
  P.set('rightUpperLeg', s * legA - a * 0.35, 0, 0);
  P.set('leftLowerLeg', Math.max(0, c) * kneeA + 0.08 * m + r * 0.2 * m + a * 0.95, 0, 0);
  P.set('rightLowerLeg', Math.max(0, -c) * kneeA + 0.08 * m + r * 0.2 * m + a * 0.6, 0, 0);
  // 腕：足と逆にふる。走るとひじを曲げる
  const armA = (0.35 + r * 0.45) * m;
  P.set('leftUpperArm', s * armA, 0, -1.25 + a * 0.5);
  P.set('rightUpperArm', -s * armA, 0, 1.25 - a * 0.5);
  P.set('leftLowerArm', 0, -0.25 - r * 1.2 * m, 0);
  P.set('rightLowerArm', 0, 0.25 + r * 1.2 * m, 0);
  // 体：上下にはずむ。走ると前かがみ
  P.move(0, -Math.abs(c) * (0.018 + r * 0.03) * m * (P.h || 0.9), 0);
  P.set('hips', 0, s * 0.07 * m, 0);
  P.set('spine', 0.03 * m + r * 0.13 * m, -s * 0.06 * m, 0);
  P.set('head', -r * 0.08 * m, s * 0.03 * m, 0);
  if (r > 0.5 && m > 0.3) P.hand('both', 'fist');
  if (a > 0.3) P.face('aa', 0.25 * a);
}
export const STROLL_MOTION = { id: '_stroll', label: '', icon: '', blendIn: 0.2, fn: strollPose };

// ---------- 画面のボタン ----------
const CSS = `
#sr-pad{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:7;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}
#sr-pad[hidden],#sr-top[hidden],#sr-help[hidden]{display:none}
#sr-stick{position:relative;width:132px;height:132px;border-radius:50%;pointer-events:auto;touch-action:none;background:rgba(30,34,44,.5);border:2px solid rgba(255,255,255,.25)}
#sr-knob{position:absolute;left:50%;top:50%;width:54px;height:54px;border-radius:50%;transform:translate(-50%,-50%);background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.6);pointer-events:none}
#sr-btns{display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none}
#sr-btns .row{display:flex;gap:8px}
#sr-btns button{pointer-events:auto;touch-action:none;border-radius:50%;width:76px;height:76px;letter-spacing:-.5px;border:2px solid rgba(255,255,255,.5);background:rgba(30,34,44,.6);color:#fff;font:700 12px sans-serif;line-height:1.15;white-space:nowrap}
#sr-btns button.on{background:rgba(255,150,80,.75)}
#sr-btns #sr-sit{width:auto;height:46px;border-radius:23px;padding:0 16px;background:rgba(90,140,255,.75)}
#sr-btns #sr-sit[hidden]{display:none}
#sr-top{position:fixed;top:calc(env(safe-area-inset-top) + 10px);right:10px;z-index:8;display:flex;gap:8px;align-items:center}
#sr-top span{color:#fff;font:700 13px sans-serif;text-shadow:0 1px 3px #000;background:rgba(20,22,30,.5);padding:6px 10px;border-radius:14px}
#sr-top button{border-radius:16px;padding:7px 14px;border:1px solid rgba(255,255,255,.5);background:rgba(30,34,44,.7);color:#fff;font:700 13px sans-serif}
#sr-help{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 56px);transform:translateX(-50%);z-index:8;max-width:92vw;color:#fff;font:600 12px sans-serif;text-align:center;background:rgba(20,22,30,.62);padding:8px 14px;border-radius:12px;pointer-events:none;line-height:1.6}
`;

export class Stroll {
  constructor(ctx) {
    this.ctx = ctx;
    this.active = false;
    this.g = null;
    this.input = { mx: 0, my: 0, run: false, runToggle: false, jump: false };
    this.keys = new Set();
    this._ui = false;
  }

  // ---------- はじまりと、おわり ----------
  start() {
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    if (this.active) this.stop();
    this.buildUI();
    const u = c.hipsY() / 0.9;
    const root = new THREE.Group();
    root.name = 'stroll';
    c.scene.add(root);
    const stageId = c.stageId();
    const map = walkMapFor(stageId, root);
    const sp = map.spawn;
    this.g = {
      u,
      root,
      map,
      pos: new THREE.Vector3(sp.x, 0, sp.z),
      vy: 0,
      air: false,
      yaw: sp.yaw,
      seat: null,
      nearSeat: null,
      step: Math.max(0.36, 0.42 * u),
      r: 0.24 * u,
      bodyH: 1.5 * u,
    };
    this.g.pos.y = this.groundAt(this.g.pos.x, this.g.pos.z, 10);
    this.active = true;
    // 背景ごとの「おさんぽ専用の見た目」：もとの背景を隠して、空の色や霧を変える
    this.savedLook = null;
    if (map.hideStage || map.bg != null) {
      this.savedLook = { bg: c.scene.background, fog: c.scene.fog };
      if (map.hideStage && c.hideStage) c.hideStage(true);
      if (map.bg != null) c.scene.background = new THREE.Color(map.bg);
      if (map.fog) c.scene.fog = new THREE.Fog(map.fog[0], map.fog[1], map.fog[2]);
    }
    Object.assign(S, { move: 0, run: 0, phase: 0, air: 0, sitK: 0, sitFn: (c.motion('chairsit') || {}).fn || null });
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = false;
    c.setMotion(STROLL_MOTION);
    // カメラ：キャラのうしろ、少し上から
    this.saved = { min: c.controls.minDistance, max: c.controls.maxDistance, pol: c.controls.maxPolarAngle, pan: c.controls.enablePan };
    c.controls.minDistance = 0.8 * u;
    c.controls.maxDistance = 9 * u;
    c.controls.maxPolarAngle = Math.PI * 0.53;
    c.controls.enablePan = false;
    const head = this.headPos();
    c.controls.target.copy(head);
    const back = new THREE.Vector3(-Math.sin(this.g.yaw), 0, -Math.cos(this.g.yaw));
    c.camera.position.copy(head).addScaledVector(back, 3.2 * u).add(new THREE.Vector3(0, 0.7 * u, 0));
    c.controls.update();
    this.place(vrm);
    document.body.classList.add('in-battle', 'in-stroll');
    $('sr-pad').hidden = false;
    $('sr-top').hidden = false;
    $('sr-title').textContent = '🚶 おさんぽ　' + (c.stageLabel() || '');
    const help = $('sr-help');
    help.innerHTML = map.help
      ? map.help
      : map.full
      ? 'スティック／WASD で歩く・Shift か「走る」で走る・Space か「ジャンプ」<br>段差や階段はそのまま、高い台はジャンプで乗れるよ。ベンチの前で「座る」'
      : 'スティック／WASD で歩く・Shift で走る・Space でジャンプ<br>この背景は、まだ歩くだけ（乗れる物は準備中）';
    help.hidden = false;
    clearTimeout(this._helpT);
    this._helpT = setTimeout(() => (help.hidden = true), map.help ? 11000 : 8000);
    this.updateSitBtn();
    if (map.attach) map.attach(this);
  }

  stop() {
    if (!this.active) return;
    const c = this.ctx;
    this.active = false;
    const g = this.g;
    if (g && g.map && g.map.detach) g.map.detach(this);
    if (this.savedLook) {
      c.scene.background = this.savedLook.bg;
      c.scene.fog = this.savedLook.fog;
      if (c.hideStage) c.hideStage(false);
      this.savedLook = null;
    }
    if (g && g.root) {
      c.scene.remove(g.root);
      g.root.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
    this.g = null;
    this.keys.clear();
    Object.assign(this.input, { mx: 0, my: 0, run: false, jump: false });
    const vrm = c.vrm();
    if (vrm) {
      vrm.scene.position.set(0, 0, 0);
      vrm.scene.rotation.y = c.baseRotY();
    }
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = true;
    if (this.saved) {
      c.controls.minDistance = this.saved.min;
      c.controls.maxDistance = this.saved.max;
      c.controls.maxPolarAngle = this.saved.pol;
      c.controls.enablePan = this.saved.pan;
    }
    document.body.classList.remove('in-battle', 'in-stroll');
    $('sr-pad').hidden = true;
    $('sr-top').hidden = true;
    $('sr-help').hidden = true;
    c.onExit();
  }

  // ---------- 地形 ----------
  // (x, z) で、高さ y から「段差として上がれる」いちばん高い床
  groundAt(x, z, y) {
    const g = this.g;
    const pad = g ? g.r * 0.35 : 0.08;
    let h = 0;
    for (const b of g.map.boxes) {
      if (x < b.x0 - pad || x > b.x1 + pad || z < b.z0 - pad || z > b.z1 + pad) continue;
      if (b.y1 <= y + g.step && b.y1 > h) h = b.y1;
    }
    return h;
  }
  // 横からぶつかる箱から押し出す
  pushOut(p) {
    const g = this.g;
    for (const b of g.map.boxes) {
      if (b.y1 <= p.y + g.step || b.y0 >= p.y + g.bodyH) continue; // 足もとの段（乗れる）か、頭の上
      const x0 = b.x0 - g.r;
      const x1 = b.x1 + g.r;
      const z0 = b.z0 - g.r;
      const z1 = b.z1 + g.r;
      if (p.x <= x0 || p.x >= x1 || p.z <= z0 || p.z >= z1) continue;
      const dl = p.x - x0;
      const dr = x1 - p.x;
      const dn = p.z - z0;
      const df = z1 - p.z;
      const m = Math.min(dl, dr, dn, df);
      if (m === dl) p.x = x0;
      else if (m === dr) p.x = x1;
      else if (m === dn) p.z = z0;
      else p.z = z1;
    }
    const B = g.map.bounds;
    p.x = clamp(p.x, B.x0 + g.r, B.x1 - g.r);
    p.z = clamp(p.z, B.z0 + g.r, B.z1 - g.r);
  }
  headPos() {
    const g = this.g;
    return new THREE.Vector3(g.pos.x, g.pos.y + 1.25 * g.u, g.pos.z);
  }

  // ---------- 毎フレーム ----------
  update(dt) {
    if (!this.active || !this.g) return;
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    const g = this.g;
    const u = g.u;
    const before = this.headPos();
    this.readKeys();
    if (g.seat) {
      S.sitK = Math.min(1, S.sitK + dt * 4);
      S.move = Math.max(0, S.move - dt * 6);
      // 歩こうとしたら立つ
      if (Math.hypot(this.input.mx, this.input.my) > 0.4 || this.input.jump) this.standUp();
    } else {
      // カメラの向きを基準に、前後左右
      const cam = c.camera.position;
      const t = c.controls.target;
      const fx = t.x - cam.x;
      const fz = t.z - cam.z;
      const fl = Math.hypot(fx, fz) || 1;
      const fwd = new THREE.Vector3(fx / fl, 0, fz / fl);
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const mv = new THREE.Vector3().addScaledVector(fwd, this.input.my).addScaledVector(right, this.input.mx);
      const amt = Math.min(1, mv.length());
      const running = (this.input.run || this.input.runToggle) && amt > 0.2;
      const speed = (running ? 4.2 : 1.7) * u * amt;
      if (amt > 0.02) {
        mv.normalize();
        const want = Math.atan2(mv.x, mv.z);
        g.yaw += wrapAng(want - g.yaw) * (1 - Math.exp(-dt * 12));
        // 向いている方へ進む（くるっと振りむくときは少しゆっくり）
        const face = Math.max(0.25, Math.cos(wrapAng(want - g.yaw)));
        g.pos.x += mv.x * speed * face * dt;
        g.pos.z += mv.z * speed * face * dt;
      }
      // ジャンプ
      if (this.input.jump && !g.air) {
        g.air = true;
        g.vy = 4.7 * Math.sqrt(u);
      }
      this.input.jump = false;
      // 縦の動き
      if (g.air) {
        g.vy -= 12 * dt;
        const ny = g.pos.y + g.vy * dt;
        // 頭をぶつける
        if (g.vy > 0)
          for (const b of g.map.boxes)
            if (g.pos.x > b.x0 - g.r * 0.5 && g.pos.x < b.x1 + g.r * 0.5 && g.pos.z > b.z0 - g.r * 0.5 && g.pos.z < b.z1 + g.r * 0.5 && b.y0 > g.pos.y + g.bodyH * 0.5 && ny + g.bodyH > b.y0) g.vy = 0;
        g.pos.y = ny;
      }
      this.pushOut(g.pos);
      const gr = this.groundAt(g.pos.x, g.pos.z, g.pos.y);
      if (g.air) {
        if (g.pos.y <= gr && g.vy <= 0) {
          g.pos.y = gr;
          g.air = false;
          g.vy = 0;
        }
      } else if (gr < g.pos.y - 0.04) {
        // 足もとがなくなった：落ちる
        g.air = true;
        g.vy = 0;
      } else g.pos.y += (gr - g.pos.y) * Math.min(1, dt * 18); // 段をのぼる
      S.move += (amt - S.move) * Math.min(1, dt * 10);
      S.run += ((running ? 1 : 0) - S.run) * Math.min(1, dt * 6);
      S.phase += dt * (running ? 10.5 : 6.8) * Math.max(0.15, amt);
      S.air = g.air ? Math.min(1, S.air + dt * 6) : Math.max(0, S.air - dt * 8);
      S.sitK = Math.max(0, S.sitK - dt * 5);
      // 座れる場所のそば？
      let near = null;
      let nd = 1.1 * Math.max(1, u);
      for (const s of g.map.seats) {
        const d = Math.hypot(s.x - g.pos.x, s.z - g.pos.z);
        if (!g.air && d < nd && g.pos.y < s.y) ((near = s), (nd = d));
      }
      if (near !== g.nearSeat) {
        g.nearSeat = near;
        this.updateSitBtn();
      }
    }
    this.place(vrm);
    // カメラもいっしょに動かす（回転やズームは、ふだんの操作のまま）
    const after = this.headPos();
    const d = after.sub(before);
    c.camera.position.add(d);
    c.controls.target.add(d);
    // 床にもぐらない
    const floorY = this.groundAt(c.camera.position.x, c.camera.position.z, c.camera.position.y) + 0.25;
    if (c.camera.position.y < floorY) c.camera.position.y = floorY;
    if (g.map.tick) g.map.tick(dt, this);
  }
  place(vrm) {
    const g = this.g;
    vrm.scene.position.copy(g.pos);
    if (g.seat) vrm.scene.position.y = Math.max(-0.12, g.seat.y - 0.53 * this.ctx.hipsY());
    vrm.scene.rotation.y = this.ctx.baseRotY() + g.yaw;
  }

  // ---------- 座る／立つ ----------
  sitDown() {
    const g = this.g;
    if (!g || !g.nearSeat || g.seat) return;
    g.seat = g.nearSeat;
    g.pos.set(g.seat.x, 0, g.seat.z);
    g.yaw = g.seat.yaw;
    this.updateSitBtn();
  }
  standUp() {
    const g = this.g;
    if (!g || !g.seat) return;
    const s = g.seat;
    g.seat = null;
    // ベンチの前へ一歩
    g.pos.set(s.x + Math.sin(s.yaw) * 0.6, 0, s.z + Math.cos(s.yaw) * 0.6);
    this.pushOut(g.pos);
    g.pos.y = this.groundAt(g.pos.x, g.pos.z, s.y);
    this.updateSitBtn();
  }
  updateSitBtn() {
    const b = $('sr-sit');
    if (!b || !this.g) return;
    b.hidden = !(this.g.seat || this.g.nearSeat);
    b.textContent = this.g.seat ? '🧍 立つ' : '💺 座る';
  }

  // ---------- 入力 ----------
  readKeys() {
    const k = this.keys;
    if (this.stickOn) return;
    let x = 0;
    let y = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) y += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) y -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    const l = Math.hypot(x, y) || 1;
    this.input.mx = x / l;
    this.input.my = y / l;
    this.input.run = k.has('ShiftLeft') || k.has('ShiftRight');
  }
  buildUI() {
    if (this._ui) return;
    this._ui = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.append(st);
    const pad = document.createElement('div');
    pad.id = 'sr-pad';
    pad.hidden = true;
    pad.innerHTML =
      '<div id="sr-stick"><div id="sr-knob"></div></div>' +
      '<div id="sr-btns"><button id="sr-sit" hidden>💺 座る</button><div class="row"><button id="sr-run">🏃<br>走る</button><button id="sr-jump">⤴️<br>ジャンプ</button></div></div>';
    document.body.append(pad);
    const top = document.createElement('div');
    top.id = 'sr-top';
    top.hidden = true;
    top.innerHTML = '<span id="sr-title">🚶 おさんぽ</span><button id="sr-exit">おわる</button>';
    document.body.append(top);
    const help = document.createElement('div');
    help.id = 'sr-help';
    help.hidden = true;
    document.body.append(help);
    // スティック
    const stick = $('sr-stick');
    const knob = $('sr-knob');
    let pid = null;
    const setKnob = (e) => {
      const r = stick.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2);
      let dy = e.clientY - (r.top + r.height / 2);
      const max = r.width / 2 - 10;
      const l = Math.hypot(dx, dy);
      if (l > max) {
        dx = (dx / l) * max;
        dy = (dy / l) * max;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      const k = Math.min(1, l / max);
      const dead = k < 0.12 ? 0 : 1;
      this.input.mx = (dx / max) * dead;
      this.input.my = (-dy / max) * dead;
      // 大きく倒すと走る
      this.input.run = k > 0.92;
    };
    stick.addEventListener('pointerdown', (e) => {
      pid = e.pointerId;
      stick.setPointerCapture(pid);
      this.stickOn = true;
      setKnob(e);
      e.preventDefault();
    });
    stick.addEventListener('pointermove', (e) => e.pointerId === pid && setKnob(e));
    const end = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      this.stickOn = false;
      knob.style.transform = 'translate(-50%, -50%)';
      Object.assign(this.input, { mx: 0, my: 0, run: false });
    };
    stick.addEventListener('pointerup', end);
    stick.addEventListener('pointercancel', end);
    const tap = (id, fn) =>
      $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        fn();
      });
    tap('sr-jump', () => (this.input.jump = true));
    tap('sr-run', () => {
      this.input.runToggle = !this.input.runToggle;
      $('sr-run').classList.toggle('on', this.input.runToggle);
    });
    tap('sr-sit', () => (this.g && this.g.seat ? this.standUp() : this.sitDown()));
    $('sr-exit').addEventListener('click', () => this.stop());
    // キーボード
    window.addEventListener('keydown', (e) => {
      if (!this.active || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
      if (!e.repeat && this.g && this.g.map.onKey && this.g.map.onKey(e.code, this)) {
        e.preventDefault();
        return;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyE', 'Escape'].includes(e.code)) e.preventDefault();
      if (e.code === 'Space' && !e.repeat) this.input.jump = true;
      else if (e.code === 'KeyE' && !e.repeat) this.g && this.g.seat ? this.standUp() : this.sitDown();
      else if (e.code === 'Escape') this.stop();
      else this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }
}
