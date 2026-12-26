// 手電鑽 模組 3：鑽孔流程
const STEPS = [
  { title: '穿戴護具', desc: '護目鏡（防鐵屑/木屑彈飛）、口罩（防 MDF/塑膠粉塵）、不戴手套（手套容易被夾頭捲入更危險）。長髮綁起、寬鬆袖口塞好、項鍊摘下。', tip: '護目鏡要選包覆型，普通眼鏡擋不住側面飛屑。', warn: '戴布手套是手電鑽操作的禁忌——比沒戴更危險。', anim: 'ppe' },
  { title: '選對鑽頭', desc: '木材 → 木工螺旋鑽頭（含中心尖）\n金屬 → 高速鋼（HSS）鑽頭\n磚石 → 碳化鎢磚石鑽頭\n大孔（>10mm）：木材 → 鏟形或平底鑽頭；薄金屬板 → 階梯鑽；更大的孔 → 開孔器\n小心：鑽頭「柄徑」不能超過夾頭規格（10/13mm）；鏟形鑽、開孔器是細柄，可以鑽比夾頭大的孔。', tip: '不確定材料時，用磁鐵測：吸住＝鐵製金屬、不吸＝鋁/銅/塑膠。', warn: null, anim: 'bit' },
  { title: '裝鑽頭、鎖緊夾頭', desc: '先確認電池拆下或保險開關鎖定。把鑽頭插入夾頭三爪中心 → 一手握機身、另一手轉緊夾頭環，有棘輪的夾頭要轉到聽見連續「咔咔咔」棘輪聲、沒有棘輪的要轉到轉不動——表示鎖到最緊。', tip: '裝完搖一搖鑽頭確認不會晃動。', warn: '沒鎖緊就開機，鑽頭會在工件內甩飛。', anim: 'chuck' },
  { title: '設定扭力與模式', desc: '鑽孔 → 把扭力環轉到「鑽頭符號」（離合器鎖死）\n鎖螺絲 → 依材料選段位（軟薄材低、硬厚材高），讓離合器在到位時自動跳脫\n正反轉開關確認在「FWD（正轉）」位置。', tip: '鎖石膏板 1–3、薄夾板 4–7、硬木／厚板 10–16、混凝土壁釘 18–20；刻度依廠牌而異，先在廢料上試鎖。', warn: null, anim: 'torque' },
  { title: '標位置、固定工件', desc: '用鉛筆在鑽孔位置畫「十字」。金屬鑽孔可用中心衝（center punch）敲一個小凹點，防止偏鑽。工件必須用 C 型夾或桌上虎鉗固定在工作台上，下方墊廢板防止鑽穿桌面。', tip: '雙手鑽孔時，工件絕對不能用手或膝蓋壓——一定要夾。', warn: '工件不固定是最常見的傷害來源。', anim: 'mark' },
  { title: '起鑽：點壓 + 慢速', desc: '雙手握姿勢就位（主手扳機、輔助手托電池底座；有側把手就用側把手，手遠離夾頭）。鑽頭垂直對準鉛筆十字、輕扣扳機，以約 10–20% 的轉速慢速起鑽，讓鑽頭咬入材料。咬入後再逐漸加深扣扳機加速。', tip: '鑽頭必須與工件「90°垂直」——歪斜會偏鑽或斷頭。', warn: null, anim: 'start' },
  { title: '鑽孔：穩定進刀、定時退屑', desc: '保持垂直、穩定進刀（不要太用力推，讓鑽頭自己切）。每鑽 5–10mm 退鑽一次清理鐵屑（pecking）。深孔或硬材料更頻繁退屑。聽到「轉速突然下降」就是進刀太猛。', tip: '木材鑽出來是「捲花」狀，金屬是「螺旋狀屑」，磚石是「粉末」——順利時的訊號。', warn: '進刀過快會折斷鑽頭、燒馬達。', anim: 'drill' },
  { title: '退鑽 ＆ 收工', desc: '鑽穿後維持正轉、低速垂直抽出，離開工件再放開扳機（反轉只在卡鑽時使用）。檢查孔徑是否符合需求，必要時用大一號鑽頭擴孔或用銼刀修毛邊。最後：拆電池 → 拆鑽頭 → 鑽頭歸位 → 清理工作台。', tip: '收工前把鑽頭從夾頭取下（先拆電池、等鑽頭不燙再拆），避免下次別人誤觸扳機。', warn: '剛鑽完的鑽頭和工件可能很燙，會造成燙傷（OSHA 鑽床訓練講稿：some work pieces may be very hot after drilling）；先等它冷卻，或用鉗子取下，不要直接徒手摸。', anim: 'finish' },
];

