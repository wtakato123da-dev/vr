import { BOOST, setBoost, bdmg } from './boost.js';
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
  JANKEN_MOTIONS,
} from './motions.js';
import { readModelEntries, buildModelZip } from './archive.js';
import { LICENSE_LABEL, licenseFromMeta } from './license.js';
import { ACTION_MOTIONS, BATTLE_MOTIONS, FG } from './actions.js';
import { BattleFX } from './battlefx.js';
import { sfx, isMuted, setMuted, unlockAudio } from './sfx.js';
import { Partner } from './partner.js';
import { STAGES, buildStage, disposeStage, makeSeat } from './stages.js';
import { Affection } from './affection.js';
import { Shooter } from './shooter.js';
import { Stroll } from './stroll.js';
import { Stealth } from './stealth.js';
import { Brawler, BRAWL_STAGES } from './brawler.js';
import { BRAWL_STORY } from './brawlStory.js';
import { STEALTH_CHAPTERS } from './stealthStory.js';
import { MAPS } from './stealth.js';
import { CHAPTERS } from './story.js';
import { music, SONGS } from './music.js';
import { SfxBank } from './sfxbank.js';
import { MIX_PARTS, MIX_DEFAULT, makeMixMotion } from './motionMix.js';
import { makeProp } from './props.js';
import { limitEyeClosing, applyFaceAdjust } from './eyes.js';
import { listModels, saveModel, getModelData, updateModel, deleteModel, extractVrmInfo } from './library.js';

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const statusEl = $('status');
const emptyEl = $('empty');
const infoEl = $('model-info');
const panels = ['library', 'expr', 'motion', 'pose', 'settings', 'choose', 'studio', 'duo', 'game', 'export', 'license'].map((k) => $(`${k}-panel`));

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
    if (r.meta && recs.length === 1) {
      // restore キャラ情報 / 表情の調整 exported by this app
      const rec = recs[0];
      if (r.meta.profile) {
        rec.profile = r.meta.profile;
        await updateModel(rec.id, { profile: r.meta.profile });
      }
      if (r.meta.faceAdj) {
        faceAdj[rec.id] = r.meta.faceAdj;
        try {
          localStorage.setItem(FACE_ADJ_KEY, JSON.stringify(faceAdj));
        } catch {
          /* ignore */
        }
      }
      libCache.set(rec.id, { ...(libCache.get(rec.id) || {}), ...rec });
    }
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
  if (rec && rec.id && !rec.unsaved) libCache.set(rec.id, { ...(libCache.get(rec.id) || {}), ...rec });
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
    renderFaceAdj();
    renderProfile();
    autoStroll();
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
  renderLicenseList($('settings-license'), licenseFromMeta(meta));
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
let libShare = false;
let libFilter = 'all';
try {
  libFilter = localStorage.getItem('vrmviewer.libFilter') || 'all';
} catch {
  /* ignore */
}
let libSort = 'recent';
try {
  libSort = localStorage.getItem('vrmviewer.libSort') || 'recent';
} catch {
  /* ignore */
}
let licBackfill = false;

// Higher = better terms: 完全に使用可 first, then more ✅ and fewer ❌.
function licScore(rec) {
  const lic = rec.license;
  if (!lic || !lic.items.length) return -1000;
  let s = { free: 1000, limited: 0, unknown: -500 }[lic.level] || 0;
  for (const it of lic.items) if (!it.info) s += it.ok === true ? 10 : it.ok === false ? -10 : 0;
  return s;
}
document.querySelectorAll('#lib-sort .chip').forEach((c) =>
  c.addEventListener('click', () => {
    libSort = c.dataset.s;
    try {
      localStorage.setItem('vrmviewer.libSort', libSort);
    } catch {
      /* ignore */
    }
    renderLibrary();
  })
);

// Older library entries were saved before license info was kept: read it once from the stored file.
async function backfillLicenses(recs) {
  if (licBackfill) return;
  const todo = recs.filter((r) => r.license === undefined);
  if (!todo.length) return;
  licBackfill = true;
  try {
    for (const r of todo) {
      const data = await getModelData(r.id);
      const lic = data ? extractVrmInfo(data).license : null;
      r.license = lic;
      await updateModel(r.id, { license: lic });
      libCache.set(r.id, r);
    }
  } finally {
    licBackfill = false;
  }
  if (!$('library-panel').hidden) renderLibrary();
}

const licLevel = (rec) => (rec.license && rec.license.level) || 'unknown';

