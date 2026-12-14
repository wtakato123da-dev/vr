// 👊 ベルトスクロール・アクション: walk right through the streets and beat up the gang.
// Side view with a depth band (x = along the street, z = depth). Sizes are in u = hip height / 0.9.
import * as THREE from 'three';
import { sfx, unlockAudio, isMuted, setMuted } from './sfx.js';
import { music } from './music.js';
import { BATTLE_MOTIONS as BM, FG } from './actions.js';
import { MOTIONS } from './motions.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clamp01 = (v) => clamp(v, 0, 1);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const $ = (id) => document.getElementById(id);
const M = (id) => MOTIONS.find((m) => m.id === id) || MOTIONS[0];

// quick-blend copies of motions for snappy attacks
const fastCache = new Map();
const fast = (m, blend = 0.06) => {
  const k = `${m.id}:${blend}`;
  if (!fastCache.has(k)) fastCache.set(k, { ...m, blendIn: blend });
  return fastCache.get(k);
};

// ---------- player moves ----------
// t = hit time, dur = length, dmg, range (in u), knock = knock down
const COMBO = [
  { m: FG.st_LP, dur: 0.3, t: 0.1, dmg: 5, range: 1.05 },
  { m: FG.st_MP, dur: 0.36, t: 0.14, dmg: 6, range: 1.1 },
  { m: FG.st_HP, dur: 0.5, t: 0.22, dmg: 9, range: 1.2 },
  { m: FG.st_HK, dur: 0.62, t: 0.3, dmg: 13, range: 1.4, knock: true },
];
const PIPE = [
  { m: FG.st_MP, dur: 0.42, t: 0.18, dmg: 12, range: 1.55 },
  { m: FG.st_HP, dur: 0.5, t: 0.22, dmg: 14, range: 1.6 },
  { m: FG.st_HP, dur: 0.6, t: 0.26, dmg: 18, range: 1.7, knock: true },
];
const MOVES = {
  jumpKick: { m: FG.j_HK, dur: 0.55, t: 0.18, dmg: 12, range: 1.35, knock: true, air: true },
  dashKick: { m: BM.dashkick, dur: 0.7, t: 0.3, dmg: 14, range: 1.5, knock: true, advance: 3.2 },
  knee: { m: FG.st_LK, dur: 0.32, t: 0.12, dmg: 6, range: 0.9 },
  special: { m: FG.tatsu, dur: 1.0, t: 0.25, dmg: 14, range: 1.7, knock: true, around: true, multi: [0.25, 0.5, 0.75] },
};

// ---------- stages ----------
export const BRAWL_STAGES = [
  {
    id: 'street',
    name: 'ステージ1　ネオン横丁',
    sky: 0x101830,
    fog: 0x101830,
    ground: '#3a3d46',
    walk: '#6a6560',
    facade: ['#4a3a5a', '#3a4a5a', '#5a4a3a', '#3a3a4a'],
    neon: ['BAR', 'ラーメン', 'GAME', 'カラオケ', '24H', 'ぷにぷに'],
    length: 76,
    sections: [
      { at: 10, enemies: ['punk', 'punk'] },
      { at: 24, enemies: ['punk', 'kicker', 'punk'] },
      { at: 40, enemies: ['kicker', 'punk', 'kicker', 'punk'] },
      { at: 56, enemies: ['punk', 'bruiser', 'punk'] },
      { at: 70, boss: { kind: 'robot', name: '用心棒ロボ ガンテツ' }, enemies: ['punk', 'punk'] },
    ],
    drums: [6, 18, 31, 47, 62],
    intro: ['ぷにぷに団の残党が、夜の街で暴れてるって！', 'よーし、まとめて片付けるよ！'],
  },
  {
    id: 'dock',
    name: 'ステージ2　港の倉庫街',
    sky: 0x0c1c28,
    fog: 0x0c1c28,
    ground: '#4a4a44',
    walk: '#5a5a52',
    facade: ['#6a3a2a', '#2a4a6a', '#3a6a3a', '#7a6a2a'],
    neon: ['WAREHOUSE', '第3倉庫', 'DANGER', '関係者以外'],
    length: 84,
    sections: [
      { at: 10, enemies: ['punk', 'kicker'] },
      { at: 26, enemies: ['bruiser', 'punk', 'punk'] },
      { at: 42, enemies: ['kicker', 'kicker', 'punk', 'punk'] },
      { at: 58, enemies: ['bruiser', 'kicker', 'punk', 'punk'] },
      { at: 78, boss: { kind: 'model', name: '幹部' }, enemies: ['kicker', 'punk'] },
    ],
    drums: [8, 20, 36, 52, 68],
    intro: ['港の倉庫に、あやしい荷物が運ばれてるみたい', '中身は…まさか、またぷにぷに！？'],
  },
  {
    id: 'roof',
    name: 'ステージ3　アジトの屋上',
    sky: 0x2a1830,
    fog: 0x2a1830,
    ground: '#55505a',
    walk: '#6a6470',
    facade: ['#3a2a4a', '#4a2a3a', '#2a2a4a'],
    neon: ['ぷにぷに団', 'HQ', '総帥バンザイ', 'VIP'],
    length: 90,
    sections: [
      { at: 10, enemies: ['punk', 'kicker', 'punk'] },
      { at: 28, enemies: ['bruiser', 'bruiser', 'punk'] },
      { at: 46, enemies: ['kicker', 'kicker', 'kicker', 'punk'] },
      { at: 64, enemies: ['bruiser', 'punk', 'kicker', 'punk', 'punk'] },
      { at: 84, boss: { kind: 'model', name: 'ぷにぷに団 最強の番人', final: true }, enemies: ['bruiser', 'kicker'] },
    ],
    drums: [6, 22, 38, 56, 74],
    intro: ['ここがアジトの屋上…！', '最後の番人を倒して、ぷにぷに団を解散させる！'],
  },
];

const ENEMY = {
  punk: { name: 'チンピラロボ', hp: 38, speed: 1.5, scale: 1, color: 0xc0392b, dmg: 6, range: 1.0, score: 100 },
  kicker: { name: 'ケリタロウ', hp: 34, speed: 2.4, scale: 0.95, color: 0x2a7ab8, dmg: 9, range: 1.3, score: 150 },
  bruiser: { name: 'デカマッチョ', hp: 90, speed: 1.0, scale: 1.3, color: 0x8a5a2a, dmg: 12, range: 1.15, score: 300 },
  boss: { name: 'BOSS', hp: 260, speed: 1.4, scale: 1.45, color: 0x6a2a8a, dmg: 12, range: 1.3, score: 3000 },
};

const LINES = {
  start: ['いくよ！', 'かかってきなさい！', 'まとめて相手してあげる！'],
  hit: ['いたっ！', 'やったなー！', 'うっ…！'],
  special: ['えーいっ！', 'まとめて吹き飛べ！', 'たあぁっ！'],
  item: ['いただきまーす！', 'おいしい！ 元気出た！'],
  weapon: ['いいもの拾った！', 'これで殴っちゃう！'],
  clear: ['ステージクリア！', '楽勝、楽勝！', 'ふぅ…次いこっ！'],
  go: ['こっちだね！', 'どんどん行くよ！'],
};
const ENEMY_LINES = {
  enter: ['なんだぁ？', 'ここは通さねぇ！', 'やっちまえ！'],
  ko: ['ぐえっ', 'お、覚えてろ～', 'ばたんきゅ～'],
  boss: ['よくここまで来たな！', 'オレが相手だ！', 'ここから先へは行かせないよ！'],
  bossKo: ['ま、参った…', 'ぷにぷに団に栄光あれ…がくっ'],
};

