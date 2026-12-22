// 潮時シティ — 本体: 状態、操作、カメラ、警備隊、毎フレームの処理
import * as T from '../vendor/three.module.min.js';
import { buildWorld, buildSky, heightAt, pushOut, blocked, shoreDist, districtAt, rng, line, N, P, EDGE, PLACES, PIER, decks, doors, clamp, lerp, hook } from './world.js';
import { Fleet, Crowd, TYPES, LOOKS, stepCar, carPairs, stepTraffic, placeTraffic, randomLane, driveTo, spawnPed, stepPed, knock, scare, angDiff, pick } from './actors.js';
import { buildRooms } from './interiors.js';
import { Arcade } from './arcade.js';
import { buildPark } from './park.js';
import { inRegion, inTunnel, route as wayTo, placeName, follow } from './inaka.js';
import { buildVillage } from './village.js';
import { Tune, effect, RIMS } from './tune.js';
import { Fight } from './fight.js';
import { Gym, body, TRACK } from './gym.js';
import { Outdoor, FISH, SPOTS } from './outdoor.js';
import { Story } from './missions.js';
import { UI, gridPath } from './ui.js';
import { Jukebox } from './jukebox.js';
import { audio, startAudio, sfx, wind, audioFrame, STATIONS, stationName, radioNext, mute, suspend } from './audio.js';

