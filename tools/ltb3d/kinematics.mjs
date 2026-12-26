// 會動的模型：用公式獨立驗算運動關係。node tools/ltb3d/kinematics.mjs
import * as T from '../../ltb-3d/lib/three.module.min.js';
import { existsSync } from 'node:fs';
import { movers } from './movers.mjs';
const D = Math.PI / 180, out = [], load = async k => { const f = new URL(`../../ltb-3d/models/${k}.js`, import.meta.url); if (!existsSync(f)) return null; const m = await import(f.href); return Object.assign(m.build(T), { meta: m.meta }); };
const C = o => new T.Box3().setFromObject(o, true).getCenter(new T.Vector3()), chk = (n, a, b, tol) => out.push([Math.abs(a - b) <= tol ? 'ok ' : '✗  ', n, a.toFixed(3), '應為', b.toFixed(3)].join(' '));
const ang = o => { o.updateMatrixWorld(true); let best = 0; o.traverse(q => { const r = q.rotation; if (Math.abs(r.z) > Math.abs(best)) best = r.z; }); return best / D; };
let h = await load('crank-slider'); if (h) { h.set('angle', 0); const x0 = C(h.parts.slider).x; for (const a of [40, 90, 180, 250]) { h.set('angle', a); const f = t => 30 * Math.cos(t * D) + Math.sqrt(8100 - 900 * Math.sin(t * D) ** 2); chk(`曲柄滑塊 ${a}° 滑塊位移`, C(h.parts.slider).x - x0, f(a) - f(0), 0.05); } }
h = await load('gear-pair'); if (h) { h.set('angle', 0); const p0 = ang(h.parts.pinion), g0 = ang(h.parts.gear); h.set('angle', 100); chk('齒輪比 從動/主動', (ang(h.parts.gear) - g0) / (ang(h.parts.pinion) - p0), -0.5, 0.001); }
h = await load('ball-bearing'); if (h) { h.set('spin', 0); const i0 = ang(h.parts.inner), c0 = ang(h.parts.cage); h.set('spin', 100); chk('軸承 保持架/內環', (ang(h.parts.cage) - c0) / (ang(h.parts.inner) - i0), (1 - 7.9 / 33.5) / 2, 0.002); }
h = await load('cam-follower'); if (h) { h.set('angle', 0); const y0 = C(h.parts.roller).y; const lift = a => a < 120 ? 8 * (1 - Math.cos(Math.PI * a / 120)) : a < 180 ? 16 : a < 300 ? 8 * (1 + Math.cos(Math.PI * (a - 180) / 120)) : 0;
  let worst = 0; for (let a = 0; a < 360; a += 15) worst = Math.max(worst, Math.abs(C(h.parts.roller).y - y0 - 0) * 0, (h.set('angle', a), Math.abs(C(h.parts.roller).y - y0 - lift(a)))); chk('凸輪 升程最大誤差', worst, 0, 0.05);
  // 滾子和凸輪相切：滾子中心到凸輪表面最近點的距離應為 6
  let lo = 9, hi = 0; for (let a = 0; a < 360; a += 20) { h.set('angle', a); h.root.updateMatrixWorld(true); const c = C(h.parts.roller), v = new T.Vector3(); let d = 1e9; const cx = C(h.parts.shaft); h.parts.cam.traverse(o => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (Math.abs(v.z - c.z) > 12) continue; d = Math.min(d, Math.hypot(v.x - c.x, v.y - c.y)); } }); lo = Math.min(lo, d); hi = Math.max(hi, d); } chk('凸輪 滾子中心到輪廓 最小', lo, 6, 0.35); chk('凸輪 滾子中心到輪廓 最大', hi, 6, 0.35); }
