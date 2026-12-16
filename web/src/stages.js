// Procedural stages (no image files): sky dome + floor + a few props, all from canvas textures.
import * as THREE from 'three';

export const STAGES = [
  { id: 'none', label: 'なし', icon: '⬛' },
  { id: 'dojo', label: '道場', icon: '🏯' },
  { id: 'sunset', label: '夕焼け屋上', icon: '🌇' },
  { id: 'city', label: '夜の街', icon: '🌃' },
  { id: 'bamboo', label: '竹林', icon: '🎋' },
  { id: 'space', label: '宇宙', icon: '🪐' },
  { id: 'lab', label: '研究所', icon: '🧪' },
  { id: 'hospital', label: '夜の病院', icon: '🏥' },
  { id: 'subway', label: '地下鉄', icon: '🚇' },
  { id: 'snow', label: '雪の公園', icon: '🎄' },
  { id: 'desert', label: '砂漠', icon: '🏜️' },
  // small / indoor places (not used for random battle stages)
  { id: 'summit', label: '山頂', icon: '🏔️', room: true },
  { id: 'balcony', label: 'マンションのベランダ', icon: '🏙️', room: true },
  { id: 'poproom', label: 'ポップな部屋', icon: '🎀', room: true },
  { id: 'theater', label: '映画館', icon: '🎬', room: true, seat: true },
  { id: 'karaoke', label: 'カラオケ', icon: '🎤', room: true, seat: true },
];

// a ring of things around the arena (they stay outside radius `r`)
function ringOf(g, n, r, make) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 2) * 0.1;
    const o = make(i);
    o.position.x += Math.cos(a) * r;
    o.position.z += Math.sin(a) * r;
    o.rotation.y = -a + Math.PI / 2;
    g.add(o);
  }
}
const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};
function tiles(base, line, n = 8, noise = 0) {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < noise; i++) {
      c.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
      c.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    c.strokeStyle = line;
    c.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      c.beginPath();
      c.moveTo((i * w) / n, 0);
      c.lineTo((i * w) / n, h);
      c.moveTo(0, (i * h) / n);
      c.lineTo(w, (i * h) / n);
      c.stroke();
    }
  }, [6, 6]);
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.anisotropy = 4;
  return t;
}

function skyDome(stops, extra) {
  const tex = canvasTex(16, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => grd.addColorStop(o, c));
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });
  const geo = new THREE.SphereGeometry(40, 32, 16);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false });
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = -1;
  if (extra) extra(m);
  return m;
}

function floor(tex, size = 30, mat = {}) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, ...mat })
  );
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = false;
  return m;
}

function stars(count, radius, size = 0.12, color = 0xffffff) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random() * 0.5 + 0.5; // upper hemisphere
    const th = u * Math.PI * 2;
    const ph = Math.acos(2 * v - 1);
    pos[i * 3] = radius * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = radius * Math.cos(ph) * 0.9 + 2;
    pos[i * 3 + 2] = radius * Math.sin(ph) * Math.sin(th);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ color, size, sizeAttenuation: true, fog: false }));
}