function renderLibFilter(recs) {
  const box = $('lib-filter');
  const count = { all: recs.length, free: 0, limited: 0, unknown: 0 };
  for (const r of recs) count[licLevel(r)]++;
  box.querySelectorAll('.chip').forEach((c) => {
    const k = c.dataset.f;
    c.classList.toggle('active', k === libFilter);
    c.textContent = `${k === 'all' ? 'すべて' : LICENSE_LABEL[k]} ${count[k]}`;
  });
  $('lib-filter-hint').hidden = libFilter !== 'free';
}
document.querySelectorAll('#lib-filter .chip').forEach((c) =>
  c.addEventListener('click', () => {
    libFilter = c.dataset.f;
    try {
      localStorage.setItem('vrmviewer.libFilter', libFilter);
    } catch {
      /* ignore */
    }
    renderLibrary();
  })
);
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
  if (libSort === 'license') recs.sort((a, b) => licScore(b) - licScore(a));
  document.querySelectorAll('#lib-sort .chip').forEach((c) => c.classList.toggle('active', c.dataset.s === libSort));
  if (highlight.length) {
    // newly added (e.g. from a ZIP) first
    recs.sort((a, b) => highlight.includes(b.id) - highlight.includes(a.id));
  }
  renderLibFilter(recs);
  backfillLicenses(recs);
  libGrid.innerHTML = '';
  const add = document.createElement('button');
  add.className = 'lib-card lib-add';
  add.innerHTML = '<div class="lib-thumb">＋</div><div class="lib-name">ファイルから追加<br><small>.vrm / .zip</small></div>';
  add.addEventListener('click', () => pickFile('vrm'));
  libGrid.append(add);
  for (const rec of recs) {
    if (libFilter !== 'all' && licLevel(rec) !== libFilter) continue;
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
    if (rec.license !== undefined) {
      const lv = licLevel(rec);
      const lb = document.createElement('div');
      lb.className = `lib-lic ${lv}`;
      lb.textContent = { free: '✅', limited: '⚠', unknown: '❓' }[lv];
      lb.title = '利用条件を見る';
      lb.addEventListener('click', (e) => {
        if (libEdit || libPickPartner) return;
        e.stopPropagation();
        openLicense(rec);
      });
      th.append(lb);
    }
    const badge = profileBadge(rec.profile);
    if (badge) {
      const bd = document.createElement('div');
      bd.className = 'lib-badge';
      bd.textContent = badge;
      card.append(bd);
    }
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
      if (libShare) {
        openExport(rec);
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
  libShare = false;
  $('btn-lib-share').classList.remove('accent');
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

$('btn-lib-share').addEventListener('click', () => {
  libShare = !libShare;
  libEdit = false;
  $('btn-lib-share').classList.toggle('accent', libShare);
  const note = $('lib-note');
  note.textContent = libShare ? '📤 書き出すモデルをタップしてください' : '';
  note.hidden = !libShare;
});

// ---------- export (share / save a model) ----------
let exportRec = null;
let exportFmt = 'vrm';
function openExport(rec) {
  exportRec = rec;
  $('export-name').textContent = rec.title || rec.fileName || '(無題)';
  $('export-badge').textContent = profileBadge(rec.profile) || 'キャラ情報：未設定';
  renderLicenseList($('export-license'), rec.license);
  panels.forEach((p) => (p.hidden = true));
  $('export-panel').hidden = false;
}
function renderLicenseList(el, lic) {
  el.innerHTML = '';
  const head = document.createElement('div');
  head.className = `lic-head ${(lic && lic.level) || 'unknown'}`;
  head.textContent = LICENSE_LABEL[(lic && lic.level) || 'unknown'];
  el.append(head);
  if (!lic || !lic.items.length) {
    const d = document.createElement('div');
    d.className = 'muted';
    d.textContent = 'このファイルには利用条件が書かれていません。配布元のページで確認してください。';
    el.append(d);
    return;
  }
  for (const it of lic.items) {
    const row = document.createElement('div');
    row.className = 'lic-row';
    const mark = it.info ? '・' : it.ok === true ? '✅' : it.ok === false ? '❌' : '❓';
    row.textContent = `${mark} ${it.label}：${it.text}`;
    el.append(row);
  }
  if (lic.url) {
    const a = document.createElement('a');
    a.href = lic.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = '📜 規約のページを開く';
    a.className = 'lic-link';
    el.append(a);
  }
  const redist = lic.items.find((i) => i.label === '再配布');
  if (redist && redist.ok !== true) {
    const w = document.createElement('div');
    w.className = 'lic-warn';
    w.textContent = '⚠ 再配布が認められていない（または不明な）モデルです。他の人に渡す前に規約を確認してください。';
    el.append(w);
  }
}
let licenseRec = null;
function openLicense(rec) {
  licenseRec = rec;
  $('license-name').textContent = rec.title || rec.fileName || '(無題)';
  $('license-author').textContent = rec.author ? `作者：${rec.author}` : '';
  renderLicenseList($('license-detail'), rec.license);
  panels.forEach((p) => (p.hidden = true));
  $('license-panel').hidden = false;
}
$('btn-license-open').addEventListener('click', () => licenseRec && loadFromLibrary(licenseRec));
$('btn-license-share').addEventListener('click', () => licenseRec && openExport(licenseRec));
$('btn-license-back').addEventListener('click', () => showLibrary());

function baseFileName(rec) {
  const n = (rec.fileName || rec.title || 'model').replace(/\.(vrm|zip)$/i, '');
  return n.replace(/[\\/:*?"<>|]/g, '_') || 'model';
}
function bytesToBase64(u8) {
  let bin = '';
  const step = 0x8000;
  for (let i = 0; i < u8.length; i += step) bin += String.fromCharCode.apply(null, u8.subarray(i, i + step));
  return btoa(bin);
}
async function doExport(action) {
  if (!exportRec) return;
  try {
    setStatus('書き出し中…');
    const data = await getModelData(exportRec.id);
    if (!data) throw new Error('保存データが見つかりません');
    const base = baseFileName(exportRec);
    let bytes;
    let name;
    let mime;
    if (exportFmt === 'zip') {
      const meta = { title: exportRec.title || '', profile: exportRec.profile || null, faceAdj: faceAdj[exportRec.id] || null };
      bytes = buildModelZip(`${base}.vrm`, data, meta);
      name = `${base}.zip`;
      mime = 'application/zip';
    } else {
      bytes = new Uint8Array(data);
      name = `${base}.vrm`;
      mime = 'application/octet-stream';
    }
    if (bridge && bridge.exportBegin) {
      bridge.exportBegin(name);
      const CH = 512 * 1024;
      for (let i = 0; i < bytes.length; i += CH) {
        bridge.exportChunk(bytesToBase64(bytes.subarray(i, i + CH)));
        if ((i / CH) % 8 === 7) {
          setStatus(`書き出し中… ${Math.round((i / bytes.length) * 100)}%`);
          await new Promise((r) => setTimeout(r, 0));
        }
      }
      bridge.exportEnd(action, mime);
    } else {
      // plain browser: download it
      const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    setStatus(`「${name}」を書き出しました`);
  } catch (err) {
    console.error(err);
    setStatus('書き出し失敗: ' + (err && err.message ? err.message : err), true);
  }
}
document.querySelectorAll('#export-fmt .chip').forEach((c) =>
  c.addEventListener('click', () => {
    exportFmt = c.dataset.fmt;
    document.querySelectorAll('#export-fmt .chip').forEach((x) => x.classList.toggle('active', x === c));
  })
);
$('btn-export-share').addEventListener('click', () => doExport('share'));
$('btn-export-save').addEventListener('click', () => doExport('save'));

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
  P.tickle = tickleLevel;
  P.tk = tkPose;
  P.tkr = tkrPose;
  P.jkHand = jkHandShape;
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
  if (!vrm || vrmaAction || shooter.active || stealth.active || brawler.active || stroll.active || jk || battle) return;
  // 待機中だけ。ほかのモーションやポーズの途中に、急に立ち姿をはさまない
  if (!motion || !['idle', 'armsup'].includes(motion.id) || Object.keys(poseOffsets).length) return;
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

// ---------- 🕶️ bullet time: slow bullets with ripple trails flying past, the camera circling ----------
let bt = null;
const btBulletGeo = new THREE.CylinderGeometry(0.012, 0.018, 0.07, 8);
const btBulletMat = new THREE.MeshStandardMaterial({ color: 0xd8a640, metalness: 0.9, roughness: 0.25, emissive: 0x402a00 });
const btRingGeo = new THREE.TorusGeometry(0.05, 0.006, 6, 24);
function updateBulletTime(dt) {
  const on = !!(vrm && !vrmaAction && motion && motion.bulletTime && !jk && !battle && !shooter.active && !stealth.active && !brawler.active && !stroll.active);
  if (on && !bt) {
    bt = { bullets: [], rings: [], next: 0, auto: controls.autoRotate, speed: controls.autoRotateSpeed };
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;
    document.body.classList.add('bullet-time');
  }
  if (!bt) return;
  if (!on) {
    for (const b of bt.bullets) scene.remove(b.mesh);
    for (const r of bt.rings) {
      scene.remove(r);
      r.material.dispose();
    }
    controls.autoRotate = bt.auto;
    controls.autoRotateSpeed = bt.speed;
    document.body.classList.remove('bullet-time');
    bt = null;
    return;
  }
  const h = hipsRest ? hipsRest.y : 0.9;
  const base = vrm.scene.position;
  bt.next -= dt;
  if (bt.next <= 0 && bt.bullets.length < 10) {
    bt.next = 0.3 + Math.random() * 0.35;
    // aim at a point just beside her body, from a random direction
    const ang = Math.random() * Math.PI * 2;
    const side = new THREE.Vector3(-Math.sin(ang), 0, Math.cos(ang)).multiplyScalar((Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.3) * (h / 0.9));
    const target = new THREE.Vector3(base.x, base.y + h * (0.5 + Math.random() * 1.1), base.z).add(side);
    const from = target.clone().add(new THREE.Vector3(Math.cos(ang) * 5, (Math.random() - 0.5) * 0.6, Math.sin(ang) * 5));
    const dir = target.clone().sub(from).normalize();
    const mesh = new THREE.Mesh(btBulletGeo, btBulletMat);
    mesh.position.copy(from);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    scene.add(mesh);
    bt.bullets.push({ mesh, dir, life: 0, trail: 0 });
  }
  for (const b of bt.bullets) {
    b.life += dt;
    b.mesh.position.addScaledVector(b.dir, dt * 1.8);
    b.trail -= dt;
    if (b.trail <= 0) {
      // a ripple in the air behind the bullet
      b.trail = 0.07;
      const r = new THREE.Mesh(btRingGeo, new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.55, depthWrite: false }));
      r.position.copy(b.mesh.position);
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.dir);
      r.userData.age = 0;
      scene.add(r);
      bt.rings.push(r);
    }
  }
  bt.bullets = bt.bullets.filter((b) => {
    if (b.life < 5.6) return true;
    scene.remove(b.mesh);
    return false;
  });
  bt.rings = bt.rings.filter((r) => {
    r.userData.age += dt;
    const a = r.userData.age;
    r.scale.setScalar(1 + a * 2.2);
    r.material.opacity = Math.max(0, 0.55 * (1 - a / 0.9));
    if (a < 0.9) return true;
    scene.remove(r);
    r.material.dispose();
    return false;
  });
}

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

// ---------- キャラ情報 (kind / gender / apparent age), saved with the model ----------
const PROFILE_OPTS = {
  kind: [['human', '🧑人間'], ['robot', '🤖ロボット'], ['other', '✨その他']],
  gender: [['female', '♀女性'], ['male', '♂男性'], ['other', 'その他']],
  age: [['adult', '大人'], ['young', '幼い']],
};
function currentProfile() {
  const r = libCache.get(currentModelId);
  return (r && r.profile) || {};
}
function profileBadge(p) {
  if (!p) return '';
  const pick = (k) => {
    const o = PROFILE_OPTS[k].find(([v]) => v === p[k]);
    return o ? o[1] : '';
  };
  return [pick('kind'), pick('gender'), pick('age')].filter(Boolean).join(' ');
}
function setProfile(key, val) {
  if (!currentModelId) return setStatus('先にモデルを開いてください', true);
  const r = libCache.get(currentModelId) || { id: currentModelId };
  r.profile = { ...(r.profile || {}), [key]: val };
  libCache.set(currentModelId, r);
  updateModel(currentModelId, { profile: r.profile });
  renderProfile();
}
function renderProfile() {
  const p = currentProfile();
  for (const key of Object.keys(PROFILE_OPTS)) {
    const box = $(`prof-${key}`);
    box.innerHTML = '';
    for (const [val, label] of PROFILE_OPTS[key]) {
      const b = chip(label, () => setProfile(key, val), 'round');
      if (p[key] === val) b.classList.add('active');
      box.append(b);
    }
  }
  $('prof-note').textContent = !p.age
    ? '見た目の年齢が未設定です（くすぐりゲームを遊ぶには設定が必要です）'
    : p.age === 'young'
      ? '幼い見た目のキャラでは、くすぐり系のゲームは遊べません'
      : '';
  // game panel availability
  const young = p.age === 'young';
  for (const id of ['btn-play-janken', 'btn-play-endless', 'btn-play-endure-endless']) $(id).classList.toggle('locked', young);
}
// tickle games need the apparent age set, and are not available for young-looking characters
function canTickleGame() {
  const p = currentProfile();
  if (!vrm) {
    setStatus('先にモデルを開いてください', true);
    return false;
  }
  if (p.age === 'young') {
    setStatus('幼い見た目のキャラでは、くすぐり系のゲームは遊べません', true);
    return false;
  }
  if (!p.age) {
    panels.forEach((x) => (x.hidden = true));
    $('settings-panel').hidden = false;
    $('prof-section').scrollIntoView({ block: 'start' });
    setStatus('遊ぶ前に「キャラ情報」で見た目の年齢などを設定してください', true);
    return false;
  }
  return true;
}

// ---------- per-model face adjustments ----------
const FACE_ADJ_KEY = 'vrmviewer.faceAdj';
let faceAdj = {};
try {
  faceAdj = JSON.parse(localStorage.getItem(FACE_ADJ_KEY) || '{}');
} catch {
  faceAdj = {};
}
function faceAdjFor(id) {
  return faceAdj[id || 'unsaved'] || null;
}
function setFaceAdj(patch) {
  const id = currentModelId || 'unsaved';
  faceAdj[id] = { mouthMax: 1, eyeMode: 'auto', ...(faceAdj[id] || {}), ...patch };
  try {
    localStorage.setItem(FACE_ADJ_KEY, JSON.stringify(faceAdj));
  } catch {
    /* ignore */
  }
  renderFaceAdj();
}
function renderFaceAdj() {
  const a = faceAdjFor(currentModelId) || { mouthMax: 1, eyeMode: 'auto' };
  $('opt-mouth-max').value = String(Math.round(a.mouthMax * 100));
  $('mouth-max-val').textContent = `${Math.round(a.mouthMax * 100)}%`;
  document.querySelectorAll('#eye-mode .chip').forEach((c) => c.classList.toggle('active', c.dataset.eye === a.eyeMode));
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

  const out = {};
  for (const n of names) {
    let v = exprCurrent[n] || 0;
    if (n === 'blink') v = Math.max(v, blinkW);
    out[n] = Math.min(1, v);
  }
  applyFaceAdjust(out, faceAdjFor(currentModelId));
  for (const n of names) em.setValue(n, out[n]);
}

// ---------- loop ----------
function animate() {
  requestAnimationFrame(animate);
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.1);
  elapsed += dt;
  controls.update();
  if (stageObj && stageObj.update) stageObj.update(dt, elapsed);

  if (vrm) {
    const gdt = dt * gameScale(dt); // hit-stop / slow motion in battles
    motionTime += gdt * speed;
    prevMotionTime += gdt * speed;
    if (blend < 1) blend = Math.min(1, blend + gdt / (motion.blendIn || 0.35));
    const facing = partner.vrm && duo.layout === 'face';
    if (vrm.lookAt) vrm.lookAt.target = shooter.active || stealth.active || brawler.active || stroll.active ? null : facing ? partner.headNode() : opts.lookAt ? camera : null;
    updateSeat();
    shooter.update(dt);
    stealth.update(dt);
    brawler.update(dt);
    stroll.update(dt);
    if (mixer && vrmaAction) {
      vrmaAction.timeScale = speed;
      mixer.update(dt);
    }
    const motionExpr = applyBody(gdt);
    updateProps();
    updateBulletTime(dt);
    aff.update(dt);
    updateJanken(dt);
    updateDuo(gdt, dt);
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
// 🧩 combined motion: head / arms / legs / posture chosen separately
const mixSel = { ...MIX_DEFAULT };
try {
  Object.assign(mixSel, JSON.parse(localStorage.getItem('vrmviewer.mix') || '{}'));
} catch {
  /* ignore */
}
var mixRows = {}; // var: updateMotionButtons may run before this line
function refreshMix() {
  const on = !!motion.mix && !vrmaAction;
  for (const p of MIX_PARTS) {
    mixRows[p.key].querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', on && c.dataset.v === mixSel[p.key]));
  }
  mixRows.legs.classList.toggle('dim', mixSel.posture !== 'stand');
  $('mix-name').textContent = on ? `▶ ${motion.label}` : '';
  $('mix-delete').hidden = !(on && motion.mixSaved);
}
function saveMixSel() {
  try {
    localStorage.setItem('vrmviewer.mix', JSON.stringify(mixSel));
  } catch {
    /* ignore */
  }
}
// a saved combination → motion (keeps the ⭐ chip highlighted while it plays)
function makeSavedMix(d) {
  const m = makeMixMotion(d.mix);
  m.id = 'my:' + d.id;
  m.label = d.name;
  m.mixSaved = d;
  return m;
}
for (const p of MIX_PARTS) {
  const lab = document.createElement('div');
  lab.className = 'mix-label';
  lab.textContent = p.label;
  const row = document.createElement('div');
  row.className = 'chip-grid mix-row';
  for (const [v, label] of p.options) {
    const b = chip(label, () => {
      mixSel[p.key] = v;
      saveMixSel();
      selectMotion(makeMixMotion(mixSel));
    });
    b.dataset.v = v;
    row.append(b);
  }
  mixRows[p.key] = row;
  $('mix-box').append(lab, row);
}
$('mix-save').addEventListener('click', () => {
  const cur = makeMixMotion(mixSel);
  const name = $('mix-save-name').value.trim() || cur.label;
  const d = { id: Date.now().toString(36), name, mix: { ...mixSel } };
  myMotions.push(d);
  saveMyMotions();
  renderMyMotions();
  $('mix-save-name').value = '';
  selectMotion(makeSavedMix(d));
  setStatus(`「${name}」をマイモーションに保存しました（⭐の一覧から再生できます）`);
});
$('mix-delete').addEventListener('click', () => {
  const d = motion.mixSaved;
  if (!d || !confirm(`マイモーション「${d.name}」を削除しますか？`)) return;
  myMotions = myMotions.filter((m) => m.id !== d.id);
  saveMyMotions();
  renderMyMotions();
  selectMotion(makeMixMotion(mixSel));
  setStatus(`「${d.name}」を削除しました`);
});
$('mix-play').addEventListener('click', () => selectMotion(makeMixMotion(mixSel)));
$('mix-reset').addEventListener('click', () => {
  Object.assign(mixSel, MIX_DEFAULT);
  try {
    localStorage.removeItem('vrmviewer.mix');
  } catch {
    /* ignore */
  }
  selectMotion(makeMixMotion(mixSel));
});

function updateMotionButtons() {
  if ($('btn-stage-sit') && typeof stageObj !== 'undefined') updateSitButton();
  if (mixRows && mixRows.legs) refreshMix();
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
    const b = d.mix
      ? chip(`<span class="ic">🧩</span>${escapeHtml(d.name)}`, () => {
          Object.assign(mixSel, MIX_DEFAULT, d.mix);
          saveMixSel();
          selectMotion(makeSavedMix(d));
        })
      : chip(`<span class="ic">⭐</span>${escapeHtml(d.name)}`, () => selectMotion(makeCustomMotion(d)));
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

function updateDuo(dt, realDt = dt) {
  if (!partner.vrm) return;
  const facing = duo.layout === 'face';
  const o = { speed, lookTarget: facing ? vrm.humanoid.getNormalizedBoneNode('head') : camera, faceAdj: faceAdjFor(partner.rec && partner.rec.id) };
  if (!battle && !vrmaAction && duo.mode !== 'own') {
    o.motion = motion;
    o.time = motionTime;
    o.mirror = duo.mode === 'mirror';
  }
  partner.update(dt, o);
  if (battle) updateBattle(dt, realDt);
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
// Distances are scaled by the models' hips height (u). All battle timing uses battle.clock (ms),
// which stops during hit-stop / super flash and slows down for the K.O.
let battle = null;
const BM = BATTLE_MOTIONS;
const fx3 = new BattleFX(scene);
const THROW = { ...BM.throw, kind: 'normal', tier: 0, hits: [{ t: 0.28, dmg: 15, throw: true }] };

function hipsH(i) {
  const r = i === 0 ? hipsRest : partner.hipsRest;
  return r ? r.y : 0.9;
}
const unitLen = () => (hipsH(0) + hipsH(1)) / 2;
const towards = (i) => (i === 0 ? 1 : -1);
const newFighter = (x) => ({
  x, y: 0, vy: 0, vx: 0, air: false, jump: false, airAtk: false, landUntil: 0, downUntil: 0, invulnUntil: 0, act: null, stunUntil: 0,
  inX: 0, inY: 0, crouch: false, blocking: false, blockShow: 0, dashUntil: 0, dashDir: 0,
  pushV: 0, combo: 0, lastHit: 0, cur: null,
});
const sScale = () => battle.u / 0.9;
const fighterVrm = (i) => (i === 0 ? vrm : partner.vrm);

// battle lines
const LINES_B = {
  start0: ['いくよ！', '負けないよ！', 'よろしくね！', '本気でいくから！'],
  start1: ['かかってきなさい！', '手加減しないからね！', '勝負だよ！', 'いつでもどうぞ！'],
  thrown: ['きゃっ！', 'わわっ！', 'うそっ！'],
  combo: ['まだまだ！', 'えいっ、えいっ！', 'それそれっ！'],
  roundWin: ['よしっ！', 'まずは一本！', 'やったー！'],
  roundLose: ['うぅ…', 'いたた…', 'くやしい～！'],
  perfect: ['ノーダメージ！', 'かんぺき！'],
  close: ['あ、あぶなかった…！', 'ぎりぎりセーフ！'],
  matchWin: ['わたしの勝ち！✌', '楽しかった！また遊ぼ！', 'えへへ、強いでしょ？'],
  matchLose: ['次は負けないから！', 'もう一回！もう一回！', 'うぅ…強すぎ…'],
  timeWin: ['時間切れ～！わたしの勝ち！'],
  timeLose: ['えー、時間切れ！？'],
};
const pickL = (k) => LINES_B[k][Math.floor(Math.random() * LINES_B[k].length)];

function battleName(rec, fallback) {
  return (rec && (rec.title || rec.fileName)) || fallback;
}

// game speed for this frame: 0 during hit-stop / super flash, slow for the K.O.
// The whole fight (clock and animation together) runs a bit faster than real time for a snappier pace.
const BATTLE_TEMPO = 1.3;
function gameScale(realDt) {
  if (!battle) return 1;
  if (battle.freeze > 0) {
    battle.freeze -= realDt;
    if (battle.freeze <= 0) $('super-flash').classList.remove('on');
    return 0;
  }
  if (battle.hitStop > 0) {
    battle.hitStop -= realDt;
    return 0;
  }
  if (battle.slowmo > 0) {
    battle.slowmo -= realDt;
    return 0.3;
  }
  return BATTLE_TEMPO;
}

function startBattle() {
  if (!partner.vrm) return setStatus('先に相方を選んでください', true);
  if (vrmaAction) stopVRMA();
  unlockAudio();
  const u = unitLen();
  battle = { u, wins: [0, 0], round: 0, autoStage: false, sp: [0, 0], clock: 0, hitStop: 0, freeze: 0, slowmo: 0, shake: 0, shakeOff: new THREE.Vector3(), fovBase: camera.fov, kick: 0, zoomT: 0, zoomI: 0, zoomOff: new THREE.Vector3() };
  fx3.camera = camera;
  if (currentStage === 'none') {
    const pool = STAGES.filter((st) => st.id !== 'none' && !st.room);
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
  $('btn-mute').textContent = isMuted() ? '🔇' : '🔊';
  const help = $('battle-help');
  help.hidden = false;
  clearTimeout(startBattle._t);
  startBattle._t = setTimeout(() => (help.hidden = true), 8000);
  beginRound();
}

function beginRound() {
  const u = battle.u;
  battle.round++;
  battle.hp = [100, 100];
  battle.f = [newFighter(-0.75 * u), newFighter(0.75 * u)];
  battle.over = false;
  battle.frozen = true;
  battle.timer = 60;
  battle.firstHit = false;
  battle.projectiles && battle.projectiles.forEach((pr) => pr.obj.remove());
  battle.projectiles = [];
  battle.cpu = { next: 1700, blockUntil: 0, queue: [], seen: new Set() };
  battle.clock = 0;
  reaction = null;
  partner.reaction = null;
  fx3.clear();
  placeFighters();
  frameModel();
  battle.camX = controls.target.x;
  setFighterMotion(0, BM.fight, true);
  setFighterMotion(1, BM.fight, true);
  $('battle-result').hidden = true;
  for (const i of [0, 1]) {
    $(`hp-${i}`).style.width = '100%';
    $(`hpt-${i}`).style.width = '100%';
  }
  renderHUD();
  const final = battle.wins[0] === 1 && battle.wins[1] === 1;
  showBanner(final ? 'FINAL ROUND' : `ROUND ${battle.round}`);
  sfx.bell();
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
  }, 1100);
}

function endBattle() {
  $('battle-hud').hidden = true;
  $('battle-pad').hidden = true;
  $('battle-result').hidden = true;
  $('battle-help').hidden = true;
  $('super-flash').classList.remove('on');
  document.body.classList.remove('in-battle');
  hideBubblesB();
  if (battle) {
    camera.position.sub(battle.shakeOff);
    camera.position.sub(battle.zoomOff);
    camera.fov = battle.fovBase;
    camera.updateProjectionMatrix();
    battle.projectiles.forEach((pr) => pr.obj.remove());
  }
  fx3.clear();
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
  const now = battle.clock;
  f.act = null;
  f.blocking = false;
  f.jump = false;
  f.downUntil = now + 1150;
  f.stunUntil = now + 1150;
  f.invulnUntil = now + 1350;
  setFighterMotion(i, BM.down, true);
}

function launch(d, vy) {
  d.air = true;
  d.jump = false;
  d.vy = vy * sScale();
  d.stunUntil = battle.clock + 60000; // until landing
}

// ---------- input → move ----------
const STR_MUL = { L: 0.85, M: 1, H: 1.2 };
function resolveMove(i, btn) {
  const f = battle.f[i];
  if (btn === 'super') return battle.sp[i] >= 100 && !f.jump ? { move: FG.super, str: 'H' } : null;
  if (btn === 'throw') return f.jump || f.crouch ? null : { move: THROW, str: 'M' };
  if (btn === 'sp') {
    if (f.jump) return null;
    if (f.inY < 0) return { move: FG.shoryu, str: 'M' };
    if (f.inX > 0) return { move: FG.tatsu, str: 'M' };
    return { move: FG.fireball, str: 'M' };
  }
  if (FG[btn] && FG[btn].kind === 'special') return f.jump ? null : { move: FG[btn], str: 'M' };
  const str = btn[0];
  if (i === 0 && !f.jump) {
    if (btn[1] === 'P' && cmdMatch('623')) return { move: FG.shoryu, str };
    if (btn[1] === 'P' && cmdMatch('236')) return { move: FG.fireball, str };
    if (btn[1] === 'K' && cmdMatch('214')) return { move: FG.tatsu, str };
  }
  const key = (f.jump ? 'j_' : f.crouch ? 'cr_' : 'st_') + btn;
  return FG[key] ? { move: FG[key], str } : null;
}

function attack(i, btn) {
  if (!battle || battle.over || battle.frozen) return;
  const f = battle.f[i];
  const now = battle.clock;
  if (f.air || f.downUntil > now || f.stunUntil > now) return;
  const r = resolveMove(i, btn);
  if (!r) return;
  const { move, str } = r;
  if (move === FG.fireball && battle.projectiles.some((pr) => pr.owner === i)) return;
  if (f.act) {
    // cancels: weak → stronger normal, or any normal → special/super, once it has connected
    const cur = f.act.move;
    const t = (now - f.act.t0) / 1000;
    const ok =
      f.act.landed &&
      t < cur.dur * 0.95 &&
      cur !== THROW &&
      ((cur.kind === 'normal' && (move.kind !== 'normal' || ((move.tier > cur.tier || (cur.tier === 1 && move.tier === 1 && t > cur.dur * 0.45)) && !move.air && !cur.air))) ||
        (cur.kind === 'special' && move.kind === 'super')); // light chains, and super cancels
    if (ok && move.kind !== 'normal' && i === 0) {
      const ap = actorScreenPos(fighterVrm(i), 'head');
      if (ap) floatText(ap.x, ap.y - 90, move.kind === 'super' ? 'SUPER CANCEL!' : 'CANCEL!', 'counter');
    }
    if (!ok) return;
  }
  if (move.air && !f.jump) return;
  if (f.jump) {
    if (f.airAtk) return;
    f.airAtk = true;
  }
  if (move.kind === 'super') {
    battle.sp[i] = 0;
    superFlash(i, move);
  } else if (move.kind === 'special') {
    sayB(i, `${move.label}！`, 1.1);
    sfx.shout();
    nameCallout(i, move.label);
    const hp = new THREE.Vector3(f.x, 0.05, 0);
    fx3.ring(hp, move === FG.shoryu ? 0xffc040 : 0x8ad4ff, 0.9 * battle.u, 0.4, true);
    battle.kick = Math.max(battle.kick, 0.5);
  }
  f.blocking = false;
  f.dashUntil = 0;
  if (move.invuln) f.invulnUntil = now + move.invuln[1] * 1000;
  f.act = { move, str, t0: now, hitIdx: 0, landed: false, fired: false };
  setFighterMotion(i, move, true);
  sfx.whoosh(move.tier || 2);
  // the CPU sometimes sees it coming and blocks (and usually guesses the right height)
  if (i === 0 && move.hits.length) {
    const g = battle.f[1];
    const d = g.x - f.x;
    const lv = move.hits[0].level;
    if (!move.hits[0].throw && !g.act && !g.jump && g.stunUntil < now && d < (move.range + 0.4) * battle.u && Math.random() < (move.kind !== 'normal' ? 0.45 : 0.3)) {
      battle.cpu.blockUntil = now + move.dur * 1000 + 150;
      battle.cpu.blockLow = lv === 'low' ? Math.random() < 0.75 : lv === 'overhead' ? Math.random() < 0.2 : Math.random() < 0.3;
    }
  }
  renderHUD();
}

function dash(i, dir) {
  if (!battle || battle.over || battle.frozen) return;
  const f = battle.f[i];
  const now = battle.clock;
  if (f.act || f.jump || f.air || f.stunUntil > now || f.downUntil > now) return;
  f.dashUntil = now + 200;
  f.dashDir = dir;
  if (dir < 0) f.invulnUntil = now + 120;
  sfx.dash();
  const p = actorScreenPos(fighterVrm(i), 'hips');
  if (p) floatText(p.x, p.y + 40, dir > 0 ? 'DASH' : 'BACK', 'dash');
}

// holding away from the opponent blocks: standing guard stops high/mid/overhead,
// crouching guard stops high/mid/low
function canBlock(d, level) {
  const now = battle.clock;
  if (!(d.inX < 0) || d.act || d.stunUntil > now || d.air || d.jump || d.downUntil > now) return false;
  return d.crouch ? level !== 'overhead' : level !== 'low';
}

function contactPos(di, ai) {
  const v = fighterVrm(di);
  const n = v && (v.humanoid.getNormalizedBoneNode('chest') || v.humanoid.getNormalizedBoneNode('spine'));
  const p = n ? n.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(battle.f[di].x, 1, 0);
  p.x += Math.sign(battle.f[ai].x - battle.f[di].x) * 0.12;
  p.z += 0.15;
  return p;
}

/** Apply one hit from fighter i. Returns 'hit' | 'block' | 'miss'. */
function applyHit(i, hit, opts = {}) {
  const f = battle.f[i];
  const di = 1 - i;
  const d = battle.f[di];
  const now = battle.clock;
  const u = battle.u;
  const s = sScale();
  const move = opts.move || (f.act && f.act.move);
  const str = opts.str || (f.act && f.act.str) || 'M';
  const away = Math.sign(d.x - f.x) || towards(i);
  const sp = actorScreenPos(fighterVrm(di), 'chest');
  const tier = move.kind === 'super' ? 3 : move.kind === 'special' ? 3 : move.tier || 2;

  if (d.downUntil > now || d.invulnUntil > now) {
    if (sp && !opts.quiet) floatText(sp.x, sp.y - 20, d.invulnUntil > now && d.downUntil <= now ? '回避' : 'MISS', 'miss');
    return 'miss';
  }
  if (!opts.projectile && Math.abs(d.x - f.x) > move.range * u) {
    if (sp && !opts.quiet) floatText(sp.x, sp.y - 20, 'MISS', 'miss');
    f.combo = 0;
    return 'miss';
  }
  const cpos = contactPos(di, i);

  // throw (can't be blocked)
  if (hit.throw) {
    if (d.jump || d.air) {
      if (sp) floatText(sp.x, sp.y - 20, 'MISS', 'miss');
      return 'miss';
    }
    let dmg = hit.dmg;
    if (i === 1) dmg = Math.round(dmg * 0.85);
    dmg = bdmg(dmg, di === 0);
    battle.hp[di] -= dmg;
    d.act = null;
    launch(d, 2.4);
    d.pushV = away * 1.6 * u;
    if (di === 0) reaction = { fn: REACTIONS.hit, t: 0, dur: 0.6 };
    else partner.react('hit', 0.6);
    f.combo = 1;
    f.lastHit = now;
    battle.sp[i] = Math.min(100, battle.sp[i] + 14);
    battle.sp[di] = Math.min(100, battle.sp[di] + 7);
    fx3.spark(cpos, 3);
    if (sp) floatText(sp.x, sp.y - 30, `-${dmg}`, 'dmg');
    sfx.throwHit();
    battle.hitStop = 0.12;
    battle.shake = 0.05;
    sayB(di, pickL('thrown'));
    afterHit(di);
    return 'hit';
  }

  if (canBlock(d, hit.level)) {
    const chip = Math.max(1, Math.round(hit.dmg * (move.kind === 'normal' ? 0.12 : 0.25)));
    battle.hp[di] -= chip;
    d.blockShow = now + 300;
    d.stunUntil = now + hit.stun * 600;
    d.pushV = away * (hit.push + 0.05) * u * 4;
    battle.sp[di] = Math.min(100, battle.sp[di] + 5);
    f.combo = 0;
    if (f.act) f.act.landed = true;
    fx3.spark(cpos, tier, 'guard');
    if (sp) floatText(sp.x, sp.y - 20, 'GUARD', 'guard');
    sfx.guard();
    battle.hitStop = 0.05;
    renderHP();
    if (battle.hp[di] <= 0) knockout(di);
    return 'block';
  }

  // clean hit
  const dt = d.act && d.act.hitIdx === 0 ? (now - d.act.t0) / 1000 : Infinity;
  const counter = d.act && d.act.move.hits && d.act.move.hits[0] && dt < d.act.move.hits[0].t;
  f.combo = now - f.lastHit < 1400 ? f.combo + 1 : 1;
  f.lastHit = now;
  d.combo = 0;
  let dmg = hit.dmg * (move.kind === 'normal' ? 1 : STR_MUL[str] || 1);
  if (counter) dmg *= 1.25;
  if (f.combo >= 3) dmg *= Math.max(0.5, Math.pow(0.88, f.combo - 2)); // combo scaling
  if (d.air) dmg *= 0.8;
  if (i === 1) dmg *= 0.85; // CPU hits a bit softer
  dmg = bdmg(Math.max(1, Math.round(dmg)), di === 0);
  battle.hp[di] -= dmg;
  d.act = null;
  d.blocking = false;
  d.dashUntil = 0;
  if (d.jump) {
    d.jump = false;
    d.vx = 0;
    launch(d, 1.3);
  }
  const stun = hit.stun + (counter ? 0.15 : 0);
  if (d.air) {
    d.vy = Math.max(d.vy, (hit.launch ? 2.6 : 1.6) * s);
    d.pushV = away * 0.25 * u;
  } else if (hit.launch) {
    launch(d, hit.launch * (move.kind === 'special' ? STR_MUL[str] : 1));
    d.pushV = away * 0.3 * u;
  } else if (hit.knockdown) {
    d.pushV = away * (hit.push + 0.1) * u * 5;
    knockdown(di);
  } else {
    d.stunUntil = now + stun * 1000;
    d.pushV = away * hit.push * u * 6;
  }
  if (di === 0) reaction = { fn: REACTIONS.hit, t: 0, dur: Math.max(0.45, stun) };
  else partner.react('hit', Math.max(0.45, stun));
  if (f.act) f.act.landed = true;

  battle.sp[i] = Math.min(100, battle.sp[i] + (move.gain || 8) / Math.max(1, move.hits ? move.hits.length : 1));
  battle.sp[di] = Math.min(100, battle.sp[di] + 4);
  // presentation
  fx3.spark(cpos, tier, counter ? 'counter' : 'hit');
  battle.lastKind = move.kind;
  if (tier >= 3 || move.kind !== 'normal') {
    // shockwave + camera punch on the big hits
    const col = move.kind === 'super' ? 0x9fe0ff : move === FG.shoryu ? 0xffc040 : counter ? 0xff5050 : 0xffd34d;
    fx3.ring(cpos, col, 0.55 * battle.u, 0.3);
    if (move.kind !== 'normal') fx3.spark(cpos, 3, counter ? 'counter' : 'hit');
    battle.kick = Math.max(battle.kick, move.kind === 'super' ? 0.6 : 1);
  }
  if (move === FG.shoryu && f.act && f.act.hitIdx === 1) fx3.pillar(new THREE.Vector3(f.x + towards(i) * 0.25 * battle.u, 0, 0), 0xffb030, 2.4 * battle.u, 0.55, 0.28 * battle.u);
  if (sp) floatText(sp.x, sp.y - 30, `-${dmg}`, 'dmg');
  sfx.hit(tier);
  battle.hitStop = move.kind === 'super' ? 0.05 : 0.04 + tier * 0.03;
  battle.shake = Math.max(battle.shake, tier >= 3 ? 0.045 : tier * 0.012);
  if (counter && sp) floatText(sp.x, sp.y - 60, 'COUNTER', 'counter');
  if (!battle.firstHit) {
    battle.firstHit = true;
    const ap = actorScreenPos(fighterVrm(i), 'head');
    if (ap) floatText(ap.x, ap.y - 50, 'FIRST ATTACK', 'first');
  }
  if (f.combo >= 2) comboText(i, d.air && f.combo >= 3 ? `${f.combo} HITS! AIR` : `${f.combo} HITS!`, f.combo >= 4);
  if (f.combo === 5) sayB(i, pickL('combo'));
  afterHit(di);
  return 'hit';
}

function afterHit(di) {
  renderHP();
  if (battle.hp[di] <= 0) knockout(di);
}

function knockout(loser, timeOver = false) {
  if (battle.over) return;
  battle.over = true;
  battle.hp[loser] = Math.max(0, battle.hp[loser]);
  if (!timeOver) battle.hp[loser] = 0;
  const winner = 1 - loser;
  for (const f of battle.f) {
    f.act = null;
    f.inX = f.inY = 0;
  }
  battle.wins[winner]++;
  const matchOver = battle.wins[winner] >= 2;
  battle.projectiles.forEach((pr) => pr.obj.remove());
  battle.projectiles = [];
  if (!timeOver) {
    setFighterMotion(loser, BM.ko, true);
    battle.slowmo = 1.4;
    flashKO();
    sfx.ko();
  }
  showBanner(timeOver ? 'TIME OVER' : battle.lastKind === 'super' ? 'SUPER K.O.!' : battle.lastKind === 'special' ? 'SPECIAL K.O.!' : 'K.O.!');
  if (!timeOver && battle.lastKind !== 'normal') {
    const lp = new THREE.Vector3(battle.f[loser].x, 1 * battle.u, 0);
    for (let k = 0; k < 3; k++) setTimeout(() => battle && fx3.ring(lp, k % 2 ? 0xffffff : 0xffd34d, (0.8 + k * 0.5) * battle.u, 0.6), k * 120);
  }
  renderHUD();
  const my = battle;
  setTimeout(() => {
    if (battle !== my) return;
    setFighterMotion(winner, MOTIONS.find((m) => m.id === 'banzai'));
    const hpW = battle.hp[winner];
    if (hpW >= 100) showBanner('PERFECT!');
    sayB(winner, pickL(matchOver ? 'matchWin' : timeOver ? 'timeWin' : hpW >= 100 ? 'perfect' : hpW < 20 ? 'close' : 'roundWin'));
  }, 1300);
  setTimeout(() => battle === my && sayB(loser, pickL(matchOver ? 'matchLose' : timeOver ? 'timeLose' : 'roundLose')), 2100);
  if (matchOver) {
    setTimeout(() => {
      if (battle !== my) return;
      $('battle-result-text').innerHTML = `${winner === 0 ? '🏆 WIN!' : '💫 LOSE…'}<small>${battle.wins[0]} - ${battle.wins[1]}</small>`;
      $('battle-result').hidden = false;
    }, 3200);
  } else {
    setTimeout(() => battle === my && beginRound(), 3200);
  }
}

function superFlash(i, move) {
  battle.freeze = 0.9;
  battle.zoomT = 0.9;
  battle.zoomI = i;
  const f = battle.f[i];
  fx3.pillar(new THREE.Vector3(f.x, 0, 0), 0x9fe0ff, 3 * battle.u, 0.9, 0.45 * battle.u);
  fx3.ring(new THREE.Vector3(f.x, 0.05, 0), 0x9fe0ff, 1.4 * battle.u, 0.8, true);
  const el = $('super-flash');
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  const cut = $('super-cutin');
  cut.innerHTML = `<small>${i === 0 ? $('hp-name-0').textContent : $('hp-name-1').textContent}</small>${move.label}`;
  cut.className = i === 0 ? 'left' : 'right';
  void cut.offsetWidth;
  cut.classList.add('show');
  sfx.superFlash();
  sayB(i, `${move.label}！！`, 1.6);
}

function nameCallout(i, label) {
  const p = actorScreenPos(fighterVrm(i), 'head');
  if (p) floatText(p.x, p.y - 70, label, 'callout');
}

function flashKO() {
  const el = $('ko-flash');
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
}

// ---------- per-frame ----------
function updateBattle(dt, realDt) {
  if (!battle || !battle.f) return;
  battle.clock += dt * 1000;
  const now = battle.clock;
  const u = battle.u;
  const sc = sScale();
  battle.f[0].inX = dp.x; // main faces +X, so right = forward
  battle.f[0].inY = dp.y;
  if (!battle.over && !battle.frozen) {
    cpuThink(now);
    battle.timer = Math.max(0, battle.timer - dt);
    if (battle.timer <= 0) {
      const loser = battle.hp[0] === battle.hp[1] ? 1 : battle.hp[0] < battle.hp[1] ? 0 : 1;
      knockout(loser, true);
    }
  }
  for (const i of [0, 1]) {
    const f = battle.f[i];
    const o = battle.f[1 - i];
    if (f.air || f.jump) {
      f.vy -= 8.0 * sc * dt;
      f.y += f.vy * dt;
      if (f.jump) f.x += f.vx * dt;
      if (f.y <= 0 && f.vy < 0) {
        f.y = 0;
        if (f.air) {
          f.air = false;
          if (!battle.over) knockdown(i);
          sfx.land();
        } else {
          f.jump = false;
          f.vx = 0;
          f.airAtk = false;
          if (f.act && f.act.move.air) f.act = null;
          f.landUntil = now + 120;
          sfx.land();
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
      const m = f.act.move;
      const adv = m.advance ? m.advance * (m === FG.tatsu ? { L: 0.7, M: 1, H: 1.3 }[f.act.str] : 1) : 0;
      if (adv && t < m.dur * 0.8) f.x += towards(i) * ((adv * u) / (m.dur * 0.8)) * dt;
      if (m.projectile && !f.act.fired && t >= m.projectile.t) {
        f.act.fired = true;
        spawnProjectile(i, f.act.str);
      }
      if (m.beam && !f.act.beamed && t >= m.beam.t0) {
        f.act.beamed = true;
        const n = fighterVrm(i).humanoid.getNormalizedBoneNode('chest');
        const from = n ? n.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(f.x, u * 1.2, 0);
        from.x += towards(i) * 0.3;
        fx3.beam(from, towards(i), 6 * u, m.beam.t1 - m.beam.t0, 1.7);
        sfx.beam();
        battle.shake = 0.06;
        for (let k = 0; k < 5; k++) fx3.ring(new THREE.Vector3(from.x + towards(i) * (k + 0.5) * u, from.y, from.z), 0xbfeaff, 0.5 * u, 0.5 + k * 0.08);
      }
      // glowing trail on the striking limb around the hit, a wind ring for the spinning kick
      if (m.hits.length && f.act) {
        const h0 = m.hits[0].t;
        const h1 = m.hits[m.hits.length - 1].t;
        if (t > h0 - 0.1 && t < h1 + 0.08) {
          const limb = /K$|kick|sweep|tatsu/i.test(m.id) || m === FG.tatsu ? 'rightFoot' : 'rightHand';
          const n = fighterVrm(i).humanoid.getNormalizedBoneNode(limb);
          if (n) {
            const wp = n.getWorldPosition(new THREE.Vector3());
            const col = m.kind === 'special' ? (m === FG.shoryu ? 0xffb030 : 0x8ad4ff) : m.tier >= 3 ? 0xffd34d : m.tier === 2 ? 0xffa060 : 0xffffff;
            const sz = (m.kind === 'normal' ? 0.1 + m.tier * 0.04 : 0.24) * sc;
            if (f.act.lastLimb) fx3.trail(f.act.lastLimb.clone().lerp(wp, 0.5), col, sz, 0.14);
            fx3.trail(wp, col, sz, 0.18);
            f.act.lastLimb = wp;
          }
        }
      }
      if (m === FG.tatsu && f.act && !f.act.aura) f.act.aura = fx3.aura(new THREE.Vector3(f.x, f.y, 0), 0x9fd8ff, 0.75 * u);
      if (f.act && f.act.aura) f.act.aura.obj.position.set(f.x, f.y + Math.sin(Math.min(1, t / m.dur) * Math.PI) * 0.3 * u, 0);
      while (f.act && f.act.hitIdx < m.hits.length && t >= m.hits[f.act.hitIdx].t) {
        const h = m.hits[f.act.hitIdx];
        f.act.hitIdx++;
        applyHit(i, h, { quiet: f.act.hitIdx > 1 });
        if (!battle) return;
      }
      if (f.act && t >= m.dur) {
        if (f.act.aura) f.act.aura.remove();
        f.act = null;
      }
    } else if (f.jump) {
      // drifting through the air
    } else if (f.stunUntil < now) {
      f.crouch = f.inY < 0;
      const threat =
        (o.act && o.act.hitIdx < o.act.move.hits.length && Math.abs(o.x - f.x) < (o.act.move.range + 0.6) * u) ||
        battle.projectiles.some((pr) => pr.owner !== i && Math.abs(pr.x - f.x) < 1.6 * u);
      if (f.inY > 0 && f.landUntil < now) {
        f.jump = true;
        f.crouch = false;
        f.airAtk = false;
        f.vy = 3.3 * sc;
        f.vx = f.inX * 1.3 * u * towards(i);
        sfx.jump();
        if (i === 1) f.inY = 0;
      } else if (f.dashUntil > now) {
        f.x += towards(i) * f.dashDir * 3.4 * u * dt;
      } else if (f.inX < 0 && threat) {
        f.blocking = true;
      } else if (!f.crouch && f.inX) {
        f.x += towards(i) * f.inX * (f.inX > 0 ? 1.35 : 0.95) * u * dt;
      }
    }
    if (battle.frozen) f.inX = f.inY = 0;
    f.x += f.pushV * dt;
    f.pushV *= Math.exp(-dt * 9);
    if (!battle.over && f.downUntil <= now) {
      const guarding = f.blocking || f.blockShow > now;
      let m;
      if (f.air) m = BM.air;
      else if (f.act) m = f.act.move;
      else if (f.jump) m = BM.jump;
      else if (f.stunUntil > now) m = guarding ? (f.crouch ? BM.crouchGuard : BM.guard) : f.crouch ? BM.crouch : BM.fight;
      else if (f.dashUntil > now) m = BM.step;
      else if (f.crouch) m = guarding ? BM.crouchGuard : BM.crouch;
      else if (guarding) m = BM.guard;
      else if (f.inX) m = BM.step;
      else m = BM.fight;
      setFighterMotion(i, m);
    }
  }
  updateProjectiles(dt);
  // keep apart and on stage
  const minD = 0.55 * u;
  const lim = 2.6 * u;
  const [a, b] = battle.f;
  if (b.x - a.x < minD) {
    const c = (a.x + b.x) / 2;
    a.x = c - minD / 2;
    b.x = c + minD / 2;
  }
  a.x = Math.max(-lim, Math.min(lim - minD, a.x));
  b.x = Math.max(-lim + minD, Math.min(lim, b.x));
  placeFighters();
  fx3.update(dt);
  // camera follows the middle of the two, with screen shake
  camera.position.sub(battle.shakeOff);
  const cx = (a.x + b.x) / 2;
  const dx = (cx - battle.camX) * Math.min(1, realDt * 5);
  battle.camX += dx;
  camera.position.x += dx;
  controls.target.x += dx;
  if (battle.shake > 0.001) {
    battle.shakeOff.set((Math.random() - 0.5) * battle.shake, (Math.random() - 0.5) * battle.shake, 0);
    battle.shake *= Math.exp(-realDt * 12);
  } else battle.shakeOff.set(0, 0, 0);
  camera.position.add(battle.shakeOff);
  // super: lean the camera in on whoever is doing it; big hits punch the lens a little
  camera.position.sub(battle.zoomOff);
  let z = 0;
  if (battle.zoomT > 0) {
    battle.zoomT -= realDt;
    const k = Math.max(0, battle.zoomT) / 0.9;
    z = Math.sin(Math.min(1, (1 - k) * 1.4) * Math.PI * 0.5) * Math.min(1, k * 4);
  }
  const zf = battle.f[battle.zoomI];
  battle.zoomOff.set(zf ? (zf.x - battle.camX) * 0.6 * z : 0, -0.1 * u * z, 0);
  camera.position.add(battle.zoomOff);
  battle.kick = Math.max(0, battle.kick - realDt * 5);
  const fov = battle.fovBase * (1 - 0.05 * battle.kick - 0.3 * z);
  if (Math.abs(camera.fov - fov) > 0.01) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  updateBubblesB();
  renderHUD();
}

function spawnProjectile(i, str) {
  const v = fighterVrm(i);
  const n = v.humanoid.getNormalizedBoneNode('chest') || v.humanoid.getNormalizedBoneNode('spine');
  const p = n.getWorldPosition(new THREE.Vector3());
  p.x += towards(i) * 0.35 * battle.u;
  p.y -= 0.05;
  p.z = 0.05;
  const speed = { L: 2.2, M: 3.0, H: 3.8 }[str] * battle.u;
  const ball = fx3.ball(p, true);
  ball.obj.scale.setScalar(1.3);
  battle.projectiles.push({ owner: i, x: p.x, y: p.y, dir: towards(i), speed, obj: ball, str });
  fx3.ring(p, 0x8ad4ff, 0.5 * battle.u, 0.3);
  sfx.fireball();
}

function updateProjectiles(dt) {
  const u = battle.u;
  const list = battle.projectiles;
  for (const pr of list) {
    if (pr.dead) continue;
    pr.x += pr.dir * pr.speed * dt;
    pr.obj.obj.position.x = pr.x;
    if (dt > 0) fx3.trail(new THREE.Vector3(pr.x - pr.dir * 0.08 * u, pr.y + (Math.random() - 0.5) * 0.06 * u, 0.05), 0x8ad4ff, 0.32 * u, 0.22);
    // clash with the other fireball
    for (const q of list) {
      if (q !== pr && !q.dead && q.owner !== pr.owner && Math.abs(q.x - pr.x) < 0.2 * u) {
        pr.dead = q.dead = true;
        fx3.spark(new THREE.Vector3((pr.x + q.x) / 2, pr.y, 0.05), 3, 'guard');
        sfx.fireballHit();
      }
    }
    if (pr.dead) continue;
    const di = 1 - pr.owner;
    const d = battle.f[di];
    const jumpedOver = (d.jump || d.air) && d.y > 0.3 * u;
    if (Math.abs(pr.x - d.x) < 0.3 * u && !jumpedOver && !battle.over) {
      pr.dead = true;
      const r = applyHit(pr.owner, { dmg: 10, stun: 0.45, push: 0.25, level: 'mid' }, { move: FG.fireball, str: pr.str, projectile: true });
      if (r !== 'miss') {
        sfx.fireballHit();
        fx3.ring(new THREE.Vector3(pr.x, pr.y, 0.05), 0x8ad4ff, 0.7 * u, 0.35);
      }
      else pr.dead = false;
    }
    if (Math.abs(pr.x) > 4 * u) pr.dead = true;
  }
  for (const pr of list) if (pr.dead) pr.obj.remove();
  battle.projectiles = list.filter((pr) => !pr.dead);
}

function cpuThink(now) {
  const c = battle.cpu;
  const f = battle.f[1];
  const p0 = battle.f[0];
  const u = battle.u;
  const dist = f.x - p0.x;
  const r = Math.random();
  if ((c.blockUntil || 0) > now) {
    f.inX = -1;
    f.inY = c.blockLow ? -1 : 0;
    f.crouch = c.blockLow;
    return;
  }
  // incoming fireball: jump it or block it
  const pr = battle.projectiles.find((q) => q.owner === 0 && Math.abs(q.x - f.x) < 1.5 * u);
  if (pr && !c.seen.has(pr) && !f.act && !f.jump && f.stunUntil < now) {
    c.seen.add(pr);
    if (r < 0.35) {
      f.inX = 1;
      f.inY = 1;
    } else if (r < 0.8) {
      c.blockUntil = now + 900;
      c.blockLow = false;
    }
    return;
  }
  if (f.act) {
    if (c.queue.length && f.act.landed) attack(1, c.queue.shift());
    return;
  }
  if (f.stunUntil > now || f.air || f.downUntil > now) return;
  if (f.jump) {
    if (!f.airAtk && f.vy < 0.6 && dist < 1.5 * u) attack(1, ['HK', 'MK', 'HP'][Math.floor(Math.random() * 3)]);
    return;
  }
  c.queue = [];
  // anti-air
  if (p0.jump && dist < 1.6 * u && r < 0.5) {
    if (Math.random() < 0.6) attack(1, 'shoryu');
    else {
      f.crouch = true;
      attack(1, 'HP');
    }
    return;
  }
  // juggle a launched player
  if (p0.air && dist < 1.1 * u) {
    attack(1, 'MP');
    return;
  }
  if (now < c.next) return;
  f.inX = 0;
  f.inY = 0;
  f.crouch = false;
  if (p0.downUntil > now) {
    f.inX = dist > 1.0 * u ? 1 : 0;
    c.next = now + 300;
    return;
  }
  const noBall = !battle.projectiles.some((q) => q.owner === 1);
  if (battle.sp[1] >= 100 && dist < 4 * u && r < 0.4) {
    attack(1, 'super');
  } else if (dist > 2.0 * u) {
    if (r < 0.35 && noBall) attack(1, 'fireball');
    else if (r < 0.5) {
      f.inX = 1;
      f.inY = 1;
    } else if (r < 0.7) dash(1, 1);
    else f.inX = 1;
  } else if (dist > 1.35 * u) {
    if (r < 0.2 && noBall) attack(1, 'fireball');
    else if (r < 0.35) attack(1, 'tatsu');
    else if (r < 0.5) {
      f.inX = 1;
      f.inY = 1;
    } else if (r < 0.65) dash(1, 1);
    else f.inX = 1;
  } else {
    const playerBlocking = p0.inX < 0;
    if (dist < 0.8 * u && (playerBlocking ? r < 0.35 : r < 0.1)) attack(1, 'throw');
    else if (r < 0.45) {
      const strings = [
        ['LP', 'MP', 'HP'],
        ['LK', 'MK', 'HK'],
        ['MP', 'fireball'],
        ['LP', 'LP', 'tatsu'],
        ['MK', 'shoryu'],
        ['LP', 'MK'],
      ];
      c.queue = strings[Math.floor(Math.random() * strings.length)].slice();
      attack(1, c.queue.shift());
    } else if (r < 0.57) {
      f.inY = -1;
      f.crouch = true;
      attack(1, Math.random() < 0.5 ? 'MK' : 'HK');
    } else if (r < 0.63) attack(1, 'shoryu');
    else if (r < 0.7) dash(1, -1);
    else if (r < 0.85) {
      c.blockUntil = now + 600 + Math.random() * 500;
      c.blockLow = Math.random() < 0.4;
    }
  }
  c.next = now + 700 + Math.random() * 800;
}

function renderHP() {
  for (const i of [0, 1]) {
    const w = `${Math.max(0, battle.hp[i])}%`;
    $(`hp-${i}`).style.width = w;
    $(`hpt-${i}`).style.width = w;
  }
}

function renderHUD() {
  if (!battle || !battle.hp) return;
  for (const i of [0, 1]) {
    $(`hp-${i}`).style.width = `${Math.max(0, battle.hp[i])}%`;
    const sp = $(`sp-${i}`);
    sp.style.width = `${battle.sp[i]}%`;
    sp.parentElement.classList.toggle('full', battle.sp[i] >= 100);
    $(`wins-${i}`).textContent = '●'.repeat(battle.wins[i]) + '○'.repeat(Math.max(0, 2 - battle.wins[i]));
  }
  $('timer').textContent = String(Math.ceil(battle.timer));
  $('timer').classList.toggle('low', battle.timer <= 10);
  const f = battle.f[0];
  if (!f) return;
  const now = battle.clock;
  const busy = battle.over || battle.frozen || f.stunUntil > now || f.air || f.downUntil > now;
  document.querySelectorAll('#battle-pad [data-atk]').forEach((b) => {
    b.disabled = busy || (b.dataset.atk === 'super' && battle.sp[0] < 100);
  });
  $('btn-super').classList.toggle('ready', battle.sp[0] >= 100);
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
    const p = actorScreenPos(fighterVrm(i), 'head');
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

function floatText(x, y, text, cls) {
  const el = document.createElement('span');
  el.className = cls;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('fx-layer').append(el);
  setTimeout(() => el.remove(), 1000);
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
// 🚶「その場で」：おさんぽで動いた場所を原点にするため、背景のほうをずらす
const anchor = { on: false, x: 0, y: 0, z: 0, yaw: 0 };
var strollRef = null; // var: setStage can run before the stroll below is made
function applyAnchor() {
  const objs = [stageObj && stageObj.group, strollRef && strollRef.g ? strollRef.g.root : null];
  const th = -anchor.yaw;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  for (const o of objs) {
    if (!o) continue;
    if (anchor.on) {
      o.rotation.y = th;
      o.position.set(-(c * anchor.x + sn * anchor.z), -anchor.y, -(-sn * anchor.x + c * anchor.z));
    } else {
      o.rotation.y = 0;
      o.position.set(0, 0, 0);
    }
  }
}
function setAnchor(a) {
  if (a) Object.assign(anchor, a, { on: true });
  else anchor.on = false;
  applyAnchor();
}
var stageObj = null; // var: read by updateMotionButtons before this line runs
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
  updateSitButton();
  if (anchor.on) applyAnchor();
  if (strollRef) strollRef.onStage(id);
}
// 💺 a seat under her while a sitting motion plays (the stage's own seat style if it has one)
let seatObj = null;
function updateSeat() {
  const style = stageObj && stageObj.seat ? stageObj.seat : 'chair';
  const want = vrm && !jk && !vrmaAction && motion && motion.sitChair && !shooter.active && !stealth.active && !brawler.active;
  const key = want ? `${style}:${hipsRest ? hipsRest.y.toFixed(3) : ''}` : '';
  if (seatObj && (seatObj.userData.key !== key || !vrm || seatObj.parent !== vrm.scene)) {
    if (seatObj.parent) seatObj.parent.remove(seatObj);
    disposeStage(seatObj);
    seatObj = null;
  }
  if (!want || seatObj) return;
  seatObj = makeSeat(style, hipsRest ? hipsRest.y : 0.9);
  seatObj.userData.key = key;
  // VRM 0.x models are turned 180° inside their scene, so the seat must be too
  seatObj.rotation.y = isVRM0() ? Math.PI : 0;
  vrm.scene.add(seatObj);
}
function updateSitButton() {
  const b = $('btn-stage-sit');
  if (!b) return;
  b.hidden = !(stageObj && stageObj.seat);
  b.textContent = motion && motion.sitChair ? '🧍 立つ' : '💺 座る';
}
$('btn-stage-sit').addEventListener('click', () => {
  if (motion && motion.sitChair) selectMotion(MOTIONS[0]);
  else selectMotion(MOTIONS.find((m) => m.id === 'chairsit'));
});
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
// Directions are also recorded (numpad notation, 6 = towards the opponent) for command specials.
const dp = { x: 0, y: 0 };
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
let dpTap = { dir: 0, t: 0 };
const cmdBuf = [];
function cmdMatch(pattern) {
  const now = performance.now();
  const recent = cmdBuf.filter((e) => now - e.t < 550).map((e) => e.d);
  let k = 0;
  for (const d of recent) if (d === pattern[k]) k++;
  return k >= pattern.length;
}
function setDpad(x, y) {
  if (x === dp.x && y === dp.y) return;
  const wasX = dp.x;
  const wasY = dp.y;
  dp.x = x;
  dp.y = y;
  const digit = String((y === 1 ? 7 : y === 0 ? 4 : 1) + (x + 1));
  cmdBuf.push({ d: digit, t: performance.now() });
  if (cmdBuf.length > 16) cmdBuf.shift();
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
    unlockAudio();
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
    unlockAudio();
    attack(0, b.dataset.atk);
  })
);
$('btn-mute').addEventListener('click', () => {
  setMuted(!isMuted());
  $('btn-mute').textContent = isMuted() ? '🔇' : '🔊';
});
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


// ---------- 🎮 じゃんけん → くすぐりの刑 ----------
let tickleLevel = 0; // 0..1, drives the squirming
const tkPose = { level: 0, stage: 0, variant: 'hold', exposed: false };
const tkrPose = { variant: 'grin', level: 0.5 };
Object.assign(tkPose, { guard: 'none', facing: 'front', crouch: false });
let jkHandShape = 'fist';
let jk = null; // game state
const JM = JANKEN_MOTIONS;
const HANDS = [
  { id: 'rock', icon: '✊', label: 'グー', shape: 'fist' },
  { id: 'scissors', icon: '✌️', label: 'チョキ', shape: 'peace' },
  { id: 'paper', icon: '✋', label: 'パー', shape: 'open' },
];
const beats = { rock: 'scissors', scissors: 'paper', paper: 'rock' };
// ticklish places (others don't tickle)
const ZONES = {
  armpits: { label: 'わきの下', mul: 1.9 },
  back: { label: '背中', mul: 1.3 },
  feet: { label: '足の裏', mul: 1.6 },
  sides: { label: 'わき腹', mul: 1.3 },
  tummy: { label: 'おなか', mul: 1.0 },
  arms: { label: 'うで', mul: 0.6 },
};
const JK_LINES = {
  start: ['じゃんけんしよ！負けたらくすぐりの刑だよ？', 'じゃんけん勝負！手加減しないからね！'],
  draw: ['あいこでしょ！', 'もう一回！'],
  modelLose: ['えっ、うそ…！', 'ま、まって…くすぐりはダメ…！', 'ひ、ひぃ～…お手柔らかに…'],
  laugh: ['あはははっ！', 'く、くすぐったい～！', 'ひゃははは！', 'やめてぇ～！', 'そこダメ～！あはは！', 'ひぃ～っ！'],
  stage0: ['っ…！', 'く、くすぐったくなんか…ないもん…', 'んっ…ガマン…ガマン…', '……っ（ぷるぷる）'],
  stage1: ['ふふっ…', 'んふふ…だ、だめ…', 'くすくす…', 'ちょ、ちょっと…ふふっ'],
  stage2: ['あはははっ！', 'ひゃははは！', 'く、くすぐったい～！', 'やめてぇ～！あはは！', 'も、もう～！あははっ'],
  yada: ['やだやだ～！あははは！', 'もうやだぁ～！あはははっ', 'いやいやいや～！むりぃ～！', 'やぁ～だぁ～！あははっ', 'だめだめだめ～！'],
  endureEndless: ['ずーっとこちょこちょしちゃうよ～♪', '今日は終わりなしだよ～？ふふっ'],
  youLaughedAgain: ['あはは、また笑った～♪ まだまだいくよ～！', 'ふふっ、休憩おわり～！', 'もう一回いっくよ～♪'],
  stage3: ['ひーっ！もうダメぇ～！', 'げ、げんかい～！あははは！', 'ゆるしてぇ～！', 'おなかいたい～！あははっ'],
  pant: ['はぁ…はぁ…', 'ひ、ひどい…', 'ちょ、ちょっと休憩…'],
  armpits: ['わきはダメぇ～！！', 'ひゃっ！そこは反則～！'],
  guard: ['ガ、ガード！', 'もう触らせないもん！', 'えいっ、ガード！'],
  guarded: ['ふふん、効かないよ～', 'そこはガードしてるもん！'],
  guardBreak: ['ひゃっ！？そ、そこは…！', 'わわっ、ずるい～！'],
  turnAway: ['う、うしろ向いちゃえ…！', '見ないで～！'],
  back: ['せ、背中はダメぇ～！', 'うしろからはずるい～！'],
  backExposed: ['う、うしろ向きでバンザイ…！？', 'み、見えないからこわいよ～！'],
  crouchUp: ['しゃ、しゃがんだままバンザイ…！？', 'こ、この体勢はにげられないよ～！'],
  crouchGuard: ['しゃがんで足ガード！', '足の裏はもう触らせないもん！'],
  sideTurn: ['よ、横を向いちゃえ…！', 'えいっ、横向きでガード…！'],
  recover: ['ふぅ…ちょっと回復…', 'まだまだ平気だもん！'],
  breath: ['ふぅっ…', 'はぁ…はぁ…', 'すぅ…はぁ…', 'ふぅ～…あぶなかった…', 'はぁはぁ…い、今のうちに…'],
  notTickled: ['ふふん、どうしたの？', 'もうおしまい？'],
  tool_feather: ['ふ、ふわふわ…くすぐったい～！', '羽根はずるいよ～！'],
  tool_finger: ['ゆ、指はダメぇ～！こちょこちょしないで～！', 'ひゃっ、指ははやいって～！'],
  tool_brush: ['ブ、ブラシはずるい～！', 'ごしごしはダメぇ～！あははっ'],
  faceGuard: ['み、見ないで～…ガマン…！', 'か、顔かくしちゃえ…！'],
  swatGuard: ['さわらせないもん！', 'えいっ、えいっ！'],
  swatted: ['パシッ！ ふふん♪', 'はい、だめ～！'],
  spin: ['くるっ！ よけちゃった～', 'くるりん！ 残念でした～'],
  sameSpot: ['もう～！そこばっかり～！', 'お、同じところはずるい～！', 'ちょっと！しつこい～！あはは', 'む～っ！そこはもう禁止～！'],
  xStart: ['え、えっ…う、動けない～！', 'こ、このポーズはずるいよ～！', 'の、伸ばされたまま…！？'],
  endlessUp: ['はぁ…はぁ…ま、まだやるの…！？', 'ちょっと休ませて…あはは…'],
  exposedStart: ['えっ…バンザイして…？む、無防備…！', 'て、手を下ろしちゃダメなの！？'],
  feet: ['足の裏はダメぇ～！', 'ひゃっ！足はほんとに弱いの～！'],
  notThere: ['そこはくすぐったくないよ？', 'ふふん、そこは平気～'],
  giveup: ['ギ、ギブアップ～！', 'ま、まいりました～…！', 'もう無理ぃ～…あはは…'],
  survived: ['ふぅ…た、耐えきった…！', 'へへん、時間切れ～！'],
  modelWin: ['やったー！くすぐりの刑だよ～！', 'わたしの勝ち！覚悟してね～♪'],
  tickleYou: ['こちょこちょこちょ～！', 'ほらほら～！', 'がまんできるかな～？'],
  tickleYou2: ['ふふ～ん♪ また勝っちゃった～', 'ここかな～？ここかな～？', 'にがさないよ～♪', 'こちょこちょ～の刑～♪'],
  tickleYou3: ['もう何連敗かな～？ふふっ', 'えへへ、いたずらしちゃお～', 'よわいところ、知ってるんだから～', 'ほ～ら、笑っちゃえ～♪', 'くすくす…覚悟してね？'],
  hint: ['💡 ひらめいた！ 相手は {h} を出しそう…！', '💡 なんとなく… {h} な気がする！', '💡 相手の目線が {h} っぽい…！'],
  youEndured: ['えー！がまんできちゃった！？', 'むぅ…強いなぁ'],
  youLost: ['ふふっ、笑ったでしょ～！', 'わたしの勝ち～♪'],
};
const pickJ = (k) => JK_LINES[k][Math.floor(Math.random() * JK_LINES[k].length)];
const STAGE_NAMES = ['ガマン中…', 'クスクス…', '大笑い！', '限界寸前！！'];
// くすぐる道具: per-zone effectiveness, how fast it drains / breaks guards
const TOOLS = {
  feather: { icon: '🪶', label: '羽根', zone: { feet: 1.4, armpits: 1.2 }, drain: 0.9, brk: 0.8 },
  finger: { icon: '👆', label: '指', zone: { sides: 1.3, tummy: 1.3, armpits: 1.3 }, drain: 1.0, brk: 1.3 },
  brush: { icon: '🪥', label: 'ブラシ', zone: { feet: 1.6, sides: 0.8, tummy: 0.8, arms: 0.7, armpits: 0.8, back: 0.8 }, drain: 1.1, brk: 1.0 },
};
const STAGE_VARIANTS = [
  ['hold', 'protest', 'lookAway', 'eyesShutEe', 'troubled', 'wince'],
  ['giggle', 'wince', 'giggle', 'troubled', 'eyesShutEe', 'lookAway'],
  ['laughUp', 'troubled', 'giggle', 'wince', 'protest', 'laughUp', 'doubleOver', 'eyesShutEe', 'lookAway'],
  ['hysteric', 'laughUp', 'troubled', 'hysteric', 'doubleOver', 'eyesShutEe'],
];
const stageOf = (m) => (m < 12 ? 0 : m < 45 ? 1 : m < 78 ? 2 : 3);

function jkSay(text, sec = 2.2) {
  // reuse the main speech bubble even when the affection feature is off
  const was = aff.enabled;
  aff.enabled = true;
  aff.say(text, sec);
  aff.enabled = was;
}

function jankenCamera(close = false) {
  const head = vrm.humanoid.getNormalizedBoneNode('head');
  const chest = vrm.humanoid.getNormalizedBoneNode('chest') || vrm.humanoid.getNormalizedBoneNode('spine');
  if (!head || !chest) return resetCamera();
  const hp = head.getWorldPosition(new THREE.Vector3());
  const cp = chest.getWorldPosition(new THREE.Vector3());
  const t = close ? hp.clone().add(new THREE.Vector3(0, -0.05, 0)) : hp.clone().lerp(cp, 0.5);
  const dist = close ? 1.25 : 2.6;
  controls.target.copy(t);
  camera.position.set(t.x, t.y + (close ? 0 : 0.05), t.z + dist);
  controls.update();
}

function startJanken() {
  if (!vrm) return setStatus('先にモデルを開いてください', true);
  if (battle) endBattle();
  if (partner.vrm) removePartner();
  unlockAudio();
  jk = { phase: 'pick', score: [0, 0], rounds: 0, timer: 0, meter: 0, endure: 0, streak: 0, loseStreak: 0, power: 0, exposed: false, nextChoice: null };
  panels.forEach((p) => (p.hidden = true));
  document.body.classList.add('in-game');
  $('jk-hud').hidden = false;
  jankenCamera();
  forceMotion(MOTIONS[0]);
  renderJK();
  jkSay(pickJ('start'), 3);
  enterPick();
  showJKHands(true);
}

// くすぐられエンドレス: the model tickles you with no time limit, getting faster as time goes on
function startEndureEndless() {
  startJanken();
  if (!jk) return;
  showJKHands(false);
  $('jk-hint').hidden = true;
  jk.endureEndless = true;
  jk.loseStreak = 1;
  jk.laughOuts = 0;
  jk.elapsed = 0;
  jkSay(pickJ('endureEndless'), 2);
  renderJK();
  jk.to = setTimeout(startEndure, 1200);
}

function startEndless() {
  startJanken();
  if (!jk) return;
  showJKHands(false);
  $('jk-hint').hidden = true;
  jk.endless = true;
  jk.giveups = 0;
  jk.facing = 0;
  jk.keepLimit = false;
  jk.crouchOn = false;
  jk.yankeeOn = false;
  jk.chairOn = jk.holdHands = jk.holdFeet = jk.holdBody = false;
  syncSitButtons();
  $('btn-keep-limit').classList.remove('active');
  $('btn-crouch').classList.remove('active');
  $('btn-yankee').classList.remove('active');
  applyTicklePose('normal');
  document.querySelectorAll('#tk-endless .chip').forEach((c) => c.classList.toggle('active', c.dataset.pose === 'normal' || c.dataset.facing === 'front'));
  jkSay('え、ずっとくすぐるの！？', 2);
  renderJK();
  jk.to = setTimeout(() => startTickle({ endless: true }), 800);
}

// pose: 'normal' | 'up' (バンザイ) | 'crouchUp' (しゃがみバンザイ) | 'x' | 'i' (上下磔)
function applyTicklePose(pose) {
  jk.pose = pose;
  if (pose === 'yankee') {
    // legacy: yankee squat is a sitting style now
    jk.yankeeOn = true;
    jk.crouchOn = false;
    pose = 'normal';
    jk.pose = 'normal';
  }
  jk.exposed = pose !== 'normal' && pose !== 'crouch';
  tkPose.yankee = !!jk.yankeeOn;
  jk.xpose = pose === 'x' || pose === 'i' ? pose : false;
  tkPose.exposed = jk.exposed;
  tkPose.xpose = jk.xpose;
  if (pose === 'crouchUp') {
    // legacy name: hands-up + crouching
    jk.crouchOn = true;
    pose = 'up';
    jk.pose = 'up';
  }
  tkPose.crouch = !!jk.crouchOn || !!jk.yankeeOn || !!jk.chairOn || pose === 'crouch';
  tkPose.chair = !!jk.chairOn;
  tkPose.upStyle = pose === 'upOver' ? 'over' : pose === 'upBehind' ? 'behind' : 'v';
  jk.guard = 'none';
  tkPose.guard = 'none';
  jk.turnUntil = 0;
}
const POSE_TITLES = { normal: 'ふつう', crouch: 'しゃがみ', yankee: 'ヤンキー座り', up: 'バンザイ', crouchUp: 'しゃがみバンザイ', upOver: 'ひじ曲げバンザイ', upBehind: '頭の後ろで手を組む', x: '上下磔（X字）', i: '上下磔（まっすぐ）' };
const SIDE_TURN = 0.45;
const BACK_TURN = 0.78; // not a full 180° so she can still twist round to show her face
const FACING_NAMES = { 0: '正面', [SIDE_TURN]: '横向き', [BACK_TURN]: '背中' };
function setEndlessPose(pose) {
  if (!jk || !jk.endless) return;
  applyTicklePose(pose);
  document.querySelectorAll('#tk-endless [data-pose]').forEach((c) => c.classList.toggle('active', c.dataset.pose === pose));
  updateEndlessTitle();
  setTkStatus(pose === 'normal' || pose === 'crouch' || pose === 'yankee' ? '' : pose === 'x' || pose === 'i' ? '動けない！ どこでもくすぐり放題！' : '🙌 無防備！ わきの下も狙える！');
  if (pose === 'crouch') jkSay('しゃ、しゃがんで守っちゃえ…！', 1.8);
  else if (pose === 'yankee') jkSay('なんだよ～…くすぐるならかかってきな！', 1.8);
  else if (pose !== 'normal') jkSay(pickJ(pose === 'crouchUp' ? 'crouchUp' : pose === 'x' || pose === 'i' ? 'xStart' : jk.facing === BACK_TURN ? 'backExposed' : 'exposedStart'), 2);
}
function setEndlessFacing(f) {
  if (!jk || !jk.endless) return;
  jk.facing = f;
  jk.turnUntil = 0;
  document.querySelectorAll('#tk-endless [data-facing]').forEach((c) => c.classList.toggle('active', { front: 0, side: SIDE_TURN, back: BACK_TURN }[c.dataset.facing] === f));
  updateEndlessTitle();
}
function updateEndlessTitle() {
  $('tk-title-text').textContent = `♾️ ${jk.chairOn ? 'イス・' : jk.yankeeOn ? 'ヤンキー座り・' : jk.crouchOn ? 'しゃがみ' : ''}${POSE_TITLES[jk.pose || 'normal']}・${FACING_NAMES[jk.facing || 0]}${jk.keepLimit ? '・限界キープ' : ''}`;
}
function syncSitButtons() {
  tkPose.crouch = !!jk.crouchOn || !!jk.yankeeOn || !!jk.chairOn;
  tkPose.yankee = !!jk.yankeeOn;
  tkPose.chair = !!jk.chairOn;
  tkPose.holdHands = !!(jk.chairOn && jk.holdHands);
  tkPose.holdFeet = !!(jk.chairOn && jk.holdFeet);
  $('btn-crouch').classList.toggle('active', !!jk.crouchOn);
  $('btn-yankee').classList.toggle('active', !!jk.yankeeOn);
  $('btn-chair').classList.toggle('active', !!jk.chairOn);
  $('chair-rules').hidden = !jk.chairOn;
  for (const k of ['holdHands', 'holdFeet', 'holdBody']) $(`btn-${k}`).classList.toggle('active', !!jk[k]);
  if (jk.chairOn && (jk.holdHands || jk.holdFeet)) {
    jk.guard = 'none';
    tkPose.guard = 'none';
  }
  updateEndlessTitle();
}
function toggleChair() {
  if (!jk || !jk.endless) return;
  jk.chairOn = !jk.chairOn;
  if (jk.chairOn) jk.crouchOn = jk.yankeeOn = false;
  syncSitButtons();
  if (jk.chairOn) jkSay('イスに座って…くすぐりの時間…！？', 1.8);
}
function toggleRule(k) {
  if (!jk || !jk.endless || !jk.chairOn) return;
  jk[k] = !jk[k];
  syncSitButtons();
  if (jk[k]) jkSay({ holdHands: '手はひざのまま…が、がんばる…！', holdFeet: '足もそろえたまま…！？', holdBody: 'に、逃げちゃダメなの…！？' }[k], 1.8);
}
function toggleYankee() {
  if (!jk || !jk.endless) return;
  jk.yankeeOn = !jk.yankeeOn;
  if (jk.yankeeOn) jk.crouchOn = jk.chairOn = false;
  syncSitButtons();
  if (jk.yankeeOn) jkSay(jk.exposed ? 'こ、この座り方で手を上げるの…！？' : 'なんだよ～…くすぐるならかかってきな！', 1.8);
}
function toggleCrouch() {
  if (!jk || !jk.endless) return;
  jk.crouchOn = !jk.crouchOn;
  if (jk.crouchOn) jk.yankeeOn = jk.chairOn = false;
  syncSitButtons();
  if (jk.crouchOn) jkSay(jk.exposed ? 'しゃ、しゃがんだまま…！？' : 'しゃがんで守っちゃえ…！', 1.8);
  updateEndlessTitle();
}
function toggleKeepLimit() {
  if (!jk || !jk.endless) return;
  jk.keepLimit = !jk.keepLimit;
  $('btn-keep-limit').classList.toggle('active', jk.keepLimit);
  if (jk.keepLimit) {
    jk.stamina = Math.min(jk.stamina, 14);
    jkSay('え、ずっと限界のまま…！？ あはははっ！', 2);
    showBannerJK('限界寸前キープ！');
  }
  updateEndlessTitle();
}

function endJanken() {
  if (!jk) return;
  clearTimeout(jk.to);
  jk = null;
  tickleLevel = 0;
  tkPose.guard = 'none';
  tkPose.facing = 'front';
  tkPose.crouch = false;
  tkPose.crouchK = 0;
  tkPose.breath = 0;
  tkPose.yankee = false;
  tkPose.chair = false;
  tkPose.holdHands = tkPose.holdFeet = false;
  updateChair();
  tkPose.exposed = false;
  tkPose.xpose = false;
  if (vrm) vrm.scene.rotation.y = mainBaseRotY;
  controls.enabled = true;
  document.body.classList.remove('in-game');
  for (const id of ['jk-hud', 'jk-hands', 'jk-reveal', 'tk-hud', 'endure-hud', 'jk-hint', 'tg-layer']) $(id).hidden = true;
  $('tg-layer').innerHTML = '';
  $('feather').hidden = true;
  selectMotion(MOTIONS[0]);
  resetCamera();
}

function renderJK() {
  if (!jk) return;
  $('jk-score').textContent = jk.endureEndless
    ? `♾️ くすぐられエンドレス　笑っちゃった ×${jk.laughOuts || 0}`
    : jk.endless
    ? `♾️ エンドレス　ギブアップ ×${jk.giveups || 0}`
    : `あなた ${jk.score[0]} - ${jk.score[1]} ${battleName(libCache.get(currentModelId), 'モデル')}`;
  $('jk-power').hidden = !!jk.endless;
  $('jk-power-fill').style.width = `${Math.min(100, jk.power)}%`;
  $('jk-power').classList.toggle('full', jk.power >= 100);
  $('jk-streak').textContent = jk.streak >= 2 ? `🔥${jk.streak}連勝` : '';
}

function showJKHands(on) {
  $('jk-hands').hidden = !on;
  $('jk-hands').querySelectorAll('button').forEach((b) => (b.disabled = !on));
}

// decide the model's next hand now, and sometimes get a 💡 hint about it
function enterPick() {
  jk.nextChoice = HANDS[Math.floor(Math.random() * 3)];
  const hintEl = $('jk-hint');
  hintEl.hidden = true;
  const chance = 0.18 + 0.12 * Math.min(3, jk.loseStreak);
  if (Math.random() < chance) {
    // usually right… but she might change her mind
    const shown = Math.random() < 0.85 ? jk.nextChoice : HANDS[Math.floor(Math.random() * 3)];
    hintEl.textContent = pickJ('hint').replace('{h}', `${shown.icon}${shown.label}`);
    hintEl.hidden = false;
    hintEl.classList.remove('show');
    void hintEl.offsetWidth;
    hintEl.classList.add('show');
    sfx.pop();
  }
}

function pickHand(id) {
  if (!jk || jk.phase !== 'pick') return;
  jk.phase = 'chant';
  showJKHands(false);
  $('jk-reveal').hidden = true;
  const mine = HANDS.find((h) => h.id === id);
  const theirs = jk.nextChoice || HANDS[Math.floor(Math.random() * 3)];
  $('jk-hint').hidden = true;
  selectMotion(JM.chant);
  const draw = jk.lastDraw;
  jkSay(draw ? 'あいこで…' : 'じゃん…けん…', 1);
  sfx.pop();
  jk.to = setTimeout(() => {
    if (!jk) return;
    jkHandShape = theirs.shape;
    forceMotion(JM.reveal);
    jkSay(draw ? 'しょ！' : 'ぽん！', 1);
    sfx.pop();
    const r = $('jk-reveal');
    const result = mine.id === theirs.id ? 'draw' : beats[mine.id] === theirs.id ? 'win' : 'lose';
    r.innerHTML = `<div class="jk-vs"><span>${mine.icon}<small>あなた</small></span><b>VS</b><span>${theirs.icon}<small>${battleName(libCache.get(currentModelId), 'モデル')}</small></span></div>
      <div class="jk-result ${result}">${result === 'draw' ? 'あいこ！' : result === 'win' ? 'かち！' : 'まけ…'}</div>`;
    r.hidden = false;
    jk.to = setTimeout(() => jankenResult(result), 1300);
  }, 950);
}

function jankenResult(result) {
  if (!jk) return;
  if (result === 'draw') {
    jk.lastDraw = true;
    jk.phase = 'pick';
    $('jk-reveal').hidden = true;
    selectMotion(JM.chant);
    jkSay(pickJ('draw'), 1.5);
    enterPick();
    showJKHands(true);
    return;
  }
  jk.lastDraw = false;
  jk.rounds++;
  $('jk-reveal').hidden = true;
  if (result === 'win') {
    jk.score[0]++;
    jk.streak++;
    jk.loseStreak = 0;
    const full = jk.power >= 100;
    jk.power = full ? 0 : Math.min(100, jk.power + 30 + 15 * (jk.streak - 1));
    jk.exposed = full;
    if (!full) {
      jk.crouchOn = false;
      applyTicklePose('normal');
      jk.facing = 0;
    }
    sfx.win();
    if (full) {
      // バンザイの刑: hands up, defenceless
      const poses = ['up', 'up', 'upOver', 'upBehind', 'crouchUp', 'x', 'i'];
      jk.crouchOn = false;
      applyTicklePose(poses[Math.floor(Math.random() * poses.length)]);
      jk.facing = ['up', 'crouchUp', 'upOver', 'upBehind'].includes(jk.pose) && Math.random() < 0.4 ? BACK_TURN : 0;
      tkPose.stage = 0;
      tkPose.level = 0.1;
      tkPose.variant = 'hold';
      tickleLevel = 0.1;
      forceMotion(JM.tickled);
      const key = jk.crouchOn ? 'crouchUp' : jk.xpose ? 'xStart' : jk.facing === BACK_TURN ? 'backExposed' : 'exposedStart';
      jkSay(pickJ(key), 2.4);
      showBannerJK(`${jk.facing === BACK_TURN ? '背中' : ''}${jk.crouchOn ? 'しゃがみ' : ''}${POSE_TITLES[jk.pose]}の刑！ 無防備！`);
    } else {
      selectMotion(JM.nervous);
      jkSay(jk.streak >= 2 ? `${jk.streak}連勝…！？うそでしょ～！` : pickJ('modelLose'), 2);
      showBannerJK(jk.streak >= 2 ? `${jk.streak}連勝！くすぐりの刑！` : 'くすぐりの刑！');
    }
    renderJK();
    jk.to = setTimeout(startTickle, full ? 2400 : 1600);
  } else {
    jk.streak = 0;
    jk.loseStreak++;
    jk.power = Math.min(100, jk.power + 10);
    jk.score[1]++;
    sfx.lose();
    selectMotion(MOTIONS.find((m) => m.id === 'banzai'));
    jkSay(pickJ('modelWin'), 2);
    showBannerJK('くすぐられの刑…！');
    jk.to = setTimeout(startEndure, 1600);
  }
  renderJK();
}

function showBannerJK(text) {
  const b = $('jk-banner');
  b.textContent = text;
  b.hidden = false;
  b.classList.remove('show');
  void b.offsetWidth;
  b.classList.add('show');
  clearTimeout(showBannerJK._t);
  showBannerJK._t = setTimeout(() => (b.hidden = true), 1500);
}

// ---- you won: tickle the model ----
// The model has 体力 (stamina): tickling drains it, guarding slowly restores it, 0 = give up.
// While tickling she sometimes guards (sides / hugging herself). Tickle an unguarded spot to
// break the guard — then she turns her back to escape and is open from behind for a while.
function startTickle(opts = {}) {
  if (!jk) return;
  jk.phase = 'tickle';
  jk.stamina = 100;
  jk.endless = !!opts.endless;
  jk.timer = jk.endless ? Infinity : jk.exposed ? 50 : 40;
  jk.lastLine = 0;
  jk.lastRub = 0;
  jk.nextVariant = 0;
  jk.guard = 'none';
  jk.guardUntil = 0;
  jk.nextGuard = performance.now() + 4000 + Math.random() * 2000;
  jk.breakMeter = 0;
  jk.turnUntil = 0;
  if (jk.facing == null) jk.facing = 0;
  if (jk.turnTarget == null) jk.turnTarget = jk.facing;
  if (jk.turnAmt == null) jk.turnAmt = 0;
  jk.lastBlockMsg = 0;
  tkPose.level = 0.1;
  tkPose.stage = 0;
  tkPose.variant = 'hold';
  tkPose.exposed = jk.exposed;
  tkPose.guard = 'none';
  tickleLevel = 0;
  tkPose.xpose = jk.xpose || false;
  tkPose.crouch = jk.pose === 'crouchUp';
  $('tk-title-text').textContent = jk.endless
    ? '♾️ くすぐりエンドレス'
    : jk.exposed
      ? `🙌 ${jk.facing === BACK_TURN ? '背中' : ''}${POSE_TITLES[jk.pose] || 'バンザイ'}の刑！`
      : '🪶 くすぐりの刑！';
  $('tk-endless').hidden = !jk.endless;
  if (jk.endless) updateEndlessTitle();
  tickleCamera(jk.cam || 'full');
  setTool(jk.tool || 'feather');
  controls.enabled = false;
  tkPose.variant = '';
  setTickleVariant('hold');
  $('tk-hud').hidden = false;
  setTkStatus('');
  $('tk-hint').hidden = false;
  clearTimeout(startTickle._t);
  startTickle._t = setTimeout(() => ($('tk-hint').hidden = true), 5000);
  renderTickle();
}

const stageFromStamina = () => stageOf(100 - jk.stamina);

// switch expression/pose variants with a smooth crossfade (bending forward eases in slowly)
const tickledVariants = {};
function setTickleVariant(v) {
  if (tkPose.variant === v && motion && motion.tkVariant === v) return;
  tkPose.variant = v;
  if (!tickledVariants[v]) {
    tickledVariants[v] = {
      id: `jk_tickled_${v}`,
      tkVariant: v,
      blendIn: v === 'doubleOver' ? 1.2 : v === 'pant' || v === 'iyaiya' ? 0.8 : v === 'yadayada' ? 0.5 : 0.6,
      fn(P, t) {
        P.tk = { ...tkPose, variant: v };
        JM.tickled.fn(P, t);
      },
    };
  }
  selectMotion(tickledVariants[v]);
}

// camera framing while tickling: 'full' | 'upper' | 'face'
function tickleCamera(mode) {
  if (!jk) return;
  jk.cam = mode;
  if (mode === 'full') {
    resetCamera();
    const lift = (hipsRest ? hipsRest.y : 0.9) * 0.22;
    camera.position.y += lift;
    controls.target.y += lift;
    camera.position.z += 0.35;
    controls.update();
  } else if (mode === 'face') {
    // face close-up, framed a little low so the gauge at the top doesn't cover it
    const head = vrm.humanoid.getNormalizedBoneNode('head');
    const hp = head ? head.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 1.4, 0);
    const t = hp.clone().add(new THREE.Vector3(0, 0.1, 0));
    controls.target.copy(t);
    camera.position.set(t.x, t.y, t.z + 1.45);
    controls.update();
  } else {
    jankenCamera(false);
    camera.position.y += 0.12;
    controls.target.y += 0.12;
    controls.update();
  }
  document.querySelectorAll('#tk-tools [data-tool]').forEach((c) => c.addEventListener('click', () => setTool(c.dataset.tool)));
document.querySelectorAll('#tk-cam [data-cam]').forEach((c) => c.classList.toggle('active', c.dataset.cam === mode));
}

function setTool(id) {
  if (!jk) return;
  jk.tool = id;
  $('feather').textContent = TOOLS[id].icon;
  document.querySelectorAll('#tk-tools [data-tool]').forEach((c) => c.classList.toggle('active', c.dataset.tool === id));
}

// a simple chair under her while seated (follows her turning)
let chairObj = null;
function updateChair() {
  const want = jk && jk.chairOn && (tkPose.crouchK || 0) > 0.05;
  if (chairObj && vrm && chairObj.parent !== vrm.scene) chairObj = null; // the model was replaced
  if (!want) {
    if (chairObj) {
      chairObj.parent && chairObj.parent.remove(chairObj);
      chairObj.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      chairObj = null;
    }
    return;
  }
  if (chairObj) return;
  const sc = (hipsRest ? hipsRest.y : 0.9) / 0.9;
  const seatH = (hipsRest ? hipsRest.y : 0.9) * 0.53;
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.7 });
  const cush = new THREE.MeshStandardMaterial({ color: 0xc04a5a, roughness: 0.9 });
  const g = new THREE.Group();
  const box = (w, h, d, x, y, z, m) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    g.add(mesh);
  };
  const w = 0.46 * sc;
  const d = 0.44 * sc;
  box(w, 0.05 * sc, d, 0, seatH - 0.07 * sc, 0, wood);
  box(w * 0.92, 0.04 * sc, d * 0.92, 0, seatH - 0.03 * sc, 0, cush);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04 * sc, seatH - 0.07 * sc, 0.04 * sc, (x * w) / 2.3, (seatH - 0.07 * sc) / 2, (z * d) / 2.3, wood);
  box(w, 0.5 * sc, 0.04 * sc, 0, seatH + 0.2 * sc, -d / 2, wood);
  // the chair sits under the hips, its back behind her (VRM 0.x rigs face the other way locally)
  const back = isVRM0() ? -1 : 1;
  g.scale.z = back;
  g.position.set(0, 0, -0.04 * sc * back);
  vrm.scene.add(g);
  chairObj = g;
}

