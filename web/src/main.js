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
import { STAGES, buildStage, disposeStage } from './stages.js';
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
  if (battle) updateBattle(dt);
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
// Fighters: 0 = main (left, faces +X), 1 = partner (right, faces -X).
// Distances are scaled by the models' hips height (u).
let battle = null;
const BM = BATTLE_MOTIONS;

function hipsH(i) {
  const r = i === 0 ? hipsRest : partner.hipsRest;
  return r ? r.y : 0.9;
}
const unitLen = () => (hipsH(0) + hipsH(1)) / 2;
const towards = (i) => (i === 0 ? 1 : -1);
const newFighter = (x) => ({
  x, y: 0, vy: 0, vx: 0, air: false, jump: false, airAtk: false, landUntil: 0, downUntil: 0, act: null, stunUntil: 0,
  inX: 0, inY: 0, crouch: false, blocking: false, blockShow: 0, dashUntil: 0, dashDir: 0,
  pushV: 0, combo: 0, lastHit: 0, jabAlt: false, cur: null,
});
const sScale = () => battle.u / 0.9;

// battle lines
const LINES_B = {
  start0: ['いくよ！', '負けないよ！', 'よろしくね！', '本気でいくから！'],
  start1: ['かかってきなさい！', '手加減しないからね！', '勝負だよ！', 'いつでもどうぞ！'],
  thrown: ['きゃっ！', 'わわっ！', 'うそっ！'],
  combo: ['まだまだ！', 'えいっ、えいっ！', 'それそれっ！'],
  special: ['これでもくらえ！', 'ひっさつ～！', 'いっけー！'],
  roundWin: ['よしっ！', 'まずは一本！', 'やったー！'],
  roundLose: ['うぅ…', 'いたた…', 'くやしい～！'],
  perfect: ['ノーダメージ！', 'かんぺき！'],
  close: ['あ、あぶなかった…！', 'ぎりぎりセーフ！'],
  matchWin: ['わたしの勝ち！✌', '楽しかった！また遊ぼ！', 'えへへ、強いでしょ？'],
  matchLose: ['次は負けないから！', 'もう一回！もう一回！', 'うぅ…強すぎ…'],
};
const pickL = (k) => LINES_B[k][Math.floor(Math.random() * LINES_B[k].length)];

function battleName(rec, fallback) {
  return (rec && (rec.title || rec.fileName)) || fallback;
}

function startBattle() {
  if (!partner.vrm) return setStatus('先に相方を選んでください', true);
  if (vrmaAction) stopVRMA();
  const u = unitLen();
  battle = { u, wins: [0, 0], round: 0, autoStage: false, sp: [0, 0] };
  if (currentStage === 'none') {
    const pool = STAGES.filter((st) => st.id !== 'none');
    setStage(pool[Math.floor(Math.random() * pool.length)].id, false);
    battle.autoStage = true;
  }
  duo.layout = 'face';
  vrm.scene.rotation.y = mainBaseRotY + Math.PI / 2;
  panels.forEach((p) => (p.hidden = true));
  $('battle-result').hidden = true;
  $('battle-hud').hidden = false;
  $('battle-pad').hidden = false;
  document.body.classList.add('in-battle');
  $('hp-name-0').textContent = battleName(libCache.get(currentModelId), 'あなた');
  $('hp-name-1').textContent = battleName(partner.rec, 'あいて');
  const help = $('battle-help');
  help.hidden = false;
  clearTimeout(startBattle._t);
  startBattle._t = setTimeout(() => (help.hidden = true), 7000);
  beginRound();
}

function beginRound() {
  const u = battle.u;
  battle.round++;
  battle.hp = [100, 100];
  battle.f = [newFighter(-0.65 * u), newFighter(0.65 * u)];
  battle.over = false;
  battle.frozen = true;
  battle.cpu = { next: performance.now() + 2600, guardUntil: 0, queue: [] };
  reaction = null;
  partner.reaction = null;
  placeFighters();
  frameModel();
  battle.camX = controls.target.x;
  setFighterMotion(0, BM.fight, true);
  setFighterMotion(1, BM.fight, true);
  $('battle-result').hidden = true;
  renderHUD();
  const final = battle.wins[0] === 1 && battle.wins[1] === 1;
  showBanner(final ? 'FINAL ROUND' : `ROUND ${battle.round}`);
  const myRound = battle;
  setTimeout(() => {
    if (battle !== myRound) return;
    sayB(0, pickL('start0'));
    setTimeout(() => battle === myRound && sayB(1, pickL('start1')), 500);
  }, 300);
  setTimeout(() => {
    if (battle !== myRound) return;
    battle.frozen = false;
    showBanner('FIGHT!');
  }, 1500);
}

