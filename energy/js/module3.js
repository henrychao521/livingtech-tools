// 能源系統 模組 3：發電過程 8 步驟
const STEPS = [
  { title: '原料 / 能源取得', desc: '燃煤需要開採；天然氣需要鑽井 + 液化海運；鈾礦需要開採提煉；太陽能 / 風力 / 水力是即時取得不需儲存。', tip: '能源「取得」階段就會耗能與排碳——LNG 運輸船載天然氣來台本身就耗大量燃油。' },
  { title: '燃料運送與儲存', desc: '燃料運到電廠後儲存：煤堆放在堆煤場、LNG 儲在冷凍槽（-162°C）、新核燃料先放在乾式的新燃料儲存庫（電廠的水池主要用來存放反應後取出的用過燃料）。再生能源不需此步驟。', tip: '儲存設施本身要花能源維持（冷凍、防鏽、安全監控）。' },
  { title: '能量轉換（產熱）', desc: '化石／核能：燃燒/核反應 → 高溫高壓蒸汽\n再生能源：直接取得動能（風）或位能（水）。', tip: '化石燃料電廠的蒸汽溫度約 500-600°C，（高中延伸）卡諾定律給出的理論效率上限約 60% 多；輕水式核電廠的蒸汽只有約 280-290°C，上限約 45%；實際蒸汽電廠扣掉各種損失後約 33–45%（核能約 33%、燃煤約 38%；燃氣複循環可達 55%）。' },
  { title: '推動渦輪機', desc: '高壓蒸汽（或水/風）推動渦輪葉片，把熱能/動能轉成機械旋轉動能。渦輪是發電廠的核心心臟。', tip: '此階段能源損失約 10-15%（摩擦、葉片效率）。' },
  { title: '發電機產生電能', desc: '渦輪帶動發電機（巨大旋轉磁鐵 + 線圈）產生「三相交流電」。一般電廠輸出 6-25kV。', tip: '發電機效率 95%+，是整個鏈中最高效的環節。' },
  { title: '升壓變電 → 高壓輸電', desc: '電壓拉高到 161kV（一次輸電）至 345kV（超高壓）。電壓越高，電流越低，長距離輸電損失越少（線路損耗 P損 = I²R）。', tip: '台電說明：西部有三條 345kV 南北超高壓輸電線路，是各區域電力互相支援的主要幹線；花蓮主要靠橫越中央山脈的「新東西線」和西部互通，環島電網在花蓮和平以南還有約 48 公里尚未接通（2026 年初）。' },
  { title: '降壓配電到社區', desc: '社區變電站把 161kV 逐級降到 22.8kV（市區配電線）→ 220V/110V 家用電壓。電線桿上的「變壓器」就是此功能。', tip: '雷擊、鳥獸或樹枝碰觸線路，都是區域停電的常見原因。' },
  { title: '家中插座 → 電器使用', desc: '台灣住宅多為單相三線 110V／220V、60Hz 進入分電盤，再分到各個迴路（照明、插座、冷氣、廚房）。電器把電能轉換成最終用途的能量形式。', tip: '從燃料到電器使用，整體能源轉換效率約 30-40%——大部分能量是在發電廠把熱變成電時就以廢熱散掉了；輸配電線路的損失其實只有約 3-5%（台電近年約 3.5-4%）。' },
];

const PK = 'energy_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const stepListEl = document.getElementById('step-list');
const stepDetailEl = document.getElementById('step-detail');
const stepProgressEl = document.getElementById('step-progress');
const nextBtn = document.getElementById('next-btn');
const seenSteps = new Set((loadP().module3_seen) || []);

STEPS.forEach((s, i) => {
  const item = document.createElement('div');
  item.className = 'step-item' + (i === 0 ? ' active' : '') + (seenSteps.has(i) ? ' seen' : '');
  item.innerHTML = `<div class="step-num">${i + 1}</div><div class="step-info"><h5>${s.title}</h5></div>`;
  item.addEventListener('click', () => selectStep(i));
  stepListEl.appendChild(item);
});

function selectStep(i) {
  const s = STEPS[i];
  document.querySelectorAll('.step-item').forEach((el, k) => el.classList.toggle('active', k === i));
  stepDetailEl.innerHTML = `
    <span class="step-step">STEP ${i + 1} / ${STEPS.length}</span>
    <h3>${s.title}</h3>
    <p class="step-desc">${s.desc.replace(/\n/g, '<br>')}</p>
    ${s.tip ? `<div class="step-tip"><strong>💡 提示：</strong>${s.tip}</div>` : ''}
    <div style="display:flex;gap:8px;margin-top:18px">
      ${i > 0 ? `<button class="btn btn-ghost" onclick="selectStep(${i - 1})">← 上一步</button>` : ''}
      ${i < STEPS.length - 1 ? `<button class="btn btn-primary" onclick="selectStep(${i + 1})">下一步 →</button>` : '<span class="btn btn-primary" style="background:#22c55e">已完成全部步驟 ✓</span>'}
    </div>`;
  if (!seenSteps.has(i)) {
    seenSteps.add(i);
    document.querySelectorAll('.step-item')[i].classList.add('seen');
    stepProgressEl.textContent = `已學習 ${seenSteps.size} / ${STEPS.length} 步`;
    const p = loadP();
    p.module3_seen = Array.from(seenSteps);
    if (seenSteps.size === STEPS.length) {
      p.module3 = true; nextBtn.style.opacity = 1; nextBtn.style.pointerEvents = 'auto';
      if (typeof SoundFX !== 'undefined') SoundFX.unlock();
      showToast('🎉 8 步驟全部完成！', 'good');
    }
    saveP(p);
  }
}
window.selectStep = selectStep;
selectStep(0);
stepProgressEl.textContent = `已學習 ${seenSteps.size} / ${STEPS.length} 步`;
// 已學完過（localStorage 有紀錄）→ 重新整理或重新進入時直接解鎖下一關
if (seenSteps.size === STEPS.length || loadP().module3) { nextBtn.style.opacity = 1; nextBtn.style.pointerEvents = 'auto'; }
if (typeof SequencePuzzle === 'function') {
  SequencePuzzle({ mountId: 'seq-puzzle', items: STEPS.map((s, i) => ({ id: i, label: `${i + 1}. ${s.title}` })), onPass: () => { const p = loadP(); p.module3_puzzle = true; saveP(p); showToast('🧩 排序測驗通過！', 'good'); } });
}
