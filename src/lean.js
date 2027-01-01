// 軽くする工夫をまとめた所: 光と影の計算を省き、大きな形は地面のます目ごとに分けて、見える分だけ描く
import * as T from '../vendor/three.module.min.js';
const C = T.ShaderChunk;
const swap = (k, a, b) => { if (!C[k].includes(a)) throw Error(`lean: ${k} の形が変わっている`); C[k] = C[k].replace(a, b); };

// 1. 消えている明かり (店の中の電球、車の前照灯) は、塗りの計算を丸ごと飛ばす
{ const k = 'lights_fragment_begin', s = C[k], i = s.indexOf('NUM_DIR_LIGHTS > 0'), a = s.slice(0, i), b = a.replaceAll('\t\tRE_Direct( directLight', '\t\tif ( directLight.visible ) RE_Direct( directLight'); if (i < 0 || a === b) throw Error('lean: 明かりの形が変わっている'); C[k] = b + s.slice(i); }

// 昼は、窓明かりの絵を読まない
swap('emissivemap_fragment', 'vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );', 'vec4 emissiveColor = totalEmissiveRadiance.r + totalEmissiveRadiance.g + totalEmissiveRadiance.b > 0.0 ? texture2D( emissiveMap, vEmissiveMapUv ) : vec4( 0.0 );');

// 2. 空の映りこみ: main.js の空は上下の色だけで決まるので、絵を何度も読む代わりに、同じ色になる式で出す (つるつるの面だけ、もとの絵を読む)。
//    遊技台の中などは自前の絵 (大きさ 256) を使うので、式にはしない。空の色を変えたら、この式も作り直す (roughness 1 の色と、.5〜1 の色を、向きの高さ y の多項式に当てはめたもの。誤差 .007 以下)
swap('envmap_physical_pars_fragment', '#ifdef USE_ENVMAP', `#ifdef USE_ENVMAP
vec3 skyIrr(float y){return (((((vec3(0.0269,0.0280,0.0240)*y+vec3(0.0426,0.0180,-0.0024))*y+vec3(-0.1367,-0.1602,-0.1486))*y+vec3(-0.2440,-0.1468,-0.0339))*y+vec3(0.2101,0.3571,0.4483))*y+vec3(0.4615,0.5006,0.4918));}
vec3 skyRad(float y,float k){return ((((((((vec3(-0.0251,-0.0264,-0.0244)*y+vec3(0.0020,0.0074,0.0074))*y+vec3(0.0899,0.0950,0.0867))*y+vec3(0.0439,0.0081,-0.0143))*y+vec3(-0.1865,-0.2143,-0.1997))*y+vec3(-0.2479,-0.1448,-0.0296))*y+vec3(0.2215,0.3699,0.4605))*y+vec3(0.4621,0.5008,0.4918))+k*((((((((vec3(0.7510,0.7792,0.6892)*y+vec3(0.2965,0.1104,-0.0433))*y+vec3(-1.6592,-1.7601,-1.6136))*y+vec3(-0.4415,-0.1327,0.0963))*y+vec3(1.0664,1.1581,1.0905))*y+vec3(0.0580,-0.0319,-0.0690))*y+vec3(-0.1513,-0.1441,-0.1151))*y+vec3(0.0265,0.0211,0.0098))+k*(((((((vec3(-2.8506,-2.9542,-2.6141)*y+vec3(-1.6816,-0.6793,0.1821))*y+vec3(6.8231,7.2330,6.6122))*y+vec3(3.1869,1.1879,-0.4231))*y+vec3(-5.5811,-6.1619,-5.7726))*y+vec3(-1.9919,-0.8376,0.1416))*y+vec3(1.4375,1.7218,1.7013))*y+vec3(0.2320,0.1174,0.0056))));}`);
swap('envmap_physical_pars_fragment', 'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );', 'vec4 envMapColor = CUBEUV_MAX_MIP > 7.5 ? textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 ) : vec4( skyIrr( worldNormal.y ), 1.0 );');
swap('envmap_physical_pars_fragment', 'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );', 'vec4 envMapColor = CUBEUV_MAX_MIP > 7.5 || roughness < .5 ? textureCubeUV( envMap, envMapRotation * reflectVec, roughness ) : vec4( skyRad( reflectVec.y, 1.0 - roughness ), 1.0 );');