function endBattle() {
  $('battle-hud').hidden = true;
  $('battle-pad').hidden = true;
  $('battle-result').hidden = true;
  $('battle-help').hidden = true;
  document.body.classList.remove('in-battle');
  hideBubblesB();
  if (battle && battle.autoStage) setStage('none', false);
  battle = null;
  applyDuoLayout();
  frameModel();
  selectMotion(MOTIONS[0]);
  partner.setMotion(duo.motion);
}

function placeFighters() {
  vrm.scene.position.set(battle.f[0].x, battle.f[0].y, 0);
  partner.place(battle.f[1].x, -Math.PI / 2, battle.f[1].y);
}

function setFighterMotion(i, m, restart = false) {
  const f = battle.f[i];
  if (f.cur === m && !restart) return;
  f.cur = m;
  if (i === 0) {
    if (restart) forceMotion(m);
    else selectMotion(m);
  } else partner.setMotion(m, restart);
}

function knockdown(i) {
  const f = battle.f[i];
  const now = performance.now();
  f.act = null;
  f.blocking = false;
  f.jump = false;
  f.downUntil = now + 1500;
  f.stunUntil = now + 1500;
  setFighterMotion(i, BM.down, true);
}

function launch(d, vy) {
  d.air = true;
  d.vy = vy * sScale();
  d.stunUntil = performance.now() + 60000; // until landing
}

function attack(i, kind) {
  if (!battle || battle.over || battle.frozen) return;
  const f = battle.f[i];
  const now = performance.now();
  if (f.act || f.stunUntil > now || f.air || f.downUntil > now) return;
  let move;
  let finisher = false;
  if (f.jump) {
    // one attack per jump; both hit high from above (overhead)
    if (f.airAtk || (kind !== 'punch' && kind !== 'kick')) return;
    move = kind === 'punch' ? BM.airPunch : BM.airKick;
    f.airAtk = true;
  } else if (kind === 'punch') {
    if (f.crouch) move = BM.crouchPunch;
    else if (f.inX > 0) move = BM.upper;
    else {
      move = f.jabAlt ? BM.jabL : BM.jabR;
      f.jabAlt = !f.jabAlt;
    }
  } else if (kind === 'kick') {
    if (f.crouch) move = BM.sweep;
    else if (f.combo >= 3 && now - f.lastHit < 1300) {
      move = BM.kick;
      finisher = true;
    } else move = f.inX > 0 ? BM.dashkick : BM.kick;
  } else if (kind === 'throw') {
    if (f.crouch) return;
    move = BM.throw;
  } else if (kind === 'special') {
    if (battle.sp[i] < 100 || f.crouch) return;
    battle.sp[i] = 0;
    move = BM.special;
    showBanner('必殺！');
    sayB(i, pickL('special'));
  } else return;
  f.blocking = false;
  f.dashUntil = 0;
  f.act = { move, t0: now, hitDone: false, finisher };
  setFighterMotion(i, move);
  if (finisher) comboText(i, 'FINISH!', true);
  // the CPU sometimes sees it coming and blocks (and usually guesses the right height)
  if (i === 0) {
    const g = battle.f[1];
    const d = g.x - f.x;
    if (!move.isThrow && !g.act && !g.jump && g.stunUntil < now && d < (move.range + 0.4) * battle.u && Math.random() < (kind === 'special' ? 0.45 : 0.3)) {
      battle.cpu.blockUntil = now + move.dur * 1000 + 150;
      const low = move.level === 'low';
      battle.cpu.blockLow = Math.random() < 0.75 ? low : !low;
      if (move.level === 'overhead') battle.cpu.blockLow = Math.random() < 0.25;
    }
  }
  renderHUD();
}