const $ = id => document.getElementById(id), KEY = 'shiodoki-1', touch = matchMedia('(pointer:coarse)').matches, low = touch;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
const fresh = () => ({ money: 120, mission: 0, floats: [], hour: 15.6, cap: 0, top: null });
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: !low, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
let ratio = Math.min(devicePixelRatio, low ? 1.5 : 2);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .25, 2000);
const resize = () => { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
try { await Promise.race([Promise.all([document.fonts.load('40px "Dela Gothic One"', '潮見食堂喫茶ネコゼふくろ湯うみどり書房でんき堂まるいち鮮魚ラーメン凪カラオケ波音潮騒ジム釣り潜水空')]), new Promise(r => setTimeout(r, 2500))]); } catch {}

const city = new T.Group(); scene.add(city); const world = buildWorld(city, low), sky = buildSky(scene, low), fleet = new Fleet(scene), crowd = new Crowd(scene), indoor = buildRooms(scene), park = buildPark(city, world), inaka = buildVillage(scene, low);
// 車体とガラスに映る空
{ const e = new T.Scene(), c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d'), k = x.createLinearGradient(0, 0, 0, 128); [[0, '#5fa8dc'], [.42, '#d8ecf0'], [.5, '#ffe9cc'], [.53, '#8d8478'], [1, '#4a4a4c']].forEach(a => k.addColorStop(...a)); x.fillStyle = k; x.fillRect(0, 0, 8, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; e.add(new T.Mesh(new T.SphereGeometry(10, 16, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide }))); const pg = new T.PMREMGenerator(renderer); scene.environment = pg.fromScene(e).texture; pg.dispose(); }
const spot = new T.SpotLight('#ffe9c4', 0, 60, .55, .6, 1.2); scene.add(spot, spot.target);
const save = load() || fresh();
const player = { x: PLACES.shokudo.x + 1, y: .12, z: PLACES.shokudo.z + 5, h: Math.PI, v: 0, vy: 0, vx: 0, vz: 0, hp: 100, charge: 3, ph: 0, look: LOOKS.player, car: null, down: 0, downT: 0, aim: 0, pose: '' };
const g = { world, fleet, cars: fleet.cars, peds: [], player, save, time: 0, hour: save.hour ?? 15.6, tide: -3, heat: 0, hidden: 0, camYaw: Math.PI, camPitch: .22, way: null, path: null, target: null, state: 'title', prompt: null, stats: {} };
g.park = park; g.inaka = inaka; g.spots = SPOTS; g.ride = null; g.inside = null; // 店の中にいる間は { room, door }
g.at = () => g.sport?.kind === 'dive' ? { ...player, ...g.sport.back, y: 0, car: null } : g.inside ? { ...player, x: g.inside.door.x, z: g.inside.door.z, h: Math.atan2(-g.inside.door.nx, -g.inside.door.nz), car: null } : player;
Object.defineProperty(g, 'level', { get: () => Math.floor(g.heat) });
const tideOf = h => -3.1 + 1.9 * Math.cos((h - 1) / 12 * Math.PI * 2);
const ui = g.ui = new UI(g), story = g.story = new Story(g), arcade = g.arcade = new Arcade(g);
g.store = () => { save.hour = g.hour; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
g.money = v => { save.money = Math.max(0, save.money + v); const e = $('gain'); e.textContent = (v < 0 ? '−¥' : '+¥') + Math.abs(Math.round(v)); e.className = v < 0 ? 'minus' : ''; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; };
g.setHour = h => { g.hour = h; g.tide = tideOf(h); };
g.vehicle = (type, x, z, h, o = {}) => { for (const c of [...g.cars]) if (c !== player.car && Math.hypot(c.x - x, c.z - z) < 5) fleet.remove(c); return fleet.spawn(type, x, z, h, 'parked', { keep: 1, ...o }); };
g.bossFlee = () => { const c = g.gangCar, b = g.boss; g.peds = g.peds.filter(p => p !== b); if (!c || c.gone || c === player.car || c.hp < 50) g.gangCar = g.vehicle('sedan', 270, 157, Math.PI / 2, { col: '#15171c' }); Object.assign(g.gangCar, { mode: 'rival', keep: 1, flee: 1, sp: .6, k: 0, goal: null, crew: 0, hp: 100 }); if (!player.car) { const v = g.vehicle('sport', player.x + Math.cos(g.camYaw) * 4, player.z - Math.sin(g.camYaw) * 4, Math.PI, { col: '#17a2a8' }); if (v) ui.toast('そばの車で追いかけろ!'); } };
g.bossOut = () => { const c = g.gangCar; c.mode = 'loose'; c.flee = 0; c.t = 0; c.hp = Math.max(20, c.hp); c.ctl = { throttle: 0, steer: 0, hand: 1 }; c.vx *= .2; c.vz *= .2; const s = heightAt(c.x + Math.cos(c.h) * 2, c.z - Math.sin(c.h) * 2, c.y) < c.y - 1 ? -1 : 1; g.boss = g.fight.add('boss', c.x + Math.cos(c.h) * 2 * s, c.z - Math.sin(c.h) * 2 * s, c.h, { mode: 'brawl' }); };
g.route = () => { const m = story.markers.find(m => m.goal), t = m ? [m.x, m.z] : g.way; const p = g.at(); g.path = t ? wayTo(p.x, p.z, ...t) : null; };

/* ---------- 粒子と目印 ---------- */
const PN = 260, parts = [], pm = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshLambertMaterial({ transparent: true, opacity: .62, depthWrite: false }), PN); pm.frustumCulled = false; scene.add(pm);
const puff = (x, y, z, o = {}) => { if (parts.length < PN) parts.push({ x, y, z, vx: (Math.random() - .5) * (o.s || 1), vy: o.up ?? 1, vz: (Math.random() - .5) * (o.s || 1), t: 0, life: o.life || .9, r: o.r || .25, grow: o.grow ?? 1.2, g: o.g || 0, c: o.c || '#ddd6cc' }); };
const M4 = new T.Matrix4(), C = new T.Color();
const ringMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u;varying vec3 c;void main(){u=uv;c=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec2 u;varying vec3 c;void main(){float a=pow(1.-u.y,1.6)*(.55+.2*sin(u.y*22.-t*5.));gl_FragColor=vec4(c*1.3,a);\n#include <colorspace_fragment>\n}' });
const marks = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0), ringMat, 12); marks.frustumCulled = false; marks.setColorAt(0, C.set('#fff')); marks.renderOrder = 2; scene.add(marks);
const crates = new T.InstancedMesh(new T.BoxGeometry(1.1, .9, 1.1), new T.MeshStandardMaterial({ color: '#f2b632', emissive: '#7a4a00', emissiveIntensity: .6 }), 8); crates.frustumCulled = false; crates.castShadow = true; scene.add(crates);
// 浮き玉: 街じゅうに 20 個
const FP = (() => { const R = rng(77), r = [[36, line(2) + 36], [22, line(6) + 30], [50, line(0) + 30], [PIER.x + 12, 405], [line(3) + 50, line(3) + 50], [-330, -330], [334, 20], [-334, 90], [150, 332], [36, line(4) + 20]]; for (const [c, q] of [[1, 3], [6, 1], [3, 6], [2, 0], [0, 6], [5, 6], [5, 7]]) r.push([line(c) + 36 + (R() - .5) * 8, line(q) + 36 + (q === 7 ? 18 : (R() - .5) * 6)]); r.push([301, 118], [-301, -78], [-90, 302]); return r.map(([x, z]) => { const y = heightAt(x, z, 0); return { x, z, y: y + (y > 1 ? 1.6 : 1) }; }); })();
const balls = new T.InstancedMesh(new T.SphereGeometry(.48, 18, 14), new T.MeshStandardMaterial({ color: '#38d6c4', emissive: '#12a08f', emissiveIntensity: .7, roughness: .1, metalness: .1, transparent: true, opacity: .85 }), 20); balls.frustumCulled = false; scene.add(balls);
const wave = new T.Mesh(new T.SphereGeometry(1, 24, 12, 0, 6.3, 0, 1.6).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#8ff5ea', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); scene.add(wave); let waveT = 1;

/* ---------- 出来事 ---------- */
const loud = c => clamp(1 - Math.hypot(c.x - player.x, c.z - player.z) / 60, 0, 1);
g.crash = (c, v, down) => { sfx('crash', clamp(v / 16, .15, 1) * loud(c)); if (v > 6) { c.hp -= (v - 5) * (c === player.car ? 1.05 : 1.5) * (1 - (c.mods?.body || 0) * .22) * (down ? .6 : 1); for (let i = 0; i < 6; i++) puff(c.x + Math.sin(c.h) * 1.6, c.y + .7, c.z + Math.cos(c.h) * 1.6, { s: 7, up: 3, g: 9, r: .09, grow: -.05, life: .6, c: '#ffb43a' }); if (c === player.car) { shake = Math.min(.6, v * .025); buzz(Math.min(90, v * 5)); if (v > 17) hurt((v - 16) * 1.3); } } };
g.bump = (a, b, v) => { const mine = a === player.car ? b : b === player.car ? a : null; g.crash(a, v * .8); if (v > 6) b.hp -= (v - 5) * 1.2; if (mine) { if (mine.mode === 'cop') g.crime(.5); else if (v > 5) g.crime(.18); if (mine.wasDriven && v > 9) g.honk(mine); } };
g.honk = c => { if (loud(c) > .3) sfx('horn', .5); };
g.land = (c, air) => { if (c !== player.car) return; for (let i = 0; i < 8; i++) puff(c.x, c.y + .2, c.z, { s: 6, up: .8 }); if (air > .95) { const pay = Math.round(air * air * 45); g.money(pay); ui.toast(`大ジャンプ ${air.toFixed(1)}秒  +¥${pay}`); } };
function hurt(v) { if (g.state !== 'play') return; player.hp -= v; player.regen = -6; $('hurt').style.opacity = Math.min(1, .3 + v / 40); setTimeout(() => $('hurt').style.opacity = 0, 180); if (player.hp <= 0) out('気絶した', '治療費', .08, [PLACES.shokudo.x, PLACES.shokudo.z + 5]); }
function out(t, why, cut, at) { if (g.state !== 'play') return; g.state = 'out'; const fee = Math.round(save.money * cut); story.fail(t); ui.banner(t, `${why} ¥${fee}`); $('fade').style.opacity = 1; setTimeout(() => { outdoor.end(); leave(true); save.money -= fee; g.clearHeat(); for (const c of [...g.cars]) if (c.mode === 'cop') fleet.remove(c); g.peds = g.peds.filter(p => !p.guard); g.peds = g.peds.filter(p => !p.foe); player.act = null; Object.assign(player, { x: at[0], z: at[1], y: .12, hp: 100, vy: 0, down: 0, downT: 0, h: Math.PI }); bust = 0; $('fade').style.opacity = 0; g.state = 'play'; g.store(); }, 1900); }
g.clearHeat = () => { g.heat = 0; g.hidden = 0; bust = 0; for (const c of [...g.cars]) if (c.mode === 'cop') { c.mode = 'loose'; c.t = 0; c.ctl = { throttle: 0, steer: 0, hand: 1 }; } for (const p of g.peds) if (p.guard) { p.guard = 0; p.mode = 'stand'; p.t = 0; } };
g.crime = (v, sure) => { if (!sure && g.heat < 1 && !g.peds.some(p => Math.hypot(p.x - player.x, p.z - player.z) < 34) && !g.cars.some(c => (c.mode === 'cop' || c.mode === 'traffic' || c.mode === 'rural') && Math.hypot(c.x - player.x, c.z - player.z) < 34)) return; const a = g.level; g.heat = Math.min(5.9, g.heat + v); if (g.level > a) { sfx('alert'); if (!a) ui.toast('警備隊に通報された'); } if (g.heat >= 1) g.hidden = 0; };
hook.tune = effect; hook.rims = RIMS; const tune = g.tune = new Tune(g, scene);
let bust = 0, copT = 0, shake = 0; g.hurt = v => hurt(v);
const fight = g.fight = new Fight(g, scene, { shake: v => { shake = Math.max(shake, v); }, buzz: ms => buzz(ms), star: (x, y, z, big) => { for (let i = 0; i < (big ? 9 : 5); i++) puff(x, y, z, { s: big ? 7 : 5, up: 1.5, g: 5, r: .07, grow: -.04, life: .35, c: i % 2 ? '#fff3b0' : '#ffb43a' }); } });
const gym = g.gym = new Gym(g), outdoor = g.outdoor = new Outdoor(g, scene, { puff, buzz: ms => buzz(ms), through: f => through(f), cam });
function guards(dt) {
  const lv = g.level, cops = g.cars.filter(c => c.mode === 'cop'); let seen = false, contact = false;
  if (!lv) { g.heat = Math.max(0, g.heat - dt * .02); bust = 0; }
  if (lv && cops.length < [0, 1, 2, 3, 4, 6][lv] && (copT -= dt) < 0) { copT = 2.2; const s = randomLane(player.x, player.z, 75, 150); if (s) { const c = fleet.spawn('guard', s.x, s.z, 0, 'cop', { cr: 1 }); if (c) { placeTraffic(c, s.i, s.j, s.d, s.s); c.v = 0; c.wp = null; } } }
  const under = player.y < -1.5, pv = player.car ? Math.abs(player.car.vf || 0) : 0;
  for (const c of cops) {
    const D = Math.hypot(c.x - player.x, c.z - player.z), foot = !player.car || pv < 3; if (D < (under && c.y > -1 ? 20 : 62)) seen = true;
    if (D > 190 || c.hp <= 0) { if (D > 60) fleet.remove(c); else c.ctl.throttle = 0; continue; }
    if (!c.crew) { c.ctl = { throttle: 0, steer: 0, hand: 1 }; if (D > 80) fleet.remove(c); continue; }
    if (foot && D < 13) { c.ctl.throttle = c.vf > 1 ? -1 : 0; c.ctl.hand = 1; if (Math.abs(c.vf || 0) < 3) { c.crew = 0; const sd = Math.random() < .5 ? 1 : -1; g.peds.push({ x: c.x + Math.cos(c.h) * 1.6 * sd, z: c.z - Math.sin(c.h) * 1.6 * sd, y: c.y, h: c.h, v: 0, ph: 0, look: LOOKS.guard(), mode: 'chase', guard: 1, t: 0, vx: 0, vy: 0, vz: 0, down: 0, scale: 1.02 }); sfx('door'); } }
    else driveTo(c, player.x + (player.car ? player.car.vx * .35 : 0), player.z + (player.car ? player.car.vz * .35 : 0), dt, .8 + lv * .06);
  }
  for (const p of g.peds) if (p.guard && !p.ko) { const D = Math.hypot(p.x - player.x, p.z - player.z); if (D < 45) seen = true; if (D > 70) p.dead = 1; if (D < 1.9 && p.mode === 'chase' && Math.abs(p.y - player.y) < 1.5 && pv < 3) contact = true; }
  bust = clamp(bust + (contact ? dt : -dt * .7), 0, 1.4); $('bust').hidden = bust < .1; $('bustbar').style.width = bust / 1.4 * 100 + '%'; if (bust >= 1.4) out('確保された', '反則金', .12, [PLACES.hq.x, PLACES.hq.z]);
  if (lv) { if (seen) g.hidden = 0; else if ((g.hidden += dt) > 5 + lv * 2.5) { g.clearHeat(); ui.toast('警備隊をまいた'); sfx('pick'); } }
}

/* ---------- 操作 ---------- */
let nosBtn = false; const keys = {}, look = { x: 0, y: 0, idle: 9 }, stick = { x: 0, y: 0, id: null }, hit = {}; let camMode = 0; const atk = { btn: false, t: 0, done: 0 };
const inp = () => { let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x, y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y, jump = keys.Space, run = keys.ShiftLeft || keys.ShiftRight || Math.hypot(stick.x, stick.y) > .92;
  for (const p of navigator.getGamepads?.() || []) if (p?.connected && p.axes.length > 1) { const d = v => Math.abs(v) < .16 ? 0 : v; x += d(p.axes[0]); y -= d(p.axes[1]); if (player.car) y += (p.buttons[7]?.value || 0) - (p.buttons[6]?.value || 0); look.x += d(p.axes[2] || 0) * 14; look.y += d(p.axes[3] || 0) * 9; if (d(p.axes[2] || 0)) look.idle = 0; jump ||= p.buttons[0]?.pressed; run ||= p.buttons[1]?.pressed; [[3, act], [2, strike], [9, pause], [8, openMap]].forEach(([b, f]) => { const v = p.buttons[b]?.pressed; if (v && !hit[b]) f(); hit[b] = v; }); break; }
  if (stick.id !== null && player.car) { x = Math.sign(x) * Math.abs(x) ** 1.4 * 1.15; y *= 1.9; } // 指で曲がりながらでも速度が落ちないように
  return { x: clamp(x, -1, 1), y: clamp(y, -1, 1), jump, run }; };
const press = { KeyE: () => act(), KeyF: () => strike(), KeyM: () => openMap(), KeyC: () => g.sport ? 0 : g.ride?.kind === 'train' ? inaka.cycle() : g.ride ? park.view() : camMode = (camMode + 1) % 3, KeyR: () => radio(), KeyH: () => player.car && sfx('horn'), KeyG: () => { if (g.state === 'play') tune.call(); }, Escape: () => g.state === 'music' ? music(false) : g.state === 'garage' ? tune.close() : $('mapbox').hidden ? pause() : openMap(), KeyP: () => pause() };
addEventListener('keydown', e => { if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) { if (g.state === 'play') e.preventDefault(); else return; } if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.ctrlKey || e.metaKey || e.repeat) return; keys[e.code] = true; if (g.state !== 'title') press[e.code]?.(); });
addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
let drag = null; const view = $('view');
view.addEventListener('pointerdown', e => { if (g.state !== 'play') return; if (e.pointerType === 'mouse') { if (document.pointerLockElement) { if (e.button === 0) { atk.btn = true; strike(); } return; } try { view.requestPointerLock()?.catch?.(() => {}); } catch {} } if (drag === null) { drag = e.pointerId; lx = e.clientX; ly = e.clientY; } });
let lx = 0, ly = 0; addEventListener('pointermove', e => { if (document.pointerLockElement === view) { look.x += e.movementX; look.y += e.movementY; look.idle = 0; } else if (e.pointerId === drag) { const k = e.pointerType === 'mouse' ? 1 : 2; look.x += (e.clientX - lx) * k; look.y += (e.clientY - ly) * k; lx = e.clientX; ly = e.clientY; look.idle = 0; } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerType === 'mouse') atk.btn = false; if (e.pointerId === drag) drag = null; });
const pad = $('stick'); const mv = e => { const b = pad.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / (r * .8), y = (e.clientY - b.top - r) / (r * .8); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = Math.abs(x) < .12 ? 0 : x; stick.y = Math.abs(y) < .12 ? 0 : y; $('knob').style.transform = `translate(${x * r * .55}px,${y * r * .55}px)`; };
pad.addEventListener('pointerdown', e => { stick.id = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch {} mv(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === stick.id) mv(e); }); for (const k of ['pointerup', 'pointercancel']) pad.addEventListener(k, () => { stick.id = null; stick.x = stick.y = 0; $('knob').style.transform = ''; });
const hold = (id, down, up) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); down(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, () => up?.()); };
hold('tJump', () => keys.Space = true, () => keys.Space = false); hold('tPulse', () => { atk.btn = true; strike(); }, () => atk.btn = false); hold('tNos', () => nosBtn = true, () => nosBtn = false); hold('tAct', () => act()); $('prompt').addEventListener('click', () => act()); $('tMap').onclick = () => openMap(); $('tPause').onclick = () => pause();
document.body.classList.toggle('touch', touch); addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });
function radio() { radioNext(); ui.toast('♪ ' + stationName()); }
function openMap() { if (g.state === 'map') { g.state = 'play'; $('mapbox').hidden = true; } else if (g.state === 'play') { g.state = 'map'; $('mapbox').hidden = false; document.exitPointerLock?.(); $('mapbox').focus?.(); ui.oz = player.z < -306 ? -730 : 0; ui.drawBig(); } }
function pause() { if (g.state === 'pause') { g.state = 'play'; $('pause').hidden = true; suspend(false); } else if (g.state === 'play') { g.state = 'pause'; $('pause').hidden = false; document.exitPointerLock?.(); suspend(true); const b = body(save); $('stat').textContent = Object.keys(TRACK).map(k => `${TRACK[k].name} Lv${b[k]}`).join('　') + `　魚の図鑑 ${FISH.filter(f => save.fish?.[f.id]).length}/12`; where('musicb'); g.store(); } }
// 起動テスト用にボタンの位置を知らせる
function where(id) { setTimeout(() => { const r = $(id).getBoundingClientRect(), k = devicePixelRatio; console.info(`shiodoki:at-${id}=${Math.round((r.x + r.width / 2) * k)},${Math.round((r.y + r.height / 2) * k)}`); }, 300); }
// 音楽の画面は休憩から開き、鳴らしながら選べる
function music(v) { if (v ? g.state !== 'pause' : g.state !== 'music') return; g.state = v ? 'music' : 'pause'; $('pause').hidden = v; suspend(!v); jukebox.show(v); where(v ? 'mxAdd' : 'musicb'); }
const jukebox = g.jukebox = new Jukebox(() => music(false)); $('musicb').onclick = () => music(true);
$('resume').onclick = pause; $('callcar').onclick = () => { pause(); tune.call(); }; $('mapx').onclick = openMap; $('snd').onclick = () => { mute(!audio.muted); $('snd').textContent = audio.muted ? '音を出す' : '音を消す'; };
$('home').onclick = () => { g.clearHeat(); story.fail('仕事を放り出した'); outdoor.abort(); leave(true); if (g.ride) { if (g.ride.kind === 'train') g.ride = null; else park.end(g); } g.inside = null; Object.assign(player, { x: PLACES.shokudo.x + 1, z: PLACES.shokudo.z + 5, y: .12, vy: 0 }); pause(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { arcade.quit(); if (g.state === 'play') pause(); else if (g.state !== 'title') g.store(); suspend(true); } else if (g.state !== 'pause') suspend(false); });
// Android アプリの「戻る」: 地図を閉じる → 休憩 → アプリを閉じる
window.appBack = () => { if (g.state === 'game') arcade.quit(); else if (g.state === 'music') music(false); else if (g.state === 'gym') gym.close(); else if (g.state === 'map') openMap(); else if (g.state === 'garage') tune.close(); else if (g.state === 'play') pause(); else if (g.state !== 'out' && g.state !== 'door') { if (g.state === 'pause') g.store(); return 'exit'; } return ''; };
const buzz = ms => { if (touch) try { navigator.vibrate?.(ms); } catch {} };

