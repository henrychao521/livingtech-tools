// 教師後台 — 進度彙整、匯出匯入

// === 工具設定 ===
// moduleCount 預設 5；onshape 10、frc 6、emerging-tech 6、steam 4（與 pages/module*.html 數量一致）
// physics（物理模擬實驗室）為影片示範頁，只有頁內 12 題觀念小測的完成徽章（physics_progress_v1：quiz_done／quiz_score），
// 沒有五段模組進度，刻意不列入彙整
const TOOLS = [
  { id: 'scrollsaw', name: '線鋸機', emoji: '🪚', key: 'scrollsaw_progress_v1', color: '#FF7A00', url: '../scrollsaw/' },
  { id: 'solder', name: '電烙鐵', emoji: '🔥', key: 'solder_progress_v1', color: '#DC2626', url: '../solder/' },
  { id: 'breadboard', name: '麵包板', emoji: '🔌', key: 'breadboard_progress_v1', color: '#16A34A', url: '../breadboard/' },
  { id: 'printer3d', name: '3D 印表機', emoji: '🖨️', key: 'printer3d_progress_v1', color: '#0891B2', url: '../printer3d/' },
  { id: 'drill', name: '手電鑽', emoji: '🔩', key: 'drill_progress_v1', color: '#7C3AED', url: '../drill/' },
  { id: 'drill-press', name: '鑽床', emoji: '🛠', key: 'dpress_progress_v1', color: '#475569', url: '../drill-press/' },
  { id: 'sander', name: '砂磨機', emoji: '✨', key: 'sander_progress_v1', color: '#D97706', url: '../sander/' },
  { id: 'hand-tools', name: '基本手工具', emoji: '🔨', key: 'ht_progress_v1', color: '#92400E', url: '../hand-tools/' },
  { id: 'structure', name: '橋梁工程師', emoji: '🏗️', key: 'structure_progress_v1', color: '#0E7490', url: '../structure/' },
  { id: 'structure-sim', name: '結構模擬器', emoji: '🏛', key: 'struct_progress_v1', color: '#334155', url: '../structure-sim/' },
  { id: 'simple-machines', name: '簡單機械', emoji: '⚙', key: 'sm_progress_v1', color: '#65A30D', url: '../simple-machines/' },
  { id: 'mechanism', name: '機構運動', emoji: '🎡', key: 'mech_progress_v1', color: '#BE185D', url: '../mechanism/' },
  { id: 'energy', name: '能源系統', emoji: '⚡', key: 'energy_progress_v1', color: '#CA8A04', url: '../energy/' },
  { id: 'powertrain', name: '動力與運輸', emoji: '🚗', key: 'pt_progress_v1', color: '#1D4ED8', url: '../powertrain/' },
  { id: 'hydraulic-arm', name: '液壓手臂', emoji: '💪', key: 'ha_progress_v1', color: '#B91C1C', url: '../hydraulic-arm/' },
  { id: 'microcontroller', name: '微控制器', emoji: '🧠', key: 'mc_progress_v1', color: '#6D28D9', url: '../microcontroller/' },
  { id: 'orthographic', name: '三視圖', emoji: '📐', key: 'ort_progress_v1', color: '#0369A1', url: '../orthographic/' },
  { id: 'design-process', name: '產品設計流程', emoji: '🎯', key: 'dp_progress_v1', color: '#059669', url: '../design-process/' },
  { id: 'frc', name: 'FRC 機器人', emoji: '🤖', key: 'frc_progress_v1', color: '#0066B3', url: '../frc/', moduleCount: 6 },
  { id: 'onshape', name: 'Onshape 3D 建模', emoji: '📐', key: 'onshape_progress_v1', color: '#0091BD', url: '../onshape/', moduleCount: 10 },
  { id: 'emerging-tech', name: '新興科技', emoji: '🚀', key: 'et_progress_v1', color: '#7C3AED', url: '../emerging-tech/', moduleCount: 6 },
  { id: 'mechatronics', name: '機電整合', emoji: '🔧', key: 'mecha_progress_v1', color: '#0F766E', url: '../mechatronics/' },
  { id: 'steam', name: 'STEAM 專題', emoji: '🎨', key: 'steam_progress_v1', color: '#DB2777', url: '../steam/', moduleCount: 4 },
  { id: 'lasercut', name: '雷射切割', emoji: '🔺', key: 'laser_progress_v1', color: '#EA580C', url: '../lasercut/' },
];