function dash(i, dir) {
  if (!battle || battle.over || battle.frozen) return;
  const f = battle.f[i];
  const now = performance.now();
  if (f.act || f.jump || f.air || f.stunUntil > now || f.downUntil > now) return;
  f.dashUntil = now + 200;
  f.dashDir = dir;
  const p = actorScreenPos(i === 0 ? vrm : partner.vrm, 'hips');
  if (p) floatText(p.x, p.y + 40, dir > 0 ? 'DASH' : 'BACK', 'dash');
}

// holding away from the opponent blocks: standing guard stops high/mid/overhead,
// crouching guard stops high/mid/low
function canBlock(d, move, now) {
  if (!(d.inX < 0) || d.act || d.stunUntil > now || d.air || d.jump || d.downUntil > now) return false;
  const lv = move.level || 'mid';
  return d.crouch ? lv !== 'overhead' : lv !== 'low';
}

function resolveHit(i) {
  const f = battle.f[i];
  const move = f.act.move;
  const di = 1 - i;
  const d = battle.f[di];
  const now = performance.now();
  const dist = Math.abs(d.x - f.x);
  const p = actorScreenPos(di === 0 ? vrm : partner.vrm, 'chest');
  const away = Math.sign(d.x - f.x) || towards(i);
  const s = sScale();
  if (dist > move.range * battle.u || d.downUntil > now || (move.isThrow && d.air)) {
    if (p) floatText(p.x, p.y - 20, 'MISS', 'miss');
    f.combo = 0;
    return;
  }
  let dmg = move.dmg + Math.round(Math.random() * 3);
  if (move.isThrow) {
    // throws can't be guarded
    if (i === 1) dmg = Math.round(dmg * 0.8);
    battle.hp[di] -= dmg;
    d.act = null;
    d.blocking = false;
    d.jump = false;
    launch(d, 2.4);
    d.pushV = away * 1.6 * battle.u;
    if (di === 0) reaction = { fn: REACTIONS.hit, t: 0, dur: 0.6 };
    else partner.react('hit', 0.6);
    f.combo = 1;
    f.lastHit = now;
    battle.sp[i] = Math.min(100, battle.sp[i] + move.gain);
    battle.sp[di] = Math.min(100, battle.sp[di] + 7);
    if (p) hitFx(p.x, p.y, dmg, true, '🤼');
    sayB(di, pickL('thrown'));
  } else if (canBlock(d, move, now)) {
    const chip = Math.max(1, Math.round(move.dmg * 0.15));
    d.blockShow = now + 350;
    battle.hp[di] -= chip;
    d.pushV = away * move.push * battle.u * 3;
    battle.sp[di] = Math.min(100, battle.sp[di] + 6);
    f.combo = 0;
    if (p) floatText(p.x, p.y - 20, 'GUARD', 'guard');
    if (p) hitFx(p.x, p.y, chip, false, '🛡️');
  } else {
    if (f.act.finisher) dmg = Math.round(dmg * 1.7);
    if (d.air) dmg = Math.max(1, Math.round(dmg * 0.8)); // juggle scaling
    if (i === 1) dmg = Math.max(1, Math.round(dmg * 0.8)); // CPU hits a bit softer
    battle.hp[di] -= dmg;
    // interrupt the defender
    d.act = null;
    d.blocking = false;
    d.dashUntil = 0;
    if (d.jump) {
      // knocked out of a jump: falls down
      d.jump = false;
      d.vx = 0;
      launch(d, 1.2);
    }
    const stun = move.stun + (f.act.finisher ? 0.4 : 0);
    if (d.air) {
      // juggle: pop them up again
      d.vy = Math.max(d.vy, (move.launch ? 2.6 : 1.7) * s);
      d.pushV = away * 0.25 * battle.u;
    } else if (move.launch || f.act.finisher) {
      launch(d, move === BM.special || f.act.finisher ? 3.0 : 3.4);
      d.pushV = away * (move.push + (f.act.finisher ? 0.3 : 0)) * battle.u * 4;
    } else if (move.knockdown) {
      d.pushV = away * move.push * battle.u * 6;
      knockdown(di);
    } else {
      d.stunUntil = now + stun * 1000;
      d.pushV = away * move.push * battle.u * 6;
    }
    if (di === 0) reaction = { fn: REACTIONS.hit, t: 0, dur: Math.max(0.5, stun) };
    else partner.react('hit', Math.max(0.5, stun));
    f.combo = now - f.lastHit < 1300 ? f.combo + 1 : 1;
    f.lastHit = now;
    d.combo = 0;
    if (f.combo >= 2) comboText(i, d.air && f.combo >= 3 ? `${f.combo} HITS! AIR` : `${f.combo} HITS!`, f.combo >= 4);
    if (f.combo === 4) sayB(i, pickL('combo'));
    battle.sp[i] = Math.min(100, battle.sp[i] + move.gain);
    battle.sp[di] = Math.min(100, battle.sp[di] + move.gain * 0.5);
    if (p) hitFx(p.x, p.y, dmg, move === BM.special || f.act.finisher);
  }
  renderHUD();
  if (battle.hp[di] <= 0) knockout(di);
}

