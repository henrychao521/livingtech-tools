// 器材模型模組驗收探針：node tools/ltb3d/probe.mjs ltb-3d/models/<id>.js
// 結構層＋尺寸層＋規則層，輸出 JSON；全部通過 exit 0
import { readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const THREE_PATH = process.env.LTB_THREE || new URL('../../ltb-3d/lib/three.module.min.js', import.meta.url).pathname;
const THREE = await import(pathToFileURL(THREE_PATH).href);
const file = path.resolve(process.argv[2]);
const errs = [], info = {};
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
      // v2：拆開方向
      if (meta.version >= 2) {
        const P = meta.parts, exs = P.map(p => p.ex || [0, 0, 0]);
        if (!P.some((p, i) => exs[i].every(v => v === 0))) errs.push('至少一個零件 ex 為 [0,0,0]（留在原位）');
        if (!exs.some(e => e.some(v => v !== 0))) errs.push('沒有任何零件有 ex');
        for (const p of P) if (h.parts[p.key].parent !== h.root) errs.push(`part ${p.key} 必須是 root 的直接子物件（拆開時各自移動）`);
        const bx = P.map((p, i) => { const b = new THREE.Box3().setFromObject(h.parts[p.key], true); return b.isEmpty() ? b : b.translate(new THREE.Vector3(...exs[i])); });
        const all = new THREE.Box3(); bx.forEach(b => { if (!b.isEmpty()) all.union(b); }); const o = new THREE.Box3().setFromObject(h.root, true).getSize(new THREE.Vector3()), q = all.getSize(new THREE.Vector3());
        const big = Math.max(o.x, o.y, o.z), ext = Math.max(q.x, q.y, q.z); info.explode = +(ext / big).toFixed(2);
        if (ext > 3.6 * big) errs.push(`完全拆開後最長 ${ext.toFixed(0)} mm，超過原本最長邊 ${big.toFixed(0)} 的 3.6 倍`);
        const vol = b => { const s = b.getSize(new THREE.Vector3()); return s.x * s.y * s.z; };
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { if (bx[i].isEmpty() || bx[j].isEmpty() || !bx[i].intersectsBox(bx[j])) continue; const r = vol(bx[i].clone().intersect(bx[j])) / Math.min(vol(bx[i]), vol(bx[j])); if (r > 0.6) errs.push(`拆開後「${P[i].label}」和「${P[j].label}」外框仍重疊 ${(r * 100).toFixed(0)}%`); }
        for (const p of P) { if (p.label.length > 10) errs.push(`「${p.label}」超過 10 字`); if (p.desc.length < 8 || p.desc.length > 45) errs.push(`「${p.label}」說明 ${p.desc.length} 字，要 8～45 字`); }
      }
      try { h.dispose(); } catch (e) { errs.push('dispose 丟例外'); }
    }
  }
}
console.log(JSON.stringify({ file: path.basename(file), ok: errs.length === 0, errors: errs, info }, null, 1));
process.exit(errs.length ? 1 : 0);
