// 終わらせ屋ウチキリと、いっしょに戦ってくれる四点王・王様・魔王。姿と、戦い方
import { CAST, LOOK } from './scenes.js';
import { VIL, MOVES } from './villains.js';
import { ALLY } from './ally.js';
import { clamp, heightAt } from './world.js';
import { MOBS } from './tenten.js';
import { sfx } from './audio.js';
const E = '#241c1a', S = Math.sin, K = Math.cos, R = Math.random, D = Math.hypot, INK = '#1d1e28';
/* ---------- 姿 ---------- */
// 紙のように白い顔に、黒いえんび服。ネクタイだけが、黄色い
LOOK.uchikiri = { skin: '#fbf8f0', hair: INK, silk: INK, top: INK, sleeve: INK, shirt: '#fffdf6', tie: '#ffd23f', coat: INK, bot: INK, shoe: '#0f1016', gaunt: '#fffdf6', fmask: '#fbf8f0', fslit: INK, bld: [1.12, .84, .9, .94, .9, 1.12, 1.1], eye: E, bag: null, hat: null, bun: null };
// しおりになったあと: 面をはずし、赤いリボンをつける
export const SHIORI = { ...LOOK.uchikiri, skin: '#f5dcc4', fmask: null, fslit: null, silk: null, scarf: '#c8384a', sash: '#c8384a', bob: INK };
const CHILD = { ...MOBS.chibi }, FUTON = { skin: '#f8dcc4', hair: '#2a2523', top: '#ffd23f', sleeve: '#ffd23f', coat: '#ffd23f', hood: '#ffd23f', bot: '#e8b23a', shoe: '#ffd23f', eye: E, bag: null, hat: null, bun: '#2a2523' }, EIGHT = { skin: '#f3d0ae', hair: '#2a2523', bun: '#2a2523', top: '#8fc6e8', sleeve: '#8fc6e8', bot: '#5a6f9a', shoe: '#f0ead8', eye: E, bag: null, hat: null };
const OBA = { ...CAST.obata.look, hair: '#5a4a42', bun: '#5a4a42', skin: '#ecbd96' };
Object.assign(CAST, {
  uchi: { name: 'ウチキリ', v: 185, look: LOOK.uchikiri, o: { scale: 1.12, rise: .4, cz: 1.24 } }, shio: { name: 'シオリ', v: 185, look: SHIORI, o: { scale: 1.12, rise: .26, cz: 1.22, face: 'calm' } }, chibin: { name: '黄色い合羽の子', v: 420, look: CHILD, o: { scale: .6 } }, conagi: { name: 'ちいさいナギ', v: 420, look: FUTON, o: { scale: .58, face: 'smile' } }, nagi8: { name: '八つのナギ', v: 390, look: EIGHT, o: { scale: .74 } }, obaw: { name: 'オバタ', v: 240, look: OBA, o: { face: 'smile' } } });
/* ---------- 仲間 ---------- */
// deco: 頭の上に出す点
Object.assign(ALLY, {
  tsuzuku: { d: 34, sp: 6.6, gap: .9, leap: 1, tough: 1, rice: 15, give: ['ツヅーク「倒れるな勇者! 話が終わる!」 体力 +30', '#d8b0ff'], w: 13, talk: ['つづけ! つづけ!! …おまえのことだ、勇者!', 'うしろは、まかせろ。…話の つごうで、たぶん 大丈夫だ!', 'わしが勝つと 終わらない。便利だろう!'], fell: [] },
  marude: { d: 38, sp: 4.6, gap: 1.2, tough: 1, w: 16, talk: ['消す側が、消える。以上。', 'ここは、終わらせない。…わたしが 言うのも、なんだが。'], fell: [] }, tende: { d: 22, sp: 6.2, gap: .7, leap: 1, tough: 1, w: 14, talk: ['この消しゴムがね、また、よく、消えるんだ、いや、感心しては、', '戦いながら、話すと、舌を、かむね、いた、'], fell: [] }, naka: { d: 20, sp: 7, gap: .7, leap: 1, tough: 1, w: 17, talk: ['いくよ・グロ!'], fell: [] }, guro: { d: 20, sp: 7, gap: .75, leap: 1, tough: 1, w: 17, talk: ['・まかせて・ナカ!'], fell: [] }, santen: { d: 42, sp: 5.6, gap: 1.2, leap: 1, tough: 1, w: 15, talk: ['………!', '…うしろ。'], fell: [] },
  yoki: { d: 18, sp: 4, gap: 1, tough: 1, talk: ['わしも、はからうぞ!!', 'よきに! はからえ! はからえ!!'], fell: [] } });
