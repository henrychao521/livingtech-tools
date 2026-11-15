// 麵包板平台 模組 5：故障排除圖鑑
const ERRORS = [
  { id: 'no-resistor', name: 'LED 沒接電阻就上電', symptom: '通電瞬間 LED 變很亮然後永遠變暗（燒掉）', cause: '5V 直接驅動 LED 沒有電阻限流。LED 內部 PN 接面瞬間燒毀。', fix: '永遠在 LED 串聯一顆 220Ω 以上電阻。LED 已燒毀只能換新。' },
  { id: 'led-reversed', name: 'LED 反接', symptom: 'LED 沒亮但其他正常', cause: 'LED 是二極體，只允許電流從正極（長腳）流向負極（短腳）。反接時不導通、不會亮；規格書的逆向耐壓通常只有 5V，長時間或高電壓反接可能損壞。', fix: '先斷電，再把 LED 拔起來翻轉 180° 插回去。長腳（正極）要朝向 + 電位那一側；像本圖電阻接在 + 軌，長腳就接電阻這一側。' },
  { id: 'wrong-row', name: '元件兩腳插同一直行', symptom: '元件腳互相短路 / 電阻或 LED 沒作用', cause: '麵包板同一直行 5 個洞（同數字、不同字母，如 a5-e5）內部金屬條相連。LED 兩腳都插 a5 與 b5 等於把兩腳直接連在一起 = 短路。', fix: '元件兩腳要插在不同數字（不同直行）。例如 LED 長腳插 a5、短腳插 a6（跨越兩個獨立的直行）。' },
  { id: 'rail-broken', name: '電源軌斷點未跨接', symptom: '左側電路正常，右側 LED 不亮', cause: '有些大型麵包板（常見 830 點）電源軌中央有實體斷點（紅藍線在中間中斷）；這塊板子就有，左半與右半其實是分開的金屬條。', fix: '在斷點兩側用同色跳線跨接（紅軌跨紅、黑軌跨黑）。' },
  { id: 'short-circuit', name: '正負極直接短路', symptom: '電池發燙、變形、電源燈狂閃，元件可能燒毀', cause: '一條跳線把 + 軌直接連到 − 軌（中間沒有任何負載）。電流瞬間衝到最大。', fix: '立刻拔電池！檢查所有跳線：每條紅線都應接到負載（電阻、LED 等）才轉到地。' },
  { id: 'loose-wire', name: '跳線沒插緊', symptom: '時好時壞，動到麵包板就斷電', cause: '跳線插得太淺，沒接觸到內部金屬簧片。', fix: '每條線都壓到底，插到聽到「卡」聲。線芯彎曲的話用斜口鉗剪斷重剝。' },
  { id: 'wrong-resistor', name: '電阻值太大', symptom: 'LED 很暗或完全不亮', cause: '誤用 10kΩ 取代 220Ω。電阻太大導致電流不足以點亮 LED（< 1mA）。', fix: '檢查色環：紅紅棕 = 220Ω。常見錯誤：棕黑橙 = 10kΩ（第一環是棕、不是紅）。換用正確阻值。' },
  { id: 'cap-reversed', name: '電解電容反接', symptom: '電容鼓起、漏液、爆炸', cause: '電解電容（圓柱型有金屬殼）有極性。長腳是正極（+），短腳是負極（−）。反接會讓內部化學反應失控。', fix: '立刻斷電！電容已鼓起的不能再用，要換新。陶瓷電容（小盤狀）才沒有極性。' },
];

// 各錯誤對應的 SVG 視覺
// 共用：寫實麵包板紋理（含黃色板、洞洞陣列、紅黑電源軌）
function bbBase(showRails, gradientId) {
  return `
    <defs>
      <linearGradient id="${gradientId}" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#fefce8"/>
        <stop offset="1" stop-color="#e7e2c0"/>
      </linearGradient>
    </defs>
    <rect x="10" y="40" width="180" height="80" rx="3" fill="url(#${gradientId})" stroke="#a89770" stroke-width="1.2"/>
    ${showRails ? `
      <line x1="14" y1="50" x2="186" y2="50" stroke="#dc2626" stroke-width="1.2"/>
      <line x1="14" y1="56" x2="186" y2="56" stroke="#1a1a1a" stroke-width="1"/>
      <line x1="14" y1="106" x2="186" y2="106" stroke="#dc2626" stroke-width="1.2"/>
      <line x1="14" y1="112" x2="186" y2="112" stroke="#1a1a1a" stroke-width="1"/>
      <text x="6" y="53" font-size="6" fill="#dc2626" font-weight="700">+</text>
      <text x="6" y="59" font-size="6" fill="#1a1a1a" font-weight="700">−</text>
    ` : ''}
    <g fill="#666">
      ${[50, 56, 70, 76, 82, 88, 94, 100, 106, 112].map(y =>
        [20, 35, 50, 65, 80, 95, 110, 125, 140, 155, 170, 180].map(x =>
          `<circle cx="${x}" cy="${y}" r="1.2"/>`
        ).join('')
      ).join('')}
    </g>
  `;
}

