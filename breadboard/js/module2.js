// 麵包板平台 模組 2：安全闖關
const SCENARIOS = [
  {
    q: 'LED 接到電源前，最重要的是？',
    a: '確認 LED 方向（長腳接正、短腳接負）並串聯電阻',
    b: '直接把 LED 兩腳跨接到電池兩極',
    correct: 'a',
    explain: 'LED 沒有電阻保護會被電流燒毀。沒有方向也不會發光。串電阻 + 認方向是不變的兩個原則。'
  },
  {
    q: '電池正極不小心直接連到負極會發生什麼？',
    a: '電池會發熱、變形，甚至爆炸',
    b: '沒事，電池會自動斷電',
    correct: 'a',
    explain: '這就是「短路」。外部電路沒有電阻（負載）擋住電流，電流只受電池內電阻限制而暴增，電池內部因此急速發熱。要立刻拔掉電源並通報老師。'
  },
  {
    q: '電路接好但 LED 不亮，第一步該做什麼？',
    a: '增加電池數量',
    b: '檢查極性、跳線是否插穩、有沒有插錯直行',
    correct: 'b',
    explain: '90% 的故障都是接線錯誤。應系統性檢查每一段：電源 → 電阻 → LED → 回到電源。增加電池會燒掉元件。'
  },
  {
    q: '麵包板的 a1-b1-c1-d1-e1 之間：',
    a: '互相連通（金屬條相連）',
    b: '互相獨立',
    correct: 'a',
    explain: '同一直行 5 個洞（同數字、不同字母，如 a1-e1）內部金屬條相連。上半（a-e）與下半（f-j）被中央溝槽分開。'
  },
  {
    q: '修改電路前應該？',
    a: '直接拔元件',
    b: '先斷電源（拆掉電池或關開關）',
    correct: 'b',
    explain: '帶電操作可能造成短路、電擊（雖然 5V 對人安全但會燒元件）。養成「斷電才動電路」的習慣。'
  },
  {
    q: '電池盒的正極要接到麵包板，跳線顏色的慣例是？',
    a: '用紅線接到正電源軌（+），負極用黑線接負電源軌（−）',
    b: '混用紅黑線只要連對極性即可',
    correct: 'a',
    explain: '建立顏色慣例：紅 = + / 黑 = − / 其他 = 訊號。長期養成這習慣後，電路除錯變得很容易。'
  },
  {
    q: '電阻插反方向會怎樣？',
    a: '電阻會燒掉',
    b: '電阻沒有方向，正反一樣',
    correct: 'b',
    explain: '電阻沒有極性，正反都行。但 LED、二極體、電容（極性電容）有極性，插反有可能燒毀。'
  },
  {
    q: '看到電子元件冒煙、變色、變形，立刻怎麼做？',
    a: '繼續觀察看看會不會自己好',
    b: '立刻斷電源，等冷卻後再檢查',
    correct: 'b',
    explain: '冒煙是內部結構毀損的訊號。斷電 → 通風 → 等冷卻 → 找出原因（通常是短路或元件規格不對）→ 換新元件。'
  },
  {
    q: '電容（capacitor）有極性的那種，正極接錯會？',
    a: '只是不工作而已',
    b: '電容會鼓起，嚴重時爆炸',
    correct: 'b',
    explain: '電解電容（圓柱形、有金屬殼）有極性：本體負極側印有色帶（−）標示，接腳長者為正極。接反會讓化學反應失控、內部氣體膨脹。陶瓷電容（像小盤子）才沒有極性。'
  },
  {
    q: '所有元件的負極（地、GND）應該連到哪？',
    a: '麵包板的負電源軌（−）',
    b: '隨便找個沒用到的洞',
    correct: 'a',
    explain: '負電源軌是整個電路的「共同地」，所有元件回流都到這。共地是電子電路的基本原則。'
  },
];

let scenarioScore = 0;
// 作答紀錄（js/sheet-log.js）：10 題全部答完送一筆；重新作答＝新的一份
const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', questions: SheetLog.fromScenarios(SCENARIOS) });
const PROGRESS_KEY_BB = 'breadboard_progress_v1';
function loadBBProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY_BB)) || {}; } catch { return {}; }
}
function saveBBProgress(p) {
  localStorage.setItem(PROGRESS_KEY_BB, JSON.stringify(p));
}

function renderScenarios() {
  const list = document.getElementById('scenario-list');
  SCENARIOS.forEach((s, i) => {
    const div = document.createElement('div');
    div.className = 'scenario';
    div.innerHTML = `
      <h4>${s.q}</h4>
      <div class="choice-grid">
        <button class="choice" data-q="${i}" data-c="a">A. ${s.a}</button>
        <button class="choice" data-q="${i}" data-c="b">B. ${s.b}</button>
      </div>
      <div class="feedback-slot"></div>
    `;
    list.appendChild(div);
  });
  list.querySelectorAll('.choice').forEach(btn => btn.addEventListener('click', () => answer(btn)));
}