/* ---------- 乗り降りと行動 ---------- */
const nearCar = () => { let b = null, bd = 3.4; for (const c of g.cars) { const d = Math.hypot(c.x - player.x, c.z - player.z) - c.type.L * .3; if (d < bd && Math.abs(c.y - player.y) < 2.2 && c.hp > 0 && c.mode !== 'rival') { bd = d; b = c; } } return b; };
function enter(c) {
  const crew = c.mode === 'traffic' || c.mode === 'rural' || c.wasDriven; if (crew) { const p = spawnPed(player.x, player.z, 0, 9999); if (p) { Object.assign(p, { x: c.x + Math.cos(c.h) * -1.7, z: c.z + Math.sin(c.h) * 1.7, y: c.y, mode: 'stand', t: 0 }); scare(p, c.x, c.z); g.peds.push(p); } g.crime(.6); } else if (!c.keep && c.mode === 'parked') g.crime(.3); if (c.type.key === 'guard') g.crime(1);
  c.mode = 'player'; c.wasDriven = false; c.v = 0; c.turn = null; c.ctl = { throttle: 0, steer: 0, hand: 0 }; player.car = c; sfx('door'); ui.toast(`${c.type.name}${STATIONS[audio.station].on ? '  ♪ ' + stationName() : ''}`);
}
function leave(force) { const c = player.car; if (!c) return; if (!force && Math.abs(c.vf) > 9) { ui.toast('速すぎて降りられない'); return; } c.mode = 'loose'; c.keep = c === g.target ? 1 : c.keep; c.t = -40; c.ctl = { throttle: 0, steer: 0, hand: 1 }; player.car = null; for (const s of [1, -1, 1.7, -1.7]) { const q = { x: c.x + Math.cos(c.h) * (c.type.W / 2 + .55) * s, z: c.z - Math.sin(c.h) * (c.type.W / 2 + .55) * s }, x = q.x, z = q.z; if (!pushOut(q, .35, c.y, {}) && heightAt(x, z, c.y) - c.y < 1) { player.x = x; player.z = z; break; } } player.y = c.y + .1; player.vy = 0; player.h = c.h; sfx('door'); }
function endRide() { const r = g.ride; if (!r || r.out) return; r.out = true; through(() => { park.end(g); ui.toast(r.kind === 'coaster' ? `おかえり! 最高 ${Math.round(r.top * 3.6)}km/h・高さ ${Math.round(r.high)}m` : r.told ? 'いい眺めだった' : '途中で降りた'); }); }
function board([kind, , fee]) { if (story.cur) return ui.toast('仕事の途中だ。終わってからにしよう'); if (g.level) return ui.toast('警戒中は乗れない'); if (save.money < fee) return ui.toast('お金が足りない'); g.money(-fee); through(() => { park.start(g, kind); look.idle = 9; const t = document.body.classList.contains('touch'); ui.toast(kind === 'coaster' ? `${t ? '「乗降・話す」' : 'E'}で視点を切り替え。しっかりつかまって!` : `${t ? 'なぞって見回す。「跳ぶ」' : 'マウスで見回す。Space'}で途中下車`); }); }
function prompt() {
  if (g.sport) return g.sport.kind === 'fish' ? g.sport.ph === 'wait' || g.sport.ph === 'cast' ? ['釣りをやめる', () => { outdoor.end(); sfx('ui'); }] : null : g.sport.kind === 'dive' && player.y > -1.5 && g.sport.t > 4 ? ['海から上がる', () => outdoor.surface()] : null;
  if (g.ride) return inaka.prompt(player, g, through);
  if (player.downT > 0) return null; const c = player.car, pl = (p, r) => Math.hypot(PLACES[p].x - player.x, PLACES[p].z - player.z) < r;
  if (c) { if (pl('garage', 5) && Math.abs(c.vf) < 4 && !c.type.boat && !(story.step?.t === 'go' && c === g.target)) return [c.hp < 99 || g.level ? '修理と改造' : '車を改造する', () => tune.open(c)]; const s = Math.abs(c.vf) < 3 && story.prompt(); return s || (Math.abs(c.vf) < 3 ? ['降りる', () => leave(), 1] : null); }
  if (g.inside) return shopPrompt(); const s = story.prompt(); if (s) return s; const e = doors.find(e => Math.hypot(e.x + e.nx * .9 - player.x, e.z + e.nz * .9 - player.z) < 1.5); if (e) return [`${indoor.rooms[e.id].name}に入る`, () => { if (g.level && !g.hidden) return ui.toast('見られている。先に姿を隠そう'); through(() => goIn(e)); }]; const w = outdoor.prompt(player); if (w) return w; const a = park.prompt(player); if (a) return [a[1], () => board(a)]; const e2 = inaka.prompt(player, g, through); if (e2) return e2; const n = nearCar(); if (n) return [`${n.type.name}に乗る`, () => enter(n)]; return null;
}
/* ---------- 店 ---------- */
function through(f) { g.state = 'door'; sfx('door'); const e = $('fade'); e.style.transition = 'opacity .22s'; e.style.opacity = 1; setTimeout(() => { f(); e.style.opacity = 0; g.state = 'play'; setTimeout(() => e.style.transition = '', 260); }, 260); }
function goIn(door) { const room = indoor.rooms[door.id]; g.inside = { room, door, t: 0 }; Object.assign(player, { x: room.in[0], z: room.in[1], y: 0, vy: 0, v: 0, h: Math.PI, climb: null }); g.camYaw = Math.PI; g.camPitch = .18; look.idle = 0; dist = 3; }
function goOut() { const d = g.inside.door; g.inside = null; Object.assign(player, { x: d.x + d.nx * 1.1, z: d.z + d.nz * 1.1, y: .12, vy: 0, v: 0, h: Math.atan2(d.nx, d.nz) }); g.camYaw = player.h; dist = 3; }
const buy = (yen, f) => () => { if (save.money < yen) return ui.toast('お金が足りない'); const m = f(); if (m) { g.money(-yen); sfx('pick'); ui.toast(m); g.store(); } };
const TOPS = ['#1f9aa3', '#d8432f', '#e8b23a', '#7a4a8a', '#f0ead8', '#39474f', '#54864f'];
const nextTide = () => { const h = g.hour, t = [1, 7, 13, 19, 25].find(v => v > h + .3); return [t % 24, t % 12 === 1 ? '満潮' : '干潮']; };
const highTide = () => g.tide > -2.4;
const SERVICE = [
  () => ['定食を食べる ¥50', buy(50, () => player.hp > 99 ? ui.toast('おなかはいっぱいだ') : (player.hp = 100, '体力が全快した'))],
  () => { const [t, n] = nextTide(); return [`珈琲で${n}まで待つ ¥60`, buy(60, () => story.cur ? ui.toast('仕事の途中だ。くつろげない') : (g.setHour(t), `${n}になった`))]; },
  () => ['ひと風呂と着替え ¥100', buy(100, () => { save.top = TOPS[(TOPS.indexOf(LOOKS.player.top) + 1) % TOPS.length]; LOOKS.player.top = save.top; player.hp = 100; if (g.level) g.clearHeat(); return 'さっぱりした。もう誰にも気づかれない'; })],
  () => ['浮き玉の地図を買う ¥200', buy(200, () => { const d = g.inside.door, f = FP.map((f, i) => [f, i]).filter(([, i]) => !save.floats.includes(i)).sort(([a], [b]) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0]; if (!f) return ui.toast('浮き玉はもう全部見つけた'); g.way = [f[0].x, f[0].z]; g.route(); return '一番近い浮き玉に印をつけた'; })],
  () => (save.cap || 0) >= 2 ? ['衝撃波は最大まで増設ずみ', () => sfx('ui')] : [`衝撃波を増設 ${3 + (save.cap || 0)}→${4 + (save.cap || 0)}発 ¥1500`, buy(1500, () => { save.cap = (save.cap || 0) + 1; player.charge = 3 + save.cap; return `衝撃波を${3 + save.cap}発まで溜められる`; })],
  () => ['鮮魚の配達を引き受ける', () => { if (story.cur) return ui.toast('今は別の仕事の途中だ'); if (g.level) return ui.toast('警戒が解けてからにしよう'); through(() => { goOut(); story.job(); }); }],
  () => ['走れる一杯を食べる ¥80', buy(80, () => { player.boost = 90; player.hp = Math.min(100, player.hp + 40); return '90秒のあいだ、足が速くなる'; })],
  () => g.inside.sing > 0 ? null : ['一曲歌う ¥30', buy(30, () => { g.inside.sing = 12; return '♪ 熱唱中…'; })],
  () => ['店員に今日の潮目を聞く', () => { sfx('ui'); if (highTide()) return ui.toast('「満潮です! 今がいちばん当たりやすい」'); const h = g.hour, w = h < 13 && h >= 1 ? 13 - h : (25 - h) % 24; ui.toast(`「次の満潮は、あと${Math.max(1, Math.round(w))}時間ほどです」`); }],
  () => save.protein ? ['プロテインは飲んだ。鍛えよう', () => sfx('ui')] : ['プロテインを飲む ¥120', buy(120, () => { save.protein = 1; player.hp = 100; return '体力が全快。次の鍛錬の経験が1.5倍'; })],
];
function shopPrompt() { const { room } = g.inside, d = (a, b) => Math.hypot(a - player.x, b - player.z), m = room.machines.filter(m => d(m.x, m.z) < 1.1).sort((a, b) => d(a.x, a.z) - d(b.x, b.z))[0]; if (m) return [m.type === 'slot' ? 'スロット「潮まわり」で遊ぶ' : 'パチンコ「大漁びより」で遊ぶ', () => { if (story.cur) return ui.toast('仕事の途中だ。終わってからにしよう'); arcade.open(m.type, highTide(), m); }]; const s = room.spots.find(s => d(s.x, s.z) < 1.15); if (s) return [gym.label(s.k), () => gym.open(s.k)]; if (d(room.x, indoor.D - .5) < 1.25) return ['外へ出る', () => through(goOut)]; if (d(...room.counter) < 2.1) return SERVICE[room.id](); return null; }
function insideTick(dt) { // 店にいる間、街は止まり、時間と潮と警戒だけが進む
  const i = g.inside; i.t += dt; if (g.level && (g.hidden += dt) > 5 + g.level * 2.5) { g.clearHeat(); ui.toast('警備隊をまいた'); sfx('pick'); }
  if (i.sing > 0) { i.sing -= dt; player.h = 0; player.v = 0; if (Math.random() < dt * 5) puff(player.x + (Math.random() - .5) * 2, 1.4, player.z, { up: 1.2, r: .06, grow: 0, life: 1.1, c: pick(['#ffd23f', '#4fd6c8', '#ff6b9a']) }); if (i.sing <= 0) { const tip = 20 + (Math.random() * 9 | 0) * 10; g.money(tip); sfx('win'); ui.toast(`拍手! おひねり ¥${tip}`); } }
}
function act() { if (g.state !== 'play') return; if (g.ride?.kind === 'train') return g.prompt ? g.prompt[1]() : ui.toast('視点: ' + inaka.cycle()); if (g.ride) return ui.toast('視点: ' + park.view()); if (g.prompt) g.prompt[1](); else if (player.car) leave(); }
// 攻撃: 歩いているときは格闘、乗り物では衝撃波
function strike() { if (g.state !== 'play' || g.ride) return; if (g.sport) return outdoor.press(); if (g.inside) return ui.toast(g.inside.room.id === 9 ? '器具の前で「乗降・話す」を押そう' : '店の中では暴れない'); player.car ? pulse() : fight.attack(); }
function pulse() {
  if (g.state !== 'play' || g.ride || player.downT > 0 || player.charge < 1) return; if (g.inside) return ui.toast('店の中では使えない'); player.charge--; player.aim = .35; sfx('pulse'); const h = player.car ? player.car.h + (Math.abs(angDiff(g.camYaw, player.car.h)) > 1.7 ? Math.PI : 0) : g.camYaw; if (!player.car) player.h = h; waveT = 0; wave.position.set(player.x, player.y + 1, player.z); wave.rotation.set(0, h, 0); const fx = Math.sin(h), fz = Math.cos(h);
  const inC = o => { const dx = o.x - player.x, dz = o.z - player.z, d = Math.hypot(dx, dz); return d < 17 && d > .01 && (dx * fx + dz * fz) / d > .6 && Math.abs(o.y - player.y) < 3 ? [dx / d, dz / d, 1 - d / 22] : null; }; let any = 0;
  for (const p of g.peds) { const k = inC(p); if (k && p.mode !== 'fly') { knock(p, k[0] * 9 * k[2], k[1] * 9 * k[2]); any = Math.max(any, p.guard ? .25 : .35); } } for (const c of g.cars) { if (c === player.car) continue; const k = inC(c); if (k) { if (c.mode === 'traffic' || c.mode === 'parked' || c.mode === 'rural') { c.wasDriven = c.mode !== 'parked'; c.mode = 'loose'; c.t = 0; } c.vx += k[0] * 11 * k[2] / c.type.mass; c.vz += k[1] * 11 * k[2] / c.type.mass; c.stall = 3.8; c.hp -= 6; any = Math.max(any, .3); } } for (const l of world.lamps) if (inC({ x: l.x, z: l.z, y: 0 })) world.knockLamp(l, fx, fz); if (any) g.crime(any);
}