h = await load('syringe-hydraulic'); if (h) { h.set('push', 0); const a0 = C(h.parts.plunger1).y, b0 = C(h.parts.plunger2).y; h.set('push', 40); chk('針筒 小活塞下降', a0 - C(h.parts.plunger1).y, 40, 0.05); chk('針筒 大活塞上升', C(h.parts.plunger2).y - b0, 40 * (14.5 / 21.5) ** 2, 0.05); chk('針筒 getBig', h.getBig(), 40 * (14.5 / 21.5) ** 2, 0.05); }
h = await load('dc-motor'); if (h) { let ok = true; for (const k of ['core', 'coils', 'shaft', 'commutator']) { h.set('angle', 0); const a = h.parts[k].rotation.x || (h.parts[k].children[0] || {}).rotation?.x || 0; h.set('angle', 90); const b = h.parts[k].rotation.x || (h.parts[k].children[0] || {}).rotation?.x || 0; if (Math.abs(b - a - Math.PI / 2) > 0.01) ok = false; } chk('馬達 轉子四件同轉', ok ? 1 : 0, 1, 0); }
// 隔震墊：圖上把建築物當成不動，滑桿是地面的位移，往右拉地面就往右（+X）。所以上板 0、下板 = 滑桿 +150；
// 橡膠層由上板到下板均勻剪切，位移沿高度成直線變化，中心在一半高度，位移 = (0 + 150) ÷ 2 = +75
h = await load('lead-rubber-bearing'); if (h) { h.set('shift', 0); const t0 = C(h.parts.top).x, b0 = C(h.parts.bottom).x, m0 = C(h.parts.rubber).x; h.set('shift', 150); chk('隔震墊 上板不動', C(h.parts.top).x - t0, 0, 0.01); chk('隔震墊 下板位移', C(h.parts.bottom).x - b0, 150, 0.5); chk('隔震墊 橡膠層中心位移', C(h.parts.rubber).x - m0, 75, 0.5); }
h = await load('lever'); if (h) { let low = 1e9; for (let f = 20; f <= 80; f += 2) for (let e = 0; e <= 40; e++) { h.set('fulcrum', f / 100); h.set('effort', e); h.root.updateMatrixWorld(true); low = Math.min(low, new T.Box3().setFromObject(h.parts.beam, true).min.y); } chk('槓桿 各種支點與施力下 梁端插進底座的深度 mm', Math.max(0, new T.Box3().setFromObject(h.parts.base.children[0], true).max.y - low), 0, 0.001); }
// ── 齒輪傳動（TT 減速馬達、SG90 伺服）：齒數、節圓、轉動量、穿插都從做出來的網格量，不讀模型裡寫的常數 ──
const PLANE = { x: ['y', 'z'], y: ['z', 'x'], z: ['x', 'y'] };
const meshesOf = (o, ...names) => { const r = []; o.traverse(q => { if (q.isMesh && (!names.length || names.includes(q.name))) r.push(q); }); return r; };
const vertsOf = m => { const P = m.geometry.attributes.position; return Array.from({ length: P.count }, (_, i) => new T.Vector3().fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld)); };
const boxOf = l => l.reduce((b, m) => b.expandByObject(m, true), new T.Box3());
const pose = (h, a) => { h.set('angle', a); h.root.updateMatrixWorld(true); };

// 輸出角多轉 d 度時，節點實際轉動的方向與倍率（向量長度＝倍率，方向＝轉軸）
function spinOf(h, node, a = 40, d = 0.25) {
  const at = x => { pose(h, x); return node.getWorldQuaternion(new T.Quaternion()); };
  const q0 = at(a), q = at(a + d).multiply(q0.invert()), s = q.w < 0 ? -1 : 1, v = new T.Vector3(q.x, q.y, q.z).multiplyScalar(s), n = v.length();
  return n < 1e-9 ? v.set(0, 0, 0) : v.multiplyScalar(2 * Math.atan2(n, q.w * s) / n / D / d);
}