// === 分頁切換 ===
function selectTab(tab) {
  const btn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
  if (!btn) return false;
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b === btn);
    b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
    b.tabIndex = b === btn ? 0 : -1;
  });
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.dataset.tab === tab));
  return true;
}
// 頂端導覽連到 #overview／#class／#resources；以前的 #dashboard 等錨點不存在，點了沒反應
const tabFromHash = () => selectTab(location.hash.slice(1));
window.addEventListener('hashchange', tabFromHash);
tabFromHash();
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectTab(btn.dataset.tab);
    history.replaceState(null, '', '#' + btn.dataset.tab);
  });
  // ARIA 分頁：左右方向鍵切換
  btn.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const all = [...document.querySelectorAll('.tab-btn')];
    const next = all[(all.indexOf(btn) + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
    next.focus(); next.click();
  });
});

// 學生名稱來自學生上傳的 JSON 與檔名，兩者都由學生控制，
// 進 innerHTML 之前必須跳脫，否則檔名叫 <img src=x onerror=...>.json 就能在老師的頁面執行程式。
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// === 正字劃記：老師登記簿的習慣，一個「正」五筆＝五個模組 ===
// 筆順：上橫、中豎、右短橫、左豎、下橫。完成的筆畫用墨色，還沒完成的淡淡留著當格線。
const TALLY_STROKES = ['M3 3H17', 'M10 3V17', 'M10 10H15', 'M5 10V17', 'M2 17H18'];
function tally(done, total) {
  let html = '';
  for (let g = 0; g * 5 < total; g++) {
    const n = Math.min(5, total - g * 5);
    html += '<svg viewBox="0 0 20 20" fill="none" stroke-width="1.8" stroke-linecap="round">' +
      TALLY_STROKES.slice(0, n).map((d, i) => `<path class="${g * 5 + i < done ? 'on' : 'off'}" d="${d}"/>`).join('') +
      '</svg>';
  }
  return `<span class="tally" role="img" aria-label="完成 ${done}／${total} 個模組">${html}</span>`;
}
function tallyCell(done, total) {
  return `<span class="tally-wrap">${tally(done, total)}<span class="frac">${done}／${total}</span></span>`;
}

// === 進度計算核心（各工具模組數可變：onshape 10、frc 6、其餘 5） ===
// 各工具欄位略有差異：M2 可能寫 module2 / safetyPassed / module2_score，
// M4 可能寫 module4 旗標或 module4_levels 星數
function computeProgress(p, moduleCount = 5) {
  const lv = p.module4_levels;
  // 匯入的資料是學生自己的檔案，值可能被改成 'yes'、1、'false' 或星數 99；
  // 完成一律當布林看，星數夾在 0–3。
  const stars = lv
    ? Object.values(lv).reduce((a, b) => a + Math.max(0, Math.min(3, Number(b) || 0)), 0)
    : 0;
  let completed = 0;
  for (let n = 1; n <= moduleCount; n++) {
    let done;
    const flag = v => v === true || v === 'true' || v === 1;
    if (n === 2) done = flag(p.module2) || flag(p.safetyPassed) || Number(p.module2_score) > 0;
    else if (n === 4) done = lv ? stars > 0 : flag(p.module4);
    else done = flag(p['module' + n]);
    if (done) completed++;
  }
  return { completed, total: moduleCount, percent: Math.round(completed / moduleCount * 100), stars };
}

// === 計算單一工具進度百分比（本機） ===
function calcToolProgress(tool) {
  let p; try { p = JSON.parse(localStorage.getItem(tool.key)) || {}; } catch { p = {}; }
  const base = computeProgress(p, tool.moduleCount || 5);
  const maxStars = p.module4_levels ? Object.keys(p.module4_levels).length * 3 : 15;

  // 補充模組（目前僅 breadboard 有「剝線基本功」3 關）
  const extras = [];
  if (p.wire_stripping) {
    const lvls = ['L1', 'L2', 'L3'].filter(k => p.wire_stripping[k]).length;
    extras.push({ label: '剝線基本功', done: lvls, total: 3 });
  }

  return { ...base, maxStars, extras, raw: p };
}