/* ---------- プレイヤー ---------- */
const hitN = {};
function walk(dt, u) {
  const p = player; if (p.downT > 0) { p.downT -= dt; p.down = clamp(p.downT < .5 ? p.downT * 2 : p.down + dt * 6, 0, 1); p.vx *= Math.exp(-2 * dt); p.vz *= Math.exp(-2 * dt); p.v = 0; } else {
    p.down = 0; const m = Math.min(1, Math.hypot(u.x, u.y)), g0 = heightAt(p.x, p.z, p.y), swim = g.tide - g0 > 1.35 && p.y < g.tide - .9, max = swim ? 3.2 : u.run ? p.boost > 0 ? 10.5 : 8 : p.boost > 0 ? 6.2 : 4.8; if (m > .1) { const a = g.camYaw - Math.atan2(u.x, u.y); p.h += angDiff(a, p.h) * (1 - Math.exp(-12 * dt)); } p.v = lerp(p.v, m * max, 1 - Math.exp(-10 * dt)); if (p.v < .05) p.v = 0; p.vx = Math.sin(p.h) * p.v; p.vz = Math.cos(p.h) * p.v; p.swim = swim; }
  if (p.act && p.downT <= 0) { p.vx = p.vx * .25 + (p.lx || 0); p.vz = p.vz * .25 + (p.lz || 0); p.v = Math.min(p.v, 1.5); } if (p.kx || p.kz) { p.vx += p.kx; p.vz += p.kz; p.kx *= Math.exp(-9 * dt); p.kz *= Math.exp(-9 * dt); if (Math.hypot(p.kx, p.kz) < .1) p.kx = p.kz = 0; }
  const ox = p.x, oz = p.z; p.x += p.vx * dt; p.z += p.vz * dt; const up = heightAt(p.x, p.z, p.y) - p.y; let wall = false; if (up > .65) { p.x = ox; p.z = oz; wall = true; }
  pushOut(p, .34, p.y, hitN); if (shoreDist(p.x, p.z) > 150 && !inRegion(p.x, p.z)) { p.x = ox; p.z = oz; }
  // 岸壁をよじ登る
  if (!p.climb) { const fx = Math.sin(p.h), fz = Math.cos(p.h), t = heightAt(p.x + fx * .9, p.z + fz * .9, p.y) - p.y; if (u.jump && t > .65 && t < 5) p.climb = { y: p.y + t + .1, x: fx, z: fz }; }
  if (p.climb) { p.y += 5.2 * dt; p.vy = 0; p.pose = 'air'; if (p.y >= p.climb.y) { p.x += p.climb.x * .95; p.z += p.climb.z * .95; p.climb = null; } return; }
  const f = heightAt(p.x, p.z, p.y), fl = p.swim ? Math.max(f, g.tide - 1.25) : f, onG = p.y <= fl + .06; if (onG && u.jump && !p.jumped && !p.swim && p.downT <= 0) { p.vy = 6.4; p.jumped = true; } if (!u.jump) p.jumped = false; p.vy -= 18 * dt; p.y += p.vy * dt; if (p.y < fl) { if (p.vy < -13) { hurt((-p.vy - 12) * 5); } p.y = fl; p.vy = 0; } else if (p.vy < 0 && p.y - fl < .3 && onG) p.y = fl;
  if (!p.wasSwim && p.swim) { sfx('splash'); for (let i = 0; i < 12; i++) puff(p.x, g.tide, p.z, { s: 5, up: 3, g: 9, r: .1, c: '#e8ffff' }); } p.wasSwim = p.swim; p.ph += (p.swim ? 5 : p.v * (p.v > 5.5 ? 1.75 : 2.2)) * dt; p.at = p.act ? p.act.t / p.act.m.len : 0; p.pose = p.swim ? 'swim' : p.act ? p.act.k : p.guardT > 0 ? 'stagger' : p.v < 1 && fight.hot > 0 ? 'fists' : p.y > fl + .35 ? 'air' : p.aim > 0 ? 'aim' : '';
}
function interactions(dt) {
  const p = player, all = g.peds;
  for (const c of g.cars) { const s = Math.hypot(c.vx, c.vz); if (s < 3.5) continue; const fx = Math.sin(c.h), fz = Math.cos(c.h), over = o => { const dx = o.x - c.x, dz = o.z - c.z; return Math.abs(dx * fx + dz * fz) < c.type.L / 2 + .3 && Math.abs(dx * fz - dz * fx) < c.type.W / 2 + .3 && Math.abs(o.y - c.y) < 1.4; };
    for (const q of all) if (q.mode !== 'fly' && !q.ko && over(q)) { if (q.foe) { q.hp -= s * 3; if (q.hp <= 0) q.ko = 1; } knock(q, c.vx * .8, c.vz * .8); sfx('hit', loud(c)); if (c === p.car) { c.vx *= .94; c.vz *= .94; if (!q.foe) g.crime(q.guard ? .7 : .75); } } if (!p.car && p.downT <= 0 && over(p)) { p.downT = 1.9; p.vx = c.vx * .7; p.vz = c.vz * .7; p.vy = 4; sfx('hit'); hurt(s * 1.5); }
    if (s > 5 && c.y > -.5) for (const l of world.lamps) if (!l.fall && Math.abs(l.x - c.x) < 3 && Math.abs(l.z - c.z) < 3 && Math.hypot(l.x - c.x - fx * c.type.L * .35, l.z - c.z - fz * c.type.L * .35) < c.type.W * .62 && world.knockLamp(l, c.vx, c.vz)) { c.vx *= .86; c.vz *= .86; g.crash(c, 6.5); } }
}
let popT = 0; const want = low ? { car: 13, park: 7, ped: 18 } : { car: 22, park: 11, ped: 34 };
function populate(dt, first) {
  if ((popT -= dt) > 0 && !first) return; popT = .3; const px = player.x, pz = player.z, d = o => Math.hypot(o.x - px, o.z - pz);
  for (const c of [...g.cars]) { if (c === player.car || c.mode === 'cop' || c.mode === 'rival' || c === g.target) continue; const D = d(c); if (D > (c.keep ? 420 : 205) || c.mode === 'loose' && !c.keep && c.t > 25 && D > 60) { if (!(c.keep && c.mode === 'parked' && story.cur)) fleet.remove(c); } }
  const n = m => g.cars.filter(c => c.mode === m && !c.keep).length, r0 = first ? 25 : 105;
  for (let k = n('traffic'); k < want.car && (first || k < n('traffic') + 2); k++) { const s = randomLane(px, pz, r0, 190); if (!s || g.cars.some(c => Math.hypot(c.x - s.x, c.z - s.z) < 11)) continue; const c = fleet.spawn(pick(['compact', 'compact', 'sedan', 'sedan', 'taxi', 'truck', 'sport', 'scooter']), s.x, s.z, 0, 'traffic'); if (c) placeTraffic(c, s.i, s.j, s.d, s.s); }
  for (let k = n('parked'); k < want.park && (first || k < n('parked') + 1); k++) { const s = randomLane(px, pz, r0, 180); if (!s) continue; const [dx, dz] = [[1, 0], [0, 1], [-1, 0], [0, -1]][s.d], q = clamp(s.s, 20, 50), x = line(s.i) + dx * q + dz * 6.9, z = line(s.j) + dz * q - dx * 6.9; if (dx && x > 6 && x < 66 || g.cars.some(c => Math.hypot(c.x - x, c.z - z) < 9)) continue; fleet.spawn(pick(['compact', 'sedan', 'truck', 'sport', 'scooter']), x, z, Math.atan2(dx, dz)); }
  g.peds = g.peds.filter(p => !p.dead && (p.guard || p.foe || d(p) < 125) && !((p.mode === 'stand') && !p.foe && p.t > 8 && d(p) > 40)); const base = g.hour > 23 || g.hour < 5 ? .5 : 1; for (let k = g.peds.length; k < want.ped * base && (first || k < g.peds.length + 3); k++) { const p = spawnPed(px, pz, first ? 8 : 60, 115); if (p) g.peds.push(p); else if (pz < -400) break; }
  if (save.car && !tune.mine && Math.hypot(px - PLACES.garage.x, pz - PLACES.garage.z) < 190 && (first || Math.hypot(px - PLACES.garage.x, pz - PLACES.garage.z) > 35)) tune.spawn(line(6) - 6.4, PLACES.garage.z - 12, 0);
  if (!story.cur && !g.cars.some(c => c.type.key === 'scooter' && c.keep) && Math.hypot(px - PLACES.shokudo.x, pz - PLACES.shokudo.z) < 200 && (first || Math.hypot(px - PLACES.shokudo.x, pz - PLACES.shokudo.z) > 40)) fleet.spawn('scooter', line(2) + 6.4, PLACES.shokudo.z - 2, Math.PI, 'parked', { keep: 1, col: '#1f9aa3' }); if (!g.cars.some(c => c.type.boat)) { fleet.spawn('jet', 26, line(5) + 30, 0, 'parked', { keep: 1 }); }
}

