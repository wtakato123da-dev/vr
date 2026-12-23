// 戦車の仕事の中身。start で並べ、tick が true なら成功、文字列なら失敗、配列なら表示
import { sfx } from './audio.js';
const near = (L, p) => L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0], far = (q, p, d) => q && Math.hypot(q.x - p.x, q.z - p.z) > d ? [q.x, q.z] : null;
const BLUE = '#3d6fb0', RUST = '#9a5238';
export const BATTLES = {
  /* 大演習: 的を撃ち、模擬戦に勝つ */
  drill: {
    start(g, A, s) { g.setHour(10.4); s.c = A.put(1045, -536, Math.PI); s.left = 110; A.area = [930, -688, 1180, -560]; for (const [x, z, to] of [[960, -610], [1018, -630], [1092, -616], [1150, -640], [990, -672], [1062, -676, 16], [1120, -680], [1160, -668, 12]]) { const q = A.target(x, z); if (to) { q.to = to; q.x0 = x; } } s.n = A.marks.length; },
    tick(g, A, s, dt) { const p = g.player, T = document.body.classList.contains('touch'); if (!s.ph) { const L = A.marks.filter(q => !q.off); if (!L.length) { s.ph = 1; s.c.hp = 100; g.ui.banner('模擬戦', '青い戦車を三台とも止めろ'); sfx('alert'); for (const [x, z] of [[950, -684], [1066, -686], [1160, -684]]) A.foe('tank', x, z, 0, { col: BLUE, name: '青組の戦車', dmg: 9, gap: 4.8, err: .035 }); return null; } if ((s.left -= dt) <= 0) return '時間切れ'; const q = near(L, p); return ['射場の的をすべて撃つ', `残り ${L.length}枚 ・ ${Math.ceil(s.left)}秒 ・ ${T ? '「主砲」' : 'クリック'}で撃つ`, far(q, p, 90)]; }
      const F = A.foes; if (!F.length) return true; const q = near(F, p); return ['青組の戦車に勝つ', `残り ${F.length}台 ・ 車体 ${Math.max(0, Math.round(s.c.hp))}% ・ 赤い線が見えたら動く`, far(q, p, 70)]; } },
  /* 第四部: アカガネの本隊と、巨大戦車オオサビ */
  rust: {
    start(g, A, s) { g.setHour(10.2); s.c = A.put(1012, -884, 0); s.w = -1; s.gap = 1.5; A.area = [930, -905, 1180, -778]; s.pal = A.foe('tank', 980, -888, .3, { ally: 1, col: '#5d6650', name: 'イワオ教官', hp: 300 }); },
    tick(g, A, s, dt) { const p = g.player, F = A.foes; if (s.pal?.dead) s.pal = null; if (!F.length) { if ((s.gap -= dt) > 0) return ['赤い旗が、煙の中から近づいてくる…', '']; s.gap = 3; if (++s.w > 2) return true; s.c.hp = 100; g.ui.banner(['赤錆団の前衛', '左右からの戦車隊', '巨大戦車「オオサビ」'][s.w], `第${s.w + 1}波`); sfx('alert'); const K = (t, L, o) => { for (const [x, z] of L) A.foe(t, x, z, 3.14, { col: RUST, name: t === 'tank' ? '赤錆団の戦車' : '赤錆団の武装車', ...o }); };
        if (s.w === 0) { K('truck', [[905, -760], [1130, -782]]); K('tank', [[1080, -783]], { dmg: 10, gap: 5 }); } if (s.w === 1) { K('tank', [[900, -748], [1170, -800], [1090, -784]], { gap: 5.4, dmg: 10 }); K('truck', [[904, -730]]); } if (s.w === 2) { K('tank', [[1080, -783]], { hp: 380, col: '#5a1518', name: 'オオサビ', title: '赤錆団の巨大戦車', vip: 1, mus: 'last', dmg: 13, gap: 3.6, keepD: 48, boss: 1 }); K('truck', [[905, -742], [1172, -806]]); } return null; }
      const q = near(F, p); return [['前衛を止める', '戦車隊を食い止める', '「オオサビ」を止める'][s.w], `残り ${F.length}台 ・ 車体 ${Math.max(0, Math.round(s.c.hp))}%`, far(q, p, 60)]; } },
  /* 灰谷の停戦を破った武装集団から、村を守る */
  border: {
    start(g, A, s) { g.setHour(16.3); s.c = A.put(1012, -884, 0); s.town = 100; s.w = -1; s.gap = 2; A.area = [930, -905, 1180, -778]; s.pal = A.foe('tank', 968, -882, .3, { ally: 1, col: '#5b7fa6', name: '監視団', hp: 260 }); },
    shell(s, v) { s.town = Math.max(0, s.town - v); },
    tick(g, A, s, dt) { const p = g.player, F = A.foes, V = [1012, -935]; if (s.pal && s.pal.dead) s.pal = null; if (!F.length) { if ((s.gap -= dt) > 0) return ['赤錆団が尾根を越えてくる…', `村の無事 ${Math.ceil(s.town)}%`]; s.gap = 3.5; if (++s.w > 2) return true; s.c.hp = Math.min(100, s.c.hp + 40); g.ui.banner(['武装車の群れ', '戦車隊', '団長車「テッツイ」'][s.w], `第${s.w + 1}波`); sfx('alert'); const K = (t, L, o) => { for (const [x, z] of L) A.foe(t, x, z, 3.14, { col: RUST, tgt: V, name: t === 'tank' ? '赤錆団の戦車' : '赤錆団の武装車', ...o }); };
        if (s.w === 0) K('truck', [[905, -760], [900, -742], [1130, -782], [1172, -800]]); if (s.w === 1) { K('tank', [[900, -748], [1170, -800], [1090, -784]]); K('truck', [[904, -730]]); } if (s.w === 2) { K('truck', [[905, -742], [1172, -806]]); K('tank', [[1080, -783]], { hp: 290, col: '#7a1f22', name: '団長車テッツイ', dmg: 20, gap: 3.4, keepD: 50, boss: 1 }); } return null; }
      if (s.town <= 0) return '村を守りきれなかった'; const q = near(F, p); return [['武装車を止める', '戦車隊を食い止める', '団長車「テッツイ」を止める'][s.w], `残り ${F.length}台 ・ 車体 ${Math.max(0, Math.round(s.c.hp))}% ・ 村 ${Math.ceil(s.town)}%`, far(q, p, 60)]; } },
};