function renderAnim(type) {
  const anims = {
    ppe: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <ellipse cx="200" cy="200" rx="80" ry="8" fill="rgba(0,0,0,.1)"/>
      <!-- 頭髮：綁成馬尾（髮圈） -->
      <path d="M 150 98 Q 148 48 200 46 Q 252 48 250 98 Q 238 70 200 68 Q 162 70 150 98 Z" fill="#3f3f46"/>
      <path d="M 246 72 Q 278 84 272 128 Q 266 108 252 96 Z" fill="#3f3f46"/>
      <rect x="246" y="74" width="12" height="9" rx="3" fill="#ec4899" transform="rotate(25 252 78)"/>
      <!-- 頭 -->
      <ellipse cx="200" cy="104" rx="48" ry="52" fill="#fde68a"/>
      <path d="M 154 92 Q 156 58 200 58 Q 244 58 246 92 Q 232 74 200 74 Q 168 74 154 92 Z" fill="#3f3f46"/>
      <!-- 護目鏡（包覆型，含頭帶） -->
      <path d="M 152 92 H 248" stroke="#0e7490" stroke-width="5"/>
      <rect x="160" y="84" width="80" height="22" rx="8" fill="rgba(100,200,255,.45)" stroke="#0891b2" stroke-width="2.5"/>
      <path d="M 196 106 Q 200 98 204 106" stroke="#0891b2" stroke-width="2" fill="none"/>
      <!-- 口罩：蓋住鼻子到下巴，三道摺痕＋耳掛 -->
      <path d="M 168 112 Q 200 104 232 112 L 236 136 Q 200 156 164 136 Z" fill="#bfe3f5" stroke="#5b9bb8" stroke-width="2"/>
      <path d="M 172 120 Q 200 114 228 120 M 170 128 Q 200 124 230 128 M 172 136 Q 200 140 228 136" stroke="#7cb4cf" stroke-width="1.5" fill="none"/>
      <path d="M 166 114 Q 152 112 152 104 M 234 114 Q 248 112 248 104" stroke="#5b9bb8" stroke-width="2" fill="none"/>
      <!-- 禁戴手套：手套外形＋禁止圓圈 -->
      <g transform="translate(80,160)">
        <path d="M -12 22 V -6 Q -12 -12 -8 -12 Q -4 -12 -4 -6 V -14 Q -4 -20 0 -20 Q 4 -20 4 -14 V -10 Q 4 -16 8 -16 Q 12 -16 12 -10 V 6 L 18 0 Q 22 -2 23 2 L 14 20 V 22 Z" fill="#f5f5f4" stroke="#57534e" stroke-width="1.6"/>
        <circle cx="4" cy="2" r="27" fill="none" stroke="#dc2626" stroke-width="4"/>
        <line x1="-15" y1="21" x2="23" y2="-17" stroke="#dc2626" stroke-width="4"/>
        <text x="4" y="46" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700">禁戴手套</text>
      </g>
      <text x="200" y="210" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">護目鏡、口罩、綁頭髮，不戴手套</text>
    </svg>`,
    bit: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <!-- 三種鑽頭並排 -->
      <g transform="translate(80,100)">
        <!-- 木工 -->
        <rect x="-30" y="-3" width="50" height="6" fill="#a16207"/>
        <polygon points="20,-3 35,0 20,3" fill="#92400e"/>
        <circle cx="33" cy="0" r="2" fill="#fbbf24"/>
        <text x="-5" y="22" text-anchor="middle" font-size="10" fill="#92400e" font-weight="700">木工</text>
      </g>
      <g transform="translate(200,100)">
        <!-- HSS -->
        <rect x="-30" y="-3" width="50" height="6" fill="#9ca3af"/>
        <g stroke="#4b5563" stroke-width="0.5"><line x1="-28" y1="-3" x2="-25" y2="3"/><line x1="-20" y1="-3" x2="-17" y2="3"/><line x1="-12" y1="-3" x2="-9" y2="3"/><line x1="-4" y1="-3" x2="-1" y2="3"/><line x1="4" y1="-3" x2="7" y2="3"/><line x1="12" y1="-3" x2="15" y2="3"/></g>
        <polygon points="20,-3 32,0 20,3" fill="#4b5563"/>
        <text x="-5" y="22" text-anchor="middle" font-size="10" fill="#4b5563" font-weight="700">HSS 金屬</text>
      </g>
      <g transform="translate(320,100)">
        <!-- 磚石 -->
        <rect x="-30" y="-3" width="50" height="6" fill="#78716c"/>
        <polygon points="20,-5 30,-2 30,2 20,5" fill="#a8a29e"/>
        <text x="-5" y="22" text-anchor="middle" font-size="10" fill="#78716c" font-weight="700">磚石</text>
      </g>
      <text x="200" y="200" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">不同材料用不同鑽頭，選錯會崩刃</text>
    </svg>`,
    chuck: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <g transform="translate(200,110)">
        <!-- 夾頭 -->
        <rect x="-40" y="-30" width="60" height="60" rx="4" fill="#9ca3af"/>
        <g stroke="#4b5563" stroke-width="1.2"><line x1="-35" y1="-25" x2="15" y2="-25"/><line x1="-35" y1="-15" x2="15" y2="-15"/><line x1="-35" y1="-5" x2="15" y2="-5"/><line x1="-35" y1="5" x2="15" y2="5"/><line x1="-35" y1="15" x2="15" y2="15"/><line x1="-35" y1="25" x2="15" y2="25"/></g>
        <!-- 鑽頭 -->
        <rect x="20" y="-3" width="50" height="6" fill="#6b7280"/>
        <polygon points="70,-3 84,0 70,3" fill="#374151"/>
        <!-- 旋轉箭頭 -->
        <path d="M -20 -40 Q 5 -55 25 -40" stroke="#22c55e" stroke-width="2.5" fill="none" stroke-linecap="round" marker-end="url(#arrowg)"/>
        <defs><marker id="arrowg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#22c55e"/></marker></defs>
        <text x="-7" y="-50" text-anchor="middle" font-size="9" fill="#22c55e" font-weight="700">轉到最緊</text>
      </g>
      <text x="200" y="195" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">有棘輪的轉到聽見「咔咔咔」、沒有棘輪的轉到轉不動</text>
    </svg>`,
    torque: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <g transform="translate(200,110)">
        <circle r="60" fill="#fef3c7" stroke="#F59E0B" stroke-width="3"/>
        <circle r="42" fill="#fff"/>
        <!-- 刻度 -->
        <g font-size="9" font-weight="700" fill="#92400e" font-family="Inter">
          <text x="0" y="-46" text-anchor="middle">10</text>
          <text x="48" y="3" text-anchor="middle">15</text>
          <g transform="translate(34,38)" fill="#dc2626"><rect x="-1.6" y="-9" width="3.2" height="7"/><polygon points="-1.6,-2 1.6,-2 0,2"/><title>鑽頭圖示（純鑽孔）</title></g>
          <text x="-48" y="3" text-anchor="middle">5</text>
          <text x="0" y="55" text-anchor="middle">1</text>
        </g>
        <!-- 指針 -->
        <line x1="0" y1="0" x2="0" y2="-32" stroke="#dc2626" stroke-width="3" stroke-linecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0;90;180;270;360" dur="6s" repeatCount="indefinite"/>
        </line>
        <circle r="3" fill="#dc2626"/>
      </g>
      <text x="200" y="195" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">扭力環旋轉選對段位，避免崩牙或斷螺絲</text>
    </svg>`,
    mark: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <!-- 工件 -->
      <rect x="50" y="100" width="300" height="50" fill="#a16207"/>
      <!-- 十字標記 -->
      <line x1="190" y1="115" x2="210" y2="115" stroke="#dc2626" stroke-width="2"/>
      <line x1="200" y1="105" x2="200" y2="125" stroke="#dc2626" stroke-width="2"/>
      <!-- 墊廢板（工件下方，鑽穿時保護桌面、減少背面撕裂） -->
      <rect x="50" y="150" width="300" height="8" fill="#d6a76c"/>
      <!-- 工作台（2026-11-15 三輪檢查：文字說固定在工作台上，原圖沒有工作台）：左緣和工件、廢板切齊，C 型夾從台邊夾 -->
      <rect x="50" y="158" width="320" height="10" fill="#78716c"/>
      <text x="355" y="166" text-anchor="middle" font-size="8" fill="#fff" font-family="Noto Sans TC">工作台</text>
      <!-- C 型夾：夾桿在工件與工作台左緣外，上顎壓工件頂面、下顎頂住工作台底面，把工件＋廢板一起固定在台上 -->
      <g transform="translate(44,90)">
        <rect x="0" y="0" width="6" height="88" fill="#475569"/>
        <rect x="0" y="0" width="26" height="10" fill="#475569"/>
        <rect x="0" y="78" width="26" height="10" fill="#475569"/>
        <circle cx="18" cy="83" r="5" fill="#1e293b"/>
      </g>
      <text x="200" y="185" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">畫十字、夾緊工件、墊廢板</text>
    </svg>`,
    start: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <!-- 工件 -->
      <rect x="60" y="140" width="280" height="40" fill="#a16207"/>
      <!-- 鑽頭垂直對齊 -->
      <g transform="translate(200,100)">
        <rect x="-3" y="0" width="6" height="40" fill="#6b7280"/>
        <polygon points="-3,40 3,40 0,48" fill="#374151"/>
      </g>
      <!-- 90 度標記 -->
      <path d="M 215 132 L 215 140 L 223 140" stroke="#22c55e" stroke-width="2" fill="none"/>
      <text x="240" y="138" font-size="11" fill="#22c55e" font-weight="800">90°</text>
      <!-- 力箭頭 -->
      <line x1="200" y1="60" x2="200" y2="90" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arrows1)"/>
      <defs><marker id="arrows1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#dc2626"/></marker></defs>
      <text x="200" y="55" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700">輕點壓</text>
      <text x="200" y="205" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">90° 垂直、輕扣慢速</text>
    </svg>`,
    drill: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <rect x="60" y="100" width="280" height="60" fill="#a16207"/>
      <!-- 已鑽的孔 -->
      <ellipse cx="200" cy="130" rx="8" ry="14" fill="#1e293b"/>
      <!-- 鑽頭在孔內 -->
      <g transform="translate(200,80)">
        <rect x="-3" y="0" width="6" height="50" fill="#6b7280"/>
        <polygon points="-3,50 3,50 0,58" fill="#374151"/>
      </g>
      <!-- 木屑捲花 -->
      <g fill="#92400e" opacity=".8">
        <circle cx="220" cy="110" r="3"/>
        <circle cx="230" cy="115" r="2.5"/>
        <circle cx="180" cy="108" r="3"/>
        <circle cx="170" cy="114" r="2"/>
      </g>
      <!-- 進刀箭頭 -->
      <line x1="200" y1="60" x2="200" y2="78" stroke="#22c55e" stroke-width="2.5" marker-end="url(#arrowd)"/>
      <defs><marker id="arrowd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#22c55e"/></marker></defs>
      <text x="200" y="55" text-anchor="middle" font-size="10" fill="#22c55e" font-weight="700">穩定進刀</text>
      <text x="200" y="205" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">穩定推進，定時退屑（pecking）</text>
    </svg>`,
    finish: `<svg viewBox="0 0 400 220" style="width:90%;max-width:380px">
      <rect x="60" y="100" width="280" height="60" fill="#a16207"/>
      <!-- 完成的乾淨孔 -->
      <ellipse cx="200" cy="130" rx="10" ry="20" fill="#1e293b"/>
      <!-- 正轉垂直抽出箭頭 -->
      <g transform="translate(140,70)">
        <line x1="0" y1="18" x2="0" y2="-14" stroke="#0891b2" stroke-width="2.5"/>
        <polygon points="0,-20 -6,-10 6,-10" fill="#0891b2"/>
        <text x="0" y="32" text-anchor="middle" font-size="9" fill="#0891b2" font-weight="700">FWD 正轉抽出</text>
      </g>
      <text x="280" y="40" text-anchor="middle" font-size="22">✓</text>
      <text x="200" y="200" text-anchor="middle" font-size="11" fill="#444" font-family="Noto Sans TC">正轉低速抽出、拆電池、清工作台</text>
    </svg>`,
  };
  return anims[type] || '';
}

const PK = 'drill_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }

const stepListEl = document.getElementById('step-list');
const stepDetailEl = document.getElementById('step-detail');
const stepProgressEl = document.getElementById('step-progress');
const nextBtn = document.getElementById('next-btn');
const seenSteps = new Set((loadP().module3_seen) || []);
let current = 0;

STEPS.forEach((s, i) => {
  const item = document.createElement('div');
  item.className = 'step-item' + (i === 0 ? ' active' : '') + (seenSteps.has(i) ? ' seen' : '');
  item.innerHTML = `<div class="step-num">${i + 1}</div><div class="step-info"><h5>${s.title}</h5></div>`;
  item.addEventListener('click', () => selectStep(i));
  stepListEl.appendChild(item);
});

function selectStep(i) {
  current = i;
  const s = STEPS[i];
  document.querySelectorAll('.step-item').forEach((el, k) => el.classList.toggle('active', k === i));
  stepDetailEl.innerHTML = `
    <span class="step-step">STEP ${i + 1} / ${STEPS.length}</span>
    <h3>${s.title}</h3>
    <div class="step-anim">${renderAnim(s.anim)}</div>
    <p class="step-desc">${s.desc.replace(/\n/g, '<br>')}</p>
    ${s.tip ? `<div class="step-tip"><strong>💡 提示：</strong>${s.tip}</div>` : ''}
    ${s.warn ? `<div class="step-warn"><strong>⚠ 注意：</strong>${s.warn}</div>` : ''}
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
      p.module3 = true;
      nextBtn.style.opacity = 1;
      nextBtn.style.pointerEvents = 'auto';
      if (typeof SoundFX !== 'undefined') SoundFX.unlock();
      showToast('🎉 8 步驟全部完成！', 'good');
    }
    saveP(p);
  }
}
window.selectStep = selectStep;
selectStep(0);
stepProgressEl.textContent = `已學習 ${seenSteps.size} / ${STEPS.length} 步`;