function knockout(loser) {
  battle.over = true;
  battle.hp[loser] = 0;
  const winner = 1 - loser;
  battle.f[loser].act = null;
  battle.f[winner].act = null;
  battle.f[winner].inX = battle.f[winner].inY = 0;
  battle.f[loser].inX = battle.f[loser].inY = 0;
  battle.wins[winner]++;
  const matchOver = battle.wins[winner] >= 2;
  setFighterMotion(loser, BM.ko, true);
  showBanner('K.O.!');
  renderHUD();
  const my = battle;
  setTimeout(() => {
    if (battle !== my) return;
    setFighterMotion(winner, MOTIONS.find((m) => m.id === 'banzai'));
    const hpW = battle.hp[winner];
    sayB(winner, pickL(matchOver ? 'matchWin' : hpW >= 100 ? 'perfect' : hpW < 20 ? 'close' : 'roundWin'));
  }, 700);
  setTimeout(() => battle === my && sayB(loser, pickL(matchOver ? 'matchLose' : 'roundLose')), 1500);
  if (matchOver) {
    setTimeout(() => {
      if (battle !== my) return;
      $('battle-result-text').innerHTML = `${winner === 0 ? '🏆 WIN!' : '💫 LOSE…'}<small>${battle.wins[0]} - ${battle.wins[1]}</small>`;
      $('battle-result').hidden = false;
    }, 2600);
  } else {
    setTimeout(() => battle === my && beginRound(), 3200);
  }
}