/* ---------- カメラ ---------- */
const cp = new T.Vector3(), tp = new T.Vector3(); let dist = 6, fov = 62, titleT = 0;
function camera(dt) {
  if (g.state === 'title') { titleT += dt; const a = 2.5 + titleT * .035; cam.position.set(36 + Math.sin(a) * 34, 15 + Math.sin(titleT * .2) * 2, 235 + Math.cos(a) * 60); cam.lookAt(10, 14, 60); g.camYaw = Math.PI; return; }
  if (g.state === 'garage') { const c = player.car, a = titleT += dt * .22, n = innerWidth > 700 ? 3 : 2.2, x = c.x + Math.sin(a) * 6.4, z = c.z + Math.cos(a) * 6.4; look.x = look.y = 0; cam.position.set(x, c.y + 2.3, z); cam.lookAt(c.x - Math.cos(a) * n, c.y + .55, c.z + Math.sin(a) * n); return; }
  if (g.sport) { cam.fov = 62; cam.updateProjectionMatrix(); fov = outdoor.camera(cam, dt, look, matchMedia('(pointer:coarse)').matches ? .0034 : .0026); return; }
  if (g.ride) { fov = (g.ride.kind === 'train' ? inaka : park).camera(cam, dt, g, look, matchMedia('(pointer:coarse)').matches ? .0034 : .0026); return; }
  const c = player.car, s = matchMedia('(pointer:coarse)').matches ? .0034 : .0026; g.camYaw -= look.x * s; g.camPitch = clamp(g.camPitch + look.y * s, -.35, 1.2); look.x = look.y = 0; look.idle += dt; const v = c ? c.vf || 0 : 0;
  if (c && look.idle > 1.1 && Math.abs(v) > 1.5) { const drift = Math.atan2(c.vx, c.vz), t = v > 0 ? lerp(0, angDiff(drift, c.h), .35) + c.h : c.h; g.camYaw += angDiff(t, g.camYaw) * (1 - Math.exp(-3.4 * dt)); g.camPitch = lerp(g.camPitch, .2, 1 - Math.exp(-1.6 * dt)); } else if (!c && look.idle > 1.6 && player.v > 1) g.camYaw += angDiff(player.h, g.camYaw) * (Math.abs(angDiff(player.h, g.camYaw)) < 2.4 ? 1 - Math.exp(-1.1 * dt) : 0);
  const D = g.inside ? 3.3 : (c ? (c.type.two ? 5.2 : 6.8) + Math.abs(v) * .045 : 4.4) * [1, 1.5, .72][camMode], hy = c ? 1.7 : 1.62; tp.set(player.x, player.y + hy, player.z); const ch = Math.cos(g.camPitch), dx = -Math.sin(g.camYaw) * ch, dy = Math.sin(g.camPitch), dz = -Math.cos(g.camYaw) * ch; let d = D; for (let q = .6; q < D + .5; q += .35) if (blocked(tp.x + dx * q, tp.y + dy * q, tp.z + dz * q)) { d = Math.max(.9, q - .55); break; }
  dist = d < dist ? lerp(dist, d, 1 - Math.exp(-22 * dt)) : lerp(dist, d, 1 - Math.exp(-4 * dt)); cp.set(tp.x + dx * dist, tp.y + dy * dist, tp.z + dz * dist); cp.y = Math.max(cp.y, heightAt(cp.x, cp.z, player.y) + .35, shoreDist(cp.x, cp.z) > 0 || cp.x > 16 && cp.x < 56 ? g.tide + .4 : -99); if (player.y < -1.6) for (const k of decks) if (cp.x > k.x0 - 1 && cp.x < k.x1 + 1 && cp.z > k.z0 - 1 && cp.z < k.z1 + 1) cp.y = Math.min(cp.y, -.95);
  if (g.inside) cp.y = Math.min(cp.y, indoor.H - .3);
  shake *= Math.exp(-6 * dt); cam.position.set(cp.x + (Math.random() - .5) * shake, cp.y + (Math.random() - .5) * shake, cp.z); cam.lookAt(tp.x, tp.y + (c ? .1 : .12), tp.z); const f = 62 + (c?.nosOn ? 12 : 0) + (c ? clamp(Math.abs(v) - 14, 0, 40) * .5 : 0); if (Math.abs(f - fov) > .05) { fov = lerp(fov, f, 1 - Math.exp(-4 * dt)); cam.fov = fov; cam.updateProjectionMatrix(); }
}

