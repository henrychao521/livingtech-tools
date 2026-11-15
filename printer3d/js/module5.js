// 3D 印表機 模組 5：故障排除圖鑑
const ERRORS = [
  { id: 'warping', name: '翹邊（Warping）', symptom: '物件邊角從熱床翹起', cause: '首層降溫太快收縮、熱床溫度不足、熱床不平、底面太小', fix: '提高熱床溫度 5–10°C、用 Brim（邊緣，不是裙邊 Skirt）加大底面、加封閉外殼（防風）、使用 PEI 膠帶或膠水增加附著' },
  { id: 'spaghetti', name: '義大利麵（Spaghetti）', symptom: '列印中物件掉了，噴頭在空中亂噴絲', cause: '首層沒附著好就繼續列印 / 列印中物件被撞掉', fix: '立刻停止列印！清除所有線材、重新校正熱床、檢查首層附著是否確實' },
  { id: 'splitting', name: '層分離（Layer Splitting）', symptom: '列印物件中間裂開、層與層之間分離', cause: '溫度不夠（層間黏不牢）、列印速度太快、線材受潮、風扇太強', fix: '提高噴頭溫度 5–10°C、降低速度、線材烘乾 4 小時、降低風扇強度' },
  { id: 'under', name: '擠出不足（Under-extrusion）', symptom: '物件表面有縫、層不滿、像啃過的餅乾', cause: '噴嘴堵料、線材打滑、線材受潮、流量設定太低', fix: '冷拉清噴嘴、檢查擠出機齒輪有沒有打滑磨損、烘乾線材、流量調至 100% 或微調' },
  { id: 'over', name: '擠出過量（Over-extrusion）', symptom: '表面凹凸、有線材堆積、邊緣鼓起', cause: '流量設定太高、層高與流量設定不匹配', fix: '流量降至 95%、檢查層高是否合理（建議 0.15–0.25mm）' },
  { id: 'stringing', name: '牽絲（Stringing）', symptom: '兩個物件之間有細絲、表面有蜘蛛網狀細絲', cause: '回抽不足、列印溫度過高、線材受潮', fix: '增加回抽距離（Bowden 約 4–7mm、直接擠出約 0.5–2mm）、降低溫度 5°C、烘乾線材' },
  { id: 'bridging', name: '橋接失敗（Bridging）', symptom: '懸空部位下垂、不平整', cause: '橋接距離太長、風扇不足、橋接速度太快', fix: '加支撐結構、開風扇 100%、橋接速度降至 30–50mm/s' },
  { id: 'zbanding', name: 'Z 紋（Z-banding）', symptom: '物件表面有規律的水平條紋', cause: 'Z 軸螺桿不直 / 偏心、Z 軸馬達失步、列印溫度不穩', fix: '檢查 Z 軸螺桿、潤滑滑軌、確認熱床溫度穩定（電源功率充足）' },
];

