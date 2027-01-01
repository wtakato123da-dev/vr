// 🎀 ポップな部屋（おさんぽ）：ドラマのセットみたいな、壁2面の広い部屋＋まわりのスタジオ。
//   🎮 ミニゲーム「ほしキャッチ」で ⭐コイン をあつめる → 🎁 ガチャで家具や置物をゲット → 🛋 もようがえ で好きな所に置く。
//   置いた物はぶつかる・乗れる・座れる（ソファ、ビーズクッション、トランポリンではねる…）。持ち物と配置は保存される。
import * as THREE from 'three';

const SAVE_KEY = 'vrmviewer.popRoom';
const GACHA_COST = 5;
const GAME_TIME = 45;
const FLOOR = 0.18; // セットの床（スタジオの床より一段高い）
// セットの床の広さ（ここに家具を置ける）
const SET = { x0: -6, x1: 6, z0: -4.5, z1: 4 };

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const glow = (color, i = 1) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: 0.5 });

function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
  }
  return t;
}
const dots = (base, dot, rep) =>
  canvasTex(
    128,
    128,
    (c, w, h) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      c.fillStyle = dot;
      for (const [x, y] of [
        [32, 32],
        [96, 96],
        [96, 32],
        [32, 96],
      ]) {
        c.beginPath();
        c.arc(x, y, 10, 0, Math.PI * 2);
        c.fill();
      }
    },
    rep,
  );
function heartShape(s = 1) {
  const h = new THREE.Shape();
  h.moveTo(0, -0.18 * s);
  h.bezierCurveTo(-0.3 * s, 0.02 * s, -0.18 * s, 0.24 * s, 0, 0.1 * s);
  h.bezierCurveTo(0.18 * s, 0.24 * s, 0.3 * s, 0.02 * s, 0, -0.18 * s);
  return h;
}
function starShape(r1 = 0.2, r2 = 0.09) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}