// === 渲染本機進度 ===
function renderLocalProgress() {
  const container = document.getElementById('local-progress');
  let html = `<div class="ledger"><table><thead><tr><th>工具</th><th>已完成模組</th><th class="num">完成率</th><th class="num">模擬星數</th><th>連結</th></tr></thead><tbody>`;
  TOOLS.forEach(t => {
    const p = calcToolProgress(t);
    const extras = (p.extras || []).map(e =>
      `<span class="sub">補充・${e.label} ${e.done}／${e.total}</span>`
    ).join('');
    html += `<tr>
      <td class="tool-name">${esc(t.name)}</td>
      <td>${tallyCell(p.completed, p.total)}${extras}</td>
      <td class="num">${p.percent}%</td>
      <td class="num">★ ${p.stars}／${p.maxStars}</td>
      <td><a href="${esc(t.url)}" aria-label="開啟${esc(t.name)}">開啟</a></td>
    </tr>`;
  });
  html += '</tbody></table></div>';
  container.innerHTML = html;
}
renderLocalProgress();

// === 匯出本機進度 JSON ===
window.exportProgressJSON = function() {
  const data = {
    exportTime: new Date().toISOString(),
    platform: 'livingtech-tools',
    tools: {},
  };
  TOOLS.forEach(t => {
    let p; try { p = JSON.parse(localStorage.getItem(t.key)); } catch {}
    if (p) data.tools[t.id] = p;
  });
  const studentName = prompt('請輸入學生姓名（或班級_座號_姓名，如「701_15_王小明」）：', '');
  if (!studentName) return;
  data.studentName = studentName;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${studentName.replace(/[/\\?%*:|"<>]/g, '_')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
  if (typeof SoundFX !== 'undefined') SoundFX.success();
  alert('進度已匯出。把這個 JSON 檔交給老師即可。');
};

// === 匯入個人進度 ===
window.importProgressJSON = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.tools) throw new Error('格式不對');
      Object.entries(data.tools).forEach(([toolId, prog]) => {
        const tool = TOOLS.find(t => t.id === toolId);
        if (tool) localStorage.setItem(tool.key, JSON.stringify(prog));
      });
      alert(`✓ 匯入完成（${data.studentName || '未具名'}）`);
      renderLocalProgress();
    } catch (err) {
      alert('檔案格式錯誤：' + err.message);
    }
  };
  reader.readAsText(file);
};

// === 清除本機進度 ===
window.clearLocalProgress = function() {
  if (!confirm('確定要清除本機所有進度嗎？此操作無法復原。')) return;
  TOOLS.forEach(t => localStorage.removeItem(t.key));
  alert('已清除');
  renderLocalProgress();
};

// === 班級檔案上傳 ===
const uploadZone = document.getElementById('upload-zone');
const uploadInput = document.getElementById('upload-input');
const classData = []; // { studentName, tools: {scrollsaw: {...}, ...} }

// 點擊交給 <label> 原生行為（input 在 label 裡），不再另外呼叫 click()，鍵盤操作時才不會開兩次對話框
uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('over'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('over'));
uploadZone.addEventListener('drop', e => {
  e.preventDefault();
  uploadZone.classList.remove('over');
  handleFiles(e.dataTransfer.files);
});
uploadInput.addEventListener('change', e => handleFiles(e.target.files));

// 2026-09-25 三模型審查：以前用 files.length 當終點，混入非 .json 檔、或最後讀完的那份解析失敗時，
// 計數永遠湊不滿，表格就不會出現。改成只數 .json，且成功、失敗都算讀完，最後一併列出失敗的檔名。
function handleFiles(files) {
  const jsonFiles = Array.from(files).filter(f => f.name.toLowerCase().endsWith('.json'));
  const skipped = files.length - jsonFiles.length;
  const failed = [];
  let pending = jsonFiles.length;
  if (pending === 0) {
    showUploadNotice([], skipped);
    return;
  }
  const finish = () => {
    if (--pending > 0) return;
    renderClassResult();
    showUploadNotice(failed, skipped);
  };
  jsonFiles.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('不是進度檔');
        // 從檔名取出學生資訊（如果 JSON 沒有）；姓名可能被填成數字，一律轉字串
        data.studentName = String(data.studentName || file.name.replace(/\.json$/i, ''));
        // 替換重複的學生
        const existingIdx = classData.findIndex(d => d.studentName === data.studentName);
        if (existingIdx >= 0) classData[existingIdx] = data;
        else classData.push(data);
      } catch (err) {
        console.error('Parse failed:', file.name, err);
        failed.push(file.name);
      }
      finish();
    };
    reader.onerror = () => { failed.push(file.name); finish(); };
    reader.readAsText(file);
  });
}

