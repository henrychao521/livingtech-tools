// 器材模型模組驗收探針：node tools/ltb3d/probe.mjs ltb-3d/models/<id>.js
// 結構層＋尺寸層＋規則層，輸出 JSON；全部通過 exit 0
import { readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { movers } from './movers.mjs';
const THREE_PATH = process.env.LTB_THREE || new URL('../../ltb-3d/lib/three.module.min.js', import.meta.url).pathname;
const THREE = await import(pathToFileURL(THREE_PATH).href);
const file = path.resolve(process.argv[2]);
const errs = [], info = {};
const inPart = (o, part) => { for (; o; o = o.parent) if (o === part) return true; return false; };
/** 一個網格有沒有封閉（每條邊都有一條反方向的邊抵消；座標捨入到外框的十萬分之一再比）、有向體積、外框體積。座標用網格自己的：外層整個鏡射時 three 會自動換面，只有 InstancedMesh 裡每一份自己的鏡射不會 */
function shell(o) {
  const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, E = new Map(); g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), q = 1e5 / Math.max(s.x, s.y, s.z, 1e-9);
  const id = new Map(), key = new Int32Array(P.count); for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * q)).join(); if (!id.has(k)) id.set(k, id.size); key[i] = id.get(k); }
  const [a, b, c] = [0, 1, 2].map(() => new THREE.Vector3()), N = id.size; let vol = 0;
  for (let i = 0; i + 2 < n; i += 3) {
    const v = [0, 1, 2].map(k => I ? I.getX(i + k) : i + k), k = v.map(j => key[j]); vol += a.fromBufferAttribute(P, v[0]).dot(b.fromBufferAttribute(P, v[1]).cross(c.fromBufferAttribute(P, v[2]))) / 6;
    if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) continue;
    for (let e = 0; e < 3; e++) { const x = k[e], y = k[(e + 1) % 3], j = Math.min(x, y) * N + Math.max(x, y); E.set(j, (E.get(j) || 0) + (x < y ? 1 : -1)); }
  }
  let open = 0; for (const x of E.values()) if (x) open++;
  if (o.isInstancedMesh) { const m = new THREE.Matrix4(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); if (m.determinant() < 0) { vol = -Math.abs(vol); break; } } }
  return { open, vol, size: s.x * s.y * s.z };
}
const src = readFileSync(file, 'utf8');
info.bytes = statSync(file).size;
if (info.bytes > 60 * 1024) errs.push(`檔案 ${info.bytes} bytes > 60 KB`);
const banned = ['import ', 'import(', 'require(', 'fetch(', 'XMLHttpRequest', 'document', 'window', 'navigator', 'localStorage', 'setTimeout', 'requestAnimationFrame'];
const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
for (const b of banned) if (code.includes(b)) errs.push(`不能出現 ${b.trim()}`);
if (src.split('\n').length < 40) errs.push('檔案行數太少（不可壓成一行）');
if (/gemini|argon|hydrogen|claude|gpt|nano ?banana/i.test(src)) errs.push('檔案裡不能寫 AI 模型名稱');
let mod;
try { mod = await import(pathToFileURL(file).href + '?t=' + Date.now()); } catch (e) { errs.push('import 失敗：' + e.message); }
if (mod) {
  const meta = mod.meta;
  if (!meta || typeof mod.build !== 'function') errs.push('缺 meta 或 build');
  else {
    for (const k of ['id', 'name', 'units', 'size', 'sizeSource', 'controls', 'parts']) if (meta[k] == null) errs.push('meta 缺 ' + k);
    if (meta.id !== path.basename(file, '.js')) errs.push(`meta.id(${meta.id}) 與檔名不同`);
    if (meta.units !== 'mm') errs.push('units 必須是 mm');
    let h;
    try { h = mod.build(THREE); } catch (e) { errs.push('build 丟例外：' + e.message); }
    if (h) {
      const want = new Set((meta.parts || []).map(p => p.key)), got = new Set(Object.keys(h.parts || {}));
      const miss = [...want].filter(k => !got.has(k)), extra = [...got].filter(k => !want.has(k));
      if (miss.length || extra.length) errs.push(`parts 不一致：缺 ${miss} 多 ${extra}`);
      for (const p of meta.parts || []) if (!p.label || !p.desc) errs.push(`part ${p.key} 缺 label 或 desc`);
      for (const k of got) if (!(h.parts[k] && h.parts[k].isObject3D)) errs.push(`part ${k} 不是 Object3D`);
      let tri = 0; h.root.updateMatrixWorld(true);
      h.root.traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
      info.triangles = Math.round(tri);
      if (tri > 50000) errs.push(`三角面 ${info.triangles} > 50000`);
      // 材質：highlight() 是讓材質發光，兩個零件共用同一份的話，點一個另一個也會跟著亮
      const users = new Map();
      for (const p of meta.parts || []) if (h.parts[p.key]) h.parts[p.key].traverse(o => { if (o.isMesh) for (const m of [o.material].flat()) users.set(m, (users.get(m) || new Set()).add(p.label)); });
      for (const [m, s] of users) if (s.size > 1) errs.push(`「${[...s].join('」和「')}」共用同一份材質（${m.name || m.type} #${m.color ? m.color.getHexString() : ''}），點一個會一起亮`);
      // 封閉的網格：有向體積要是正的，負的就是面朝內，畫面上只看得到背面。有開口的網格（管子、圓環貼片）算不出內外，不檢查
      h.root.traverse(o => { if (!o.isMesh || !o.geometry) return; const { open, vol, size } = shell(o); if (open) return; info.closed = (info.closed || 0) + 1;
        if (vol < -1e-6 * size) errs.push(`「${(meta.parts.find(p => h.parts[p.key] && inPart(o, h.parts[p.key])) || {}).label || '沒有歸屬的零件'}」的 ${o.name || o.geometry.type} 面朝內（體積 ${vol.toFixed(2)}）`); });
      // 外框（排除 sizeIgnores 的零件）
      const ign = new Set((meta.sizeIgnores || []).map(k => h.parts[k]).filter(Boolean));
      const box = new THREE.Box3();
      h.root.traverse(o => {
        if (!o.isMesh) return;
        for (let p = o; p; p = p.parent) if (ign.has(p)) return;
        box.expandByObject(o, true);
      });
      const s = box.getSize(new THREE.Vector3());
      info.size = { x: +s.x.toFixed(2), y: +s.y.toFixed(2), z: +s.z.toFixed(2) };
      info.min = { x: +box.min.x.toFixed(2), y: +box.min.y.toFixed(2), z: +box.min.z.toFixed(2) };
      const tol = meta.sizeTolerance ?? 0.02;
      for (const ax of ['x', 'y', 'z']) {
        const e = meta.size[ax]; if (e == null) continue;
        const d = (s[ax] - e) / e; info['err_' + ax] = +(d * 100).toFixed(2) + '%';
        if (Math.abs(d) > tol) errs.push(`外框 ${ax} ${s[ax].toFixed(2)} mm，規格 ${e}，誤差 ${(d * 100).toFixed(1)}% > ${tol * 100}%`);
      }
      if (Math.abs(box.min.y) > 0.5) errs.push(`底面應在 y=0，現在 ${box.min.y.toFixed(2)}`);
      if (Math.abs((box.min.x + box.max.x) / 2) > s.x * 0.15 || Math.abs((box.min.z + box.max.z) / 2) > s.z * 0.15) errs.push('x/z 沒有大致置中');
      // controls
      for (const c of meta.controls || []) {
        for (const v of [c.min, (c.min + c.max) / 2, c.max]) {
          try { h.set(c.key, v); } catch (e) { errs.push(`set(${c.key},${v}) 丟例外：${e.message}`); }
          const b2 = new THREE.Box3().setFromObject(h.root, true);
          if (![b2.min.x, b2.max.y].every(Number.isFinite)) errs.push(`set(${c.key},${v}) 後外框非有限值`);
        }
        try { h.set(c.key, c.value); } catch (e) {}
      }
      try { h.set('__unknown__', 1); } catch (e) { errs.push('未知 key 不可丟例外'); }
      for (const k of [...got, null]) { try { h.highlight(k); } catch (e) { errs.push(`highlight(${k}) 丟例外`); } }
      // 拆開方向。沒寫 version 但有 ex 的舊模型（sg90、hcsr04）一樣可以拆，也要檢查
      if (meta.version >= 2 || meta.parts.some(p => p.ex || p.sub)) {
        const P = meta.parts, exs = P.map(p => p.ex || [0, 0, 0]);
        if (!P.some((p, i) => exs[i].every(v => v === 0))) errs.push('至少一個零件 ex 為 [0,0,0]（留在原位）');
        if (!exs.some(e => e.some(v => v !== 0)) && !P.some(p => p.sub)) errs.push('沒有任何零件有 ex');
        for (const p of P) if (h.parts[p.key].parent !== h.root) errs.push(`part ${p.key} 必須是 root 的直接子物件（拆開時各自移動）`);
        // 零件裡另外移動的物件（sub）各自量外框：一層一層交錯分開的零件，整件的外框本來就會疊在一起
        let G = []; try { G = movers({ meta, parts: h.parts, root: h.root }); } catch (e) { errs.push(e.message); }
        const stays = (a, b) => (P.find(p => p.key === a.key).inside || []).includes(b.key);      // inside：拆開後刻意留在那個零件裡的
        const bx = G.map(g => { const b = new THREE.Box3(); g.meshes.forEach(o => b.expandByObject(o, true)); return b.isEmpty() ? b : b.translate(new THREE.Vector3(...g.ex)); });
        const all = new THREE.Box3(); bx.forEach(b => { if (!b.isEmpty()) all.union(b); }); const o = new THREE.Box3().setFromObject(h.root, true).getSize(new THREE.Vector3()), q = all.getSize(new THREE.Vector3());
        const big = Math.max(o.x, o.y, o.z), ext = Math.max(q.x, q.y, q.z); info.explode = +(ext / big).toFixed(2);
        if (ext > 3 * big) errs.push(`完全拆開後最長 ${ext.toFixed(0)} mm，超過原本最長邊 ${big.toFixed(0)} 的 3 倍`);
        const vol = b => { const s = b.getSize(new THREE.Vector3()); return s.x * s.y * s.z; };
        // 外框重疊只查 v2：sg90 的固定耳和上蓋是同一件塑膠、hcsr04 的超音波束不是實體，外框本來就會疊在一起（sg90 由 kinematics.mjs 量拆開全程的實際穿插體積）
        if (meta.version >= 2) for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { if (G[i].key === G[j].key || stays(G[i], G[j]) || stays(G[j], G[i]) || bx[i].isEmpty() || bx[j].isEmpty() || !bx[i].intersectsBox(bx[j])) continue; const r = vol(bx[i].clone().intersect(bx[j])) / Math.min(vol(bx[i]), vol(bx[j])); if (r > 0.6) errs.push(`拆開後「${G[i].label}」和「${G[j].label}」外框仍重疊 ${(r * 100).toFixed(0)}%`); }
        for (const p of P) { if (p.label.length > 10) errs.push(`「${p.label}」超過 10 字`); if (p.desc.length < 8 || p.desc.length > 45) errs.push(`「${p.label}」說明 ${p.desc.length} 字，要 8～45 字`); }
      }
      try { h.dispose(); } catch (e) { errs.push('dispose 丟例外'); }
    }
  }
}
console.log(JSON.stringify({ file: path.basename(file), ok: errs.length === 0, errors: errs, info }, null, 1));
process.exit(errs.length ? 1 : 0);