function updateBattle(dt) {
  if (!battle) return;
  const now = performance.now();
  const u = battle.u;
  const sc = sScale();
  battle.f[0].inX = dp.x; // main faces +X, so right = forward
  battle.f[0].inY = dp.y;
  if (!battle.over && !battle.frozen) cpuThink(now);
  for (const i of [0, 1]) {
    const f = battle.f[i];
    const o = battle.f[1 - i];
    // airborne: juggled / thrown (lands into a knockdown) or a normal jump
    if (f.air || f.jump) {
      f.vy -= 8.0 * sc * dt;
      f.y += f.vy * dt;
      if (f.jump) f.x += f.vx * dt;
      if (f.y <= 0 && f.vy < 0) {
        f.y = 0;
        if (f.air) {
          f.air = false;
          if (!battle.over) knockdown(i);
        } else {
          f.jump = false;
          f.vx = 0;
          f.airAtk = false;
          if (f.act && f.act.move.level === 'overhead') f.act = null;
          f.landUntil = now + 120;
        }
      }
    }
    f.blocking = false;
    if (battle.over || battle.frozen) {
      if (i === 1) f.inX = f.inY = 0;
    } else if (f.air || f.downUntil > now) {
      // no control
    } else if (f.act) {
      const t = (now - f.act.t0) / 1000;
      const mv = f.act.move;
      if (mv.advance && t < mv.dur * 0.7) f.x += towards(i) * ((mv.advance * u) / (mv.dur * 0.7)) * dt;
      if (!f.act.hitDone && t >= mv.impact) {
        f.act.hitDone = true;
        resolveHit(i);
        if (!battle) return;
      }
      if (f.act && t >= mv.dur) f.act = null;
    } else if (f.jump) {
      // drifting through the air
    } else if (f.stunUntil < now) {
      f.crouch = f.inY < 0;
      const threat = o.act && !o.act.hitDone && Math.abs(o.x - f.x) < (o.act.move.range + 0.5) * u;
      if (f.inY > 0 && f.landUntil < now) {
        f.jump = true;
        f.crouch = false;
        f.airAtk = false;
        f.vy = 3.3 * sc;
        f.vx = f.inX * 1.3 * u * towards(i);
        if (i === 1) f.inY = 0;
      } else if (f.dashUntil > now) {
        f.x += towards(i) * f.dashDir * 3.0 * u * dt;
      } else if (f.inX < 0 && threat) {
        f.blocking = true; // hold back while being attacked = guard
      } else if (!f.crouch && f.inX) {
        f.x += towards(i) * f.inX * (f.inX > 0 ? 1.1 : 0.8) * u * dt;
      }
    }
    if (battle.frozen) f.inX = f.inY = 0;
    f.x += f.pushV * dt;
    f.pushV *= Math.exp(-dt * 9);
    if (!battle.over && f.downUntil <= now) {
      const guarding = f.blocking || f.blockShow > now;
      const m = f.air
        ? BM.air
        : f.act
          ? f.act.move
          : f.jump
            ? BM.jump
            : f.stunUntil > now
              ? f.crouch ? BM.crouch : BM.fight
              : f.dashUntil > now
                ? BM.step
                : f.crouch
                  ? guarding ? BM.crouchGuard : BM.crouch
                  : guarding
                    ? BM.guard
                    : f.inX
                      ? BM.step
                      : BM.fight;
      setFighterMotion(i, m);
    }
  }
  // keep apart and on stage
  const minD = 0.55 * u;
  const lim = 2.4 * u;
  const [a, b] = battle.f;
  if (b.x - a.x < minD) {
    const c = (a.x + b.x) / 2;
    a.x = c - minD / 2;
    b.x = c + minD / 2;
  }
  a.x = Math.max(-lim, Math.min(lim - minD, a.x));
  b.x = Math.max(-lim + minD, Math.min(lim, b.x));
  placeFighters();
  // camera follows the middle of the two
  const cx = (a.x + b.x) / 2;
  const dx = (cx - battle.camX) * Math.min(1, dt * 5);
  battle.camX += dx;
  camera.position.x += dx;
  controls.target.x += dx;
  updateBubblesB();
  renderHUD();
}

function cpuThink(now) {
  const c = battle.cpu;
  const f = battle.f[1];
  const p0 = battle.f[0];
  const u = battle.u;
  const dist = f.x - p0.x;
  if ((c.blockUntil || 0) > now) {
    f.inX = -1;
    f.inY = c.blockLow ? -1 : 0;
    f.crouch = c.blockLow;
    return;
  }
  if (f.act || f.stunUntil > now || f.air || f.downUntil > now) return;
  if (f.jump) {
    // attack on the way down when close
    if (!f.airAtk && f.vy < 0.6 && dist < 1.4 * u) attack(1, Math.random() < 0.6 ? 'kick' : 'punch');
    return;
  }
  // follow up on a juggled player
  if (p0.air && dist < 1.0 * u) {
    f.inX = f.inY = 0;
    f.crouch = false;
    attack(1, 'punch');
    return;
  }
  if (c.queue.length && now > c.next - 300) {
    attack(1, c.queue.shift());
    c.next = now + 350;
    return;
  }
  if (now < c.next) return;
  f.inX = 0;
  f.inY = 0;
  f.crouch = false;
  const r = Math.random();
  if (p0.downUntil > now) {
    f.inX = dist > 0.9 * u ? 1 : 0;
    c.next = now + 300;
    return;
  }
  const playerBlocking = p0.inX < 0;
  if (dist < 0.75 * u && (playerBlocking ? r < 0.5 : r < 0.12)) {
    attack(1, 'throw');
  } else if (battle.sp[1] >= 100 && dist < 1.35 * u && r < 0.5) {
    attack(1, 'special');
  } else if (dist > 1.3 * u) {
    if (r < 0.15) {
      f.inX = 1;
      f.inY = 1; // jump in
    } else if (r < 0.35) dash(1, 1);
    else f.inX = 1;
    c.next = now + 300 + Math.random() * 400;
    return;
  } else if (r < 0.25) {
    c.queue = Math.random() < 0.5 ? ['punch', 'punch'] : ['punch', 'punch', 'kick'];
    attack(1, c.queue.shift());
  } else if (r < 0.37) attack(1, 'kick');
  else if (r < 0.47) {
    f.inY = -1;
    f.crouch = true;
    attack(1, Math.random() < 0.6 ? 'kick' : 'punch'); // sweep / low punch
  } else if (r < 0.55) {
    f.inX = 1;
    attack(1, 'punch'); // uppercut
  } else if (r < 0.63) dash(1, -1);
  else if (r < 0.7) {
    f.inX = 0;
    f.inY = 1; // neutral jump
  } else if (r < 0.85) {
    c.blockUntil = now + 600 + Math.random() * 500;
    c.blockLow = Math.random() < 0.4;
  }
  c.next = now + 900 + Math.random() * 900;
}

