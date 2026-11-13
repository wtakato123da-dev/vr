import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import {
  VRMAnimationLoaderPlugin,
  createVRMAnimationClip,
  VRMLookAtQuaternionProxy,
} from '@pixiv/three-vrm-animation';

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const statusEl = $('status');
const emptyEl = $('empty');
const exprPanel = $('expr-panel');
const exprList = $('expr-list');
const settingsPanel = $('settings-panel');
const infoEl = $('model-info');

const bridge = window.AndroidBridge; // injected by the Android app (undefined in a plain browser)

// ---------- three.js ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const BG_COLORS = [0x2b2f3a, 0xf2f2f2, 0x00b140, 0x000000];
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
let mixer = null;
let currentAction = null;
let lastVrmaUrl = null;
const timer = new THREE.Timer();
const opts = { idle: true, blink: true, lookAt: true };
let manualExpressions = {}; // name -> weight set by the user
let blinkTimer = 2 + Math.random() * 3;
let blinkPhase = -1; // -1 = not blinking, otherwise 0..1
let elapsed = 0;
const defaultView = { pos: new THREE.Vector3(0, 1.3, 3), target: new THREE.Vector3(0, 1.0, 0) };

function setStatus(text, isError = false) {
  statusEl.textContent = text || '';
  statusEl.classList.toggle('error', isError);
  statusEl.hidden = !text;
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
    currentAction = null;
  }
  scene.remove(vrm.scene);
  VRMUtils.deepDispose(vrm.scene);
  vrm = null;
}

async function loadVRM(url, name = '') {
  setStatus('VRMを読み込み中…');
  try {
    const gltf = await loader.loadAsync(url, (e) => {
      if (e.total) setStatus(`VRMを読み込み中… ${Math.round((e.loaded / e.total) * 100)}%`);
    });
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
      // needed so that VRMA animations can drive look-at
      const proxy = new VRMLookAtQuaternionProxy(loaded.lookAt);
      proxy.name = 'lookAtQuaternionProxy';
      loaded.scene.add(proxy);
      loaded.lookAt.target = camera;
    }

    vrm = loaded;
    scene.add(vrm.scene);
    manualExpressions = {};
    frameModel();
    buildExpressionList();
    showInfo(name);
    emptyEl.hidden = true;
    setStatus('');

    if (lastVrmaUrl) await loadVRMA(lastVrmaUrl, true);
  } catch (err) {
    console.error(err);
    setStatus('読み込み失敗: ' + (err && err.message ? err.message : err), true);
  }
}

async function loadVRMA(url, silent = false) {
  if (!vrm) {
    setStatus('先にVRMモデルを開いてください', true);
    return;
  }
  if (!silent) setStatus('アニメーションを読み込み中…');
  try {
    const gltf = await loader.loadAsync(url);
    const anim = gltf.userData.vrmAnimations && gltf.userData.vrmAnimations[0];
    if (!anim) throw new Error('VRMAアニメーションが見つかりません');
    const clip = createVRMAnimationClip(anim, vrm);
    if (!mixer) mixer = new THREE.AnimationMixer(vrm.scene);
    if (currentAction) currentAction.stop();
    resetPose();
    currentAction = mixer.clipAction(clip);
    currentAction.play();
    lastVrmaUrl = url;
    $('btn-stop-anim').hidden = false;
    setStatus('');
  } catch (err) {
    console.error(err);
    setStatus('アニメーション読み込み失敗: ' + (err && err.message ? err.message : err), true);
  }
}

function stopAnimation() {
  if (mixer) mixer.stopAllAction();
  currentAction = null;
  lastVrmaUrl = null;
  resetPose();
  $('btn-stop-anim').hidden = true;
}

function resetPose() {
  if (vrm && vrm.humanoid) vrm.humanoid.resetNormalizedPose();
}

function frameModel() {
  const box = new THREE.Box3().setFromObject(vrm.scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const height = size.y || 1.6;
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distV = (height * 0.55) / tanHalf;
  const distH = (Math.max(size.x, 0.5) * 0.6) / (tanHalf * camera.aspect);
  const dist = Math.max(distV, distH) + size.z / 2;
  defaultView.target.set(center.x, center.y, center.z);
  defaultView.pos.set(center.x, center.y + height * 0.05, center.z + dist);
  resetCamera();
}

function resetCamera() {
  camera.position.copy(defaultView.pos);
  controls.target.copy(defaultView.target);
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

// ---------- expressions ----------
function buildExpressionList() {
  exprList.innerHTML = '';
  const em = vrm.expressionManager;
  if (!em) return;
  const names = em.expressions.map((e) => e.expressionName);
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
      if (v > 0) manualExpressions[name] = v;
      else delete manualExpressions[name];
    });
    row.append(span, slider);
    exprList.append(row);
  }
}

function resetExpressions() {
  manualExpressions = {};
  exprList.querySelectorAll('input[type=range]').forEach((s) => (s.value = '0'));
}