/* ---------- 毎フレーム ---------- */
function sim(dt) {
  g.time += dt; const u = g.state === 'play' ? inp() : { x: 0, y: 0 }, p = player; if (g.state !== 'title') g.hour = (g.hour + dt / 40) % 24; const t = tideOf(g.hour); g.tideUp = tideOf(g.hour + .05) > t; g.tide = t; p.aim -= dt; p.boost = Math.max(0, (p.boost || 0) - dt); p.charge = Math.min(3 + (save.cap || 0), p.charge + dt / 5); p.regen = (p.regen ?? 0) + dt; if (p.regen > 0 && p.hp < 50) p.hp = Math.min(50, p.hp + dt * 3);
  const on = atk.btn || !!keys.KeyF; if (on && g.state === 'play') { atk.t += dt; if (atk.t > .36 && !atk.done && !p.car && !g.sport && !g.inside && !g.ride) { atk.done = 1; fight.grab(); } } else atk.t = atk.done = 0;
  if (p.car) { const c = p.car; c.ctl.throttle = u.y; c.ctl.steer = u.x; c.ctl.hand = u.jump ? 1 : 0; tune.step(dt, u.run && u.y > -.1 && (stick.id === null || nosBtn) || nosBtn, puff); if (c.nosOn && u.y < .3) c.ctl.throttle = 1; } else if (g.sport) outdoor.step(dt, u, on); else if (!g.ride) walk(dt, g.inside?.sing > 0 ? { x: 0, y: 0 } : u);
  if (g.inside) { insideTick(dt); return; } if (g.sport?.kind === 'dive') return;
  if (g.ride?.kind !== 'train' && park.step(dt, g, !!u.jump)) endRide(); inaka.step(dt, g);
  for (const c of [...g.cars]) { if (c.mode === 'traffic') { stepTraffic(c, dt, g); continue; } if (c.mode === 'parked' && !c.type.boat) continue; if (c.mode === 'rival') { if (c.road) follow(c, dt, story.step?.count > 0 ? 0 : c.sp * (c.push || 1), { grip: c.gr }); else if (c.goal && (c.flee || story.step?.count <= 0)) driveTo(c, c.goal[0], c.goal[1], dt, c.sp * (c.push || 1)); else c.ctl.throttle = 0; } if (c.mode === 'loose') { c.t += dt; if (c.t > 0) c.ctl.hand = 1; } stepCar(c, dt, g);
    if (c.mode === 'rural') inaka.drive(c, dt, g);
    const near = Math.abs(c.x - p.x) < 70 && Math.abs(c.z - p.z) < 70; if (near) { if (c.hp < 40 && Math.random() < dt * (c.hp <= 0 ? 16 : 7)) puff(c.x + Math.sin(c.h) * 1.4, c.y + 1, c.z + Math.cos(c.h) * 1.4, { up: 2, r: .25, grow: 1, life: 1.4, c: c.hp <= 0 ? '#3c3a3a' : '#a9a49c' }); if (c.stall > 0 && Math.random() < dt * 14) puff(c.x, c.y + 1, c.z, { s: 5, up: 2, g: 6, r: .06, grow: 0, life: .5, c: '#8ff5ea' }); if (c.air <= 0 && c.slip > 5 && !c.type.boat && Math.random() < dt * 40) puff(c.x - Math.sin(c.h) * 1.4, c.y + .2, c.z - Math.cos(c.h) * 1.4, { up: .7, r: .22, grow: 1.6 }); const wet = c.type.boat ? g.tide - heightAt(c.x, c.z, c.y) > .3 : g.tide - c.y > .1; if (wet && Math.abs(c.vf) > 4 && Math.random() < dt * 50) puff(c.x - Math.sin(c.h) * c.type.L * .4, g.tide + .1, c.z - Math.cos(c.h) * c.type.L * .4, { s: 4, up: 2.6, g: 8, r: .13, grow: .5, life: .7, c: '#eaffff' }); } }
  carPairs(g.cars, g); const c = p.car; if (c) { p.x = c.x; p.y = c.y; p.z = c.z; p.h = c.h; if (c.hp <= 0 && !c.told) { c.told = 1; ui.toast('エンジンが止まった。乗り換えよう'); } if (c.flood === 1) { c.flood = 2; ui.toast('エンジンが水没。降りて泳ごう'); sfx('splash'); } }
  for (const q of g.peds) stepPed(q, dt, g); fight.hot = Math.max(0, (fight.hot || 0) - dt); if (g.peds.some(q => q.foe && !q.ko && q.mode !== 'stand' && Math.hypot(q.x - p.x, q.z - p.z) < 9)) fight.hot = 1.5; fight.step(dt); interactions(dt); populate(dt); if (g.state !== 'title') guards(dt);
  FP.forEach((f, i) => { if (!save.floats.includes(i) && Math.hypot(f.x - p.x, f.z - p.z) < 2.4 && Math.abs(f.y - p.y) < 4.5 && g.state === 'play') { save.floats.push(i); g.money(150); sfx('pick'); ui.toast(save.floats.length === 20 ? '浮き玉を全部集めた!  +¥5000' : `浮き玉 ${save.floats.length}/20`); if (save.floats.length === 20) g.money(5000); g.store(); } });
}
const near2 = t => player.z < -250 && Math.abs(t.z - player.z) < 90;
let area = '', slow = 0, fast = 0, saveT = 0;
function draw(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; if (q.t > q.life) { parts.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; } pm.count = parts.length; parts.forEach((q, i) => { const r = Math.max(.01, (q.r + q.grow * q.t * .5) * Math.min(1, (q.life - q.t) * 3 / q.life)); pm.setMatrixAt(i, M4.makeScale(r, r, r).setPosition(q.x, q.y, q.z)); pm.setColorAt(i, C.set(q.c)); }); pm.instanceMatrix.needsUpdate = true; if (pm.instanceColor) pm.instanceColor.needsUpdate = true;
  let n = 0, k = 0; if (g.state !== 'title') for (const m of story.markers) { const y = Math.max(heightAt(m.x, m.z, m.y ?? 0), g.tide - .1); if (m.item) { crates.setMatrixAt(k++, M4.makeRotationY(g.time * 1.5).setPosition(m.x, y + 1 + Math.sin(g.time * 3) * .15, m.z)); } if (n < 12) { marks.setMatrixAt(n, M4.makeScale(m.r, m.goal ? 9 : 3.4, m.r).setPosition(m.x, y, m.z)); marks.setColorAt(n++, C.set(m.c)); } } marks.count = n; crates.count = k; marks.instanceMatrix.needsUpdate = crates.instanceMatrix.needsUpdate = true; marks.instanceColor.needsUpdate = true; ringMat.uniforms.t.value = g.time;
  FP.forEach((f, i) => { const s = save.floats.includes(i) ? 0 : 1; balls.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(f.x, Math.max(f.y, g.tide + .3) + Math.sin(g.time * 2 + i) * .12, f.z)); }); balls.instanceMatrix.needsUpdate = true;
  waveT += dt; wave.visible = waveT < .4; if (wave.visible) { wave.scale.setScalar(1 + waveT * 38); wave.material.opacity = .35 * (1 - waveT / .4); }
  camera(dt); const night = sky.update(g.hour, g.tide, g.time, cam.position, g.state === 'title' ? { x: 20, z: 150 } : player); scene.environmentIntensity = lerp(.55, .12, night); const room = g.inside?.room, deep = g.sport?.kind === 'dive'; sky.dome.visible = !deep; indoor.group.visible = !!room; sky.sea.visible = !room && !deep; indoor.lamp.intensity = room ? 14 : 0;
  if (room) { const s = sky.sun, k = room.id === 7; indoor.lamp.position.set(room.x, 3, 1); indoor.lamp.color.set(k ? `hsl(${g.time * 70 % 360},90%,65%)` : '#ffdcae'); indoor.sky.color.copy(scene.fog.color); s.color.set('#fff0d8'); s.intensity = k ? .5 : 1.7; s.position.set(s.target.position.x + 3, 40, s.target.position.z + 6); sky.hemi.intensity = k ? .8 : 1.7; sky.hemi.color.set('#fff2dc'); scene.environmentIntensity = .3; for (const p of room.people) { p.ph2 = g.time; if (p.singer) p.h = -Math.PI / 2 + Math.sin(g.time * 2) * .5; } }
  if (deep) { const s = sky.sun; scene.fog.color.set('#0f7c94').lerp(C.set('#083a52'), clamp(-player.y / 40, 0, .8)); scene.background.copy(scene.fog.color); s.color.set('#d8fbff'); s.intensity = 2.1; s.position.set(s.target.position.x + 12, 60, s.target.position.z + 8); sky.hemi.color.set('#7fd8e8'); sky.hemi.intensity = 1.5; scene.environmentIntensity = .3; }
  outdoor.render(g.time); outdoor.mark.visible = !room && !deep;
  world.update(dt, g.time, night, g.hour, g.tide); fleet.render(night, g.time); if (deep) city.visible = false; else if (!room) { inaka.render(night, dt, g, sky); city.visible = g.sport?.kind === 'fly' && player.y > 12 || player.z > -530 || player.y > 14 && player.z > -640; if (city.visible) park.render(night, dt); } inaka.all.visible = !room && !deep;
  const list = [], pc = player.car; if (g.state !== 'title') { if (g.ride) { if (g.ride.kind === 'wheel' && g.ride.view) list.push({ ...player, pose: 'sit' }); else if (g.ride.kind === 'train' && inaka.view === 2) list.push({ ...player, pose: 'sit' }); } else if (!pc) list.push(g.inside?.sing > 0 ? { ...player, pose: 'wave', ph2: g.time } : player); else if (pc.type.two) list.push({ ...player, y: pc.y + (pc.type.boat ? .02 : .12), x: pc.x - Math.sin(pc.h) * .35, z: pc.z - Math.cos(pc.h) * .35, pose: 'ride', v: 0, roll: pc.lean, down: 0 }); } if (near2(inaka.train)) for (const r of inaka.riders) list.push({ ...r, x: -112 + r.dx, y: inaka.all.children.length ? 1.06 + (inaka.train.z < -640 ? 2 : 0) : 0, z: inaka.train.z + r.dz, h: r.dx > 0 ? -Math.PI / 2 : Math.PI / 2 }); for (const c of g.cars) if (c.type.key === 'scooter' && (c.mode === 'traffic' || c.mode === 'rural')) list.push({ x: c.x - Math.sin(c.h) * .35, y: c.y + .12, z: c.z - Math.cos(c.h) * .35, h: c.h, look: c.look ||= LOOKS.ped(), pose: 'ride', v: 0, ph: 0, roll: c.lean }); if (g.state !== 'title' && !story.cur) for (const m of story.markers) if (m.start) list.push({ x: m.x, y: m.z < -EDGE ? heightAt(m.x, m.z, 60) : .12, z: m.z, h: Math.atan2(player.x - m.x, player.z - m.z), look: LOOKS.boss ||= { ...LOOKS.ped(), top: '#d8432f', bag: null }, pose: 'wave', ph2: g.time, v: 0, ph: 0 }); fight.render(cam); tune.render(night); crowd.render(room ? [list[0], ...room.people] : list.concat(g.peds));
  spot.intensity = pc && !pc.type.boat && pc.hp > 0 ? night * 260 : 0; if (spot.intensity) { const s = Math.sin(pc.h), c = Math.cos(pc.h); spot.position.set(pc.x + s * 1.8, pc.y + .9, pc.z + c * 1.8); spot.target.position.set(pc.x + s * 18, pc.y - .3, pc.z + c * 18); }
  renderer.render(scene, cam);
}
let last = 0, uiT = 0; function step(dt) {
  if (fight.slow > 0) { fight.slow -= dt; dt *= .18; }
  if (g.state !== 'pause' && g.state !== 'music' && g.state !== 'map' && g.state !== 'garage') { const n = Math.ceil(dt / .017 - .1); for (let i = 0; i < n; i++) sim(dt / n); if (g.state === 'play') story.update(dt); g.prompt = g.state === 'play' ? prompt() : null; if (g.prompt?.[2] && touch === false) g.prompt = null; if ((uiT -= dt) < 0 && g.state !== 'title') { uiT = .5; g.route(); const a = g.sport?.kind === 'dive' ? '潮時の海の底' : g.inside ? g.inside.room.name : inRegion(player.x, player.z) ? placeName(player.x, player.z, player.y) : districtAt(player.x, player.z); if (a !== area) { area = a; const e = $('area'); e.textContent = a; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; } } if ((saveT += dt) > 15 && g.state === 'play') { saveT = 0; g.store(); } }
  if (g.state !== 'play' && g.state !== 'door') wind(0);
  if (g.state === 'game') { arcade.m.high = highTide(); $('aTide').hidden = !arcade.m.high; arcade.step(dt); } if (g.state === 'gym') gym.step(dt);
  let s = 0; if (g.level) for (const c of g.cars) if (c.mode === 'cop') s = Math.max(s, loud(c)); if (g.state !== 'title') audioFrame(g.state === 'play' ? player.car : null, s, g.inside ? 0 : clamp(1 - Math.abs(shoreDist(player.x, player.z) - 20) / 60, 0, 1), g.state === 'music' ? 1 : g.state === 'game' ? .3 : g.inside ? g.inside.sing > 0 ? 1 : g.inside.room.id === 7 ? .75 : .45 : g.sport?.kind === 'dive' ? .4 : .7);
}
function loop(t) { requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; const dt = clamp(raw, .001, .066); if (g.manual) return; step(dt); if (g.state === 'pause' || g.state === 'music' || g.state === 'game' || g.state === 'gym') return; draw(dt); if (g.state !== 'title') ui.frame(g); { const w = g.sport ? outdoor.label() : player.car ? '衝撃波' : '攻撃', b = $('tPulse'); if (b.textContent !== w) b.textContent = w; const n = !!player.car?.mods?.nos; $('tNos').hidden = !n; $('nos').hidden = !n; if (n) $('nosb').style.width = 100 * (player.car.nos ?? 1) + '%'; } if (raw < 4) lighten(raw); }
function shortView() { cam.far = 400; cam.updateProjectionMatrix(); sky.dome.scale.setScalar(.42); scene.fog.far = 390; } // 空の球も視界に収める
// 重い端末では解像度を下げ、それでも足りなければ影を消し、遠くを省く
function lighten(raw) { slow = raw > .026 ? slow + Math.min(35, raw / .026) : Math.max(0, slow - 1); if (slow < 90) return; slow = 0;
  if (ratio > .6) { ratio = Math.max(.6, ratio * (raw > .08 ? .6 : .8)); resize(); } else if (sky.sun.castShadow) sky.sun.castShadow = false; else if (cam.far > 400) shortView(); else return; console.info(`shiodoki:tune ratio=${ratio.toFixed(2)} shadow=${sky.sun.castShadow} frame=${Math.round(raw * 1000)}ms`); }
