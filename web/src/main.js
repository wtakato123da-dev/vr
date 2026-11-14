import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import {
  VRMAnimationLoaderPlugin,
  createVRMAnimationClip,
  VRMLookAtQuaternionProxy,
} from '@pixiv/three-vrm-animation';
import {
  PoseBuilder,
  MOTIONS,
  REACTIONS,
  FACE_PRESETS,
  MOUTH_PRESETS,
  POSE_BONES,
  HAND_SHAPE_LABELS,
  applyHandShape,
  mirrorPose,
} from './motions.js';
import { readModelEntries } from './archive.js';
import { ACTION_MOTIONS, BATTLE_MOTIONS } from './actions.js';
import { Partner } from './partner.js';
import { Affection } from './affection.js';
import { makeProp } from './props.js';
import { listModels, saveModel, getModelData, updateModel, deleteModel } from './library.js';

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const statusEl = $('status');
const emptyEl = $('empty');
const infoEl = $('model-info');
const panels = ['library', 'expr', 'motion', 'pose', 'settings', 'choose', 'studio', 'duo'].map((k) => $(`${k}-panel`));

const bridge = window.AndroidBridge; // injected by the Android app (undefined in a plain browser)

// ---------- three.js ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const BG_COLORS = [0x2b2f3a, 0xf2f2f2, 0xffe4ec, 0x00b140, 0x000000];
let bgIndex = 0;
scene.background = new THREE.Color(BG_COLORS[bgIndex]);

const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
camera.position.set(0, 1.3, 3);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.0, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.1;
controls.screenSpacePanning = true;
controls.minDistance = 0.2;
controls.maxDistance = 20;
controls.autoRotateSpeed = 1.5;
controls.update();

const hemi = new THREE.HemisphereLight(0xffffff, 0x666677, 1.2);
scene.add(hemi);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
dirLight.position.set(1, 2, 2);
scene.add(dirLight);

const grid = new THREE.GridHelper(10, 20, 0x888888, 0x444444);
grid.material.transparent = true;
grid.material.opacity = 0.5;
scene.add(grid);

// ---------- state ----------
const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));
loader.register((parser) => new VRMAnimationLoaderPlugin(parser));

let vrm = null;
let hipsRest = null;
let mixer = null;
let vrmaAction = null;
let lastVrmaUrl = null;
const timer = new THREE.Timer();
let elapsed = 0;

const opts = { blink: true, lookAt: true, talk: false };
const defaultView = { pos: new THREE.Vector3(0, 1.3, 3), target: new THREE.Vector3(0, 1.0, 0) };

// motion state
let motion = MOTIONS[0];
let prevMotion = null;
let motionTime = 0;
let prevMotionTime = 0;
let blend = 1; // 0..1 from prevMotion to motion
let speed = 1;
let handOverride = 'auto';

// reaction state
let reaction = null; // { fn, t, dur }

// pose editor: bone -> [x, y, z] degrees
const poseOffsets = {};
let poseBone = POSE_BONES[0][0];

// expressions
let presetWeights = {};
let mouthShape = null;
const sliderWeights = {};
const exprCurrent = {};
let blinkTimer = 2 + Math.random() * 3;
let blinkPhase = -1;
let talkTimer = 0;
let talkTarget = {};