// ---------- ガチャで出る家具・置物 ----------
// 前（+z）を向いた形で作る。boxes / seats はその物の中心からの位置（床からの高さ）。
//   w, d: 床の上の大きさ（置くときのぶつかり判定）
//   seat の yaw は「物の向き」に足される（0 = 物の前を向いて座る）
//   bounce: 上に乗るとはねる
const part = (g, geo, mat, x, y, z) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  g.add(m);
  return m;
};
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const ITEMS = [
  {
    id: 'tv',
    name: 'テレビ',
    icon: '📺',
    w: 1.4,
    d: 0.5,
    weight: 6,
    build(g, fx) {
      part(g, B(1.4, 0.45, 0.5), std(0xffffff), 0, 0.225, 0);
      part(g, B(1.3, 0.78, 0.08), std(0x22242c, { roughness: 0.4 }), 0, 0.88, -0.05);
      const scr = part(g, new THREE.PlaneGeometry(1.2, 0.68), glow(0x66ccff, 0.9), 0, 0.88, -0.005);
      fx.push((t) => scr.material.emissive.setHSL((t * 0.08) % 1, 0.7, 0.55));
      part(g, B(0.2, 0.06, 0.2), std(0x22242c), 0, 0.48, -0.05);
      return { boxes: [[-0.7, 0.7, -0.25, 0.25, 0, 0.45], [-0.65, 0.65, -0.1, 0.0, 0.45, 1.27]] };
    },
  },
  {
    id: 'sofa',
    name: 'ソファ',
    icon: '🛋️',
    w: 1.9,
    d: 0.85,
    weight: 6,
    build(g) {
      const m = std(0xff8fbf, { roughness: 0.95 });
      part(g, B(1.9, 0.38, 0.85), m, 0, 0.19, 0);
      part(g, B(1.9, 0.5, 0.22), m, 0, 0.6, -0.32);
      for (const x of [-0.85, 0.85]) part(g, B(0.2, 0.28, 0.85), m, x, 0.52, 0);
      for (const x of [-0.42, 0.42]) part(g, B(0.78, 0.1, 0.6), std(0xffc2dc, { roughness: 1 }), x, 0.42, 0.08);
      return {
        boxes: [[-0.95, 0.95, -0.43, 0.43, 0, 0.45], [-0.95, 0.95, -0.43, -0.2, 0.45, 0.85]],
        seats: [
          [-0.42, 0.05, 0.47, 0],
          [0.42, 0.05, 0.47, 0],
        ],
      };
    },
  },
  {
    id: 'bear',
    name: 'おおきなくま',
    icon: '🧸',
    w: 0.8,
    d: 0.7,
    weight: 10,
    build(g) {
      const m = std(0xc8915a, { roughness: 1 });
      const l = std(0xf2d2b0, { roughness: 1 });
      part(g, new THREE.SphereGeometry(0.34, 18, 14), m, 0, 0.32, 0).scale.set(1, 0.95, 0.85);
      part(g, new THREE.SphereGeometry(0.2, 14, 10), l, 0, 0.3, 0.2).scale.set(1, 1.1, 0.5);
      part(g, new THREE.SphereGeometry(0.26, 18, 14), m, 0, 0.82, 0.02);
      for (const x of [-0.19, 0.19]) part(g, new THREE.SphereGeometry(0.09, 10, 8), m, x, 1.03, 0);
      part(g, new THREE.SphereGeometry(0.1, 12, 8), l, 0, 0.77, 0.22).scale.z = 0.6;
      for (const x of [-0.09, 0.09]) part(g, new THREE.SphereGeometry(0.025, 8, 6), std(0x111111), x, 0.88, 0.24);
      for (const x of [-0.3, 0.3]) part(g, new THREE.SphereGeometry(0.12, 10, 8), m, x, 0.42, 0.1);
      for (const x of [-0.18, 0.18]) part(g, new THREE.SphereGeometry(0.13, 10, 8), m, x, 0.1, 0.24);
      part(g, B(0.28, 0.08, 0.02), std(0xff4f8f), 0, 0.6, 0.22);
      return { boxes: [[-0.36, 0.36, -0.3, 0.32, 0, 1.0]] };
    },
  },
  {
    id: 'plant',
    name: '観葉植物',
    icon: '🪴',
    w: 0.6,
    d: 0.6,
    weight: 10,
    build(g) {
      part(g, new THREE.CylinderGeometry(0.24, 0.18, 0.42, 16), std(0xffe066), 0, 0.21, 0);
      const lm = std(0x3fae5a, { roughness: 0.9 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const leaf = part(g, new THREE.SphereGeometry(0.2, 10, 8), lm, Math.cos(a) * 0.16, 0.75 + (i % 3) * 0.18, Math.sin(a) * 0.16);
        leaf.scale.set(0.6, 1.4, 0.35);
        leaf.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5);
      }
      part(g, new THREE.SphereGeometry(0.2, 10, 8), lm, 0, 1.2, 0).scale.set(0.7, 1.2, 0.7);
      return { boxes: [[-0.25, 0.25, -0.25, 0.25, 0, 0.42]], noStar: true, tall: [[-0.2, 0.2, -0.2, 0.2, 0.42, 1.4]] };
    },
  },
  {
    id: 'lamp',
    name: 'フロアランプ',
    icon: '💡',
    w: 0.45,
    d: 0.45,
    weight: 10,
    build(g, fx, lights) {
      part(g, new THREE.CylinderGeometry(0.18, 0.2, 0.04, 16), std(0xffffff), 0, 0.02, 0);
      part(g, new THREE.CylinderGeometry(0.02, 0.02, 1.4, 8), std(0xffffff), 0, 0.72, 0);
      part(g, new THREE.CylinderGeometry(0.14, 0.24, 0.3, 18, 1, true), glow(0xfff0b0, 0.8), 0, 1.5, 0).material.side = THREE.DoubleSide;
      if (lights.n < 3) {
        lights.n++;
        const L = new THREE.PointLight(0xffe0a0, 2.2, 4.5, 1.6);
        L.position.set(0, 1.45, 0);
        g.add(L);
      }
      return { boxes: [[-0.15, 0.15, -0.15, 0.15, 0, 1.65]], noStar: true };
    },
  },
  {
    id: 'table',
    name: 'ローテーブル',
    icon: '☕',
    w: 1.1,
    d: 0.7,
    weight: 10,
    build(g) {
      part(g, B(1.1, 0.06, 0.7), std(0xffffff, { roughness: 0.4 }), 0, 0.37, 0);
      for (const [x, z] of [
        [-0.48, -0.28],
        [0.48, -0.28],
        [-0.48, 0.28],
        [0.48, 0.28],
      ])
        part(g, new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8), std(0xffa8cf), x, 0.17, z);
      part(g, new THREE.CylinderGeometry(0.05, 0.04, 0.1, 12), std(0x7ad8ff), 0.2, 0.45, 0.05);
      part(g, new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16), std(0xffe066), -0.2, 0.41, -0.05);
      return { boxes: [[-0.55, 0.55, -0.35, 0.35, 0, 0.4]] };
    },
  },
  {
    id: 'beanbag',
    name: 'ビーズクッション',
    icon: '🫘',
    w: 0.9,
    d: 0.9,
    weight: 10,
    build(g) {
      const m = std(0x9a7aff, { roughness: 1 });
      part(g, new THREE.SphereGeometry(0.45, 20, 14), m, 0, 0.22, 0).scale.set(1, 0.55, 1);
      part(g, new THREE.SphereGeometry(0.3, 16, 12), m, 0, 0.42, -0.28).scale.set(1.3, 0.9, 0.6);
      return { boxes: [[-0.42, 0.42, -0.42, 0.42, 0, 0.36]], seats: [[0, 0.05, 0.36, 0]] };
    },
  },
  {
    id: 'books',
    name: '本棚',
    icon: '📚',
    w: 1.0,
    d: 0.38,
    weight: 6,
    build(g) {
      const m = std(0xfff6ea);
      part(g, B(1.0, 1.8, 0.04), m, 0, 0.9, -0.17);
      for (const x of [-0.48, 0.48]) part(g, B(0.04, 1.8, 0.38), m, x, 0.9, 0);
      for (let r = 0; r < 5; r++) part(g, B(1.0, 0.04, 0.38), m, 0, 0.02 + r * 0.44, 0);
      const pal = [0xff7aa8, 0x7ad8ff, 0xffe066, 0xa8ff9a, 0xc9a8ff, 0xff9a5a];
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < 8; k++) {
          const h = 0.26 + ((r * 7 + k * 3) % 5) * 0.025;
          part(g, B(0.09, h, 0.26), std(pal[(r * 3 + k) % pal.length]), -0.38 + k * 0.108, 0.04 + r * 0.44 + h / 2, 0.02);
        }
      return { boxes: [[-0.5, 0.5, -0.19, 0.19, 0, 1.8]], noStar: true };
    },
  },
  {
    id: 'fish',
    name: '金魚ばち',
    icon: '🐟',
    w: 0.55,
    d: 0.55,
    weight: 6,
    build(g, fx) {
      part(g, B(0.5, 0.7, 0.5), std(0x7ad8ff), 0, 0.35, 0);
      part(g, new THREE.SphereGeometry(0.24, 20, 14), std(0xcfefff, { transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 0.92, 0);
      part(g, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 18), std(0x4fa8ff, { transparent: true, opacity: 0.5 }), 0, 0.9, 0);
      const f = new THREE.Group();
      f.position.y = 0.9;
      g.add(f);
      const fish = part(f, new THREE.SphereGeometry(0.05, 10, 8), glow(0xff6a2a, 0.3), 0.11, 0, 0);
      fish.scale.set(1.5, 0.8, 0.6);
      part(f, new THREE.ConeGeometry(0.04, 0.06, 6), glow(0xff6a2a, 0.3), 0.18, 0, 0).rotation.z = Math.PI / 2;
      fx.push((t) => (f.rotation.y = t * 0.9));
      return { boxes: [[-0.25, 0.25, -0.25, 0.25, 0, 1.15]], noStar: true };
    },
  },
  {
    id: 'robot',
    name: 'ロボットのおもちゃ',
    icon: '🤖',
    w: 0.6,
    d: 0.5,
    weight: 6,
    build(g, fx) {
      const m = std(0xd8dde8, { metalness: 0.5, roughness: 0.35 });
      part(g, B(0.4, 0.45, 0.3), m, 0, 0.5, 0);
      part(g, B(0.32, 0.26, 0.26), m, 0, 0.88, 0);
      const eyes = [-0.07, 0.07].map((x) => part(g, new THREE.SphereGeometry(0.035, 10, 8), glow(0x4fe0ff, 1.4), x, 0.9, 0.13));
      part(g, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), m, 0, 1.07, 0);
      const ant = part(g, new THREE.SphereGeometry(0.035, 10, 8), glow(0xff4f6a, 1.5), 0, 1.15, 0);
      for (const x of [-0.11, 0.11]) part(g, B(0.12, 0.28, 0.16), m, x, 0.14, 0);
      for (const x of [-0.27, 0.27]) part(g, B(0.1, 0.34, 0.12), m, x, 0.52, 0);
      part(g, B(0.16, 0.1, 0.02), glow(0xffe066, 0.8), 0, 0.55, 0.16);
      fx.push((t) => {
        const k = Math.sin(t * 3) > 0.92 ? 0.1 : 1;
        for (const e of eyes) e.scale.y = k;
        ant.material.emissiveIntensity = 0.8 + Math.sin(t * 5) * 0.7;
      });
      return { boxes: [[-0.3, 0.3, -0.2, 0.2, 0, 1.02]] };
    },
  },
  {
    id: 'neon',
    name: 'ハートのネオン',
    icon: '💖',
    w: 1.0,
    d: 0.3,
    weight: 4,
    build(g, fx) {
      part(g, B(0.9, 0.06, 0.3), std(0x2a2a34), 0, 0.03, 0);
      for (const x of [-0.35, 0.35]) part(g, new THREE.CylinderGeometry(0.015, 0.015, 1.0, 6), std(0x2a2a34), x, 0.5, -0.05);
      const hm = glow(0xff4fa3, 1.6);
      const geo = new THREE.ExtrudeGeometry(heartShape(2.2), { depth: 0.04, bevelEnabled: false });
      const h = part(g, geo, hm, 0, 1.1, -0.05);
      fx.push((t) => (hm.emissiveIntensity = Math.sin(t * 2.2) > -0.7 ? 1.6 : 0.2));
      h.scale.set(1, 1, 1);
      return { boxes: [[-0.45, 0.45, -0.15, 0.15, 0, 1.6]], noStar: true };
    },
  },
  {
    id: 'tramp',
    name: 'トランポリン',
    icon: '🤸',
    w: 1.3,
    d: 1.3,
    weight: 4,
    build(g, fx) {
      part(g, new THREE.TorusGeometry(0.6, 0.06, 8, 28), std(0x4fa8ff), 0, 0.34, 0).rotation.x = Math.PI / 2;
      const mat = part(g, new THREE.CircleGeometry(0.58, 28), std(0x2a2a3a, { roughness: 0.9 }), 0, 0.33, 0);
      mat.rotation.x = -Math.PI / 2;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        part(g, new THREE.CylinderGeometry(0.025, 0.025, 0.34, 6), std(0xcccccc, { metalness: 0.6 }), Math.cos(a) * 0.6, 0.17, Math.sin(a) * 0.6);
      }
      g.userData.mat = mat;
      return { boxes: [[-0.62, 0.62, -0.62, 0.62, 0, 0.36, 'bounce']] };
    },
  },
  {
    id: 'trophy',
    name: 'ほしのトロフィー',
    icon: '🏆',
    w: 0.6,
    d: 0.6,
    weight: 2,
    build(g, fx) {
      part(g, B(0.55, 0.6, 0.55), std(0x2a2a34, { roughness: 0.4 }), 0, 0.3, 0);
      const gold = std(0xffc93a, { metalness: 0.9, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.4 });
      part(g, new THREE.CylinderGeometry(0.1, 0.14, 0.1, 16), gold, 0, 0.65, 0);
      part(g, new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), gold, 0, 0.8, 0);
      const cup = part(g, new THREE.CylinderGeometry(0.17, 0.08, 0.24, 18), gold, 0, 1.0, 0);
      const st = part(g, new THREE.ExtrudeGeometry(starShape(0.13, 0.06), { depth: 0.03, bevelEnabled: false }), gold, 0, 1.28, 0);
      fx.push((t) => (st.rotation.y = t * 1.5));
      cup.scale.set(1, 1, 1);
      return { boxes: [[-0.28, 0.28, -0.28, 0.28, 0, 1.15]], noStar: true };
    },
  },
];
const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