// 量一片齒輪：c 圓心、z 齒數（齒頂繞軸一圈重複幾次）、r 節圓半徑（齒頂高都是 0.9 模數，由外半徑反推）；冠齒輪量每個面齒的中心，face 是面齒的內外半徑
function gearOf(node, spin, ...names) {
  const axis = ['x', 'y', 'z'].reduce((p, k) => Math.abs(spin[k]) > Math.abs(spin[p]) ? k : p), [u, v] = PLANE[axis];
  const c = node.getWorldPosition(new T.Vector3()), ms = meshesOf(node, ...names), all = ms.map(vertsOf);
  const P = ms.length > 1 ? all.map(l => l.reduce((s, p) => s.add(p), new T.Vector3()).divideScalar(l.length)) : all[0];
  const rad = p => Math.hypot(p[u] - c[u], p[v] - c[v]), ro = Math.max(...P.map(rad)), th = P.filter(p => rad(p) > ro * 0.999).map(p => Math.atan2(p[v] - c[v], p[u] - c[u]));
  const repeats = n => Math.hypot(th.reduce((s, a) => s + Math.cos(n * a), 0), th.reduce((s, a) => s + Math.sin(n * a), 0)) > 0.2 * th.length;
  let z = 5; while (z < 99 && !repeats(z)) z++;
  const R = all.flat().map(rad); return { axis, spin, c, z, r: ro * z / (z + 1.8), face: ms.length > 1 && [Math.min(...R), Math.max(...R)], box: boxOf(ms) };
}

// 一對齒輪：回傳心距誤差與嚙合點兩邊的線速度差（%）；線速度相同就表示比例和轉向都對
function meshOf(a, b) {
  const P = new T.Vector3(); let gap;
  if (!b.face) { gap = Math.abs(a.c.distanceTo(b.c) - a.r - b.r); P.lerpVectors(a.c, b.c, a.r / (a.r + b.r)); }
  else { // 冠齒輪：兩軸要相交；節圓半徑＝小齒輪節圓 × 齒數比，嚙合點要落在面齒的內外半徑與齒高裡
    b.r = a.r * b.z / a.z; const k = 'xyz'.replace(a.axis, '').replace(b.axis, ''), mid = g => g.box.getCenter(new T.Vector3());
    P[k] = b.c[k]; P[a.axis] = b.c[a.axis] + Math.sign(mid(a)[a.axis] - b.c[a.axis]) * b.r; P[b.axis] = a.c[b.axis] + Math.sign(mid(b)[b.axis] - a.c[b.axis]) * a.r;
    gap = Math.abs(a.c[k] - b.c[k]) + Math.max(0, b.box.min[b.axis] - P[b.axis], P[b.axis] - b.box.max[b.axis]) + Math.max(0, b.face[0] - b.r, b.r - b.face[1]);
  }
  const vel = g => new T.Vector3().crossVectors(g.spin, new T.Vector3().subVectors(P, g.c)), va = vel(a), vb = vel(b);
  return { gap, slip: 100 * va.distanceTo(vb) / Math.max(vb.length(), 1e-9) };
}

// 一組網格的三角面（世界座標，一面 9 個數字）與外框。穿插要比很多對、拆解還要比很多格，先算好就不必每次重算頂點
function solidOf(list) {
  const L = list.flatMap(m => { const P = vertsOf(m), I = m.geometry.index; return I ? Array.from(I.array, i => P[i]) : P; }), t = new Float64Array(L.length * 3), box = new T.Box3().setFromPoints(L);
  L.forEach((p, i) => { t[i * 3] = p.x; t[i * 3 + 1] = p.y; t[i * 3 + 2] = p.z; }); return { t, min: box.min.toArray(), max: box.max.toArray() };
}

