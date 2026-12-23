/* ltb-kit 決策流程圖＋紀錄面板（2026-12-10，RoverKit 式做法第 3、5 項）
 * 模擬旁邊放一張流程圖，模擬每跑一次就亮起實際走過的方塊與分支；點方塊看對應的程式行或公式。
 *
 *   const F = await import('/ltb-kit/flow.js');
 *   const flow = F.mountFlow(容器, {
 *     title: '程式流程',
 *     rows: [
 *       { id: 'read', text: 'd = getDistance()', lines: [2] },                 // 一般方塊
 *       { id: 'dec', kind: 'decision', text: 'd < 10？', lines: [3],
 *         yes: [{ id: 'back', text: '後退', lines: [4, 5] }],                  // 分支裡的方塊
 *         no: [], cont: 'no' },                                                // cont：哪一邊繼續往下（空陣列＝直接往下）
 *     ],
 *     onTap(node) {}                                                          // 點方塊（例如標出程式行）
 *   });
 *   flow.show(['read', 'dec', 'dec:yes', 'back']);   // 目前走過的方塊與分支（'決策id:yes|no'）
 *
 *   const log = F.mountLog(容器, { title: '量測紀錄', columns: ['時間', '實際', …], file: '量測紀錄' });
 *   log.add(['…', …], '序列埠格式的一行文字');      // 最多保留 200 筆；可匯出 CSV
 */
const CSS = `
.ltbf{margin:12px 0;border:1px solid #d8d2c4;border-radius:10px;background:#fbfaf6;padding:10px 12px;font-size:13.5px;color:#2b2a27}
.ltbf h4{margin:0 0 8px;font-size:14px}
.ltbf-col{display:flex;flex-direction:column;align-items:stretch;gap:0}
.ltbf-node{display:block;width:100%;text-align:left;border:1.5px solid #b9b2a0;border-radius:8px;background:#fff;padding:7px 10px;font:inherit;color:inherit;line-height:1.35;min-height:38px}
.ltbf-node.start,.ltbf-node.end{border-radius:18px}
.ltbf-node.decision{border-style:solid;border-width:1.5px 1.5px 1.5px 6px;border-color:#b9b2a0 #b9b2a0 #b9b2a0 #c08a2b;background:#fffaf0}
.ltbf-node.bad{border-color:#c9a59c;background:#fff6f4}
.ltbf-node.good{border-color:#a9c3a3;background:#f5fbf3}
.ltbf-node.on{border-color:#2f5d8a;background:#e8f0f8;box-shadow:0 0 0 2px #2f5d8a33;font-weight:700}
.ltbf-node.bad.on{border-color:#b3412e;background:#fbe6e1}
.ltbf-node.good.on{border-color:#3e7d3a;background:#e3f2df}
.ltbf-arrow{height:16px;margin-left:18px;border-left:2px solid #c9c1ae;position:relative}
.ltbf-arrow.on{border-left-color:#2f5d8a}
.ltbf-split{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-left:12px;padding-left:10px;border-left:2px dashed #e0d9c8}
.ltbf-branch{display:flex;flex-direction:column;gap:0}
.ltbf-blabel{font-size:12px;color:#77705f;padding:2px 0 2px 2px}
.ltbf-blabel.on{color:#2f5d8a;font-weight:700}
.ltbf-cont{font-size:12px;color:#9a927f;padding:4px 2px}
.ltbf-detail{margin-top:8px;min-height:1.3em;color:#4a473f;font-size:13px}
.ltbf-log{max-height:180px;overflow:auto;background:#1f2328;color:#d6e2cf;border-radius:8px;padding:8px 10px;font:12.5px/1.5 ui-monospace,Menlo,monospace}
.ltbf-log div{white-space:pre-wrap}
.ltbf-tools{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
.ltbf-tools button{min-height:36px;padding:4px 12px;border:1px solid #c9c1ae;border-radius:8px;background:#fff;font:inherit;font-size:13px}
.ltbf-code-on{background:#fff3c4;color:#000;border-radius:3px;box-shadow:0 0 0 2px #fff3c4}
`;
function css() {
  if (document.getElementById('ltbf-css')) return;
  const s = document.createElement('style'); s.id = 'ltbf-css'; s.textContent = CSS; document.head.appendChild(s);
}
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