function renderFailureSVG(id) {
  const SVGs = {
    // 翹邊：扁平物件底面兩端從紅色熱床往上捲起（中段仍貼床），可看出層紋與彎曲弧度
    warping: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-w" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
        <linearGradient id="objG-w" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#67e8f9"/><stop offset=".5" stop-color="#06b6d4"/><stop offset="1" stop-color="#0e7490"/>
        </linearGradient>
      </defs>
      <!-- 熱床（含陰影）-->
      <ellipse cx="100" cy="105" rx="95" ry="4" fill="rgba(0,0,0,.2)"/>
      <rect x="10" y="78" width="180" height="22" fill="url(#bedG-w)"/>
      <rect x="10" y="76" width="180" height="4" fill="#ef4444"/>
      <!-- 2026-11 修正：翹邊是「底面」兩端離開熱床——中段仍貼著熱床，兩端底緣往上捲，角落與熱床之間出現縫隙 -->
      <!-- 翹起的平板（中段貼床、兩端底緣上捲）-->
      <path d="M 22 62 Q 40 76 60 76 L 140 76 Q 160 76 178 62 L 182 46 Q 162 60 140 60 L 60 60 Q 38 60 18 46 Z" fill="url(#objG-w)" stroke="#0e7490" stroke-width="1"/>
      <!-- 層紋（跟著板子一起彎）-->
      <path d="M 20 54 Q 39 68 60 68 L 140 68 Q 161 68 180 54" stroke="rgba(0,0,0,.22)" stroke-width=".6" fill="none"/>
      <path d="M 21 58 Q 40 72 60 72 L 140 72 Q 160 72 179 58" stroke="rgba(0,0,0,.15)" stroke-width=".5" fill="none"/>
      <!-- 底角與熱床之間的縫隙（紅色虛線標示）-->
      <path d="M 22 76 L 22 62 Q 40 76 60 76 Z" fill="rgba(254,243,199,.85)" stroke="#dc2626" stroke-width="1" stroke-dasharray="2 1"/>
      <path d="M 178 76 L 178 62 Q 160 76 140 76 Z" fill="rgba(254,243,199,.85)" stroke="#dc2626" stroke-width="1" stroke-dasharray="2 1"/>
      <!-- 標籤：指向兩端底角的縫隙 -->
      <g stroke="#fff" stroke-width="1.2" fill="#fff">
        <line x1="28" y1="86" x2="28" y2="72"/><polygon points="25,74 31,74 28,69"/>
        <line x1="172" y1="86" x2="172" y2="72"/><polygon points="169,74 175,74 172,69"/>
      </g>
      <text x="14" y="96" font-size="10" fill="#fff" font-weight="700" font-family="Noto Sans TC">⚠ 翹起</text>
      <text x="186" y="96" text-anchor="end" font-size="10" fill="#fff" font-weight="700" font-family="Noto Sans TC">翹起 ⚠</text>
      <text x="100" y="88" text-anchor="middle" font-size="8" fill="#fecaca" font-family="Noto Sans TC">中段仍貼著熱床</text>
      <text x="100" y="22" text-anchor="middle" font-size="9" fill="#7f1d1d" font-family="Noto Sans TC">底面邊角脫離熱床、往上捲</text>
    </svg>`,

    // 義大利麵：物件脫離後噴頭在空中亂噴，產生雜亂纏繞的線材堆
    spaghetti: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-s" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
      </defs>
      <!-- 熱床 -->
      <ellipse cx="100" cy="108" rx="95" ry="4" fill="rgba(0,0,0,.2)"/>
      <rect x="10" y="98" width="180" height="14" fill="url(#bedG-s)"/>
      <rect x="10" y="96" width="180" height="3" fill="#ef4444"/>
      <!-- 噴頭組 -->
      <rect x="86" y="14" width="28" height="18" rx="2" fill="#0f172a"/>
      <rect x="89" y="16" width="22" height="6" fill="#dc2626"/>
      <text x="100" y="22" text-anchor="middle" font-size="6" fill="#fff" font-weight="700">200°C</text>
      <polygon points="94,32 106,32 100,42" fill="#fbbf24"/>
      <!-- 紊亂線材堆（多條交錯曲線，不同深淺）-->
      <g fill="none" stroke-linecap="round">
        <path d="M 100 42 C 130 50 150 70 158 95 C 138 80 110 92 100 95 C 80 92 60 78 38 95 C 50 70 75 50 100 42" stroke="#06b6d4" stroke-width="2" opacity=".85"/>
        <path d="M 100 42 C 75 55 50 65 32 86 C 60 78 85 88 100 96 C 115 88 140 78 168 86 C 150 65 125 55 100 42" stroke="#06b6d4" stroke-width="1.8" opacity=".7"/>
        <path d="M 100 50 C 85 60 70 75 60 88 C 80 80 100 92 120 88 C 130 75 115 60 100 50" stroke="#0891b2" stroke-width="1.5" opacity=".8"/>
        <path d="M 95 55 C 80 70 65 80 50 92" stroke="#22d3ee" stroke-width="1.3" opacity=".6"/>
        <path d="M 105 55 C 120 70 135 80 150 92" stroke="#22d3ee" stroke-width="1.3" opacity=".6"/>
        <path d="M 100 45 Q 90 60 85 75 Q 95 85 100 95" stroke="#0e7490" stroke-width="1.2" opacity=".75"/>
      </g>
      <!-- 末端突出的小圈 -->
      <circle cx="38" cy="92" r="2.5" fill="#06b6d4" opacity=".7"/>
      <circle cx="160" cy="92" r="2.5" fill="#06b6d4" opacity=".7"/>
      <text x="100" y="11" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 物件脫離 → 空中亂噴</text>
    </svg>`,

    // 層分離：高物件中段有清楚的水平裂縫，可見裂縫深度與層紋
    splitting: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-sp" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
        <linearGradient id="objG-sp" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#a78bfa"/><stop offset=".5" stop-color="#8b5cf6"/><stop offset="1" stop-color="#6d28d9"/>
        </linearGradient>
      </defs>
      <!-- 熱床 -->
      <rect x="10" y="100" width="180" height="14" fill="url(#bedG-sp)"/>
      <!-- 物件上半（多層紋）-->
      <rect x="65" y="16" width="70" height="40" fill="url(#objG-sp)"/>
      <g stroke="#5b21b6" stroke-width=".5" opacity=".5">
        <line x1="65" y1="22" x2="135" y2="22"/>
        <line x1="65" y1="28" x2="135" y2="28"/>
        <line x1="65" y1="34" x2="135" y2="34"/>
        <line x1="65" y1="40" x2="135" y2="40"/>
        <line x1="65" y1="46" x2="135" y2="46"/>
        <line x1="65" y1="52" x2="135" y2="52"/>
      </g>
      <!-- 上半邊框 -->
      <rect x="65" y="16" width="70" height="40" fill="none" stroke="#5b21b6"/>
      <!-- 裂縫（含深色陰影模擬「看穿」）-->
      <rect x="65" y="56" width="70" height="8" fill="#1e1b4b"/>
      <path d="M 65 60 L 135 60" stroke="#0f0a2e" stroke-width="1"/>
      <!-- 物件下半 -->
      <rect x="65" y="64" width="70" height="36" fill="url(#objG-sp)"/>
      <g stroke="#5b21b6" stroke-width=".5" opacity=".5">
        <line x1="65" y1="70" x2="135" y2="70"/>
        <line x1="65" y1="76" x2="135" y2="76"/>
        <line x1="65" y1="82" x2="135" y2="82"/>
        <line x1="65" y1="88" x2="135" y2="88"/>
        <line x1="65" y1="94" x2="135" y2="94"/>
      </g>
      <rect x="65" y="64" width="70" height="36" fill="none" stroke="#5b21b6"/>
      <!-- 標示 -->
      <path d="M 140 60 L 152 60" stroke="#dc2626" stroke-width="1.5"/>
      <text x="158" y="64" font-size="9" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">裂縫</text>
      <text x="100" y="11" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 層間分離</text>
    </svg>`,

    // 擠出不足：物件表面有許多縫隙，像是「啃過的餅乾」
    under: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-u" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
        <linearGradient id="objG-u" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/>
        </linearGradient>
      </defs>
      <rect x="10" y="100" width="180" height="14" fill="url(#bedG-u)"/>
      <!-- 物件外框 -->
      <rect x="40" y="22" width="120" height="78" fill="url(#objG-u)"/>
      <rect x="40" y="22" width="120" height="78" fill="none" stroke="#5b21b6"/>
      <!-- 大量隨機縫隙（像 SP 拼湊起來的層）-->
      <g fill="#fef3c7" stroke="#92400e" stroke-width=".3">
        <rect x="46" y="30" width="20" height="4"/>
        <rect x="76" y="30" width="48" height="4"/>
        <rect x="138" y="30" width="14" height="4"/>
        <rect x="46" y="40" width="35" height="4"/>
        <rect x="92" y="40" width="22" height="4"/>
        <rect x="122" y="40" width="30" height="4"/>
        <rect x="46" y="50" width="60" height="4"/>
        <rect x="118" y="50" width="32" height="4"/>
        <rect x="46" y="60" width="18" height="4"/>
        <rect x="72" y="60" width="48" height="4"/>
        <rect x="130" y="60" width="22" height="4"/>
        <rect x="46" y="70" width="44" height="4"/>
        <rect x="100" y="70" width="20" height="4"/>
        <rect x="130" y="70" width="22" height="4"/>
        <rect x="46" y="80" width="28" height="4"/>
        <rect x="84" y="80" width="38" height="4"/>
        <rect x="132" y="80" width="20" height="4"/>
        <rect x="46" y="90" width="20" height="4"/>
        <rect x="76" y="90" width="48" height="4"/>
        <rect x="134" y="90" width="18" height="4"/>
      </g>
      <text x="100" y="14" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 表面有縫、層不滿</text>
    </svg>`,

    // 擠出過量：物件表面凹凸不平，有線材堆積
    over: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-o" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
        <linearGradient id="objG-o" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/>
        </linearGradient>
      </defs>
      <rect x="10" y="100" width="180" height="14" fill="url(#bedG-o)"/>
      <!-- 不規則凸起的物件 -->
      <path d="M 40 100 L 40 60
        Q 44 50 50 60 Q 56 48 62 58 Q 70 46 78 60 Q 84 50 90 58 Q 98 44 106 60 Q 114 48 120 58 Q 128 50 134 60 Q 142 46 150 60 Q 156 50 160 58 L 160 100 Z" fill="url(#objG-o)" stroke="#5b21b6"/>
      <!-- 額外堆積的線材 -->
      <g fill="#8b5cf6" opacity=".9">
        <ellipse cx="60" cy="65" rx="6" ry="3"/>
        <ellipse cx="100" cy="62" rx="8" ry="3"/>
        <ellipse cx="135" cy="66" rx="7" ry="3"/>
        <ellipse cx="78" cy="72" rx="5" ry="2.5"/>
        <ellipse cx="120" cy="74" rx="6" ry="2.5"/>
      </g>
      <!-- 表面層紋 -->
      <line x1="40" y1="80" x2="160" y2="80" stroke="#5b21b6" stroke-width=".4" opacity=".5"/>
      <line x1="40" y1="90" x2="160" y2="90" stroke="#5b21b6" stroke-width=".4" opacity=".5"/>
      <text x="100" y="14" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 表面凸起堆料</text>
    </svg>`,

    // 牽絲：兩個物件之間蜘蛛網狀細絲（粗細不一、有些垂下）
    stringing: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-st" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
        <linearGradient id="objG-st" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/>
        </linearGradient>
      </defs>
      <rect x="10" y="100" width="180" height="14" fill="url(#bedG-st)"/>
      <!-- 兩個物件 -->
      <rect x="30" y="50" width="35" height="50" fill="url(#objG-st)" stroke="#5b21b6"/>
      <rect x="135" y="50" width="35" height="50" fill="url(#objG-st)" stroke="#5b21b6"/>
      <!-- 層紋 -->
      <g stroke="#5b21b6" stroke-width=".5" opacity=".4">
        <line x1="30" y1="60" x2="65" y2="60"/>
        <line x1="30" y1="70" x2="65" y2="70"/>
        <line x1="30" y1="80" x2="65" y2="80"/>
        <line x1="30" y1="90" x2="65" y2="90"/>
        <line x1="135" y1="60" x2="170" y2="60"/>
        <line x1="135" y1="70" x2="170" y2="70"/>
        <line x1="135" y1="80" x2="170" y2="80"/>
        <line x1="135" y1="90" x2="170" y2="90"/>
      </g>
      <!-- 細絲（蜘蛛網狀，部分下垂）-->
      <g fill="none" stroke="#06b6d4" stroke-linecap="round">
        <path d="M 65 53 Q 100 56 135 53" stroke-width=".5"/>
        <path d="M 65 58 Q 100 64 135 56" stroke-width=".5"/>
        <path d="M 65 63 Q 100 70 135 60" stroke-width=".4"/>
        <path d="M 65 68 Q 100 76 135 64" stroke-width=".5"/>
        <path d="M 65 73 Q 100 82 135 68" stroke-width=".4"/>
        <path d="M 65 78 Q 100 86 135 72" stroke-width=".5"/>
        <path d="M 65 83 Q 100 90 135 78" stroke-width=".4"/>
        <path d="M 65 90 Q 100 95 135 86" stroke-width=".5"/>
        <!-- 一些更粗的 -->
        <path d="M 65 55 Q 100 60 135 55" stroke-width="1" opacity=".8"/>
        <path d="M 65 75 Q 100 84 135 70" stroke-width="1" opacity=".7"/>
      </g>
      <text x="100" y="14" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 蜘蛛網狀牽絲</text>
    </svg>`,

    // 橋接失敗：兩柱間的橋下垂、不平整
    bridging: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-b" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
        <linearGradient id="objG-b" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/>
        </linearGradient>
      </defs>
      <rect x="10" y="100" width="180" height="14" fill="url(#bedG-b)"/>
      <!-- 兩支柱 -->
      <rect x="25" y="38" width="32" height="62" fill="url(#objG-b)" stroke="#5b21b6"/>
      <rect x="143" y="38" width="32" height="62" fill="url(#objG-b)" stroke="#5b21b6"/>
      <!-- 柱層紋 -->
      <g stroke="#5b21b6" stroke-width=".5" opacity=".4">
        <line x1="25" y1="50" x2="57" y2="50"/>
        <line x1="25" y1="65" x2="57" y2="65"/>
        <line x1="25" y1="80" x2="57" y2="80"/>
        <line x1="143" y1="50" x2="175" y2="50"/>
        <line x1="143" y1="65" x2="175" y2="65"/>
        <line x1="143" y1="80" x2="175" y2="80"/>
      </g>
      <!-- 下垂的橋（上凹、下凸更明顯）-->
      <path d="M 57 40 Q 100 78 143 40 L 143 50 Q 100 88 57 50 Z" fill="url(#objG-b)" stroke="#5b21b6"/>
      <!-- 橋層紋（下垂感）-->
      <path d="M 57 44 Q 100 82 143 44" stroke="#5b21b6" stroke-width=".4" opacity=".5" fill="none"/>
      <path d="M 57 48 Q 100 85 143 48" stroke="#5b21b6" stroke-width=".4" opacity=".5" fill="none"/>
      <!-- 標示下垂 -->
      <path d="M 100 30 L 100 60" stroke="#dc2626" stroke-width="1" stroke-dasharray="2 1"/>
      <polygon points="97,58 103,58 100,64" fill="#dc2626"/>
      <text x="105" y="42" font-size="9" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">下垂</text>
      <text x="100" y="14" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 橋接面下垂</text>
    </svg>`,

    // Z 紋：圓柱物件表面規則水平條紋
    zbanding: `<svg viewBox="0 0 200 120" style="width:90%">
      <defs>
        <linearGradient id="bedG-z" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/>
        </linearGradient>
        <linearGradient id="cylG-z" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#6d28d9"/><stop offset=".3" stop-color="#a78bfa"/><stop offset=".6" stop-color="#a78bfa"/><stop offset="1" stop-color="#5b21b6"/>
        </linearGradient>
      </defs>
      <rect x="10" y="100" width="180" height="14" fill="url(#bedG-z)"/>
      <!-- 圓柱（用漸層模擬曲面）-->
      <ellipse cx="100" cy="22" rx="42" ry="6" fill="#c4b5fd" stroke="#5b21b6"/>
      <rect x="58" y="22" width="84" height="78" fill="url(#cylG-z)"/>
      <ellipse cx="100" cy="100" rx="42" ry="6" fill="#5b21b6"/>
      <rect x="58" y="22" width="84" height="78" fill="none" stroke="#5b21b6"/>
      <!-- Z 紋（規則明暗條紋，模擬螺桿失步）-->
      <g>
        <rect x="58" y="28" width="84" height="3" fill="rgba(0,0,0,.25)"/>
        <rect x="58" y="36" width="84" height="3" fill="rgba(255,255,255,.2)"/>
        <rect x="58" y="44" width="84" height="3" fill="rgba(0,0,0,.25)"/>
        <rect x="58" y="52" width="84" height="3" fill="rgba(255,255,255,.2)"/>
        <rect x="58" y="60" width="84" height="3" fill="rgba(0,0,0,.25)"/>
        <rect x="58" y="68" width="84" height="3" fill="rgba(255,255,255,.2)"/>
        <rect x="58" y="76" width="84" height="3" fill="rgba(0,0,0,.25)"/>
        <rect x="58" y="84" width="84" height="3" fill="rgba(255,255,255,.2)"/>
        <rect x="58" y="92" width="84" height="3" fill="rgba(0,0,0,.25)"/>
      </g>
      <!-- 標尺示意條紋間距 -->
      <line x1="148" y1="28" x2="148" y2="92" stroke="#dc2626" stroke-width=".8"/>
      <text x="152" y="36" font-size="8" fill="#dc2626" font-family="Inter">8mm</text>
      <text x="152" y="48" font-size="8" fill="#dc2626" font-family="Inter">8mm</text>
      <text x="152" y="60" font-size="8" fill="#dc2626" font-family="Inter">↕</text>
      <text x="100" y="13" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700" font-family="Noto Sans TC">⚠ 規律明暗條紋</text>
    </svg>`,
  };
  return SVGs[id] || `<span style="font-size:48px">⚠️</span>`;
}

const grid = document.getElementById('error-grid');
ERRORS.forEach(e => {
  const card = document.createElement('div');
  card.style.cssText = 'background:#fff;border:1px solid var(--border);border-radius:14px;padding:18px;transition:all .25s';
  card.innerHTML = `
    <div style="height:140px;background:linear-gradient(180deg,#e0f2fe,#cffafe);border-radius:10px;margin-bottom:12px;display:flex;align-items:center;justify-content:center;padding:8px">
      ${renderFailureSVG(e.id)}
    </div>
    <span style="display:inline-block;font-size:11px;background:var(--danger-light);color:var(--danger);padding:3px 10px;border-radius:999px;font-weight:700;margin-bottom:8px">常見錯誤</span>
    <h4 style="font-size:16px;margin-bottom:6px">${e.name}</h4>
    <p style="font-size:13px;color:var(--text-soft);line-height:1.65;margin-bottom:8px"><strong>症狀：</strong>${e.symptom}</p>
    <p style="font-size:12px;color:var(--text-muted);margin-bottom:8px;line-height:1.6"><strong style="color:#a72d2d">原因：</strong>${e.cause}</p>
    <div style="font-size:12px;color:var(--accent);background:var(--accent-light);padding:8px 10px;border-radius:8px;border-left:3px solid var(--accent);line-height:1.6"><strong style="color:#5b21b6">解法：</strong>${e.fix}</div>
  `;
  grid.appendChild(card);
});

// 完成條件：學生真的看過作品卡（捲到底或點過），不是開頁就算過
const PK = 'printer3d_progress_v1';
function markP3Done() {
  let p; try { p = JSON.parse(localStorage.getItem(PK)) || {}; } catch (e) { p = {}; }
  if (p.module5) return;
  p.module5 = true;
  localStorage.setItem(PK, JSON.stringify(p));
}
grid.addEventListener('click', markP3Done);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { markP3Done(); io.disconnect(); }
  }, { threshold: 0.6 });
  io.observe(grid.lastElementChild || grid);
} else {
  markP3Done();
}

// ============================================================
// 互動：校正立方體診斷（5 個案例）
// ============================================================
(function CalibCubeDiagnosis() {
  const root = document.getElementById('calib-quiz');
  if (!root) return;

  // 各種立方體 SVG（含「症狀」視覺）
  function cubeSVG(variant) {
    const variants = {
      perfect: `<svg viewBox="0 0 200 180" style="width:80%;max-width:240px">
        <ellipse cx="100" cy="158" rx="60" ry="6" fill="rgba(0,0,0,.15)"/>
        <rect x="50" y="60" width="100" height="100" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/>
        <!-- 上面 -->
        <polygon points="50,60 150,60 130,40 70,40" fill="#a78bfa" stroke="#5b21b6"/>
        <!-- 右面 -->
        <polygon points="150,60 130,40 130,140 150,160" fill="#7c3aed" stroke="#5b21b6"/>
        <!-- 層紋 -->
        <line x1="50" y1="75" x2="150" y2="75" stroke="rgba(0,0,0,.15)" stroke-width=".4"/>
        <line x1="50" y1="90" x2="150" y2="90" stroke="rgba(0,0,0,.15)" stroke-width=".4"/>
        <line x1="50" y1="105" x2="150" y2="105" stroke="rgba(0,0,0,.15)" stroke-width=".4"/>
        <line x1="50" y1="120" x2="150" y2="120" stroke="rgba(0,0,0,.15)" stroke-width=".4"/>
        <line x1="50" y1="135" x2="150" y2="135" stroke="rgba(0,0,0,.15)" stroke-width=".4"/>
        <line x1="50" y1="150" x2="150" y2="150" stroke="rgba(0,0,0,.15)" stroke-width=".4"/>
        <text x="100" y="178" text-anchor="middle" font-size="10" fill="#16a34a" font-weight="700">✓ 完美 20mm 立方</text>
      </svg>`,

      'elephant-foot': `<svg viewBox="0 0 200 180" style="width:80%;max-width:240px">
        <ellipse cx="100" cy="158" rx="60" ry="6" fill="rgba(0,0,0,.15)"/>
        <!-- 象腳：側壁垂直，只有最底下幾層向外凸（2026-11 審查：原本整個畫成上窄下寬的梯台，像整體錐度）-->
        <path d="M 50 60 L 150 60 L 150 146 Q 151 156 160 160 L 40 160 Q 49 156 50 146 Z" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/>
        <polygon points="50,60 150,60 130,40 70,40" fill="#a78bfa" stroke="#5b21b6"/>
        <!-- 標示變寬 -->
        <line x1="40" y1="160" x2="40" y2="170" stroke="#dc2626" stroke-width=".8"/>
        <line x1="160" y1="160" x2="160" y2="170" stroke="#dc2626" stroke-width=".8"/>
        <line x1="40" y1="170" x2="160" y2="170" stroke="#dc2626" stroke-width=".8"/>
        <text x="100" y="178" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700">底部變寬</text>
      </svg>`,

      'corner-warp': `<svg viewBox="0 0 200 180" style="width:80%;max-width:240px">
        <rect x="20" y="155" width="160" height="6" fill="#7f1d1d"/>
        <!-- 翹角 -->
        <path d="M 40 138 Q 50 60 80 60 L 150 60 L 150 155 L 80 155 Z" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/>
        <polygon points="80,60 150,60 130,40 80,40" fill="#a78bfa" stroke="#5b21b6"/>
        <!-- 翹起的縫隙：左下角底面（40,138）→ 貼床點（80,155）與熱床面 y=155 之間 -->
        <path d="M 40 138 L 40 155 L 80 155 Z" fill="rgba(254,243,199,.7)" stroke="#dc2626" stroke-width="1" stroke-dasharray="2 1"/>
        <text x="100" y="178" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700">邊角翹起</text>
      </svg>`,

      'stringing': `<svg viewBox="0 0 200 180" style="width:80%;max-width:240px">
        <ellipse cx="100" cy="158" rx="60" ry="6" fill="rgba(0,0,0,.15)"/>
        <rect x="50" y="60" width="100" height="100" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/>
        <polygon points="50,60 150,60 130,40 70,40" fill="#a78bfa" stroke="#5b21b6"/>
        <!-- 牽絲（細毛刺）-->
        <g stroke="#a78bfa" stroke-width=".4" fill="none">
          <line x1="50" y1="70" x2="42" y2="72"/>
          <line x1="50" y1="85" x2="38" y2="87"/>
          <line x1="50" y1="100" x2="40" y2="105"/>
          <line x1="50" y1="120" x2="44" y2="125"/>
          <line x1="150" y1="80" x2="158" y2="82"/>
          <line x1="150" y1="100" x2="160" y2="103"/>
          <line x1="150" y1="125" x2="158" y2="128"/>
        </g>
        <text x="100" y="178" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700">表面有細毛刺</text>
      </svg>`,

      'gappy-top': `<svg viewBox="0 0 200 180" style="width:80%;max-width:240px">
        <ellipse cx="100" cy="158" rx="60" ry="6" fill="rgba(0,0,0,.15)"/>
        <rect x="50" y="60" width="100" height="100" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/>
        <!-- 上面（有縫隙）-->
        <polygon points="50,60 150,60 130,40 70,40" fill="#a78bfa" stroke="#5b21b6"/>
        <g fill="#7c3aed" opacity=".6">
          <rect x="78" y="42" width="20" height="14"/>
          <rect x="103" y="44" width="18" height="14"/>
        </g>
        <!-- 縫隙 -->
        <g fill="#1e1b4b">
          <rect x="98" y="42" width="5" height="14"/>
          <rect x="121" y="44" width="6" height="14"/>
        </g>
        <text x="100" y="178" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700">頂層有縫隙</text>
      </svg>`,

      'small-cube': `<svg viewBox="0 0 200 180" style="width:80%;max-width:240px">
        <ellipse cx="100" cy="158" rx="50" ry="5" fill="rgba(0,0,0,.15)"/>
        <!-- 比例變小（19.6mm）-->
        <rect x="62" y="72" width="76" height="88" fill="#8b5cf6" stroke="#5b21b6" stroke-width="1.5"/>
        <polygon points="62,72 138,72 122,52 78,52" fill="#a78bfa" stroke="#5b21b6"/>
        <!-- 標尺 -->
        <line x1="62" y1="170" x2="138" y2="170" stroke="#dc2626" stroke-width="1"/>
        <text x="100" y="178" text-anchor="middle" font-size="10" fill="#dc2626" font-weight="700">尺寸 19.6mm（目標 20mm）</text>
      </svg>`,
    };
    return variants[variant] || variants.perfect;
  }

  const CASES = [
    {
      cube: 'elephant-foot',
      question: '校正立方體底部寬出來像「象腳」，要調什麼？',
      options: [
        { text: '熱床溫度太高 → 降低 5–10°C', correct: true, explain: '正解！底層遇熱床高溫 PLA 軟化擠扁。把熱床降到 55–60°C（PLA）即可。也可以提高 Z 軸首層高度。' },
        { text: '提高列印速度', correct: false },
        { text: '加大層高', correct: false },
        { text: '換新噴嘴', correct: false },
      ],
    },
    {
      cube: 'corner-warp',
      question: '立方體邊角從熱床翹起，主要原因？',
      options: [
        { text: '熱床溫度不足 + 沒附著輔助', correct: true, explain: '正解！PLA 熱床 60°C、ABS 100°C；可加 Brim（邊緣）增加底面、塗一層膠水、或關閉外殼風扇。' },
        { text: '層高太薄', correct: false },
        { text: '速度太慢', correct: false },
        { text: '線材受潮', correct: false },
      ],
    },
    {
      cube: 'stringing',
      question: '立方體側面有許多細絲毛刺，要調什麼？',
      options: [
        { text: '增加回抽距離（retraction）+ 降低噴頭溫度 5°C', correct: true, explain: '正解！回抽不足 + 溫度太高造成「牽絲」。Bowden 系統建議回抽約 4–7mm，直接擠出（Direct）約 0.5–2mm。也檢查線材是否受潮。' },
        { text: '提高熱床溫度', correct: false },
        { text: '換大噴嘴', correct: false },
        { text: '增加層高', correct: false },
      ],
    },
    {
      cube: 'gappy-top',
      question: '立方體頂層有孔洞、縫隙（頂層沒封好），要怎麼解？',
      options: [
        { text: '增加頂層數（top layers）至 4–5 層 + 提高 infill 密度到 20%+', correct: true, explain: '正解！頂層太少（< 3）或填充太稀（< 15%）支撐不住表面。也可開啟 ironing（熨平）功能讓表面更平滑。' },
        { text: '降低列印速度', correct: false },
        { text: '降低熱床溫度', correct: false },
        { text: '增加回抽距離（retraction）', correct: false },
      ],
    },
    {
      cube: 'small-cube',
      question: '列印出來是 19.6mm 而非 20mm（小 2%），要怎麼校正？',
      options: [
        { text: '先檢查皮帶張力與齒輪，再用切片軟體做尺寸補償', correct: true, explain: '正解！2% 的尺寸誤差，常見原因是皮帶太鬆、齒輪螺絲打滑，或是線材冷卻收縮、擠出線寬造成的偏差，所以先排除機構問題，再到切片軟體做尺寸補償。注意：X/Y 軸的 steps/mm（馬達每走 1mm 要幾步）是由機構算出來的，例如 1.8° 馬達、16 微步、GT2 皮帶（節距 2mm）配 20 齒齒輪：200×16÷(2×20)＝80。只要零件沒換，就不應該依一次量測去改韌體數值。' },
        { text: '提高列印溫度', correct: false },
        { text: '增加 wall 層數', correct: false },
        { text: '改韌體的 steps/mm，把 80 改成 81.6', correct: false },
      ],
    },
  ];

  let currentIdx = 0;
  let answered = 0;
  let correct = 0;
  // 作答紀錄（js/sheet-log.js）：畫面選項有洗牌，紀錄換回原始順序；5 個案例答完送一筆，沒做完就離開也會送已作答的部分
  const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', sendOnLeave: true, questions: CASES.map((c, i) => ({
    key: 'calib' + i, t: 'single', stem: c.question, options: c.options.map(o => o.text), answer: c.options.findIndex(o => o.correct) })) });

  // 選項顯示時隨機排列（Fisher–Yates）；判分看選項物件的 correct，與顯示位置無關
  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderCase() {
    const c = CASES[currentIdx];
    root.innerHTML = `
      <div style="background:linear-gradient(135deg,#f0f9ff,#fff);border:1px solid var(--border);border-radius:14px;padding:18px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <span style="font-size:13px;color:var(--text-muted)">案例 ${currentIdx + 1} / ${CASES.length}　已答對 <strong style="color:var(--success)">${correct}</strong></span>
          <div style="display:flex;gap:4px">
            ${CASES.map((_, i) => `<div style="width:8px;height:8px;border-radius:50%;background:${i < answered ? 'var(--primary)' : 'var(--border)'}"></div>`).join('')}
          </div>
        </div>
        <div id="cq-content"></div>
        <div id="cq-nav" style="margin-top:14px;text-align:right"></div>
      </div>
    `;

    const shown = shuffled(c.options);
    Interactions.DiagnosisQuiz({
      container: '#cq-content',
      question: c.question,
      image: cubeSVG(c.cube),
      options: shown,
      onAnswer: (isCorrect, pickIdx) => {
        if (SLQ) { SLQ.answer('calib' + currentIdx, c.options.indexOf(shown[pickIdx])); if (currentIdx === CASES.length - 1) SLQ.finish({ score: correct + (isCorrect ? 1 : 0), max: CASES.length }); }
        answered = Math.max(answered, currentIdx + 1);
        if (isCorrect) correct++;   // DiagnosisQuiz 已擋重複作答，每題最多加一次
        document.getElementById('cq-nav').innerHTML = `
          <button class="btn ${currentIdx < CASES.length - 1 ? 'btn-primary' : 'btn-success'}" id="cq-next" style="padding:10px 20px;font-size:14px">
            ${currentIdx < CASES.length - 1 ? '下一案例 →' : '🏆 完成診斷挑戰'}
          </button>
        `;
        document.getElementById('cq-next').addEventListener('click', () => {
          if (currentIdx < CASES.length - 1) {
            currentIdx++;
            renderCase();
          } else {
            root.innerHTML += `
              <div style="background:var(--success-light);border-left:4px solid var(--success);padding:14px 18px;border-radius:0 10px 10px 0;margin-top:14px;font-size:14px">
                🏆 <strong>挑戰結束！</strong>${correct} / ${CASES.length} 答對。${correct === CASES.length ? '完美！你具備校正立方體判讀能力。' : correct >= 3 ? '不錯，多看幾次就掌握了。' : '建議重新看 M5 故障圖鑑再挑戰一次。'}
              </div>
            `;
            try {
              const k = 'printer3d_progress_v1';
              const p = JSON.parse(localStorage.getItem(k)) || {};
              p.module5_calib_quiz = true;
              p.module5_calib_score = correct;
              localStorage.setItem(k, JSON.stringify(p));
            } catch (e) {}
          }
        });
      },
    });
  }

  renderCase();
})();