function renderHUD() {
  if (!battle || !battle.hp) return;
  for (const i of [0, 1]) {
    $(`hp-${i}`).style.width = `${Math.max(0, battle.hp[i])}%`;
    const sp = $(`sp-${i}`);
    sp.style.width = `${battle.sp[i]}%`;
    sp.parentElement.classList.toggle('full', battle.sp[i] >= 100);
  }
  for (const i of [0, 1]) {
    $(`wins-${i}`).textContent = '●'.repeat(battle.wins[i]) + '○'.repeat(Math.max(0, 2 - battle.wins[i]));
  }
  const now = performance.now();
  const f = battle.f[0];
  if (!f) return;
  const busy = battle.over || battle.frozen || !!f.act || f.stunUntil > now || f.air || f.downUntil > now || (f.jump && f.airAtk);
  document.querySelectorAll('#battle-pad [data-atk]').forEach((b) => {
    b.disabled = busy || (b.dataset.atk === 'special' && battle.sp[0] < 100);
  });
  $('btn-sp').classList.toggle('ready', battle.sp[0] >= 100);
}

// speech bubbles above each fighter
const bubbleUntilB = [0, 0];
function sayB(i, text, sec = 2.2) {
  const el = $(`bb-${i}`);
  el.textContent = text;
  el.hidden = false;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  bubbleUntilB[i] = performance.now() + sec * 1000;
  if (i === 0) talkUntil = performance.now() + Math.min(sec, 0.3 + text.length * 0.09) * 1000;
  updateBubblesB();
}
function updateBubblesB() {
  const now = performance.now();
  for (const i of [0, 1]) {
    const el = $(`bb-${i}`);
    if (el.hidden) continue;
    if (now > bubbleUntilB[i]) {
      el.hidden = true;
      continue;
    }
    const p = actorScreenPos(i === 0 ? vrm : partner.vrm, 'head');
    if (p) {
      el.style.left = `${p.x}px`;
      el.style.top = `${p.y - 40}px`;
    }
  }
}
function hideBubblesB() {
  $('bb-0').hidden = true;
  $('bb-1').hidden = true;
}

function actorScreenPos(v, bone) {
  if (!v) return null;
  const n = v.humanoid.getNormalizedBoneNode(bone) || v.humanoid.getNormalizedBoneNode('spine');
  if (!n) return null;
  const p = n.getWorldPosition(new THREE.Vector3()).project(camera);
  return { x: ((p.x + 1) / 2) * window.innerWidth, y: ((1 - p.y) / 2) * window.innerHeight };
}

function hitFx(x, y, dmg, big, icon = '💥') {
  const layer = $('fx-layer');
  const boom = document.createElement('span');
  boom.className = 'boom' + (big ? ' big' : '');
  boom.textContent = icon;
  boom.style.left = `${x}px`;
  boom.style.top = `${y}px`;
  layer.append(boom);
  setTimeout(() => boom.remove(), 900);
  floatText(x, y - 30, `-${dmg}`, 'dmg');
}