/* ---------- ウチキリ ---------- */
const P = W => W.g.player, face = (q, to, dt, k = 12) => { const d = Math.atan2(S(to - q.h), K(to - q.h)); q.h += d * (1 - Math.exp(-k * dt)); }, word = (W, w, x, y, z, s, c, o) => W.g.ken.words.add({ w, x, y, z, s, c, ...o }), tell = (W, t) => { W.g.story.lines.unshift({ who: 'ウチキリ', text: t }); W.g.story.lineT = 0; };
const say = (W, q, L) => { if (W.g.time < (q.crT || 0)) return; q.crT = W.g.time + 6; tell(W, L[(q.cr = (q.cr || 0) + 1) % L.length]); };
Object.assign(VIL, {
  uchikiri: { name: 'ウチキリ', title: '終わらせ屋', hp: 950, scale: 1.12, sp: 4.4, keep: 6.5, gap: .85, m: ['kan', 'kesu', 'oshi'], m2: ['tojiru', 'kan', 'kesu2'], mus: 'last', leash: 22, half: ['ウチキリ', '…まだ、読まれるのですか。もう、だれも 待っていませんのに。'], hint: '「完」の印は、外へ走る。押したあとが、ねらいどき' },
  uchikiri2: { name: 'ウチキリ', title: '最終話の、そのあとに立つ者', hp: 1350, scale: 1.12, sp: 5, keep: 6, gap: .7, m: ['kan', 'tojiru', 'kesu2', 'oshi'], m2: ['tojiru', 'kan3', 'oshi2', 'kesu2'], mus: 'last', leash: 13, fire: 0, half: ['ウチキリ', '終わらせて あげるのが、やさしさです! …そうで、なければ、わたくしは…!'], hint: 'ツヅークの近くで長く押すと、合体技「つづく!!」' } });
const stampAt = (W, q, m, L) => { for (const b of L) { if (b.done) continue; const k = b.t - m.t; b.g.y = b.y + .9 + Math.max(0, k) / .95 * 11; if (k <= 0) { b.done = 1; b.g.hold = 0; b.g.t = 0; b.g.life = 1.1; b.g.up = 0; W.dust(b.x, b.y, b.z, 1.9); sfx('stamp'); if (D(P(W).x - b.x, P(W).z - b.z) < 2.3) W.strike({ x: b.x, z: b.z }, 15, 1, 0); } } };
Object.assign(MOVES, {
  // 「完」の大きな判を、空から押す
  kan(W, q, m) { const p = P(W); q.v = 0; q.pose = m.t < .5 ? 'raise' : 'cast'; q.at = 1; if (!m.on) { m.on = 1; m.n = 0; m.L = []; say(W, q, ['ここで、完で ございます。', '判を、いただきます。', 'ご愛読、ありがとうございました。']); } const N = q.half ? 5 : 3; if (m.n < N && m.t > m.n * .38) { m.n++; const a = R() * 6.28, r = m.n % 2 ? 0 : 2 + R() * 2.4, x = p.x + p.vx * .3 + S(a) * r, z = p.z + p.vz * .3 + K(a) * r, y = heightAt(x, z, q.y + 1); W.ring(x, z, 2.2, .95, { col: '#e2452c' }); m.L.push({ x, z, y, t: m.t + .95, g: word(W, 26, x, y + 12, z, 3, '#ff5a48', { hold: 1 }) }); } stampAt(W, q, m, m.L); m.rest = q.next?.length ? .1 : 1.6; return m.t > N * .38 + 1.2; }, kan3(W, q, m) { q.next = ['kan', 'kan']; m.rest = 0; void W; return true; },
  // 大きな消しゴムで、一直線に消す
  kesu(W, q, m, dt, d, to) { const N = q.next?.length; if (!m.on) { m.on = 1; m.h = q.h = to; m.len = Math.max(5, W.reach(q, to, d + 6)); W.line(q.x, q.z, to, m.len, 3, .8); sfx('growl', .3); word(W, 28, q.x, q.y + 2.7, q.z, 1, '#ffffff', { life: .7 }); } q.v = 0; q.pose = m.t < .8 ? 'heave' : ''; if (m.t > .8) { m.pass = 1; const s = 20 * dt; m.go = (m.go || 0) + s; q.x += S(m.h) * s; q.z += K(m.h) * s; q.v = 9; q.ph += 22 * dt; if (R() < dt * 40) W.g.hydro.fx.spray(q.x, q.y + .3, q.z, { n: 2, s: 2, up: 2, c: ['#ffffff', '#f3c3c8'], r: .1, life: .7 }); if (!m.hit && D(P(W).x - q.x, P(W).z - q.z) < 1.9) m.hit = W.strike(q, 17); if (m.go > m.len) { q.v = 0; m.rest = N ? .08 : 1.5; return true; } } return false; }, kesu2(W, q, m) { q.next = ['kesu', 'kesu', 'kesu']; m.rest = 0; void W; return true; },
  // 「おしまい」を、ゆかすれすれに。跳んでかわす
  oshi(W, q, m, dt, d, to) { face(q, to, m.t < .6 ? dt : 0); q.v = 0; q.pose = 'cast'; q.at = clamp((m.t - .4) / .4, 0, 1); if (!m.on) { m.on = 1; m.L = (q.half ? [-.8, -.4, 0, .4, .8] : [-.45, 0, .45]).map(a => to + a); for (const h of m.L) W.line(q.x, q.z, h, 13, 1.6, .75); sfx('whoosh', 1.4); say(W, q, ['おしまい、おしまい、おしまい。', '次回予告は、ございません。']); } if (!m.hit && m.t > .75) { m.hit = 1; sfx('blast', .3); for (const h of m.L) W.shots.push({ k: 'glyph', w: 27, x: q.x + S(h), y: q.y + .7, z: q.z + K(h), h, v: 10, r: 1.05, dmg: 9, s: 1.35, c: '#ffb0a4', t: 0, life: 2, low: 1 }); } m.rest = q.next?.length ? 0 : 1.2; return m.t > 1.4; }, oshi2(W, q, m) { q.next = ['oshi', 'kan']; m.rest = 0; void W; return true; },
  // ページを閉じる: 左右から紙が倒れてくる。まんなかの折り目だけが、すきま
  tojiru(W, q, m) { const p = P(W); q.v = 0; q.pose = m.t < 1.5 ? 'raise' : 'cast'; q.at = 1; if (!m.on) { m.on = 1; const s = R() < .5 ? -1 : 1; m.x = p.x + s * (2.6 + R() * 1.6); if (Math.abs(m.x - q.home[0]) > 10) m.x = q.home[0] + Math.sign(m.x - q.home[0]) * 9; m.z = p.z; for (const e of [-1, 1]) W.line(m.x + e * 8.2, m.z - 13, 0, 26, 13.6, 1.6); say(W, q, ['本を、とじます。…折り目に、ご注意ください。', 'まんなかへ どうぞ。はさまれませんように。']); sfx('growl', .5); }
    if (!m.hit && m.t > 1.6) { m.hit = 1; sfx('stamp'); W.io.jolt(.5); word(W, 37, m.x, q.y + 2.4, m.z, 2, '#ffffff', { life: .9 }); for (const e of [-1, 1]) for (let i = 0; i < 9; i++) W.io.puff(m.x + e * (2 + i * 1.3), q.y + .2, m.z + (R() - .5) * 20, { s: 5, up: 1.6, r: .24, grow: 1.1, life: .6, c: '#f4efe2' }); if (Math.abs(p.x - m.x) > 1.45 && Math.abs(p.x - m.x) < 15 && Math.abs(p.z - m.z) < 13.4) W.strike({ x: p.x + (p.x > m.x ? 1 : -1), z: p.z }, 20, 1, 0); } m.rest = 1.7; return m.t > 2.1; } });