// ---------- 保存 ----------
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (d && typeof d === 'object') return { coins: d.coins | 0, best: d.best | 0, inv: d.inv || {}, placed: Array.isArray(d.placed) ? d.placed.filter((p) => ITEM[p.id]) : [], pulls: d.pulls | 0 };
  } catch {
    /* ignore */
  }
  return { coins: 10, best: 0, inv: {}, placed: [], pulls: 0 }; // はじめてのおこづかい：ガチャ2回ぶん
}
function save(d) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  } catch {
    /* ignore */
  }
}

// ---------- 画面の部品 ----------
const CSS = `
#pr-hud{position:fixed;left:10px;top:calc(env(safe-area-inset-top) + 10px);z-index:8;display:flex;gap:6px;align-items:center;pointer-events:none}
#pr-hud span{color:#fff;font:800 14px sans-serif;text-shadow:0 1px 3px #000;background:rgba(40,20,40,.55);padding:6px 11px;border-radius:14px}
#pr-hud #pr-time{background:rgba(255,90,140,.8)}
#pr-hud [hidden]{display:none}
#pr-side{position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom) + 200px);z-index:7;display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none}
#pr-tools{display:flex;gap:8px;pointer-events:none}
#pr-side[hidden],#pr-hud[hidden]{display:none}
body:not(.in-stroll) #pr-side,body:not(.in-stroll) #pr-hud,body:not(.in-stroll) #pr-inv,body:not(.in-stroll) #pr-pop{display:none}
#pr-tools[hidden]{display:none}
#pr-tools button,#pr-act,#pr-deco{pointer-events:auto;touch-action:none;height:44px;border-radius:22px;padding:0 14px;border:2px solid rgba(255,255,255,.6);color:#fff;font:800 13px sans-serif;white-space:nowrap}
#pr-act{background:rgba(255,120,170,.88)}
#pr-act[hidden],#pr-deco[hidden]{display:none}
#pr-deco{background:rgba(120,110,230,.85)}
#pr-tools button{background:rgba(60,170,120,.9)}
#pr-tools button.no{background:rgba(120,120,130,.85)}
#pr-inv{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 160px);transform:translateX(-50%);z-index:9;width:min(560px,94vw);max-height:46vh;overflow:auto;background:rgba(255,246,252,.96);border-radius:18px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.35)}
#pr-inv[hidden]{display:none}
#pr-inv h3{margin:0 0 8px;font:800 15px sans-serif;color:#c0407a;display:flex;justify-content:space-between;align-items:center}
#pr-inv h3 button{border:0;background:#f0d0e0;border-radius:12px;padding:4px 10px;font:700 13px sans-serif}
#pr-inv .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
#pr-inv .it{border:2px solid #f5bcd6;background:#fff;border-radius:12px;padding:6px 4px;text-align:center;font:700 12px sans-serif;color:#553}
#pr-inv .it b{display:block;font-size:26px;line-height:1.2}
#pr-inv .it small{display:block;color:#a07;font-weight:600}
#pr-inv .it.none{opacity:.35}
#pr-inv p{margin:6px 0 0;font:600 12px sans-serif;color:#866}
#pr-pop{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%) scale(.6);z-index:10;opacity:0;pointer-events:none;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .25s;background:linear-gradient(#fff,#ffe6f2);border:3px solid #ff8fbf;border-radius:20px;padding:14px 26px;text-align:center;font:800 16px sans-serif;color:#c0407a;box-shadow:0 8px 30px rgba(0,0,0,.35)}
#pr-pop.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
#pr-pop b{display:block;font-size:54px;line-height:1.15}
`;
const $ = (id) => document.getElementById(id);