function renderErrorSVG(id) {
  const SVGs = {
    'no-resistor': `<svg viewBox="0 0 200 140" style="width:90%">
      ${bbBase(true, 'bbg-nr')}
      <!-- 直接接：5V → LED → 地（沒電阻）-->
      <line x1="50" y1="50" x2="50" y2="78" stroke="#dc2626" stroke-width="2.2"/>
      <circle cx="50" cy="50" r="2.5" fill="#dc2626"/>
      <line x1="80" y1="112" x2="80" y2="92" stroke="#1a1a1a" stroke-width="2.2"/>
      <circle cx="80" cy="112" r="2.5" fill="#1a1a1a"/>
      <!-- 燒毀的 LED（黑色、冒煙）-->
      <ellipse cx="65" cy="78" rx="15" ry="14" fill="#1a1a1a" stroke="#444"/>
      <ellipse cx="65" cy="78" rx="10" ry="8" fill="#4a4a4a"/>
      <line x1="50" y1="78" x2="50" y2="92" stroke="#9ca3af" stroke-width="1.5"/>
      <line x1="80" y1="92" x2="80" y2="78" stroke="#9ca3af" stroke-width="1.5"/>
      <!-- 焦黑裂縫 -->
      <line x1="58" y1="74" x2="72" y2="82" stroke="#fbbf24" stroke-width="1" opacity=".7"/>
      <line x1="72" y1="74" x2="58" y2="82" stroke="#fbbf24" stroke-width="1" opacity=".7"/>
      <!-- 飄煙 -->
      <circle cx="63" cy="60" r="3" fill="#9ca3af" opacity=".7"><animate attributeName="cy" values="68;40;68" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="2s" repeatCount="indefinite"/></circle>
      <circle cx="68" cy="55" r="2.5" fill="#9ca3af" opacity=".6"><animate attributeName="cy" values="62;35;62" dur="2.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="2.5s" repeatCount="indefinite"/></circle>
      <!-- 對照組：+軌 → 跳線 → 電阻 → LED → 跳線 → −軌；每個元件的兩腳都插在不同直行（直行＝同一 x 的一排孔）-->
      <g transform="translate(110,0)">
        <line x1="15" y1="50" x2="15" y2="70" stroke="#dc2626" stroke-width="2"/>
        <circle cx="15" cy="50" r="2.2" fill="#dc2626"/><circle cx="15" cy="70" r="2.2" fill="#dc2626"/>
        <!-- 電阻（紅紅棕 220Ω）：一腳在第 1 條直行、一腳在第 3 條直行 -->
        <line x1="15" y1="76" x2="45" y2="76" stroke="#9ca3af" stroke-width="1.5"/>
        <rect x="22" y="72" width="16" height="8" rx="2" fill="#d4a574" stroke="#7c4a14"/>
        <rect x="25" y="72" width="2" height="8" fill="#dc2626"/>
        <rect x="29" y="72" width="2" height="8" fill="#dc2626"/>
        <rect x="33" y="72" width="2" height="8" fill="#92400e"/>
        <circle cx="15" cy="76" r="1.8" fill="#475569"/><circle cx="45" cy="76" r="1.8" fill="#475569"/>
        <!-- LED 亮起：長腳（+）與電阻同一直行，短腳（−）在下一條直行 -->
        <line x1="49" y1="90" x2="45" y2="100" stroke="#9ca3af" stroke-width="1.5"/>
        <line x1="56" y1="90" x2="60" y2="94" stroke="#9ca3af" stroke-width="1.5"/>
        <ellipse cx="52" cy="85" rx="8" ry="7" fill="#22c55e" opacity=".95"/>
        <ellipse cx="50" cy="82" rx="2.5" ry="2" fill="rgba(255,255,255,.7)"/>
        <circle cx="45" cy="100" r="1.8" fill="#475569"/><circle cx="60" cy="94" r="1.8" fill="#475569"/>
        <!-- 黑跳線回 − 軌 -->
        <path d="M 60 100 Q 74 102 70 112" stroke="#1a1a1a" stroke-width="2" fill="none"/>
        <circle cx="60" cy="100" r="2.2" fill="#1a1a1a"/><circle cx="70" cy="112" r="2.2" fill="#1a1a1a"/>
      </g>
      <text x="65" y="32" text-anchor="middle" font-size="9" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">✗ 無電阻 → 燒毀</text>
      <text x="130" y="32" text-anchor="middle" font-size="9" fill="#16a34a" font-weight="700" font-family="Noto Sans TC">✓ 串聯 220Ω</text>
    </svg>`,

    'led-reversed': `<svg viewBox="0 0 200 140" style="width:90%">
      ${bbBase(true, 'bbg-lr')}
      <!-- 紅跳線：+軌 → 第 1 條直行 -->
      <line x1="35" y1="50" x2="35" y2="70" stroke="#dc2626" stroke-width="1.8"/>
      <circle cx="35" cy="50" r="2.2" fill="#dc2626"/><circle cx="35" cy="70" r="2.2" fill="#dc2626"/>
      <!-- 電阻：第 1 條直行 → 第 2 條直行 -->
      <line x1="35" y1="76" x2="80" y2="76" stroke="#9ca3af" stroke-width="1.5"/>
      <rect x="44" y="72" width="26" height="9" rx="2" fill="#d4a574" stroke="#7c4a14"/>
      <rect x="49" y="72" width="2.5" height="9" fill="#dc2626"/>
      <rect x="54" y="72" width="2.5" height="9" fill="#dc2626"/>
      <rect x="59" y="72" width="2.5" height="9" fill="#92400e"/>
      <circle cx="35" cy="76" r="1.8" fill="#475569"/><circle cx="80" cy="76" r="1.8" fill="#475569"/>
      <!-- LED 反接：短腳（−，陰極）插在電阻那條直行（x=80），長腳（+，陽極）插在 x=110 那條直行 -->
      <line x1="91" y1="86" x2="80" y2="88" stroke="#9ca3af" stroke-width="1.5"/>
      <line x1="99" y1="86" x2="110" y2="94" stroke="#9ca3af" stroke-width="1.5"/>
      <ellipse cx="95" cy="80" rx="8" ry="7" fill="#475569" stroke="#1f2937"/>
      <ellipse cx="92" cy="77" rx="2.5" ry="2" fill="rgba(255,255,255,.4)"/>
      <circle cx="80" cy="88" r="1.8" fill="#475569"/><circle cx="110" cy="94" r="1.8" fill="#475569"/>
      <text x="60" y="104" font-size="7" fill="#dc2626" font-weight="700">短腳 −</text>
      <text x="128" y="96" font-size="7" fill="#dc2626" font-weight="700">長腳 +</text>
      <!-- 黑跳線：長腳那條直行 → −軌（接反了：陽極被接到地）-->
      <path d="M 110 100 Q 124 102 125 112" stroke="#1a1a1a" stroke-width="1.8" fill="none"/>
      <circle cx="110" cy="100" r="2.2" fill="#1a1a1a"/><circle cx="125" cy="112" r="2.2" fill="#1a1a1a"/>
      <text x="140" y="70" text-anchor="middle" font-size="9" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⛔ 不通</text>
      <text x="100" y="32" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ LED 反接 → 不導通、不亮</text>
    </svg>`,

    'wrong-row': `<svg viewBox="0 0 200 140" style="width:90%">
      ${bbBase(false, 'bbg-wr')}
      <!-- 凸顯同一直行的金屬條（紅色虛線框住這條直行畫出的全部孔；示意圖多畫一孔，實物每組是 a–e 5 孔）-->
      <rect x="76" y="66" width="8" height="37" rx="2" fill="rgba(220,38,38,.15)" stroke="#dc2626" stroke-width="1" stroke-dasharray="3 2"/>
      <text x="12" y="136" text-anchor="start" font-size="7" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">同一直行的孔 → 金屬條相連（實物每組 a–e 5 孔）</text>
      <!-- LED 兩腳都插在同一直行（上下兩孔）-->
      <line x1="80" y1="32" x2="80" y2="70" stroke="#9ca3af" stroke-width="1.5"/>
      <polyline points="88,32 88,84 80,88" fill="none" stroke="#9ca3af" stroke-width="1.5"/>
      <ellipse cx="84" cy="22" rx="11" ry="10" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/>
      <ellipse cx="81" cy="19" rx="3" ry="2" fill="rgba(255,255,255,.5)"/>
      <!-- 短路電流符號 -->
      <g>
        <polygon points="71,65 79,65 75,55 83,55 71,42 73,52 65,52" fill="#fbbf24" stroke="#dc2626" stroke-width=".5">
          <animate attributeName="opacity" values=".5;1;.5" dur=".4s" repeatCount="indefinite"/>
        </polygon>
      </g>
      <!-- 對照組：正確接法（兩腳分插兩個不同直行，兩條金屬條互不相通）-->
      <g transform="translate(105,0)">
        <rect x="16" y="66" width="8" height="37" rx="2" fill="none" stroke="#16a34a" stroke-width="1" stroke-dasharray="3 2" opacity=".7"/>
        <rect x="31" y="66" width="8" height="37" rx="2" fill="none" stroke="#16a34a" stroke-width="1" stroke-dasharray="3 2" opacity=".7"/>
        <line x1="20" y1="32" x2="20" y2="70" stroke="#9ca3af" stroke-width="1.5"/>
        <line x1="35" y1="32" x2="35" y2="70" stroke="#9ca3af" stroke-width="1.5"/>
        <ellipse cx="27" cy="22" rx="11" ry="10" fill="#22c55e" stroke="#15803d" stroke-width="1"/>
        <ellipse cx="24" cy="19" rx="3" ry="2" fill="rgba(255,255,255,.7)"/>
        <text x="27" y="125" text-anchor="middle" font-size="8" fill="#16a34a" font-weight="700" font-family="Noto Sans TC">✓ 不同直行</text>
      </g>
      <text x="55" y="125" text-anchor="middle" font-size="8" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">✗ 同一直行 = 短路</text>
    </svg>`,

    'rail-broken': `<svg viewBox="0 0 200 140" style="width:90%">
      ${bbBase(false, 'bbg-rb')}
      <!-- 上 + 軌（中間有實體斷點）-->
      <line x1="14" y1="50" x2="88" y2="50" stroke="#dc2626" stroke-width="2"/>
      <line x1="112" y1="50" x2="186" y2="50" stroke="#dc2626" stroke-width="2"/>
      <rect x="90" y="45" width="20" height="10" fill="#fefce8" stroke="#a89770" stroke-width=".5"/>
      <text x="100" y="52.5" text-anchor="middle" font-size="6" fill="#92400e">斷點</text>
      <!-- 下 − 軌（同樣有斷點）-->
      <line x1="14" y1="112" x2="88" y2="112" stroke="#1a1a1a" stroke-width="1.5"/>
      <line x1="112" y1="112" x2="186" y2="112" stroke="#1a1a1a" stroke-width="1.5"/>
      <rect x="90" y="107" width="20" height="10" fill="#fefce8" stroke="#a89770" stroke-width=".5"/>
      <!-- 兩邊接法相同，每個元件的兩腳都插在不同直行：
           紅跳線 + 軌 → 第 1 直行；電阻 第 1 → 第 2 直行；LED 長腳第 2、短腳第 3 直行；黑跳線 第 3 直行 → − 軌 -->
      <!-- 左半：電池接在左段的軌上，迴路完整 → 亮 -->
      <g>
        <line x1="20" y1="50" x2="20" y2="70" stroke="#dc2626" stroke-width="1.8"/>
        <circle cx="20" cy="50" r="2" fill="#dc2626"/><circle cx="20" cy="70" r="2" fill="#dc2626"/>
        <line x1="20" y1="76" x2="50" y2="76" stroke="#9ca3af" stroke-width="1.5"/>
        <rect x="27.0" y="72.5" width="16" height="7" rx="2" fill="#d4a574" stroke="#7c4a14" stroke-width=".6"/>
        <rect x="30.0" y="72.5" width="1.8" height="7" fill="#dc2626"/><rect x="33.5" y="72.5" width="1.8" height="7" fill="#dc2626"/><rect x="37.0" y="72.5" width="1.8" height="7" fill="#92400e"/>
        <circle cx="20" cy="76" r="1.7" fill="#475569"/><circle cx="50" cy="76" r="1.7" fill="#475569"/>
        <line x1="61.0" y1="83" x2="50" y2="88" stroke="#9ca3af" stroke-width="1.5"/>
        <line x1="69.0" y1="83" x2="80" y2="88" stroke="#9ca3af" stroke-width="1.5"/>
        <ellipse cx="65.0" cy="78" rx="8" ry="6.5" fill="#22c55e" stroke="#15803d"/><ellipse cx="62.5" cy="75.5" rx="2.5" ry="1.8" fill="rgba(255,255,255,.7)"/>
        <circle cx="50" cy="88" r="1.7" fill="#475569"/><circle cx="80" cy="88" r="1.7" fill="#475569"/>
        <line x1="80" y1="100" x2="80" y2="112" stroke="#1a1a1a" stroke-width="1.8"/>
        <circle cx="80" cy="100" r="2" fill="#1a1a1a"/><circle cx="80" cy="112" r="2" fill="#1a1a1a"/>
      </g>
      <!-- 右半：同樣的接法，但右段軌和電池之間隔著斷點 → 不亮 -->
      <g>
        <line x1="125" y1="50" x2="125" y2="70" stroke="#dc2626" stroke-width="1.8"/>
        <circle cx="125" cy="50" r="2" fill="#dc2626"/><circle cx="125" cy="70" r="2" fill="#dc2626"/>
        <line x1="125" y1="76" x2="155" y2="76" stroke="#9ca3af" stroke-width="1.5"/>
        <rect x="132.0" y="72.5" width="16" height="7" rx="2" fill="#d4a574" stroke="#7c4a14" stroke-width=".6"/>
        <rect x="135.0" y="72.5" width="1.8" height="7" fill="#dc2626"/><rect x="138.5" y="72.5" width="1.8" height="7" fill="#dc2626"/><rect x="142.0" y="72.5" width="1.8" height="7" fill="#92400e"/>
        <circle cx="125" cy="76" r="1.7" fill="#475569"/><circle cx="155" cy="76" r="1.7" fill="#475569"/>
        <line x1="163.5" y1="83" x2="155" y2="88" stroke="#9ca3af" stroke-width="1.5"/>
        <line x1="171.5" y1="83" x2="180" y2="88" stroke="#9ca3af" stroke-width="1.5"/>
        <ellipse cx="167.5" cy="78" rx="8" ry="6.5" fill="#9ca3af" stroke="#475569"/>
        <circle cx="155" cy="88" r="1.7" fill="#475569"/><circle cx="180" cy="88" r="1.7" fill="#475569"/>
        <line x1="180" y1="100" x2="180" y2="112" stroke="#1a1a1a" stroke-width="1.8"/>
        <circle cx="180" cy="100" r="2" fill="#1a1a1a"/><circle cx="180" cy="112" r="2" fill="#1a1a1a"/>
      </g>
      <!-- 標示電源與結果 -->
      <text x="20" y="36" text-anchor="middle" font-size="8" fill="#dc2626" font-weight="700">電池 +</text>
      <text x="100" y="33" text-anchor="middle" font-size="9" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 軌中央有斷點</text>
      <text x="50" y="132" text-anchor="middle" font-size="8" fill="#16a34a" font-weight="700" font-family="Noto Sans TC">✓ 左邊亮</text>
      <text x="152" y="132" text-anchor="middle" font-size="8" fill="#888" font-weight="700" font-family="Noto Sans TC">✗ 右邊不亮</text>
      <!-- 修正方案：在斷點兩側用同色跳線跨接（紅跨紅、黑跨黑）-->
      <path d="M 80 50 Q 95 36 110 50" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>
      <path d="M 65 112 Q 87 126 110 112" stroke="#1a1a1a" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>
      <text x="100" y="132" text-anchor="middle" font-size="7" fill="#16a34a" font-weight="700" font-family="Noto Sans TC">解：虛線跨接</text>
    </svg>`,

    'short-circuit': `<svg viewBox="0 0 200 140" style="width:90%">
      ${bbBase(true, 'bbg-sc')}
      <!-- 直接從紅軌接到黑軌（無負載）-->
      <line x1="100" y1="50" x2="100" y2="112" stroke="#dc2626" stroke-width="3"/>
      <circle cx="100" cy="50" r="3.5" fill="#dc2626"/>
      <circle cx="100" cy="112" r="3.5" fill="#1a1a1a"/>
      <!-- 火花動畫 -->
      <g>
        <circle cx="100" cy="80" r="8" fill="#fbbf24" opacity=".8">
          <animate attributeName="r" values="6;14;6" dur=".3s" repeatCount="indefinite"/>
        </circle>
        <polygon points="92,75 108,75 100,65 104,75 96,75 100,85" fill="#fff" opacity=".9">
          <animateTransform attributeName="transform" type="rotate" from="0 100 80" to="360 100 80" dur="1s" repeatCount="indefinite"/>
        </polygon>
      </g>
      <!-- 電池冒煙 -->
      <g transform="translate(160,90)">
        <rect x="0" y="0" width="20" height="14" rx="2" fill="#1f2937"/>
        <rect x="2" y="2" width="8" height="10" fill="#dc2626"/>
        <rect x="11" y="2" width="7" height="10" fill="#1a1a1a"/>
        <!-- 冒煙 -->
        <circle cx="10" cy="-4" r="3" fill="#9ca3af" opacity=".6"><animate attributeName="cy" values="-2;-18;-2" dur="1.5s" repeatCount="indefinite"/></circle>
        <text x="10" y="-12" text-anchor="middle" font-size="11">🔥</text>
      </g>
      <text x="100" y="32" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ +/− 直接短路 → 電池過熱</text>
    </svg>`,

    'loose-wire': `<svg viewBox="0 0 200 140" style="width:90%">
      ${bbBase(false, 'bbg-lw')}
      <!-- 第一個跳線：插得太淺 -->
      <line x1="50" y1="20" x2="50" y2="70" stroke="#dc2626" stroke-width="2.2"/>
      <!-- 金屬針沒到底 -->
      <rect x="48" y="60" width="4" height="14" fill="#9ca3af"/>
      <!-- 紅圈警示 -->
      <circle cx="50" cy="76" r="10" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 2">
        <animate attributeName="r" values="9;13;9" dur="1s" repeatCount="indefinite"/>
      </circle>
      <text x="50" y="100" text-anchor="middle" font-size="8" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">✗ 沒到底</text>
      <text x="50" y="110" text-anchor="middle" font-size="7" fill="#dc2626">不接觸金屬條</text>
      <!-- 第二個跳線：插到底（正確）-->
      <line x1="150" y1="20" x2="150" y2="76" stroke="#16a34a" stroke-width="2.2"/>
      <rect x="148" y="62" width="4" height="20" fill="#9ca3af"/>
      <text x="150" y="100" text-anchor="middle" font-size="8" fill="#16a34a" font-weight="700" font-family="Noto Sans TC">✓ 壓到底</text>
      <text x="150" y="110" text-anchor="middle" font-size="7" fill="#16a34a">聽到「卡」聲</text>
      <text x="100" y="32" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 跳線插不夠深</text>
    </svg>`,

    'wrong-resistor': `<svg viewBox="0 0 200 140" style="width:90%">
      <!-- 左：錯誤的電阻 10kΩ -->
      <g transform="translate(20,55)">
        <!-- 接腳 -->
        <line x1="-10" y1="10" x2="0" y2="10" stroke="#9ca3af" stroke-width="1.5"/>
        <line x1="60" y1="10" x2="70" y2="10" stroke="#9ca3af" stroke-width="1.5"/>
        <!-- 電阻本體（陶瓷米色）-->
        <ellipse cx="30" cy="10" rx="32" ry="6" fill="#e7c89a" stroke="#7c4a14"/>
        <rect x="0" y="6" width="60" height="8" fill="#e7c89a"/>
        <rect x="0" y="6" width="60" height="8" fill="none" stroke="#7c4a14" stroke-width=".5"/>
        <!-- 色環：棕黑橙 = 10kΩ -->
        <rect x="14" y="6" width="3.5" height="8" fill="#92400e"/>
        <rect x="20" y="6" width="3.5" height="8" fill="#1a1a1a"/>
        <rect x="26" y="6" width="3.5" height="8" fill="#f97316"/>
        <rect x="42" y="6" width="3.5" height="8" fill="#fbbf24"/>
        <text x="30" y="29" text-anchor="middle" font-size="9" fill="#1a1a1a" font-family="monospace" font-weight="700">棕 黑 橙</text>
        <text x="30" y="45" text-anchor="middle" font-size="14" fill="#dc2626" font-weight="700">10 kΩ</text>
        <text x="30" y="58" text-anchor="middle" font-size="9" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">✗ 太大 LED 很暗</text>
      </g>

      <!-- VS 分隔 -->
      <text x="100" y="80" text-anchor="middle" font-size="14" fill="#888" font-weight="700">VS</text>

      <!-- 右：正確的電阻 220Ω -->
      <g transform="translate(110,55)">
        <line x1="-10" y1="10" x2="0" y2="10" stroke="#9ca3af" stroke-width="1.5"/>
        <line x1="60" y1="10" x2="70" y2="10" stroke="#9ca3af" stroke-width="1.5"/>
        <ellipse cx="30" cy="10" rx="32" ry="6" fill="#e7c89a" stroke="#7c4a14"/>
        <rect x="0" y="6" width="60" height="8" fill="#e7c89a"/>
        <rect x="0" y="6" width="60" height="8" fill="none" stroke="#7c4a14" stroke-width=".5"/>
        <!-- 色環：紅紅棕 = 220Ω -->
        <rect x="14" y="6" width="3.5" height="8" fill="#dc2626"/>
        <rect x="20" y="6" width="3.5" height="8" fill="#dc2626"/>
        <rect x="26" y="6" width="3.5" height="8" fill="#92400e"/>
        <rect x="42" y="6" width="3.5" height="8" fill="#fbbf24"/>
        <text x="30" y="29" text-anchor="middle" font-size="9" fill="#1a1a1a" font-family="monospace" font-weight="700">紅 紅 棕</text>
        <text x="30" y="45" text-anchor="middle" font-size="14" fill="#16a34a" font-weight="700">220 Ω</text>
        <text x="30" y="58" text-anchor="middle" font-size="9" fill="#16a34a" font-weight="700" font-family="Noto Sans TC">✓ 正常</text>
      </g>
      <text x="100" y="20" text-anchor="middle" font-size="10" fill="#1a1a1a" font-weight="700" font-family="Noto Sans TC">色環 → 阻值</text>
    </svg>`,

    'cap-reversed': `<svg viewBox="0 0 200 140" style="width:90%">
      <defs>
        <linearGradient id="capG" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#1e3a8a"/><stop offset=".5" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/>
        </linearGradient>
      </defs>
      <!-- 電解電容（圓柱形、有金屬殼）-->
      <ellipse cx="100" cy="46" rx="22" ry="6" fill="#1e40af"/>
      <rect x="78" y="46" width="44" height="56" fill="url(#capG)"/>
      <ellipse cx="100" cy="102" rx="22" ry="6" fill="#1e3a8a"/>
      <!-- 鼓起的頂部（動畫）-->
      <ellipse cx="100" cy="42" rx="14" ry="5" fill="#60a5fa">
        <animate attributeName="rx" values="14;20;14" dur="1s" repeatCount="indefinite"/>
        <animate attributeName="cy" values="42;36;42" dur="1s" repeatCount="indefinite"/>
      </ellipse>
      <!-- 標示 -->
      <text x="100" y="95" text-anchor="middle" font-size="14" fill="#fff" font-weight="700" font-family="Inter">−</text>
      <text x="93" y="65" font-size="6" fill="#fff" font-weight="700">100μF</text>
      <text x="93" y="72" font-size="6" fill="#fff" font-weight="700">16V</text>
      <!-- 漏液 -->
      <path d="M 80 85 Q 75 95 78 105 L 82 105 Q 79 95 83 85 Z" fill="#a78bfa" opacity=".7">
        <animate attributeName="opacity" values=".4;.9;.4" dur="2s" repeatCount="indefinite"/>
      </path>
      <!-- 冒煙 -->
      <circle cx="92" cy="30" r="3.5" fill="#9ca3af" opacity=".6"><animate attributeName="cy" values="36;10;36" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="2s" repeatCount="indefinite"/></circle>
      <circle cx="108" cy="28" r="3" fill="#9ca3af" opacity=".5"><animate attributeName="cy" values="34;5;34" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="2.4s" repeatCount="indefinite"/></circle>
      <!-- 接腳 -->
      <line x1="92" y1="108" x2="92" y2="125" stroke="#9ca3af" stroke-width="1.5"/>
      <line x1="108" y1="108" x2="108" y2="125" stroke="#9ca3af" stroke-width="1.5"/>
      <text x="100" y="20" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 反接 → 鼓起 → 爆炸</text>
    </svg>`,
  };
  return SVGs[id] || `<span style="font-size:60px">⚠️</span>`;
}

