// 手電鑽 模組 2：安全闖關
const SCENARIOS = [
  { q: '準備鑽孔，工件擺在桌上沒固定，可以直接鑽嗎？', a: '只要小心點就可以', b: '不行！必須先用 C 型夾或桌上虎鉗固定', correct: 'b', explain: '工件沒固定時，鑽頭一旋轉會把工件甩起來變成飛行物——這是手電鑽教室最常見的傷害事故來源。一定要先夾緊。' },
  { q: '長頭髮的同學使用手電鑽，應該怎麼處理？', a: '必須先綁起來、塞進帽子或衣領裡', b: '小心一點就好', correct: 'a', explain: '手電鑽轉速可達 2000 RPM，頭髮一捲入就會被瞬間扯入夾頭，造成頭皮撕裂。長髮、寬鬆袖口、項鍊、圍巾都要先處理。' },
  { q: '同學想單手拿手電鑽鑽孔，這樣對嗎？', a: '對，老師也常常單手用', b: '不對，必須雙手握持（主手握把＋輔助手托電池底座或用側把手）', correct: 'b', explain: '單手操作在鑽頭卡住時，手電鑽會以「鑽頭為軸」反向旋轉甩飛，造成手腕扭傷甚至骨折。雙手握能用身體吸收反作用力。' },
  { q: '想鑽金屬板，應該選哪種鑽頭？', a: '高速鋼（HSS）鑽頭', b: '木工螺旋鑽頭', correct: 'a', explain: '木工鑽頭有「中心尖」，鑽金屬會立刻崩刃還會打滑。鑽金屬一定要用 HSS 或鈷鋼鑽頭，並先用中心衝打點防止偏鑽。' },
  { q: '鑽到一半鑽頭卡住，正確處置？', a: '繼續用力推，硬鑽過去', b: '鬆開扳機 → 切到反轉 → 慢慢退出', correct: 'b', explain: '硬鑽會折斷鑽頭甚至燒馬達。卡鑽多半是進刀過快或鑽頭鈍了，要退出來檢查再繼續。深孔每鑽一段就退一次排屑。' },
  { q: '剛鑽完的金屬鑽頭，多久能徒手摸？', a: '等待數分鐘，先以手背靠近感溫確認不燙，或用鉗子取下', b: '立刻能摸', correct: 'a', explain: '鑽金屬時鑽頭尖端溫度可達 200°C 以上，徒手摸會嚴重燙傷。等待數分鐘後先以手背靠近感溫確認不燙再碰，趕時間就用鉗子取下。' },
  { q: '裝鑽頭時，免鑰匙夾頭要轉到什麼程度才算鎖緊？', a: '手覺得緊就行', b: '轉到轉不動為止（有棘輪的夾頭會發出「咔咔」聲），再搖一搖確認不晃', correct: 'b', explain: '「手覺得緊」常常還沒鎖到底。免鑰匙夾頭要轉到轉不動；有內部棘輪的夾頭，聽到咔咔聲代表已鎖到底（沒有棘輪的就轉到轉不動）。裝好都要搖一搖確認不晃。沒鎖緊鑽頭會在工件內甩動，造成孔徑變大、偏鑽或鑽頭飛出。' },
  { q: '想鎖一顆小螺絲到 MDF 板，扭力環應該怎麼設定？', a: '設定到中低段（約 4–8），離合器會在到位時跳脫', b: '直接用最大鑽孔模式', correct: 'a', explain: '鑽孔模式會把螺絲鎖到斷頭或把板材鎖裂。鎖螺絲要用離合器模式：扭力一夠就跳脫，不會過鎖。' },
  { q: '鑽孔位置上方有電線或水管，發現時怎麼辦？', a: '小心點繼續鑽，避開就好', b: '停止鑽孔，改換位置或用偵測器確認', correct: 'b', explain: '牆內電線、水管的位置無法用肉眼判斷深度。鑽到電線會觸電/起火、鑽到水管會淹水。要用「金屬/電線偵測器」確認再鑽。' },
  { q: '鑽完孔，要把鑽頭從夾頭取下，正確程序？', a: '先檢查鑽頭已停止旋轉 → 拆電池 → 反轉夾頭環取下', b: '直接轉開夾頭就好', correct: 'a', explain: '取鑽頭時若誤觸扳機，鑽頭會旋轉割傷手指。安全的做法是先拆電池斷電，徹底切斷誤觸發風險。' },
  { q: '發現電池包側面明顯鼓脹，還能繼續使用嗎？', a: '停用，更換膨脹電池再操作', b: '沒關係，電池鼓脹是正常老化', correct: 'a', explain: '鋰電池鼓脹代表內部電解質分解、氣體產生——繼續充電或強力擠壓有起火甚至爆炸風險。應立刻停用、放入耐熱袋、送回收處理。' },
  { q: '要在磁磚上鑽孔，可以用電鎚模式加磚石鑽頭嗎？', a: '不行！磁磚要關掉電鎚衝擊，用磁磚專用鑽頭低速鑽', b: '對，電鎚模式加磚石鑽頭效率最高', correct: 'a', explain: '電鎚的衝擊力會讓磁磚瞬間龜裂！磁磚鑽孔要用「無衝擊（純旋轉）模式」＋低速，鑽頭選磁磚／玻璃用的碳化鎢尖頭鑽或鑽石空心鑽（鑽石穴鑽），鑽孔時建議加水冷卻；鑽穿磁磚碰到後面的磚牆，才改回磚石鑽頭＋衝擊模式。' },
  { q: '鑽孔時產生大量熱氣、冒煙，且進展非常緩慢，原因最可能是？', a: '鑽頭已鈍，應立刻停機更換新鑽頭', b: '只是轉速太高，把速度調低後繼續用力硬鑽，不必檢查鑽頭', correct: 'a', explain: '鑽頭磨鈍後無法切削只能「磨」——大量摩擦熱、少量碎屑是典型症狀。繼續硬鑽只會加速磨損並燒焦材料。換新鑽頭才是正確解法。<br>🔎 怎麼確定是「鈍了」？出來的屑變成細粉而不是捲曲的長屑、用正常力量壓也壓不進去、停機後看刃口已經磨圓發亮——這些都是鈍的訊號。<br>↔ 對照模組 5「過熱燒孔」：模組 5 是從「孔燒焦」這個結果往回找原因，可能是轉速、進刀或鑽頭三者之一，所以先試最簡單的「降轉速、加進刀力」，沒改善再換鑽頭。這題多了「進展非常緩慢」的線索，已經指向鑽頭鈍了；降速只能少冒一點煙，鈍的刃口還是切不動。兩者不矛盾：<strong>先判斷原因，再決定處理順序</strong>。' },
  { q: '在橡木硬木上鑽 12mm 大孔，應該選哪個轉速設定？', a: '低速高扭力（Low gear，300–600 RPM）', b: '高速（High gear，1500 RPM 以上）讓鑽頭轉快一點', correct: 'a', explain: '大直徑鑽頭在硬材料中需要高扭力、低轉速（低速檔 Low gear）。高速會讓鑽頭過熱失去硬度。小直徑鑽頭 + 軟材料才適合高速。' },
  { q: '需要向上仰鑽天花板，最安全的姿勢是？', a: '身體靠牆支撐、護目鏡朝上、側臉避開鑽孔方向', b: '站直往上看對準鑽點，這樣比較準確', correct: 'a', explain: '向上仰鑽時，碎屑會直接落入眼睛！必須穿戴包覆式護目鏡、側臉避開鑽孔方向，身體靠牆穩定重心。否則碎屑入眼或鑽頭脫落都會造成重傷。' },
];
let ppeScore = 0;
let score = 0;
// 作答紀錄（js/sheet-log.js）：情境題全部答完送一筆；重新挑戰＝新的一份
const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', questions: SheetLog.fromScenarios(SCENARIOS) });
const PK = 'drill_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const list = document.getElementById('scenario-list');
SCENARIOS.forEach((s, i) => {
  const div = document.createElement('div');
  div.className = 'scenario';
  // 兩個選項的顯示位置每題隨機（原本前 10 題正解是 b,a,b,a… 交替、後 5 題全是 a）；data-c 仍是原始代號，判分與作答紀錄不受影響
  const order = Math.random() < 0.5 ? ['a', 'b'] : ['b', 'a'];
  div.innerHTML = `<h4>${s.q}</h4><div class="choice-grid">${order.map((k, n) => `<button class="choice" data-q="${i}" data-c="${k}">${'AB'[n]}. ${s[k]}</button>`).join('')}</div><div class="feedback-slot"></div>`;
  list.appendChild(div);
});
const answered = new Set();
list.querySelectorAll('.choice').forEach(btn => btn.addEventListener('click', () => {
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
  const total = ppeScore + score;
  document.getElementById('score-display').textContent = total;
  document.getElementById('progress-bar').style.width = Math.min(100, total / 1.8) + '%';
  if (answered.size === SCENARIOS.length) {
    if (SLQ) SLQ.finish({ score, max: SCENARIOS.length * 10 });
    // 必修安全關：情境題要 15 題全對才通過（原本護具 30 分＋答對 9 題＝120 分就過，可以答錯 6 題安全題）
    const wrongCount = SCENARIOS.length - score / 10;
    if (wrongCount === 0) {
      document.getElementById('scenario-result').innerHTML = `<div class="feedback success" style="margin-top:20px"><strong>🏆 ${total} 分通過！</strong></div>`;
      document.getElementById('unlock').classList.remove('hidden');
      document.getElementById('next-btn').style.opacity = 1;
      document.getElementById('next-btn').style.pointerEvents = 'auto';
      if (typeof SoundFX !== 'undefined') SoundFX.win();
      const p = loadP(); p.module2 = true; p.safetyPassed = true; saveP(p);
    } else {
      document.getElementById('scenario-result').innerHTML = `<div class="feedback error" style="margin-top:20px">${total} 分，情境題答錯 ${wrongCount} 題。安全情境題要全部答對才能通過；護具關不必重做，請先看完上面每題的說明，再按下方按鈕重新作答情境題。<br><button type="button" class="btn btn-primary" id="retry-scenario" style="margin-top:12px">🔄 重新挑戰情境題</button></div>`;
      document.getElementById('retry-scenario').addEventListener('click', resetScenarios);
    }
  }
}));