function setStatus(text, isError = false) {
  statusEl.textContent = text || '';
  statusEl.classList.toggle('error', isError);
  statusEl.hidden = !text;
  if (text && !isError && !text.endsWith('…')) {
    clearTimeout(setStatus._t);
    setStatus._t = setTimeout(() => setStatus(''), 1800);
  }
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------- loading ----------
function disposeCurrent() {
  if (!vrm) return;
  if (mixer) {
    mixer.stopAllAction();
    mixer = null;
    vrmaAction = null;
  }
  activeProps.clear();
  scene.remove(vrm.scene);
  VRMUtils.deepDispose(vrm.scene);
  vrm = null;
}

// Open a picked file (.vrm / .vrma / .zip). VRMs are added to the library.
async function openFile(url, name = '', kind = 'vrm') {
  try {
    const r = await readModelEntries(url, name, kind, setStatus);
    if (r.kind === 'vrma') {
      let idx = 0;
      if (r.files.length > 1) {
        idx = await chooseFile(r.files.map((f) => f.name), 'vrma');
        if (idx < 0) return setStatus('');
      }
      return loadVRMA(r.files[idx].data);
    }
    setStatus('モデルを保存中…');
    const recs = [];
    for (const f of r.files) recs.push(await saveModel(f.name, f.data));
    if (recs.length === 1) return loadVRMData(r.files[0].data, recs[0]);
    setStatus('');
    await showLibrary(recs.map((x) => x.id), `ZIPから ${recs.length} 体のモデルを追加しました。表示するモデルをタップしてください。`);
  } catch (err) {
    console.error(err);
    setStatus('読み込み失敗: ' + (err && err.message ? err.message : err), true);
  }
}

async function loadFromLibrary(rec) {
  try {
    setStatus('VRMを読み込み中…');
    const data = await getModelData(rec.id);
    if (!data) throw new Error('保存データが見つかりません');
    updateModel(rec.id, { lastUsed: Date.now() });
    await loadVRMData(data, rec);
  } catch (err) {
    console.error(err);
    setStatus('読み込み失敗: ' + (err && err.message ? err.message : err), true);
  }
}

let currentModelId = null;

async function loadVRMData(buf, rec) {
  setStatus('VRMを読み込み中…');
  try {
    const gltf = await loader.parseAsync(buf, '');
    const loaded = gltf.userData.vrm;
    if (!loaded) throw new Error('VRMデータが見つかりません（通常のglTF/GLBの可能性があります）');

    disposeCurrent();
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.combineSkeletons(gltf.scene);
    VRMUtils.rotateVRM0(loaded);
    loaded.scene.traverse((o) => {
      o.frustumCulled = false;
    });

    if (loaded.lookAt) {
      const proxy = new VRMLookAtQuaternionProxy(loaded.lookAt);
      proxy.name = 'lookAtQuaternionProxy';
      loaded.scene.add(proxy);
      loaded.lookAt.target = camera;
    }

    vrm = loaded;
    mainBaseRotY = vrm.scene.rotation.y;
    currentModelId = rec ? rec.id : null;
    const hips = vrm.humanoid.getNormalizedBoneNode('hips');
    hipsRest = hips ? hips.position.clone() : null;
    scene.add(vrm.scene);
    applyDuoLayout();
    frameModel();
    buildExpressionUI();
    showInfo(rec ? rec.fileName : '');
    emptyEl.hidden = true;
    setStatus('');
    panels.forEach((p) => (p.hidden = true));

    if (rec && !rec.thumb && !rec.unsaved) setTimeout(() => captureThumb(rec), 900);
    aff.onModelLoaded(currentModelId);
    if (lastVrmaUrl) await loadVRMA(lastVrmaUrl, true);
  } catch (err) {
    console.error(err);
    setStatus('読み込み失敗: ' + (err && err.message ? err.message : err), true);
  }
}

// Model has no embedded thumbnail: take a picture of its face for the library.
async function captureThumb(rec) {
  if (!vrm || currentModelId !== rec.id) return;
  const head = vrm.humanoid.getNormalizedBoneNode('head');
  if (!head) return;
  const savedPos = camera.position.clone();
  const savedTarget = controls.target.clone();
  const p = head.getWorldPosition(new THREE.Vector3());
  p.y += 0.04;
  camera.position.set(p.x, p.y + 0.02, p.z + 1.0);
  camera.lookAt(p);
  renderer.render(scene, camera);
  const size = Math.min(canvas.width, canvas.height);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  c.getContext('2d').drawImage(canvas, (canvas.width - size) / 2, (canvas.height - size) / 2, size, size, 0, 0, 256, 256);
  camera.position.copy(savedPos);
  controls.target.copy(savedTarget);
  controls.update();
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
  if (!blob) return;
  rec.thumb = blob;
  await updateModel(rec.id, { thumb: blob });
}

async function loadVRMA(data, silent = false) {
  if (!vrm) {
    setStatus('先にVRMモデルを開いてください', true);
    return;
  }
  if (!silent) setStatus('アニメーションを読み込み中…');
  try {
    const gltf = await loader.parseAsync(data, '');
    const anim = gltf.userData.vrmAnimations && gltf.userData.vrmAnimations[0];
    if (!anim) throw new Error('VRMAアニメーションが見つかりません');
    const clip = createVRMAnimationClip(anim, vrm);
    if (!mixer) mixer = new THREE.AnimationMixer(vrm.scene);
    mixer.stopAllAction();
    vrmaAction = mixer.clipAction(clip);
    vrmaAction.play();
    lastVrmaUrl = data; // keep the bytes so it can be re-applied to the next model
    updateMotionButtons();
    setStatus('');
  } catch (err) {
    console.error(err);
    setStatus('アニメーション読み込み失敗: ' + (err && err.message ? err.message : err), true);
  }
}

function stopVRMA() {
  if (mixer) mixer.stopAllAction();
  vrmaAction = null;
  lastVrmaUrl = null;
  updateMotionButtons();
}

function frameModel() {
  vrm.humanoid.resetNormalizedPose();
  vrm.update(0);
  const box = new THREE.Box3().setFromObject(vrm.scene);
  if (partner.vrm) box.expandByObject(partner.vrm.scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const height = size.y || 1.6;
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distV = (height * 0.6) / tanHalf;
  const width = partner.vrm ? size.x + 0.6 : Math.max(height * 0.35, 0.4);
  const distH = (width * 0.6) / (tanHalf * camera.aspect);
  const dist = Math.max(distV, distH);
  defaultView.target.set(center.x, center.y, center.z);
  defaultView.pos.set(center.x, center.y + height * 0.05, center.z + dist);
  resetCamera();
}

function resetCamera() {
  camera.position.copy(defaultView.pos);
  controls.target.copy(defaultView.target);
  controls.update();
}

function zoomTo(part) {
  if (!vrm) return;
  const node = vrm.humanoid.getNormalizedBoneNode(part === 'face' ? 'head' : 'chest') || vrm.humanoid.getNormalizedBoneNode('spine');
  if (!node) return;
  const p = node.getWorldPosition(new THREE.Vector3());
  if (part === 'face') p.y += 0.06;
  const dist = part === 'face' ? 0.75 : 1.6;
  controls.target.copy(p);
  camera.position.set(p.x, p.y + 0.02, p.z + dist);
  controls.update();
}

function showInfo(fileName) {
  const meta = vrm.meta || {};
  const title = meta.name || meta.title || fileName || '(無題)';
  const authors = meta.authors ? meta.authors.join(', ') : meta.author || '';
  const version = meta.metaVersion === '1' ? 'VRM 1.0' : 'VRM 0.x';
  infoEl.innerHTML = '';
  const add = (label, value) => {
    if (!value) return;
    const row = document.createElement('div');
    const b = document.createElement('b');
    b.textContent = label + ': ';
    row.append(b, document.createTextNode(value));
    infoEl.append(row);
  };
  add('名前', title);
  add('作者', authors);
  add('形式', version);
  add('ライセンス', meta.licenseUrl || meta.licenseName || '');
}

// Let the user pick one file when an archive contains several models.
function chooseFile(names, kind) {
  return new Promise((resolve) => {
    const panel = $('choose-panel');
    const list = $('choose-list');
    $('choose-title').textContent = kind === 'vrma' ? 'どのアニメーションを開きますか？' : 'どのモデルを開きますか？';
    list.innerHTML = '';
    const done = (v) => {
      panel.hidden = true;
      resolve(v);
    };
    names.forEach((n, i) => {
      const b = document.createElement('button');
      b.className = 'choose-item';
      b.textContent = n;
      b.addEventListener('click', () => done(i));
      list.append(b);
    });
    $('choose-cancel').onclick = () => done(-1);
    panels.forEach((p) => (p.hidden = true));
    panel.hidden = false;
  });
}

// ---------- model library ----------
const libGrid = $('lib-grid');
let libEdit = false;
let libPickPartner = false;
const libCache = new Map();
const thumbUrls = new Map();

function thumbUrl(rec) {
  if (!rec.thumb) return null;
  const old = thumbUrls.get(rec.id);
  if (old && old.blob === rec.thumb) return old.url;
  if (old) URL.revokeObjectURL(old.url);
  const url = URL.createObjectURL(rec.thumb);
  thumbUrls.set(rec.id, { blob: rec.thumb, url });
  return url;
}

async function renderLibrary(highlight = []) {
  const recs = await listModels();
  for (const r of recs) libCache.set(r.id, r);
  if (highlight.length) {
    // newly added (e.g. from a ZIP) first
    recs.sort((a, b) => highlight.includes(b.id) - highlight.includes(a.id));
  }
  libGrid.innerHTML = '';
  const add = document.createElement('button');
  add.className = 'lib-card lib-add';
  add.innerHTML = '<div class="lib-thumb">＋</div><div class="lib-name">ファイルから追加<br><small>.vrm / .zip</small></div>';
  add.addEventListener('click', () => pickFile('vrm'));
  libGrid.append(add);
  for (const rec of recs) {
    const card = document.createElement('button');
    card.className = 'lib-card';
    if (rec.id === currentModelId) card.classList.add('current');
    if (highlight.includes(rec.id)) card.classList.add('new');
    const th = document.createElement('div');
    th.className = 'lib-thumb';
    const url = thumbUrl(rec);
    if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      th.append(img);
    } else th.textContent = '👤';
    const nm = document.createElement('div');
    nm.className = 'lib-name';
    nm.textContent = rec.title || rec.fileName || '(無題)';
    card.append(th, nm);
    if (libEdit) {
      const del = document.createElement('div');
      del.className = 'lib-del';
      del.textContent = '🗑';
      card.append(del);
    }
    card.addEventListener('click', async () => {
      if (libEdit) {
        if (confirm(`「${nm.textContent}」を一覧から削除しますか？`)) {
          await deleteModel(rec.id);
          renderLibrary();
        }
        return;
      }
      if (libPickPartner) {
        libPickPartner = false;
        loadPartner(rec);
        return;
      }
      loadFromLibrary(rec);
    });
    libGrid.append(card);
  }
  return recs;
}

async function showLibrary(highlight = [], note = '') {
  if (!note) libPickPartner = false;
  const noteEl = $('lib-note');
  noteEl.textContent = note;
  noteEl.hidden = !note;
  await renderLibrary(highlight);
  panels.forEach((p) => (p.hidden = true));
  $('library-panel').hidden = false;
}

$('btn-lib-duo').addEventListener('click', () => {
  if (!vrm) return setStatus('先にメインのモデルを開いてください', true);
  if (partner.vrm) return openDuoPanel();
  libPickPartner = true;
  showLibrary([], '👯 2体モード：相方にするモデルをタップしてください（同じモデルでもOK）');
});

$('btn-lib-edit').addEventListener('click', (e) => {
  libEdit = !libEdit;
  e.target.textContent = libEdit ? '完了' : '整理';
  $('library-panel').classList.toggle('editing', libEdit);
  renderLibrary();
});

// ---------- pose evaluation ----------
const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _qi = new THREE.Quaternion();

function buildPose(m, t) {
  const P = new PoseBuilder();
  P.h = hipsRest ? hipsRest.y : 0.9;
  m.fn(P, t);
  if (handOverride !== 'auto') P.hand('both', handOverride);
  for (const side of ['left', 'right']) {
    if (P.hands[side]) applyHandShape(P, side, P.hands[side]);
  }
  return P;
}

function eulerToQuat(e, out) {
  if (e.isQuaternion) return out.copy(e);
  _e.set(e[0], e[1], e[2], 'XYZ');
  return out.setFromEuler(_e);
}

function applyBody(dt) {
  const h = vrm.humanoid;
  const usingVRMA = !!vrmaAction;
  const finalRot = new Map(); // bone -> quaternion
  let hipsOff = [0, 0, 0];
  let motionExpr = {};

  if (!usingVRMA) {
    h.resetNormalizedPose();
    const cur = buildPose(motion, motionTime);
    let prev = null;
    if (prevMotion && blend < 1) prev = buildPose(prevMotion, prevMotionTime);
    const w = smoothstep(blend);
    const bones = new Set([...cur.rot.keys(), ...(prev ? prev.rot.keys() : [])]);
    for (const b of bones) {
      const qa = cur.rot.has(b) ? eulerToQuat(cur.rot.get(b), new THREE.Quaternion()) : new THREE.Quaternion();
      if (prev) {
        const qb = prev.rot.has(b) ? eulerToQuat(prev.rot.get(b), _q2) : _qi.identity();
        qa.copy(qb.clone().slerp(qa, w));
      }
      finalRot.set(b, qa);
    }
    hipsOff = cur.hips.map((v, i) => (prev ? prev.hips[i] + (v - prev.hips[i]) * w : v));
    lastFx = cur.fx;
    motionExpr = scaleExpr(cur.expr, w);
    if (prev) mergeMax(motionExpr, scaleExpr(prev.expr, 1 - w));
  }

  // tap reaction (additive)
  if (reaction) {
    reaction.t += dt;
    const k = Math.sin(Math.min(1, reaction.t / reaction.dur) * Math.PI);
    const R = new PoseBuilder();
    reaction.fn(R, k);
    if (!usingVRMA && motion.mirrorReactions) mirrorPose(R);
    for (const [b, e] of R.rot) {
      const base = finalRot.get(b) || currentBoneQuat(b);
      if (!base) continue;
      finalRot.set(b, base.clone().multiply(eulerToQuat(e, _q)));
    }
    hipsOff = hipsOff.map((v, i) => v + R.hips[i]);
    mergeMax(motionExpr, R.expr);
    if (reaction.t >= reaction.dur) reaction = null;
  }

  applyMood(finalRot, motionExpr);

  // user pose offsets
  for (const [b, deg] of Object.entries(poseOffsets)) {
    if (!deg[0] && !deg[1] && !deg[2]) continue;
    const base = finalRot.get(b) || currentBoneQuat(b);
    if (!base) continue;
    const off = eulerToQuat(deg.map(THREE.MathUtils.degToRad), _q);
    finalRot.set(b, base.clone().multiply(off));
  }

  // Motions are authored for VRM 1.0 (facing +Z). VRM 0.x normalized rigs face -Z,
  // so mirror the rotation (negate x/z) — same as three-vrm-animation does.
  const flip = isVRM0() && !usingVRMA;
  for (const [b, q] of finalRot) {
    const node = h.getNormalizedBoneNode(b);
    if (!node) continue;
    node.quaternion.copy(q);
    if (flip) {
      node.quaternion.x *= -1;
      node.quaternion.z *= -1;
    }
  }
  const hips = h.getNormalizedBoneNode('hips');
  if (hips && hipsRest && !usingVRMA) {
    const sx = flip ? -1 : 1;
    hips.position.set(hipsRest.x + sx * hipsOff[0], hipsRest.y + hipsOff[1], hipsRest.z + sx * hipsOff[2]);
  }
  return motionExpr;
}

function isVRM0() {
  return !!vrm && vrm.meta && vrm.meta.metaVersion === '0';
}

let lastFx = {};
let talkUntil = 0;
let moodState = null; // { kind, until }

// extra face/pose while being petted or when angry
function applyMood(finalRot, motionExpr) {
  if (!moodState) return;
  const left = (moodState.until - performance.now()) / 1000;
  if (left <= 0) {
    moodState = null;
    return;
  }
  const k = Math.min(1, left / 0.4);
  const R = new PoseBuilder();
  if (moodState.kind === 'pet') {
    R.add('neck', 0.06 * k, 0, 0.08 * k);
    R.add('head', 0.08 * k, 0, 0.12 * k);
    R.face('relaxed', 0.75 * k);
    R.face('happy', 0.35 * k);
    R.face('blink', 0.45 * k);
  } else if (moodState.kind === 'angry') {
    R.add('head', -0.06 * k, 0.15 * k, 0);
    R.add('spine', 0, 0.12 * k, 0);
    R.face('angry', 1 * k);
    R.face('ou', 0.5 * k);
  }
  for (const [b, e] of R.rot) {
    const base = finalRot.get(b) || currentBoneQuat(b);
    if (base) finalRot.set(b, base.clone().multiply(eulerToQuat(e, _q)));
  }
  mergeMax(motionExpr, R.expr);
}

function headScreenPos() {
  if (!vrm) return null;
  const head = vrm.humanoid.getNormalizedBoneNode('head');
  if (!head) return null;
  const v = head.getWorldPosition(new THREE.Vector3());
  v.y += 0.24;
  v.project(camera);
  if (v.z > 1) return null;
  return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight };
}

