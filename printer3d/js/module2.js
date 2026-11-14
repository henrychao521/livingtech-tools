// 3D 印表機 模組 2：安全闖關
const SCENARIOS = [
  { q: '列印中發現首層沒附著（在亂跑），下一步？', a: '立刻按暫停，重新校正熱床', b: '繼續列印看會不會自己好', correct: 'a', explain: '首層沒附著代表噴頭與熱床距離不對。繼續印只會浪費料 + 噴頭被纏成一坨。應立刻停止重新校正。' },
  { q: '想換線材，正確順序？', a: '加熱噴頭到列印溫度 → 抽出舊絲 → 推入新絲 → 擠出一段確認顏色', b: '直接拉舊絲、塞新絲', correct: 'a', explain: '冷拉線材會讓殘留塑膠卡在加熱頭內造成堵料。一定要加熱到熔點才能拉。' },
  { q: '剛列印完的物件，多久才能徒手摸熱床？', a: '等到 LCD 顯示溫度 < 40°C 才摸', b: '立刻就能摸（已停止加熱）', correct: 'a', explain: '熱床從 60°C 降到 40°C 約需 5 分鐘。即使「停止加熱」按下，餘溫還是會燙人。' },
  { q: '列印過程中聞到刺鼻味（特別是塑膠燒焦味），怎麼辦？', a: '繼續列印但開窗通風', b: '立刻停止列印，找出問題（可能是 ABS 高溫或堵料燒焦）', correct: 'b', explain: 'ABS 含苯乙烯，高溫會釋放有毒煙；堵料燒焦也是元件異常。一定要停止並檢查。' },
  { q: 'PLA 線材受潮會有什麼影響？', a: '列印時噴嘴會發出「啵啵」聲，表面有氣泡', b: '完全不影響，PLA 不吸水', correct: 'a', explain: '線材吸水後高溫汽化，造成擠出不穩、表面粗糙。要密封 + 乾燥劑保存，受潮可用乾燥箱烘 4 小時。' },
  { q: '列印中要把噴頭停一下，正確做法？', a: '直接拔電源', b: '在切片軟體或 LCD 用「暫停」（會把噴頭撐開避免燒物件）', correct: 'b', explain: '直接拔電源會讓噴頭停在物件上，慢慢把那個區塊燒成一坨。要用「暫停」讓機器自動移開噴頭。' },
  { q: '取下列印好的物件，工具用什麼？', a: '徒手用力拔', b: '用平頭鏟刀（spatula）斜插底部、順著底面撬', correct: 'b', explain: '徒手會割傷或拉壞熱床表面。鏟刀要平貼熱床順著底面進入。物件會自然彈起。' },
  { q: '看到加熱頭異常冒煙、變色，立刻？', a: '緊急停止 → 拔電源 → 等冷卻後檢查', b: '繼續列印觀察會不會自己好', correct: 'a', explain: '冒煙是內部材料燒毀的訊號，可能是堵料或加熱棒短路。一定要斷電，避免火災。' },
  { q: '長時間列印（如 8 小時以上），可以無人在場嗎？', a: '可以，現代印表機有過熱保護', b: '建議至少要有人定期檢查（至少每 1 小時一次）', correct: 'b', explain: '即使有保護機制，3D 印表機仍是火災風險來源。建議使用「列印監控攝影機」或定期巡檢。' },
  { q: '列印時，可以伸手進去調整熱床嗎？', a: '可以，但要小心', b: '絕對不可以，X 軸會撞到手', correct: 'b', explain: 'X 軸馬達不知道你的手在那，會直接撞過來。要調整必須先暫停列印。' },
  { q: '密閉小教室長時間列印，最需要注意什麼？', a: '開窗通風或使用有濾網的密閉式印表機', b: '不用管，PLA 是植物做的很安全', correct: 'a', explain: '列印時會釋放超細微粒（UFP）與揮發性有機物（VOC），PLA 也不例外（只是比 ABS 少）。長時間列印要保持通風，密閉腔體+濾網的機種更適合教室。' },
  { q: '從網路下載別人的模型檔來印，正確的做法是？', a: '看清楚授權條款（如 CC 授權），個人學習可印，公開分享或販售要遵守授權', b: '下載得到就是免費的，想怎麼用都可以', correct: 'a', explain: '模型檔受著作權保護。多數平台（Thingiverse、Printables）用 CC 授權——有的要求署名、有的禁止商用。印來賣或改作再發布前，一定要確認授權允許。' },
];
let score = 0;
const PK = 'printer3d_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const list = document.getElementById('scenario-list');
// 作答紀錄（js/sheet-log.js）：情境題全部答完送一筆；重新挑戰＝新的一份
const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', questions: SheetLog.fromScenarios(SCENARIOS) });
const answered = new Set();