const answered = new Set();
function answer(btn) {
  const i = parseInt(btn.dataset.q);
  const choice = btn.dataset.c;
  if (answered.has(i)) return;
  const s = SCENARIOS[i];
  const correct = choice === s.correct;
  if (SLQ) SLQ.answer('s' + i, ['a', 'b', 'c', 'd'].indexOf(choice));
  const parent = btn.closest('.scenario');
  parent.querySelectorAll('.choice').forEach(b => {
    b.disabled = true;
    if (b.dataset.c === s.correct) b.classList.add('correct');
    if (b === btn && !correct) b.classList.add('wrong');
  });
  parent.querySelector('.feedback-slot').innerHTML =
    `<div class="feedback ${correct ? 'success' : 'error'}">${correct ? '✓ 答對！' : '✗ 不正確。'} ${s.explain}</div>`;
  if (correct) {
    scenarioScore += 10;
    if (typeof SoundFX !== 'undefined') SoundFX.success();
  } else if (typeof SoundFX !== 'undefined') SoundFX.error();
  answered.add(i);
  document.getElementById('score-display').textContent = scenarioScore;
  document.getElementById('progress-bar').style.width = scenarioScore + '%';
  if (answered.size === SCENARIOS.length) {
    if (SLQ) SLQ.finish({ score: scenarioScore, max: SCENARIOS.length * 10 });
    const result = document.getElementById('scenario-result');
    if (scenarioScore >= 90) {
      result.innerHTML = `<div class="feedback success" style="margin-top:20px"><strong>🏆 ${scenarioScore} 分通過！</strong></div>`;
      document.getElementById('unlock').classList.remove('hidden');
      document.getElementById('next-btn').style.opacity = 1;
      document.getElementById('next-btn').style.pointerEvents = 'auto';
      if (typeof SoundFX !== 'undefined') SoundFX.win();
      const prog = loadBBProgress();
      prog.module2 = true; prog.safetyPassed = true;
      saveBBProgress(prog);
    } else {
      result.innerHTML = `<div class="feedback error" style="margin-top:20px">${scenarioScore} 分，未達 90 分。按下方按鈕重新作答。<br><button type="button" class="btn btn-primary" id="retry-scenario" style="margin-top:12px">🔄 重新挑戰</button></div>`;
      document.getElementById('retry-scenario').addEventListener('click', resetScenarios);
    }
  }
}

// 未達 90 分：清掉情境題作答狀態重新作答（不必重新整理頁面）
function resetScenarios() {
  if (SLQ) SLQ.reset();
  scenarioScore = 0;
  answered.clear();
  const list = document.getElementById('scenario-list');
  list.querySelectorAll('.scenario').forEach(div => {
    div.querySelectorAll('.choice').forEach(b => { b.disabled = false; b.classList.remove('correct', 'wrong'); });
    div.querySelector('.feedback-slot').innerHTML = '';
  });
  document.getElementById('scenario-result').innerHTML = '';
  document.getElementById('score-display').textContent = 0;
  document.getElementById('progress-bar').style.width = '0%';
  list.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
renderScenarios();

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
    <p style="color:#64748b;font-size:14px;margin-bottom:16px">以下為麵包板與電子實驗相關的安全事故案例與研究資料。</p>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">💥 電解電容有極性，接反會短路或損壞｜原廠使用注意事項</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">日本貴彌功（Nippon Chemi-Con）的鋁電解電容使用注意事項寫明：鋁電解電容有極性，<strong>絕對不可以加上反向電壓或交流電壓</strong>；極性接反會讓電容短路或損壞，洩壓閥也會提早打開。安裝之前要先確認極性，極性標示印在電容本體上。</p>
      <a href="https://www.chemi-con.co.jp/products/relatedfiles/capacitor/catalog/al-precaution-e.pdf" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：Nippon Chemi-Con — Precautions and Guidelines (Aluminum Electrolytic Capacitors)（英文，PDF）</a>
    </div>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">🔋 9V 電池短路會起火｜兩極很近，金屬物一碰就短路</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">美國愛達荷州保險局（該州的消防主管單位 State Fire Marshal 設在這個機關底下）的電池安全宣導指出：9V 電池的正負兩極靠得很近，<strong>金屬物同時碰到兩極就會短路，產生的熱足以引起火災</strong>；不要把 9V 電池和迴紋針、硬幣、筆或其他電池放在同一個抽屜，也有火災是因為 9V 電池和其他金屬物一起丟進垃圾而引起；電量不足的電池仍可能有足夠的電引起火災。</p>
      <a href="https://doi.idaho.gov/psa/9-volt-battery-safety/" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：Idaho Department of Insurance — 9-Volt Battery Safety（英文）</a>
    </div>

    <div style="${CARD_RESEARCH}">
      <div style="font-weight:700;color:#1e40af;margin-bottom:6px">✈️ FAA 持續記錄：航空器上的鋰電池冒煙、起火與過熱事件</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">美國聯邦航空管理局（FAA）自 2006 年起，持續彙整它所知道的、發生在航空器上與鋰電池有關的冒煙、起火或極端高溫事件，並公開在網站上（最新件數請看原始頁面的統計圖）。</p>
      <a href="https://www.faa.gov/hazmat/resources/lithium_batteries/incidents" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：FAA — Lithium Battery Incidents（英文）</a>
    </div>

    <p style="font-size:12px;color:#94a3b8;margin-top:4px">※ 以上連結均為政府官方或研究機構文件，引用於教學安全佐證之用。</p>
  `;
  const nav = document.querySelector('.module-nav-bottom');
  if (nav) nav.parentNode.insertBefore(sec, nav);
})();

// 已通過的學生重新進入：保留通關並解鎖下一關（2026-09-26 審查，同電烙鐵模組 2）
(function restorePassed() {
  const prog = loadBBProgress();
  if (!(prog.module2 || prog.safetyPassed)) return;
  document.getElementById('unlock').classList.remove('hidden');
  const next = document.getElementById('next-btn');
  next.style.opacity = 1;
  next.style.pointerEvents = 'auto';
})();