function playOneShot(id, seconds) {
  if (!vrm || vrmaAction) return;
  const m = [...MOTIONS, ...ACTION_MOTIONS].find((x) => x.id === id);
  if (!m || m === motion) return;
  const saved = motion;
  selectMotion(m);
  setTimeout(() => {
    if (motion === m) selectMotion(saved);
  }, seconds * 1000);
}

const aff = new Affection({
  headScreenPos,
  playOneShot,
  talk: (sec) => (talkUntil = performance.now() + sec * 1000),
  mood: (kind, sec) => (moodState = { kind, until: performance.now() + sec * 1000 }),
});

// ---------- hand props (gun / sword) ----------
const activeProps = new Map(); // key -> Object3D

function updateProps() {
  const want = new Set();
  const src = blend < 0.5 && prevMotion ? prevMotion : motion;
  if (vrm && !vrmaAction && src.props) for (const [bone, type] of src.props) want.add(`${bone}:${type}`);
  for (const [key, obj] of activeProps) {
    if (!want.has(key)) {
      obj.parent && obj.parent.remove(obj);
      activeProps.delete(key);
    }
  }
  for (const key of want) {
    if (activeProps.has(key)) continue;
    const [bone, type] = key.split(':');
    const node = vrm.humanoid.getNormalizedBoneNode(bone);
    if (!node) continue;
    const outer = new THREE.Group();
    if (isVRM0()) outer.rotation.y = Math.PI; // VRM 0.x normalized rig faces the other way
    outer.add(makeProp(type, bone.startsWith('left') ? 'left' : 'right'));
    node.add(outer);
    activeProps.set(key, outer);
  }
  const flashes = (lastFx && lastFx.flash) || [];
  for (const [key, obj] of activeProps) {
    const f = obj.getObjectByName('flash');
    if (!f) continue;
    f.visible = flashes.includes(key.split(':')[0]);
    if (f.visible) f.rotation.x = Math.random() * Math.PI;
  }
}

