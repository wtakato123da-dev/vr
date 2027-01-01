// 登場する女性の髪。名前を見なくても、輪郭と小物でだれか分かるように、ひとりずつ変える
import { STOCK, coif } from './dress.js';
// [髪型, 髪の色, 小物の色, 前髪]
export const MANE = {
  sayo: ['nagashi', '#4a3426', '#f0d9a0', 'C'], haruka: ['pony', '#2f2622', '#f0ead8', 'D'], yuki: ['osage', '#7d5230', '#5fa8dc', 'A'], koto: ['side', '#e07aa8', '#ffd23f', 'B'],
  mio: ['odango', '#7d5230', '#e2452c', 'C'], obata: ['bun', '#8b8078', '', 'none'], tome: ['bob', '#d8d4ca', '', 'A'], aoi: ['maesa', '#2a3a63', '', 'C'], ruka: ['breeze', '#1f1b24', '', 'B'], nami: ['hime', '#3a3436', '', 'A'], migiwa: ['yakai', '#1a1c2b', '#d9b24a', 'C'],
  natsume: ['twin', '#3a2418', '', 'B'], higata: ['lowtw', '#e8e4da', '#8a6a2c', 'none'], sunami: ['crest', '#23211f', '', 'D'], mizuuri: ['amikomi', '#3a2418', '', 'C'], lemon: ['half', '#ffe14a', '#ff5fa2', 'B'], kazami: ['flick', '#c9452c', '', 'D'], hiyori: ['braid', '#5a3a28', '', 'A'],
  utsutsu: ['wave', '#b9a4e8', '', 'D'], ara: ['veil', '#f0cd72', '', 'D'], mataka: ['roll', '#e2703f', '#fffdf4', 'A'], mujiko: ['lowtw', '#3a2a20', '#ff8a2a', 'none'], sango: ['hime', '#e07aa8', '', 'A'], yuri: ['braid', '#23262e', '', 'D'] };
export const mane = k => coif(...MANE[k]);
// 髪の部品の名前すべて (借りた衣装や影の姿で、髪だけを消したり塗りかえたりする)
export const HAIRK = [...new Set(['hair', 'fr'].flatMap(k => STOCK[k].list.flatMap(a => Object.keys(a[3]))))];
export const bald = L => { for (const k of HAIRK) L[k] = null; return L; };
// いまの髪型のまま、髪の色だけを変える
export const dyed = (L, c) => { const o = { hair: c }; for (const k of HAIRK) o[k] = L[k] ? c : null; return o; };