function setTkStatus(text) {
  $('tk-status').textContent = text;
}

function blockedBy(zone) {
  if (jk.exposed) return false;
  if (performance.now() < (jk.spinUntil || 0)) return true;
  if (performance.now() < (jk.swatBlockUntil || 0)) return true;
  if (performance.now() < jk.turnUntil) return false; // escaping after a guard break: no guard
  if (jk.guard === 'crouch') return zone === 'feet' || zone === 'tummy';
  if (jk.guard === 'sides') return zone === 'sides' || zone === 'armpits';
  if (jk.guard === 'hug') return zone === 'sides' || zone === 'tummy' || zone === 'armpits';
  return false;
}

function startGuard(now, kind) {
  jk.guard = kind;
  tkPose.guard = kind;
  jk.guardUntil = now + 2800 + Math.random() * 2200;
  jk.breakMeter = 0;
  jkSay(pickJ('guard'), 1.4);
  setTkStatus(
    kind === 'sides' ? '🛡 わき腹をガード中！ ほかの所を狙え！'
      : kind === 'crouch' ? '🛡 しゃがんで足ガード！ わき腹・背中がガラあき！'
        : kind === 'face' ? '😣 顔を隠してガマン中！ 効き目半分…わき腹がガラあき！'
          : kind === 'swat' ? '✋ 払いのけ中！ 素早く場所を変えて狙え！'
            : '🛡 抱え込みガード中！ 足の裏がガラあき…？'
  );
  if (kind === 'crouch') jkSay(pickJ('crouchGuard'), 1.4);
  if (kind === 'face') jkSay(pickJ('faceGuard'), 1.4);
  if (kind === 'swat') jkSay(pickJ('swatGuard'), 1.4);
  floatText(innerWidth / 2, innerHeight * 0.45, 'GUARD', 'guard');
}