function currentBoneQuat(b) {
  const node = vrm.humanoid.getNormalizedBoneNode(b);
  return node ? node.quaternion.clone() : null;
}

function smoothstep(v) {
  v = Math.min(1, Math.max(0, v));
  return v * v * (3 - 2 * v);
}
function scaleExpr(src, k) {
  const out = {};
  for (const n in src) out[n] = src[n] * k;
  return out;
}
function mergeMax(dst, src) {
  for (const n in src) dst[n] = Math.max(dst[n] || 0, src[n]);
  return dst;
}

// ---------- expressions ----------
function exprNames() {
  const em = vrm && vrm.expressionManager;
  return em ? em.expressions.map((e) => e.expressionName) : [];
}

function applyFace(dt, motionExpr) {
  const em = vrm.expressionManager;
  if (!em) return;
  const names = exprNames();

  // talk (random lip flap)
  let talk = {};
  if (opts.talk || performance.now() < talkUntil) {
    talkTimer -= dt;
    if (talkTimer <= 0) {
      talkTimer = 0.08 + Math.random() * 0.14;
      const m = MOUTH_PRESETS[Math.floor(Math.random() * MOUTH_PRESETS.length)][0];
      talkTarget = Math.random() < 0.2 ? {} : { [m]: 0.5 + Math.random() * 0.5 };
    }
    talk = talkTarget;
  }

  const target = {};
  mergeMax(target, presetWeights);
  if (mouthShape) target[mouthShape] = 1;
  mergeMax(target, sliderWeights);
  mergeMax(target, motionExpr);
  mergeMax(target, talk);

  const k = 1 - Math.exp(-dt * 14);
  for (const n of names) {
    const cur = exprCurrent[n] || 0;
    exprCurrent[n] = cur + ((target[n] || 0) - cur) * k;
  }

  // auto blink (suppressed while eyes are already closed by an expression)
  let blinkW = 0;
  const eyesBusy = (target.blink || 0) > 0.1 || (target.blinkLeft || 0) > 0.1 || (target.blinkRight || 0) > 0.1;
  if (opts.blink && !eyesBusy) {
    if (blinkPhase < 0) {
      blinkTimer -= dt;
      if (blinkTimer <= 0) blinkPhase = 0;
    } else {
      blinkPhase += dt / 0.15;
      blinkW = blinkPhase < 0.5 ? blinkPhase * 2 : Math.max(0, 2 - blinkPhase * 2);
      if (blinkPhase >= 1) {
        blinkPhase = -1;
        blinkTimer = 2 + Math.random() * 4;
        blinkW = 0;
      }
    }
  }

  for (const n of names) {
    let v = exprCurrent[n] || 0;
    if (n === 'blink') v = Math.max(v, blinkW);
    em.setValue(n, Math.min(1, v));
  }
}

// ---------- loop ----------
function animate() {
  requestAnimationFrame(animate);
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.1);
  elapsed += dt;
  controls.update();

  if (vrm) {
    motionTime += dt * speed;
    prevMotionTime += dt * speed;
    if (blend < 1) blend = Math.min(1, blend + dt / 0.35);
    const facing = partner.vrm && duo.layout === 'face';
    if (vrm.lookAt) vrm.lookAt.target = facing ? partner.headNode() : opts.lookAt ? camera : null;
    if (mixer && vrmaAction) {
      vrmaAction.timeScale = speed;
      mixer.update(dt);
    }
    const motionExpr = applyBody(dt);
    updateProps();
    aff.update(dt);
    updateDuo(dt);
    applyFace(dt, motionExpr);
    vrm.update(dt);
  }
  renderer.render(scene, camera);
}
animate();

// ---------- UI builders ----------
function chip(label, onClick, cls = '') {
  const b = document.createElement('button');
  b.className = 'chip ' + cls;
  b.innerHTML = label;
  b.addEventListener('click', onClick);
  return b;
}

function setActive(container, btn) {
  container.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
}

// expressions panel
function buildExpressionUI() {
  const names = new Set(exprNames());
  const presetBox = $('expr-presets');
  presetBox.innerHTML = '';
  for (const p of FACE_PRESETS) {
    const keys = Object.keys(p.w);
    if (keys.length && !keys.some((k) => names.has(k))) continue;
    const b = chip(`<span class="ic">${p.icon}</span>${p.label}`, () => {
      presetWeights = { ...p.w };
      setActive(presetBox, b);
    });
    if (!keys.length) b.classList.add('active');
    presetBox.append(b);
  }
  presetWeights = {};

  const mouthBox = $('mouth-presets');
  mouthBox.innerHTML = '';
  mouthShape = null;
  for (const [n, label] of MOUTH_PRESETS) {
    if (!names.has(n)) continue;
    const b = chip(label, () => {
      mouthShape = mouthShape === n ? null : n;
      mouthBox.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b && mouthShape === n));
    }, 'round');
    mouthBox.append(b);
  }

  const list = $('expr-list');
  list.innerHTML = '';
  for (const k in sliderWeights) delete sliderWeights[k];
  for (const name of names) {
    const row = document.createElement('label');
    row.className = 'expr-row';
    const span = document.createElement('span');
    span.textContent = name;
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '1';
    slider.step = '0.01';
    slider.value = '0';
    slider.addEventListener('input', () => {
      const v = parseFloat(slider.value);
      if (v > 0) sliderWeights[name] = v;
      else delete sliderWeights[name];
    });
    row.append(span, slider);
    list.append(row);
  }
}

$('btn-expr-reset').addEventListener('click', () => {
  presetWeights = {};
  mouthShape = null;
  for (const k in sliderWeights) delete sliderWeights[k];
  $('expr-list').querySelectorAll('input[type=range]').forEach((s) => (s.value = '0'));
  $('mouth-presets').querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  const first = $('expr-presets').querySelector('.chip');
  if (first) setActive($('expr-presets'), first);
});

// motion panel
const motionBox = $('motion-list');
function selectMotion(m) {
  if (vrmaAction) stopVRMA();
  if (m === motion) return;
  prevMotion = motion;
  prevMotionTime = motionTime;
  motion = m;
  motionTime = 0;
  blend = 0;
  updateMotionButtons();
}
for (const m of MOTIONS) {
  const b = chip(`<span class="ic">${m.icon}</span>${m.label}`, () => selectMotion(m));
  b.dataset.id = m.id;
  motionBox.append(b);
}
for (const m of ACTION_MOTIONS) {
  const b = chip(`<span class="ic">${m.icon}</span>${m.label}`, () => selectMotion(m));
  b.dataset.id = m.id;
  $('action-list').append(b);
}
function updateMotionButtons() {
  for (const box of [motionBox, $('action-list'), $('mymotion-list')]) {
    box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', !vrmaAction && c.dataset.id === motion.id));
  }
  const mine = !vrmaAction && motion.custom && !motion.preview;
  $('btn-edit-mymotion').hidden = !mine;
  $('btn-stop-anim').hidden = !vrmaAction;
  $('vrma-state').textContent = vrmaAction ? '▶ VRMA再生中' : '';
}
updateMotionButtons();

$('opt-speed').addEventListener('input', (e) => {
  speed = parseFloat(e.target.value);
  $('speed-val').textContent = speed.toFixed(1) + 'x';
});

// pose panel
const handBox = $('hand-shapes');
for (const [id, label] of HAND_SHAPE_LABELS) {
  const b = chip(label, () => {
    handOverride = id;
    setActive(handBox, b);
  });
  if (id === 'auto') b.classList.add('active');
  handBox.append(b);
}