// ---------- procedural idle ----------
function applyIdle(t) {
  const h = vrm.humanoid;
  if (!h) return;
  const bone = (n) => h.getNormalizedBoneNode(n);
  const breath = Math.sin(t * 1.6);
  const sway = Math.sin(t * 0.6);

  const lua = bone('leftUpperArm');
  const rua = bone('rightUpperArm');
  const lla = bone('leftLowerArm');
  const rla = bone('rightLowerArm');
  if (lua) lua.rotation.set(0, 0, -1.2 + breath * 0.02);
  if (rua) rua.rotation.set(0, 0, 1.2 - breath * 0.02);
  if (lla) lla.rotation.set(0, -0.15, 0);
  if (rla) rla.rotation.set(0, 0.15, 0);

  const spine = bone('spine');
  const chest = bone('chest') || bone('upperChest');
  const neck = bone('neck');
  if (spine) spine.rotation.set(breath * 0.01, 0, sway * 0.015);
  if (chest) chest.rotation.set(breath * 0.015, 0, 0);
  if (neck) neck.rotation.set(0, Math.sin(t * 0.4) * 0.04, sway * 0.02);
}

function updateBlink(dt) {
  const em = vrm.expressionManager;
  if (!em) return;
  let w = 0;
  if (opts.blink && manualExpressions.blink === undefined) {
    if (blinkPhase < 0) {
      blinkTimer -= dt;
      if (blinkTimer <= 0) blinkPhase = 0;
    } else {
      blinkPhase += dt / 0.15;
      w = blinkPhase < 0.5 ? blinkPhase * 2 : Math.max(0, 2 - blinkPhase * 2);
      if (blinkPhase >= 1) {
        blinkPhase = -1;
        blinkTimer = 2 + Math.random() * 4;
        w = 0;
      }
    }
    em.setValue('blink', w);
  }
}

function applyExpressions() {
  const em = vrm.expressionManager;
  if (!em) return;
  for (const e of em.expressions) {
    const name = e.expressionName;
    if (name === 'blink' && opts.blink && manualExpressions.blink === undefined) continue;
    em.setValue(name, manualExpressions[name] || 0);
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
    if (vrm.lookAt) vrm.lookAt.target = opts.lookAt ? camera : null;
    if (mixer && currentAction) {
      mixer.update(dt);
    } else if (opts.idle) {
      applyIdle(elapsed);
    }
    applyExpressions();
    updateBlink(dt);
    vrm.update(dt);
  }
  renderer.render(scene, camera);
}
animate();

// ---------- UI wiring ----------
const fileVrm = $('file-vrm');
const fileVrma = $('file-vrma');

function pickFile(kind) {
  if (bridge && bridge.pickFile) {
    bridge.pickFile(kind);
  } else {
    (kind === 'vrma' ? fileVrma : fileVrm).click();
  }
}

fileVrm.addEventListener('change', () => {
  const f = fileVrm.files[0];
  if (f) loadVRM(URL.createObjectURL(f), f.name);
  fileVrm.value = '';
});
fileVrma.addEventListener('change', () => {
  const f = fileVrma.files[0];
  if (f) loadVRMA(URL.createObjectURL(f));
  fileVrma.value = '';
});

$('btn-open').addEventListener('click', () => pickFile('vrm'));
$('btn-open-empty').addEventListener('click', () => pickFile('vrm'));
$('btn-anim').addEventListener('click', () => pickFile('vrma'));
$('btn-stop-anim').addEventListener('click', stopAnimation);
$('btn-reset').addEventListener('click', resetCamera);

function togglePanel(panel) {
  const show = panel.hidden;
  exprPanel.hidden = true;
  settingsPanel.hidden = true;
  panel.hidden = !show;
}
$('btn-expr').addEventListener('click', () => togglePanel(exprPanel));
$('btn-settings').addEventListener('click', () => togglePanel(settingsPanel));
$('btn-expr-reset').addEventListener('click', resetExpressions);

$('opt-idle').addEventListener('change', (e) => {
  opts.idle = e.target.checked;
  if (!opts.idle && !currentAction) resetPose();
});
$('opt-blink').addEventListener('change', (e) => {
  opts.blink = e.target.checked;
});
$('opt-lookat').addEventListener('change', (e) => {
  opts.lookAt = e.target.checked;
  if (!opts.lookAt && vrm && vrm.lookAt) vrm.lookAt.reset();
});
$('opt-grid').addEventListener('change', (e) => {
  grid.visible = e.target.checked;
});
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
  if (/\.vrma$/i.test(f.name)) loadVRMA(url);
  else loadVRM(url, f.name);
});

// ---------- API for the Android side ----------
window.viewer = {
  loadVRM: (url, name) => loadVRM(url, name),
  loadVRMA: (url) => loadVRMA(url),
  setStatus,
};
if (bridge && bridge.onViewerReady) bridge.onViewerReady();