// 兩組三角面的重疊體積（mm³）：沿 axis 打平行射線，累加同時在兩者裡面的長度；由面的朝向判斷進出。by 是 B 相對 A 多移動的量（拆解用）
let oddRays = 0;
function overlap(A, B, axis, step = 0.05, by = [0, 0, 0]) {
  const w = 'xyz'.indexOf(axis), u = (w + 1) % 3, v = (w + 2) % 3, lo = [], size = []; for (let k = 0; k < 3; k++) { lo[k] = Math.max(A.min[k], B.min[k] + by[k]); size[k] = Math.min(A.max[k], B.max[k] + by[k]) - lo[k]; if (!(size[k] > 0)) return 0; }
  const nu = Math.ceil(size[u] / step), nv = Math.ceil(size[v] / step), du = size[u] / nu, dv = size[v] / nv;
  const cast = ({ t }, d) => {
    const rays = new Map(), U = d[u] - lo[u], V = d[v] - lo[v];
    for (let i = 0; i < t.length; i += 9) {
      const pu = t[i + u] + U, pv = t[i + v] + V, qu = t[i + 3 + u] + U, qv = t[i + 3 + v] + V, ru = t[i + 6 + u] + U, rv = t[i + 6 + v] + V, det = (qu - pu) * (rv - pv) - (ru - pu) * (qv - pv); if (Math.abs(det) < 1e-12) continue;
      const s0 = Math.max(0, Math.floor(Math.min(pu, qu, ru) / du - 1)), s1 = Math.min(nu - 1, Math.ceil(Math.max(pu, qu, ru) / du)), t0 = Math.max(0, Math.floor(Math.min(pv, qv, rv) / dv - 1)), t1 = Math.min(nv - 1, Math.ceil(Math.max(pv, qv, rv) / dv)), pw = t[i + w] + d[w];
      for (let a = s0; a <= s1; a++) for (let b = t0; b <= t1; b++) {
        const x = (a + 0.5031) * du - pu, y = (b + 0.4967) * dv - pv, e = (x * (rv - pv) - (ru - pu) * y) / det, f = ((qu - pu) * y - x * (qv - pv)) / det;
        if (e < 0 || f < 0 || e + f > 1) continue;
        const id = a * nv + b; if (!rays.has(id)) rays.set(id, []); rays.get(id).push([pw + e * (t[i + 3 + w] - t[i + w]) + f * (t[i + 6 + w] - t[i + w]), Math.sign(det)]);
      }
    }
    return rays;
  };
  const inside = hits => { const r = []; let n = 0, s = 0; for (const [x, d] of hits.sort((p, q) => p[0] - q[0])) { const n0 = n; n -= d; if (!n0) s = x; else if (!n) r.push([s, x]); } if (n) { oddRays++; return []; } return r; };
  let sum = 0; const ra = cast(A, [0, 0, 0]), rb = cast(B, by);
  for (const [id, hits] of ra) if (rb.has(id)) for (const p of inside(hits)) for (const q of inside(rb.get(id))) sum += Math.max(0, Math.min(p[1], q[1]) - Math.max(p[0], q[0]));
  return sum * du * dv;
}

// 整組傳動：names 由馬達排到輸出端；others 是另外要和齒輪一起查穿插的零件（[名稱, 網格]）
function gearTrain(h, label, names, total, others) {
  const nodes = names.map(n => h.root.getObjectByName(n)), found = nodes.filter(Boolean).length; chk(`${label} 找得到的傳動軸數`, found, names.length, 0); if (found < names.length) return;
  const spins = nodes.map(n => spinOf(h, n)), title = i => i === 0 ? '馬達小齒輪' : i === names.length - 1 ? '輸出齒輪' : `第 ${i} 組`; pose(h, 0);
  const still = spins.filter(s => s.length() < 1e-6).length; chk(`${label} 沒跟著輸出角轉動的軸數`, still, 0, 0); if (still) return;
  const pairs = names.slice(1).map((_, i) => [gearOf(nodes[i], spins[i], 'pinion', 'gear-small'), gearOf(nodes[i + 1], spins[i + 1], ...(meshesOf(nodes[i + 1], 'crown-tooth').length ? ['crown-tooth'] : ['gear-big']))]);
  chk(`${label} 齒數 ${pairs.map(([a, b]) => `${a.z}→${b.z}`).join('｜')} 連乘`, pairs.reduce((p, [a, b]) => p * b.z / a.z, 1), total, 0.001);
  let want = 1; for (let i = nodes.length - 1; i >= 0; i--) { if (i < pairs.length) want *= -pairs[i][1].z / pairs[i][0].z; const axis = (pairs[i] ? pairs[i][0] : pairs[i - 1][1]).axis; chk(`${label} ${title(i)} 轉動倍率`, spins[i][axis], want, 0.01); }
  pairs.forEach(([a, b], i) => { const { gap, slip } = meshOf(a, b); chk(`${label} 第 ${i + 1} 級 心距誤差 mm`, gap, 0, 0.05); chk(`${label} 第 ${i + 1} 級 嚙合點線速度差 %`, slip, 0, 0.5); });
  const bodies = [...names.map((n, i) => [title(i), meshesOf(nodes[i])]), ...others], axis = pairs.at(-1)[1].axis; let worst = [0, '無'];
  for (let k = 0; k < 10; k++) { pose(h, k * 17.37); const S = bodies.map(b => solidOf(b[1])); for (let i = 0; i < names.length; i++) for (let j = i + 1; j < bodies.length; j++) { const v = overlap(S[i], S[j], axis); if (v > worst[0]) worst = [v, `${bodies[i][0]} 與 ${bodies[j][0]}，${(k * 17.37).toFixed(1)}°`]; } }
  chk(`${label} 十個角度的最大穿插 mm³（${worst[1]}）`, worst[0], 0, 0.01);
}
const fixedOf = (part, name = '固定件') => part.children.filter(o => o.isMesh).map((m, i) => [`${name} ${i + 1}`, [m]]);