// 出題（也用於「重新挑戰」：清掉作答狀態、分數與進度條，重新出一次；門檻不變）
function renderScenarios() {
  if (SLQ && SLQ.count()) SLQ.reset();
  score = 0;
  answered.clear();
  list.innerHTML = '';
  document.getElementById('scenario-result').innerHTML = '';
  document.getElementById('score-display').textContent = score;
  document.getElementById('progress-bar').style.width = '0%';
  SCENARIOS.forEach((s, i) => {
    const div = document.createElement('div');
    div.className = 'scenario';
    div.innerHTML = `<h4>${s.q}</h4><div class="choice-grid"><button class="choice" data-q="${i}" data-c="a">A. ${s.a}</button><button class="choice" data-q="${i}" data-c="b">B. ${s.b}</button></div><div class="feedback-slot"></div>`;
    list.appendChild(div);
  });
  list.querySelectorAll('.choice').forEach(btn => btn.addEventListener('click', () => answerScenario(btn)));
}

function answerScenario(btn) {
  const i = parseInt(btn.dataset.q);
  if (answered.has(i)) return;
  const s = SCENARIOS[i];
  const correct = btn.dataset.c === s.correct;
  if (SLQ) SLQ.answer('s' + i, ['a', 'b', 'c', 'd'].indexOf(btn.dataset.c));
  const parent = btn.closest('.scenario');
  parent.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.c === s.correct) b.classList.add('correct'); if (b === btn && !correct) b.classList.add('wrong'); });
  parent.querySelector('.feedback-slot').innerHTML = `<div class="feedback ${correct ? 'success' : 'error'}">${correct ? '✓' : '✗'} ${s.explain}</div>`;
  if (correct) { score += 10; if (typeof SoundFX !== 'undefined') SoundFX.success(); } else if (typeof SoundFX !== 'undefined') SoundFX.error();
  answered.add(i);
  document.getElementById('score-display').textContent = score;
  document.getElementById('progress-bar').style.width = Math.min(100, score / (SCENARIOS.length * 10) * 100) + '%';
  if (answered.size === SCENARIOS.length) {
    if (SLQ) SLQ.finish({ score, max: SCENARIOS.length * 10 });
    if (score >= 110) {
      document.getElementById('scenario-result').innerHTML = `<div class="feedback success" style="margin-top:20px"><strong>🏆 ${score} 分通過！</strong></div>`;
      document.getElementById('unlock').classList.remove('hidden');
      document.getElementById('next-btn').style.opacity = 1;
      document.getElementById('next-btn').style.pointerEvents = 'auto';
      if (typeof SoundFX !== 'undefined') SoundFX.win();
      const p = loadP(); p.module2 = true; p.safetyPassed = true; saveP(p);
    } else {
      document.getElementById('scenario-result').innerHTML = `<div class="feedback error" style="margin-top:20px">${score} 分，未達 110 分，請重新挑戰。</div>
        <button class="btn btn-primary" id="retry-btn" style="margin-top:12px">↺ 重新挑戰</button>`;
      document.getElementById('retry-btn').addEventListener('click', () => {
        renderScenarios();
        list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }
}

renderScenarios();

// 已通過過安全闖關（localStorage 有紀錄）：回頭複習或重新整理時，下一關維持解鎖
(function restorePassed() {
  const p = loadP();
  if (!(p.module2 || p.safetyPassed)) return;
  document.getElementById('unlock').classList.remove('hidden');
  const next = document.getElementById('next-btn');
  next.style.opacity = 1;
  next.style.pointerEvents = 'auto';
})();

/* ── 真實事故案例參考面板 ──────────────────────────────── */
;(function () {
  const CARD_ACCIDENT = 'background:#fff7ed;border-left:4px solid #f97316;border-radius:8px;padding:14px 16px;margin-bottom:10px';
  const CARD_RESEARCH = 'background:#eff6ff;border-left:4px solid #3b82f6;border-radius:8px;padding:14px 16px;margin-bottom:10px';
  const CARD_GOV     = 'background:#f0fdf4;border-left:4px solid #22c55e;border-radius:8px;padding:14px 16px;margin-bottom:10px';
  const TL = 'font-size:12px;color:#1d4ed8;text-decoration:underline;word-break:break-all';

  const sec = document.createElement('section');
  sec.className = 'panel';
  sec.innerHTML = `
    <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:6px">⚠️ 真實事故案例參考</h3>
    <p style="color:#64748b;font-size:14px;margin-bottom:16px">以下為國內外真實發生的 3D 列印相關事故，作為模組安全規範的具體佐證。</p>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">🔥 3D 印表機過熱起火的死亡事故｜美國舊金山，2020 年</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">2020 年，美國舊金山的 Calvin Yu 在家中因一台 Tronxy X5SA 3D 印表機過熱、引燃沙發而起火，他因燒傷過世。舊金山消防局認定起火原因是這台印表機。他的父母之後對印表機製造商 Tronxy 與阿里巴巴（印表機購自它旗下的 AliExpress）提出訴訟。報導提到，有使用者指出 Tronxy 印表機曾有「過熱保護（Thermal Runaway Protection）沒有啟用」的已知問題，但報導也說明這在本案只是推測。</p>
      <a href="https://www.3dnatives.com/en/alibaba-and-tronxy-3d-sued-140620225/" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文報導：3DNatives — Alibaba and Tronxy 3D Sued（英文）</a>
    </div>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">🔥 Bambu Lab A1 熱床線纜召回（觸電與火災風險）｜2024 年</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">Bambu Lab A1 印表機（較小的 A1 mini 不在召回範圍）的熱床線纜如果被彎折或受損，可能造成溫度讀值錯誤，甚至短路、冒出火花或燒穿絕緣層。Bambu Lab 在 2024 年召回 A1，提供全額退款或免費更換熱床與線纜；美國消費品安全委員會（CPSC）也發布了召回公告。</p>
      <a href="https://www.tomshardware.com/3d-printing/bambu-lab-issues-a1-printer-heat-bed-recall-heres-how-to-get-a-free-replacement-part" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文報導：Tom's Hardware — Bambu Lab Issues A1 Printer Heat Bed Recall（英文）</a><br>
      <a href="https://www.cpsc.gov/Recalls/2024/Bambu-Lab-Recalls-A1-3D-Printers-Due-to-Electric-Shock-and-Fire-Hazards" target="_blank" rel="noopener noreferrer" style="${TL}">📄 官方公告：U.S. CPSC — Bambu Lab Recalls A1 3D Printers（英文）</a>
    </div>

    <div style="${CARD_RESEARCH}">
      <div style="font-weight:700;color:#1e40af;margin-bottom:6px">🔬 研究：ABS 列印的排放物與吸入毒性（NIOSH 動物實驗）</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">美國國家職業安全衛生研究所（NIOSH）的研究人員讓大鼠吸入桌上型 3D 印表機列印 ABS 線材時的排放物（2020 年發表於 Inhalation Toxicology）。論文前言指出，先前的研究曾在 ABS 列印過程中偵測到 177 種個別的揮發性有機物（VOCs）；這項實驗的結論則是：在該實驗條件下，ABS 線材的排放物只造成輕微、暫時的肺部與全身毒性。</p>
      <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7673646/" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文研究：Farcas 等（NIOSH）— Inhalation Toxicology 2020（英文，PMC 全文）</a>
    </div>

    <p style="font-size:12px;color:#94a3b8;margin-top:4px">※ 以上連結為公開新聞報導或學術論文，引用於教學安全佐證之用。</p>
  `;
  const nav = document.querySelector('.module-nav-bottom');
  if (nav) nav.parentNode.insertBefore(sec, nav);
})();
