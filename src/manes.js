// 登場する女性の髪。名前を見なくても、輪郭と小物でだれか分かるように、ひとりずつ変える
import { STOCK, coif } from './dress.js';
import { Color, SRGBColorSpace } from '../vendor/three.module.min.js';
// [髪型, 髪の色, 小物の色, 前髪, 髪飾り, 目の形, 目の色]
export const MANE = {
  sayo: ['bob', '#4a3426', '', 'I', '', 2, '#6b4023'], haruka: ['pony', '#2a2523', '', 'I', '', 4, '#2d6fb0'], yuki: ['tailow', '#7d5230', '#f0ead8', 'I', '', 2, '#3f7fc0'], koto: ['twin', '#e07aa8', '', 'I', '', 1, '#8a4ab0'],
  mio: ['flick', '#7d5230', '#ff7a9a', 'B', 'flower', 1, '#c47a1e'], obata: ['bun', '#8b8078', '', 'none', '', 2, '#5a3a22', { bs: 2, mc: '#b0443a' }], tome: ['bob', '#d8d4ca', '', 'A', '', 6, '#5a4630', { old: 1, bs: 1, bc: '#a8a298' }], aoi: ['wolf', '#2a3a63', '', 'H', '', 6, '#7a5ac8'], ruka: ['crest', '#1f1b24', '#e2452c', 'E', 'band', 3, '#b0402a'], nami: ['hime', '#3a3436', '', 'A', '', 8, '#2f7f9a'], migiwa: ['veil', '#1a1c2b', '', 'D', '', 13, '#3a8a8a'],
  natsume: ['osage', '#3a2418', '#1f9aa3', 'B'], higata: ['lowtw', '#e8e4da', '#8a6a2c', 'none'], sunami: ['pony', '#23211f', '#1f9aa3', 'F', 'band', 8, '#5a3a1a'], mizuuri: ['amikomi', '#3a2418', '', 'C'], lemon: ['half', '#ffe14a', '#ff5fa2', 'B'], kazami: ['breeze', '#c9452c', '', 'D'], hiyori: ['braid', '#5a3a28', '', 'A'],
  utsutsu: ['wave', '#b9a4e8', '', 'D'], ara: ['nagashi', '#f0cd72', '#d8432f', 'D'], mataka: ['roll', '#e2703f', '#fffdf4', 'A'], isana: ['wolf', '#eef0f2', '#ff6a3a', 'E', 'band', 3, '#c8401e'], akane: ['twin', '#b3302a', '#ffd23f', 'F', '', 6, '#3a8a5a'], chidori: ['flick', '#3a2a20', '#1f9aa3', 'A', 'flower', 4, '#1f8a93'], mujiko: ['lowtw', '#3a2a20', '#ff8a2a', 'none'], sango: ['hime', '#e07aa8', '', 'A'], yuri: ['braid', '#23262e', '', 'D'] };
export const brow = h => '#' + new Color(h).lerp(new Color('#20100c'), .5).getHexString(SRGBColorSpace);
export const mane = k => { const [a, b, c, d, p, es, ec, x] = MANE[k], L = coif(a, b, c || undefined, d, p || undefined); L.she = 1; if (ec) L.ey = { es, ec, bc: brow(b), ...x }; return L; };
// 髪の部品の名前すべて (借りた衣装や影の姿で、髪だけを消したり塗りかえたりする)
export const HAIRK = [...new Set(['hair', 'fr', 'pin'].flatMap(k => STOCK[k].list.flatMap(a => Object.keys(a[3]))))];
export const bald = L => { for (const k of HAIRK) L[k] = null; return L; };
// いまの髪型のまま、髪の色だけを変える
export const dyed = (L, c) => { const o = { hair: c }; for (const k of HAIRK) o[k] = L[k] ? c : null; return o; };