// くるっと回避: a quick full turn; tickles miss while spinning
function spinDodge(now) {
  jk.spinUntil = now + 1800;
  jk.spinStart = now;
  jkSay(pickJ('spin'), 1.4);
  sfx.dash();
  floatText(innerWidth / 2, innerHeight * 0.45, 'くるっ！', 'guard');
  jk.nextSpin = now + 7000 + Math.random() * 5000;
}

function endGuard(now) {
  jk.guard = 'none';
  tkPose.guard = 'none';
  jk.nextGuard = now + 3000 + Math.random() * 3500 - tkPose.stage * 400;
  if (performance.now() > jk.turnUntil) setTkStatus('');
}

function guardBreak(now) {
  showBannerJK('ガードブレイク！');
  jkSay(pickJ('guardBreak'), 1.4);
  sfx.win();
  jk.guard = 'none';
  tkPose.guard = 'hug';
  // she spins round to escape — her back and sides are open from behind
  if (jk.chairOn && jk.holdBody) {
    // she promised not to move: the guard drops but she stays put
    setTkStatus('ガードが崩れた！ チャンス！');
    return;
  }
  const side = jk.facing === BACK_TURN || Math.random() < 0.45;
  jk.turnTarget = side ? SIDE_TURN : BACK_TURN;
  jk.turnUntil = now + 4000 + Math.random() * 2000;
  setTkStatus(side ? '↪️ 横を向いた！ わき腹とわきの下を狙え！' : '↩️ うしろを向いた！ 背中とわき腹を狙え！');
  setTimeout(() => jk && jk.phase === 'tickle' && jkSay(pickJ(side ? 'sideTurn' : 'turnAway'), 1.4), 900);
}