const builders = {
  lab(g) {
    g.add(skyDome([[0, '#0e1a1c'], [1, '#04090a']]));
    g.add(floor(tiles('#d9e2e4', '#9fb0b4', 8, 400), 30, { roughness: 0.35 }));
    const hazard = canvasTex(256, 32, (c, w, h) => {
      c.fillStyle = '#f2c230';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#222';
      for (let x = -h; x < w + h; x += 32) {
        c.beginPath();
        c.moveTo(x, h);
        c.lineTo(x + 16, h);
        c.lineTo(x + 16 + h, 0);
        c.lineTo(x + h, 0);
        c.fill();
      }
    }, [10, 1]);
    const ringM = new THREE.Mesh(new THREE.RingGeometry(13.4, 14, 64), new THREE.MeshBasicMaterial({ map: hazard, side: THREE.DoubleSide }));
    ringM.rotation.x = -Math.PI / 2;
    ringM.position.y = 0.01;
    g.add(ringM);
    const glass = new THREE.MeshStandardMaterial({ color: 0x9ff7c8, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 });
    const liquid = new THREE.MeshStandardMaterial({ color: 0x2bff88, emissive: 0x16a050, emissiveIntensity: 1.2, transparent: true, opacity: 0.7 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x7a8588, metalness: 0.8, roughness: 0.3 });
    ringOf(g, 10, 16, (i) => {
      const t = new THREE.Group();
      t.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.2, 20, 1, true), glass, 0, 2, 0));
      t.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.6 - (i % 3) * 0.4, 20), liquid, 0, 1.7 - (i % 3) * 0.2, 0));
      t.add(mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.4, 20), steel, 0, 0.2, 0));
      t.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.3, 20), steel, 0, 3.7, 0));
      // something floating inside
      const blob = mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff7aa8, roughness: 0.6 }), 0, 1.8, 0);
      blob.scale.set(1, 1.3, 0.9);
      t.add(blob);
      return t;
    });
    return { bg: 0x061012, fog: [0x061012, 14, 34], light: 1.1, hemi: [0xdafff0, 0x223330] };
  },
  hospital(g) {
    g.add(skyDome([[0, '#06101e'], [0.6, '#0b1b2e'], [1, '#02060c']]));
    g.add(floor(tiles('#5e7f86', '#3d5a60', 6, 600), 30, { roughness: 0.5 }));
    const wall = new THREE.MeshStandardMaterial({ color: 0xb7c9c6, roughness: 0.9 });
    const bedM = new THREE.MeshStandardMaterial({ color: 0xe8eef0, roughness: 0.8 });
    const frame = new THREE.MeshStandardMaterial({ color: 0x8a9496, metalness: 0.6, roughness: 0.4 });
    const sign = canvasTex(128, 64, (c, w, h) => {
      c.fillStyle = '#0a3';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      c.font = 'bold 36px sans-serif';
      c.fillText('🏃EXIT', 6, 46);
    });
    ringOf(g, 8, 17, (i) => {
      const o = new THREE.Group();
      o.add(mesh(new THREE.BoxGeometry(6, 4, 0.3), wall, 0, 2, 0.6));
      if (i % 2 === 0) {
        o.add(mesh(new THREE.BoxGeometry(1, 0.15, 2), bedM, 0, 0.7, -0.6));
        o.add(mesh(new THREE.BoxGeometry(1.05, 0.6, 0.06), frame, 0, 0.9, 0.35));
      } else {
        o.add(mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: sign }), 0, 3.2, 0.44));
      }
      return o;
    });
    return { bg: 0x030810, fog: [0x050c16, 9, 26], light: 0.7, hemi: [0x9fc8ff, 0x101820] };
  },
  subway(g) {
    g.add(skyDome([[0, '#141414'], [1, '#050505']]));
    const conc = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#6b6a66';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2000; i++) {
        c.fillStyle = `rgba(${Math.random() < 0.5 ? 0 : 255},${Math.random() < 0.5 ? 0 : 255},0,0.04)`;
        c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }, [8, 8]);
    g.add(floor(conc));
    const yellow = new THREE.Mesh(new THREE.RingGeometry(12.8, 13.3, 64), new THREE.MeshBasicMaterial({ color: 0xf2c230, side: THREE.DoubleSide }));
    yellow.rotation.x = -Math.PI / 2;
    yellow.position.y = 0.01;
    g.add(yellow);
    const tile = new THREE.MeshStandardMaterial({ color: 0xdedbd0, roughness: 0.6 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x2a5fbf, roughness: 0.5 });
    const lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d0, emissiveIntensity: 1.5 });
    ringOf(g, 12, 15.5, () => {
      const o = new THREE.Group();
      o.add(mesh(new THREE.BoxGeometry(0.8, 5, 0.8), tile, 0, 2.5, 0));
      o.add(mesh(new THREE.BoxGeometry(0.82, 0.3, 0.82), blue, 0, 1.4, 0));
      o.add(mesh(new THREE.BoxGeometry(1.6, 0.08, 0.3), lamp, 0, 4.6, -0.6));
      return o;
    });
    return { bg: 0x050505, fog: [0x0a0a0a, 12, 30], light: 0.9, hemi: [0xfff0d0, 0x202020] };
  },
  snow(g) {
    g.add(skyDome([[0, '#1a2440'], [0.7, '#3c4a70'], [1, '#d8dcef']]));
    g.add(stars(300, 35, 0.1));
    const snowT = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#eef3fa';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) {
        c.fillStyle = `rgba(150,170,210,${Math.random() * 0.12})`;
        c.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    }, [6, 6]);
    g.add(floor(snowT, 30, { roughness: 1 }));
    const green = new THREE.MeshStandardMaterial({ color: 0x1f5a35, roughness: 0.9 });
    const snowM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    const trunk = new THREE.MeshStandardMaterial({ color: 0x4a3020 });
    const lights = [0xff4040, 0xffd030, 0x40a0ff, 0x60ff80].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2 }));
    ringOf(g, 9, 16, (i) => {
      const t = new THREE.Group();
      const s = 0.8 + (i % 3) * 0.25;
      t.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.8, 8), trunk, 0, 0.4, 0));
      for (let k = 0; k < 3; k++) {
        t.add(mesh(new THREE.ConeGeometry(1.2 - k * 0.3, 1.3, 12), green, 0, 1.1 + k * 0.75, 0));
        t.add(mesh(new THREE.ConeGeometry(1.0 - k * 0.3, 0.3, 12), snowM, 0, 1.6 + k * 0.75, 0));
      }
      for (let k = 0; k < 10; k++) {
        const a = k * 2.3;
        const y = 0.8 + (k / 10) * 2.2;
        const r = 1.1 - (k / 10) * 0.8;
        t.add(mesh(new THREE.SphereGeometry(0.06, 6, 5), lights[k % 4], Math.cos(a) * r, y, Math.sin(a) * r));
      }
      t.scale.setScalar(s);
      return t;
    });
    return { bg: 0x1a2440, fog: [0x2a3458, 14, 36], light: 1.0, hemi: [0xe0e8ff, 0x8090b0] };
  },
  desert(g) {
    g.add(skyDome([[0, '#3a6fb0'], [0.55, '#f0b070'], [0.75, '#f6d8a0'], [1, '#c89060']]));
    const sand = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#d9b47a';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) {
        c.strokeStyle = `rgba(160,110,60,${0.1 + Math.random() * 0.1})`;
        c.beginPath();
        c.moveTo(0, y);
        for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 2);
        c.stroke();
      }
    }, [6, 6]);
    g.add(floor(sand, 30, { roughness: 1 }));
    const rock = new THREE.MeshStandardMaterial({ color: 0xa8703f, roughness: 0.95, flatShading: true });
    const cactus = new THREE.MeshStandardMaterial({ color: 0x4f8a3a, roughness: 0.8 });
    ringOf(g, 10, 16.5, (i) => {
      const o = new THREE.Group();
      if (i % 3 === 0) {
        o.add(mesh(new THREE.CylinderGeometry(0.25, 0.28, 2.4, 10), cactus, 0, 1.2, 0));
        const arm = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 8), cactus, 0.45, 1.5, 0);
        o.add(arm);
        const elbow = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 8), cactus, 0.25, 1.1, 0);
        elbow.rotation.z = Math.PI / 2;
        o.add(elbow);
      } else {
        const r = mesh(new THREE.DodecahedronGeometry(1 + (i % 4) * 0.5, 0), rock, 0, 0.6, 0);
        r.scale.y = 0.7 + (i % 2) * 0.5;
        o.add(r);
      }
      return o;
    });
    return { bg: 0xf0b070, fog: [0xf0c890, 16, 40], light: 1.3, hemi: [0xfff0d0, 0xa07040] };
  },
  dojo(g) {
    g.add(skyDome([[0, '#3a2a1c'], [1, '#1a120b']]));
    const wood = canvasTex(512, 512, (c, w, h) => {
      for (let i = 0; i < 8; i++) {
        const shade = 150 + ((i * 37) % 40);
        c.fillStyle = `rgb(${shade}, ${Math.round(shade * 0.72)}, ${Math.round(shade * 0.45)})`;
        c.fillRect(0, (i * h) / 8, w, h / 8 - 3);
        c.fillStyle = 'rgba(60,35,15,0.6)';
        c.fillRect(0, ((i + 1) * h) / 8 - 3, w, 3);
        for (let k = 0; k < 30; k++) {
          c.strokeStyle = `rgba(90,55,25,${0.08 + Math.random() * 0.1})`;
          c.beginPath();
          const y = (i * h) / 8 + Math.random() * (h / 8);
          c.moveTo(0, y);
          c.bezierCurveTo(w / 3, y + 4, (2 * w) / 3, y - 4, w, y);
          c.stroke();
        }
      }
    }, [8, 8]);
    g.add(floor(wood));
    // tatami mat in the middle
    const tatami = canvasTex(256, 512, (c, w, h) => {
      c.fillStyle = '#b8b46a';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        c.fillStyle = `rgba(110,105,50,${0.15 + Math.random() * 0.1})`;
        c.fillRect(0, y, w, 1);
      }
      c.fillStyle = '#2b3a2a';
      c.fillRect(0, 0, 14, h);
      c.fillRect(w - 14, 0, 14, h);
    });
    const mat = floor(tatami, 1);
    mat.scale.set(5, 2.6, 1);
    mat.position.y = 0.005;
    g.add(mat);
    // back wall with shoji panels
    const shoji = canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#f3ead8';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#5a3a1e';
      c.lineWidth = 4;
      for (let x = 0; x <= w; x += w / 8) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      for (let y = 0; y <= h; y += h / 4) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      c.lineWidth = 12;
      c.strokeRect(0, 0, w, h);
    }, [3, 1]);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshStandardMaterial({ map: shoji, emissive: 0x332211, roughness: 1 }));
    wall.position.set(0, 1.6, -4);
    g.add(wall);
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x4a2e16, roughness: 0.7 });
    for (const x of [-7, -3.5, 0, 3.5, 7]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 0.25), beamMat);
      p.position.set(x, 1.8, -3.9);
      g.add(p);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.3, 0.3), beamMat);
    top.position.set(0, 3.35, -3.9);
    g.add(top);
    // hanging scroll
    const scroll = canvasTex(128, 320, (c, w, h) => {
      c.fillStyle = '#f7f1e3';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#111';
      c.font = 'bold 72px serif';
      c.textAlign = 'center';
      ['武', '道'].forEach((ch, i) => c.fillText(ch, w / 2, 110 + i * 110));
      c.fillStyle = '#7a1f1f';
      c.fillRect(w / 2 - 12, h - 50, 24, 24);
    });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.5), new THREE.MeshBasicMaterial({ map: scroll }));
    sc.position.set(1.75, 2.0, -3.88);
    g.add(sc);
    return { bg: 0x1a120b, fog: [0x1a120b, 8, 22], light: 1.0, hemi: [0xfff1dc, 0x5a3a20] };
  },

  sunset(g) {
    g.add(
      skyDome([[0, '#2b1b4a'], [0.35, '#8a3a6a'], [0.5, '#ff8a4c'], [0.56, '#ffcf7a'], [1, '#3a2a40']], (m) => m)
    );
    const sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ color: 0xffd28a, fog: false }));
    sun.position.set(-6, 2.2, -30);
    g.add(sun);
    const concrete = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#8c8a8e';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2500; i++) {
        c.fillStyle = `rgba(${Math.random() < 0.5 ? 60 : 200},${Math.random() < 0.5 ? 60 : 200},${Math.random() < 0.5 ? 60 : 200},0.06)`;
        c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      c.strokeStyle = 'rgba(40,40,45,0.5)';
      c.lineWidth = 2;
      c.strokeRect(0, 0, w, h);
    }, [12, 12]);
    g.add(floor(concrete));
    // railings
    const rail = new THREE.MeshStandardMaterial({ color: 0x3b3f4a, metalness: 0.6, roughness: 0.4 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(16, 0.06, 0.06), rail);
    bar.position.set(0, 1.1, -3.5);
    g.add(bar);
    const bar2 = bar.clone();
    bar2.position.y = 0.55;
    g.add(bar2);
    for (let x = -8; x <= 8; x += 0.5) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.1, 0.04), rail);
      p.position.set(x, 0.55, -3.5);
      g.add(p);
    }
    // distant buildings
    const bmat = new THREE.MeshBasicMaterial({ color: 0x2a1f35, fog: false });
    for (let i = 0; i < 30; i++) {
      const w = 1 + Math.random() * 2;
      const h = 2 + Math.random() * 7;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1), bmat);
      b.position.set(-25 + i * 1.8 + Math.random(), h / 2 - 3, -22 - Math.random() * 4);
      g.add(b);
    }
    return { bg: 0x3a2a40, fog: [0x8a4a6a, 10, 30], light: 1.0, hemi: [0xffc9a0, 0x4a3050] };
  },

  city(g) {
    g.add(skyDome([[0, '#05060f'], [0.5, '#141a3a'], [1, '#0a0a14']]));
    g.add(stars(400, 35, 0.15));
    const asphalt = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#26262c';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) {
        c.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
        c.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    }, [10, 10]);
    g.add(floor(asphalt, 30, { roughness: 0.6, metalness: 0.2 }));
    const lines = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.12), new THREE.MeshBasicMaterial({ color: 0xffd34d }));
    lines.rotation.x = -Math.PI / 2;
    lines.position.set(0, 0.006, 1.6);
    g.add(lines);
    const windows = canvasTex(64, 128, (c, w, h) => {
      c.fillStyle = '#0d0f1c';
      c.fillRect(0, 0, w, h);
      for (let y = 4; y < h; y += 10) {
        for (let x = 4; x < w; x += 10) {
          if (Math.random() < 0.45) {
            c.fillStyle = Math.random() < 0.8 ? '#ffd98a' : '#8ad4ff';
            c.fillRect(x, y, 5, 6);
          }
        }
      }
    });
    for (let i = 0; i < 26; i++) {
      const w = 1.5 + Math.random() * 2.5;
      const h = 4 + Math.random() * 12;
      const t = windows.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(Math.max(1, Math.round(w / 1.5)), Math.max(1, Math.round(h / 3)));
      t.needsUpdate = true;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2), new THREE.MeshBasicMaterial({ map: t }));
      const ang = (i / 26) * Math.PI - Math.PI;
      b.position.set(Math.cos(ang) * (14 + Math.random() * 6), h / 2, Math.sin(ang) * (10 + Math.random() * 6) - 4);
      b.lookAt(0, h / 2, 0);
      g.add(b);
    }
    // neon signs
    const neon = (text, color, x, y, z) => {
      const tex = canvasTex(256, 96, (c, w, h) => {
        c.fillStyle = 'rgba(0,0,0,0)';
        c.clearRect(0, 0, w, h);
        c.font = 'bold 60px sans-serif';
        c.textAlign = 'center';
        c.shadowColor = color;
        c.shadowBlur = 18;
        c.fillStyle = color;
        c.fillText(text, w / 2, 68);
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.75), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.position.set(x, y, z);
      g.add(m);
    };
    neon('FIGHT', '#ff4fa3', -3, 3.2, -6);
    neon('ラーメン', '#4fd8ff', 3.5, 2.6, -6.5);
    return { bg: 0x05060f, fog: [0x0a0c1a, 8, 30], light: 0.85, hemi: [0x9ab0ff, 0x302040] };
  },

  bamboo(g) {
    g.add(skyDome([[0, '#cfe8c8'], [0.6, '#9cc79a'], [1, '#3a5a3a']]));
    const ground = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#5a5236';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        c.fillStyle = `rgba(${80 + Math.random() * 60},${90 + Math.random() * 60},40,0.35)`;
        c.fillRect(Math.random() * w, Math.random() * h, 3, 1);
      }
    }, [10, 10]);
    g.add(floor(ground));
    const bambooTex = canvasTex(32, 256, (c, w, h) => {
      const grd = c.createLinearGradient(0, 0, w, 0);
      grd.addColorStop(0, '#4c7a2e');
      grd.addColorStop(0.5, '#8cc05a');
      grd.addColorStop(1, '#3e6826');
      c.fillStyle = grd;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(30,50,15,0.7)';
      for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 4);
    }, [1, 6]);
    const bmat = new THREE.MeshStandardMaterial({ map: bambooTex, roughness: 0.6 });
    for (let i = 0; i < 70; i++) {
      const r = 0.05 + Math.random() * 0.05;
      const h = 8 + Math.random() * 5;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), bmat);
      let x;
      let z;
      do {
        x = (Math.random() - 0.5) * 22;
        z = -Math.random() * 14 + 2;
      } while (Math.abs(x) < 3.2 && z > -3);
      b.position.set(x, h / 2, z);
      b.rotation.z = (Math.random() - 0.5) * 0.08;
      g.add(b);
    }
    return { bg: 0x9cc79a, fog: [0xa8cfa0, 4, 18], light: 1.0, hemi: [0xeaffdc, 0x405a30] };
  },

  space(g) {
    g.add(skyDome([[0, '#000006'], [0.5, '#0a0420'], [1, '#000006']]));
    g.add(stars(1200, 35, 0.12));
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(5, 48, 24),
      new THREE.MeshStandardMaterial({
        map: canvasTex(256, 128, (c, w, h) => {
          for (let y = 0; y < h; y++) {
            const v = Math.sin(y * 0.15) * 30 + Math.sin(y * 0.05) * 40;
            c.fillStyle = `rgb(${160 + v},${100 + v * 0.6},${200 - v})`;
            c.fillRect(0, y, w, 1);
          }
        }),
        roughness: 1,
        emissive: 0x221133,
      })
    );
    planet.position.set(10, 6, -25);
    g.add(planet);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(6.5, 9, 64),
      new THREE.MeshBasicMaterial({ color: 0xc8b0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.5, fog: false })
    );
    ring.position.copy(planet.position);
    ring.rotation.x = 1.2;
    g.add(ring);
    const gridTex = canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#05030f';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#7a4dff';
      c.lineWidth = 3;
      c.shadowColor = '#7a4dff';
      c.shadowBlur = 8;
      c.strokeRect(0, 0, w, h);
    }, [20, 20]);
    g.add(floor(gridTex, 30, { emissive: 0x1a0f40, emissiveMap: gridTex, roughness: 0.4 }));
    return { bg: 0x000006, fog: [0x05030f, 10, 30], light: 0.9, hemi: [0xb0a0ff, 0x201040] };
  },
};