// 飾り: たおれてくる大きなページ、ウチキリの大きな消しゴム、仲間の頭の上の点
export function deco2(g, words, A) {
  const t = g.time; for (const q of g.peds) { if (!q.vil?.startsWith('uchikiri') || q.ko || q.hide) continue; const m = q.mv;
    if (m?.k === 'tojiru' && m.x !== undefined) { const u = clamp(m.t / .35, 0, 1), f = clamp((m.t - .35) / 1.25, 0, 1) ** 3 * 1.55, o = m.t > 1.75 ? clamp((2.1 - m.t) * 3, 0, 1) : 1; for (const e of [-1, 1]) { const X = r => m.x + e * (1.4 + S(f) * r * u), Y = r => q.y + .06 + K(f) * r * u, a = { h: Math.PI / 2, p: e * f }; A.put('page', X(6.8) + e * .05, Y(6.8) - .03, m.z, 26.6 * o, 14 * u * o, 1, '#a8895a', a); A.put('page', X(6.8), Y(6.8), m.z, 26 * o, 13.6 * u * o, 1, '#f0dfb6', a); for (let i = 0; i < 9; i++) A.put('page', X(1.8 + i * 1.25) - e * .05, Y(1.8 + i * 1.25) + .03, m.z + (i % 3 === 2 ? 3 : 0), (i % 3 === 2 ? 16 : 22) * o, .3 * u, 1, '#8d8298', a); } }
    const w = m?.k === 'kesu', h = q.h, x = q.x + S(h) * (w ? 1.3 : -.75), z = q.z + K(h) * (w ? 1.3 : -.75); A.put('gomu', x, q.y + (w ? .75 : 1.5 + S(t * 2) * .06), z, w ? 1.5 : .62, w ? 1.5 : .62, w ? 1.5 : .62, '#ffffff', { h, p: w ? 0 : .5, r: w ? S(t * 40) * .05 : .6 }); if (q.vil === 'uchikiri2') for (let i = 0; i < 5; i++) { const a = t * .7 + i * 1.257; A.put('page', q.x + S(a) * 1.8, q.y + 1.3 + S(t * 1.6 + i) * .4, q.z + K(a) * 1.8, .5, .7, 1, '#ffffff', { h: a, r: S(t + i) * .3 }); } }
  for (const a of g.allies?.L || []) if (a.w && !(a.dn > 0)) words.now(a.w, a.x, a.y + 2.35 * (a.scale || 1), a.z, a.w === 13 ? .62 : .8, a.w === 13 ? '#d8c2ff' : '#bfe8ff', 0); }