function tickleZone(point) {
  const h = vrm.humanoid;
  const pos = (b) => {
    const n = h.getNormalizedBoneNode(b);
    return n ? n.getWorldPosition(new THREE.Vector3()) : null;
  };
  const sc = hipsRest ? hipsRest.y / 0.9 : 1;
  const inv = vrm.scene.matrixWorld.clone().invert();
  const L = (v) => v.clone().applyMatrix4(inv); // model-local coordinates
  const lp = L(point);
  const feet = ['leftFoot', 'rightFoot'].map(pos).filter(Boolean).map(L);
  const hips = pos('hips');
  const chest = pos('upperChest') || pos('chest') || pos('spine');
  const footY = feet.length ? Math.max(...feet.map((f) => f.y)) : 0.1 * sc;
  if (lp.y < footY + 0.06 * sc) return 'feet';
  if (jk && jk.exposed) {
    for (const b of ['leftUpperArm', 'rightUpperArm']) {
      const sh = pos(b);
      if (sh && sh.distanceTo(point) < 0.13 * sc) return 'armpits';
    }
  }
  if (hips && chest) {
    const lh = L(hips);
    const lc = L(chest);
    // the torso band from the hips to the chest; arms hugging the sides still count as "sides"
    if (lp.y > lh.y - 0.04 * sc && lp.y < lc.y + 0.02 * sc) {
      const off = Math.abs(lp.x - lh.x);
      if (off < 0.07 * sc) return jk && jk.turnAmt > 0.62 ? 'back' : 'tummy';
      if (off < 0.26 * sc) return 'sides';
    }
    if (lp.y >= lc.y + 0.02 * sc && Math.abs(lp.x - lh.x) > 0.2 * sc) return 'arms';
  }
  return null;
}