// 拆開的過程（0～100%，每 5%）任兩個零件都不能互相穿過；位移和檢視器一樣是（ex ＋ sub）× 拆開比例。
// 機台、隔震墊這種大模型用比較粗的射線（step），容許值 tol 只留給螺紋、兩個多邊形圓貼在一起的零頭
// skip 是實物本來就要撐開或抽線才拆得下來的組合，寫成「鍵值×鍵值」。排線、螺絲頭這類本來就有開口的網格，打到的射線會略過，不算進齒輪的封閉檢查
function apart(h, label, axis, skip = [], step = 0.1, tol = 0.05) {
  h.root.updateMatrixWorld(true); const odd = oddRays, P = movers(h).map(g => ({ ...g, s: solidOf(g.meshes) })); let worst = [0, '無'];
  P.forEach((a, i) => P.slice(i + 1).forEach(b => { if (a.key === b.key || skip.includes(`${a.key}×${b.key}`)) return; for (let t = 0; t <= 100; t += 5) { const v = overlap(a.s, b.s, axis, step, b.ex.map((x, k) => (x - a.ex[k]) * t / 100)); if (v > worst[0]) worst = [v, `${a.label} 與 ${b.label}，拆開 ${t}%`]; } }));
  oddRays = odd; chk(`${label} 拆開全程的最大穿插 mm³（${worst[1]}）`, worst[0], 0, tol);
}