function floatText(x, y, text, cls) {
  const el = document.createElement('span');
  el.className = cls;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('fx-layer').append(el);
  setTimeout(() => el.remove(), 900);
}

function comboText(i, text, big) {
  const el = $(`combo-${i}`);
  el.textContent = text;
  el.classList.remove('show', 'big');
  void el.offsetWidth;
  el.classList.add('show');
  if (big) el.classList.add('big');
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

// ---------- stages ----------
let currentStage = 'none';
let stageObj = null;
const baseLook = { hemiColor: hemi.color.clone(), hemiGround: hemi.groundColor.clone() };
function setStage(id, remember = true) {
  if (stageObj) {
    scene.remove(stageObj.group);
    disposeStage(stageObj.group);
    stageObj = null;
  }
  currentStage = id;
  const st = buildStage(id);
  if (st) {
    stageObj = st;
    scene.add(st.group);
    scene.background = new THREE.Color(st.bg);
    scene.fog = new THREE.Fog(st.fog[0], st.fog[1], st.fog[2]);
    hemi.color.set(st.hemi[0]);
    hemi.groundColor.set(st.hemi[1]);
    grid.visible = false;
  } else {
    scene.background = new THREE.Color(BG_COLORS[bgIndex]);
    scene.fog = null;
    hemi.color.copy(baseLook.hemiColor);
    hemi.groundColor.copy(baseLook.hemiGround);
    grid.visible = $('opt-grid').checked;
  }
  if (remember) {
    try {
      localStorage.setItem('vrmviewer.stage', id);
    } catch {
      /* ignore */
    }
  }
  renderStageChips();
}
function renderStageChips() {
  for (const boxId of ['stage-list', 'duo-stage']) {
    const box = $(boxId);
    if (!box) continue;
    box.innerHTML = '';
    for (const st of STAGES) {
      const b = chip(`<span class="ic">${st.icon}</span>${st.label}`, () => setStage(st.id));
      if (st.id === currentStage) b.classList.add('active');
      box.append(b);
    }
  }
}
try {
  const saved = localStorage.getItem('vrmviewer.stage');
  if (saved && STAGES.some((st) => st.id === saved)) setStage(saved, false);
  else renderStageChips();
} catch {
  renderStageChips();
}

// d-pad: drag your thumb; 8 directions. Double-tap ◀/▶ to dash.
const dp = { x: 0, y: 0 };
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
let dpTap = { dir: 0, t: 0 };
function setDpad(x, y) {
  if (x === dp.x && y === dp.y) return;
  const wasX = dp.x;
  const wasY = dp.y;
  dp.x = x;
  dp.y = y;
  if (x !== 0 && y === 0 && (wasX !== x || wasY !== 0)) {
    const now = performance.now();
    if (dpTap.dir === x && now - dpTap.t < 300) {
      dash(0, x);
      dpTap.t = 0;
    } else dpTap = { dir: x, t: now };
  }
  document.querySelectorAll('#dpad .dp').forEach((el) => {
    const [ax, ay] = el.dataset.d.split(',').map(Number);
    el.classList.toggle('on', (ax !== 0 && ax === x) || (ay !== 0 && ay === y));
  });
}
{
  const pad = $('dpad');
  const knob = $('dpad-knob');
  let pid = null;
  const update = (e) => {
    const r = pad.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    const max = r.width * 0.32;
    const k = len > max ? max / len : 1;
    knob.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
    if (len < r.width * 0.14) return setDpad(0, 0);
    const sector = (Math.round(Math.atan2(-dy, dx) / (Math.PI / 4)) + 8) % 8;
    setDpad(DIRS[sector][0], DIRS[sector][1]);
  };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    pid = e.pointerId;
    pad.setPointerCapture && pad.setPointerCapture(pid);
    update(e);
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId === pid) update(e);
  });
  const end = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    knob.style.transform = 'translate(-50%, -50%)';
    setDpad(0, 0);
  };
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
}

document.querySelectorAll('#battle-pad [data-atk]').forEach((b) =>
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    attack(0, b.dataset.atk);
  })
);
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
  _battle: () => battle,
  _cpuAttack: (k) => attack(1, k),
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