// ---------- seats (also used by the viewer for the seat she sits on) ----------
const SEAT_COLORS = { theater: 0xa3162b, sofa: 0x5a2a7a, chair: 0xc04a5a };
/** A seat sized for a model whose hips rest at height `h` (front edge faces +Z). */
export function makeSeat(style = 'chair', h = 0.9) {
  const sc = h / 0.9;
  const seatH = h * 0.53;
  const g = new THREE.Group();
  const box = (w, hh, d, x, y, z, m) => g.add(mesh(new THREE.BoxGeometry(w * sc, hh * sc, d * sc), m, x * sc, y, z * sc));
  const cloth = new THREE.MeshStandardMaterial({ color: SEAT_COLORS[style] || SEAT_COLORS.chair, roughness: 0.95 });
  if (style === 'theater') {
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.6, metalness: 0.3 });
    box(0.52, 0.12, 0.48, 0, seatH - 0.07 * sc, 0, cloth);
    box(0.52, 0.75, 0.12, 0, seatH + 0.3 * sc, -0.26, cloth);
    for (const x of [-0.31, 0.31]) {
      box(0.08, seatH / sc + 0.18, 0.55, x, (seatH + 0.18 * sc) / 2, -0.02, dark);
      box(0.1, 0.04, 0.5, x, seatH + 0.2 * sc, 0, dark);
    }
    // cup holder
    g.add(mesh(new THREE.CylinderGeometry(0.04 * sc, 0.035 * sc, 0.06 * sc, 12), dark, 0.31 * sc, seatH + 0.24 * sc, 0.2 * sc));
  } else if (style === 'sofa') {
    box(0.7, 0.18, 0.55, 0, seatH - 0.1 * sc, 0, cloth);
    box(0.7, seatH / sc - 0.18, 0.6, 0, (seatH - 0.18 * sc) / 2, -0.02, cloth);
    box(0.7, 0.5, 0.16, 0, seatH + 0.15 * sc, -0.3, cloth);
  } else {
    const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.7 });
    box(0.46, 0.05, 0.44, 0, seatH - 0.07 * sc, 0, wood);
    box(0.42, 0.04, 0.4, 0, seatH - 0.03 * sc, 0, cloth);
    for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) box(0.04, seatH / sc - 0.07, 0.04, x, (seatH - 0.07 * sc) / 2, z, wood);
    box(0.46, 0.5, 0.04, 0, seatH + 0.2 * sc, -0.22, wood);
  }
  return g;
}