function begin(isNew) { if (isNew) { Object.assign(save, fresh()); g.hour = 15.6; story.i = 0; g.store(); } startAudio(); if (g.ride) { if (g.ride.kind === 'train') g.ride = null; else park.end(g); } inaka.reset(); outdoor.abort(); g.inside = null; LOOKS.player.top = save.top || TOPS[0]; player.charge = 3 + (save.cap || 0); g.state = 'play'; $('title').hidden = true; $('hud').hidden = false; document.body.classList.add('playing'); for (const c of [...g.cars]) fleet.remove(c); g.peds.length = 0; populate(0, true); console.info('shiodoki:play'); ui.toast(touch ? '左で移動、右をなぞって見回す' : 'WASDで移動、マウスで見回す'); $('view').focus(); popT = 0; }
$('go').onclick = () => begin(!(save.mission || save.floats.length)); $('anew').hidden = !(save.mission || save.floats.length); $('anew').onclick = () => begin(true); if (!$('anew').hidden) $('go').textContent = '続きから';
player.x = 0; player.z = 190; populate(0, true); player.x = PLACES.shokudo.x + 1; player.z = PLACES.shokudo.z + 5; popT = 1e9; $('load').hidden = true; $('btns').hidden = false; $('go').focus();
Object.assign(g, { heightAt, step, draw, keys, enter, leave, begin, doors, indoor, goIn, goOut, pulse, act, cam, T, frame: () => ui.frame(g), info: renderer.info, setRatio: v => { ratio = v; resize(); }, resetPop: () => popT = 0, shortView }); window.__game = g; requestAnimationFrame(loop); console.info('shiodoki:ready');
// 起動テスト用: 「はじめる」の位置。画面の広さが変わると動くので、変わるたびに知らせる
{ let was = ''; const t = setInterval(() => { if (g.state !== 'title') return clearInterval(t); const r = $('go').getBoundingClientRect(), k = devicePixelRatio, at = `${Math.round((r.x + r.width / 2) * k)},${Math.round((r.y + r.height / 2) * k)}`; if (at !== was) console.info('shiodoki:tap=' + (was = at)); }, 500); }
