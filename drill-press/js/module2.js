// 鑽床 模組 2：安全闖關
const SCENARIOS = [
  { q: '把鑽頭裝進鑽床夾頭後，下一步？', a: '直接按開關鑽孔', b: '把夾頭鑰匙拔下、確認沒留在夾頭上才開機', correct: 'b', explain: '夾頭鑰匙沒拔下就開機，主軸一轉鑰匙會被甩出並可能造成傷害（OSHA 鑽床訓練講稿）。這是鑽床「永遠的第一守則」：開機前先確認鑰匙在工具盒裡。' },
  { q: '想鑽一塊小金屬片，工件可以用手按住嗎？', a: '絕對不行！要用機用虎鉗或 C 型夾固定在工作台上', b: '小心一點按住就可以', correct: 'a', explain: '小工件最容易被鑽頭咬住甩起來變「飛刀」。鑽床扭力大，徒手按住的工件會直接被扯飛，手指可能被切傷。' },
  { q: '要在不鏽鋼板上鑽 10mm 的孔，要用什麼轉速？', a: '最高速（2400 RPM）', b: '低速（P1–P2，約 500–720 RPM），並加切削液', correct: 'b', explain: '鋼比木材硬，高速會讓鑽頭瞬間燒掉。鑽鋼要降速、加切削液散熱；直徑越大越慢，3mm 以下的小鑽頭可以稍快。轉速由皮帶位置決定。' },
  { q: '長頭髮的同學要操作鑽床，怎麼處理？', a: '必須先綁起來，最好加戴髮網或鴨舌帽', b: '把頭髮塞進衣領就好', correct: 'a', explain: '鑽床主軸轉速 500–2400 RPM，頭髮一捲入就會被瞬間扯入夾頭。長髮、寬鬆袖口、項鍊、圍巾、領帶都要先處理。' },
  { q: '操作鑽床時可以戴布手套嗎？', a: '可以，戴手套才能防鐵屑割手', b: '禁止！手套容易被夾頭捲入', correct: 'b', explain: '「戴手套防割」是很常見的迷思：布手套被夾頭或鑽頭咬住，會把整隻手扯進去——這比被鐵屑割到嚴重得多。鑽床（與所有旋轉機具）操作禁戴手套；怕被鐵屑割，就停機後用毛刷清屑，不要用手碰。' },
  { q: '工件下方應該怎麼處理才能保護工作台？', a: '墊一塊「廢木板」當犧牲層', b: '直接放在工作台上鑽', correct: 'a', explain: '鑽穿瞬間鑽頭會繼續往下，沒墊犧牲層會直接鑽進工作台造成傷害。墊木塊也能減少工件底面爆裂。💬 白話說：「犧牲層」就是一塊專門讓鑽頭鑽壞的廢木板——犧牲它，保護工作台和工件。' },
  { q: '鑽到鐵屑卡在鑽頭周圍，要怎麼清？', a: '用手撥開', b: '停機 → 等鑽頭完全停止 → 用毛刷或鉤子清', correct: 'b', explain: '高速鐵屑像小刀片一樣銳利且燙手，徒手清會割傷+燙傷。停機後仍要等慣性轉完才能伸手。' },
  { q: '進刀時感覺異常吃力（鑽不下去），可能是？', a: '停機檢查——可能鑽頭鈍了或卡屑了，要退鑽排屑', b: '繼續用力推穿過去', correct: 'a', explain: '硬推會折斷鑽頭、傷工件、燒馬達。鑽不動通常代表鑽頭鈍、屑塞滿、轉速錯、或進到硬點——退出來檢查。' },
  { q: '主軸開始轉動後發現工件沒夾穩，怎麼辦？', a: '快速調整一下', b: '立刻關機、等主軸完全停止後再處理', correct: 'b', explain: '主軸轉動中接近工件區會被夾頭、鑽頭、皮帶捲入。任何調整都必須在停機後做。' },
  { q: '鑽完孔結束操作，最後一步？', a: '關機 → 等主軸停止 → 拆下鑽頭 → 清理鐵屑 → 把夾頭鑰匙歸位', b: '直接離開', correct: 'a', explain: '收尾清理是基本禮儀也是安全：留在夾頭上的鑽頭，下一個同學可能誤觸開關被刺傷；散落的鐵屑可能割人。' },
  { q: '要鑽一個 15mm 深的盲孔（不鑽穿），應該怎麼控制深度？', a: '憑感覺手動停，進刀到差不多就好', b: '設定進刀深度限位環到 15mm，限位環擋住進刀、不會再往下鑽（主軸仍在轉，要退鑽後關機）', correct: 'b', explain: '進刀深度限位環（Depth Stop）是鑽床的核心優勢之一。調好後主軸會在精確深度自動頂住，每孔一致，不靠感覺。鑽盲孔（鉸鏈槽、榫孔）必用。' },
  { q: '要把皮帶從 P5（2400 RPM）換到 P1（500 RPM）來鑽鋼板，正確步驟是？', a: '機器停下來後，直接打開皮帶箱快速換帶', b: '先拔插頭（或關總電源）斷電，再開皮帶箱換帶，蓋回後才接電', correct: 'b', explain: '皮帶換位必須在完全斷電狀態下進行。「機器停止」不等於「電源切斷」——誤觸開關或感應啟動都可能讓皮帶在手指上運轉，造成嚴重夾傷。' },
  { q: '用 Forstner 平底鑽頭（直徑 25mm）鑽硬木盲孔，轉速應該選？', a: '最低速（P1–P2，500–720 RPM）', b: '中高速（P4–P5，1700–2400 RPM），轉快才有效率', correct: 'a', explain: 'Forstner 直徑大（15–50mm）、刃面積廣，高速時摩擦熱會讓木材焦黑，鑽頭也快速磨損。大直徑鑽頭一律選最低速段，讓扭力而非轉速做功。' },
  { q: '要在圓柱形木棒上鑽孔，如何固定在工作台上？', a: '用 V 型槽固定塊（V-block）或機用虎鉗的 V 型缺口夾穩', b: '圓柱直接平放工作台，用手按住就好', correct: 'a', explain: '圓柱形工件一旦被鑽頭咬住會瞬間高速旋轉。V 型槽或 V 型鉗口能讓圓柱卡進 V 型溝不轉動，是鑽圓柱的標準固定方式。' },
  // 2026-09-28 教師決定 Q03：增加情境題（15→20 題），補上偏鑽、夾頭沒鎖緊、鑽穿咬住等常見事故
  { q: '要在光滑的鐵板上鑽孔，已經用鉛筆畫好十字，下一步？', a: '直接對準十字下鑽，慢慢壓就好', b: '先用中心衝在十字中心敲一個小凹點，再對準凹點起鑽', correct: 'b', explain: '光滑金屬表面沒有東西讓鑽尖「咬住」，起鑽時鑽頭會滑走，孔位就偏了（偏鑽）。先用中心衝敲出小凹點，鑽尖卡進凹點才不會亂跑。' },
  { q: '用夾頭鑰匙鎖鑽頭，正確的鎖法是？', a: '三個鑰匙孔都插進去鎖一次，平均鎖緊，鎖完輕搖確認不晃', b: '找一個最順手的鑰匙孔用力鎖緊就夠了', correct: 'a', explain: '鑰匙式夾頭有三個鑰匙孔，只鎖一個孔，三爪受力不平均，鑽頭可能在夾頭裡甩動、孔變大，甚至鬆脫飛出。三個孔都鎖一遍，再輕搖確認。' },
  { q: '在薄鐵板上鑽孔，快要鑽穿的時候，進刀力要怎麼調整？', a: '加大力量一口氣壓穿，比較快', b: '放輕進刀力、慢慢穿過，避免鑽頭突然咬住薄板', correct: 'b', explain: '快鑽穿時剩下的材料很薄，鑽頭刃口容易一下子「咬住」薄板，讓工件跟著旋轉。這時要放輕進刀，而且工件一定要夾好。' },
  { q: '鑽孔時薄板突然被鑽頭咬住、跟著轉起來，第一個動作是？', a: '立刻拍下緊急停止鈕，手遠離旋轉區', b: '趕快伸手把薄板抓住，不讓它轉', correct: 'a', explain: '跟著轉的薄板邊緣像旋轉刀片，伸手抓會被割傷甚至捲入。第一時間拍緊急停止鈕、手遠離，等主軸完全停止後再處理。' },
  { q: '在木頭上鑽一個 40mm 深的孔，鑽到一半木屑越來越難排出，怎麼做？', a: '分段進刀：每鑽一小段就把鑽頭退出來排屑，再繼續鑽', b: '一口氣鑽到底，最後再一起清屑', correct: 'a', explain: '深孔的屑會塞在螺旋槽裡，摩擦發熱、焦黑甚至卡斷鑽頭。分段退鑽排屑（Pecking）是深孔的標準做法。' },
  { q: '想在木板上鑽一個 30° 斜角孔，鑽床可以做到嗎？', a: '可以！鬆開工作台的傾斜鎖具，用量角器調到 30° 後鎖緊再鑽', b: '不行，鑽床主軸固定垂直，斜角孔要用手電鑽', correct: 'a', explain: '鑽床工作台多設計為可左右傾斜（通常 ±45°，實際可調範圍依機型而異，以教室機台與說明書為準），鬆開後方傾斜鎖具後能調整角度——這正是鑽床比手電鑽更精確的優勢。傾斜後一定要重新固定工件。' },
];
let ppeScore = 0;
let score = 0;
// 通關門檻：裝備關 30 分（必先完成）＋ 情境題全部答對
// 2026-09-28 教師決定 Q03：15 題答對 9 題（60%）鑑別度不足，改成 20 題答對 16 題
// 2026-11-12：必修安全關比照砂磨機、手電鑽，改成情境題全對才通過（原本可以答錯 4 題安全題）
const PPE_MAX = 30;
const MAX_SCORE = PPE_MAX + SCENARIOS.length * 10;
(function syncScoreText() {
  const max = document.getElementById('score-max'); if (max) max.textContent = MAX_SCORE;
  const rule = document.getElementById('pass-rule'); if (rule) rule.textContent = `裝備檢查 + ${SCENARIOS.length} 題情境，情境題全部答對才通關。`;
})();
// 作答紀錄（js/sheet-log.js）：情境題全部答完送一筆；重新挑戰＝新的一份
const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', questions: SheetLog.fromScenarios(SCENARIOS) });
const PK = 'dpress_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const list = document.getElementById('scenario-list');
SCENARIOS.forEach((s, i) => {
  const div = document.createElement('div');
  div.className = 'scenario';
  // 兩個選項的顯示位置每題隨機；data-c 仍是原始代號，判分與作答紀錄不受影響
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
  document.getElementById('progress-bar').style.width = Math.min(100, total / MAX_SCORE * 100) + '%';
  if (answered.size === SCENARIOS.length) {
    if (SLQ) SLQ.finish({ score, max: SCENARIOS.length * 10 });
    // 必修安全關：情境題要全對才通過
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
  document.getElementById('progress-bar').style.width = Math.min(100, ppeScore / MAX_SCORE * 100) + '%';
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
  const TL = 'font-size:12px;color:#1d4ed8;text-decoration:underline;word-break:break-all';

  const sec = document.createElement('section');
  sec.className = 'panel';
  sec.innerHTML = `
    <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:6px">⚠️ 官方安全文件怎麼說</h3>
    <p style="color:#64748b;font-size:14px;margin-bottom:16px">以下摘自美國職業安全衛生署（OSHA）的鑽床安全文件。原文為英文，引號內附原句，中文為本站翻譯。</p>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">🔑 夾頭鑰匙｜OSHA 鑽床訓練講稿</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">“Be sure to remove chuck key from chuck when finished tightening it otherwise it will be thrown from chuck when the spindle is turned on and can cause injury.”<br>（鎖緊後務必把夾頭鑰匙從夾頭取下，否則主軸一啟動，鑰匙會被甩出夾頭並可能造成傷害。）</p>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">同一份講稿也提到：靠鑽孔區太近、戴手套、穿寬鬆衣物、長髮未束或配戴首飾，都可能造成嚴重的手部傷害；工件沒有夾在工作台上，可能被甩出而傷到操作者或旁人。</p>
      <a href="https://www.osha.gov/sites/default/files/2021-04/Drill%20Press%20-%20Trainer%20Script.pdf" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：OSHA Drill Press Trainer Script（英文 PDF）</a>
    </div>

    <div style="${CARD_GOV}">
      <div style="font-weight:700;color:#15803d;margin-bottom:6px">🏛️ 用手握工件鑽孔｜OSHA 木工 eTool</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">“One of the most common causes of accidents that occur on a drill press is poor operator judgment. Often the operator will attempt to hand-hold the stock while drilling.”<br>（鑽床事故最常見的原因之一是操作者判斷不當，常見的是用手握著工件鑽孔；鑽頭吃進工件時會卡住並把工件從手中扭走，變成失控旋轉的木塊。）</p>
      <a href="https://www.osha.gov/etools/woodworking/production/machines-tools/drill-press" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：OSHA eTool — Drill Press（英文）</a>
    </div>

    <p style="font-size:12px;color:#94a3b8;margin-top:4px">※ 以上為美國政府官方文件；國內規定請以職業安全衛生法規與學校實習工場安全守則為準。</p>
  `;
  const nav = document.querySelector('.module-nav-bottom');
  if (nav) nav.parentNode.insertBefore(sec, nav);
})();

/* ── PPE 裝備安全檢查遊戲 ──────────────────────────────── */
;(function () {
  const ppeSvg      = document.getElementById('ppe-svg');
  const ppeFb       = document.getElementById('ppe-feedback');
  const lockOverlay = document.getElementById('scenario-lock-overlay');
  if (!ppeSvg) return;

  /* SVG 疊加（正確放置後注入到 #ppe-svg） */
  const PPE_VISUALS = {
    'dp-goggles': () => {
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
    'dp-sleeves': () => {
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
    'dp-shoes': () => {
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

  /* 錯誤物品說明（鑽床版，強調大夾頭/高轉速危險） */
  const PPE_WRONG = {
    'dp-glove':    '鑽床夾頭比手電鑽更大、轉速更高。布手套被鑰匙式夾頭捲入的力道遠超手電鑽，0.1 秒內可扯斷手指。鑽床操作不得使用手套（職業安全衛生設施規則第 56 條）。',
    'dp-bracelet': '金屬手環或戒指在鑽床夾頭附近會被瞬間捲入。鑽床扭力遠超手電鑽，金屬首飾被捲入後幾乎無法人力拉出。操作前必須摘下所有金屬首飾。',
    'dp-loose':    '鑽床主軸在固定位置旋轉，操作者必須靠近機台。寬鬆長袖在接近夾頭時會被瞬間捲入，造成手臂嚴重撕裂傷。袖子必須束緊或捲到手肘以上。',
  };

  let dragged = null;
  // 作答紀錄：護具關算一題遊戲（放錯不能穿的物品算失誤），完成時單獨送一筆
  let ppeErr = 0;
  const SLP = window.SheetLog && SheetLog.quiz({ kind: 'game', questions: [{ key: 'ppe', t: 'game', stem: '鑽床護具檢查：護目鏡、束緊袖口、包鞋放到對應部位；布手套、金屬手環、寬鬆長袖不能穿戴' }] });
  let ppeDone = 0;

  const items = document.querySelectorAll('#ppe-items .draggable');
  const zones = document.querySelectorAll('#ppe-character .dropzone');

  function showPpeFb(msg, type) {
    if (!ppeFb) return;
    ppeFb.innerHTML = `<div class="feedback ${type}">${msg}</div>`;
    clearTimeout(ppeFb._t);
    ppeFb._t = setTimeout(() => { if (ppeFb) ppeFb.innerHTML = ''; }, 5500);
  }

  function updateTotalScore() {
    const total = ppeScore + score;
    const disp = document.getElementById('score-display');
    const bar  = document.getElementById('progress-bar');
    if (disp) disp.textContent = total;
    if (bar)  bar.style.width = Math.min(100, total / MAX_SCORE * 100) + '%';
  }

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
      item.style.outline = '3px solid var(--accent,#0891b2)';
      dragged = item;
    });
  });

  zones.forEach(zone => {
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.style.borderColor = '#0891b2'; zone.style.background = 'rgba(8,145,178,.08)'; });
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
      zone.classList.add('filled');
      zone.style.borderColor = '#16a34a';
      zone.style.background  = 'rgba(22,163,74,.08)';
      dragged.classList.add('placed');
      dragged.draggable = false;
      dragged.style.outline = '';

      const vFn = PPE_VISUALS[id];
      if (vFn) {
        if (id === 'dp-shoes') {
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
        if (typeof SoundFX !== 'undefined') SoundFX.unlock();
        if (lockOverlay) lockOverlay.remove();
        showPpeFb('🎉 裝備檢查完成！向下捲動繼續情境判斷關卡。', 'success');
        const sc = document.getElementById('part-scenario');
        if (sc) setTimeout(() => sc.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
      }
    } else if (correct) {
      if (typeof SoundFX !== 'undefined') SoundFX.warn?.() ?? SoundFX.error?.();
      { const el = dragged; el.classList.add('wrong-shake'); setTimeout(() => el.classList.remove('wrong-shake'), 400); }
      // 2026-10 審查：原本顯示的是「放錯的那一格」名稱，等於叫學生把護目鏡戴在腳上；改成查這件裝備真正對應的部位
      const target = document.querySelector(`.dropzone[data-accept="${id}"]`);
      showPpeFb(`位置不對，「${zone.dataset.label}」不是這件裝備的位置${target ? `，請放到「${target.dataset.label}」` : ''}`, 'error');
    } else {
      if (typeof SoundFX !== 'undefined') SoundFX.error();
      { const el = dragged; el.classList.add('wrong-shake'); setTimeout(() => el.classList.remove('wrong-shake'), 400); }
      const name = dragged.querySelector('div div:first-child')?.textContent || id;
      ppeErr++;
      showPpeFb(`⚠ 「${name}」不能穿戴！${PPE_WRONG[id] || ''}`, 'error');
    }
    dragged = null;
  }
})();