// 情境題未達門檻：只清掉情境題作答狀態重新作答，護具關分數保留
function resetScenarios() {
  if (SLQ) SLQ.reset();
  score = 0;
  answered.clear();
  list.querySelectorAll('.scenario').forEach(div => {
    div.querySelectorAll('.choice').forEach(b => { b.disabled = false; b.classList.remove('correct', 'wrong'); });
    div.querySelector('.feedback-slot').innerHTML = '';
  });
  document.getElementById('scenario-result').innerHTML = '';
  document.getElementById('score-display').textContent = ppeScore;
  document.getElementById('progress-bar').style.width = Math.min(100, ppeScore / 1.8) + '%';
  document.getElementById('part-scenario').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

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
  const CARD_GOV     = 'background:#f0fdf4;border-left:4px solid #22c55e;border-radius:8px;padding:14px 16px;margin-bottom:10px';
  const CARD_RESEARCH = 'background:#eff6ff;border-left:4px solid #3b82f6;border-radius:8px;padding:14px 16px;margin-bottom:10px';
  const TL = 'font-size:12px;color:#1d4ed8;text-decoration:underline;word-break:break-all';

  const sec = document.createElement('section');
  sec.className = 'panel';
  sec.innerHTML = `
    <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:6px">⚠️ 真實事故案例參考</h3>
    <p style="color:#64748b;font-size:14px;margin-bottom:16px">以下為國內外手電鑽操作相關安全事故的官方記錄與研究資料。</p>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">🌀 工件沒夾緊，會跟著鑽頭旋轉、被甩出去</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">美國職業安全衛生署（OSHA）的鑽床安全訓練教材寫明：工件一定要用虎鉗或夾具<strong>固定</strong>；沒有夾緊的工件會跟著旋轉，甚至被機器甩出去，打傷操作者或旁邊的人。這份教材講的是鑽床；本模組的手電鑽操作步驟同樣要求先把工件夾緊。</p>
      <a href="https://www.osha.gov/sites/default/files/2021-04/Drill%20Press%20-%20Trainer%20Script.pdf" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：OSHA — Drill Press Trainer Script（英文，PDF）</a>
    </div>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">💥 鑽孔機具事故預防｜英國 HSE 列出的五件事</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">英國 HSE（Health and Safety Executive）的《Using work equipment safely》在「鑽孔機」一節寫到，為了預防事故：要用夾具或虎鉗固定工件，避免被猛烈旋轉的機器撞擊；操作者要把頭髮綁好，以免被旋轉的主軸、夾頭或刀具捲入；穿合適的工作服，不讓寬鬆衣物被捲入；取下戒指、手套、領帶或圍巾等可能被捲入的物品；戴護目鏡，防止切屑噴進眼睛。</p>
      <a href="https://www.hse.gov.uk/pubns/indg229.pdf" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：HSE INDG229 — Using work equipment safely（英文 PDF）</a>
    </div>

    <div style="${CARD_RESEARCH}">
      <div style="font-weight:700;color:#1e40af;margin-bottom:6px">📊 美國每年約 36～42 萬人次因電動工具與工作坊設備掛急診</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">美國消費品安全委員會（CPSC）2003 年的危害篩檢報告估計，1997–2002 年間，每年約有 36 萬至 42 萬人次因「電動工具與工作坊設備」（這一類也包含手動工具、千斤頂等）到急診就醫；其中電鑽在 2001 年約 5,800 人次。報告也提到，收到的電鑽事故報告中最常見的是電池與充電器問題（48 件中占 32 件）。</p>
      <a href="https://www.cpsc.gov/s3fs-public/pdfs/blk_media_hazard_tools.pdf" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：CPSC — Hazard Screening Report: Power Tools and Workshop Equipment（2003，英文 PDF）</a>
    </div>

    <p style="font-size:12px;color:#94a3b8;margin-top:4px">※ 以上連結均為政府官方或研究機構文件，引用於教學安全佐證之用。</p>
  `;
  const nav = document.querySelector('.module-nav-bottom');
  if (nav) nav.parentNode.insertBefore(sec, nav);
})();

