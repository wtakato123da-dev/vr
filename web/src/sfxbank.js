// 🔊 Sound-effect bank: replace the built-in punch sounds with your own audio files.
// Files are kept in IndexedDB so they survive restarts.
import { decodeSound, setCustomSound, hasCustomSound, playCustom, sfx, unlockAudio } from './sfx.js';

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
    try {
      const all = await tx('readonly', (st) => st.getAll());
      for (const rec of all || []) {
        try {
          setCustomSound(rec.slot, await decodeSound(rec.data));
          this.names[rec.slot] = rec.name;
        } catch (e) {
          console.warn('sfx decode', rec.slot, e);
        }
      }
    } catch (e) {
      console.warn('sfx db', e);
    }
  }

  async setFromData(slot, data, name) {
    const buf = await decodeSound(data);
    setCustomSound(slot, buf);
    this.names[slot] = name;
    await tx('readwrite', (st) => st.put({ slot, name, data }));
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
    for (const [slot, label] of SFX_SLOTS) {
      const row = document.createElement('div');
      row.className = 'sfx-row';
      const info = document.createElement('div');
      info.className = 'sfx-info';
      const b = document.createElement('b');
      b.textContent = label;
      const sm = document.createElement('small');
      sm.textContent = hasCustomSound(slot) ? `🎵 ${this.names[slot] || '読み込み済み'}` : '内蔵の合成音';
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