// ---------- robot thug ----------
function thugMesh(type, u) {
  const d = ENEMY[type];
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const jacket = new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.6, metalness: 0.2 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.6, roughness: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.6 });
  const eye = new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0xff3030, emissiveIntensity: 1.4 });
  const box = (w, h, dd, x, y, z, m, parent) => {
    const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), m);
    mm.position.set(x, y, z);
    parent.add(mm);
    return mm;
  };
  const torso = new THREE.Group();
  torso.position.y = 0.95;
  body.add(torso);
  box(0.5, 0.6, 0.32, 0, 0.3, 0, jacket, torso);
  const head = new THREE.Group();
  head.position.y = 0.72;
  torso.add(head);
  box(0.3, 0.3, 0.3, 0, 0.12, 0, metal, head);
  box(0.24, 0.06, 0.02, 0, 0.15, 0.16, eye, head);
  if (type === 'punk') box(0.08, 0.18, 0.32, 0, 0.34, 0, new THREE.MeshStandardMaterial({ color: 0xff5ac8 }), head); // mohawk
  if (type === 'kicker') box(0.34, 0.06, 0.34, 0, 0.3, 0, new THREE.MeshStandardMaterial({ color: 0xffffff }), head); // headband
  const limb = (x, y, len, w, m, parent) => {
    const piv = new THREE.Group();
    piv.position.set(x, y, 0);
    box(w, len, w, 0, -len / 2, 0, m, piv);
    parent.add(piv);
    return piv;
  };
  const armL = limb(0.32, 0.55, 0.6, 0.14, jacket, torso);
  const armR = limb(-0.32, 0.55, 0.6, 0.14, jacket, torso);
  box(0.16, 0.16, 0.16, 0, -0.62, 0, metal, armL);
  box(0.16, 0.16, 0.16, 0, -0.62, 0, metal, armR);
  const legL = limb(0.13, 0.95, 0.92, 0.17, dark, body);
  const legR = limb(-0.13, 0.95, 0.92, 0.17, dark, body);
  root.scale.setScalar(u * d.scale);
  return { obj: root, body, parts: { torso, head, armL, armR, legL, legR } };
}

// ---------- scenery ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildScenery(st, u, root) {
  const L = st.length * u;
  // road + sidewalk
  const road = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = st.ground;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      c.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
      c.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fillRect(0, h * 0.85, w * 0.5, 6);
  });
  road.wrapS = road.wrapT = THREE.RepeatWrapping;
  road.repeat.set(L / (4 * u), 3);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(L + 40 * u, 12 * u), new THREE.MeshStandardMaterial({ map: road, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(L / 2, 0, 1 * u);
  root.add(ground);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(L + 40 * u, 0.15 * u, 2.2 * u), new THREE.MeshStandardMaterial({ color: st.walk, roughness: 0.9 }));
  walk.position.set(L / 2, 0.075 * u, -3.4 * u);
  root.add(walk);
  // building facades with windows
  let x = -20 * u;
  let i = 0;
  while (x < L + 20 * u) {
    const w = rand(4, 7) * u;
    const h = rand(6, 11) * u;
    const col = st.facade[i % st.facade.length];
    const tex = canvasTex(128, 256, (c, cw, ch) => {
      c.fillStyle = col;
      c.fillRect(0, 0, cw, ch);
      for (let yy = 20; yy < ch - 40; yy += 30) {
        for (let xx = 12; xx < cw - 20; xx += 28) {
          c.fillStyle = Math.random() < 0.45 ? `rgba(255,${200 + Math.random() * 55},${120 + Math.random() * 80},0.9)` : 'rgba(10,12,20,0.85)';
          c.fillRect(xx, yy, 16, 18);
        }
      }
      c.fillStyle = 'rgba(0,0,0,0.5)';
      c.fillRect(0, ch - 38, cw, 38);
    });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3 * u), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    b.position.set(x + w / 2, h / 2, -6 * u);
    root.add(b);
    // neon sign
    if (Math.random() < 0.7) {
      const text = pick(st.neon);
      const hue = pick(['#ff3cc8', '#3cf0ff', '#ffe03c', '#7cff5a', '#ff6a3c']);
      const nt = canvasTex(256, 64, (c, cw, ch) => {
        c.fillStyle = 'rgba(0,0,0,0.6)';
        c.fillRect(0, 0, cw, ch);
        c.font = 'bold 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.shadowColor = hue;
        c.shadowBlur = 16;
        c.fillStyle = hue;
        c.fillText(text, cw / 2, ch / 2 + 2);
        c.strokeStyle = hue;
        c.lineWidth = 3;
        c.strokeRect(3, 3, cw - 6, ch - 6);
      });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4 * u, 0.6 * u), new THREE.MeshBasicMaterial({ map: nt, transparent: true }));
      sign.position.set(x + w / 2, rand(2.6, 4) * u, -4.45 * u);
      root.add(sign);
    }
    x += w + rand(0, 0.6) * u;
    i++;
  }
  // street lamps
  const pole = new THREE.MeshStandardMaterial({ color: 0x333840, metalness: 0.6 });
  const bulb = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xfff0c0, emissiveIntensity: 1.5 });
  for (let lx = 4 * u; lx < L; lx += 12 * u) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * u, 0.08 * u, 4 * u, 8), pole);
    p.position.set(lx, 2 * u, -2.6 * u);
    root.add(p);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.2 * u, 12, 8), bulb);
    bl.position.set(lx, 4 * u, -2.4 * u);
    root.add(bl);
  }
}

function itemMesh(kind, u) {
  const g = new THREE.Group();
  if (kind === 'meat') {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0xa0522d }));
    m.scale.set(1.3, 0.9, 1);
    g.add(m);
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xfff8e8 }));
    bone.rotation.z = Math.PI / 2;
    bone.position.x = 0.28;
    g.add(bone);
  } else if (kind === 'apple') {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe02020 })));
  } else if (kind === 'money') {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe0b030, metalness: 0.6, roughness: 0.3 })));
  } else if (kind === 'pipe') {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.8, roughness: 0.3 }));
    p.rotation.z = Math.PI / 2;
    g.add(p);
  }
  g.position.y = 0.2;
  const wrap = new THREE.Group();
  wrap.add(g);
  wrap.scale.setScalar(u);
  return wrap;
}

function drumMesh(u) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0x2a6a3a, metalness: 0.5, roughness: 0.5 }));
  m.position.y = 0.45;
  g.add(m);
  for (const y of [0.2, 0.7]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.02, 6, 20), new THREE.MeshStandardMaterial({ color: 0x1a3a22 }));
    r.rotation.x = Math.PI / 2;
    r.position.y = y;
    g.add(r);
  }
  g.scale.setScalar(u);
  return g;
}

// ---------- the game ----------
export class Brawler {
  /** ctx: { scene, camera, controls, grid, fx, vrm(), hipsY(), baseRotY(), setMotion(m), react(kind,dur), libraryRecs(), loadModel(id), playerName(), onExit() } */
  constructor(ctx) {
    this.ctx = ctx;
    this.active = false;
    this.g = null;
    this.input = { mx: 0, my: 0 };
    this.opts = { stage: 0, enemies: [], boss: null };
    try {
      Object.assign(this.opts, JSON.parse(localStorage.getItem('vrmviewer.brawlOpts') || '{}'));
    } catch {
      /* ignore */
    }
    this.music = music;
    this.bindUI();
  }

  loadSave() {
    try {
      return { cleared: 0, best: 0, ...JSON.parse(localStorage.getItem('vrmviewer.brawlSave') || '{}') };
    } catch {
      return { cleared: 0, best: 0 };
    }
  }
  storeSave(sv) {
    try {
      localStorage.setItem('vrmviewer.brawlSave', JSON.stringify(sv));
    } catch {
      /* ignore */
    }
  }