export function mountFlow(container, spec) {
  css();
  const box = el('section', 'ltbf'); box.setAttribute('aria-label', spec.title || '程式流程');
  box.appendChild(el('h4', '', spec.title || '程式流程'));
  const nodes = {}, arrows = [], labels = {};
  const detail = el('div', 'ltbf-detail'); detail.setAttribute('aria-live', 'polite');
  const all = [];
  function nodeBtn(n) {
    const b = el('button', 'ltbf-node ' + (n.kind || 'process'), n.text);
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      detail.textContent = n.detail || '';
      if (spec.onTap) spec.onTap(n);
    });
    nodes[n.id] = b; all.push(n);
    return b;
  }
  function arrow(id) { const a = el('div', 'ltbf-arrow'); a.dataset.to = id; arrows.push(a); return a; }
  const col = el('div', 'ltbf-col');
  spec.rows.forEach((r, i) => {
    if (i > 0) col.appendChild(arrow(r.id));
    col.appendChild(nodeBtn(r));
    if (r.kind === 'decision') {
      const split = el('div', 'ltbf-split');
      for (const side of ['yes', 'no']) {
        const br = el('div', 'ltbf-branch');
        const lab = el('div', 'ltbf-blabel', side === 'yes' ? '是' : '否');
        labels[r.id + ':' + side] = lab; br.appendChild(lab);
        (r[side] || []).forEach((n, j) => { if (j > 0) br.appendChild(arrow(n.id)); br.appendChild(nodeBtn(n)); });
        if (r.cont === side) br.appendChild(el('div', 'ltbf-cont', '↓ 繼續往下'));
        split.appendChild(br);
      }
      col.appendChild(split);
    }
  });
  box.appendChild(col); box.appendChild(detail);
  container.appendChild(box);
  let last = '';
  return {
    box,
    show(path) {
      const key = path.join('|'); if (key === last) return; last = key;
      const on = new Set(path);
      for (const id in nodes) { const v = on.has(id); nodes[id].classList.toggle('on', v); nodes[id].setAttribute('aria-pressed', String(v)); }
      for (const k in labels) labels[k].classList.toggle('on', on.has(k));
      for (const a of arrows) a.classList.toggle('on', on.has(a.dataset.to));
      const endNode = [...path].reverse().map(id => all.find(n => n.id === id)).find(n => n && (n.kind === 'bad' || n.kind === 'good' || n.kind === 'end'));
      box.dataset.result = endNode ? endNode.id : '';
    },
    nodes
  };
}

/** 程式碼逐行包成 span，回傳 mark(行號陣列)；行號從 1 起算 */
export function codeLines(pre) {
  const text = pre.textContent;
  pre.textContent = '';
  const spans = text.split('\n').map((line, i) => {
    const s = el('span', '', line); s.dataset.line = i + 1; pre.appendChild(s);
    if (i < text.split('\n').length - 1) pre.appendChild(document.createTextNode('\n'));
    return s;
  });
  return function mark(lines) {
    const on = new Set(lines || []);
    spans.forEach((s, i) => s.classList.toggle('ltbf-code-on', on.has(i + 1)));
    const first = spans[(lines || [])[0] - 1];
    if (first && first.scrollIntoView) first.scrollIntoView({ block: 'nearest' });
  };
}

export function mountLog(container, opt) {
  css();
  const box = el('section', 'ltbf'); box.setAttribute('aria-label', opt.title);
  box.appendChild(el('h4', '', opt.title));
  if (opt.note) box.appendChild(el('div', 'ltbf-cont', opt.note));
  const mon = el('div', 'ltbf-log'); mon.setAttribute('role', 'log'); mon.setAttribute('aria-live', 'polite');
  box.appendChild(mon);
  const tools = el('div', 'ltbf-tools');
  const exp = el('button', '', '匯出 CSV'); exp.type = 'button';
  const clr = el('button', '', '清除紀錄'); clr.type = 'button';
  tools.appendChild(exp); tools.appendChild(clr); box.appendChild(tools);
  container.appendChild(box);
  let rows = [];
  clr.addEventListener('click', () => { rows = []; mon.textContent = ''; });
  exp.addEventListener('click', () => {
    if (!rows.length) return;
    const q = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
    const csv = '﻿' + [opt.columns, ...rows].map(r => r.map(q).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = (opt.file || '紀錄') + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  return {
    box,
    add(row, line) {
      rows.push(row); if (rows.length > 200) rows.shift();
      const d = el('div', '', line); mon.appendChild(d);
      while (mon.children.length > 200) mon.removeChild(mon.firstChild);
      mon.scrollTop = mon.scrollHeight;
    },
    count() { return rows.length; }
  };
}
