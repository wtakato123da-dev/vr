import { unzipSync, zipSync, strToU8, strFromU8 } from 'fflate';

const isZip = (u8) => u8.length > 4 && u8[0] === 0x50 && u8[1] === 0x4b && (u8[2] === 0x03 || u8[2] === 0x05);
const isGlb = (u8) => u8.length > 4 && u8[0] === 0x67 && u8[1] === 0x6c && u8[2] === 0x54 && u8[3] === 0x46; // "glTF"

function nameFromUrl(url) {
  try {
    const last = new URL(url, location.href).pathname.split('/').pop();
    return decodeURIComponent(last || '');
  } catch {
    return '';
  }
}

// Zip entries without the UTF-8 flag are decoded by fflate as latin1. Japanese zips
// (made on Windows) are usually Shift_JIS, so try to recover the real name.
function fixName(name) {
  if (!/[\u0080-ÿ]/.test(name)) return name;
  const bytes = Uint8Array.from(name, (c) => c.charCodeAt(0) & 0xff);
  for (const enc of ['utf-8', 'shift_jis']) {
    try {
      return new TextDecoder(enc, { fatal: true }).decode(bytes);
    } catch {
      /* try next */
    }
  }
  return name;
}

const baseName = (p) => p.split('/').pop();

/**
 * Fetch a file and return every model inside it.
 * A plain .vrm/.vrma gives one entry; a ZIP gives all .vrm (or .vrma) files inside.
 * Returns { kind: 'vrm' | 'vrma', files: [{ name, data: ArrayBuffer }] }.
 */
export async function readModelEntries(url, name, kind, setStatus) {
  setStatus('ファイルを読み込み中…');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ファイルを開けませんでした (${res.status})`);
  const buf = await res.arrayBuffer();
  const u8 = new Uint8Array(buf);
  name = name || nameFromUrl(url);

  if (!isZip(u8)) {
    if (!isGlb(u8)) throw new Error('VRM / VRMA / ZIP ファイルではないようです');
    const k = /\.vrma$/i.test(name) ? 'vrma' : kind;
    return { kind: k, files: [{ name, data: buf }] };
  }

  setStatus('ZIPを展開中…');
  const want = kind === 'vrma' ? /\.vrma$/i : /\.vrm$/i;
  const other = kind === 'vrma' ? /\.vrm$/i : /\.vrma$/i;
  const files = unzipSync(u8, {
    filter: (f) =>
      !/(^|\/)(__MACOSX|\.)/.test(f.name) && (want.test(f.name) || other.test(f.name) || /\.zip$/i.test(f.name) || /vrmviewer\.json$/i.test(f.name)),
  });

  // one level of nested zips (common in BOOTH downloads)
  for (const [n, data] of Object.entries(files)) {
    if (/\.zip$/i.test(n) && isZip(data)) {
      delete files[n];
      try {
        const inner = unzipSync(data, { filter: (f) => want.test(f.name) || other.test(f.name) });
        for (const [m, d] of Object.entries(inner)) files[`${n}/${m}`] = d;
      } catch {
        /* ignore broken inner zip */
      }
    }
  }

  let entries = Object.entries(files).filter(([n]) => want.test(n));
  let k = kind;
  if (!entries.length) {
    entries = Object.entries(files).filter(([n]) => other.test(n));
    k = kind === 'vrma' ? 'vrm' : 'vrma';
  }
  if (!entries.length) throw new Error('ZIPの中に .vrm / .vrma ファイルが見つかりませんでした');
  entries.sort((a, b) => a[0].localeCompare(b[0]));
  // settings exported by this app (キャラ情報 / 表情の調整)
  let meta = null;
  const metaEntry = Object.entries(files).find(([n]) => /vrmviewer\.json$/i.test(n));
  if (metaEntry) {
    try {
      meta = JSON.parse(strFromU8(metaEntry[1]));
    } catch {
      meta = null;
    }
  }
  return {
    kind: k,
    meta,
    files: entries.map(([n, d]) => ({
      name: fixName(baseName(n)),
      data: d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength),
    })),
  };
}

/** Build a .zip with the model and this app's settings for it. */
export function buildModelZip(fileName, data, meta) {
  return zipSync(
    {
      [fileName]: new Uint8Array(data),
      'vrmviewer.json': strToU8(JSON.stringify({ app: 'VrmViewer', version: 1, ...meta }, null, 2)),
    },
    { level: 0 }
  );
}