function tickleMove(x, y, dist) {
  if (!jk || jk.phase !== 'tickle') return;
  const f = $('feather');
  f.hidden = false;
  f.style.left = `${x}px`;
  f.style.top = `${y}px`;
  const hit = hitModel(x, y);
  if (!hit) return;
  const zone = tickleZone(hit.point);
  const now = performance.now();
  if (!zone) {
    $('tk-zone').textContent = '';
    if (now - jk.lastLine > 2500) {
      jk.lastLine = now;
      jkSay(pickJ('notThere'), 1.6);
    }
    return;
  }
  const z = ZONES[zone];
  const tool = TOOLS[jk.tool || 'feather'];
  // 払いのけ: she may swat your hand away
  if (jk.guard === 'swat' && !jk.exposed && now > (jk.swatBlockUntil || 0) && now > (jk.swatReady || 0) && Math.random() < 0.06) {
    jk.swatBlockUntil = now + 700;
    jk.swatReady = now + 1100;
    tkPose.swatK = 1;
    floatText(x, y - 20, 'パシッ！', 'counter');
    sfx.guard();
    if (now - jk.lastLine > 1500) {
      jk.lastLine = now;
      jkSay(pickJ('swatted'), 1.2);
    }
    return;
  }
  if (now < (jk.spinUntil || 0)) {
    if (now - jk.lastBlockMsg > 500) {
      jk.lastBlockMsg = now;
      floatText(x, y - 20, 'スカッ', 'miss');
    }
    return;
  }
  if (blockedBy(zone)) {
    $('tk-zone').textContent = `${z.label}（ガード中）`;
    if (now - jk.lastBlockMsg > 900) {
      jk.lastBlockMsg = now;
      floatText(x, y - 20, 'ガード！', 'guard');
    }
    if (now - jk.lastLine > 2200) {
      jk.lastLine = now;
      jkSay(pickJ('guarded'), 1.4);
    }
    return;
  }
  const behind = performance.now() < jk.turnUntil;
  let mul = z.mul * (jk.exposed ? 1.35 : 1) * (behind && !jk.exposed ? 1.4 : 1) * (tool.zone[zone] || 1);
  if (jk.guard === 'face' && !jk.exposed) mul *= 0.5; // hiding her face and enduring
  jk.stamina = Math.max(0, jk.stamina - dist * 0.009 * mul * tool.drain);
  jk.lastRub = now;
  // tickling an open spot while she guards breaks the guard
  if (jk.guard !== 'none') {
    jk.breakMeter += dist * 0.06 * z.mul * tool.brk * (jk.guard === 'face' && (zone === 'sides' || zone === 'armpits') ? 1.5 : 1);
    if (jk.breakMeter >= 100) guardBreak(now);
  }
  if (Math.random() < 0.25) floatText(x + (Math.random() - 0.5) * 40, y - 20, jk.tool === 'brush' ? 'ごしごし' : jk.tool === 'finger' ? 'こちょこちょ' : 'こちょ', 'kocho');
  const st = stageFromStamina();
  if (now - jk.lastLine > (st === 0 ? 2200 : 1500)) {
    jk.lastLine = now;
    const special =
      Math.random() < 0.18 ? `tool_${jk.tool || 'feather'}`
        : zone === 'feet' && st >= 1 && Math.random() < 0.5 ? 'feet'
        : zone === 'armpits' && st >= 1 && Math.random() < 0.6 ? 'armpits'
          : zone === 'back' && Math.random() < 0.6 ? 'back'
            : `stage${st}`;
    jkSay(pickJ(special), 1.5);
    if (st >= 1) sfx.laugh();
  }
  // same spot for a while: sometimes troubled / annoyed
  if (zone !== jk.spotZone || now - jk.lastRub > 600) {
    jk.spotZone = zone;
    jk.spotSince = now;
  } else if (now - jk.spotSince > 3000 && now > (jk.spotCooldown || 0)) {
    jk.spotCooldown = now + 4500;
    if (Math.random() < 0.55) {
      setTickleVariant(Math.random() < 0.5 ? 'annoyed' : 'troubledShut');
      jk.nextVariant = now + 2200;
      jkSay(pickJ('sameSpot'), 1.8);
      jk.lastLine = now;
    }
  }
  $('tk-zone').textContent = `${z.label}${z.mul >= 1.5 ? '（弱点！）' : ''}${behind && !jk.exposed ? '（うしろから！）' : ''}`;
  renderTickle();
  if (jk.keepLimit) jk.stamina = Math.max(3, jk.stamina);
  else if (jk.stamina <= 0) tickleEnd(true);
}

function renderTickle() {
  if (!jk) return;
  const fill = $('tk-fill');
  fill.style.width = `${jk.stamina}%`;
  fill.className = jk.stamina > 60 ? 'hi' : jk.stamina > 30 ? 'mid' : 'lo';
  $('tk-time').textContent = jk.endless ? `${Math.floor(jk.elapsed || 0)}秒` : `${Math.ceil(jk.timer)}秒`;
  const st = stageFromStamina();
  $('tk-stage').textContent = STAGE_NAMES[st];
  $('tk-stage').className = `st${st}`;
  $('tk-guard').hidden = jk.guard === 'none';
}

function tickleEnd(giveUp) {
  if (!jk || jk.phase !== 'tickle') return;
  jk.phase = 'after';
  $('feather').hidden = true;
  jk.guard = 'none';
  tkPose.guard = 'none';
  if (jk.endless && giveUp) {
    // endless: collapse, catch breath, then carry on
    jk.giveups = (jk.giveups || 0) + 1;
    tickleLevel = 1;
    forceMotion(JM.giveup);
    jkSay(pickJ('giveup'), 2.5);
    showBannerJK(`ギブアップ！ ×${jk.giveups}`);
    sfx.win();
    renderJK();
    jk.to = setTimeout(() => {
      if (!jk) return;
      jkSay(pickJ('endlessUp'), 2.2);
      const keepPose = jk.pose || 'normal';
      applyTicklePose(keepPose);
      startTickle({ endless: true });
    }, 3200);
    return;
  }
  controls.enabled = true;
  $('tk-hud').hidden = true;
  jk.crouchOn = false;
  jk.yankeeOn = false;
  applyTicklePose('normal');
  jk.facing = 0;
  jk.turnTarget = 0;
  tkPose.crouch = false;
  if (giveUp) {
    tickleLevel = 1;
    forceMotion(JM.giveup);
    jkSay(pickJ('giveup'), 2.5);
    showBannerJK('ギブアップ！');
    sfx.win();
    if (aff.enabled) aff.add(2);
  } else {
    tickleLevel = 0;
    tkPose.variant = 'pant';
    selectMotion(MOTIONS[0]);
    jkSay(pickJ('survived'), 2.5);
    showBannerJK('時間切れ…');
  }
  jk.to = setTimeout(nextJanken, 3000);
}

// ---- the model won: it tickles you — block her hands! ----
// Hands pop up around the screen with a shrinking ring: tap them before the ring closes to
// block. Miss one and your laugh gauge rises. ❓ feints must be left alone. 5 blocks in a
// row = 反撃 (tickle her back for a moment). Survive until time's up without the gauge filling.
const TG_PARTS = ['わき！', 'おなか！', '足の裏！', 'わき腹！', '首すじ！'];
function startEndure() {
  if (!jk) return;
  jk.phase = 'endure';
  jk.laugh = 0;
  const ls = Math.max(1, jk.loseStreak);
  jk.timer = jk.endureEndless ? Infinity : 10 + Math.min(4, ls - 1);
  jk.lastLine = 0;
  jk.nextTkr = 0;
  jk.nextTarget = performance.now() + 900;
  jk.blockStreak = 0;
  jk.blocks = 0;
  jk.hits = 0;
  jk.targets = [];
  tkrPose.level = Math.min(1, 0.3 + 0.2 * jk.loseStreak);
  tkrPose.variant = 'grin';
  jankenCamera(true);
  forceMotion(JM.tickler);
  $('endure-hud').hidden = false;
  $('tg-layer').hidden = false;
  renderEndure();
}

function renderEndure() {
  if (!jk) return;
  $('en-fill').style.width = `${Math.min(100, jk.laugh)}%`;
  if (jk.endureEndless) {
    const sec = Math.floor(jk.elapsed || 0);
    $('en-time').textContent = `♾️ ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}　Lv.${jk.loseStreak}`;
  } else $('en-time').textContent = Math.ceil(jk.timer);
  $('en-sec').hidden = !!jk.endureEndless;
  $('en-streak').textContent = jk.blockStreak >= 2 ? `🛡×${jk.blockStreak}${jk.blockStreak >= 4 ? '（あと1で反撃！）' : ''}` : '';
}

function spawnTarget() {
  const ls = Math.max(1, jk.loseStreak);
  const feint = Math.random() < Math.min(0.35, 0.12 + 0.06 * ls);
  const life = Math.max(0.75, 1.35 - 0.12 * (ls - 1)) * (0.9 + Math.random() * 0.2);
  const el = document.createElement('button');
  el.className = 'tg' + (feint ? ' feint' : '');
  el.innerHTML = `<i></i><span>${feint ? '❓' : '🤚'}</span><b>${feint ? 'フェイント' : TG_PARTS[Math.floor(Math.random() * TG_PARTS.length)]}</b>`;
  const x = 60 + Math.random() * (innerWidth - 120);
  const y = innerHeight * 0.28 + Math.random() * innerHeight * 0.5;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.setProperty('--life', `${life}s`);
  const t = { el, feint, born: performance.now(), life: life * 1000, done: false };
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    tapTarget(t);
  });
  $('tg-layer').append(el);
  jk.targets.push(t);
}

function removeTarget(t, cls) {
  t.done = true;
  t.el.classList.add(cls);
  setTimeout(() => t.el.remove(), 350);
}

function tapTarget(t) {
  if (!jk || jk.phase !== 'endure' || t.done) return;
  const r = t.el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  if (t.feint) {
    // fell for it
    removeTarget(t, 'fooled');
    jk.laugh = Math.min(100, jk.laugh + 10);
    jk.blockStreak = 0;
    floatText(cx, cy - 30, 'ひっかかった！', 'counter');
    jkSay('ひっかかった～♪ こちょこちょ～！', 1.4);
    tickledFx();
  } else {
    removeTarget(t, 'blocked');
    jk.blocks++;
    jk.blockStreak++;
    floatText(cx, cy - 30, 'ガード！', 'guard');
    sfx.guard();
    if (jk.blockStreak >= 5) counterTickle();
    else if (Math.random() < 0.3) jkSay(['むぅ～！', 'あっ、ガードされた！', 'やるね～'][Math.floor(Math.random() * 3)], 1.1);
  }
  renderEndure();
  if (jk.laugh >= 100) endureEnd(false);
}

function tickledFx() {
  document.body.classList.remove('being-tickled');
  void document.body.offsetWidth;
  document.body.classList.add('being-tickled');
  clearTimeout(tickledFx._t);
  tickledFx._t = setTimeout(() => document.body.classList.remove('being-tickled'), 600);
  sfx.laugh();
}