const boneBox = $('pose-bones');
const axisSliders = [0, 1, 2].map((i) => $(`pose-${'xyz'[i]}`));
function refreshPoseSliders() {
  const v = poseOffsets[poseBone] || [0, 0, 0];
  axisSliders.forEach((s, i) => {
    s.value = String(v[i]);
    $(`pose-${'xyz'[i]}-val`).textContent = Math.round(v[i]) + '°';
  });
  boneBox.querySelectorAll('.chip').forEach((c) => {
    const o = poseOffsets[c.dataset.bone];
    c.classList.toggle('edited', !!o && (o[0] || o[1] || o[2]));
  });
}
for (const [bone, label] of POSE_BONES) {
  const b = chip(label, () => {
    poseBone = bone;
    setActive(boneBox, b);
    refreshPoseSliders();
  });
  b.dataset.bone = bone;
  if (bone === poseBone) b.classList.add('active');
  boneBox.append(b);
}
axisSliders.forEach((s, i) => {
  s.addEventListener('input', () => {
    const v = poseOffsets[poseBone] || (poseOffsets[poseBone] = [0, 0, 0]);
    v[i] = parseFloat(s.value);
    refreshPoseSliders();
  });
});
$('btn-pose-bone-reset').addEventListener('click', () => {
  delete poseOffsets[poseBone];
  refreshPoseSliders();
});
$('btn-pose-reset').addEventListener('click', () => {
  for (const k in poseOffsets) delete poseOffsets[k];
  refreshPoseSliders();
});
refreshPoseSliders();


// ---------- custom motions (自作モーション) ----------
// A frame stores every normalized bone rotation in VRM 1.0 orientation, the hips
// offset and the face, so it works on any model.
const MY_KEY = 'vrmviewer.myMotions';
let myMotions = [];
try {
  myMotions = JSON.parse(localStorage.getItem(MY_KEY) || '[]');
} catch {
  myMotions = [];
}
function saveMyMotions() {
  try {
    localStorage.setItem(MY_KEY, JSON.stringify(myMotions));
  } catch (e) {
    setStatus('保存できませんでした（容量不足の可能性）', true);
  }
}

function capturePose() {
  const h = vrm.humanoid;
  const flip = isVRM0();
  const rot = {};
  for (const name of Object.keys(h.humanBones)) {
    const n = h.getNormalizedBoneNode(name);
    if (!n) continue;
    const q = n.quaternion;
    const a = [q.x, q.y, q.z, q.w];
    if (flip) {
      a[0] = -a[0];
      a[2] = -a[2];
    }
    if (Math.abs(a[3]) > 0.99999) continue;
    rot[name] = a.map((v) => Math.round(v * 1e4) / 1e4);
  }
  const hipsNode = h.getNormalizedBoneNode('hips');
  let hipsOff = [0, 0, 0];
  if (hipsNode && hipsRest) {
    hipsOff = [hipsNode.position.x - hipsRest.x, hipsNode.position.y - hipsRest.y, hipsNode.position.z - hipsRest.z];
    if (flip) {
      hipsOff[0] = -hipsOff[0];
      hipsOff[2] = -hipsOff[2];
    }
    hipsOff = hipsOff.map((v) => Math.round(v * 1e4) / 1e4);
  }
  const expr = {};
  for (const [n, v] of Object.entries(exprCurrent)) if (v > 0.02) expr[n] = Math.round(v * 100) / 100;
  return { rot, hips: hipsOff, expr, dur: 0.6 };
}

const _qa = new THREE.Quaternion();
const _qb = new THREE.Quaternion();
function applyFrames(P, A, B, k) {
  const bones = new Set([...Object.keys(A.rot), ...Object.keys(B.rot)]);
  for (const b of bones) {
    const a = A.rot[b];
    const c = B.rot[b];
    a ? _qa.set(a[0], a[1], a[2], a[3]) : _qa.identity();
    c ? _qb.set(c[0], c[1], c[2], c[3]) : _qb.identity();
    P.setQ(b, _qa.clone().slerp(_qb, k));
  }
  P.move(...[0, 1, 2].map((i) => A.hips[i] + (B.hips[i] - A.hips[i]) * k));
  const names = new Set([...Object.keys(A.expr), ...Object.keys(B.expr)]);
  for (const n of names) {
    const v = (A.expr[n] || 0) + ((B.expr[n] || 0) - (A.expr[n] || 0)) * k;
    if (v > 0.01) P.face(n, v);
  }
}

const HOLD = 0.15; // seconds each frame is held before moving on
function playFrames(P, frames, t, loop) {
  const n = frames.length;
  if (!n) return;
  if (n === 1) return applyFrames(P, frames[0], frames[0], 0);
  const segs = [];
  for (let i = 0; i < (loop ? n : n - 1); i++) segs.push([frames[i], frames[(i + 1) % n]]);
  const total = segs.reduce((s, [, b]) => s + b.dur + HOLD, 0);
  let lt = loop ? t % total : Math.min(t, total);
  for (const [a, b] of segs) {
    const len = b.dur + HOLD;
    if (lt <= len || segs[segs.length - 1][1] === b) {
      const k = smoothstep(Math.min(1, lt / Math.max(0.01, b.dur)));
      return applyFrames(P, a, b, k);
    }
    lt -= len;
  }
}

function makeCustomMotion(data, preview = false) {
  return {
    id: preview ? '_studio' : 'my:' + data.id,
    label: data.name,
    icon: '⭐',
    custom: data,
    preview,
    fn(P, t) {
      playFrames(P, data.frames, t, data.loop !== false);
    },
  };
}
function holdMotion(frame) {
  return { id: '_hold', label: '', icon: '', fn: (P) => applyFrames(P, frame, frame, 0) };
}

function forceMotion(m) {
  if (vrmaAction) stopVRMA();
  prevMotion = motion;
  prevMotionTime = motionTime;
  motion = m;
  motionTime = 0;
  blend = 0;
  updateMotionButtons();
}

// studio state
let studio = { id: null, name: '', frames: [], loop: true };
let studioSel = -1;

function resetPoseEdits() {
  for (const k in poseOffsets) delete poseOffsets[k];
  handOverride = 'auto';
  const first = handBox.querySelector('.chip');
  if (first) setActive(handBox, first);
  refreshPoseSliders();
}

function addFrame() {
  if (!vrm) return setStatus('先にモデルを開いてください', true);
  const f = capturePose();
  studio.frames.push(f);
  studioSel = studio.frames.length - 1;
  resetPoseEdits();
  forceMotion(holdMotion(f));
  renderStudio();
  setStatus(`コマ ${studio.frames.length} を追加しました`);
}

function renderStudio() {
  const strip = $('studio-frames');
  strip.innerHTML = '';
  studio.frames.forEach((f, i) => {
    const b = chip(`<span class="ic">${i + 1}</span>${f.dur.toFixed(1)}秒`, () => {
      studioSel = i;
      resetPoseEdits();
      forceMotion(holdMotion(studio.frames[i]));
      renderStudio();
    }, 'frame');
    if (i === studioSel) b.classList.add('active');
    strip.append(b);
  });
  if (!studio.frames.length) strip.innerHTML = '<div class="muted">まだコマがありません</div>';
  const tools = $('frame-tools');
  tools.hidden = studioSel < 0 || !studio.frames[studioSel];
  if (!tools.hidden) {
    const f = studio.frames[studioSel];
    $('frame-title').textContent = `コマ ${studioSel + 1}（${studioSel === 0 ? '最初の形' : `前のコマから ${f.dur.toFixed(1)} 秒で移動`}）`;
    $('frame-dur').value = String(f.dur);
    $('frame-dur-val').textContent = f.dur.toFixed(1) + '秒';
  }
  $('studio-loop').checked = studio.loop !== false;
  $('studio-name').value = studio.name || '';
  $('btn-studio-delete').hidden = !studio.id;
  $('btn-pose-addframe').textContent = `🎬 コマに追加${studio.frames.length ? `（${studio.frames.length}）` : ''}`;
}

