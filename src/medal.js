// 大型プッシャー「潮騒コンボ」: 3つのSTART → スロット、大玉落とし → 抽選盤 → 金と銀のジャックポット、換金つき
import { sfx } from './audio.js';
import { cutin } from './arcade.js';
const W = 360, H = 640, R = 10, BR = 24, TOP = 210, EDGE = 520, PRICE = 500, PACK = 50, CASH = 6;
const SYM = ['7', '★', '波', '魚', '灯'], COL = ['#ff5a5a', '#ffd23f', '#5ac8ff', '#7ee08a', '#ff9ad5'];
// 抽選盤の8ポケット (0 = JPチャンス)
const sx = (x, y) => W / 2 + (x - W / 2) * (.68 + .32 * (y - TOP) / (EDGE - TOP));

export function openMedal(g) {
  const s = g.save; s.medal ||= 0; s.medalJP ||= 150; s.medalGold ||= 500; s.lit ||= [];
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:60;background:radial-gradient(#3a1d63,#070b1c);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#fff;font-weight:bold';
  const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; cv.style.cssText = 'height:76vh;max-width:98vw;object-fit:contain;touch-action:none';
  const info = document.createElement('div'), row = document.createElement('div'); info.style.cssText = 'font-size:13px;text-align:center'; row.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center';
  const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font-size:14px;font-weight:bold;padding:10px 12px;border:0;border-radius:10px;background:#f7eeda;color:#17222b'; b.onclick = f; row.append(b); return b; };
  let auto = false, cool = 0, t = 0, queue = 0, spin = 0, reels = [0, 1, 2], wheel = null, jp = null, msg = '赤いSTARTを通すとスロットが回る', flash = 0, shower = 0, ballT = 8, kaku = 0, lcd = null, idle = 3, rain = 0, alive = true, last = performance.now();
  const coins = [];
  for (let y = TOP + 70, n = 0; y < EDGE - 8; y += 19, n++) for (let x = 22 + (n % 2) * 10; x < W - 18; x += 21) coins.push({ x, y, r: R });
  const ball = () => coins.push({ x: 70 + Math.random() * 220, y: TOP + 80, r: BR, ball: 1 });
  ball();
  const drop = x => { if (s.medal <= 0) { msg = 'メダルがない。借りよう'; auto = false; return; } s.medal--; s.medalJP += .15; s.medalGold += .25; coins.push({ x: Math.max(R + 6, Math.min(W - R - 6, x + (Math.random() - .5) * 10)), y: TOP - 30, r: R, fall: .5 }); };
  btn(`${PACK}枚借りる ¥${PRICE}`, () => { if (s.money < PRICE) { msg = 'お金が足りない'; return; } s.money -= PRICE; s.medal += PACK; sfx('pick'); g.store(); });
  const ab = btn('オート: オフ', () => { auto = !auto; ab.textContent = `オート: ${auto ? 'オン' : 'オフ'}`; });
  btn(`換金 (1枚¥${CASH})`, () => { if (!s.medal) return; const v = s.medal * CASH; s.money += v; msg = `${s.medal}枚を ¥${v} に換金した`; s.medal = 0; auto = false; ab.textContent = 'オート: オフ'; sfx('win'); g.store(); });
  btn('やめる', () => { alive = false; box.remove(); g.store(); });
  cv.onpointerdown = e => { const r = cv.getBoundingClientRect(), k = Math.min(r.width / W, r.height / H), x = (e.clientX - r.left - (r.width - W * k) / 2) / k; drop(W / 2 + (x - W / 2) / .68); };
  box.append(cv, info, row); document.body.append(box);
  const c = cv.getContext('2d'); c.scale(2, 2);
  const show = (k, line) => { lcd = { k, line, t }; idle = 12; };
  const pay = (n, text) => { shower += n; flash = 1.8; msg = text; sfx('win'); };
  const gates = () => [-1, 0, 1].map(k => W / 2 + k * 90 + Math.sin(t * 1.3) * 35);
  function step(dt) {
    t += dt; flash = Math.max(0, flash - dt); kaku = Math.max(0, kaku - dt);
    if ((idle -= dt) <= 0) show(...[['nagi', '大玉を狙っていこう!'], ['hero', 'STARTを通して!'], ['isekai', 'お宝の気配がする']][(Math.random() * 3) | 0]);
    if (rain > 0 && Math.random() < dt * 14) { rain--; coins.push({ x: 30 + Math.random() * 300, y: TOP + 45, r: R, fall: .25, used: 1 }); }
    const face = TOP + 40 + Math.sin(t * 1.8) * 34;
    if (auto && (cool -= dt) <= 0) { cool = .4; drop(gates()[(Math.random() * 3) | 0]); }
    if ((ballT -= dt) <= 0) { ballT = 25; if (coins.filter(q => q.ball).length < 2) { ball(); msg = 'ボール払い出し! 手前に落とそう'; sfx('pick'); show('nagi', '大玉が出たよ!'); } }
    if (shower > 0 && Math.random() < dt * 30) { const n = Math.min(shower, 4); shower -= n; s.medal += n; }
    for (const q of coins) { if (q.fall > 0) { q.fall -= dt; q.y += 90 * dt; if (!q.used && q.fall < .15 && gates().some(x => Math.abs(q.x - x) < 13)) { q.used = 1; queue = Math.min(queue + 1, 4); } } else if (q.y < face + q.r) q.y = face + q.r; }
    for (let it = 0; it < 4; it++) for (let i = 0; i < coins.length; i++) { const a = coins[i]; if (a.fall > 0) continue; for (let j = i + 1; j < coins.length; j++) { const b = coins[j]; if (b.fall > 0) continue; const dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * .94, d = dx * dx + dy * dy; if (d < m * m && d > .01) { const L = Math.sqrt(d), p = (m - L) / L, wa = a.ball ? .25 : b.ball ? .75 : .5; a.x -= dx * p * wa; a.y -= dy * p * wa; b.x += dx * p * (1 - wa); b.y += dy * p * (1 - wa); } } a.x = Math.max(a.r, Math.min(W - a.r, a.x)); }
    for (let i = coins.length - 1; i >= 0; i--) if (coins[i].y > EDGE) { const q = coins.splice(i, 1)[0]; if (q.ball) { if (!wheel) wheel = { a: Math.random() * 6.28, v: 8 + Math.random() * 4 }; msg = 'ステーションチャレンジ!'; sfx('win'); show('hero', '抽選盤、回すよ!'); } else if (q.x > 34 && q.x < W - 34) s.medal++; }
    if (!spin && queue > 0 && !wheel && !jp) { queue--; spin = 1.5; }
    if (spin) { spin -= dt; reels = reels.map((v, k) => spin > (2 - k) * .3 ? (Math.random() * 5) | 0 : v);
      if (spin <= 0) { spin = 0; if (Math.random() < (kaku ? .3 : .07)) reels = [reels[0], reels[0], reels[0]];
        if (reels[0] === reels[1] && reels[1] === reels[2]) { pay([50, 30, 20, 15, 10][reels[0]] * (kaku ? 2 : 1), `${SYM[reels[0]]} 揃い!`); show('isekai', `${SYM[reels[0]]} 揃い!`); if (reels[0] === 0) ball(); } } }
    const turn = o => { o.a += o.v * dt; o.v -= dt * 1.8; return o.v <= 0 ? Math.floor((((o.a % 6.283) + 6.283) % 6.283) / 6.283 * 8) : -1; };
    const balls = n => { for (let i = 0; i < n; i++) ball(); }, hen = () => { kaku = 60; flash = 2; msg = '確変突入! 60秒は揃いやすく2倍'; show('hero', '確変突入!'); sfx('win'); };
    if (wheel) { const k = turn(wheel); if (k >= 0) { wheel = null;
      if (k === 0) { jp = { a: Math.random() * 6.28, v: 9 + Math.random() * 4 }; msg = 'JPチャンス!!'; flash = 1; show('isekai', 'JPチャンス到来!'); }
      else if (k === 2 || k === 6) { const n = k === 6 ? 2 : 1; balls(n); msg = `大玉 ${n}個追加!`; show('nagi', msg); sfx('pick'); }
      else if (k === 3) hen();
      else if (k === 5) { rain = 40; msg = 'メダルシャワー! 台に40枚'; show('nagi', 'メダルの雨だ!'); sfx('win'); }
      else { const n = { 1: 30, 4: 50, 7: 80 }[k]; pay(n, `${n}枚獲得!`); show('hero', msg); } g.store(); } }
    if (jp) { const k = turn(jp); if (k >= 0) { jp = null;
      if (k === 0) { const n = Math.round(s.medalGold); pay(n, `ゴールドJACKPOT ${n}枚!!`); s.medalGold = 500; show('hero', 'ゴールドJACKPOT!!'); }
      else if (k === 4) { const n = Math.round(s.medalJP); pay(n, `シルバーJACKPOT ${n}枚!`); s.medalJP = 150; show('isekai', 'シルバーJACKPOT!'); }
      else if (k === 2 || k === 6) { balls(2); msg = '大玉 2個追加!'; show('nagi', msg); }
      else if (k === 3 || k === 7) hen();
      else { const n = k === 1 ? 60 : 80; pay(n, `${n}枚獲得!`); } g.store(); } }
    draw(face);
  }
  const disc = (x, y, rx, f, ry = rx) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const text = (v, x, y, px, f) => { c.font = `900 ${px}px sans-serif`; c.lineWidth = 4; c.strokeStyle = '#000a'; c.strokeText(v, x, y); c.fillStyle = f; c.fillText(v, x, y); };
  const shine = (x, y, r, a, b, d) => { const q = c.createRadialGradient(x - r * .35, y - r * .35, 1, x, y, r); q.addColorStop(0, a); q.addColorStop(.6, b); q.addColorStop(1, d); return q; };
  function draw(face) {
    c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#140c33'; c.fillRect(0, 0, W, 150); c.strokeStyle = '#d9a93a'; c.lineWidth = 5; c.strokeRect(3, 3, W - 6, 144);
    for (let i = 0; i < 30; i++) disc(12 + i * 11.6, 146, 3, (i + (t * 8 | 0)) % 3 ? '#35518f' : '#8fd8ff');
    text('GOLD JACKPOT', W / 2, 16, 13, '#ffe28a'); text(Math.round(s.medalGold), W / 2, 40, 34, '#ffc933'); text(`SILVER ${Math.round(s.medalJP)}`, W / 2, 68, 17, '#d8ecff');
    reels.forEach((v, k) => { c.fillStyle = '#fff'; c.fillRect(84 + k * 66, 84, 60, 52); text(SYM[v], 114 + k * 66, 111, 34, COL[v]); });
    if (kaku) text(`確変 ${Math.ceil(kaku)}秒`, 44, 112, 14, `hsl(${(t * 300) % 360},95%,65%)`);
    if (lcd && t - lcd.t < 1.8) { c.save(); c.beginPath(); c.rect(6, 6, 348, 138); c.clip(); c.translate(0, -12); c.scale(1, .78); cutin(c, lcd.k, lcd.line, t - lcd.t); c.restore(); }
    const quad = (y0, y1, x0, x1, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(sx(x0, y0), y0); c.lineTo(sx(x1, y0), y0); c.lineTo(sx(x1, y1), y1); c.lineTo(sx(x0, y1), y1); c.fill(); };
    quad(TOP - 45, EDGE, -8, W + 8, '#d9a93a'); quad(TOP - 45, EDGE, 0, W, '#3b4668'); quad(TOP - 45, face, 0, W, '#8d9abb'); quad(face - 7, face, 0, W, '#eef3ff');
    for (const x of gates()) { const px = sx(x, TOP - 18); disc(px, TOP - 18, 17, '#d9a93a', 10); disc(px, TOP - 18, 11, '#300', 6); text('START', px, TOP - 34, 10, '#7ee08a'); }
    for (const q of [...coins].sort((a, b) => a.y - b.y)) { const k = sx(q.x + 1, q.y) - sx(q.x, q.y), x = sx(q.x, q.y); if (q.ball) { disc(x, q.y + 8, q.r * k, '#0006', q.r * k * .5); disc(x, q.y - 8, q.r * k, shine(x, q.y - 8, q.r * k, '#fffbe0', '#e8b23a', '#7a4d05')); } else { disc(x, q.y + 3, q.r * k, '#6f7688', q.r * k * .72); disc(x, q.y, q.r * k, shine(x, q.y, q.r * k, '#fff', '#c9ced9', '#8a92a6'), q.r * k * .72); } }
    c.fillStyle = '#eef3ff'; c.fillRect(34, EDGE, W - 68, 6); text('◀ OUT', 20, EDGE + 18, 10, '#f77'); text('OUT ▶', W - 20, EDGE + 18, 10, '#f77');
    text(`MEDAL ${s.medal}`, W / 2, EDGE + 40, 26, '#fff'); text('大玉を手前に落とすと抽選盤', W / 2, EDGE + 72, 13, '#ffe28a');
    const w = jp || wheel; if (w) { disc(180, 350, 140, '#d9a93a'); const L = jp ? ['GOLD', '60枚', '大玉2', '確変', 'SILVER', '80枚', '大玉2', '確変'] : ['JP', '30枚', '大玉', '確変', '50枚', '雨', '大玉2', '80枚']; L.forEach((v, k) => { c.fillStyle = k === 0 ? '#ffb300' : k % 2 ? '#3b1d6e' : '#8b2b7a'; c.beginPath(); c.moveTo(180, 350); c.arc(180, 350, 130, k * .785, (k + 1) * .785); c.fill(); const a = (k + .5) * .785; text(v, 180 + Math.cos(a) * 88, 350 + Math.sin(a) * 88, 17, '#fff'); }); disc(180, 350, 34, '#140c33'); text(jp ? 'JP!' : 'STATION', 180, 350, 13, '#ffe28a'); const x = 180 + Math.cos(w.a) * 115, y = 350 + Math.sin(w.a) * 115; disc(x, y, 14, shine(x, y, 14, '#fff', '#e8b23a', '#7a4d05')); }
    if (flash > 0) { c.fillStyle = `hsla(${(t * 700) % 360},90%,60%,${flash * .18})`; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) disc((i * 97 + t * 90) % W, (i * 61 + t * 260) % H, 3, COL[i % 5]); }
  }
  (function loop(now) { if (!alive) return; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; step(dt); info.textContent = `所持金 ¥${s.money} — ${msg}`; requestAnimationFrame(loop); })(last);
}