  // ----- setup -----
  async openSetup() {
    const recs = await this.ctx.libraryRecs();
    const ids = new Set(recs.map((r) => r.id));
    this.opts.enemies = (this.opts.enemies || []).filter((id) => ids.has(id));
    if (this.opts.boss && !ids.has(this.opts.boss)) this.opts.boss = null;
    const save = this.loadSave();
    const card = (r, active, onClick) => {
      const b = document.createElement('button');
      b.className = 'sh-bcard' + (active ? ' active' : '');
      b.innerHTML = r && r.thumb ? `<img src="${r.thumb}" alt="">` : '<div class="sh-bico">🤖</div>';
      const n = document.createElement('div');
      n.textContent = r ? r.title : 'ロボット';
      b.append(n);
      b.addEventListener('click', onClick);
      return b;
    };
    const render = () => {
      const sb = $('bs-stages');
      sb.innerHTML = '';
      BRAWL_STAGES.forEach((st, i) => {
        const b = document.createElement('button');
        const locked = i > save.cleared;
        b.className = 'sh-ch' + (i === this.opts.stage ? ' active' : '') + (locked ? ' locked' : '');
        b.textContent = (locked ? '🔒 ' : i < save.cleared ? '✅ ' : '▶ ') + st.name;
        b.disabled = locked;
        b.onclick = () => ((this.opts.stage = i), render());
        sb.append(b);
      });
      const eb = $('bs-enemylist');
      eb.innerHTML = '';
      for (const r of recs) {
        eb.append(
          card(r, this.opts.enemies.includes(r.id), () => {
            const i = this.opts.enemies.indexOf(r.id);
            if (i >= 0) this.opts.enemies.splice(i, 1);
            else if (this.opts.enemies.length < 3) this.opts.enemies.push(r.id);
            render();
          })
        );
      }
      $('bs-enemycount').textContent = `（${this.opts.enemies.length}/3）`;
      const bb = $('bs-bosslist');
      bb.innerHTML = '';
      bb.append(card(null, !this.opts.boss, () => ((this.opts.boss = null), render())));
      for (const r of recs) bb.append(card(r, this.opts.boss === r.id, () => ((this.opts.boss = r.id), render())));
      $('bs-best').textContent = save.best ? `ハイスコア ${save.best.toLocaleString()}` : '';
    };
    if (this.opts.stage > save.cleared) this.opts.stage = 0;
    render();
    $('bs-setup').hidden = false;
  }

  async startFromSetup() {
    try {
      localStorage.setItem('vrmviewer.brawlOpts', JSON.stringify(this.opts));
    } catch {
      /* ignore */
    }
    const btn = $('bs-start');
    btn.disabled = true;
    btn.textContent = 'モデル読み込み中…';
    const load = async (id) => {
      try {
        return await this.ctx.loadModel(id);
      } catch (e) {
        console.warn('brawl model', e);
        return null;
      }
    };
    // each chosen model is loaded twice so it can appear in two places at once
    const pool = [];
    for (const id of this.opts.enemies) {
      const pt = await load(id);
      if (pt) pool.push(pt);
    }
    const boss = this.opts.boss ? await load(this.opts.boss) : null;
    btn.disabled = false;
    btn.textContent = 'スタート！';
    $('bs-setup').hidden = true;
    this.loaded = { pool, boss };
    this.start(this.opts.stage);
  }

  disposeLoaded() {
    if (!this.loaded) return;
    for (const pt of this.loaded.pool) pt.dispose();
    if (this.loaded.boss) this.loaded.boss.dispose();
    this.loaded = null;
  }

  // ----- lifecycle -----
  start(stageIdx = 0, keep = null) {
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    unlockAudio();
    if (this.g) this.cleanup();
    const u = c.hipsY() / 0.9;
    const st = BRAWL_STAGES[stageIdx];
    const root = new THREE.Group();
    c.scene.add(root);
    this.active = true;
    const g = (this.g = {
      u, st, stageIdx, root, t: 0,
      p: { x: 2 * u, z: 0, y: 0, vy: 0, facing: 1, hp: 100, state: 'idle', t: 0, act: null, combo: 0, comboT: 0, invuln: 2, weapon: null, run: false, tapDir: 0, tapT: 0, grab: null, knees: 0, hitDone: new Set() },
      lives: keep ? keep.lives : 3, score: keep ? keep.score : 0,
      enemies: [], items: [], drums: [], fxList: [], projectiles: [],
      section: -1, lockX: null, camX: 3 * u, queue: [], cleared: false, over: false, overT: 0, hitStop: 0, goT: 0, boss: null, lastHit: null, lastHitT: 0, sayCd: 0,
      pool: (this.loaded && this.loaded.pool) || [], bossModel: (this.loaded && this.loaded.boss) || null, poolUsed: new Set(),
    });
    buildScenery(st, u, root);
    for (const dx of st.drums) {
      const d = drumMesh(u);
      d.position.set(dx * u, 0, rand(-1.6, 1.2) * u);
      root.add(d);
      g.drums.push({ obj: d, x: d.position.x, z: d.position.z, hp: 2 });
    }
    this.saved = { bg: c.scene.background, fog: c.scene.fog, grid: c.grid.visible, fov: c.camera.fov };
    c.scene.background = new THREE.Color(st.sky);
    c.scene.fog = new THREE.Fog(st.fog, 18 * u, 45 * u);
    c.grid.visible = false;
    c.controls.enabled = false;
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = false;
    for (const pt of g.pool) pt.vrm && (pt.vrm.scene.visible = false);
    if (g.bossModel && g.bossModel.vrm) g.bossModel.vrm.scene.visible = false;
    document.body.classList.add('in-battle', 'in-brawl');
    for (const id of ['bs-hud', 'bs-pad']) $(id).hidden = false;
    $('bs-result').hidden = true;
    $('bs-boss').hidden = true;
    $('bs-enemy').hidden = true;
    $('bs-mute').textContent = isMuted() ? '🔇' : '🔊';
    $('bs-name').textContent = c.playerName();
    const help = $('bs-help');
    help.hidden = false;
    clearTimeout(this._helpT);
    this._helpT = setTimeout(() => (help.hidden = true), 7000);
    this.setPlayerMotion(BM.fight);
    music.play('brawl');
    this.title(st.name);
    setTimeout(() => this.g === g && this.say(st.intro[0], 2.2), 1200);
    setTimeout(() => this.g === g && this.say(st.intro[1], 2.2), 3600);
    this.renderHUD();
  }

  stop() {
    if (!this.active) return;
    const c = this.ctx;
    this.cleanup();
    this.disposeLoaded();
    this.active = false;
    music.stop();
    const vrm = c.vrm();
    if (vrm) {
      vrm.scene.position.set(0, 0, 0);
      vrm.scene.rotation.y = c.baseRotY();
    }
    if (this.saved) {
      c.scene.background = this.saved.bg;
      c.scene.fog = this.saved.fog;
      c.grid.visible = this.saved.grid;
      c.camera.fov = this.saved.fov;
      c.camera.updateProjectionMatrix();
    }
    if (c.partnerVrm && c.partnerVrm()) c.partnerVrm().scene.visible = true;
    c.controls.enabled = true;
    document.body.classList.remove('in-battle', 'in-brawl');
    for (const id of ['bs-hud', 'bs-pad', 'bs-result', 'bs-help', 'bs-say', 'bs-boss', 'bs-enemy', 'bs-go', 'bs-title']) $(id).hidden = true;
    $('bs-marks').innerHTML = '';
    c.onExit();
  }

  cleanup() {
    const g = this.g;
    if (!g) return;
    for (const e of g.enemies) if (e.partner) e.partner.vrm.scene.visible = false;
    this.ctx.scene.remove(g.root);
    g.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    for (const pr of g.projectiles) pr.ball.remove();
    this.ctx.fx.clear();
    $('bs-marks').innerHTML = '';
    this.g = null;
  }

