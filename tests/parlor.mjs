// 出玉率の確認: node tests/parlor.mjs。釘は強さごとに並列で測り、大当たりは期待値で合算する (ばらつきを抑えるため)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { Slot, Pachi, BET } from '../src/parlor.js'; import { rng } from '../src/world.js';
if (!isMainThread) {
  const { pow, open } = workerData, p = new Pachi(rng(9 + pow * 100 | 0)), dt = 1 / 40; p.credit = 1e6; p.draw = () => {}; let shot = 0; const c = { start: 0, side: 0, net: 0 };
  for (let t = 0; t < (open ? 200 : 700); t += dt) { if (open) { p.net = 9; p.caught = 0; } if (p.wait <= 0) { p.fire(pow); shot++; } p.step(dt); for (const e of p.ev) if (e in c) c[e]++; p.ev.length = 0; p.queue = 0; } parentPort.postMessage({ pow, open, shot, ...c });
} else {
  let bad = 0; const check = (n, v, lo, hi) => { const ok = v >= lo && v <= hi; if (!ok) bad++; console.log(ok ? 'ok' : 'NG', n, (v * 100).toFixed(1) + '%'); };
  for (const high of [false, true]) { const R = rng(7), s = new Slot(R); s.high = high; let out = 0; const n = 150000; for (let i = 0; i < n; i++) { s.credit = BET; s.cool = 0; s.spin(); for (let k = 0; k < 3; k++) { s.cool = 0; s.pos[k] += R() * 14; s.stop(); } out += s.win; } check(`スロット ${high ? '満潮' : '通常'} (適当に止める)`, out / n / BET, .8, 1); }
  const run = d => new Promise((ok, ng) => new Worker(new URL(import.meta.url), { workerData: d }).on('message', ok).on('error', ng)), P = [.15, .25, .35, .45, .6, .8], jobs = P.flatMap(pow => [{ pow }, { pow, open: 1 }]), res = []; await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) res.push(await run(jobs.shift())); }));
  let best = [0, 0]; for (const pow of P) { const a = res.find(r => r.pow === pow && !r.open), b = res.find(r => r.pow === pow && r.open), s = a.start / a.shot, base = s * 4 + a.side / a.shot * 2, f = b.net / b.shot, got = Math.min(28, 52 * f), r = [22, 19].map(o => base + s / o * got * 12); r.forEach((v, i) => best[i] = Math.max(best[i], v)); console.log(`  強さ${pow}: 始動 ${(s * 100).toFixed(1)}% 脇 ${(a.side / a.shot * 100).toFixed(1)}% 網 ${(f * 100).toFixed(0)}% → 通常 ${(r[0] * 100).toFixed(0)}% 満潮 ${(r[1] * 100).toFixed(0)}%`); }
  check('パチンコ 通常 (一番よい強さ)', best[0], .8, 1.02); check('パチンコ 満潮 (一番よい強さ)', best[1], .85, 1.15); process.exit(bad ? 1 : 0);
}