function textTex(w, h, draw) {
  return canvasTex(w, h, (c) => {
    c.clearRect(0, 0, w, h);
    draw(c, w, h);
  });
}
const flat = (geo, mat, x, y, z, rx = 0, ry = 0) => {
  const m = mesh(geo, mat, x, y, z);
  m.rotation.set(rx, ry, 0);
  return m;
};

const EXTRA = {
  // 🏔️ 山頂: a rocky summit above a sea of clouds
  summit(g) {
    g.add(skyDome([[0, '#2f6fd6'], [0.45, '#8cc4ff'], [0.55, '#e8f4ff'], [1, '#ffffff']]));
    const rock = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#6d665c';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2500; i++) {
        const v = 70 + Math.random() * 90;
        c.fillStyle = `rgba(${v},${v - 6},${v - 14},0.5)`;
        c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 3);
      }
    }, [4, 4]);
    const rockM = new THREE.MeshStandardMaterial({ map: rock, roughness: 1 });
    const top = mesh(new THREE.CylinderGeometry(6, 14, 9, 28, 3), rockM, 0, -4.5, 0);
    g.add(top);
    // scattered stones
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.2 + Math.random() * 3.5;
      const st = mesh(new THREE.DodecahedronGeometry(0.15 + Math.random() * 0.35, 0), rockM, Math.cos(a) * r, 0.05, Math.sin(a) * r);
      st.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      st.scale.y = 0.6;
      g.add(st);
    }
    // summit marker
    const wood = new THREE.MeshStandardMaterial({ color: 0x7a5432, roughness: 0.8 });
    const sign = canvasTex(256, 128, (c, w, h) => {
      c.fillStyle = '#e9d6b0';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#6a4a2a';
      c.lineWidth = 8;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#2a1a0a';
      c.textAlign = 'center';
      c.font = 'bold 54px serif';
      c.fillText('山頂', w / 2, 62);
      c.font = 'bold 30px serif';
      c.fillText('標高 2,845m', w / 2, 108);
    });
    g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.8, 10), wood, 1.9, 0.9, -1.6));
    g.add(flat(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshStandardMaterial({ map: sign, side: THREE.DoubleSide }), 1.9, 1.55, -1.55, 0, -0.3));
    // stone cairn
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.DodecahedronGeometry(0.28 - i * 0.04, 0), rockM, -2.3, 0.18 + i * 0.3, -1.8));
    // sea of clouds
    const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xb8c8de, emissiveIntensity: 0.35 });
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 13 + Math.random() * 22;
      const c = mesh(new THREE.SphereGeometry(2 + Math.random() * 3, 10, 6), cloudM, Math.cos(a) * r, -7 - Math.random() * 2, Math.sin(a) * r);
      c.scale.y = 0.35;
      g.add(c);
    }
    // distant peaks poking out of the clouds
    const peakM = new THREE.MeshStandardMaterial({ color: 0x5a6a80, roughness: 1, fog: true });
    const snowM = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.8 });
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.1 + (i / 8) * 0.8) + (Math.random() - 0.5) * 0.15;
      const r = 26 + Math.random() * 8;
      const hgt = 8 + Math.random() * 7;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      g.add(mesh(new THREE.ConeGeometry(hgt * 0.75, hgt, 7), peakM, x, -8 + hgt / 2, z));
      g.add(mesh(new THREE.ConeGeometry(hgt * 0.75 * 0.3, hgt * 0.3, 7), snowM, x, -8 + hgt - hgt * 0.15 + 0.02, z));
    }
    return { bg: 0x8cc4ff, fog: [0xd8ecff, 18, 45], light: 1.2, hemi: [0xffffff, 0x8a8070] };
  },

  // 🏙️ 高層マンションのベランダ: dusk, glass railing, the city far below
  balcony(g) {
    g.add(skyDome([[0, '#1b2350'], [0.35, '#5b4a8a'], [0.5, '#f08a6a'], [0.56, '#ffc58a'], [1, '#1a1020']]));
    g.add(stars(150, 35, 0.12));
    const tile = tiles('#b9b4ac', '#8f8a82', 6, 300);
    const slab = mesh(new THREE.BoxGeometry(6, 0.3, 9.2), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.8 }), 0, -0.15, 3);
    g.add(slab);
    const metal = new THREE.MeshStandardMaterial({ color: 0x3a3d44, metalness: 0.7, roughness: 0.35 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xa8d0ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide });
    // railing behind her
    g.add(mesh(new THREE.BoxGeometry(6, 0.95, 0.03), glass, 0, 0.5, -1.55));
    g.add(mesh(new THREE.BoxGeometry(6.04, 0.06, 0.1), metal, 0, 1.02, -1.55));
    for (let x = -3; x <= 3; x += 1.5) g.add(mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), metal, x, 0.52, -1.55));
    // frosted partition walls on both sides
    const frost = new THREE.MeshStandardMaterial({ color: 0xe8eef4, transparent: true, opacity: 0.75, roughness: 0.6, side: THREE.DoubleSide });
    for (const x of [-3, 3]) {
      g.add(mesh(new THREE.BoxGeometry(0.05, 2.4, 9), frost, x, 1.2, 2.9));
      g.add(mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08), metal, x, 1.2, -1.55));
    }
    // the flat's window wall (behind the camera)
    const wallM = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.9 });
    g.add(mesh(new THREE.BoxGeometry(6, 2.8, 0.2), wallM, 0, 1.4, 7.5));
    const warm = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
    g.add(flat(new THREE.PlaneGeometry(2.4, 2.1), warm, -0.6, 1.1, 7.39, 0, Math.PI));
    g.add(mesh(new THREE.BoxGeometry(0.06, 2.1, 0.06), metal, -0.6, 1.1, 7.37));
    // plants
    const pot = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.7 });
    const leaf = new THREE.MeshStandardMaterial({ color: 0x3f8a46, roughness: 0.8 });
    for (const [x, z] of [[-2.4, -1.1], [2.4, -1.1]]) {
      g.add(mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.45, 16), pot, x, 0.22, z));
      for (let i = 0; i < 7; i++) {
        const l = mesh(new THREE.SphereGeometry(0.16, 8, 6), leaf, x + (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.5, z + (Math.random() - 0.5) * 0.3);
        l.scale.set(1, 1.6, 0.5);
        g.add(l);
      }
    }
    // the city far below
    const windows = canvasTex(64, 128, (c, w, h) => {
      c.fillStyle = '#141826';
      c.fillRect(0, 0, w, h);
      for (let y = 3; y < h; y += 8) for (let x = 3; x < w; x += 8) {
        if (Math.random() < 0.5) {
          c.fillStyle = Math.random() < 0.8 ? '#ffd98a' : '#bfe4ff';
          c.fillRect(x, y, 4, 5);
        }
      }
    });
    for (let i = 0; i < 70; i++) {
      const a = Math.PI * (1.05 + Math.random() * 0.9);
      const r = 16 + Math.random() * 20;
      const w = 2 + Math.random() * 3;
      const tall = i < 6;
      const hgt = tall ? 50 + Math.random() * 15 : 25 + Math.random() * 25;
      const t = windows.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(Math.max(1, Math.round(w / 1.5)), Math.round(hgt / 4));
      t.needsUpdate = true;
      const b = mesh(new THREE.BoxGeometry(w, hgt, w), new THREE.MeshBasicMaterial({ map: t }), Math.cos(a) * r, -55 + hgt / 2, Math.sin(a) * r);
      b.rotation.y = Math.random();
      g.add(b);
      if (tall) g.add(mesh(new THREE.SphereGeometry(0.15, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff3030 }), b.position.x, -55 + hgt + 0.3, b.position.z));
    }
    return { bg: 0x1b1530, fog: [0x2a2040, 25, 60], light: 0.9, hemi: [0xffc8a8, 0x302848] };
  },

  // 🎀 ポップな部屋: pastel walls, polka dots, cushions, balloons
  poproom(g) {
    g.add(skyDome([[0, '#ffe3f1'], [1, '#ffd0e6']]));
    g.add(floor(canvasTex(256, 256, (c, w, h) => {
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
    }, [4, 4]), 12, { roughness: 0.6 }));
    const dots = (base, dot) => canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      c.fillStyle = dot;
      for (const [x, y] of [[32, 32], [96, 96], [96, 32], [32, 96]]) {
        c.beginPath();
        c.arc(x + ((y / 64) % 2 ? 0 : 0), y, 10, 0, Math.PI * 2);
        c.fill();
      }
    }, [6, 3]);
    const pinkWall = new THREE.MeshStandardMaterial({ map: dots('#ffc4dc', '#ffffff'), roughness: 0.9 });
    const mintWall = new THREE.MeshStandardMaterial({ map: dots('#bff0e0', '#fff6a8'), roughness: 0.9 });
    g.add(mesh(new THREE.BoxGeometry(7, 3.2, 0.12), pinkWall, 0, 1.6, -2.6));
    g.add(mesh(new THREE.BoxGeometry(0.12, 3.2, 5.5), mintWall, -3.5, 1.6, 0.1));
    g.add(mesh(new THREE.BoxGeometry(0.12, 3.2, 5.5), mintWall, 3.5, 1.6, 0.1));
    // window with a blue sky
    const sky = canvasTex(128, 128, (c, w, h) => {
      const grd = c.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, '#5fb8ff');
      grd.addColorStop(1, '#cdeeff');
      c.fillStyle = grd;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      for (const [x, y, r] of [[30, 70, 14], [46, 64, 18], [64, 72, 12], [96, 40, 10], [108, 36, 13]]) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    });
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    g.add(mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ map: sky }), 1.6, 1.75, -2.53));
    g.add(mesh(new THREE.BoxGeometry(1.55, 0.08, 0.1), white, 1.6, 1.18, -2.5));
    g.add(mesh(new THREE.BoxGeometry(1.55, 0.08, 0.1), white, 1.6, 2.32, -2.5));
    g.add(mesh(new THREE.BoxGeometry(0.06, 1.1, 0.08), white, 1.6, 1.75, -2.5));
    // curtains
    const curtain = new THREE.MeshStandardMaterial({ color: 0xff8fc0, roughness: 0.9 });
    for (const x of [0.75, 2.45]) g.add(mesh(new THREE.BoxGeometry(0.3, 1.5, 0.06), curtain, x, 1.7, -2.48));
    // round fluffy rug
    const rug = flat(new THREE.CircleGeometry(1.5, 40), new THREE.MeshStandardMaterial({ color: 0xfff1a8, roughness: 1 }), 0, 0.01, 0, -Math.PI / 2);
    g.add(rug);
    g.add(flat(new THREE.RingGeometry(1.15, 1.3, 40), new THREE.MeshBasicMaterial({ color: 0xffa8cf }), 0, 0.015, 0, -Math.PI / 2));
    // bed with a heart pillow (left back)
    const bedM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    const quilt = new THREE.MeshStandardMaterial({ color: 0xc9a8ff, roughness: 0.95 });
    g.add(mesh(new THREE.BoxGeometry(1.4, 0.45, 2.1), bedM, -2.6, 0.22, -1.4));
    g.add(mesh(new THREE.BoxGeometry(1.42, 0.12, 1.5), quilt, -2.6, 0.5, -1.1));
    const heart = new THREE.Shape();
    heart.moveTo(0, -0.18);
    heart.bezierCurveTo(-0.3, 0.02, -0.18, 0.24, 0, 0.1);
    heart.bezierCurveTo(0.18, 0.24, 0.3, 0.02, 0, -0.18);
    const heartGeo = new THREE.ExtrudeGeometry(heart, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    const heartM = new THREE.MeshStandardMaterial({ color: 0xff5fa2, roughness: 0.6 });
    g.add(flat(heartGeo, heartM, -2.6, 0.72, -2.25, -0.2, 0));
    // shelf with colourful boxes (right)
    const shelfM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    g.add(mesh(new THREE.BoxGeometry(0.45, 1.6, 1.4), shelfM, 3.2, 0.8, -1.2));
    const pal = [0xff7aa8, 0x7ad8ff, 0xffe066, 0xa8ff9a, 0xc9a8ff];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
      g.add(mesh(new THREE.BoxGeometry(0.35, 0.3, 0.25), new THREE.MeshStandardMaterial({ color: pal[(r + k) % pal.length], roughness: 0.7 }), 3.1, 0.3 + r * 0.5, -1.7 + k * 0.32));
    }
    // cushions
    const cush = [0xff9ec7, 0x9ee6ff, 0xfff08a];
    for (let i = 0; i < 3; i++) {
      const c = mesh(new THREE.SphereGeometry(0.3, 16, 10), new THREE.MeshStandardMaterial({ color: cush[i], roughness: 1 }), -1.1 + i * 0.4, 0.12, -1.6 + (i % 2) * 0.2);
      c.scale.set(1, 0.4, 1);
      g.add(c);
    }
    // heart garland on the back wall
    for (let i = 0; i < 11; i++) {
      const x = -3 + i * 0.6;
      const y = 2.75 - Math.sin((i / 10) * Math.PI) * 0.35;
      const hm = flat(heartGeo, new THREE.MeshStandardMaterial({ color: pal[i % pal.length], roughness: 0.6 }), x, y, -2.5);
      hm.scale.setScalar(0.6);
      g.add(hm);
    }
    // balloons
    const balloons = [];
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Group();
      const ball = mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ color: pal[i % pal.length], roughness: 0.25, metalness: 0.05 }), 0, 0, 0);
      ball.scale.y = 1.15;
      b.add(ball);
      b.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.9, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, -0.65, 0));
      b.position.set(i < 3 ? -2.9 + i * 0.3 : 2.4 + (i - 3) * 0.3, 2.2 + (i % 2) * 0.25, 0.8 - (i % 3) * 0.4);
      b.userData.y0 = b.position.y;
      b.userData.ph = i * 1.3;
      balloons.push(b);
      g.add(b);
    }
    // stars on the side walls
    const starM = new THREE.MeshBasicMaterial({ color: 0xfff27a });
    const star = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.07 : 0.16;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const starGeo = new THREE.ShapeGeometry(star);
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1;
      g.add(flat(starGeo, starM, side * 3.43, 1.2 + Math.random() * 1.6, -1.8 + Math.random() * 3.5, 0, -side * Math.PI / 2));
    }
    return {
      bg: 0xffd0e6,
      fog: [0xffe3f1, 12, 30],
      light: 1.1,
      hemi: [0xfff4fa, 0xd8a8c0],
      update(dt, t) {
        for (const b of balloons) {
          b.position.y = b.userData.y0 + Math.sin(t * 0.9 + b.userData.ph) * 0.06;
          b.rotation.z = Math.sin(t * 0.7 + b.userData.ph) * 0.08;
        }
      },
    };
  },

  // 🎬 映画館: rows of seats rising behind her, the screen's light flickering on her face
  theater(g) {
    g.add(skyDome([[0, '#050307'], [1, '#020103']]));
    g.add(floor(canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#3a1218';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 400; i++) {
        c.fillStyle = `rgba(${Math.random() < 0.5 ? 255 : 0},180,60,0.06)`;
        c.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    }, [10, 10]), 30, { roughness: 1 }));
    const stepM = new THREE.MeshStandardMaterial({ color: 0x2a0e12, roughness: 1 });
    const seatXs = [-3.3, -2.7, -2.1, -1.5, -0.6, 0.6, 1.5, 2.1, 2.7, 3.3];
    // her row (gap at the middle: her own seat appears when she sits)
    for (const x of seatXs) {
      const s = makeSeat('theater', 0.9);
      s.position.set(x, 0, 0);
      g.add(s);
    }
    // rows rising behind
    for (let r = 1; r <= 6; r++) {
      const y = r * 0.32;
      const z = -r * 1.05;
      g.add(mesh(new THREE.BoxGeometry(9, y, 1.05), stepM, 0, y / 2, z + 0.1));
      for (const x of [...seatXs, -0.0]) {
        const s = makeSeat('theater', 0.9);
        s.position.set(x, y, z);
        g.add(s);
      }
    }
    // aisle step lights
    const stepLight = new THREE.MeshBasicMaterial({ color: 0xffb060 });
    for (let r = 0; r <= 6; r++) for (const x of [-4.4, 4.4]) g.add(mesh(new THREE.BoxGeometry(0.15, 0.04, 0.04), stepLight, x, r * 0.32 + 0.05, -r * 1.05 + 0.5));
    // side walls with curtains
    const curtainTex = canvasTex(128, 64, (c, w, h) => {
      for (let x = 0; x < w; x++) {
        const v = 90 + Math.sin(x * 0.4) * 40;
        c.fillStyle = `rgb(${v},${v * 0.12},${v * 0.18})`;
        c.fillRect(x, 0, 1, h);
      }
    }, [6, 1]);
    const curtainM = new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 1 });
    for (const x of [-5.2, 5.2]) g.add(mesh(new THREE.BoxGeometry(0.2, 6, 18), curtainM, x, 3, 2));
    // wall sconces
    const sconce = new THREE.MeshBasicMaterial({ color: 0xffc070 });
    for (let i = 0; i < 4; i++) for (const x of [-5.05, 5.05]) g.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), sconce, x, 2.4, -5 + i * 3));
    // the screen (in front of her, behind the camera)
    const screenTex = canvasTex(256, 128, (c, w, h) => {
      const grd = c.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, '#9fd8ff');
      grd.addColorStop(0.5, '#ffe7c0');
      grd.addColorStop(1, '#ff9fb8');
      c.fillStyle = grd;
      c.fillRect(0, 0, w, h);
    });
    const screenM = new THREE.MeshBasicMaterial({ map: screenTex, color: 0xffffff, fog: false });
    const screen = flat(new THREE.PlaneGeometry(14, 6), screenM, 0, 3.6, 13, 0, Math.PI);
    g.add(screen);
    g.add(flat(new THREE.PlaneGeometry(15, 6.8), new THREE.MeshBasicMaterial({ color: 0x050505, fog: false }), 0, 3.6, 13.05, 0, Math.PI));
    // light from the screen
    const glow = new THREE.DirectionalLight(0xbfd8ff, 0.9);
    glow.position.set(0, 3, 12);
    g.add(glow);
    const glowTarget = new THREE.Object3D();
    g.add(glowTarget);
    glow.target = glowTarget;
    const cols = [new THREE.Color(0xbfd8ff), new THREE.Color(0xffe0b0), new THREE.Color(0xffb0c8), new THREE.Color(0xa8ffd0)];
    let next = 0;
    let cur = cols[0].clone();
    let want = cols[1];
    return {
      bg: 0x020103,
      fog: [0x050307, 10, 30],
      light: 0.5,
      hemi: [0x6a5a70, 0x100508],
      seat: 'theater',
      update(dt, t) {
        if (t > next) {
          next = t + 1.5 + Math.random() * 3;
          want = cols[Math.floor(Math.random() * cols.length)];
        }
        cur.lerp(want, Math.min(1, dt * 1.5));
        glow.color.copy(cur);
        glow.intensity = 0.75 + Math.sin(t * 7) * 0.05 + Math.sin(t * 2.3) * 0.08;
        screenM.color.copy(cur).lerp(new THREE.Color(0xffffff), 0.5);
      },
    };
  },

  // 🎤 カラオケボックス: neon, a sofa along the wall, the monitor, spinning coloured lights
  karaoke(g) {
    g.add(skyDome([[0, '#0a0614'], [1, '#05030a']]));
    g.add(floor(canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#1c1430';
      c.fillRect(0, 0, w, h);
      const cl = ['#ff4fa3', '#4fd8ff', '#ffe066', '#9b6bff'];
      for (let i = 0; i < 60; i++) {
        c.fillStyle = cl[i % cl.length];
        c.globalAlpha = 0.5;
        c.beginPath();
        c.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }, [8, 8]), 14, { roughness: 0.9 }));
    const wallM = new THREE.MeshStandardMaterial({ color: 0x2a1c48, roughness: 0.9 });
    g.add(mesh(new THREE.BoxGeometry(6.4, 3, 0.12), wallM, 0, 1.5, -1.25));
    g.add(mesh(new THREE.BoxGeometry(0.12, 3, 4.8), wallM, -3.2, 1.5, 1.1));
    g.add(mesh(new THREE.BoxGeometry(0.12, 3, 4.8), wallM, 3.2, 1.5, 1.1));
    // neon strips
    const neonLine = (color, x, y, z, w, ry = 0) => {
      const m = flat(new THREE.BoxGeometry(w, 0.04, 0.03), new THREE.MeshBasicMaterial({ color }), x, y, z, 0, ry);
      g.add(m);
    };
    neonLine(0xff4fa3, 0, 2.7, -1.18, 6.2);
    neonLine(0x4fd8ff, 0, 2.55, -1.18, 6.2);
    neonLine(0xff4fa3, -3.13, 2.7, 1.1, 4.6, Math.PI / 2);
    neonLine(0x4fd8ff, 3.13, 2.7, 1.1, 4.6, Math.PI / 2);
    // sofa along the back wall (gap where she sits)
    const sofaM = new THREE.MeshStandardMaterial({ color: SEAT_COLORS.sofa, roughness: 0.95 });
    for (const [x0, x1] of [[-3.1, -0.36], [0.36, 3.1]]) {
      const w = x1 - x0;
      const cx = (x0 + x1) / 2;
      g.add(mesh(new THREE.BoxGeometry(w, 0.48, 0.6), sofaM, cx, 0.24, -0.02));
      g.add(mesh(new THREE.BoxGeometry(w, 0.5, 0.16), sofaM, cx, 0.62, -0.32));
    }
    // L-shaped part along the left wall
    g.add(mesh(new THREE.BoxGeometry(0.6, 0.48, 2.6), sofaM, -2.8, 0.24, 1.6));
    g.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 2.6), sofaM, -3.05, 0.62, 1.6));
    // low table with a microphone and a remote
    const tableM = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.4 });
    g.add(mesh(new THREE.BoxGeometry(1.2, 0.06, 0.7), tableM, -1.7, 0.42, 1.2));
    g.add(mesh(new THREE.BoxGeometry(1.1, 0.4, 0.06), tableM, -1.7, 0.2, 1.2));
    const micBody = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.6, roughness: 0.3 });
    const micHead = new THREE.MeshStandardMaterial({ color: 0xc0c0c8, metalness: 0.9, roughness: 0.3 });
    const mic = new THREE.Group();
    mic.add(mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.2, 10), micBody, 0, 0, 0));
    mic.add(mesh(new THREE.SphereGeometry(0.035, 12, 10), micHead, 0, 0.12, 0));
    mic.rotation.z = Math.PI / 2;
    mic.position.set(-1.6, 0.47, 1.25);
    g.add(mic);
    g.add(mesh(new THREE.BoxGeometry(0.12, 0.02, 0.25), new THREE.MeshStandardMaterial({ color: 0xeeeeee }), -2.0, 0.46, 1.1));
    // drinks
    const cupM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.1 });
    const juice = [0xff7a3a, 0x7ad84a];
    for (let i = 0; i < 2; i++) {
      g.add(mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.13, 12), cupM, -1.35 - i * 0.18, 0.52, 1.0));
      g.add(mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.09, 12), new THREE.MeshStandardMaterial({ color: juice[i] }), -1.35 - i * 0.18, 0.5, 1.0));
    }
    // monitor on the right wall with lyrics
    const lyrics = canvasTex(256, 144, (c, w, h) => {
      const grd = c.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, '#2a3a8a');
      grd.addColorStop(1, '#8a2a6a');
      c.fillStyle = grd;
      c.fillRect(0, 0, w, h);
      c.font = 'bold 22px sans-serif';
      c.fillStyle = '#ffffff';
      c.fillText('♪ きらきら ひかる', 20, 96);
      c.fillStyle = '#4fd8ff';
      c.fillText('ゆめの つづきへ ♪', 40, 126);
      c.fillStyle = 'rgba(255,255,255,0.6)';
      c.font = '14px sans-serif';
      c.fillText('🎤 カラオケ', 10, 22);
    });
    const tv = new THREE.Group();
    tv.add(mesh(new THREE.BoxGeometry(1.7, 1.0, 0.08), tableM, 0, 0, 0));
    tv.add(mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: lyrics }), 0, 0, 0.045));
    tv.position.set(3.1, 1.7, 0.9);
    tv.rotation.y = -Math.PI / 2 + 0.25;
    g.add(tv);
    // mirror ball and moving coloured lights
    const ball = mesh(new THREE.IcosahedronGeometry(0.18, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.15, flatShading: true }), 0.6, 2.75, 0.8);
    g.add(ball);
    const spots = [0xff4fa3, 0x4fd8ff, 0xffe066].map((c) => {
      const l = new THREE.PointLight(c, 1.2, 6, 1.5);
      g.add(l);
      return l;
    });
    // little light dots on the walls
    const dotM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
    const dotsG = new THREE.Group();
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = mesh(new THREE.CircleGeometry(0.03, 6), dotM, Math.cos(a) * 1.9, 1.2 + Math.random() * 1.5, Math.sin(a) * 1.9);
      d.lookAt(0, d.position.y, 0);
      dotsG.add(d);
    }
    dotsG.position.set(0.6, 0, 0.8);
    g.add(dotsG);
    return {
      bg: 0x05030a,
      fog: [0x0a0614, 8, 24],
      light: 0.6,
      hemi: [0x9a80ff, 0x201030],
      seat: 'sofa',
      update(dt, t) {
        spots.forEach((l, i) => {
          const a = t * (0.8 + i * 0.25) + (i * Math.PI * 2) / 3;
          l.position.set(Math.cos(a) * 1.8, 2.2, 0.8 + Math.sin(a) * 1.6);
        });
        ball.rotation.y = t * 0.8;
        dotsG.rotation.y = t * 0.35;
      },
    };
  },
};

Object.assign(builders, EXTRA);

/** Build a stage group. Returns { group, bg, fog, light, hemi } or null for 'none'. */
export function buildStage(id) {
  const b = builders[id];
  if (!b) return null;
  const group = new THREE.Group();
  group.name = 'stage';
  const info = b(group);
  return { group, ...info };
}

export function disposeStage(group) {
  group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (m.map) m.map.dispose();
        if (m.emissiveMap) m.emissiveMap.dispose();
        m.dispose();
      }
    }
  });
}
