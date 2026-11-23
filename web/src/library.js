// Model library stored in IndexedDB: every opened VRM is kept (with its thumbnail)
// so it can be picked again from a picture grid.

import { licenseFromJson } from './license.js';

const DB_NAME = 'vrm-viewer';
const DB_VERSION = 1;
let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    let req;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (e) {
      reject(e);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('models')) db.createObjectStore('models', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(stores, mode, fn) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(stores, mode);
        let result;
        Promise.resolve(fn(t)).then((r) => (result = r));
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      })
  );
}

const reqP = (req) =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

// Cheap content id: size + FNV-1a over a few samples of the file.
function contentId(buf) {
  const u8 = new Uint8Array(buf);
  let h = 0x811c9dc5;
  const step = Math.max(1, Math.floor(u8.length / 65536));
  for (let i = 0; i < u8.length; i += step) {
    h ^= u8[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${u8.length.toString(36)}-${h.toString(36)}`;
}

/** Read title/author/thumbnail straight from the GLB JSON without building the model. */
export function extractVrmInfo(buf) {
  const info = { title: '', author: '', thumb: null, license: null };
  try {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) return info; // "glTF"
    const jsonLen = dv.getUint32(12, true);
    const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
    const binStart = 20 + jsonLen + 8;
    const ext = json.extensions || {};
    info.license = licenseFromJson(json);
    let imageIndex;
    if (ext.VRMC_vrm) {
      const m = ext.VRMC_vrm.meta || {};
      info.title = m.name || '';
      info.author = (m.authors || []).join(', ');
      imageIndex = m.thumbnailImage;
    } else if (ext.VRM) {
      const m = ext.VRM.meta || {};
      info.title = m.title || '';
      info.author = m.author || '';
      const tex = json.textures && json.textures[m.texture];
      imageIndex = tex ? tex.source : undefined;
    }
    const img = imageIndex != null && json.images ? json.images[imageIndex] : null;
    if (img && img.bufferView != null) {
      const bv = json.bufferViews[img.bufferView];
      const bytes = new Uint8Array(buf, binStart + (bv.byteOffset || 0), bv.byteLength);
      info.thumb = new Blob([bytes.slice()], { type: img.mimeType || 'image/png' });
    }
  } catch (e) {
    console.warn('extractVrmInfo', e);
  }
  return info;
}

export async function listModels() {
  try {
    const all = await tx(['models'], 'readonly', (t) => reqP(t.objectStore('models').getAll()));
    return (all || []).sort((a, b) => (b.lastUsed || 0) - (a.lastUsed || 0));
  } catch (e) {
    console.warn('listModels', e);
    return [];
  }
}

/** Save a VRM (deduplicated by content). Returns its record. */
export async function saveModel(fileName, buf) {
  const id = contentId(buf);
  const info = extractVrmInfo(buf);
  const now = Date.now();
  try {
    return await tx(['models', 'blobs'], 'readwrite', async (t) => {
      const models = t.objectStore('models');
      const existing = await reqP(models.get(id));
      const rec = {
        id,
        fileName,
        title: info.title || (existing && existing.title) || '',
        author: info.author || (existing && existing.author) || '',
        thumb: info.thumb || (existing && existing.thumb) || null,
        license: info.license || (existing && existing.license) || null,
        size: buf.byteLength,
        addedAt: existing ? existing.addedAt : now,
        lastUsed: now,
      };
      models.put(rec);
      if (!existing) t.objectStore('blobs').put({ id, data: buf });
      return rec;
    });
  } catch (e) {
    console.warn('saveModel', e);
    return { id, fileName, title: info.title, author: info.author, thumb: info.thumb, size: buf.byteLength, unsaved: true };
  }
}

export async function getModelData(id) {
  const rec = await tx(['blobs'], 'readonly', (t) => reqP(t.objectStore('blobs').get(id)));
  return rec ? rec.data : null;
}

export async function updateModel(id, patch) {
  try {
    await tx(['models'], 'readwrite', async (t) => {
      const s = t.objectStore('models');
      const rec = await reqP(s.get(id));
      if (rec) s.put({ ...rec, ...patch });
    });
  } catch (e) {
    console.warn('updateModel', e);
  }
}

export async function deleteModel(id) {
  await tx(['models', 'blobs'], 'readwrite', (t) => {
    t.objectStore('models').delete(id);
    t.objectStore('blobs').delete(id);
  });
}