const grid = document.getElementById('error-gallery');
ERRORS.forEach(e => {
  const card = document.createElement('div');
  card.className = 'bb-error-card';
  card.innerHTML = `
    <div class="visual" style="height:160px;background:linear-gradient(180deg,#fff9e6,#f5f0d0);">${renderErrorSVG(e.id)}</div>
    <span class="err-tag" style="display:inline-block;font-size:11px;background:var(--danger-light);color:var(--danger);padding:3px 10px;border-radius:999px;font-weight:700;margin-bottom:8px">常見錯誤</span>
    <h4 style="font-size:16px;margin-bottom:6px">${e.name}</h4>
    <p style="font-size:13px;color:var(--text-soft);line-height:1.65;margin-bottom:8px"><strong>症狀：</strong>${e.symptom}</p>
    <p style="font-size:12px;color:var(--text-muted);margin-bottom:8px;line-height:1.6"><strong style="color:#a72d2d">原因：</strong>${e.cause}</p>
    <div class="err-fix" style="font-size:12px;color:var(--accent);background:var(--accent-light);padding:8px 10px;border-radius:8px;border-left:3px solid var(--accent);line-height:1.6">
      <strong style="color:#1f4798">解法：</strong>${e.fix}
    </div>
  `;
  grid.appendChild(card);
});