function openStudio(data) {
  if (data) {
    studio = JSON.parse(JSON.stringify(data));
    studioSel = studio.frames.length ? 0 : -1;
  }
  renderStudio();
  panels.forEach((p) => (p.hidden = true));
  $('studio-panel').hidden = false;
}

function renderMyMotions() {
  const box = $('mymotion-list');
  box.innerHTML = '';
  for (const d of myMotions) {
    const b = chip(`<span class="ic">⭐</span>${escapeHtml(d.name)}`, () => selectMotion(makeCustomMotion(d)));
    b.dataset.id = 'my:' + d.id;
    box.append(b);
  }
  box.append(chip('<span class="ic">🎬</span>つくる', () => openStudio(studio.frames.length ? null : { id: null, name: '', frames: [], loop: true })));
  updateMotionButtons();
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

$('btn-frame-add').addEventListener('click', addFrame);
$('btn-pose-addframe').addEventListener('click', addFrame);
$('btn-pose-studio').addEventListener('click', () => openStudio());
$('btn-goto-pose').addEventListener('click', () => togglePanel($('pose-panel')));
$('frame-dur').addEventListener('input', (e) => {
  const f = studio.frames[studioSel];
  if (!f) return;
  f.dur = parseFloat(e.target.value);
  renderStudio();
});
$('btn-frame-overwrite').addEventListener('click', () => {
  const f = studio.frames[studioSel];
  if (!f || !vrm) return;
  studio.frames[studioSel] = { ...capturePose(), dur: f.dur };
  resetPoseEdits();
  forceMotion(holdMotion(studio.frames[studioSel]));
  renderStudio();
  setStatus(`コマ ${studioSel + 1} を上書きしました`);
});
$('btn-frame-dup').addEventListener('click', () => {
  const f = studio.frames[studioSel];
  if (!f) return;
  studio.frames.splice(studioSel + 1, 0, JSON.parse(JSON.stringify(f)));
  studioSel++;
  renderStudio();
});
$('btn-frame-del').addEventListener('click', () => {
  if (studioSel < 0) return;
  studio.frames.splice(studioSel, 1);
  studioSel = Math.min(studioSel, studio.frames.length - 1);
  renderStudio();
});
$('studio-loop').addEventListener('change', (e) => (studio.loop = e.target.checked));
$('btn-studio-play').addEventListener('click', () => {
  if (studio.frames.length < 2) return setStatus('コマを2つ以上追加してください', true);
  resetPoseEdits();
  forceMotion(makeCustomMotion(studio, true));
});
$('btn-studio-save').addEventListener('click', () => {
  if (studio.frames.length < 2) return setStatus('コマを2つ以上追加してください', true);
  studio.name = $('studio-name').value.trim() || `マイモーション${myMotions.length + 1}`;
  if (!studio.id) studio.id = Date.now().toString(36);
  const copy = JSON.parse(JSON.stringify(studio));
  const i = myMotions.findIndex((m) => m.id === copy.id);
  if (i >= 0) myMotions[i] = copy;
  else myMotions.push(copy);
  saveMyMotions();
  renderMyMotions();
  renderStudio();
  setStatus(`「${copy.name}」を保存しました（モーション画面の⭐から再生できます）`);
});
$('btn-studio-new').addEventListener('click', () => {
  if (studio.frames.length && !confirm('作りかけのモーションを閉じて、新しく作りますか？')) return;
  studio = { id: null, name: '', frames: [], loop: true };
  studioSel = -1;
  renderStudio();
});
$('btn-studio-delete').addEventListener('click', () => {
  if (!studio.id || !confirm(`「${studio.name}」を削除しますか？`)) return;
  myMotions = myMotions.filter((m) => m.id !== studio.id);
  saveMyMotions();
  studio = { id: null, name: '', frames: [], loop: true };
  studioSel = -1;
  renderMyMotions();
  renderStudio();
});
$('btn-edit-mymotion').addEventListener('click', () => {
  if (motion.custom) openStudio(motion.custom);
});
renderMyMotions();
renderStudio();


// ---------- 2体モード ----------
const partner = new Partner(scene);
let mainBaseRotY = 0;
const duo = { layout: 'side', mode: 'sync', motion: MOTIONS[0] };
const ALL_MOTIONS = () => [...MOTIONS, ...ACTION_MOTIONS];

function applyDuoLayout() {
  if (!vrm) return;
  if (!partner.vrm) {
    vrm.scene.position.set(0, 0, 0);
    vrm.scene.rotation.y = mainBaseRotY;
    return;
  }
  const face = duo.layout === 'face';
  const d = face ? 0.5 : 0.42;
  vrm.scene.position.set(-d, 0, 0);
  vrm.scene.rotation.y = mainBaseRotY + (face ? Math.PI / 2 : 0);
  partner.place(d, face ? -Math.PI / 2 : 0);
}

async function loadPartner(rec) {
  if (!vrm) return setStatus('先にメインのモデルを開いてください', true);
  try {
    setStatus('相方を読み込み中…');
    const data = await getModelData(rec.id);
    if (!data) throw new Error('保存データが見つかりません');
    await partner.load(loader, data, rec, camera);
    partner.setMotion(duo.motion);
    applyDuoLayout();
    frameModel();
    setStatus('');
    $('btn-duo').hidden = false;
    openDuoPanel();
  } catch (err) {
    console.error(err);
    setStatus('相方の読み込み失敗: ' + (err && err.message ? err.message : err), true);
  }
}

function removePartner() {
  if (battle) endBattle();
  partner.dispose();
  $('btn-duo').hidden = true;
  applyDuoLayout();
  frameModel();
  panels.forEach((p) => (p.hidden = true));
}

function updateDuo(dt) {
  if (!partner.vrm) return;
  const facing = duo.layout === 'face';
  const o = { speed, lookTarget: facing ? vrm.humanoid.getNormalizedBoneNode('head') : camera };
  if (!battle && !vrmaAction && duo.mode !== 'own') {
    o.motion = motion;
    o.time = motionTime;
    o.mirror = duo.mode === 'mirror';
  }
  partner.update(dt, o);
  if (battle) updateBattle();
}

function renderDuoPanel() {
  const lay = $('duo-layout');
  lay.innerHTML = '';
  for (const [id, label] of [['side', '👭 横に並ぶ'], ['face', '🤝 向かい合う']]) {
    const b = chip(label, () => {
      duo.layout = id;
      applyDuoLayout();
      frameModel();
      renderDuoPanel();
    }, 'round');
    if (duo.layout === id) b.classList.add('active');
    lay.append(b);
  }
  const mode = $('duo-mode');
  mode.innerHTML = '';
  for (const [id, label] of [['sync', '🔁 シンクロ'], ['mirror', '🪞 ミラー'], ['own', '🎲 別々']]) {
    const b = chip(label, () => {
      duo.mode = id;
      if (id === 'own') partner.setMotion(duo.motion);
      renderDuoPanel();
    }, 'round');
    if (duo.mode === id) b.classList.add('active');
    mode.append(b);
  }
  $('duo-motions-wrap').hidden = duo.mode !== 'own';
  const box = $('duo-motions');
  if (duo.mode === 'own') {
    box.innerHTML = '';
    for (const m of ALL_MOTIONS()) {
      const b = chip(`<span class="ic">${m.icon}</span>${m.label}`, () => {
        duo.motion = m;
        partner.setMotion(m);
        renderDuoPanel();
      });
      if (duo.motion === m) b.classList.add('active');
      box.append(b);
    }
  }
}

function openDuoPanel() {
  renderDuoPanel();
  panels.forEach((p) => (p.hidden = true));
  $('duo-panel').hidden = false;
}

function hitPartner(x, y) {
  if (!partner.vrm) return null;
  const ndc = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  return raycaster.intersectObject(partner.vrm.scene, true)[0] || null;
}

// ---------- 対戦 ----------
let battle = null;

function battleName(rec, fallback) {
  return (rec && (rec.title || rec.fileName)) || fallback;
}

function startBattle() {
  if (!partner.vrm) return setStatus('先に相方を選んでください', true);
  if (vrmaAction) stopVRMA();
  battle = { hp: [100, 100], busy: [0, 0], over: false, cpuNext: performance.now() + 1800, spReady: [0, 0] };
  duo.layout = 'face';
  applyDuoLayout();
  frameModel();
  selectMotion(BATTLE_MOTIONS.fight);
  partner.setMotion(BATTLE_MOTIONS.fight);
  panels.forEach((p) => (p.hidden = true));
  $('battle-result').hidden = true;
  $('battle-hud').hidden = false;
  $('battle-pad').hidden = false;
  document.body.classList.add('in-battle');
  $('hp-name-0').textContent = battleName(libCache.get(currentModelId), 'あなた');
  $('hp-name-1').textContent = battleName(partner.rec, 'あいて');
  renderHP();
  showBanner('FIGHT!');
}

function endBattle() {
  battle = null;
  $('battle-hud').hidden = true;
  $('battle-pad').hidden = true;
  $('battle-result').hidden = true;
  document.body.classList.remove('in-battle');
  selectMotion(MOTIONS[0]);
  partner.setMotion(duo.motion);
}

function renderHP() {
  for (const i of [0, 1]) $(`hp-${i}`).style.width = `${Math.max(0, battle.hp[i])}%`;
  const now = performance.now();
  document.querySelectorAll('#battle-pad [data-atk]').forEach((b) => {
    const busy = battle.busy[0] > now || battle.over;
    const sp = b.dataset.atk === 'special' && battle.spReady[0] > now;
    b.disabled = busy || sp;
  });
}

function setActorMotion(who, m) {
  if (who === 0) selectMotion(m);
  else partner.setMotion(m);
}

function attack(who, kind) {
  if (!battle || battle.over) return;
  const now = performance.now();
  if (battle.busy[who] > now) return;
  if (kind === 'special' && battle.spReady[who] > now) return;
  const A = BATTLE_MOTIONS[kind];
  battle.busy[who] = now + A.dur * 1000;
  if (kind === 'special') battle.spReady[who] = now + 6000;
  setActorMotion(who, A);
  setTimeout(() => {
    if (!battle || battle.over) return;
    const def = 1 - who;
    const dmg = A.dmg + Math.round(Math.random() * 4);
    battle.hp[def] -= dmg;
    if (def === 0) reaction = { fn: REACTIONS.hit, t: 0, dur: 0.6 };
    else partner.react('hit', 0.6);
    battle.busy[def] = Math.max(battle.busy[def], performance.now() + 350);
    const p = def === 0 ? actorScreenPos(vrm, 'chest') : actorScreenPos(partner.vrm, 'chest');
    if (p) hitFx(p.x, p.y, dmg, kind === 'special');
    renderHP();
    if (battle.hp[def] <= 0) knockout(def);
  }, A.impact * 1000);
  setTimeout(() => {
    if (battle && !battle.over) setActorMotion(who, BATTLE_MOTIONS.fight);
    if (battle) renderHP();
  }, A.dur * 1000);
  renderHP();
}

function knockout(loser) {
  battle.over = true;
  const winner = 1 - loser;
  setActorMotion(loser, BATTLE_MOTIONS.ko);
  setTimeout(() => setActorMotion(winner, MOTIONS.find((m) => m.id === 'banzai')), 500);
  setTimeout(() => {
    if (!battle) return;
    $('battle-result-text').textContent = loser === 1 ? '🏆 WIN!' : '💫 LOSE…';
    $('battle-result').hidden = false;
    renderHP();
  }, 1600);
  showBanner('K.O.!');
}

function updateBattle() {
  if (!battle || battle.over) return;
  const now = performance.now();
  renderHP();
  if (now > battle.cpuNext && battle.busy[1] < now) {
    const r = Math.random();
    attack(1, r < 0.12 && battle.spReady[1] < now ? 'special' : r < 0.6 ? 'punch' : 'kick');
    battle.cpuNext = now + 1700 + Math.random() * 1700;
  }
}

function actorScreenPos(v, bone) {
  if (!v) return null;
  const n = v.humanoid.getNormalizedBoneNode(bone) || v.humanoid.getNormalizedBoneNode('spine');
  if (!n) return null;
  const p = n.getWorldPosition(new THREE.Vector3()).project(camera);
  return { x: ((p.x + 1) / 2) * window.innerWidth, y: ((1 - p.y) / 2) * window.innerHeight };
}

function hitFx(x, y, dmg, big) {
  const layer = $('fx-layer');
  const boom = document.createElement('span');
  boom.className = 'boom' + (big ? ' big' : '');
  boom.textContent = '💥';
  boom.style.left = `${x}px`;
  boom.style.top = `${y}px`;
  const num = document.createElement('span');
  num.className = 'dmg';
  num.textContent = `-${dmg}`;
  num.style.left = `${x}px`;
  num.style.top = `${y - 30}px`;
  layer.append(boom, num);
  setTimeout(() => {
    boom.remove();
    num.remove();
  }, 900);
}

function showBanner(text) {
  const b = $('battle-banner');
  b.textContent = text;
  b.hidden = false;
  b.classList.remove('show');
  void b.offsetWidth;
  b.classList.add('show');
  clearTimeout(showBanner._t);
  showBanner._t = setTimeout(() => (b.hidden = true), 1200);
}

document.querySelectorAll('#battle-pad [data-atk]').forEach((b) => b.addEventListener('click', () => attack(0, b.dataset.atk)));
$('btn-battle-quit').addEventListener('click', endBattle);
$('btn-battle-end').addEventListener('click', endBattle);
$('btn-battle-again').addEventListener('click', startBattle);
$('btn-battle').addEventListener('click', startBattle);
$('btn-duo').addEventListener('click', () => {
  const p = $('duo-panel');
  if (!p.hidden) p.hidden = true;
  else openDuoPanel();
});
$('btn-duo-remove').addEventListener('click', removePartner);
$('btn-duo-change').addEventListener('click', () => {
  libPickPartner = true;
  showLibrary([], '相方にするモデルをタップしてください');
});

// ---------- tap reactions ----------
const raycaster = new THREE.Raycaster();
let downInfo = null;
let petting = null; // { lastX, lastY, total }

function hitModel(x, y) {
  if (!vrm) return null;
  const ndc = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  return raycaster.intersectObject(vrm.scene, true)[0] || null;
}

canvas.addEventListener('pointerdown', (e) => {
  downInfo = { x: e.clientX, y: e.clientY, t: performance.now() };
  petting = null;
  // touching the head starts なでなで (camera rotation is paused while stroking)
  if (vrm && aff.enabled && opts.touch && e.isPrimary) {
    const hit = hitModel(e.clientX, e.clientY);
    if (hit && nearestPart(hit.point) === 'head') {
      petting = { lastX: e.clientX, lastY: e.clientY, total: 0 };
      controls.enabled = false;
    }
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (!petting) return;
  const d = Math.hypot(e.clientX - petting.lastX, e.clientY - petting.lastY);
  petting.lastX = e.clientX;
  petting.lastY = e.clientY;
  petting.total += d;
  if (petting.total > 12) aff.onPetMove(d, e.clientX, e.clientY);
});
const endPointer = (e) => {
  const wasPetting = petting && petting.total > 12;
  petting = null;
  controls.enabled = true;
  if (!downInfo || !vrm) return;
  const moved = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y);
  const quick = performance.now() - downInfo.t < 350;
  downInfo = null;
  if (wasPetting || moved > 10 || !quick || !opts.touch || e.type !== 'pointerup') return;
  const hit = hitModel(e.clientX, e.clientY);
  const phit = hitPartner(e.clientX, e.clientY);
  if (phit && (!hit || phit.distance < hit.distance)) {
    if (!battle) partner.react(partnerPart(phit.point), 1.4);
    return;
  }
  if (!hit) return;
  const part = (!vrmaAction && motion.reactionPart) || nearestPart(hit.point);
  const res = aff.onTap(nearestPart(hit.point), e.clientX, e.clientY);
  if (res === 'angry') return;
  reaction = { fn: REACTIONS[part], t: 0, dur: 1.4 };
};
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

function partnerPart(point) {
  const head = partner.headNode();
  if (head && point.y > head.getWorldPosition(new THREE.Vector3()).y - 0.05) return 'head';
  return 'body';
}

function nearestPart(point) {
  const h = vrm.humanoid;
  const head = h.getNormalizedBoneNode('head');
  const neck = h.getNormalizedBoneNode('neck');
  const hips = h.getNormalizedBoneNode('hips');
  if (head && neck) {
    const hp = head.getWorldPosition(new THREE.Vector3());
    const np = neck.getWorldPosition(new THREE.Vector3());
    if (point.y > np.y + (hp.y - np.y) * 0.5) return 'head';
  }
  if (hips && neck) {
    const hipY = hips.getWorldPosition(new THREE.Vector3()).y;
    const np = neck.getWorldPosition(new THREE.Vector3());
    const hp = hips.getWorldPosition(new THREE.Vector3());
    const dx = Math.hypot(point.x - hp.x, point.z - hp.z);
    if (point.y > hipY && point.y < np.y && dx < 0.18) return 'body';
  }
  return 'other';
}

// ---------- toolbar / panels ----------
function togglePanel(panel) {
  const show = panel.hidden;
  panels.forEach((p) => (p.hidden = true));
  panel.hidden = !show;
  document.querySelectorAll('#toolbar button[data-panel]').forEach((b) => {
    b.classList.toggle('active', b.dataset.panel === panel.id && show);
  });
}
document.querySelectorAll('#toolbar button[data-panel]').forEach((b) => {
  b.addEventListener('click', () => togglePanel($(b.dataset.panel)));
});
document.querySelectorAll('.panel .close').forEach((b) => {
  b.addEventListener('click', () => togglePanel(b.closest('.panel')));
});

const fileVrm = $('file-vrm');
const fileVrma = $('file-vrma');
function pickFile(kind) {
  if (bridge && bridge.pickFile) bridge.pickFile(kind);
  else (kind === 'vrma' ? fileVrma : fileVrm).click();
}
fileVrm.addEventListener('change', () => {
  const f = fileVrm.files[0];
  if (f) openFile(URL.createObjectURL(f), f.name, 'vrm');
  fileVrm.value = '';
});
fileVrma.addEventListener('change', () => {
  const f = fileVrma.files[0];
  if (f) openFile(URL.createObjectURL(f), f.name, 'vrma');
  fileVrma.value = '';
});

$('btn-open').addEventListener('click', () => {
  const lib = $('library-panel');
  if (!lib.hidden) {
    lib.hidden = true;
    return;
  }
  showLibrary();
});
$('btn-open-empty').addEventListener('click', async () => {
  const recs = await listModels();
  if (recs.length) showLibrary();
  else pickFile('vrm');
});
$('btn-anim').addEventListener('click', () => pickFile('vrma'));
$('btn-stop-anim').addEventListener('click', stopVRMA);
$('btn-reset').addEventListener('click', resetCamera);
$('btn-view-face').addEventListener('click', () => zoomTo('face'));
$('btn-view-upper').addEventListener('click', () => zoomTo('upper'));
$('btn-view-full').addEventListener('click', resetCamera);

opts.touch = true;
$('opt-touch').addEventListener('change', (e) => (opts.touch = e.target.checked));
$('opt-talk').addEventListener('change', (e) => {
  opts.talk = e.target.checked;
  talkTarget = {};
});
$('opt-blink').addEventListener('change', (e) => (opts.blink = e.target.checked));
$('opt-lookat').addEventListener('change', (e) => {
  opts.lookAt = e.target.checked;
  if (!opts.lookAt && vrm && vrm.lookAt) vrm.lookAt.reset();
});
$('opt-aff').addEventListener('change', (e) => aff.setEnabled(e.target.checked));
$('btn-aff-reset').addEventListener('click', () => {
  if (confirm('このモデルの好感度をリセットしますか？')) aff.reset();
});
$('opt-rotate').addEventListener('change', (e) => (controls.autoRotate = e.target.checked));
$('opt-grid').addEventListener('change', (e) => (grid.visible = e.target.checked));
$('btn-bg').addEventListener('click', () => {
  bgIndex = (bgIndex + 1) % BG_COLORS.length;
  scene.background.setHex(BG_COLORS[bgIndex]);
});
$('opt-light').addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  hemi.intensity = 1.2 * v;
  dirLight.intensity = 1.8 * v;
});
$('btn-shot').addEventListener('click', () => {
  renderer.render(scene, camera);
  const dataUrl = canvas.toDataURL('image/png');
  if (bridge && bridge.saveScreenshot) {
    bridge.saveScreenshot(dataUrl.split(',')[1]);
  } else {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'vrm-screenshot.png';
    a.click();
  }
});

// Drag & drop (desktop browser convenience)
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault();
  const f = e.dataTransfer.files[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  openFile(url, f.name, /\.vrma$/i.test(f.name) ? 'vrma' : 'vrm');
});

// ---------- API for the Android side ----------
window.viewer = {
  loadVRM: (url, name) => openFile(url, name || '', 'vrm'),
  loadVRMA: (url, name) => openFile(url, name || '', 'vrma'),
  setStatus,
  // for testing
  _select: (id) => selectMotion(MOTIONS.find((m) => m.id === id)),
  _motions: MOTIONS,
  _select2: (id) => selectMotion([...MOTIONS, ...ACTION_MOTIONS].find((m) => m.id === id)),
  _tap: (part) => (reaction = { fn: REACTIONS[part], t: 0, dur: 1.4 }),
};
// Reopen the most recently used model.
let startupHandled = false;
const _openFile = openFile;
window.viewer.loadVRM = (url, name) => {
  startupHandled = true;
  return _openFile(url, name || '', 'vrm');
};
listModels().then((recs) => {
  if (!startupHandled && !vrm && recs.length) loadFromLibrary(recs[0]);
});
if (bridge && bridge.onViewerReady) bridge.onViewerReady();