// ========================
// 扭力環計算機（模組 3 延伸互動）
// ========================
(function() {
  const MATERIALS = [
    { id: 'drywall', name: '石膏板', icon: '🧱', range: [1, 3], note: '最輕扭力，避免螺絲穿頭損壞板材' },
    { id: 'thin',    name: '薄夾板 ≤12mm', icon: '🪵', range: [4, 7], note: '中低扭力，到位後離合器自動跳脫' },
    { id: 'hard',    name: '硬木 / 厚板', icon: '🌲', range: [10, 16], note: '中高扭力，硬材阻力大需要更大扭力' },
    { id: 'concrete',name: '混凝土壁釘', icon: '🪨', range: [18, 20], note: '最高扭力；先鑽好孔、把塑膠壁虎（壁塞）敲入孔中，再把螺絲鎖進壁虎' },
    { id: 'drill',   name: '純鑽孔模式', icon: '⚙️', range: [21, 21], note: '轉到「鑽頭圖示」那一格，離合器不跳脫，專用於鑽孔' },
  ];
  const SCREWS = [
    { id: 'small', name: 'M3 / 細螺絲', mod: -1 },
    { id: 'mid',   name: 'M4–M5 / 標準', mod: 0 },
    { id: 'large', name: 'M6+ / 粗螺絲', mod: 2 },
  ];

  let selMat = null, selScrew = null;

  const sec = document.createElement('section');
  sec.className = 'panel';
  sec.id = 'torque-calc';
  sec.innerHTML = `
    <h3>⚙️ 扭力環計算機</h3>
    <p class="muted" style="margin-bottom:18px">依材料與螺絲大小，找到適合的扭力環刻度，避免崩牙或螺絲斷頭。</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px">
      <div>
        <p style="font-weight:700;margin:0 0 10px;font-size:13px">① 選擇材料</p>
        <div style="display:flex;flex-direction:column;gap:6px" id="torq-mat-btns">
          ${MATERIALS.map(m => `<button data-mat="${m.id}" style="padding:9px 12px;border:2px solid #e2e8f0;border-radius:8px;cursor:pointer;background:#fff;font-size:13px;text-align:left;font-family:inherit;transition:all .2s">${m.icon} ${m.name}</button>`).join('')}
        </div>
      </div>
      <div>
        <p style="font-weight:700;margin:0 0 10px;font-size:13px">② 選擇螺絲規格</p>
        <div style="display:flex;flex-direction:column;gap:6px" id="torq-screw-btns">
          ${SCREWS.map(s => `<button data-screw="${s.id}" style="padding:9px 12px;border:2px solid #e2e8f0;border-radius:8px;cursor:pointer;background:#fff;font-size:13px;text-align:left;font-family:inherit;transition:all .2s">${s.name}</button>`).join('')}
        </div>
      </div>
    </div>
    <div id="torque-result" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:22px;text-align:center;min-height:90px">
      <p style="color:#94a3b8;margin:8px 0">👆 選擇材料與螺絲後即可看到建議刻度</p>
    </div>`;

  const seqSec = document.querySelector('#seq-puzzle')?.closest('section') || document.querySelector('.module-nav-bottom');
  if (seqSec && seqSec.parentNode) seqSec.parentNode.insertBefore(sec, seqSec);

  // 純鑽孔模式不用鎖螺絲：螺絲選單變灰、不必選螺絲就顯示結果
  function syncScrewBtns() {
    const off = selMat === 'drill';
    document.getElementById('torq-screw-btns').querySelectorAll('[data-screw]').forEach(b => {
      b.disabled = off; b.style.opacity = off ? '.4' : ''; b.style.cursor = off ? 'not-allowed' : 'pointer';
    });
  }

  function calcTorque() {
    const isDrill = selMat === 'drill';
    if (!selMat || (!selScrew && !isDrill)) {
      // 從純鑽孔模式切回鎖螺絲材料、還沒選螺絲時，清掉上一個結果
      document.getElementById('torque-result').innerHTML = '<p style="color:#94a3b8;margin:8px 0">👆 選擇材料與螺絲後即可看到建議刻度</p>';
      return;
    }
    const mat = MATERIALS.find(m => m.id === selMat);
    const screw = SCREWS.find(s => s.id === selScrew);
    let low = isDrill ? 21 : Math.max(1, mat.range[0] + screw.mod);
    let high = isDrill ? 21 : Math.min(20, mat.range[1] + screw.mod);
    const rangeLabel = isDrill ? '鑽頭圖示' : (low === high ? `${low}` : `${low}–${high}`);   // 上下限相同只顯示一個刻度（2026-11-15）
    // 指針角度：刻度 v 對應 -130° + v/21 × 260°（10 約在頂端、鑽頭圖示＝21 在 +130°）；下方刻度標籤用同一公式算座標
    const mid = isDrill ? 21 : (low + high) / 2;
    const angle = -130 + (mid / 21) * 260;
    const rad = angle * Math.PI / 180;
    const nx = (60 + 28 * Math.sin(rad)).toFixed(1);
    const ny = (60 - 28 * Math.cos(rad)).toFixed(1);
    document.getElementById('torque-result').innerHTML = `
      <div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;justify-content:center">
        <svg viewBox="0 0 120 120" style="width:110px;height:110px;flex-shrink:0">
          <circle cx="60" cy="60" r="52" fill="#1e293b"/>
          <circle cx="60" cy="60" r="45" fill="#fef3c7" stroke="#F59E0B" stroke-width="2"/>
          <circle cx="60" cy="60" r="28" fill="#1e293b"/>
          <g font-size="8" font-weight="700" fill="#92400e" font-family="Inter">
            <text x="27.2" y="80.2" text-anchor="middle">1</text>
            <text x="25.7" y="49.2" text-anchor="middle">5</text>
            <text x="56" y="26.2" text-anchor="middle">10</text>
            <text x="90.6" y="42.2" text-anchor="middle">15</text>
            <g transform="translate(88.3,86.8)" fill="#dc2626"><rect x="-1.6" y="-9" width="3.2" height="7"/><polygon points="-1.6,-2 1.6,-2 0,2"/><title>鑽頭圖示（純鑽孔）</title></g>
          </g>
          <line x1="60" y1="60" x2="${nx}" y2="${ny}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>
          <circle cx="60" cy="60" r="5" fill="#dc2626"/>
        </svg>
        <div style="text-align:left;max-width:220px">
          <p style="margin:0 0 4px;font-size:12px;color:#64748b">建議扭力環刻度</p>
          <p style="margin:0 0 10px;font-size:${isDrill?'18':'26'}px;font-weight:900;color:var(--accent,#7C3AED)">${rangeLabel}</p>
          <p style="margin:0 0 4px;font-size:12px;color:#64748b">${mat.icon} ${mat.name}${isDrill ? '' : ` × ${screw.name}`}</p>
          <p style="margin:0;font-size:13px;color:#374151;line-height:1.5">${mat.note}</p>
        </div>
      </div>`;
    if (typeof SoundFX !== 'undefined') SoundFX.pop();
  }

  document.getElementById('torq-mat-btns').querySelectorAll('[data-mat]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('torq-mat-btns').querySelectorAll('[data-mat]').forEach(b => { b.style.background='#fff'; b.style.borderColor='#e2e8f0'; });
      btn.style.background = 'var(--accent-light,#ede9fe)'; btn.style.borderColor = 'var(--accent,#7C3AED)';
      selMat = btn.dataset.mat; syncScrewBtns(); calcTorque();
    });
  });
  document.getElementById('torq-screw-btns').querySelectorAll('[data-screw]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('torq-screw-btns').querySelectorAll('[data-screw]').forEach(b => { b.style.background='#fff'; b.style.borderColor='#e2e8f0'; });
      btn.style.background = 'var(--accent-light,#ede9fe)'; btn.style.borderColor = 'var(--accent,#7C3AED)';
      selScrew = btn.dataset.screw; calcTorque();
    });
  });
})();