// 標記模組 5 完成 —— 要學生真的看過作品卡，不是開頁就算過
const PROGRESS_KEY_BB = 'breadboard_progress_v1';
function markBBDone() {
  let p; try { p = JSON.parse(localStorage.getItem(PROGRESS_KEY_BB)) || {}; } catch (e) { p = {}; }
  if (p.module5) return;
  p.module5 = true;
  localStorage.setItem(PROGRESS_KEY_BB, JSON.stringify(p));
}
// 捲到作品區底部，或點過任一張卡片，才記錄完成
grid.addEventListener('click', markBBDone);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { markBBDone(); io.disconnect(); }
  }, { threshold: 0.6 });
  io.observe(grid.lastElementChild || grid);
} else {
  markBBDone();
}

// ============================================================
// 互動：電阻色環計算器
// ============================================================
(function ResistorCalculator() {
  const root = document.getElementById('resistor-calc');
  if (!root) return;

  // 色環顏色對照（順序代表數字 0-9）
  const COLORS = [
    { name: '黑', hex: '#1a1a1a', digit: 0, multiplier: 1, tolerance: null },
    { name: '棕', hex: '#92400e', digit: 1, multiplier: 10, tolerance: 1 },
    { name: '紅', hex: '#dc2626', digit: 2, multiplier: 100, tolerance: 2 },
    { name: '橙', hex: '#f97316', digit: 3, multiplier: 1000, tolerance: null },
    { name: '黃', hex: '#fbbf24', digit: 4, multiplier: 10000, tolerance: null },
    { name: '綠', hex: '#16a34a', digit: 5, multiplier: 100000, tolerance: 0.5 },
    { name: '藍', hex: '#2563eb', digit: 6, multiplier: 1000000, tolerance: 0.25 },
    { name: '紫', hex: '#7c3aed', digit: 7, multiplier: 10000000, tolerance: 0.1 },
    { name: '灰', hex: '#6b7280', digit: 8, multiplier: 100000000, tolerance: null },
    { name: '白', hex: '#e5e7eb', digit: 9, multiplier: 1000000000, tolerance: null },
    { name: '金', hex: '#d4af37', digit: null, multiplier: 0.1, tolerance: 5 },
    { name: '銀', hex: '#c0c0c0', digit: null, multiplier: 0.01, tolerance: 10 },
  ];

  // 挑戰題目（5 個常見阻值）
  const CHALLENGES = [
    { target: 220, name: '220Ω（常見 LED 限流）' },
    { target: 1000, name: '1kΩ（pull-up）' },
    { target: 10000, name: '10kΩ（pull-up 標配）' },
    { target: 4700, name: '4.7kΩ' },
    { target: 100, name: '100Ω' },
  ];

  // 使用者目前選的色環（4 環電阻）
  const bands = [
    COLORS[1], // 第 1 環：數字 1
    COLORS[1], // 第 2 環：數字 1（初始 1.1kΩ，刻意不等於第一題目標 220Ω）
    COLORS[2], // 第 3 環：multiplier (×100)
    COLORS[10], // 第 4 環：容差 (金 ±5%)
  ];
  let currentChallenge = 0;
  let successCount = 0;

  function calcValue() {
    const digit1 = bands[0].digit;
    const digit2 = bands[1].digit;
    if (digit1 === null || digit2 === null) return null;
    const mult = bands[2].multiplier;
    return (digit1 * 10 + digit2) * mult;
  }

  function formatOhms(v) {
    if (v === null) return '— Ω';
    if (v >= 1000000) return (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 2) + ' MΩ';
    if (v >= 1000) return (v / 1000).toFixed(v % 1000 === 0 ? 0 : 2) + ' kΩ';
    // 1–10 Ω（第 3 環選金 ×0.1）保留一位小數：紅紅金＝2.2 Ω，不要進位成 2 Ω
    return (v < 1 ? v.toFixed(2) : v < 10 ? String(Number(v.toFixed(1))) : v.toFixed(0)) + ' Ω';
  }

  function render() {
    const value = calcValue();
    const tolerance = bands[3].tolerance;
    const target = CHALLENGES[currentChallenge].target;
    const isMatch = value === target;

    root.innerHTML = `
      <div style="background:#fef9c3;border:1px solid #d4c190;border-radius:14px;padding:24px">
        <!-- 電阻視覺 -->
        <div style="display:flex;justify-content:center;margin-bottom:20px">
          <svg viewBox="0 0 320 80" style="width:90%;max-width:380px">
            <!-- 接腳 -->
            <line x1="20" y1="40" x2="60" y2="40" stroke="#9ca3af" stroke-width="3"/>
            <line x1="260" y1="40" x2="300" y2="40" stroke="#9ca3af" stroke-width="3"/>
            <!-- 電阻本體（陶瓷米色）-->
            <ellipse cx="80" cy="40" rx="25" ry="14" fill="#e7c89a" stroke="#7c4a14"/>
            <ellipse cx="240" cy="40" rx="25" ry="14" fill="#e7c89a" stroke="#7c4a14"/>
            <rect x="80" y="26" width="160" height="28" fill="#e7c89a" stroke="#7c4a14" stroke-width="1"/>
            <!-- 4 色環 -->
            <rect x="100" y="26" width="14" height="28" fill="${bands[0].hex}"/>
            <rect x="130" y="26" width="14" height="28" fill="${bands[1].hex}"/>
            <rect x="160" y="26" width="14" height="28" fill="${bands[2].hex}"/>
            <rect x="210" y="26" width="14" height="28" fill="${bands[3].hex}"/>
          </svg>
        </div>

        <!-- 即時結果 -->
        <div style="text-align:center;background:#fff;border-radius:10px;padding:14px;margin-bottom:18px;border:2px solid ${isMatch ? '#16a34a' : '#e5e7eb'}">
          <div style="font-size:12px;color:#666;letter-spacing:.1em;font-family:Inter,monospace">CURRENT VALUE</div>
          <div style="font-size:36px;font-weight:800;color:${isMatch ? '#16a34a' : '#1a1a1a'};font-family:Inter,monospace;margin:6px 0">${formatOhms(value)}</div>
          <div style="font-size:12px;color:#666">±${tolerance}% 容差</div>
        </div>

        <!-- 挑戰目標 -->
        <div style="background:${isMatch ? 'var(--success-light)' : 'var(--primary-light)'};border-radius:10px;padding:14px;margin-bottom:18px;border-left:4px solid ${isMatch ? '#16a34a' : 'var(--primary)'}">
          <div style="font-size:13px;color:#666;margin-bottom:4px">🎯 挑戰目標 ${currentChallenge + 1} / ${CHALLENGES.length}（已通過 ${successCount}）</div>
          <div style="font-size:18px;font-weight:700;color:${isMatch ? '#15803d' : 'var(--primary-dark)'}">${CHALLENGES[currentChallenge].name}</div>
          ${isMatch ? '<div style="font-size:13px;margin-top:6px;color:#15803d">✓ 完美！點下方按鈕進入下一題。</div>' : ''}
        </div>

        <!-- 4 色環選擇器 -->
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px">
          ${[0, 1, 2, 3].map(idx => `
            <div>
              <div style="font-size:12px;color:#666;margin-bottom:6px;text-align:center;font-weight:600">
                ${idx === 0 ? '第 1 環（十位）' : idx === 1 ? '第 2 環（個位）' : idx === 2 ? '第 3 環（倍率）' : '第 4 環（容差）'}
              </div>
              <select class="band-select" data-band="${idx}" style="width:100%;padding:8px 6px;border-radius:8px;border:1.5px solid var(--border);background:${bands[idx].hex};color:${['#1a1a1a','#fbbf24','#e5e7eb','#fef9c3','#6b7280'].includes(bands[idx].hex)?'#1a1a1a':'#fff'};font-weight:700;font-family:Noto Sans TC,sans-serif;cursor:pointer">
                ${COLORS.map((c, i) => {
                  // 第 3 環允許金/銀（divider）；第 4 環只能金/銀
                  // 第 1、2 環不能用金/銀
                  if (idx < 2 && c.digit === null) return '';
                  // 2026-11 審查：4 環色碼第 1 環不會是黑（0），否則「黑棕橙」也會被判成 1 kΩ
                  if (idx === 0 && c.digit === 0) return '';
                  if (idx === 3 && c.tolerance === null) return '';
                  return `<option value="${i}" ${bands[idx] === c ? 'selected' : ''} style="background:#fff;color:#1a1a1a">${c.name} (${idx < 2 ? c.digit : idx === 2 ? '×' + c.multiplier : '±' + c.tolerance + '%'})</option>`;
                }).join('')}
              </select>
            </div>
          `).join('')}
        </div>

        <!-- 動作按鈕 -->
        <div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap">
          <button class="rc-prev btn btn-ghost" style="padding:8px 16px;font-size:13px">← 上一題</button>
          <button class="rc-hint btn btn-ghost" style="padding:8px 16px;font-size:13px">💡 提示</button>
          <button class="rc-next btn ${isMatch ? 'btn-primary' : 'btn-ghost'}" style="padding:8px 16px;font-size:13px" ${!isMatch && currentChallenge < CHALLENGES.length - 1 ? '' : !isMatch ? 'disabled' : ''}>
            ${isMatch ? (currentChallenge < CHALLENGES.length - 1 ? '下一題 →' : '🏆 全部完成') : '下一題（先答對）'}
          </button>
        </div>

        <div class="rc-hint-area" style="margin-top:12px"></div>
      </div>
    `;

    // 綁定事件
    root.querySelectorAll('.band-select').forEach(sel => {
      sel.addEventListener('change', e => {
        const idx = parseInt(e.target.dataset.band);
        bands[idx] = COLORS[parseInt(e.target.value)];
        if (typeof SoundFX !== 'undefined') SoundFX.click();
        const wasMatch = isMatch;
        // 先更新已通過題數再重畫，答對當下就顯示正確的「已通過 N」
        const nowMatch = calcValue() === CHALLENGES[currentChallenge].target;
        if (!wasMatch && nowMatch) {
          successCount = Math.max(successCount, currentChallenge + 1);
        }
        render();
        if (!wasMatch && nowMatch && typeof SoundFX !== 'undefined') SoundFX.win();
      });
    });

    root.querySelector('.rc-prev')?.addEventListener('click', () => {
      if (currentChallenge > 0) { currentChallenge--; render(); }
    });

    root.querySelector('.rc-next')?.addEventListener('click', () => {
      if (currentChallenge < CHALLENGES.length - 1 && isMatch) {
        currentChallenge++;
        render();
      } else if (isMatch && currentChallenge === CHALLENGES.length - 1) {
        if (typeof showToast === 'function') showToast('🏆 五題挑戰全通！你已掌握色環計算', 'good');
        try {
          const k = 'breadboard_progress_v1';
          const p = JSON.parse(localStorage.getItem(k)) || {};
          p.module5_resistor = true;
          localStorage.setItem(k, JSON.stringify(p));
        } catch (e) {}
      }
    });

    root.querySelector('.rc-hint')?.addEventListener('click', () => {
      const t = CHALLENGES[currentChallenge].target;
      // 計算正確的色環組合
      let temp = t;
      let mult = 1;
      while (temp >= 100) { temp = temp / 10; mult = mult * 10; }
      const d1 = Math.floor(temp / 10);
      const d2 = Math.floor(temp % 10);
      const multBand = COLORS.findIndex(c => c.multiplier === mult);
      root.querySelector('.rc-hint-area').innerHTML = `
        <div style="background:var(--accent-light);border-left:4px solid var(--accent);padding:10px 14px;border-radius:0 8px 8px 0;font-size:13px">
          💡 <strong>提示：</strong>${t}Ω = ${d1}${d2} × ${mult} → 色環應該是 <strong>${COLORS[d1].name} ${COLORS[d2].name} ${COLORS[multBand]?.name || '?'}</strong>
        </div>
      `;
    });
  }

  render();
})();