function showUploadNotice(failed, skipped) {
  const box = document.getElementById('upload-notice');
  if (!box) return;
  const msgs = [];
  if (failed.length) msgs.push(`${failed.length} 個檔案無法讀取（${failed.map(esc).join('、')}），請確認是從「匯出進度」取得的 JSON。`);
  if (skipped) msgs.push(`略過 ${skipped} 個不是 .json 的檔案。`);
  box.innerHTML = msgs.map(m => `<div class="feedback error" style="margin-top:10px">${m}</div>`).join('');
}

function renderClassResult() {
  const result = document.getElementById('class-result');
  if (classData.length === 0) {
    result.innerHTML = '';
    return;
  }
  // 排序：按學生名（如果是 班_座_名 格式會自動排序）
  classData.sort((a, b) => String(a.studentName).localeCompare(String(b.studentName)));

  // 統計
  const stats = TOOLS.map(t => {
    const counts = { count: 0, totalCompleted: 0, totalStars: 0 };
    classData.forEach(d => {
      if (d.tools && d.tools[t.id]) {
        counts.count++;
        const p = computeFromRaw(d.tools[t.id], t.moduleCount || 5);
        counts.totalCompleted += p.completed;
        counts.totalStars += p.stars;
      }
    });
    return { tool: t, ...counts };
  });

  // 總覽：三個數字＋依平均完成率由低到高排的工具（最上面＝最需要補強）
  const used = stats.filter(s => s.count > 0).map(s => {
    const total = s.tool.moduleCount || 5;
    const avgComplete = s.totalCompleted / s.count;
    return { ...s, total, avgComplete, rate: avgComplete / total, avgStars: s.totalStars / s.count };
  }).sort((a, b) => a.rate - b.rate || b.count - a.count);
  const allDone = used.reduce((n, s) => n + s.totalCompleted, 0);
  let html = `<h3 class="block-title">班級總覽</h3>
    <div class="figures">
      <div class="figure"><span class="label">學生</span><span class="value">${classData.length}<small>人</small></span></div>
      <div class="figure"><span class="label">有學生交進度的工具</span><span class="value">${used.length}<small>／${TOOLS.length} 個</small></span></div>
      <div class="figure"><span class="label">平均每人完成</span><span class="value">${(allDone / classData.length).toFixed(1)}<small>個模組</small></span></div>
    </div>`;
  if (used.length) {
    html += `<h3 class="block-title">各工具完成情形<span class="note">（依平均完成率由低到高）</span></h3>
      <div class="ledger rank"><table><thead><tr><th>工具</th><th class="num">使用人數</th><th>平均完成率</th><th class="num">平均完成</th><th class="num">平均星數</th></tr></thead><tbody>`;
    used.forEach((s, i) => {
      html += `<tr${i === 0 && used.length > 1 ? ' class="focus"' : ''}>
        <td class="tool-name">${esc(s.tool.name)}</td>
        <td class="num">${s.count}／${classData.length}</td>
        <td><span class="bar"><i style="width:${Math.round(s.rate * 100)}%"></i></span> ${Math.round(s.rate * 100)}%</td>
        <td class="num">${s.avgComplete.toFixed(1)}／${s.total} 模組</td>
        <td class="num">★ ${s.avgStars.toFixed(1)}</td>
      </tr>`;
    });
    html += '</tbody></table></div>';
  }

  // 個別進度：只列有學生交進度的工具（CSV 匯出仍是全部工具）
  const cols = TOOLS.filter(t => used.some(s => s.tool.id === t.id));
  html += `<h3 class="block-title">個別進度</h3>
    <p class="note" style="margin-bottom:12px">正字＝完成模組，★＝模組 4 模擬關卡星數，「測驗」＝模組 2 測驗分數。只列有學生交進度的 ${cols.length} 個工具，匯出 CSV 會包含全部 ${TOOLS.length} 個。</p>
    <div class="ledger roster"><table><thead><tr><th>學生</th>`;
  cols.forEach(t => html += `<th>${esc(t.name)}</th>`);
  html += `<th class="num">總計</th></tr></thead><tbody>`;
  const grandTotal = TOOLS.reduce((s, t) => s + (t.moduleCount || 5), 0);
  classData.forEach(d => {
    // 檔名慣例「班級_座號_姓名」拆成兩行顯示，名字不再被斷在中間
    const m = String(d.studentName).match(/^(\d+)_(\d+)_(.+)$/);
    const who = m ? `<span class="seat">${esc(m[1])} 班 ${esc(m[2])} 號</span><span class="who">${esc(m[3])}</span>`
                  : `<span class="who">${esc(d.studentName)}</span>`;
    html += `<tr><td>${who}</td>`;
    let totalComplete = 0, totalStars = 0;
    TOOLS.forEach(t => {
      const raw = d.tools && d.tools[t.id];
      const shown = cols.includes(t);
      if (!raw) {
        if (shown) html += `<td class="empty" aria-label="未交">—</td>`;
        return;
      }
      const p = computeFromRaw(raw, t.moduleCount || 5);
      totalComplete += p.completed;
      totalStars += p.stars;
      if (!shown) return;
      // 知識類模組 2 只要答完就記完成，分數才看得出是真的會還是猜的
      const q2 = Number(raw.module2_score);
      const q2txt = Number.isFinite(q2) && q2 > 0 ? `　測驗 ${q2}` : '';
      html += `<td><span class="cell">${tally(p.completed, p.total)}<span class="meta">${p.completed}／${p.total}　★${p.stars}${q2txt}</span></span></td>`;
    });
    html += `<td class="num"><strong>${totalComplete}／${grandTotal}</strong><span class="sub">★ ${totalStars}</span></td></tr>`;
  });
  html += '</tbody></table></div>';

  result.innerHTML = html;
}