  // ----- UI -----
  bindUI() {
    const pad = $('bs-stick');
    const knob = $('bs-knob');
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
      const mx = len > 6 ? (dx / len) * m : 0;
      // a quick double push left/right = dash
      const dir = Math.abs(mx) > 0.7 ? Math.sign(mx) : 0;
      if (dir && dir !== this.input.dir && this.g) {
        const p = this.g.p;
        if (p.tapDir === dir && performance.now() - p.tapT < 320) p.run = true;
        p.tapDir = dir;
        p.tapT = performance.now();
      }
      this.input.dir = dir;
      this.input.mx = mx;
      this.input.my = len > 6 ? (-dy / len) * m : 0;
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
      this.input.dir = 0;
      if (this.g) this.g.p.run = false;
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    const tap = (id, fn) =>
      $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlockAudio();
        fn();
      });
    tap('bs-atk', () => this.attackPressed());
    tap('bs-jump', () => this.jumpPressed());
    tap('bs-sp', () => this.specialPressed());
    $('bs-quit').addEventListener('click', () => this.stop());
    $('bs-mute').addEventListener('click', () => {
      setMuted(!isMuted());
      $('bs-mute').textContent = isMuted() ? '🔇' : '🔊';
    });
    $('bs-start').addEventListener('click', () => this.startFromSetup());
    $('bs-setup-close').addEventListener('click', () => ($('bs-setup').hidden = true));
    $('bs-again').addEventListener('click', () => this.start(this.g ? this.g.stageIdx : this.opts.stage));
    $('bs-next').addEventListener('click', () => {
      const g = this.g;
      const keep = g ? { lives: g.lives, score: g.score } : null;
      this.start(Math.min(BRAWL_STAGES.length - 1, (g ? g.stageIdx : 0) + 1), keep);
    });
    $('bs-end').addEventListener('click', () => this.stop());
  }

  say(text, sec = 2) {
    const el = $('bs-say');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => (el.hidden = true), sec * 1000);
    if (this.g) this.g.sayCd = 2.5;
  }

  title(text) {
    const el = $('bs-title');
    el.textContent = text;
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(this._titleT);
    this._titleT = setTimeout(() => (el.hidden = true), 2400);
  }

  renderHUD() {
    const g = this.g;
    if (!g) return;
    $('bs-hp').style.width = `${Math.max(0, g.p.hp)}%`;
    $('bs-lives').textContent = '♥'.repeat(Math.max(0, g.lives));
    $('bs-score').textContent = g.score.toLocaleString();
    $('bs-weapon').textContent = g.p.weapon ? `🔧 鉄パイプ ×${g.p.weapon.uses}` : '';
    const e = g.lastHit;
    if (e && !e.isBoss && g.t - g.lastHitT < 3 && e.hp > 0) {
      $('bs-enemy').hidden = false;
      $('bs-enemy-name').textContent = e.name;
      $('bs-enemy-hp').style.width = `${(e.hp / e.maxHp) * 100}%`;
    } else $('bs-enemy').hidden = true;
    if (g.boss && g.boss.hp > 0) {
      $('bs-boss').hidden = false;
      $('bs-boss-name').textContent = g.boss.name;
      $('bs-boss-hp').style.width = `${(g.boss.hp / g.boss.maxHp) * 100}%`;
    } else $('bs-boss').hidden = true;
  }

  // ----- player -----
  setPlayerMotion(m, blend = 0.08, force = false) {
    const g = this.g;
    if (g && g.p.motion === m && m === BM.fight && !force) return;
    if (g) g.p.motion = m;
    let mm = fast(m, blend);
    // holding a pipe: the same motion with the pipe in the right hand
    if (g && g.p.weapon) {
      const k = `${m.id}:pipe:${blend}`;
      if (!fastCache.has(k)) fastCache.set(k, { ...mm, props: [['rightHand', 'pipe']] });
      mm = fastCache.get(k);
    }
    this.ctx.setMotion(mm);
  }

  canAct() {
    const p = this.g.p;
    return !this.g.over && !this.g.cleared && ['idle', 'walk', 'grab'].includes(p.state);
  }

  attackPressed() {
    const g = this.g;
    if (!g) return;
    const p = g.p;
    if (p.state === 'grab') return this.grabAttack();
    if (p.state === 'jump' && !p.airAtk) {
      p.airAtk = true;
      this.doMove(MOVES.jumpKick, true);
      return;
    }
    if (p.state === 'attack' && p.act && !p.act.move.knock && p.act.t > p.act.move.t && p.queued == null) {
      p.queued = true; // buffer the next hit of the combo
      return;
    }
    if (!this.canAct()) return;
    // pick up a weapon lying at your feet
    const it = g.items.find((i) => i.kind === 'pipe' && Math.abs(i.x - p.x) < 0.8 * g.u && Math.abs(i.z - p.z) < 0.6 * g.u);
    if (it && !p.weapon) {
      this.removeItem(it);
      p.weapon = { uses: 10 };
      sfx.reload(1);
      if (g.sayCd <= 0) this.say(pick(LINES.weapon), 1.4);
      this.setPlayerMotion(BM.fight, 0.1, true);
      this.renderHUD();
      return;
    }
    if (p.run) {
      p.run = false;
      return this.doMove(MOVES.dashKick);
    }
    const chain = p.weapon ? PIPE : COMBO;
    if (p.comboT <= 0) p.combo = 0;
    const mv = chain[Math.min(p.combo, chain.length - 1)];
    p.combo = (p.combo + 1) % chain.length;
    p.comboT = 0.7;
    this.doMove(mv);
  }

  doMove(move, air = false) {
    const g = this.g;
    const p = g.p;
    p.act = { move, t: 0, hits: 0, done: new Set() };
    p.queued = null;
    if (!air) p.state = 'attack';
    this.setPlayerMotion(move.m, 0.04);
    sfx.whoosh(move.knock ? 2 : 1);
  }

  jumpPressed() {
    const g = this.g;
    if (!g) return;
    const p = g.p;
    if (p.state === 'grab') return this.throwGrabbed();
    if (!this.canAct()) return;
    p.state = 'jump';
    p.vy = 7.2 * g.u;
    p.airAtk = false;
    p.jumpVX = this.input.mx * 2.6 * g.u * (p.run ? 1.6 : 1);
    this.setPlayerMotion(BM.air, 0.06);
    sfx.jump();
  }

  specialPressed() {
    const g = this.g;
    if (!g) return;
    const p = g.p;
    if (!(this.canAct() || p.state === 'attack') || p.state === 'grab') return;
    if (p.hp <= 1) return;
    p.hp = Math.max(1, p.hp - 6); // the special costs a little life
    p.invuln = Math.max(p.invuln, 1.05);
    this.doMove(MOVES.special);
    sfx.superFlash();
    if (g.sayCd <= 0) this.say(pick(LINES.special), 1.2);
    this.renderHUD();
  }

  grabAttack() {
    const g = this.g;
    const p = g.p;
    const e = p.grab;
    if (!e || p.act) return;
    p.knees++;
    if (p.knees >= 4) return this.throwGrabbed();
    p.act = { move: MOVES.knee, t: 0, hits: 0, done: new Set(), grab: true };
    this.setPlayerMotion(MOVES.knee.m, 0.04);
  }

  throwGrabbed() {
    const g = this.g;
    const p = g.p;
    const e = p.grab;
    if (!e) return;
    p.grab = null;
    p.state = 'throw';
    p.t = 0;
    this.setPlayerMotion(BM.throw, 0.05);
    e.state = 'thrown';
    e.t = 0;
    e.vx = p.facing * 6.5 * g.u;
    e.vy = 4.5 * g.u;
    e.facing = -p.facing;
    e.thrownHit = new Set();
    this.damage(e, 14, p.facing, { knock: true, noAnim: true });
    sfx.throwHit();
  }

  // ----- update -----
  update(dt) {
    const g = this.g;
    if (!this.active || !g) return;
    const c = this.ctx;
    const vrm = c.vrm();
    if (!vrm) return;
    if (g.hitStop > 0) {
      g.hitStop -= dt;
      dt *= 0.05;
    }
    g.t += dt;
    g.sayCd -= dt;
    this.updatePlayer(dt, vrm);
    this.updateSections(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateItems(dt);
    this.updateCamera(dt);
    this.updateMarks();
    c.fx.update(dt);
    if (Math.floor(g.t * 5) !== Math.floor((g.t - dt) * 5)) this.renderHUD();
  }

  updatePlayer(dt, vrm) {
    const g = this.g;
    const u = g.u;
    const p = g.p;
    p.t += dt;
    p.invuln -= dt;
    p.comboT -= dt;
    const hw = this.halfWidth();
    const minX = Math.max(0.5 * u, g.camX - hw + 0.6 * u);
    const maxX = Math.min(g.st.length * u, (g.lockX != null ? g.lockX + hw : g.camX + hw) - 0.6 * u);
    if (p.state === 'idle' || p.state === 'walk') {
      const mx = g.over || g.cleared ? 0 : this.input.mx;
      const mz = g.over || g.cleared ? 0 : -this.input.my;
      const moving = Math.hypot(mx, mz) > 0.15;
      const sp = (p.run ? 4.2 : 2.3) * u;
      if (moving) {
        p.x += mx * sp * dt;
        p.z += mz * 1.6 * u * dt;
        if (Math.abs(mx) > 0.2) p.facing = Math.sign(mx);
        if (p.state !== 'walk' || p.wasRun !== p.run) this.setPlayerMotion(p.run ? M('run') : M('walk'), 0.15);
        p.state = 'walk';
        p.wasRun = p.run;
        // walking into an enemy grabs it
        for (const e of g.enemies) {
          if (e.isBoss || !['walk', 'idle', 'hurt'].includes(e.state)) continue;
          if (Math.abs(e.x - p.x) < 0.7 * u && Math.abs(e.z - p.z) < 0.35 * u && Math.sign(e.x - p.x) === p.facing && mx * p.facing > 0.3) {
            this.startGrab(e);
            break;
          }
        }
      } else if (p.state !== 'idle') {
        p.state = 'idle';
        p.run = false;
        this.setPlayerMotion(BM.fight, 0.2);
      }
    } else if (p.state === 'attack') {
      const A = p.act;
      A.t += dt;
      const mv = A.move;
      if (mv.advance && A.t < mv.dur * 0.7) p.x += p.facing * mv.advance * u * dt;
      this.checkHits(A);
      if (A.t >= mv.dur) {
        p.act = null;
        if (p.queued) {
          p.queued = null;
          p.state = 'idle';
          this.attackPressed();
        } else {
          p.state = 'idle';
          this.setPlayerMotion(BM.fight, 0.12);
        }
      }
    } else if (p.state === 'jump') {
      p.vy -= 18 * u * dt;
      p.y += p.vy * dt;
      p.x += (p.jumpVX || 0) * dt;
      if (p.act) {
        p.act.t += dt;
        this.checkHits(p.act);
        if (p.act.t >= p.act.move.dur) p.act = null;
      }
      if (p.y <= 0) {
        p.y = 0;
        p.act = null;
        p.state = 'idle';
        p.run = false;
        sfx.land();
        this.setPlayerMotion(BM.fight, 0.1);
      }
    } else if (p.state === 'grab') {
      const e = p.grab;
      p.grabT += dt;
      if (!e || e.hp <= 0) {
        p.grab = null;
        p.state = 'idle';
      } else {
        e.x = p.x + p.facing * 0.62 * u;
        e.z = p.z;
        if (p.act) {
          p.act.t += dt;
          if (p.act.t >= p.act.move.t && !p.act.hitDone) {
            p.act.hitDone = true;
            this.damage(e, MOVES.knee.dmg, p.facing, { noPush: true });
          }
          if (p.act.t >= p.act.move.dur) {
            p.act = null;
            this.setPlayerMotion(BM.guard, 0.08);
          }
        }
        if (p.grabT > 2.6 && !p.act) {
          // they wriggle free
          p.grab = null;
          p.state = 'idle';
          e.state = 'walk';
          e.cd = 0.6;
          this.setPlayerMotion(BM.fight, 0.1);
        }
      }
    } else if (p.state === 'throw') {
      if (p.t > 0.9) {
        p.state = 'idle';
        this.setPlayerMotion(BM.fight, 0.12);
      }
    } else if (p.state === 'hurt') {
      p.x += p.pushV * dt;
      p.pushV *= Math.exp(-dt * 8);
      if (p.t > 0.35) {
        p.state = 'idle';
        this.setPlayerMotion(BM.fight, 0.12);
      }
    } else if (p.state === 'down') {
      p.x += p.pushV * dt;
      p.pushV *= Math.exp(-dt * 4);
      if (p.t > 1.5) {
        if (p.hp <= 0) return this.loseLife();
        p.state = 'idle';
        p.invuln = 1.2;
        this.setPlayerMotion(BM.fight, 0.15);
      }
    } else if (p.state === 'dead') {
      if (p.t > 2.2 && $('bs-result').hidden && g.over) this.showResult(false);
    }
    p.x = clamp(p.x, minX, maxX);
    p.z = clamp(p.z, -2.2 * u, 2.2 * u);
    vrm.scene.position.set(p.x, p.y, p.z);
    vrm.scene.rotation.y = this.ctx.baseRotY() + (p.facing > 0 ? Math.PI / 2 : -Math.PI / 2);
    // blink while invulnerable
    vrm.scene.visible = !(p.invuln > 0 && p.state !== 'attack' && Math.floor(g.t * 16) % 2 === 0 && p.invuln < 1.2);
  }

  startGrab(e) {
    const g = this.g;
    const p = g.p;
    p.state = 'grab';
    p.grab = e;
    p.grabT = 0;
    p.knees = 0;
    p.act = null;
    e.state = 'grabbed';
    e.t = 0;
    e.facing = -p.facing;
    this.setPlayerMotion(BM.guard, 0.08);
    sfx.whoosh(1);
  }

  // does the current move hit anything?
  checkHits(A) {
    const g = this.g;
    const u = g.u;
    const p = g.p;
    const mv = A.move;
    const times = mv.multi || [mv.t];
    times.forEach((ht, hi) => {
      if (A.t < ht || A.done.has(hi)) return;
      A.done.add(hi);
      let any = false;
      for (const e of g.enemies) {
        if (e.hp <= 0 || e.invuln > 0 || ['down', 'thrown', 'dead', 'enter'].includes(e.state)) continue;
        const dx = (e.x - p.x) * p.facing;
        const dz = Math.abs(e.z - p.z);
        const inRange = mv.around ? Math.hypot(e.x - p.x, e.z - p.z) < mv.range * u : dx > -0.2 * u && dx < mv.range * u * (e.isBoss ? 1.1 : 1) && dz < 0.5 * u;
        if (!inRange || Math.abs(e.y - p.y) > 1.2 * u) continue;
        any = true;
        this.damage(e, mv.dmg, mv.around ? Math.sign(e.x - p.x) || p.facing : p.facing, { knock: mv.knock && (!mv.multi || hi === times.length - 1) });
      }
      // breakable drums
      for (const d of g.drums) {
        if (d.broken) continue;
        const dx = (d.x - p.x) * p.facing;
        if (dx > -0.2 * u && dx < mv.range * u && Math.abs(d.z - p.z) < 0.6 * u) {
          any = true;
          d.hp--;
          this.ctx.fx.spark(new THREE.Vector3(d.x, 0.6 * u, d.z), 1, 'guard');
          sfx.guard();
          if (d.hp <= 0) this.breakDrum(d);
        }
      }
      if (any) {
        g.hitStop = Math.max(g.hitStop, mv.knock ? 0.09 : 0.05);
        if (g.p.weapon && !A.grab) {
          g.p.weapon.uses--;
          if (g.p.weapon.uses <= 0) this.dropWeapon(true);
        }
      }
    });
  }

  dropWeapon(broken = false) {
    const g = this.g;
    if (!g.p.weapon) return;
    g.p.weapon = null;
    if (g.p.motion) this.setPlayerMotion(g.p.motion, 0.05, true);
    if (broken) {
      this.ctx.fx.spark(new THREE.Vector3(g.p.x, 1.2 * g.u, g.p.z), 2, 'guard');
      this.say('パイプが折れた！', 1.2);
    } else this.addItem('pipe', g.p.x - g.p.facing * 0.6 * g.u, g.p.z);
    this.renderHUD();
  }

  damage(e, dmg, dir, o = {}) {
    const g = this.g;
    const u = g.u;
    e.hp -= dmg;
    g.score += dmg * 10;
    g.lastHit = e;
    g.lastHitT = g.t;
    const at = new THREE.Vector3(e.x - dir * 0.15 * u, e.y + 1.2 * u * (e.scale || 1), e.z + 0.2 * u);
    this.ctx.fx.spark(at, o.knock ? 3 : 2, 'hit');
    sfx.hit(o.knock ? 3 : 1);
    if (e.partner) e.partner.react('hit', 0.3);
    if (o.noAnim) return;
    if (e.state === 'grabbed') {
      if (e.hp <= 0) this.knockDown(e, dir);
      return;
    }
    if (o.knock || e.hp <= 0) this.knockDown(e, dir);
    else {
      e.state = 'hurt';
      e.t = 0;
      e.pushV = o.noPush ? 0 : dir * 1.6 * u;
      e.facing = -dir;
      if (e.partner) this.enemyMotion(e, BM.fight);
    }
  }

  knockDown(e, dir) {
    const g = this.g;
    e.state = 'air';
    e.t = 0;
    e.vy = 4 * g.u;
    e.vx = dir * 3 * g.u;
    e.facing = -dir;
    if (e.partner) this.enemyMotion(e, BM.down, true);
  }

  // ----- sections & spawning -----
  halfWidth() {
    const cam = this.ctx.camera;
    const dist = this.camDist();
    return Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * dist * cam.aspect * 0.92;
  }
  camDist() {
    const portrait = window.innerHeight > window.innerWidth;
    return (portrait ? 14 : 10) * this.g.u;
  }

  updateSections(dt) {
    const g = this.g;
    const u = g.u;
    const st = g.st;
    const next = st.sections[g.section + 1];
    if (g.lockX == null && next && g.p.x > next.at * u - 2 * u) {
      // lock the screen and bring in the next group
      g.section++;
      g.lockX = next.at * u;
      g.queue = next.enemies.slice();
      if (next.boss) g.queue.push({ boss: next.boss });
      g.spawnT = 0.4;
      $('bs-go').hidden = true;
    }
    if (g.lockX != null) {
      g.spawnT -= dt;
      const alive = g.enemies.filter((e) => e.hp > 0).length;
      if (g.queue.length && g.spawnT <= 0 && alive < 3) {
        g.spawnT = rand(0.6, 1.3);
        const q = g.queue.shift();
        if (q.boss) this.spawnBoss(q.boss);
        else this.spawnEnemy(q);
      }
      if (!g.queue.length && alive === 0 && !g.bossPending) {
        const sec = st.sections[g.section];
        g.lockX = null;
        if (sec.boss) this.stageClear();
        else {
          $('bs-go').hidden = false;
          if (g.sayCd <= 0) this.say(pick(LINES.go), 1.2);
          sfx.bell();
        }
      }
    }
  }

  spawnEnemy(type, model = undefined) {
    const g = this.g;
    const u = g.u;
    const d = ENEMY[type];
    const side = Math.random() < 0.5 ? -1 : 1;
    const hw = this.halfWidth();
    const x = g.camX + side * (hw + 0.8 * u);
    const z = rand(-2, 2) * u;
    // use one of the chosen models if one is free
    let partner = null;
    if (model !== null) {
      partner = g.pool.find((pt) => !g.poolUsed.has(pt)) || null;
      if (partner && Math.random() < 0.35) partner = null; // mix in robots too
    }
    let e;
    if (partner) {
      g.poolUsed.add(partner);
      partner.vrm.scene.visible = true;
      e = { obj: partner.vrm.scene, partner, rotBase: partner.baseRotY, name: (partner.rec && (partner.rec.title || partner.rec.fileName)) || d.name, scale: 1 };
    } else {
      const m = thugMesh(type, u);
      g.root.add(m.obj);
      e = { ...m, rotBase: 0, name: d.name, scale: d.scale };
    }
    Object.assign(e, {
      type, x, z, y: 0, vy: 0, vx: 0, facing: -side, hp: d.hp + g.stageIdx * 8, maxHp: d.hp + g.stageIdx * 8, state: 'enter', t: 0, cd: rand(0.6, 1.4),
      invuln: 0, def: d, isBoss: false, pushV: 0, motion: null, sayT: 0, walkPh: rand(0, 6),
    });
    e.enterX = g.camX + side * (hw - rand(0.6, 2) * u);
    g.enemies.push(e);
    if (Math.random() < 0.3) this.enemySay(e, pick(ENEMY_LINES.enter));
    return e;
  }

  spawnBoss(b) {
    const g = this.g;
    const u = g.u;
    let e;
    const pt = b.kind === 'model' && g.bossModel && g.bossModel.vrm ? g.bossModel : null;
    if (pt) {
      pt.vrm.scene.visible = true;
      e = { obj: pt.vrm.scene, partner: pt, rotBase: pt.baseRotY, name: `${b.name} ${(pt.rec && (pt.rec.title || pt.rec.fileName)) || ''}`.trim(), scale: 1 };
    } else {
      const m = thugMesh('boss', u);
      g.root.add(m.obj);
      e = { ...m, rotBase: 0, name: b.kind === 'model' ? `${b.name} ロボ` : b.name, scale: ENEMY.boss.scale };
    }
    const hp = ENEMY.boss.hp + g.stageIdx * 90 + (b.final ? 100 : 0);
    const hw = this.halfWidth();
    Object.assign(e, {
      type: 'boss', x: g.camX + hw + 1 * u, z: 0, y: 0, vy: 0, vx: 0, facing: -1, hp, maxHp: hp, state: 'enter', t: 0, cd: 1.5,
      invuln: 0, def: ENEMY.boss, isBoss: true, pushV: 0, motion: null, sayT: 0, walkPh: 0, enterX: g.camX + hw * 0.5, final: !!b.final,
    });
    g.enemies.push(e);
    g.boss = e;
    music.play('boss');
    sfx.alarm();
    this.title(`BOSS  ${e.name}`);
    this.enemySay(e, pick(ENEMY_LINES.boss), 2.5);
    this.renderHUD();
  }

  enemyMotion(e, m, restart = false) {
    if (!e.partner || (e.motion === m && !restart)) return;
    e.motion = m;
    e.partner.setMotion(fast(m, 0.08), true);
  }

  enemySay(e, text, sec = 1.8) {
    e.sayText = text;
    e.sayT = sec;
  }

  // ----- enemy AI -----
  updateEnemies(dt) {
    const g = this.g;
    const u = g.u;
    const p = g.p;
    // only two enemies attack at a time; the rest circle around
    const attackers = g.enemies.filter((e) => e.token).length;
    for (const e of g.enemies) {
      e.t += dt;
      e.invuln -= dt;
      e.sayT -= dt;
      e.cd -= dt;
      const d = e.def;
      const toX = p.x - e.x;
      if (e.state === 'enter') {
        e.x += Math.sign(e.enterX - e.x) * d.speed * u * dt;
        e.facing = Math.sign(e.enterX - e.x) || e.facing;
        if (Math.abs(e.enterX - e.x) < 0.2 * u) {
          e.state = 'walk';
          e.t = 0;
        }
        this.animWalk(e, dt, true);
      } else if (e.state === 'walk' || e.state === 'idle') {
        e.facing = Math.sign(toX) || e.facing;
        if (!e.token && attackers < (e.isBoss ? 3 : 2) && e.cd <= 0) e.token = true;
        // stand off to the side, line up on the player's depth, then close in
        const want = e.token ? 0.95 * u * (e.isBoss ? 1.2 : 1) : 2.6 * u;
        const tx = p.x - Math.sign(toX || 1) * want;
        const tz = e.token ? p.z : p.z + (e.x < p.x ? -1 : 1) * 1.2 * u;
        const dx = tx - e.x;
        const dz = tz - e.z;
        const sp = d.speed * u * (p.state === 'down' ? 0.5 : 1);
        let moving = false;
        if (Math.abs(dx) > 0.15 * u) {
          e.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
          moving = true;
        }
        if (Math.abs(dz) > 0.1 * u) {
          e.z += Math.sign(dz) * Math.min(Math.abs(dz), sp * 0.7 * dt);
          moving = true;
        }
        e.state = moving ? 'walk' : 'idle';
        this.animWalk(e, dt, moving);
        const inX = Math.abs(toX) < d.range * u * (e.isBoss ? 1.15 : 1) + 0.1 * u;
        const inZ = Math.abs(p.z - e.z) < 0.4 * u;
        if (e.token && e.cd <= 0 && inZ && p.state !== 'dead') {
          if (inX) this.enemyAttack(e, e.isBoss && Math.random() < 0.3 ? 'heavy' : 'punch');
          else if ((e.type === 'kicker' || e.isBoss) && Math.abs(toX) < 4 * u && Math.random() < dt * 2.5) this.enemyAttack(e, 'dash');
          else if (e.isBoss && Math.abs(toX) > 3 * u && Math.random() < dt * 0.8) this.enemyAttack(e, 'ball');
        }
      } else if (e.state === 'attack') {
        const A = e.atk;
        A.t += dt;
        if (A.kind === 'dash' && A.t > 0.3 && A.t < 0.75) e.x += e.facing * 6 * u * dt;
        if (!A.hit && A.t >= A.at) {
          A.hit = true;
          if (A.kind === 'ball') this.enemyBall(e);
          else {
            const dx = (p.x - e.x) * e.facing;
            const reach = (A.kind === 'dash' ? 1.3 : d.range) * u * (e.isBoss ? 1.2 : 1);
            if (dx > -0.2 * u && dx < reach && Math.abs(p.z - e.z) < 0.5 * u && Math.abs(p.y) < 1.0 * u) this.hurtPlayer(A.dmg, e.facing, A.kind !== 'punch');
          }
        }
        this.animAttack(e, A);
        if (A.t >= A.dur) {
          e.state = 'walk';
          e.cd = rand(0.9, 1.8) * (e.isBoss ? 0.7 : 1);
          e.token = Math.random() < 0.6;
          if (e.partner) this.enemyMotion(e, BM.fight);
        }
      } else if (e.state === 'hurt') {
        e.x += e.pushV * dt;
        e.pushV *= Math.exp(-dt * 8);
        if (!e.partner) e.body.rotation.x = -0.35 * Math.max(0, 1 - e.t / 0.35);
        if (e.t > 0.4) {
          e.state = 'walk';
          e.cd = Math.max(e.cd, 0.3);
          if (!e.partner) e.body.rotation.x = 0;
        }
      } else if (e.state === 'grabbed') {
        if (!e.partner) e.body.rotation.x = -0.25;
        else this.enemyMotion(e, BM.fight);
      } else if (e.state === 'air' || e.state === 'thrown') {
        e.vy -= 16 * u * dt;
        e.y += e.vy * dt;
        e.x += e.vx * dt;
        if (!e.partner) e.body.rotation.x = Math.max(-1.5, e.body.rotation.x - dt * 6);
        if (e.state === 'thrown') {
          // a thrown body knocks down whoever it hits
          for (const o of g.enemies) {
            if (o === e || o.hp <= 0 || e.thrownHit.has(o) || ['down', 'air', 'thrown', 'enter'].includes(o.state)) continue;
            if (Math.abs(o.x - e.x) < 0.7 * u && Math.abs(o.z - e.z) < 0.6 * u) {
              e.thrownHit.add(o);
              this.damage(o, 10, Math.sign(e.vx) || 1, { knock: true });
            }
          }
        }
        if (e.y <= 0) {
          e.y = 0;
          e.state = 'down';
          e.t = 0;
          sfx.land();
          g.shake = 0.2;
          if (!e.partner) e.body.rotation.x = -1.5;
        }
      } else if (e.state === 'down') {
        if (!e.partner) e.body.rotation.x = -1.5;
        if (e.t > 1.0) {
          if (e.hp <= 0) {
            e.state = 'dead';
            e.t = 0;
            if (Math.random() < 0.5 || e.isBoss) this.enemySay(e, pick(e.isBoss ? ENEMY_LINES.bossKo : ENEMY_LINES.ko), 2);
            g.score += d.score;
            if (e.isBoss) this.bossDefeated(e);
          } else {
            e.state = 'walk';
            e.invuln = 0.6;
            e.cd = 0.8;
            if (!e.partner) e.body.rotation.x = 0;
            else this.enemyMotion(e, BM.fight, true);
          }
        }
      } else if (e.state === 'dead') {
        e.obj.visible = Math.floor(e.t * 12) % 2 === 0;
        if (e.t > 1.0) e.remove = true;
      }
      e.z = clamp(e.z, -2.2 * u, 2.2 * u);
      e.obj.position.set(e.x, e.y, e.z);
      e.obj.rotation.y = (e.rotBase || 0) + (e.facing > 0 ? Math.PI / 2 : -Math.PI / 2);
      if (e.partner) e.partner.update(dt, { lookTarget: null });
      if (e.state !== 'attack' && e.state !== 'walk' && e.state !== 'idle' && e.state !== 'enter') e.token = false;
    }
    for (const e of g.enemies.filter((x) => x.remove)) {
      if (e.partner) {
        e.partner.vrm.scene.visible = false;
        e.obj.visible = true;
        g.poolUsed.delete(e.partner);
      } else {
        g.root.remove(e.obj);
        e.obj.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
      }
    }
    g.enemies = g.enemies.filter((x) => !x.remove);
  }

  enemyAttack(e, kind) {
    const d = e.def;
    const A = { kind, t: 0, hit: false };
    if (kind === 'punch') Object.assign(A, { at: 0.35, dur: 0.75, dmg: d.dmg });
    else if (kind === 'heavy') Object.assign(A, { at: 0.5, dur: 1.0, dmg: d.dmg + 8 });
    else if (kind === 'dash') Object.assign(A, { at: 0.55, dur: 1.0, dmg: d.dmg + 2 });
    else Object.assign(A, { at: 0.35, dur: 0.9, dmg: 12 });
    e.atk = A;
    e.state = 'attack';
    e.facing = Math.sign(this.g.p.x - e.x) || e.facing;
    if (e.partner) {
      const m = kind === 'punch' ? FG.st_HP : kind === 'heavy' ? FG.st_HK : kind === 'dash' ? BM.dashkick : FG.fireball;
      this.enemyMotion(e, m, true);
    }
    if (e.isBoss && kind !== 'punch' && Math.random() < 0.4) this.enemySay(e, pick(['くらえっ！', 'これでも食らいな！', 'そらっ！']), 1.2);
  }

  enemyBall(e) {
    const g = this.g;
    const u = g.u;
    const pos = new THREE.Vector3(e.x + e.facing * 0.6 * u, 1.2 * u, e.z);
    const ball = this.ctx.fx.ball(pos, false);
    g.projectiles.push({ ball, x: pos.x, z: pos.z, vx: e.facing * 5.5 * u, t: 0 });
    sfx.fireball();
  }

  updateProjectiles(dt) {
    const g = this.g;
    const u = g.u;
    const p = g.p;
    g.projectiles = g.projectiles.filter((pr) => {
      pr.t += dt;
      pr.x += pr.vx * dt;
      pr.ball.obj.position.set(pr.x, 1.2 * u, pr.z);
      if (Math.abs(pr.x - p.x) < 0.5 * u && Math.abs(pr.z - p.z) < 0.5 * u && p.y < 1.2 * u && p.invuln <= 0 && !['down', 'dead'].includes(p.state)) {
        this.hurtPlayer(12, Math.sign(pr.vx), true);
        pr.ball.remove();
        return false;
      }
      if (pr.t > 3) {
        pr.ball.remove();
        return false;
      }
      return true;
    });
  }

  // procedural animation for the robots
  animWalk(e, dt, moving) {
    if (e.partner) {
      this.enemyMotion(e, moving ? M('walk') : BM.fight);
      return;
    }
    const P = e.parts;
    e.walkPh += dt * (moving ? 9 : 2);
    const sw = moving ? Math.sin(e.walkPh) * 0.6 : 0;
    P.legL.rotation.x = sw;
    P.legR.rotation.x = -sw;
    P.armL.rotation.x = -0.4 - sw * 0.5;
    P.armR.rotation.x = -0.4 + sw * 0.5;
    P.armL.rotation.z = 0.15;
    P.armR.rotation.z = -0.15;
    e.body.position.y = moving ? Math.abs(Math.cos(e.walkPh)) * 0.03 : Math.sin(e.walkPh) * 0.01;
    e.body.rotation.x = 0;
  }

  animAttack(e, A) {
    if (e.partner) return;
    const P = e.parts;
    const k = clamp01(A.t / A.at);
    const after = clamp01((A.t - A.at) / 0.15);
    if (A.kind === 'punch' || A.kind === 'heavy') {
      P.armR.rotation.x = -0.4 + 0.8 * k - 2.2 * after;
      P.torso.rotation.y = 0.4 * k - 0.6 * after;
    } else if (A.kind === 'dash') {
      P.legR.rotation.x = -1.5 * after;
      e.body.rotation.x = 0.2 * after;
    } else {
      P.armR.rotation.x = -1.6 * k;
      P.armL.rotation.x = -1.6 * k;
    }
    if (A.t >= A.dur - 0.05) {
      P.torso.rotation.y = 0;
      P.legR.rotation.x = 0;
    }
  }

  hurtPlayer(dmg, dir, heavy) {
    const g = this.g;
    const p = g.p;
    if (p.invuln > 0 || ['down', 'dead'].includes(p.state) || g.cleared) return;
    if (p.grab) {
      p.grab.state = 'walk';
      p.grab = null;
    }
    p.hp -= dmg;
    p.act = null;
    p.t = 0;
    p.pushV = dir * (heavy ? 3 : 1.5) * g.u;
    p.combo = 0;
    sfx.hit(heavy ? 2 : 1);
    this.ctx.fx.spark(new THREE.Vector3(p.x, p.y + 1.3 * g.u, p.z + 0.2 * g.u), 2, 'hit');
    $('bs-hurt').classList.remove('on');
    void $('bs-hurt').offsetWidth;
    $('bs-hurt').classList.add('on');
    if (p.weapon && heavy) this.dropWeapon(false);
    if (heavy || p.hp <= 0 || p.y > 0.1 * g.u) {
      p.state = 'down';
      p.y = 0;
      this.setPlayerMotion(BM.down, 0.06);
    } else {
      p.state = 'hurt';
      this.ctx.react('hit', 0.4);
    }
    if (g.sayCd <= 0 && Math.random() < 0.35) this.say(pick(LINES.hit), 1);
    this.renderHUD();
  }

  loseLife() {
    const g = this.g;
    const p = g.p;
    g.lives--;
    if (g.lives <= 0) {
      p.state = 'dead';
      p.t = 0;
      g.over = true;
      music.jingle('over', null);
      this.setPlayerMotion(BM.ko, 0.1);
      this.say('うぅ…もう動けない…', 2.4);
      $('bs-pad').hidden = true;
    } else {
      p.hp = 100;
      p.state = 'idle';
      p.invuln = 2.5;
      this.title('もう一回！');
      sfx.bell();
      // blast everyone away when you get back up
      for (const e of g.enemies) if (e.hp > 0 && Math.abs(e.x - p.x) < 3 * g.u && !e.isBoss) this.knockDown(e, Math.sign(e.x - p.x) || 1);
      this.setPlayerMotion(BM.fight, 0.15);
    }
    this.renderHUD();
  }

  bossDefeated(e) {
    const g = this.g;
    g.hitStop = 0.6;
    for (const o of g.enemies) if (o !== e && o.hp > 0) {
      o.hp = 0;
      this.knockDown(o, Math.sign(o.x - e.x) || 1);
    }
  }

  stageClear() {
    const g = this.g;
    if (g.cleared) return;
    g.cleared = true;
    music.jingle('clear', null);
    this.title('STAGE CLEAR!');
    this.setPlayerMotion(M('peace'), 0.2);
    this.say(pick(LINES.clear), 2);
    $('bs-pad').hidden = true;
    const bonus = g.p.hp * 50 + g.lives * 1000;
    g.score += bonus;
    const sv = this.loadSave();
    sv.cleared = Math.max(sv.cleared, g.stageIdx + 1);
    sv.best = Math.max(sv.best, g.score);
    this.storeSave(sv);
    setTimeout(() => this.g === g && this.showResult(true, bonus), 2600);
  }

  showResult(ok, bonus = 0) {
    const g = this.g;
    const last = g.stageIdx === BRAWL_STAGES.length - 1;
    $('bs-r-title').textContent = ok ? (last ? '🎉 ALL CLEAR! 🎉' : 'STAGE CLEAR') : 'GAME OVER';
    $('bs-r-score').textContent = g.score.toLocaleString();
    $('bs-r-info').textContent = ok ? `残り体力・残機ボーナス +${bonus.toLocaleString()}` : `${g.st.name}で力尽きた…`;
    $('bs-next').hidden = !ok || last;
    $('bs-again').textContent = ok ? 'もう一回' : 'コンティニュー';
    $('bs-result').hidden = false;
    if (!ok) {
      const sv = this.loadSave();
      sv.best = Math.max(sv.best, g.score);
      this.storeSave(sv);
    }
  }

  // ----- items -----
  breakDrum(d) {
    const g = this.g;
    d.broken = true;
    d.obj.visible = false;
    sfx.explode(0.6);
    this.ctx.fx.spark(new THREE.Vector3(d.x, 0.5 * g.u, d.z), 3, 'guard');
    const r = Math.random();
    const kind = r < 0.4 ? 'meat' : r < 0.65 ? 'apple' : r < 0.85 ? 'money' : 'pipe';
    this.addItem(kind, d.x, d.z);
  }

  addItem(kind, x, z) {
    const g = this.g;
    const m = itemMesh(kind, g.u);
    m.position.set(x, 0, z);
    g.root.add(m);
    g.items.push({ kind, x, z, obj: m, t: 0 });
  }

  removeItem(it) {
    const g = this.g;
    g.root.remove(it.obj);
    g.items = g.items.filter((i) => i !== it);
  }

  updateItems(dt) {
    const g = this.g;
    const u = g.u;
    const p = g.p;
    for (const it of g.items.slice()) {
      it.t += dt;
      it.obj.rotation.y += dt * 1.5;
      it.obj.children[0].position.y = 0.2 + Math.abs(Math.sin(it.t * 3)) * 0.06;
      if (it.kind === 'pipe') continue; // picked up with the attack button
      if (Math.abs(it.x - p.x) < 0.6 * u && Math.abs(it.z - p.z) < 0.5 * u && p.y < 0.3 * u && !['down', 'dead'].includes(p.state)) {
        this.removeItem(it);
        if (it.kind === 'money') {
          g.score += 1000;
          sfx.pickup();
          this.popMark(new THREE.Vector3(p.x, 2 * u, p.z), '+1000', 'gold');
        } else {
          const heal = it.kind === 'meat' ? 45 : 15;
          p.hp = Math.min(100, p.hp + heal);
          sfx.pickup();
          this.popMark(new THREE.Vector3(p.x, 2 * u, p.z), `+${heal}`, 'heal');
          if (g.sayCd <= 0) this.say(pick(LINES.item), 1.2);
        }
        this.renderHUD();
      }
    }
  }

  popMark(pos, text, cls) {
    const v = pos.clone().project(this.ctx.camera);
    const el = document.createElement('div');
    el.className = `bs-pop ${cls}`;
    el.textContent = text;
    el.style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
    el.style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
    document.body.append(el);
    setTimeout(() => el.remove(), 900);
  }

  // ----- camera -----
  updateCamera(dt) {
    const g = this.g;
    const u = g.u;
    const cam = this.ctx.camera;
    const portrait = window.innerHeight > window.innerWidth;
    const fov = portrait ? 52 : 40;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const hw = this.halfWidth();
    let want = g.p.x + g.p.facing * 0.8 * u;
    if (g.lockX != null) want = clamp(want, g.lockX - hw * 0.15, g.lockX + hw * 0.15);
    want = clamp(want, hw - 1 * u, g.st.length * u - hw + 1 * u);
    // the screen never scrolls back
    g.camX = Math.max(g.camX, g.camX + (want - g.camX) * (1 - Math.exp(-dt * 4)));
    const dist = this.camDist();
    const shake = g.hitStop > 0 ? rand(-0.04, 0.04) * u : 0;
    cam.position.set(g.camX + shake, (portrait ? 5.2 : 3.6) * u, dist);
    cam.lookAt(g.camX, (portrait ? 0.6 : 0.9) * u, -0.6 * u);
  }

  updateMarks() {
    const g = this.g;
    const box = $('bs-marks');
    const cam = this.ctx.camera;
    let i = 0;
    for (const e of g.enemies) {
      if (!(e.sayT > 0 && e.sayText)) continue;
      const v = new THREE.Vector3(e.x, e.y + 2.2 * g.u * (e.scale || 1), e.z).project(cam);
      let el = box.children[i];
      if (!el) {
        el = document.createElement('div');
        el.className = 'bs-talk';
        box.append(el);
      }
      el.textContent = e.sayText;
      el.classList.toggle('boss', !!e.isBoss);
      el.style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
      el.style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
      i++;
    }
    while (box.children.length > i) box.lastChild.remove();
  }
}