// 3. 影: ふちのぼかしは十六回の読み。先に六か所だけ見て、全部日なたか全部日かげなら、そこで終える (ふちの滑らかさは変わらない)
{ const k = 'shadowmap_pars_fragment', s = C[k], i = s.indexOf('shadow = (', s.indexOf('SHADOWMAP_TYPE_PCF_SOFT')), e = '( 1.0 / 9.0 );', j = s.indexOf(e, i); if (i < 0 || j < 0) throw Error('lean: 影の形が変わっている'); const at = (x, y) => `texture2DCompare( shadowMap, uv + vec2( ${x}.0 * dx, ${y}.0 * dy ), shadowCoord.z )`;
  C[k] = s.slice(0, i) + `shadow = ( ${[[0, 0], [1, 1], [-1, -1], [2, 2], [2, -1], [-1, 2]].map(q => at(...q)).join(' + ')} ) / 6.0; if ( shadow > .01 && shadow < .99 ) ` + s.slice(i, j + e.length) + s.slice(j + e.length); }

// 4. ます目: 動かない大きな形を、頂点はそのまま、面の並びだけ場所ごとに分ける。もとの物は親として残すので、見え隠れや色の変更はこれまでどおり
const A = new T.Vector3(), B = new T.Box3(), ALL = [];
export function cells(root, { min = 2400, side = 120 } = {}) {
  const L = []; root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.userData.cell && !o.userData.whole && o.children.length === 0 && o.geometry.attributes.position && !o.geometry.morphAttributes.position && o.geometry.drawRange.count === Infinity) L.push(o); });
  for (const o of L) {
    const g = o.geometry, P = g.attributes.position, ix = g.index, n = (ix ? ix.count : P.count) / 3; if (n < min) continue; g.computeBoundingBox(); const b = g.boundingBox, w = b.max.x - b.min.x, d = b.max.z - b.min.z; if (Math.max(w, d) < side * 1.6) continue;
    const s = Math.max(side, Math.sqrt(w * d / Math.max(2, n / 1500))), at = i => ix ? ix.getX(i) : i, M = new Map();
    for (let t = 0; t < n; t++) { const i = at(t * 3), j = at(t * 3 + 1), k = at(t * 3 + 2), x = (P.getX(i) + P.getX(j) + P.getX(k)) / 3, z = (P.getZ(i) + P.getZ(j) + P.getZ(k)) / 3, q = Math.floor((x - b.min.x) / s) * 1000 + Math.floor((z - b.min.z) / s); let a = M.get(q); if (!a) M.set(q, a = []); a.push(i, j, k); }
    if (M.size < 2) continue;
    for (const a of M.values()) { const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new T.BufferAttribute(P.count > 65535 ? new Uint32Array(a) : new Uint16Array(a), 1)); B.makeEmpty(); for (const i of a) B.expandByPoint(A.fromBufferAttribute(P, i)); q.boundingBox = B.clone(); q.boundingSphere = B.getBoundingSphere(new T.Sphere());
      const m = new T.Mesh(q, o.material); m.userData.cell = 1; m.matrixAutoUpdate = false; m.renderOrder = o.renderOrder; for (const k of ['material', 'castShadow', 'receiveShadow', 'customDepthMaterial']) Object.defineProperty(m, k, { get: () => o[k], set() {} }); o.add(m); ALL.push(m); }
    o.layers.disableAll(); } // 分けた子が描くので、もとの物は描かない
}
// 霧にすっかり隠れ、地平線の上にも出ていないます目は描かない。目が動いたときだけ選び直す
let fx = 1e9, fz = 0, ff = 0;
export function haze(cam, fog) {
  const P = cam.position, far = fog.far; if (Math.hypot(P.x - fx, P.z - fz) < 8 && Math.abs(far - ff) < 6) return; fx = P.x; fz = P.z; ff = far;
  for (const m of ALL) { const b = m.geometry.boundingBox, o = m.parent.matrixWorld.elements, x0 = b.min.x + o[12], x1 = b.max.x + o[12], z0 = b.min.z + o[14], z1 = b.max.z + o[14], d = Math.hypot(Math.max(x0 - P.x, 0, P.x - x1), Math.max(z0 - P.z, 0, P.z - z1)); m.visible = d < far + 10 || (b.max.y + o[13] - P.y) / d > .045; }
}
// 5. 隠れている区画は、中の物の位置の計算もしない
export function rest(o) { const f = o.updateMatrixWorld; o.updateMatrixWorld = function (k) { if (this.visible) f.call(this, k); else this.matrixWorldNeedsUpdate = true; }; return o; }