function computeFromRaw(p, moduleCount = 5) {
  return computeProgress(p, moduleCount);
}

// === 匯出班級 CSV ===
window.exportClassCSV = function() {
  if (classData.length === 0) {
    alert('請先在「班級彙整」分頁上傳學生 JSON 檔。');
    return;
  }
  const rows = [['學生'].concat(TOOLS.flatMap(t => [`${t.name}-完成模組`, `${t.name}-星數`]))];
  classData.forEach(d => {
    const row = [d.studentName];
    TOOLS.forEach(t => {
      const raw = d.tools && d.tools[t.id];
      if (!raw) { row.push('—', '—'); return; }
      const p = computeFromRaw(raw, t.moduleCount || 5);
      row.push(p.completed, p.stars);
    });
    rows.push(row);
  });
  // CSV：內層雙引號要成雙，且 = + - @ 開頭的儲存格在 Excel 會被當公式執行，
  // 學生名稱是自己取的，先加單引號中和。Tab／CR 開頭也要擋（OWASP CSV Injection）。
  const cell = v => {
    let t = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return '"' + t.replace(/"/g, '""') + '"';
  };
  const csv = rows.map(r => r.map(cell).join(',')).join('\n');
  // 加 BOM 讓 Excel 正確顯示中文
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  // 檔名用當地日期（sv 的格式就是 2026-12-26）；toISOString 是世界標準時間，早上 8 點前會變成前一天
  a.download = `班級進度_${new Date().toLocaleDateString('sv')}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
};

// === 教學資源卡 ===
const RESOURCE_DESC = {
  scrollsaw:  '木工基礎工具：認識線鋸機、安全操作、切割路徑模擬、創作挑戰。',
  solder:     '電子焊接：烙鐵結構、5 種焊接姿勢、潤濕原理、9 種焊點品質鑑定。',
  breadboard: '電路入門：麵包板連通邏輯、5 關修錯模擬、故障圖鑑＋補充剝線基本功。',
  printer3d:  '加減成型：FDM 工作流程、切片參數模擬、校正立方體診斷、故障排除。',
  frc:        'FRC 機器人工程：254 隊伍案例、工程設計流程、策略模擬、工程筆記範本。',
  onshape:    'CAD 入門：雲端 Onshape、草圖→特徵 8 步驟、4 種建模方式、機構與 CAE 模擬。',
};
const resourceGrid = document.getElementById('resource-grid');
TOOLS.forEach(t => {
  const row = document.createElement('tr');
  const n = t.moduleCount || 5;
  row.innerHTML = `
    <td class="tool-name">${esc(t.name)}</td>
    <td>${RESOURCE_DESC[t.id] ? esc(RESOURCE_DESC[t.id]) : `<span class="note">${n} 個模組</span>`}</td>
    <td><a href="${esc(t.url)}" aria-label="開啟${esc(t.name)}">開啟</a></td>
  `;
  resourceGrid.appendChild(row);
});