h = await load('tt-motor'); if (h) {
  gearTrain(h, 'TT 馬達', ['rotor', 'stage-1', 'stage-2', 'stage-3', 'stage-4'], 48, [['輸出軸', meshesOf(h.parts.outshaft)], ...fixedOf(h.parts.gears)]);
  pose(h, 0); apart(h, 'TT 馬達', 'z', ['tire×hub']);      // 橡膠胎的胎唇比輪框凸緣小，本來就是撐開才脫得下來
  // 輪胎和輪框的面都要朝外：封閉網格算出來的體積是負的，就代表面朝內、畫面上看不到外側
  const volume = m => { const P = vertsOf(m), I = m.geometry.index; let v = 0; for (let i = 0, n = I ? I.count : P.length; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map(k => P[I ? I.getX(i + k) : i + k]); v += a.dot(new T.Vector3().crossVectors(b, c)) / 6; } return v; };
  chk('TT 馬達 輪胎與輪框 面朝內的網格數', [...meshesOf(h.parts.tire), ...meshesOf(h.parts.hub)].filter(m => volume(m) < 0).length, 0, 0);
  // 點一個零件時，別的零件不能跟著亮（材質不可跨零件共用）
  const used = Object.values(h.parts).map(p => new Set(meshesOf(p).map(m => m.material))); chk('TT 馬達 被兩個以上零件共用的材質數', new Set(used.flatMap((s, i) => used.slice(i + 1).flatMap(t => [...s].filter(m => t.has(m))))).size, 0, 0);
}
h = await load('sg90'); if (h) {
  gearTrain(h, '伺服', ['servo-pinion', 'servo-gear-1', 'servo-gear-2', 'servo-gear-3', 'servo-gear-out'], (47 * 38 * 32 * 23) / (9 * 10 * 8 * 7), [['輸出軸', meshesOf(h.parts.shaft)], ['電位器細軸', meshesOf(h.root, 'pot-shaft')], ...fixedOf(h.parts.gears), ...fixedOf(h.parts.motor, '馬達與電路板')]);
  for (const a of [0, 90, 180]) { pose(h, a); apart(h, `伺服 擺臂 ${a}°`, 'y'); }
  // 電位器細軸：下端接電位器、上端接輸出齒輪，和輸出軸、擺臂同角度
  const [pot, body] = ['pot-shaft', 'pot-body'].map(n => meshesOf(h.root, n)); chk('伺服 電位器與細軸都在', pot.length + body.length, 2, 0);
  if (pot.length && body.length) { chk('伺服 細軸到電位器的間隙 mm', boxOf(pot).min.y - boxOf(body).max.y, 0, 0.01); for (const [n, o] of [['電位器細軸', pot[0]], ['輸出軸', h.parts.shaft], ['擺臂', h.parts.horn]]) chk(`伺服 ${n} 轉動倍率`, spinOf(h, o).y, 1, 0.001); }
  // 轉向：由輸出軸上方往下看，0° 在右（+X），角度增加＝逆時針（90° 朝 -Z、180° 朝 -X）
  for (const a of [0, 45, 90, 135, 180]) { pose(h, a); const c = C(h.parts.shaft), P = meshesOf(h.parts.horn).flatMap(vertsOf), mean = k => P.reduce((s, p) => s + p[k], 0) / P.length - c[k]; chk(`伺服 滑桿 ${a}° 擺臂俯視方位`, (Math.atan2(-mean('z'), mean('x')) / D + 450) % 360 - 90, a, 0.5); }
}
h = await load('dc-motor'); if (h) apart(h, '直流馬達', 'x', ['core×coils']);      // 線圈繞在鐵心的槽裡，實物拆不開
h = await load('lead-rubber-bearing'); if (h) apart(h, '隔震墊', 'y', [], 2, 10);
h = await load('laser-cutter'); if (h) apart(h, '雷射機', 'y', ['mirrors×beam', 'head×beam'], 1, 1200);      // 光束本來就要打進反射鏡和雷射頭
// 螺桿的牙和螺帽咬在一起。三軸推到兩端再拆開也不能互相穿過：龍門架在最後面時會不會撞後端板、銑刀放低時會不會掃過工件
h = await load('cnc-router'); if (h) for (const [x, y, z] of [[0.5, 0.5, 0.3], [0.5, 0, 0.3], [0.5, 0.8, 0.3], [0.5, 1, 1], [0, 1, 1], [1, 1, 0], [1, 0, 1]]) { h.set('px', x); h.set('py', y); h.set('pz', z); apart(h, `雕刻機 X ${x}、Y ${y}、Z ${z}`, 'y', [], 1, 1200); }
// 雷射機：光束（含粗細，不只中心線）沿路不能有實體擋住。透明的聚焦鏡片本來就讓光通過，不算；
// 每一段兩端各縮 4 mm，避開光束落點上的鏡面與板材（鏡面 45° 斜放，加上光束粗細，沿光路約 3.6 mm）
h = await load('laser-cutter'); if (h) {
  const beam = meshesOf(h.parts.beam).filter(m => m.geometry.parameters.height * m.scale.y > 8), solid = h.meta.parts.filter(p => p.key !== 'beam').flatMap(p => meshesOf(h.parts[p.key]).filter(m => !m.material.transparent).map(m => [p.label, m])); let worst = [0, '無'];
  chk('雷射機 光束段數', beam.length, 5, 0);
  for (const x of [0, 0.5, 1]) for (const z of [0, 0.5, 1]) {
    h.set('px', x); h.set('pz', z); const full = beam.map(m => m.scale.y); beam.forEach(m => { m.scale.y -= 8 / m.geometry.parameters.height; }); h.root.updateMatrixWorld(true);
    const S = solid.map(([n, m]) => [n, solidOf([m])]); for (const b of beam.map(m => solidOf([m]))) for (const [n, s] of S) { const v = overlap(b, s, 'y', 0.1); if (v > worst[0]) worst = [v, `${n}，雷射頭在 ${x}、${z}`]; }
    beam.forEach((m, i) => { m.scale.y = full[i]; });
  }
  chk(`雷射機 擋在光路上的實體 mm³（${worst[1]}）`, worst[0], 0, 0.01);
}
chk('齒輪網格沒有封閉的射線數', oddRays, 0, 0);
console.log(out.join('\n')); process.exit(out.some(x => x.startsWith('✗')) ? 1 : 0);