/* ── PPE 裝備安全檢查遊戲 ──────────────────────────────── */
;(function () {
  const ppeSvg   = document.getElementById('ppe-svg');
  const ppeFb    = document.getElementById('ppe-feedback');
  const lockOverlay = document.getElementById('scenario-lock-overlay');
  if (!ppeSvg) return; // PPE section not present (guard)

  /* SVG 疊加（正確放置後注入到 #ppe-svg） */
  const PPE_VISUALS = {
    'drill-goggles': () => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('id', 'ppe-goggles-overlay');
      g.innerHTML = `
        <ellipse cx="104" cy="56" rx="18" ry="10" fill="#1a1a1a"/>
        <ellipse cx="136" cy="56" rx="18" ry="10" fill="#1a1a1a"/>
        <line x1="122" y1="56" x2="118" y2="56" stroke="#1a1a1a" stroke-width="4"/>
        <ellipse cx="104" cy="56" rx="14" ry="7" fill="rgba(135,206,250,.55)"/>
        <ellipse cx="136" cy="56" rx="14" ry="7" fill="rgba(135,206,250,.55)"/>
        <ellipse cx="99" cy="53" rx="4" ry="2" fill="rgba(255,255,255,.7)"/>
        <ellipse cx="131" cy="53" rx="4" ry="2" fill="rgba(255,255,255,.7)"/>
      `;
      return g;
    },
    'drill-sleeves': () => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('id', 'ppe-sleeves-overlay');
      g.innerHTML = `
        <rect x="34" y="192" width="40" height="12" rx="5" fill="#1d4ed8" opacity=".95"/>
        <rect x="34" y="198" width="40" height="5" fill="#1e3a8a"/>
        <rect x="166" y="192" width="40" height="12" rx="5" fill="#1d4ed8" opacity=".95"/>
        <rect x="166" y="198" width="40" height="5" fill="#1e3a8a"/>
      `;
      return g;
    },
    'drill-shoes': () => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('id', 'ppe-shoes-overlay');
      g.innerHTML = `
        <ellipse cx="84" cy="394" rx="20" ry="8" fill="#1f2937"/>
        <ellipse cx="156" cy="394" rx="20" ry="8" fill="#1f2937"/>
        <path d="M66 390 L102 390 L105 394 L62 394 Z" fill="rgba(255,255,255,.25)"/>
        <path d="M138 390 L174 390 L177 394 L134 394 Z" fill="rgba(255,255,255,.25)"/>
      `;
      return g;
    },
  };

  /* 錯誤放置的說明 */
  const PPE_WRONG = {
    'drill-glove':    '布手套可能被旋轉中的夾頭或鑽頭捲入，連手一起拉進去。操作電鑽時雙手（持鑽手與扶工件的手）都不要戴布手套；美國 OSHA 的鑽孔機具訓練講稿也把「戴手套」列為手部重傷的風險之一。',
    'drill-bracelet': '手環、戒指可能被旋轉的夾頭或鑽頭勾住捲入，造成手指嚴重受傷。操作電鑽前應摘下首飾。',
    'drill-loose':    '寬鬆的袖口可能被旋轉的夾頭捲入，造成手臂受傷。先把袖子束緊或捲起再操作。',
  };

  let dragged = null;
  // 作答紀錄：護具關算一題遊戲（放錯不能穿的物品算失誤），完成時單獨送一筆
  let ppeErr = 0;
  const SLP = window.SheetLog && SheetLog.quiz({ kind: 'game', questions: [{ key: 'ppe', t: 'game', stem: '手電鑽護具檢查：護目鏡、束緊袖口、包鞋放到對應部位；手套、手環、寬鬆長袖不能穿戴' }] });
  let ppeDone = 0; // 已正確放置的件數

  const items = document.querySelectorAll('#ppe-items .draggable');
  const zones = document.querySelectorAll('#ppe-character .dropzone');

  function showPpeFb(msg, type) {
    if (!ppeFb) return;
    ppeFb.innerHTML = `<div class="feedback ${type}">${msg}</div>`;
    clearTimeout(ppeFb._t);
    ppeFb._t = setTimeout(() => { if (ppeFb) ppeFb.innerHTML = ''; }, 5000);
  }

  function updateTotalScore() {
    const total = ppeScore + score;
    const disp = document.getElementById('score-display');
    const bar  = document.getElementById('progress-bar');
    if (disp) disp.textContent = total;
    if (bar)  bar.style.width = Math.min(100, total / 1.8) + '%';
  }

  /* Drag handlers */
  items.forEach(item => {
    item.addEventListener('dragstart', e => {
      if (item.classList.contains('placed')) { e.preventDefault(); return; }  // 已放好的不能再拖（否則每拖一次重複加分）
      dragged = item;
      e.dataTransfer.effectAllowed = 'move';
      if (typeof SoundFX !== 'undefined') SoundFX.pop();
    });
    item.addEventListener('click', () => {
      if (item.classList.contains('placed')) return;
      items.forEach(i => i.style.outline = '');
      item.style.outline = '3px solid var(--accent,#F59E0B)';
      dragged = item;
    });
  });

  zones.forEach(zone => {
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.style.borderColor = '#F59E0B'; zone.style.background = 'rgba(245,158,11,.08)'; });
    zone.addEventListener('dragleave', () => { if (!zone.classList.contains('filled')) { zone.style.borderColor = '#cbd5e1'; zone.style.background = ''; } });
    zone.addEventListener('drop', e => { e.preventDefault(); zone.style.borderColor = '#cbd5e1'; zone.style.background = ''; handlePpeDrop(zone); });
    zone.addEventListener('click', () => { if (dragged) handlePpeDrop(zone); });
  });

  function handlePpeDrop(zone) {
    if (!dragged) return;
    if (dragged.classList.contains('placed')) { dragged = null; return; }  // 2026-09-26 審查：避免重複加分
    const accept  = zone.dataset.accept;
    const id      = dragged.dataset.id;
    const correct = dragged.dataset.correct === '1';

    if (id === accept && correct) {
      /* 正確放置 */
      zone.classList.add('filled');
      zone.style.borderColor = '#16a34a';
      zone.style.background  = 'rgba(22,163,74,.08)';
      dragged.classList.add('placed');
      dragged.draggable = false;
      dragged.style.outline = '';

      /* 注入 SVG 視覺 */
      const vFn = PPE_VISUALS[id];
      if (vFn) {
        if (id === 'drill-shoes') {
          const def = ppeSvg.querySelector('#ppe-default-shoes');
          if (def) def.remove();
        }
        ppeSvg.appendChild(vFn());
      }

      ppeScore += 10;
      updateTotalScore();
      ppeDone++;
      if (typeof SoundFX !== 'undefined') SoundFX.success();
      showPpeFb(`✓ 正確！${dragged.querySelector('div div:first-child').textContent} 已穿戴`, 'success');

      if (ppeDone >= 3) {
        if (SLP) { SLP.answer('ppe', ppeErr === 0, { tries: ppeErr + 1 }); SLP.finish(); }
        /* 解鎖情境題 */
        if (typeof SoundFX !== 'undefined') SoundFX.unlock();
        if (lockOverlay) lockOverlay.remove();
        showPpeFb('🎉 裝備檢查完成！向下捲動繼續情境判斷關卡。', 'success');
        const sc = document.getElementById('part-scenario');
        if (sc) setTimeout(() => sc.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
      }
    } else if (correct) {
      /* 放對物品、放錯位置 */
      if (typeof SoundFX !== 'undefined') SoundFX.warn();
      { const el = dragged; el.classList.add('wrong-shake'); setTimeout(() => el.classList.remove('wrong-shake'), 400); }
      // 2026-10 審查：原本顯示的是放錯的那一格，改成查這件裝備真正對應的部位
      const target = document.querySelector(`.dropzone[data-accept="${id}"]`);
      showPpeFb(`位置不對，「${zone.dataset.label}」不是這件裝備的位置${target ? `，請放到「${target.dataset.label}」` : ''}`, 'error');
    } else {
      /* 錯誤物品 */
      if (typeof SoundFX !== 'undefined') SoundFX.error();
      { const el = dragged; el.classList.add('wrong-shake'); setTimeout(() => el.classList.remove('wrong-shake'), 400); }
      const name = dragged.querySelector('div div:first-child')?.textContent || id;
      ppeErr++;
      showPpeFb(`⚠ 「${name}」不能穿戴！${PPE_WRONG[id] || ''}`, 'error');
    }
    dragged = null;
  }
})();
