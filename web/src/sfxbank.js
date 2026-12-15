// 🔊 Sound-effect bank: replace the built-in punch sounds with your own audio files.
// Files are kept in IndexedDB so they survive restarts.
import { unzipSync } from 'fflate';
import { decodeSound, setCustomSound, hasCustomSound, playCustom, sfx, unlockAudio, setBuiltinSound, hasBuiltinSound, isBuiltinOn, setBuiltinOn } from './sfx.js';

// bundled CC0 sounds (SFX Kit by Wyzowl, via @fastmotion/sfx), layered & trimmed → assets/viewer/sfx/
const BUILTIN = { light: 3, mid: 3, heavy: 3, pipe: 2, hurt: 2, thud: 2, whoosh: 3 };

export const SFX_SLOTS = [
  ['light', '軽い攻撃（バシッ）'],
  ['mid', '普通の攻撃（ドカッ）'],
  ['heavy', '強い攻撃・必殺（ドコォッ）'],
  ['pipe', '武器の攻撃（ガキン）'],
  ['hurt', '自分がやられた（ドスッ）'],
  ['thud', 'ダウン（ドスン）'],
  ['whoosh', '空振り（ブンッ）'],
];

const DB = 'vrm-viewer-sfx';
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('sfx', { keyPath: 'slot' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction('sfx', mode);
    const st = t.objectStore('sfx');
    const out = fn(st);
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
    t.onerror = () => rej(t.error);
  });
}

export class SfxBank {
  constructor() {
    this.names = {};
    this.picking = null;
  }

  // load saved sounds at start-up
  async init() {
    this.loadBuiltin();
    try {
      const all = await tx('readonly', (st) => st.getAll());
      for (const rec of all || []) {
        try {
          const datas = rec.takes || [rec.data];
          const bufs = [];
          for (const d of datas) bufs.push(await decodeSound(d));
          setCustomSound(rec.slot, bufs);
          this.names[rec.slot] = rec.name;
        } catch (e) {
          console.warn('sfx decode', rec.slot, e);
        }
      }
    } catch (e) {
      console.warn('sfx db', e);
    }
  }

  async loadBuiltin() {
    await Promise.all(
      Object.entries(BUILTIN).map(async ([slot, n]) => {
        const bufs = [];
        for (let i = 1; i <= n; i++) {
          try {
            const r = await fetch(`sfx/${slot}${i}.ogg`);
            if (r.ok) bufs.push(await decodeSound(await r.arrayBuffer()));
          } catch (e) {
            console.warn('builtin sfx', slot, i, e);
          }
        }
        setBuiltinSound(slot, bufs);
      })
    );
  }

  async setFromData(slot, data, name) {
    const buf = await decodeSound(data);
    setCustomSound(slot, buf);
    this.names[slot] = name;
    await tx('readwrite', (st) => st.put({ slot, name, takes: [data] }));
  }

  // a sound pack (.zip): sort its files into the slots by their names
  async importPack(data, packName) {
    const files = unzipSync(new Uint8Array(data), { filter: (f) => /\.(ogg|wav|mp3|m4a)$/i.test(f.name) && !/(^|\/)(__MACOSX|\.)/.test(f.name) });
    const names = Object.keys(files).sort();
    if (!names.length) throw new Error('zipの中に音声ファイルがありません');
    const base = (n) => n.split('/').pop().toLowerCase();
    const rules = {
      light: [/punch.*medium/, /soft.*medium/, /punch.*light/, /(hit|punch|slap).*(light|small|weak)/, /punch/],
      mid: [/punch.*heavy/, /punch.*medium/, /(hit|punch|kick)/],
      heavy: [/punch.*heavy/, /(hit|punch|kick).*(heavy|big|strong|hard)/, /(hit|punch)/],
      pipe: [/metal.*heavy/, /metal.*medium/, /plate.*heavy/, /(metal|pipe|iron|clang)/],
      hurt: [/soft.*heavy/, /punch.*heavy/, /(body|hurt|damage)/],
      thud: [/generic.*heavy/, /wood.*heavy/, /soft.*heavy/, /(thud|fall|drop|land|bodyfall)/],
      whoosh: [/(whoosh|swish|swing|woosh)/],
    };
    const done = [];
    for (const [slot, list] of Object.entries(rules)) {
      let pickNames = [];
      for (const re of list) {
        pickNames = names.filter((n) => re.test(base(n)));
        if (pickNames.length) break;
      }
      if (!pickNames.length) continue;
      pickNames = pickNames.slice(0, 5);
      const takes = [];
      const bufs = [];
      for (const n of pickNames) {
        const ab = files[n].buffer.slice(files[n].byteOffset, files[n].byteOffset + files[n].byteLength);
        try {
          bufs.push(await decodeSound(ab));
          takes.push(ab);
        } catch (e) {
          console.warn('sfx pack decode', n, e);
        }
      }
      if (!bufs.length) continue;
      setCustomSound(slot, bufs);
      const label = `${packName}：${base(pickNames[0])}${bufs.length > 1 ? ` ほか${bufs.length - 1}種` : ''}`;
      this.names[slot] = label;
      await tx('readwrite', (st) => st.put({ slot, name: label, takes }));
      done.push(slot);
    }
    if (!done.length) throw new Error('打撃音らしいファイルが見つかりませんでした（1つずつ選んでください）');
    return done;
  }

  async clear(slot) {
    setCustomSound(slot, null);
    delete this.names[slot];
    await tx('readwrite', (st) => st.delete(slot));
  }

  preview(slot) {
    unlockAudio();
    if (slot === 'whoosh') return sfx.whoosh(2);
    if (!playCustom(slot, 1.6)) sfx.punch(slot);
  }

  // UI: a list of slots with "choose / play / reset"
  render(box, pick) {
    box.innerHTML = '';
    const tog = document.createElement('label');
    tog.className = 'sfx-row sfx-toggle';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isBuiltinOn();
    cb.addEventListener('change', () => {
      setBuiltinOn(cb.checked);
      this.render(box, pick);
      this.preview('heavy');
    });
    const tt = document.createElement('span');
    tt.textContent = '収録の打撃音を使う（オフで合成音）';
    tog.append(cb, tt);
    box.append(tog);
    for (const [slot, label] of SFX_SLOTS) {
      const row = document.createElement('div');
      row.className = 'sfx-row';
      const info = document.createElement('div');
      info.className = 'sfx-info';
      const b = document.createElement('b');
      b.textContent = label;
      const sm = document.createElement('small');
      sm.textContent = hasCustomSound(slot)
        ? `🎵 ${this.names[slot] || '読み込み済み'}`
        : isBuiltinOn() && hasBuiltinSound(slot)
          ? '収録素材（CC0）'
          : '内蔵の合成音';
      info.append(b, sm);
      const mk = (text, cls, fn) => {
        const btn = document.createElement('button');
        btn.className = `small ${cls}`;
        btn.textContent = text;
        btn.addEventListener('click', fn);
        return btn;
      };
      row.append(
        info,
        mk('▶', '', () => this.preview(slot)),
        mk('📂 選ぶ', 'accent', () => {
          this.picking = slot;
          pick();
        })
      );
      if (hasCustomSound(slot)) row.append(mk('↺', '', async () => {
        await this.clear(slot);
        this.render(box, pick);
      }));
      box.append(row);
    }
  }
}