// ============================================================
export function popRoomMap(root, K) {
  // ---------- セット ----------
  const wood = canvasTex(
    256,
    256,
    (c, w, h) => {
      c.fillStyle = '#f4dcc2';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#e2c2a2';
      c.lineWidth = 3;
      for (let y = 0; y <= h; y += 32) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
        const off = (y / 32) % 2 ? 64 : 0;
        for (let x = off; x < w; x += 128) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + 32);
          c.stroke();
        }
      }
    },
    [6, 4.5],
  );
  const W = SET.x1 - SET.x0;
  const D = SET.z1 - SET.z0;
  const cx = (SET.x0 + SET.x1) / 2;
  const cz = (SET.z0 + SET.z1) / 2;
  // スタジオの床（暗いコンクリート）
  const studio = K.add(new THREE.PlaneGeometry(24, 20), std(0x3a3840, { roughness: 0.95 }), 1.5, 0.002, 1.5);
  studio.rotation.x = -Math.PI / 2;
  // セットの床（一段高い。段差として歩いて上がれる）
  K.block(cx, cz, W, D, FLOOR, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.6 }));
  K.boxes[K.boxes.length - 1].floor = true;
  K.deco(cx, SET.z1 + 0.02, W, 0.04, FLOOR, std(0x6a5040)); // 床の切り口
  K.deco(SET.x1 + 0.02, cz, 0.04, D, FLOOR, std(0x6a5040));
  // 壁2面（奥と左）。裏は木の骨組み
  const pinkWall = new THREE.MeshStandardMaterial({ map: dots('#ffc4dc', '#ffffff', [8, 3.5]), roughness: 0.9 });
  const mintWall = new THREE.MeshStandardMaterial({ map: dots('#bff0e0', '#fff6a8', [6, 3.5]), roughness: 0.9 });
  const WH = 3.4;
  K.block(cx, SET.z0 - 0.08, W + 0.16, 0.16, WH, pinkWall, 0);
  K.block(SET.x0 - 0.08, cz, 0.16, D, WH, mintWall, 0);
  const frameM = std(0xb08a60);
  for (let x = SET.x0 + 1; x < SET.x1; x += 2) K.deco(x, SET.z0 - 0.2, 0.08, 0.08, WH, frameM);
  K.deco(cx, SET.z0 - 0.2, W, 0.08, 0.08, frameM, WH - 0.1);
  // 壁の上のへり（白い見切り）
  K.deco(cx, SET.z0 + 0.02, W, 0.06, 0.12, std(0xffffff), WH - 0.12);
  K.deco(SET.x0 + 0.02, cz, 0.06, D, 0.12, std(0xffffff), WH - 0.12);
  // 窓（奥の壁）＋カーテン
  const sky = canvasTex(128, 128, (c, w, h) => {
    const grd = c.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#5fb8ff');
    grd.addColorStop(1, '#cdeeff');
    c.fillStyle = grd;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff';
    for (const [x, y, r] of [
      [30, 70, 14],
      [46, 64, 18],
      [64, 72, 12],
      [96, 40, 10],
      [108, 36, 13],
    ]) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  const white = std(0xffffff, { roughness: 0.5 });
  K.add(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: sky }), 0.6, 1.9, SET.z0 + 0.005);
  for (const y of [1.28, 2.52]) K.add(B(1.95, 0.08, 0.1), white, 0.6, y, SET.z0 + 0.03);
  for (const x of [-0.35, 0.6, 1.55]) K.add(B(0.07, 1.25, 0.08), white, x, 1.9, SET.z0 + 0.03);
  for (const x of [-0.55, 1.75]) K.add(B(0.36, 1.7, 0.06), std(0xff8fc0, { roughness: 0.95 }), x, 1.85, SET.z0 + 0.07);
  // ハートのガーランド
  const heartGeo = new THREE.ExtrudeGeometry(heartShape(), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  const pal = [0xff7aa8, 0x7ad8ff, 0xffe066, 0xa8ff9a, 0xc9a8ff];
  for (let i = 0; i < 16; i++) {
    const x = -5.4 + i * 0.72;
    const hm = K.add(heartGeo, std(pal[i % pal.length], { roughness: 0.6 }), x, 3.0 - Math.sin(((i % 8) / 7) * Math.PI) * 0.3, SET.z0 + 0.06);
    hm.scale.setScalar(0.6);
  }
  // 左の壁の星
  const starGeo = new THREE.ShapeGeometry(starShape(0.16, 0.07));
  for (let i = 0; i < 9; i++) {
    const s = K.add(starGeo, new THREE.MeshBasicMaterial({ color: 0xfff27a }), SET.x0 + 0.01, 2.3 + ((i * 37) % 9) * 0.1, -3.6 + i * 0.85);
    s.rotation.y = Math.PI / 2;
  }
  // ベッド（奥の左すみ）＋ハートのまくら
  K.block(-5.1, -3.35, 1.6, 2.2, 0.42, std(0xffffff), FLOOR);
  K.deco(-5.1, -3.0, 1.62, 1.5, 0.12, std(0xc9a8ff, { roughness: 0.95 }), FLOOR + 0.42);
  K.solid(-5.9, -4.3, -4.45, -2.25, FLOOR, FLOOR + 0.54);
  K.deco(-5.1, -4.42, 1.6, 0.08, 0.9, std(0xffffff), FLOOR);
  const pillow = K.add(heartGeo, std(0xff5fa2, { roughness: 0.6 }), -5.1, FLOOR + 0.72, -4.2);
  pillow.rotation.x = -0.25;
  // ロフト（左の壁ぞい）：階段でのぼれる。下はくぐれる
  const LOFT = { x0: -6, x1: -3.9, z0: -1.6, z1: 1.2, y: 2.05 };
  const loftM = std(0xffffff, { roughness: 0.6 });
  K.block((LOFT.x0 + LOFT.x1) / 2, (LOFT.z0 + LOFT.z1) / 2, LOFT.x1 - LOFT.x0, LOFT.z1 - LOFT.z0, 0.12, std(0xffe3a8), LOFT.y - 0.12);
  for (const [x, z] of [
    [LOFT.x1 - 0.06, LOFT.z0 + 0.06],
    [LOFT.x1 - 0.06, LOFT.z1 - 0.06],
  ])
    K.block(x, z, 0.1, 0.1, LOFT.y - 0.12 - FLOOR, loftM, FLOOR);
  const loftRail = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    for (const y of [0.45, 0.9]) {
      const bar = K.add(B(len, 0.05, 0.05), std(0xff8fbf), (ax + bx) / 2, LOFT.y + y, (az + bz) / 2);
      bar.rotation.y = -Math.atan2(bz - az, bx - ax);
    }
    const n = Math.max(2, Math.round(len / 0.35));
    for (let i = 0; i <= n; i++) K.add(B(0.035, 0.9, 0.035), loftM, ax + ((bx - ax) * i) / n, LOFT.y + 0.45, az + ((bz - az) * i) / n);
    K.solid(Math.min(ax, bx) - 0.06, Math.max(ax, bx) + 0.06, Math.min(az, bz) - 0.06, Math.max(az, bz) + 0.06, LOFT.y, LOFT.y + 1.6);
  };
  loftRail(LOFT.x1, LOFT.z0, LOFT.x1, LOFT.z1);
  loftRail(LOFT.x0, LOFT.z0, LOFT.x1, LOFT.z0);
  loftRail(-4.95, LOFT.z1, LOFT.x1, LOFT.z1);
  // 階段（ロフトの手前から、奥へ向かってのぼる）
  const NS = 7;
  for (let i = 0; i < NS; i++) {
    const za = LOFT.z1 + (NS - i - 1) * 0.3;
    const top = FLOOR + ((LOFT.y - FLOOR) * (i + 1)) / NS;
    K.block(-5.47, za + 0.15, 1.05, 0.3, top - FLOOR, std(i % 2 ? 0xffc2dc : 0xffe3a8), FLOOR);
  }
  // ロフトの上：ふとんと、ぬいぐるみ
  K.deco(-5.2, -0.5, 1.2, 1.6, 0.12, std(0xa8e0ff, { roughness: 1 }), LOFT.y);
  K.add(new THREE.SphereGeometry(0.16, 12, 10), std(0xfff0a0, { roughness: 1 }), -5.5, LOFT.y + 0.25, -1.2);
  // 棚（奥の右）
  K.block(3.2, -4.25, 1.6, 0.45, 1.5, std(0xffffff), FLOOR);
  K.boxes[K.boxes.length - 1].noStar = true;
  for (let r = 0; r < 3; r++)
    for (let k = 0; k < 4; k++) K.deco(2.62 + k * 0.38, -4.15, 0.3, 0.25, 0.3, std(pal[(r + k) % pal.length]), FLOOR + 0.08 + r * 0.48);
  // まるいラグ
  const rug = K.add(new THREE.CircleGeometry(1.6, 40), std(0xfff1a8, { roughness: 1 }), 0.4, FLOOR + 0.005, -0.6);
  rug.rotation.x = -Math.PI / 2;
  const ring = K.add(new THREE.RingGeometry(1.25, 1.4, 40), new THREE.MeshBasicMaterial({ color: 0xffa8cf }), 0.4, FLOOR + 0.008, -0.6);
  ring.rotation.x = -Math.PI / 2;

  // ---------- ゲーム機とガチャ（奥の壁ぞい、右） ----------
  const ARCADE = { x: -2.4, z: -3.95 };
  const GACHA = { x: 5.1, z: -3.95 };
  {
    const a = ARCADE;
    K.block(a.x, a.z, 0.9, 0.75, 1.75, std(0x5a3aa8), FLOOR);
    K.boxes[K.boxes.length - 1].noStar = true;
    K.deco(a.x, a.z + 0.4, 0.78, 0.04, 0.58, glow(0x2a1a4a, 0.4), FLOOR + 1.0);
    const scr = K.add(new THREE.PlaneGeometry(0.66, 0.46), new THREE.MeshBasicMaterial({ map: canvasTex(128, 96, (c, w, h) => {
      c.fillStyle = '#1a0f33';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffe066';
      c.font = 'bold 18px sans-serif';
      c.textAlign = 'center';
      c.fillText('ほしキャッチ', w / 2, 40);
      c.fillStyle = '#ff8fbf';
      c.font = 'bold 14px sans-serif';
      c.fillText('★ PLAY ★', w / 2, 70);
    }) }), a.x, FLOOR + 1.3, a.z + 0.43);
    scr.userData.k = 1;
    K.deco(a.x, a.z + 0.45, 0.86, 0.3, 0.08, std(0x2a2a34), FLOOR + 0.9);
    K.add(new THREE.SphereGeometry(0.045, 10, 8), glow(0xff3a5a, 0.8), a.x - 0.18, FLOOR + 1.0, a.z + 0.52);
    for (const x of [0.05, 0.18]) K.add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), glow(x > 0.1 ? 0x3ad8ff : 0xffe066, 0.8), a.x + x, FLOOR + 0.99, a.z + 0.52);
    K.deco(a.x, a.z + 0.36, 0.9, 0.06, 0.2, glow(0xff8fbf, 1.2), FLOOR + 1.62);
  }
  let gachaKnob = null;
  {
    const a = GACHA;
    const red = std(0xff4f6a, { roughness: 0.4 });
    K.block(a.x, a.z, 0.8, 0.7, 0.75, red, FLOOR);
    K.solid(a.x - 0.4, a.x + 0.4, a.z - 0.35, a.z + 0.35, FLOOR + 0.75, FLOOR + 1.6);
    K.boxes[K.boxes.length - 1].noStar = true;
    K.boxes[K.boxes.length - 2].noStar = true;
    K.add(new THREE.SphereGeometry(0.36, 22, 16), std(0xeaf8ff, { transparent: true, opacity: 0.4, roughness: 0.05 }), a.x, FLOOR + 1.1, a.z);
    for (let i = 0; i < 12; i++) {
      const th = i * 2.4;
      K.add(new THREE.SphereGeometry(0.075, 10, 8), std(pal[i % pal.length], { roughness: 0.3 }), a.x + Math.cos(th) * 0.18 * ((i % 3) / 2 + 0.3), FLOOR + 0.86 + (i % 4) * 0.08, a.z + Math.sin(th) * 0.18 * ((i % 3) / 2 + 0.3));
    }
    K.add(new THREE.CylinderGeometry(0.12, 0.34, 0.1, 20), red, a.x, FLOOR + 1.5, a.z);
    gachaKnob = K.add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16), std(0xffffff), a.x, FLOOR + 0.5, a.z + 0.37);
    gachaKnob.rotation.x = Math.PI / 2;
    K.deco(a.x, a.z + 0.36, 0.3, 0.02, 0.14, std(0x2a2a34), FLOOR + 0.16);
    K.deco(a.x, a.z + 0.36, 0.7, 0.02, 0.12, glow(0xffe066, 0.7), FLOOR + 0.6);
  }

  // ---------- スタジオ（セットのまわり） ----------
  const dark = std(0x1c1c22, { metalness: 0.5, roughness: 0.5 });
  // 照明スタンド
  const lamps = [
    [7.6, -3.2],
    [7.6, 3.2],
    [-3, 6.2],
    [3.5, 6.2],
  ];
  for (const [x, z] of lamps) {
    K.block(x, z, 0.16, 0.16, 2.6, dark);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = K.add(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), dark, x + Math.cos(a) * 0.25, 0.32, z + Math.sin(a) * 0.25);
      leg.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
    }
    const head = K.add(new THREE.CylinderGeometry(0.22, 0.3, 0.4, 16, 1, true), dark, x, 2.7, z);
    head.material.side = THREE.DoubleSide;
    head.lookAt(cx, 1, cz);
    head.rotateX(Math.PI / 2);
    const bulb = K.add(new THREE.CircleGeometry(0.26, 18), glow(0xfff4dc, 2), x, 2.7, z);
    bulb.lookAt(cx, 1, cz);
  }
  const key = new THREE.SpotLight(0xfff0e0, 14, 20, 0.7, 0.6, 1.4);
  key.position.set(7.6, 2.8, 3.2);
  key.target.position.set(-1, 0.8, -1.5);
  root.add(key, key.target);
  const fill = new THREE.SpotLight(0xffe0f0, 9, 20, 0.8, 0.7, 1.4);
  fill.position.set(-3, 2.8, 6.2);
  fill.target.position.set(0, 0.8, -1.5);
  root.add(fill, fill.target);
  // カメラ（三脚）と、監督のいす（座れる）
  {
    const x = 5.6;
    const z = 5.2;
    K.block(x, z, 0.5, 0.5, 1.1, dark, 0, true);
    K.deco(x, z, 0.5, 0.9, 0.45, std(0x2a2a30), 1.1);
    const lens = K.add(new THREE.CylinderGeometry(0.13, 0.15, 0.3, 16), dark, x - 0.0, 1.32, z - 0.55);
    lens.rotation.x = Math.PI / 2;
    K.add(new THREE.SphereGeometry(0.04, 8, 6), glow(0xff2a2a, 1.6), x + 0.2, 1.6, z - 0.3);
    const cam = K.boxes[K.boxes.length - 1];
    cam.noStar = true;
  }
  {
    const x = 2.4;
    const z = 5.6;
    const canvas = std(0x2a2a30);
    const frame = std(0x8a6a4a);
    K.deco(x, z, 0.6, 0.5, 0.05, canvas, 0.6);
    K.deco(x, z - 0.24, 0.6, 0.04, 0.3, canvas, 0.85);
    for (const dx of [-0.28, 0.28]) {
      K.deco(x + dx, z, 0.04, 0.5, 0.6, frame);
      K.deco(x + dx, z - 0.24, 0.04, 0.04, 1.15, frame);
    }
    K.solid(x - 0.32, x + 0.32, z - 0.27, z + 0.25, 0, 0.62);
    K.seats.push({ x, z, y: 0.65, yaw: Math.PI }); // セットを見る向き
  }
  // ON AIR のランプ
  K.add(new THREE.PlaneGeometry(1.1, 0.36), new THREE.MeshBasicMaterial({ map: canvasTex(128, 42, (c, w, h) => {
    c.fillStyle = '#300';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ff3a3a';
    c.font = 'bold 28px sans-serif';
    c.textAlign = 'center';
    c.fillText('ON AIR', w / 2, 31);
  }) }), 3.2, 3.25, SET.z0 + 0.02);
  // ケーブル
  for (let i = 0; i < 3; i++) {
    const cab = K.add(new THREE.TorusGeometry(0.6 + i * 0.12, 0.012, 4, 24, Math.PI * 1.3), std(0x111111), 6.8, 0.012, 1 + i * 0.5);
    cab.rotation.x = -Math.PI / 2;
  }
  // ビーズクッションのかわりの、まるいクッション（はじめからある席）
  for (const [x, z, c] of [
    [-0.4, 0.6, 0xff9ec7],
    [1.3, 0.6, 0x9ee6ff],
  ]) {
    const cu = K.add(new THREE.CylinderGeometry(0.32, 0.34, 0.2, 20), std(c, { roughness: 1 }), x, FLOOR + 0.1, z);
    cu.userData.k = 1;
    K.solid(x - 0.3, x + 0.3, z - 0.3, z + 0.3, FLOOR, FLOOR + 0.2);
    K.seats.push({ x, z, y: FLOOR + 0.22, yaw: Math.PI });
  }

  // ============================================================
  // ここから、あそび（ミニゲーム・ガチャ・もようがえ）
  const data = load();
  const fx = []; // 置いた物のアニメ
  const lights = { n: 0 };
  const placed = []; // { rec, group, boxes, seats }
  let st = null; // stroll
  let mode = 'walk'; // walk | place | game
  let ghost = null;
  let act = null; // いま近くにある「調べる」もの
  const game = { t: 0, score: 0, stars: [] };
  const starGeoX = new THREE.ExtrudeGeometry(starShape(0.2, 0.09), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
  starGeoX.center();
  const starM = glow(0xffd84a, 1.1);
  const goldM = glow(0xff9a2a, 1.6);
  let popT = null;
  let time = 0;

  const rotBox = (b, r) => {
    // 90°ごとに回す（+z が前）
    let [x0, x1, z0, z1] = b;
    for (let i = 0; i < ((r % 4) + 4) % 4; i++) [x0, x1, z0, z1] = [z0, z1, -x1, -x0];
    return [x0, x1, z0, z1];
  };
  const rotPt = (x, z, r) => {
    for (let i = 0; i < ((r % 4) + 4) % 4; i++) [x, z] = [z, -x];
    return [x, z];
  };
  function buildItem(id) {
    const def = ITEM[id];
    const g = new THREE.Group();
    const info = def.build(g, fx, lights) || {};
    return { g, info };
  }
  function footprint(id, x, z, r) {
    const def = ITEM[id];
    const odd = r % 2 !== 0;
    const hw = (odd ? def.d : def.w) / 2;
    const hd = (odd ? def.w : def.d) / 2;
    return { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd };
  }
  function addPlaced(rec, doSave = true) {
    const { g, info } = buildItem(rec.id);
    g.position.set(rec.x, FLOOR, rec.z);
    g.rotation.y = (rec.r * Math.PI) / 2;
    root.add(g);
    const boxes = [];
    for (const b of info.boxes || []) {
      const [x0, x1, z0, z1] = rotBox(b, rec.r);
      const box = { x0: rec.x + x0, x1: rec.x + x1, z0: rec.z + z0, z1: rec.z + z1, y0: FLOOR + b[4], y1: FLOOR + b[5], item: rec };
      if (b[6] === 'bounce') box.bounce = true;
      if (info.noStar) box.noStar = true;
      boxes.push(box);
    }
    for (const b of info.tall || []) {
      const [x0, x1, z0, z1] = rotBox(b, rec.r);
      boxes.push({ x0: rec.x + x0, x1: rec.x + x1, z0: rec.z + z0, z1: rec.z + z1, y0: FLOOR + b[4], y1: FLOOR + b[5], item: rec, noStar: true });
    }
    const seats = (info.seats || []).map(([sx, sz, sy, syaw]) => {
      const [px, pz] = rotPt(sx, sz, rec.r);
      return { x: rec.x + px, z: rec.z + pz, y: FLOOR + sy, yaw: (rec.r * Math.PI) / 2 + syaw, item: rec };
    });
    MAP.boxes.push(...boxes);
    MAP.seats.push(...seats);
    placed.push({ rec, group: g, boxes, seats });
    if (doSave) save(data);
  }
  function removePlaced(p) {
    root.remove(p.group);
    p.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.isLight) lights.n = Math.max(0, lights.n - 1);
    });
    // 配列はおさんぽ側と共有しているので、その場で取りのぞく
    for (const b of p.boxes) MAP.boxes.splice(MAP.boxes.indexOf(b), 1);
    for (const s of p.seats) MAP.seats.splice(MAP.seats.indexOf(s), 1);
    placed.splice(placed.indexOf(p), 1);
    data.placed = data.placed.filter((r) => r !== p.rec);
    save(data);
  }
  const owned = (id) => (data.inv[id] | 0) - data.placed.filter((p) => p.id === id).length;

  // ---------- 画面 ----------
  function buildUI() {
    if (!$('pr-style')) {
      const s = document.createElement('style');
      s.id = 'pr-style';
      s.textContent = CSS;
      document.head.append(s);
    }
    const hud = document.createElement('div');
    hud.id = 'pr-hud';
    hud.innerHTML = '<span id="pr-coin"></span><span id="pr-time" hidden></span>';
    document.body.append(hud);
    const btns = document.createElement('div');
    btns.id = 'pr-side';
    document.body.append(btns);
    const tools = document.createElement('div');
    tools.id = 'pr-tools';
    tools.hidden = true;
    tools.innerHTML = '<button id="pr-rot">↻ 回す</button><button id="pr-ok">✅ 置く</button><button id="pr-no" class="no">✖ やめる</button>';
    const actB = document.createElement('button');
    actB.id = 'pr-act';
    actB.hidden = true;
    const deco = document.createElement('button');
    deco.id = 'pr-deco';
    deco.textContent = '🛋 もようがえ';
    btns.prepend(tools, actB, deco);
    const inv = document.createElement('div');
    inv.id = 'pr-inv';
    inv.hidden = true;
    document.body.append(inv);
    const pop = document.createElement('div');
    pop.id = 'pr-pop';
    document.body.append(pop);
    const tap = (el, fn) =>
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        fn();
      });
    tap($('pr-rot'), () => rotateGhost());
    tap($('pr-ok'), () => confirmPlace());
    tap($('pr-no'), () => cancelPlace());
    tap(actB, () => doAct());
    tap(deco, () => toggleInv());
    inv.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  function removeUI() {
    for (const id of ['pr-hud', 'pr-side', 'pr-inv', 'pr-pop']) {
      const el = $(id);
      if (el) el.remove();
    }
  }
  const coinText = () => {
    const el = $('pr-coin');
    if (el) el.textContent = `⭐ ${data.coins}`;
  };
  function pop(icon, text, ms = 1800) {
    const el = $('pr-pop');
    if (!el) return;
    el.innerHTML = `<b>${icon}</b>${text}`;
    el.classList.add('on');
    clearTimeout(popT);
    popT = setTimeout(() => el.classList.remove('on'), ms);
  }
  function toggleInv(force) {
    const el = $('pr-inv');
    if (!el) return;
    const show = force != null ? force : el.hidden;
    if (show && mode !== 'walk') return;
    el.hidden = !show;
    if (!show) return;
    const rows = ITEMS.map((it) => {
      const n = owned(it.id);
      const have = data.inv[it.id] | 0;
      return `<div class="it ${n > 0 ? '' : 'none'}" data-id="${it.id}"><b>${have ? it.icon : '❔'}</b>${have ? it.name : '？？？'}<small>${have ? `のこり ${n}` : 'まだ'}</small></div>`;
    }).join('');
    const got = ITEMS.filter((it) => data.inv[it.id]).length;
    el.innerHTML = `<h3>🛋 もようがえ（${got}/${ITEMS.length} しゅるい）<button id="pr-inv-x">とじる</button></h3><div class="grid">${rows}</div><p>えらぶと、キャラの前に置けるよ。置いた物の近くで「📦 しまう」でもどせる。<br>⭐コインは 🎮ほしキャッチ で、家具は 🎁ガチャ（⭐${GACHA_COST}）でゲット</p>`;
    $('pr-inv-x').addEventListener('click', () => toggleInv(false));
    el.querySelectorAll('.it').forEach((d) =>
      d.addEventListener('click', () => {
        if (owned(d.dataset.id) > 0) startPlace(d.dataset.id);
      }),
    );
  }

  // ---------- もようがえ ----------
  const ghostOk = new THREE.MeshBasicMaterial({ color: 0x5aff9a, transparent: true, opacity: 0.45, depthWrite: false });
  const ghostNg = new THREE.MeshBasicMaterial({ color: 0xff5a6a, transparent: true, opacity: 0.45, depthWrite: false });
  function startPlace(id) {
    toggleInv(false);
    mode = 'place';
    const nFx = fx.length;
    const nL = lights.n;
    const { g } = buildItem(id);
    fx.length = nFx; // 仮の物のアニメと明かりは使わない
    lights.n = nL;
    const tmp = [];
    g.traverse((o) => {
      if (o.isLight) tmp.push(o);
      if (o.isMesh) {
        if (o.material && o.material.map) o.material.map.dispose();
        o.material.dispose();
        o.material = ghostOk;
      }
    });
    tmp.forEach((l) => l.parent.remove(l));
    root.add(g);
    const yaw = st.g.yaw + Math.PI;
    ghost = { id, g, r: ((Math.round(yaw / (Math.PI / 2)) % 4) + 4) % 4, ok: false, x: 0, z: 0 };
    $('pr-tools').hidden = false;
    $('pr-deco').hidden = true;
    updateGhost();
  }
  function updateGhost() {
    if (!ghost) return;
    const g = st.g;
    const def = ITEM[ghost.id];
    const odd = ghost.r % 2 !== 0;
    const depth = (odd ? def.w : def.d) / 2;
    const ahead = 0.45 + depth + 0.15;
    const snap = (v) => Math.round(v / 0.25) * 0.25;
    ghost.x = snap(g.pos.x + Math.sin(g.yaw) * ahead);
    ghost.z = snap(g.pos.z + Math.cos(g.yaw) * ahead);
    ghost.g.position.set(ghost.x, FLOOR + 0.01, ghost.z);
    ghost.g.rotation.y = (ghost.r * Math.PI) / 2;
    const f = footprint(ghost.id, ghost.x, ghost.z, ghost.r);
    let ok = f.x0 >= SET.x0 && f.x1 <= SET.x1 && f.z0 >= SET.z0 && f.z1 <= SET.z1;
    if (ok)
      for (const b of MAP.boxes) {
        if (b.floor || b.y0 > FLOOR + 1.6) continue;
        if (f.x0 < b.x1 - 0.01 && f.x1 > b.x0 + 0.01 && f.z0 < b.z1 - 0.01 && f.z1 > b.z0 + 0.01) {
          ok = false;
          break;
        }
      }
    // キャラの足もとには置けない
    if (ok && g.pos.x > f.x0 - g.r && g.pos.x < f.x1 + g.r && g.pos.z > f.z0 - g.r && g.pos.z < f.z1 + g.r) ok = false;
    if (ok !== ghost.ok) {
      ghost.ok = ok;
      ghost.g.traverse((o) => o.isMesh && (o.material = ok ? ghostOk : ghostNg));
      $('pr-ok').classList.toggle('no', !ok);
    }
  }
  function rotateGhost() {
    if (!ghost) return;
    ghost.r = (ghost.r + 1) % 4;
    updateGhost();
  }
  function endPlace() {
    if (ghost) {
      root.remove(ghost.g);
      ghost.g.traverse((o) => o.geometry && o.geometry.dispose());
      ghost = null;
    }
    mode = 'walk';
    const t = $('pr-tools');
    if (t) t.hidden = true;
    const d = $('pr-deco');
    if (d) d.hidden = false;
  }
  function confirmPlace() {
    if (!ghost) return;
    updateGhost();
    if (!ghost.ok) return pop('🙅', 'ここには置けないよ', 1100);
    const rec = { id: ghost.id, x: ghost.x, z: ghost.z, r: ghost.r };
    const def = ITEM[ghost.id];
    endPlace();
    data.placed.push(rec);
    addPlaced(rec);
    pop(def.icon, `${def.name}を置いたよ`, 1100);
  }
  function cancelPlace() {
    endPlace();
  }

  // ---------- ガチャ ----------
  function pullGacha() {
    if (data.coins < GACHA_COST) return pop('🪙', `⭐が ${GACHA_COST} こ いるよ<br><small>🎮ほしキャッチ であつめよう</small>`, 1800);
    data.coins -= GACHA_COST;
    data.pulls++;
    // まだ持っていない物が、少し出やすい
    const w = ITEMS.map((it) => it.weight * (data.inv[it.id] ? 1 : 1.8));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    let pick = ITEMS[0];
    for (let i = 0; i < ITEMS.length; i++) {
      r -= w[i];
      if (r <= 0) {
        pick = ITEMS[i];
        break;
      }
    }
    const isNew = !data.inv[pick.id];
    data.inv[pick.id] = (data.inv[pick.id] | 0) + 1;
    save(data);
    coinText();
    spin = 1;
    pop(pick.icon, `${pick.name}${isNew ? '<br><small>🆕 はじめて！</small>' : ''}<br><small>「🛋 もようがえ」で置けるよ</small>`, 2400);
    return pick.id;
  }
  let spin = 0;

  // ---------- ミニゲーム「ほしキャッチ」 ----------
  function starSpots() {
    const spots = [];
    for (const b of MAP.boxes) {
      if (b.floor || b.noStar || b.y1 > 2.2 || b.y1 < FLOOR + 0.2) continue;
      if ((b.x1 - b.x0) * (b.z1 - b.z0) < 0.12) continue;
      if (b.x0 < SET.x0 - 0.5 || b.x1 > SET.x1 + 0.5 || b.z1 > SET.z1 + 0.5) continue;
      spots.push({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, y: b.y1 });
    }
    return spots;
  }
  function spawnStar() {
    const tops = starSpots();
    let p;
    for (let tries = 0; tries < 12; tries++) {
      if (tops.length && Math.random() < 0.45) p = { ...tops[(Math.random() * tops.length) | 0] };
      else {
        const x = SET.x0 + 0.6 + Math.random() * (SET.x1 - SET.x0 - 1.2);
        const z = SET.z0 + 0.6 + Math.random() * (SET.z1 - SET.z0 - 1.0);
        p = { x, z, y: st.groundAt(x, z, FLOOR + 0.05) };
        // 物の中はだめ
        if (p.y > FLOOR + 0.01) continue;
        if (MAP.boxes.some((b) => !b.floor && x > b.x0 - 0.2 && x < b.x1 + 0.2 && z > b.z0 - 0.2 && z < b.z1 + 0.2 && b.y0 < FLOOR + 1.5)) continue;
      }
      if (game.stars.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < 1.2)) continue;
      if (Math.hypot(st.g.pos.x - p.x, st.g.pos.z - p.z) < 1.5) continue;
      break;
    }
    const gold = Math.random() < 0.15;
    const m = new THREE.Mesh(starGeoX, gold ? goldM : starM);
    m.position.set(p.x, p.y + 0.55, p.z);
    if (gold) m.scale.setScalar(1.35);
    root.add(m);
    game.stars.push({ ...p, m, gold, t: 0 });
  }
  function startGame() {
    toggleInv(false);
    mode = 'game';
    game.t = GAME_TIME;
    game.score = 0;
    for (let i = 0; i < 3; i++) spawnStar();
    $('pr-time').hidden = false;
    $('pr-deco').hidden = true;
    pop('🎮', `ほしキャッチ！<br><small>${GAME_TIME}秒で、星をたくさんとってね（金の星は ⭐3）</small>`, 2200);
  }
  function endGame() {
    for (const s of game.stars) root.remove(s.m);
    game.stars.length = 0;
    mode = 'walk';
    const el = $('pr-time');
    if (el) el.hidden = true;
    const d = $('pr-deco');
    if (d) d.hidden = false;
    data.coins += game.score;
    const best = game.score > data.best;
    if (best) data.best = game.score;
    save(data);
    coinText();
    pop('⭐', `${game.score} こ ゲット！${best ? '<br><small>🏅 ベスト記録</small>' : `<br><small>ベスト ${data.best}</small>`}`, 2400);
  }

  // ---------- 調べる ----------
  function findAct() {
    const g = st.g;
    if (mode !== 'walk' || g.seat || g.air) return null;
    const near = (p, r) => Math.hypot(p.x - g.pos.x, p.z - g.pos.z) < r;
    if (near({ x: ARCADE.x, z: ARCADE.z + 0.4 }, 1.2)) return { k: 'game', label: `🎮 ほしキャッチ（ベスト ${data.best}）` };
    if (near({ x: GACHA.x, z: GACHA.z + 0.4 }, 1.2)) return { k: 'gacha', label: `🎁 ガチャ（⭐${GACHA_COST}）` };
    let best = null;
    let bd = 0.8;
    for (const p of placed) {
      const f = footprint(p.rec.id, p.rec.x, p.rec.z, p.rec.r);
      const dx = Math.max(f.x0 - g.pos.x, 0, g.pos.x - f.x1);
      const dz = Math.max(f.z0 - g.pos.z, 0, g.pos.z - f.z1);
      const d = Math.hypot(dx, dz);
      if (d < bd) ((bd = d), (best = p));
    }
    if (best) return { k: 'take', p: best, label: `📦 しまう（${ITEM[best.rec.id].name}）` };
    return null;
  }
  function doAct() {
    if (!act) return;
    if (act.k === 'game') startGame();
    else if (act.k === 'gacha') pullGacha();
    else if (act.k === 'take') {
      const name = ITEM[act.p.rec.id].name;
      removePlaced(act.p);
      pop('📦', `${name}をしまったよ`, 1000);
    }
    act = null;
  }

  // ============================================================
  const MAP = {
    bounds: { x0: SET.x0 + 0.05, x1: 8.6, z0: SET.z0 + 0.05, z1: 7.2 },
    boxes: K.boxes,
    seats: K.seats,
    spawn: { x: 1.5, z: 2.4, yaw: Math.PI },
    hideStage: true,
    bg: 0x2a2430,
    fog: [0x2a2430, 14, 38],
    help:
      'ドラマのセットみたいな部屋だよ。ロフトは階段で、ベッドや台はジャンプで乗れる<br>🎮 ゲーム機で「ほしキャッチ」→ ⭐ をためて 🎁 ガチャ → 🛋 もようがえ で置こう<br><small>PC：F 調べる・M もようがえ・R 回す・Enter 置く</small>',
    attach(stroll) {
      st = stroll;
      buildUI();
      coinText();
      for (const rec of data.placed) addPlaced(rec, false);
    },
    detach() {
      if (mode === 'game') endGame();
      endPlace();
      removeUI();
      st = null;
    },
    onSuspend() {
      if (mode === 'game') endGame();
      endPlace();
      toggleInv(false);
      for (const id of ['pr-hud', 'pr-side']) if ($(id)) $(id).hidden = true;
    },
    onResume() {
      for (const id of ['pr-hud', 'pr-side']) if ($(id)) $(id).hidden = false;
    },
    onKey(code) {
      if (mode === 'place') {
        if (code === 'KeyR') rotateGhost();
        else if (code === 'Enter' || code === 'KeyF') confirmPlace();
        else if (code === 'Escape') cancelPlace();
        else return false;
        return true;
      }
      if (code === 'KeyF' && act) {
        doAct();
        return true;
      }
      if (code === 'KeyM' && mode === 'walk') {
        toggleInv();
        return true;
      }
      if (code === 'Escape' && $('pr-inv') && !$('pr-inv').hidden) {
        toggleInv(false);
        return true;
      }
      return false;
    },
    tick(dt) {
      if (!st || !st.g) return;
      time += dt;
      const g = st.g;
      for (const f of fx) f(time);
      // トランポリン
      if (!g.air && !g.seat)
        for (const b of MAP.boxes)
          if (b.bounce && Math.abs(g.pos.y - b.y1) < 0.05 && g.pos.x > b.x0 && g.pos.x < b.x1 && g.pos.z > b.z0 && g.pos.z < b.z1) {
            g.air = true;
            g.vy = 7.4 * Math.sqrt(g.u);
            const p = placed.find((q) => q.boxes.includes(b));
            if (p && p.group.userData.mat) p.group.userData.mat.position.y = 0.2;
          }
      for (const p of placed) if (p.group.userData.mat) p.group.userData.mat.position.y += (0.33 - p.group.userData.mat.position.y) * Math.min(1, dt * 8);
      // ガチャのつまみ
      if (spin > 0) {
        spin = Math.max(0, spin - dt * 1.4);
        gachaKnob.rotation.y += dt * 9 * spin;
      }
      if (mode === 'place') updateGhost();
      if (mode === 'game') {
        game.t -= dt;
        const el = $('pr-time');
        if (el) el.textContent = `⏱ ${Math.ceil(Math.max(0, game.t))}　★ ${game.score}`;
        for (let i = game.stars.length - 1; i >= 0; i--) {
          const s = game.stars[i];
          s.t += dt;
          s.m.rotation.y += dt * 3;
          s.m.position.y = s.y + 0.55 + Math.sin(s.t * 3) * 0.08;
          const dy = s.m.position.y - g.pos.y;
          if (Math.hypot(s.x - g.pos.x, s.z - g.pos.z) < 0.5 && dy > -0.3 && dy < 1.6 * g.u) {
            game.score += s.gold ? 3 : 1;
            root.remove(s.m);
            game.stars.splice(i, 1);
            spawnStar();
          }
        }
        if (game.t <= 0) endGame();
      }
      const a = findAct();
      if ((a && a.label) !== (act && act.label)) {
        act = a;
        const b = $('pr-act');
        if (b) {
          b.hidden = !a;
          if (a) b.textContent = a.label;
        }
      } else act = a;
    },
    // テスト用
    _dbg: () => ({ data, placed, game, get mode() { return mode; }, startPlace, confirmPlace, rotateGhost, pullGacha, startGame, ghost: () => ghost }),
  };
  return MAP;
}