// 5 blocks in a row: tickle her back for a moment
function counterTickle() {
  jk.blockStreak = 0;
  jk.laugh = Math.max(0, jk.laugh - 15);
  showBannerJK('反撃！こちょこちょ返し！');
  sfx.win();
  jkSay(['きゃっ！？は、反撃～！？あはは！', 'ひゃっ、ずるい～！あははっ'][Math.floor(Math.random() * 2)], 1.6);
  tkPose.variant = 'laughUp';
  tkPose.stage = 2;
  tkPose.level = 0.8;
  tkPose.exposed = false;
  tkPose.guard = 'none';
  forceMotion(JM.tickled);
  jk.counterUntil = performance.now() + 1600;
}

function endureTap() {}

// endless: laughing out doesn't end it — a short breather, then she carries on
function endureLaughOut() {
  jk.laughOuts++;
  jk.laugh = 35;
  jk.blockStreak = 0;
  for (const t of jk.targets) t.el.remove();
  jk.targets = [];
  jk.nextTarget = performance.now() + 2600;
  jk.counterUntil = 0;
  showBannerJK(`笑っちゃった… ×${jk.laughOuts}`);
  sfx.lose();
  tickledFx();
  jkSay(pickJ('youLaughedAgain'), 2.2);
  tkrPose.variant = 'proud';
  renderJK();
}

function endureEnd(ok) {
  if (!jk || jk.phase !== 'endure') return;
  if (jk.endureEndless && !ok) return endureLaughOut();
  jk.phase = 'after';
  $('endure-hud').hidden = true;
  for (const t of jk.targets) t.el.remove();
  jk.targets = [];
  $('tg-layer').hidden = true;
  document.body.classList.remove('being-tickled');
  resetCamera();
  if (ok) {
    selectMotion(MOTIONS.find((m) => m.id === 'shrug'));
    jkSay(pickJ('youEndured'), 2.5);
    showBannerJK(`耐えきった！ ガード${jk.blocks}回`);
    sfx.win();
  } else {
    selectMotion(MOTIONS.find((m) => m.id === 'peace'));
    jkSay(pickJ('youLost'), 2.5);
    showBannerJK('笑っちゃった…');
    sfx.lose();
  }
  if (aff.enabled) aff.add(1);
  jk.to = setTimeout(nextJanken, 3000);
}

function nextJanken() {
  if (!jk) return;
  jk.turnAmt = 0;
  jk.turnTarget = 0;
  vrm.scene.rotation.y = mainBaseRotY;
  jk.phase = 'pick';
  tickleLevel = 0;
  jankenCamera();
  selectMotion(JM.chant);
  jkSay(jk.loseStreak >= 2 ? 'ふふっ、次もわたしが勝っちゃうよ～？' : 'もう一回！じゃんけん…', 1.8);
  enterPick();
  showJKHands(true);
}

function updateJanken(dt) {
  if (!jk) return;
  const now = performance.now();
  if (jk.phase === 'tickle') {
    jk.timer -= dt;
    jk.elapsed = (jk.elapsed || 0) + dt;
    const rubbing = now - jk.lastRub < 250;
    // guard AI (not while defenceless)
    if (!jk.exposed) {
      if (jk.guard === 'none' && now > jk.turnUntil && now > jk.nextGuard) {
        const pGuard = 0.5 + tkPose.stage * 0.12;
        const r = Math.random();
        const handsFree = !(jk.chairOn && jk.holdHands);
        const bodyFree = !(jk.chairOn && jk.holdBody);
        let kind = r < 0.25 ? 'sides' : r < 0.45 ? 'hug' : r < 0.6 ? 'crouch' : r < 0.8 ? 'face' : 'swat';
        if (kind === 'crouch' && (jk.chairOn || jk.yankeeOn)) kind = 'hug';
        if (bodyFree && jk.stamina < 70 && now > (jk.nextSpin || 0) && Math.random() < 0.25) spinDodge(now);
        else if (handsFree && Math.random() < pGuard) startGuard(now, kind);
        else jk.nextGuard = now + 2500 + Math.random() * 2500;
      } else if (jk.guard !== 'none' && now > jk.guardUntil) endGuard(now);
      if (jk.turnUntil && now > jk.turnUntil) {
        jk.turnUntil = 0;
        jk.turnTarget = jk.facing || 0;
        tkPose.guard = 'none';
        setTkStatus('');
        jk.nextGuard = now + 2500;
      }
    }
    // turning around
    const tgt = now < jk.turnUntil ? jk.turnTarget : jk.facing || 0;
    jk.turnAmt += (tgt - jk.turnAmt) * Math.min(1, dt * 2.5);
    const spinP = now < (jk.spinUntil || 0) ? (now - jk.spinStart) / 1800 : 0;
    updateChair();
    vrm.scene.rotation.y = mainBaseRotY + Math.PI * jk.turnAmt + Math.PI * 2 * smoothstep(spinP);
    if (tkPose.swatK) tkPose.swatK = Math.max(0, tkPose.swatK - dt * 3);
    tkPose.facing = jk.turnAmt > 0.62 ? 'back' : jk.turnAmt > 0.25 ? 'side' : 'front';
    // stamina: recovers while guarding or resting
    if (!rubbing) {
      const rec = jk.guard !== 'none' ? 3.0 : now < jk.turnUntil ? 0.5 : now - jk.lastRub > 1200 ? 2.2 : 0.6;
      jk.stamina = Math.min(100, jk.stamina + dt * rec);
    } else if (jk.guard !== 'none') jk.stamina = Math.min(100, jk.stamina + dt * 1.0);
    if (jk.keepLimit) jk.stamina = Math.min(14, Math.max(3, jk.stamina));
    // heavy breathing as stamina runs low
    tkPose.breath = Math.max(0, Math.min(1, (55 - jk.stamina) / 45));
    if (tkPose.breath > 0.25 && now > (jk.nextBreath || 0)) {
      jk.nextBreath = now + (1700 - tkPose.breath * 600) * (0.85 + Math.random() * 0.3);
      const hp = headScreenPos();
      if (hp) floatText(hp.x + (Math.random() - 0.5) * 30, hp.y + 55, Math.random() < 0.5 ? 'はぁ…' : '💨', 'breathTxt');
      sfx.breath(tkPose.breath);
    }
    // sink into / rise from a crouch slowly
    const ckTarget = tkPose.crouch || tkPose.guard === 'crouch' ? 1 : 0;
    tkPose.crouchK = (tkPose.crouchK || 0) + (ckTarget - (tkPose.crouchK || 0)) * Math.min(1, dt * 1.6);
    const st = stageFromStamina();
    const target = rubbing ? 0.3 + 0.7 * ((100 - jk.stamina) / 100) : 0.12 + 0.2 * ((100 - jk.stamina) / 100);
    tkPose.level += (target - tkPose.level) * Math.min(1, dt * (rubbing ? 1.0 : 0.8));
    tickleLevel = tkPose.level;
    if (st !== tkPose.stage) {
      if (st > tkPose.stage) {
        showBannerJK(STAGE_NAMES[st]);
        jkSay(pickJ(`stage${st}`), 1.6);
        jk.lastLine = now;
        if (st >= 2) sfx.laugh();
      } else if (jk.guard !== 'none') jkSay(pickJ('recover'), 1.4);
      tkPose.stage = st;
      jk.nextVariant = 0;
    }
    const restVariant = st >= 1 ? 'pant' : 'lookAway';
    if (!rubbing && now - jk.lastRub > 1200) {
      setTickleVariant(restVariant);
      // catching her breath while you're not getting her
      if (now - jk.lastLine > 2600) {
        jk.lastLine = now;
        jkSay(pickJ(jk.stamina < 100 ? 'breath' : 'notTickled'), 1.6);
      }
    } else if (now > jk.nextVariant) {
      const low = jk.stamina < 25;
      const list = low ? ['yadayada', 'yadayada', 'iyaiya', 'iyaiya', 'hysteric', 'laughUp'] : STAGE_VARIANTS[st];
      const nv = list[Math.floor(Math.random() * list.length)];
      setTickleVariant(nv);
      if (nv === 'yadayada' && now - jk.lastLine > 700) {
        jk.lastLine = now;
        jkSay(pickJ('yada'), 1.6);
      }
      jk.nextVariant = now + 2200 + Math.random() * 1800;
    }
    renderTickle();
    if (jk.timer <= 0) tickleEnd(false);
  } else if (jk.phase === 'endure') {
    jk.timer -= dt;
    if (jk.endureEndless) {
      jk.elapsed += dt;
      const lv = Math.min(6, 1 + Math.floor(jk.elapsed / 25));
      if (lv > jk.loseStreak) {
        jk.loseStreak = lv;
        tkrPose.level = Math.min(1, 0.3 + 0.2 * lv);
        showBannerJK(`Lv.${lv} こちょこちょ加速！`);
      }
    }
    // counter-tickle finished: back to tickling you
    if (jk.counterUntil && now > jk.counterUntil) {
      jk.counterUntil = 0;
      forceMotion(JM.tickler);
    }
    // spawn hands
    if (now > jk.nextTarget && !jk.counterUntil) {
      spawnTarget();
      const ls = Math.max(1, jk.loseStreak);
      jk.nextTarget = now + Math.max(420, 950 - 90 * (ls - 1)) * (0.75 + Math.random() * 0.5);
    }
    // rings that closed on you
    for (const t of jk.targets) {
      if (t.done || now - t.born < t.life) continue;
      if (t.feint) removeTarget(t, 'gone');
      else {
        removeTarget(t, 'missed');
        jk.laugh = Math.min(100, jk.laugh + 16);
        jk.hits++;
        jk.blockStreak = 0;
        const r = t.el.getBoundingClientRect();
        floatText(r.left + r.width / 2, r.top, 'こちょこちょ！', 'kocho');
        tickledFx();
      }
    }
    jk.targets = jk.targets.filter((t) => !t.done || t.el.isConnected);
    if (jk.laugh < 100) jk.laugh = Math.max(0, jk.laugh - dt * 2); // a full gauge must not decay before the check below
    if (now > jk.nextTkr && !jk.counterUntil) {
      const ls = jk.loseStreak;
      const list = ls >= 3 ? ['tease', 'mischief', 'sneak', 'proud', 'laugh', 'tease'] : ls === 2 ? ['grin', 'tease', 'laugh', 'mischief'] : ['grin', 'laugh'];
      tkrPose.variant = list[Math.floor(Math.random() * list.length)];
      jk.nextTkr = now + 1800 + Math.random() * 1200;
    }
    if (now - jk.lastLine > 2600 && !jk.counterUntil) {
      jk.lastLine = now;
      const ls = jk.loseStreak;
      jkSay(pickJ(ls >= 3 ? 'tickleYou3' : ls === 2 ? 'tickleYou2' : 'tickleYou'), 1.8);
    }
    renderEndure();
    if (jk.laugh >= 100) endureEnd(false);
    else if (jk.timer <= 0) endureEnd(true);
  }
}

HANDS.forEach((h) => {
  const b = document.createElement('button');
  b.innerHTML = `${h.icon}<span>${h.label}</span>`;
  b.addEventListener('click', () => pickHand(h.id));
  $('jk-hands').append(b);
});
$('btn-jk-quit').addEventListener('click', endJanken);
$('btn-play-janken').addEventListener('click', () => canTickleGame() && startJanken());
$('btn-play-endless').addEventListener('click', () => canTickleGame() && startEndless());
$('btn-play-endure-endless').addEventListener('click', () => canTickleGame() && startEndureEndless());
document.querySelectorAll('#tk-cam [data-cam]').forEach((c) => c.addEventListener('click', () => tickleCamera(c.dataset.cam)));
$('btn-keep-limit').addEventListener('click', toggleKeepLimit);
$('btn-crouch').addEventListener('click', toggleCrouch);
$('btn-yankee').addEventListener('click', toggleYankee);
$('btn-chair').addEventListener('click', toggleChair);
for (const k of ['holdHands', 'holdFeet', 'holdBody']) $(`btn-${k}`).addEventListener('click', () => toggleRule(k));
document.querySelectorAll('#tk-endless [data-pose]').forEach((c) => c.addEventListener('click', () => setEndlessPose(c.dataset.pose)));
document.querySelectorAll('#tk-endless [data-facing]').forEach((c) => c.addEventListener('click', () => setEndlessFacing({ front: 0, side: SIDE_TURN, back: BACK_TURN }[c.dataset.facing])));
$('btn-play-battle').addEventListener('click', () => {
  panels.forEach((p) => (p.hidden = true));
  if (partner.vrm) openDuoPanel();
  else {
    libPickPartner = true;
    showLibrary([], '⚔️ 対戦相手にするモデルをタップしてください');
  }
});
// ---------- 🔫 ガンアクション ----------
let shooterAutoStage = false;
const shooter = new Shooter({
  scene,
  camera,
  controls,
  fx: fx3,
  vrm: () => vrm,
  partnerVrm: () => partner.vrm,
  hipsY: () => (hipsRest ? hipsRest.y : 0.9),
  baseRotY: () => mainBaseRotY,
  setMotion: (m) => forceMotion(m),
  react: (kind, dur) => (reaction = { fn: REACTIONS[kind], t: 0, dur }),
  playerName: () => battleName(libCache.get(currentModelId), 'あなた'),
  stages: () => STAGES.filter((st) => !st.room),
  libraryRecs: async () => (await listModels()).map((r) => ({ id: r.id, title: r.title || r.fileName || '(無題)', thumb: thumbUrl(r) })),
  loadBoss: async (id) => {
    const rec = libCache.get(id) || (await listModels()).find((r) => r.id === id);
    const buf = await getModelData(id);
    if (!buf) throw new Error('model data not found');
    const p = new Partner(scene);
    await p.load(loader, buf, rec, camera);
    return p;
  },
  motion: (id) =>
    [...MOTIONS, ...ACTION_MOTIONS, ...Object.values(BATTLE_MOTIONS), ...Object.values(FG)].find((m) => m && m.id === id) || MOTIONS[0],
  // おさんぽの「その場で」から始めたら、いまの背景と、その場の障害物のまま
  obstacles: () => (anchor.on && stroll.g ? stroll.anchoredBoxes() : null),
  prepareStage: (id) => {
    if (anchor.on && currentStage !== 'none') {
      shooterAutoStage = false;
      return;
    }
    shooterAutoStage = currentStage;
    let pickId = id;
    if (!pickId || pickId === 'random' || !STAGES.some((st) => st.id === pickId)) {
      const pool = STAGES.filter((st) => st.id !== 'none' && !st.room);
      pickId = pool[Math.floor(Math.random() * pool.length)].id;
    }
    setStage(pickId, false);
  },
  // with a map from the host game, the stage's own floor and props near the arena are hidden (its far skyline and sky stay)
  clearStageNear: (r) => {
    if (!stageObj) return;
    const bx = new THREE.Box3();
    for (const ch of stageObj.group.children) {
      bx.setFromObject(ch);
      if (bx.isEmpty()) continue;
      const nx = Math.max(bx.min.x, Math.min(0, bx.max.x)),
        nz = Math.max(bx.min.z, Math.min(0, bx.max.z));
      if (Math.hypot(nx, nz) < r + 3 && bx.max.y < 40) ch.visible = false;
    }
  },
  restoreStage: () => {
    if (shooterAutoStage !== false) setStage(shooterAutoStage, false);
    shooterAutoStage = false;
  },
  onExit: () => {
    reaction = null;
    if (partner.vrm) applyDuoLayout();
    frameModel();
    selectMotion(MOTIONS[0]);
  },
});
// ---------- 🚶 おさんぽ ----------
// おさんぽが基本：モデルを開いたら、おさんぽから始める（設定で切りかえ。ほかのページに埋めこまれているときはしない）
function strollIsBase() {
  try {
    return localStorage.getItem('vrmviewer.strollBase') !== '0';
  } catch {
    return true;
  }
}
function autoStroll() {
  if (window.self !== window.top || !strollIsBase()) return;
  setTimeout(() => {
    if (!vrm || jk || battle || shooter.active || stealth.active || brawler.active || vrmaAction) return;
    if (stroll.active) stroll.stop(true);
    else if (stroll.suspended) stroll.stop(true);
    if (!currentStage || currentStage === 'none') setStage('sunset');
    stroll.start();
  }, 400);
}
const stroll = new Stroll({
  scene,
  camera,
  controls,
  vrm: () => vrm,
  partnerVrm: () => partner.vrm,
  hipsY: () => (hipsRest ? hipsRest.y : 0.9),
  baseRotY: () => mainBaseRotY,
  setMotion: (m) => forceMotion(m),
  motion: (id) => [...MOTIONS, ...ACTION_MOTIONS].find((m) => m && m.id === id) || null,
  stageId: () => currentStage,
  stageLabel: () => (STAGES.find((st) => st.id === currentStage) || {}).label || '',
  hideStage: (on) => {
    if (stageObj) stageObj.group.visible = !on;
  },
  setStage: (id) => setStage(id),
  stages: () => STAGES,
  setAnchor,
  openPanel: (k) => {
    const p = $(`${k}-panel`);
    if (p && p.hidden) togglePanel(p);
  },
  // 「その場で」へ：ふつうのビューアの状態にもどす（背景はずらしてある）
  onSuspend: () => {
    reaction = null;
    applyDuoLayout();
    frameModel();
    selectMotion(MOTIONS[0]);
  },
  // おさんぽへもどる前に：遊んでいるゲームがあれば、もどれない
  beforeResume: () => {
    if (jk || battle || shooter.active || stealth.active || brawler.active) {
      setStatus('いまのゲームを終えてから、おさんぽにもどってね', true);
      return false;
    }
    if (vrmaAction) stopVRMA();
    panels.forEach((p) => (p.hidden = true));
    setStatus('');
    return true;
  },
  onExit: () => {
    reaction = null;
    if (partner.vrm) applyDuoLayout();
    frameModel();
    selectMotion(MOTIONS[0]);
  },
});
strollRef = stroll;
$('opt-stroll-base').checked = strollIsBase();
$('opt-stroll-base').addEventListener('change', (e) => {
  try {
    localStorage.setItem('vrmviewer.strollBase', e.target.checked ? '1' : '0');
  } catch {
    /* ignore */
  }
});
let stealthPrevStage = null;
const stealth = new Stealth({
  scene,
  camera,
  controls,
  grid,
  fx: fx3,
  vrm: () => vrm,
  partnerVrm: () => partner.vrm,
  hipsY: () => (hipsRest ? hipsRest.y : 0.9),
  baseRotY: () => mainBaseRotY,
  setMotion: (m) => forceMotion(m),
  react: (kind, dur) => (reaction = { fn: REACTIONS[kind], t: 0, dur }),
  playerName: () => battleName(libCache.get(currentModelId), 'あなた'),
  libraryRecs: async () => (await listModels()).map((r) => ({ id: r.id, title: r.title || r.fileName || '(無題)', thumb: thumbUrl(r) })),
  loadModel: async (id) => {
    const rec = libCache.get(id) || (await listModels()).find((r) => r.id === id);
    const buf = await getModelData(id);
    if (!buf) throw new Error('model data not found');
    const p = new Partner(scene);
    await p.load(loader, buf, rec, camera);
    return p;
  },
  motion: (id) =>
    [...MOTIONS, ...ACTION_MOTIONS, ...Object.values(BATTLE_MOTIONS), ...Object.values(FG)].find((m) => m && m.id === id) || MOTIONS[0],
  beforeStart: () => {
    if (stealthPrevStage === null) stealthPrevStage = currentStage;
    if (currentStage !== 'none') setStage('none', false);
  },
  onExit: () => {
    reaction = null;
    if (stealthPrevStage && stealthPrevStage !== 'none') setStage(stealthPrevStage, false);
    stealthPrevStage = null;
    if (partner.vrm) applyDuoLayout();
    frameModel();
    selectMotion(MOTIONS[0]);
  },
});
let brawlPrevStage = null;
const brawler = new Brawler({
  scene,
  camera,
  controls,
  grid,
  fx: fx3,
  vrm: () => vrm,
  partnerVrm: () => partner.vrm,
  hipsY: () => (hipsRest ? hipsRest.y : 0.9),
  baseRotY: () => mainBaseRotY,
  setMotion: (m) => forceMotion(m),
  react: (kind, dur) => (reaction = { fn: REACTIONS[kind], t: 0, dur }),
  playerName: () => battleName(libCache.get(currentModelId), 'あなた'),
  setOrientation: (mode) => {
    try {
      if (bridge && bridge.setOrientation) bridge.setOrientation(mode);
    } catch {
      /* ignore */
    }
  },
  libraryRecs: async () => (await listModels()).map((r) => ({ id: r.id, title: r.title || r.fileName || '(無題)', thumb: thumbUrl(r) })),
  loadModel: async (id) => {
    const rec = libCache.get(id) || (await listModels()).find((r) => r.id === id);
    const buf = await getModelData(id);
    if (!buf) throw new Error('model data not found');
    const p = new Partner(scene);
    await p.load(loader, buf, rec, camera);
    return p;
  },
  onExit: () => {
    reaction = null;
    if (brawlPrevStage && brawlPrevStage !== 'none') setStage(brawlPrevStage, false);
    brawlPrevStage = null;
    vrm && (vrm.scene.visible = true);
    if (partner.vrm) applyDuoLayout();
    frameModel();
    selectMotion(MOTIONS[0]);
  },
});
$('btn-play-brawl').addEventListener('click', () => {
  if (!vrm) return setStatus('先にモデルを開いてください', true);
  if (vrmaAction) stopVRMA();
  panels.forEach((p) => (p.hidden = true));
  if (brawlPrevStage === null) brawlPrevStage = currentStage;
  if (currentStage !== 'none') setStage('none', false);
  brawler.openSetup();
});