// 排序拼圖
if (typeof SequencePuzzle === 'function') {
  SequencePuzzle({
    mountId: 'seq-puzzle',
    items: STEPS.map((s, i) => ({ id: i, label: `${i + 1}. ${s.title}` })),
    onPass: () => {
      const p = loadP(); p.module3_puzzle = true; saveP(p);
      showToast('🧩 排序測驗通過！', 'good');
    }
  });
}

/* ── 卡鑽反扭體驗模擬器 ──────────────────────────────── */
;(function () {
  const sec = document.createElement('section');
  sec.className = 'panel';
  sec.innerHTML = `
    <h3 style="margin-bottom:6px">⚠️ 卡鑽反扭體驗模擬器</h3>
    <p class="muted" style="margin-bottom:14px">親身體驗卡鑽發生時，錯誤應對與正確應對的天壤之別。</p>
    <div style="background:#0f172a;border-radius:14px;padding:16px">
      <canvas id="kickback-cv" width="500" height="300" style="width:100%;max-width:500px;border-radius:8px;display:block;margin:0 auto;cursor:default"></canvas>
      <div id="kb-label" style="color:#fbbf24;font-weight:700;margin-top:10px;font-size:14px;text-align:center">點擊「開始鑽孔」體驗卡鑽情境</div>
      <div id="kb-start-wrap" style="display:flex;justify-content:center;margin-top:12px">
        <button id="kb-start" class="btn btn-primary" style="min-width:130px">▶ 開始鑽孔</button>
      </div>
      <div id="kb-decision" style="display:none;justify-content:center;gap:12px;margin-top:12px;flex-wrap:wrap">
        <button id="kb-wrong" class="btn" style="background:#dc2626;color:#fff;border:none;min-width:130px">💪 繼續施力硬鑽</button>
        <button id="kb-correct" class="btn btn-primary" style="background:#16a34a;min-width:130px">✋ 立刻放開扳機</button>
      </div>
      <div id="kb-result" style="margin-top:14px"></div>
    </div>
    <div style="margin-top:16px;padding:14px 16px;background:#fef3c7;border-radius:10px;border-left:4px solid #F59E0B">
      <strong style="color:#b45309">💡 關鍵教學：</strong>
      <span style="font-size:14px;color:#374151">雙手握持（主手握把＋輔助手托電池底座或握側把手）能讓身體吸收反作用力，大幅降低卡鑽傷害。單手操作時卡鑽幾乎必然造成手腕扭傷或骨折。</span>
    </div>
  `;
  const nav = document.querySelector('.module-nav-bottom');
  if (nav) nav.parentNode.insertBefore(sec, nav);

  const cv = document.getElementById('kickback-cv');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const W = 500, H = 300;

  /* ── roundRect polyfill ── */
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  let stage = 'idle'; // idle | normal | jamming | wrong | correct
  let drillY = 68;    // 機身（夾頭）基準 Y；鑽頭長 60、尖端在 drillY + 78
  let lastT = 0;      // 上一幀時間（ms），進刀用時間差計算，不受螢幕更新率影響
  let rotAngle = 0;   // bit rotation
  let kickAngle = 0;  // drill body kickback angle
  let vibX = 0;       // wood vibration offset
  let chips = [];
  let animId = null;

  const WOOD_Y = 190, WOOD_H = 72;
  const DRILL_CX = W / 2, DRILL_TOP = 40;
  const BIT_LEN = 60, TIP_OFF = 18 + BIT_LEN;   // 尖端 = drillY + 78
  const DRILL_Y_MAX = WOOD_Y - 38;               // 尖端最深 40px；夾頭底（drillY+18）仍在木面上方
  const FEED_PX_PER_S = 30;                      // 約 2.8 秒（卡鑽時間點）走到最深

  function spawnChip() {
    chips.push({
      x: DRILL_CX + (Math.random() - .5) * 20,
      y: Math.min(drillY + 68, WOOD_Y),
      vx: (Math.random() - .5) * 3,
      vy: -(1 + Math.random() * 2),
      r: 1.5 + Math.random() * 2,
      life: 35 + Math.random() * 20,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    /* bg */
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, W, H);

    /* table */
    ctx.fillStyle = '#334155';
    rr(40, WOOD_Y + WOOD_H, W - 80, 22, 4); ctx.fill();

    /* wood block (vibrates during jamming) */
    ctx.save();
    ctx.translate(vibX, 0);
    ctx.fillStyle = '#a16207';
    rr(60, WOOD_Y, W - 120, WOOD_H, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
    for (let g = 1; g < 7; g++) {
      ctx.beginPath(); ctx.moveTo(60, WOOD_Y + g * 10); ctx.lineTo(W - 60, WOOD_Y + g * 10); ctx.stroke();
    }
    /* surface highlight */
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(60, WOOD_Y); ctx.lineTo(W - 60, WOOD_Y); ctx.stroke();
    ctx.restore();

    /* drill hole (when bit is in wood) */
    const tipY = drillY + TIP_OFF;
    if (stage !== 'idle' && tipY > WOOD_Y) {
      const hDepth = Math.min(tipY - WOOD_Y, WOOD_H - 4);
      ctx.fillStyle = '#5c3407';
      rr(DRILL_CX - 5, WOOD_Y, 10, hDepth, 2); ctx.fill();
      ctx.fillStyle = '#000';
      rr(DRILL_CX - 3, WOOD_Y, 6, hDepth, 1); ctx.fill();
    }

    /* chips */
    chips.forEach(c => {
      ctx.fillStyle = `rgba(161,98,7,${c.life / 55})`;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
    });

    /* drill body (rotates on kickback) */
    ctx.save();
    ctx.translate(DRILL_CX, drillY);
    // 2026-10 審查：反扭力是繞鑽頭軸（垂直軸）轉，正視圖看到的是機身左右甩、寬度變窄再翻面，
    // 不是在畫面平面上像風車一樣翻滾；用水平縮放模擬繞垂直軸旋轉，鑽頭留在孔裡
    if (stage === 'wrong') ctx.scale(Math.cos(kickAngle), 1);

    /* hands */
    const hColor = stage === 'wrong' ? '#dc2626' : '#475569';
    ctx.fillStyle = hColor;
    ctx.beginPath(); ctx.ellipse(-54, -10, 14, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(54, -10, 14, 22, 0, 0, Math.PI * 2); ctx.fill();

    /* body */
    ctx.fillStyle = '#F59E0B';
    rr(-60, -DRILL_TOP + 10, 120, 50, 10); ctx.fill();
    /* grip label */
    ctx.fillStyle = '#b45309'; ctx.font = 'bold 9px Inter,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DRILL', 0, -DRILL_TOP + 40);

    /* chuck */
    ctx.fillStyle = '#9ca3af';
    rr(-10, -10, 20, 28, 3); ctx.fill();

    /* bit */
    ctx.fillStyle = '#4b5563';
    rr(-3, 18, 6, BIT_LEN, 1); ctx.fill();

    /* rotation indicator (cross) */
    if (stage === 'normal') {
      ctx.save();
      ctx.translate(0, 28);
      ctx.rotate(rotAngle);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
      ctx.restore();
    }

    /* kickback warning flash */
    if (stage === 'jamming') {
      ctx.fillStyle = 'rgba(220,38,38,.25)';
      ctx.beginPath(); ctx.arc(0, 30, 35, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();

    /* stage overlays */
    ctx.textAlign = 'center';
    if (stage === 'jamming') {
      ctx.fillStyle = '#ef4444'; ctx.font = 'bold 13px Noto Sans TC,sans-serif';
      ctx.fillText('⚠ 鑽頭卡住了！', W / 2, H - 18);
    }
    if (stage === 'wrong') {
      ctx.fillStyle = '#fef2f2'; ctx.font = 'bold 14px Noto Sans TC,sans-serif';
      ctx.fillText('💥 電鑽失控反轉！', W / 2, H - 18);
    }
    if (stage === 'correct') {
      ctx.fillStyle = '#dcfce7'; ctx.font = 'bold 14px Noto Sans TC,sans-serif';
      ctx.fillText('✓ 安全停止！', W / 2, H - 18);
    }
    ctx.textAlign = 'left';
  }

  function tick() {
    if (stage === 'normal') {
      const now = performance.now();
      const dt = lastT ? Math.min((now - lastT) / 1000, 0.05) : 0;
      lastT = now;
      rotAngle += 0.35;
      drillY = Math.min(DRILL_Y_MAX, drillY + FEED_PX_PER_S * dt);
      if (Math.random() < 0.28 && drillY + TIP_OFF > WOOD_Y) spawnChip();
    }
    if (stage === 'jamming') {
      vibX = (Math.random() - .5) * 5;
    }
    if (stage === 'wrong') {
      kickAngle += 0.20;
    }
    chips = chips.filter(c => { c.x += c.vx; c.y += c.vy; c.vy += 0.09; c.life--; return c.life > 0; });
    draw();
    animId = requestAnimationFrame(tick);
  }

  function resetSim() {
    cancelAnimationFrame(animId);
    stage = 'idle'; drillY = 68; rotAngle = 0; kickAngle = 0; vibX = 0; chips = [];
    document.getElementById('kb-decision').style.display = 'none';
    document.getElementById('kb-start-wrap').style.display = 'flex';
    document.getElementById('kb-label').textContent = '點擊「開始鑽孔」體驗卡鑽情境';
    draw();
  }

  document.getElementById('kb-start')?.addEventListener('click', () => {
    document.getElementById('kb-result').innerHTML = '';
    document.getElementById('kb-start-wrap').style.display = 'none';
    stage = 'normal'; drillY = 68; lastT = 0; rotAngle = 0; kickAngle = 0; chips = [];
    document.getElementById('kb-label').textContent = '🔩 STAGE 1 — 正常鑽孔中…';
    if (animId) cancelAnimationFrame(animId);
    tick();
    if (typeof SoundFX !== 'undefined') SoundFX.pop();

    setTimeout(() => {
      if (stage !== 'normal') return;
      stage = 'jamming'; vibX = 0;
      document.getElementById('kb-label').textContent = '⚠ STAGE 2 — 鑽頭卡住！你會怎麼做？';
      setTimeout(() => {
        if (stage !== 'jamming') return;
        cancelAnimationFrame(animId); vibX = 0; draw();
        document.getElementById('kb-decision').style.display = 'flex';
      }, 900);
    }, 2800);
  });

  // 作答紀錄（js/sheet-log.js）：情境判斷一題，只記這次開頁「第一次」的選擇（之後重玩不再送）
  const SLK = window.SheetLog && SheetLog.quiz({ kind: 'game', questions: [{ key: 'kickback', t: 'scenario',
    stem: '手電鑽鑽到一半突然卡住、機身開始反轉，你的第一個反應？', options: ['繼續施力硬鑽', '立刻放開扳機'], answer: 1 }] });
  const logKick = pick => { if (SLK && !SLK.sent) { SLK.answer('kickback', pick); SLK.finish(); } };
  document.getElementById('kb-wrong')?.addEventListener('click', () => {
    logKick(0);
    document.getElementById('kb-decision').style.display = 'none';
    stage = 'wrong'; kickAngle = 0; tick();
    document.getElementById('kb-label').textContent = '💥 錯誤！電鑽失控旋轉！';
    if (typeof SoundFX !== 'undefined') SoundFX.error();
    setTimeout(() => {
      cancelAnimationFrame(animId); draw();
      document.getElementById('kb-result').innerHTML = `
        <div class="feedback error" style="margin-top:8px">
          <strong>✗ 錯誤應對：繼續施力</strong><br>
          鑽頭卡住後繼續推力，電鑽機身會以鑽頭為軸反向扭轉甩動，可能扭傷手腕，機身也可能脫手。
          <br><br><strong>正確做法：立刻鬆開扳機 → 切反轉 → 低速慢慢退出。</strong>
        </div>`;
      document.getElementById('kb-start-wrap').style.display = 'flex';
      document.getElementById('kb-label').textContent = '再試一次？';
      stage = 'idle';
    }, 2000);
  });

  document.getElementById('kb-correct')?.addEventListener('click', () => {
    logKick(1);
    document.getElementById('kb-decision').style.display = 'none';
    cancelAnimationFrame(animId);
    stage = 'correct'; draw();
    document.getElementById('kb-label').textContent = '✓ 正確！立刻放開扳機';
    if (typeof SoundFX !== 'undefined') SoundFX.success();
    document.getElementById('kb-result').innerHTML = `
      <div class="feedback success" style="margin-top:8px">
        <strong>✓ 正確應對：立刻放開扳機</strong><br>
        鬆開扳機後馬達停止輸出，鑽頭緩慢停轉。雙手穩住機身，切換反轉後低速退出。工件完好，操作者安全。
        <br><br>預防卡鑽：下次遇到類似材料，每鑽 5–10mm 退屑一次（pecking），讓切屑順利排出。
      </div>`;
    const p = loadP(); p.module3_kickback = true; saveP(p);
    if (typeof showToast === 'function') showToast('💪 卡鑽處置正確！', 'good');
    document.getElementById('kb-start-wrap').style.display = 'flex';
    document.getElementById('kb-label').textContent = '再試一次？';
    stage = 'idle';
  });

  draw();
})();

/* ── 螺絲導孔對照表 ──────────────────────────────── */
;(function () {
  const PILOT = [
    { screw: '#6',  dia: '3.5mm', soft: '2.0mm', hard: '2.5mm' },
    { screw: '#8',  dia: '4.0mm', soft: '2.5mm', hard: '3.0mm' },
    { screw: '#10', dia: '4.8mm', soft: '3.0mm', hard: '3.5mm' },
  ];

  const sec = document.createElement('section');
  sec.className = 'panel';
  sec.id = 'pilot-hole-table';
  sec.innerHTML = `
    <h3>📏 螺絲導孔對照表</h3>
    <p class="muted" style="margin-bottom:14px">鎖木螺絲前先鑽「導孔」（pilot hole），螺絲才不會把木料撐裂。導孔大小依螺絲規格與木材軟硬查表：</p>
    <div style="overflow-x:auto;border-radius:10px;border:1px solid #e2e8f0">
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="background:var(--accent,#F59E0B);color:#fff">
          <th style="padding:8px 12px;text-align:left;white-space:nowrap">木螺絲規格</th>
          <th style="padding:8px 12px;text-align:left">螺絲外徑</th>
          <th style="padding:8px 12px;text-align:left">軟木導孔（松木、杉木）</th>
          <th style="padding:8px 12px;text-align:left">硬木導孔（橡木、櫸木）</th>
        </tr></thead>
        <tbody>${PILOT.map((r, i) => `<tr style="background:${i % 2 ? '#f8fafc' : '#fff'}">
          <td style="padding:8px 12px;font-weight:700;font-family:Inter,monospace;border-bottom:1px solid #f1f5f9">${r.screw}</td>
          <td style="padding:8px 12px;font-family:Inter,monospace;border-bottom:1px solid #f1f5f9">${r.dia}</td>
          <td style="padding:8px 12px;font-family:Inter,monospace;border-bottom:1px solid #f1f5f9">${r.soft}</td>
          <td style="padding:8px 12px;font-family:Inter,monospace;border-bottom:1px solid #f1f5f9">${r.hard}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    <div style="margin-top:12px;padding:12px 16px;background:#fef3c7;border-radius:10px;border-left:4px solid #F59E0B;font-size:13px;color:#374151;line-height:1.7">
      <strong style="color:#b45309">🗣️ 口訣：</strong>「導孔 ≈ 螺絲芯徑——只讓螺紋咬進木料」。導孔<strong>太小會裂、太大咬不住</strong>；硬木阻力大，導孔要比軟木再大半號。
    </div>
  `;
  const seqSec = document.querySelector('#seq-puzzle')?.closest('section') || document.querySelector('.module-nav-bottom');
  if (seqSec && seqSec.parentNode) seqSec.parentNode.insertBefore(sec, seqSec);
})();
