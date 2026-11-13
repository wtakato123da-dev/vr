import { unzipSync } from 'fflate';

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
 * Fetch a model file. If it is a ZIP archive, extract the .vrm (or .vrma) inside,
 * asking the user to choose when there are several.
 * Returns { name, data: ArrayBuffer, kind } or null if the user cancelled.
 */
export async function readModelFile(url, name, kind, setStatus, choose) {
  setStatus('ファイルを読み込み中…');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ファイルを開けませんでした (${res.status})`);
  const buf = await res.arrayBuffer();
  const u8 = new Uint8Array(buf);
  name = name || nameFromUrl(url);

  if (!isZip(u8)) {
    if (!isGlb(u8)) throw new Error('VRM / VRMA / ZIP ファイルではないようです');
    const k = /\.vrma$/i.test(name) ? 'vrma' : kind;
    return { name, data: buf, kind: k };
  }

  setStatus('ZIPを展開中…');
  const want = kind === 'vrma' ? /\.vrma$/i : /\.vrm$/i;
  const other = kind === 'vrma' ? /\.vrm$/i : /\.vrma$/i;
  const files = unzipSync(u8, {
    filter: (f) => !/(^|\/)(__MACOSX|\.)/.test(f.name) && (want.test(f.name) || other.test(f.name) || /\.zip$/i.test(f.name)),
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
  let idx = 0;
  if (entries.length > 1) {
    idx = await choose(entries.map(([n]) => fixName(baseName(n))), k);
    if (idx < 0) return null;
  }
  const [n, data] = entries[idx];
  return { name: fixName(baseName(n)), data: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), kind: k };
}
