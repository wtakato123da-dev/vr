// 自分の曲: 端末のファイルから選び、IndexedDB に写しを置いて次に開いたときも流せるようにする。外へは送らない
export const list = []; // { id, name, blob }
let el, db, at = 0, held = true, shuffle = () => false, url = '', bad = 0, now = '', change = () => {}, saved = true;
export const onChange = f => { change = f; }, index = () => at, playing = () => !!el && !el.paused, nowPlaying = () => list.length ? list[at]?.name || '' : '', persists = () => saved;
const open = () => new Promise((ok, ng) => { const r = indexedDB.open('shiodoki-music', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { keyPath: 'id', autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); });
const act = (mode, f) => new Promise((ok, ng) => { const t = db.transaction('songs', mode), r = f(t.objectStore('songs')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ng(t.error); });
export const ready = (async () => { try { db = await open(); list.push(...await act('readonly', s => s.getAll())); } catch { db = null; saved = false; } change(); })();
export function attach(ctx, out, sh) { el = new Audio(); el.preload = 'auto'; shuffle = sh; ctx.createMediaElementSource(el).connect(out); el.addEventListener('ended', () => skip(1, shuffle())); el.addEventListener('playing', () => { bad = 0; console.info('shiodoki:mine=playing'); change(); }); el.addEventListener('error', () => { if (!el.src || !list.length) return; const n = list[at]?.name; change(`「${n}」は再生できない形式です`); if (++bad < list.length) skip(1, false); }); ready.then(() => { at = Math.min(at, Math.max(0, list.length - 1)); if (!held) start(); }); }
function start() { const s = list[at]; if (!s || !el) return; if (now !== s) { now = s; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(s.blob); el.src = url; } if (!held) el.play().catch(() => {}); change(); }
export function play(i = at) { if (!list.length) return; at = (i % list.length + list.length) % list.length; start(); }
export function skip(d, sh) { if (!list.length) return; const n = list.length; let i = at + d; if (sh && n > 1) do i = Math.random() * n | 0; while (i === at); at = (i % n + n) % n; if (n === 1 && el) el.currentTime = 0; start(); }
// 止める理由は二つ: 別の曲を流している (hold)、メニューや画面切り替え (sleep)
let other = true, asleep = false; const apply = () => { const v = other || asleep; if (v === held) return; held = v; if (v) el?.pause(); else start(); };
export const hold = v => { other = v; apply(); }, sleep = v => { asleep = v; apply(); };
const TYPE = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm|mp4|3gp|amr|mka)$/i;
export async function add(files) { // 戻り値: 加えた数と、音楽でなかった数
  await ready; let n = 0, no = 0, first = list.length; for (const f of files) { if (!/^(audio|video)\//.test(f.type) && !TYPE.test(f.name)) { no++; continue; } const s = { name: f.name.replace(/\.[^.]+$/, ''), blob: f }; if (list.some(q => q.name === s.name && q.blob.size === f.size)) continue; if (db) try { s.id = await act('readwrite', q => q.add({ name: s.name, blob: f })); } catch { saved = false; } list.push(s); n++; } if (n) { at = first; } change(); return { n, no }; }
export async function remove(i) { const s = list[i]; if (!s) return; list.splice(i, 1); if (db && s.id !== undefined) try { await act('readwrite', q => q.delete(s.id)); } catch {} if (i < at) at--; else if (i === at) { now = ''; if (el) { el.pause(); el.removeAttribute('src'); } if (at >= list.length) at = 0; if (list.length && !held) start(); } change(); }
