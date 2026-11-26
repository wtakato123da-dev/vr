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