$('btn-play-stealth').addEventListener('click', () => {
  if (!vrm) return setStatus('先にモデルを開いてください', true);
  if (vrmaAction) stopVRMA();
  panels.forEach((p) => (p.hidden = true));
  stealth.openSetup();
});

$('btn-play-shooter').addEventListener('click', () => {
  if (!vrm) return setStatus('先にモデルを開いてください', true);
  if (vrmaAction) stopVRMA();
  panels.forEach((p) => (p.hidden = true));
  shooter.openSetup();
});

$('btn-play-stroll').addEventListener('click', () => {
  if (!vrm) return setStatus('先にモデルを開いてください', true);
  if (vrmaAction) stopVRMA();
  if (jk) return setStatus('いまのゲームを終えてから、おさんぽしてね', true);
  panels.forEach((p) => (p.hidden = true));
  if (stroll.suspended) return stroll.resume();
  // 背景が「なし」なら、夕焼け屋上へ
  if (!currentStage || currentStage === 'none') setStage('sunset');
  stroll.start();
});

$('btn-play-view').addEventListener('click', () => {
  resetCamera();
  $('game-panel').hidden = true;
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

let tickleDrag = null;
canvas.addEventListener('pointerdown', (e) => {
  if (jk && jk.phase === 'tickle') {
    tickleDrag = { x: e.clientX, y: e.clientY };
    tickleMove(e.clientX, e.clientY, 25);
    return;
  }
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
  if (tickleDrag) {
    const d = Math.hypot(e.clientX - tickleDrag.x, e.clientY - tickleDrag.y);
    tickleDrag = { x: e.clientX, y: e.clientY };
    tickleMove(e.clientX, e.clientY, d);
    return;
  }
  if (!petting) return;
  const d = Math.hypot(e.clientX - petting.lastX, e.clientY - petting.lastY);
  petting.lastX = e.clientX;
  petting.lastY = e.clientY;
  petting.total += d;
  if (petting.total > 12) aff.onPetMove(d, e.clientX, e.clientY);
});
const endPointer = (e) => {
  if (tickleDrag) {
    tickleDrag = null;
    $('feather').hidden = true;
    return;
  }
  if (jk) return;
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
  else (kind === 'vrma' ? fileVrma : kind === 'audio' ? $('file-audio') : fileVrm).click();
}

// ---------- 🔊 custom sound effects ----------
const sfxBank = new SfxBank();
sfxBank.init();
function openSfxPanel() {
  sfxBank.render($('sfx-list'), () => pickFile('audio'));
  $('sfx-panel').hidden = false;
}
async function loadAudio(url, name) {
  const slot = sfxBank.picking;
  if (!slot) return;
  sfxBank.picking = null;
  try {
    const res = await fetch(url);
    const data = await res.arrayBuffer();
    const u8 = new Uint8Array(data, 0, 4);
    if (slot === 'pack' || (u8[0] === 0x50 && u8[1] === 0x4b)) {
      setStatus('素材パックを読み込み中…');
      const done = await sfxBank.importPack(data, (name || 'pack').replace(/\.zip$/i, ''));
      sfxBank.render($('sfx-list'), () => pickFile('audio'));
      sfxBank.preview('heavy');
      setStatus(`素材パックから ${done.length} 種類の効果音を設定しました`);
      return;
    }
    if (data.byteLength > 3 * 1024 * 1024) throw new Error('ファイルが大きすぎます（3MBまで）');
    await sfxBank.setFromData(slot, data, name || '音声ファイル');
    sfxBank.render($('sfx-list'), () => pickFile('audio'));
    sfxBank.preview(slot);
    setStatus(`効果音を設定しました：${name || ''}`);
  } catch (e) {
    console.error(e);
    setStatus('効果音を読み込めませんでした：' + (e.message || e), true);
  }
}
$('file-audio').addEventListener('change', () => {
  const f = $('file-audio').files[0];
  if (f) loadAudio(URL.createObjectURL(f), f.name);
  $('file-audio').value = '';
});
$('btn-sfx').addEventListener('click', openSfxPanel);
$('sfx-pack').addEventListener('click', () => {
  sfxBank.picking = 'pack';
  pickFile('audio');
});
$('bs-sfx').addEventListener('click', openSfxPanel);
$('sfx-close').addEventListener('click', () => ($('sfx-panel').hidden = true));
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
$('opt-mouth-max').addEventListener('input', (e) => setFaceAdj({ mouthMax: parseInt(e.target.value, 10) / 100 }));
document.querySelectorAll('#eye-mode .chip').forEach((c) => c.addEventListener('click', () => setFaceAdj({ eyeMode: c.dataset.eye })));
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
  loadAudio: (url, name) => loadAudio(url, name || ''),
  setStatus,
  // for testing
  _shooter: () => shooter,
  _stroll: () => stroll,
  _partnerBuf: async (buf) => {
    await partner.load(loader, buf, { id: 't-partner', unsaved: true, title: 'あいて', fileName: 'p.vrm' }, camera);
    partner.setMotion(MOTIONS[0]);
    applyDuoLayout();
  },
  _stealth: () => stealth,
  _brawler: () => brawler,
  _select: (id) => selectMotion(MOTIONS.find((m) => m.id === id)),
  _motions: MOTIONS,
  _battle: () => battle,
  _cpuAttack: (k) => attack(1, k),
  _attack: (k) => attack(0, k),
  _jk: () => jk,
  _tk: tkPose,
  _forceJ: (id) => forceMotion(JANKEN_MOTIONS[id]),
  _tkr: tkrPose,
  _pose: () => { const P = buildPose(motion, motionTime); return JSON.stringify({ id: motion.id, head: P.rot.get('head'), neck: P.rot.get('neck'), spine: P.rot.get('spine') }); },
  _cam: () => ({ camera, controls }),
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

// ---------- 🌟 埋め込みモード（ほしいろリコールから呼ばれる） ----------
// ?embed=1 で開くと、ツールバーなどを隠して「親ページから渡された VRM でミニゲームを1回遊ぶ」画面になる。
// 親は同じオリジンなので window.viewer.embed を直接呼ぶ。終わると parent に {hiv:'exit', kind, win} を送る。
(() => {
  let q = null;
  try {
    q = new URLSearchParams(location.search).get('embed');
  } catch {
    q = null;
  }
  if (!q) return;
  startupHandled = true;
  document.body.classList.add('embed');
  const st = document.createElement('style');
  st.textContent =
    'body.embed #toolbar,body.embed #empty,body.embed #aff-gauge,body.embed #btn-duo,body.embed #btn-stage-sit,body.embed .panel,' +
    'body.embed #sh-next,body.embed #bs-next,body.embed #st-next,body.embed #sh-r-setup,body.embed #btn-battle-again{display:none!important}' +
    '#hi-cap{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);width:min(92vw,680px);background:rgba(20,14,40,.86);color:#fff;border:1px solid rgba(255,170,205,.7);' +
    'border-radius:12px;padding:12px 16px 14px;font:600 16px/1.6 sans-serif;z-index:60;cursor:pointer;user-select:none}' +
    '#hi-cap b{display:block;color:#ffb3d1;font-size:13px;margin-bottom:2px}#hi-cap small{display:block;text-align:right;opacity:.6;font-size:11px}' +
    '#hi-back{position:fixed;right:12px;top:12px;z-index:61;padding:8px 14px;border-radius:8px;border:1px solid rgba(255,170,205,.7);background:rgba(20,14,40,.8);color:#ffe0ee;font:700 14px sans-serif}';
  document.head.append(st);
  // お祭り・のんびり用の曲（オリジナル）
  SONGS.fest = {
    bpm: 132,
    loop: true,
    chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
    lead: mel2('E5:2 G5:2 C6:4 B5:2 G5:2 A5:4   G5:2 E5:2 D5:2 C5:2 D5:8   E5:2 G5:2 A5:4 C6:2 A5:2 G5:4   F5:2 E5:2 D5:2 E5:2 C5:8'),
    drums: ['k.h.s.h.k.h.s.h.', 'k.h.s.hkk.h.s.h.'],
    fill: 'k.s.s.s.ssssssss',
    arp: true,
  };
  SONGS.calm = {
    bpm: 92,
    loop: true,
    chords: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'],
    lead: mel2('A4:4 C5:4 F5:6 E5:2   D5:4 C5:4 A4:8   Bb4:4 D5:4 F5:6 G5:2   E5:4 C5:4 r:8'),
    drums: ['k.......h.......', 'k.....k.h.......'],
    fill: 'k.......h.h.s.ss',
    soft: true,
  };
  function mel2(str) {
    return str.trim().split(/\s+/).map((t) => {
      const [n, l] = t.split(':');
      return [n, Number(l)];
    });
  }
  const E = { kind: null, win: false, ended: true, poll: 0 };
  const post = (m) => {
    try {
      if (window.parent && window.parent !== window) window.parent.postMessage({ hiv: 1, ...m }, location.origin);
    } catch {
      /* ignore */
    }
  };
  const finish = () => {
    if (E.ended) return;
    E.ended = true;
    clearInterval(E.poll);
    music.stop();
    if (partner.vrm) partner.vrm.scene.visible = true;
    const cap = $('hi-cap');
    if (cap) cap.remove();
    const bk = $('hi-back');
    if (bk) bk.remove();
    post({ type: 'exit', kind: E.kind, win: E.win });
  };
  for (const g of [brawler, stealth, shooter]) {
    const ox = g.ctx.onExit;
    g.ctx.onExit = () => {
      ox();
      finish();
    };
  }
  const slot = (arr, item) => {
    let i = arr.findIndex((x) => x && x.hiSlot);
    if (i < 0) i = arr.push(item) - 1;
    else arr[i] = item;
    return i;
  };
  const shade = (v, k) => {
    v.scene.traverse((o) => {
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) {
        if (m.color) m.color.multiplyScalar(k);
        if (m.shadeColorFactor) m.shadeColorFactor.multiplyScalar(k);
        if (m.emissive) m.emissive.setRGB(0.12, 0.05, 0.22);
      }
    });
  };
  const backBtn = (label = 'もどる') => {
    let b = $('hi-back');
    if (!b) {
      b = document.createElement('button');
      b.id = 'hi-back';
      document.body.append(b);
      b.addEventListener('click', () => E.kind === 'scene' && endScene());
    }
    b.textContent = label;
    b.hidden = false;
  };
  const caption = (lines, done) => {
    let cap = $('hi-cap');
    if (!cap) {
      cap = document.createElement('div');
      cap.id = 'hi-cap';
      document.body.append(cap);
    }
    let i = 0;
    const show = () => {
      const l = lines[i];
      if (!l) {
        cap.remove();
        done && done();
        return;
      }
      const [who, face, text] = l;
      cap.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = who;
      const t = document.createElement('div');
      t.textContent = text;
      const s = document.createElement('small');
      s.textContent = i < lines.length - 1 ? '▼ タップ' : '▼ おわり';
      cap.append(b, t, s);
      if (face && face.mood && vrm) setMood(face.mood);
      if (face && face.motion) selectMotion(findM(face.motion));
      if (face && face.pmotion && partner.vrm) partner.setMotion(findM(face.pmotion), true);
      if (face && face.stage) setStage(face.stage, false);
    };
    cap.onclick = () => {
      i++;
      show();
    };
    show();
  };
  const findM = (id) => [...MOTIONS, ...ACTION_MOTIONS].find((m) => m.id === id) || MOTIONS[0];
  const setMood = (k) => {
    try {
      const em = vrm.expressionManager;
      for (const n of ['happy', 'angry', 'sad', 'relaxed', 'surprised']) em.setValue(n, n === k ? 0.85 : 0);
    } catch {
      /* ignore */
    }
  };
  let prevStage = null;
  function endScene() {
    if (prevStage !== null) setStage(prevStage, false);
    prevStage = null;
    selectMotion(MOTIONS[0]);
    if (partner.vrm) partner.setMotion(MOTIONS[0], true);
    setMood('');
    E.win = true;
    finish();
  }
  window.viewer.embed = {
    ready: true,
    async load(buf, name) {
      buf = new Uint8Array(buf).slice().buffer; // 親ページの ArrayBuffer はこちらの instanceof を通らないので作り直す
      const rec = { id: 'hi-hero', unsaved: true, title: name || 'あなた', fileName: name || 'hero.vrm' };
      libCache.set(rec.id, rec);
      await loadVRMData(buf, rec);
      return !!vrm;
    },
    async partner(buf, name, dark = 0) {
      if (!buf) {
        if (partner.vrm) removePartner();
        return false;
      }
      buf = new Uint8Array(buf).slice().buffer;
      E.pbuf = buf.slice(0);
      E.pname = name;
      await partner.load(loader, buf, { id: 'hi-partner', unsaved: true, title: name || 'あいて', fileName: name || 'p.vrm' }, camera);
      if (dark) shade(partner.vrm, dark);
      partner.setMotion(MOTIONS[0]);
      applyDuoLayout();
      frameModel();
      return true;
    },
    dropPartner() {
      if (partner.vrm) removePartner();
    },
    // kind: kungfu | brawl | stealth | shooter | scene
    async start(kind, o = {}) {
      if (!vrm) return false;
      setBoost(o.boost);
      E.kind = kind;
      E.win = false;
      E.ended = false;
      clearInterval(E.poll);
      unlockAudio();
      if (kind === 'kungfu') {
        if (!partner.vrm) return false;
        startBattle();
        if (o.stage) setStage(o.stage, false);
        E.poll = setInterval(() => {
          if (battle && battle.over && battle.wins[0] >= 2) E.win = true;
          if (!battle) finish();
        }, 200);
        return true;
      }
      if (kind === 'brawl') {
        const base = BRAWL_STAGES[0];
        const i = slot(BRAWL_STAGES, { ...base, vehicle: null, level: o.level ?? 3, ...(o.stage || {}), id: 'hi', hiSlot: true });
        BRAWL_STORY[i] = { intro: o.intro || [], preBoss: o.preBoss || [], outro: o.outro || [] };
        let buddy = null;
        if (o.buddy && E.pbuf) {
          try {
            buddy = new Partner(scene);
            await buddy.load(loader, E.pbuf.slice(0), { id: 'hi-buddy', unsaved: true, title: E.pname || '相棒' }, camera);
          } catch {
            buddy = null;
          }
        }
        if (partner.vrm) partner.vrm.scene.visible = false;
        brawler.loaded = { pools: {}, boss: null, buddy };
        if (brawlPrevStage === null) brawlPrevStage = currentStage;
        if (currentStage !== 'none') setStage('none', false);
        brawler.start(i);
        E.poll = setInterval(() => brawler.g && brawler.g.cleared && (E.win = true), 200);
        return true;
      }
      if (kind === 'stealth') {
        const src = MAPS[o.base || 'facility'] || MAPS.outer;
        MAPS.hi = { ...src, name: o.mapName || src.name, boss: src.boss ? { ...src.boss, name: o.bossName || src.boss.name } : src.boss };
        const i = slot(STEALTH_CHAPTERS, { title: o.title || '', map: 'hi', extra: true, unlock: 0, hiSlot: true, intro: o.intro || [], radio: o.radio || [], preBoss: o.preBoss || [], outro: o.outro || [] });
        stealth.opts = { ...(stealth.opts || {}), mode: 'story', chapter: i, map: 'hi', guards: [], boss: null, diff: o.diff || {} };
        stealth.start(null, { guards: [], boss: null });
        E.poll = setInterval(() => stealth.g && stealth.g.clear && (E.win = true), 200);
        return true;
      }
      if (kind === 'shooter') {
        const i = slot(CHAPTERS, { title: o.title || '', stage: o.stage || 'space', waves: o.waves || [{ n: 5, types: ['drone'] }], hiSlot: true, intro: o.intro || [], preBoss: o.preBoss || [], outro: o.outro || [] });
        shooter.opts = { ...shooter.opts, mode: 'story', chapter: i, hero: o.hero || shooter.opts.hero, map: o.map || null, arena: o.arena || 24 };
        shooter.start();
        E.poll = setInterval(() => shooter.g && shooter.g.cleared && (E.win = true), 200);
        return true;
      }
      if (kind === 'scene') {
        prevStage = currentStage;
        setStage(o.stage || 'none', false);
        duo.layout = o.layout || 'side';
        applyDuoLayout();
        frameModel();
        selectMotion(findM(o.motion || 'idle'));
        if (partner.vrm) partner.setMotion(findM(o.pmotion || o.motion || 'idle'), true);
        if (o.song) music.play(o.song);
        backBtn(o.back || 'もどる');
        caption(o.lines || [], () => backBtn(o.back || 'もどる'));
        return true;
      }
      E.ended = true;
      return false;
    },
    state: () => ({ kind: E.kind, win: E.win, ended: E.ended }),
  };
  post({ type: 'ready' });
})();
