// 三視圖 模組 1：核心概念（含立體示範圖）
// 前三張概念圖由 useLibrary() 依物件庫產生（第三角法、六視圖、投影對齊）；STEP_ISO_MINI 只剩舊版備援用
// 每個概念配一張精準的 SVG 教學圖，依 CNS 3 與工程圖學標準繪製

// 共用 isometric step block（與 hero 一致的投影座標）— 縮小版
const STEP_ISO_MINI = `<g transform="translate(0,0)" stroke="#1E1B4B" stroke-width="0.8" stroke-linejoin="round">
  <polygon points="20.8,12 10.4,18 10.4,12 20.8,6" fill="#4338CA"/>
  <polygon points="0,0 20.8,12 20.8,6 0,-6" fill="#6366F1"/>
  <polygon points="10.4,0 20.8,6 10.4,12 0,6" fill="#A5B4FC"/>
  <polygon points="10.4,0 0,6 0,0 10.4,-6" fill="#4338CA"/>
  <polygon points="0,-6 10.4,0 10.4,-6 0,-12" fill="#6366F1"/>
  <polygon points="0,-12 10.4,-6 0,0 -10.4,-6" fill="#A5B4FC"/>
</g>`;

const CONCEPTS = [
  {
    name: '第三角投影法', icon: '📐',
    desc: '投影面放在「觀察者與物體」之間——像隔著玻璃描圖，視線先穿過投影面才到物體。CNS 規定第一角法、第三角法同等適用（同一張圖不可混用，要標投影符號）；台灣教學與業界、美國 ANSI 多用第三角法，本平台一律用第三角法。',
    detail: '第三角法配置：俯視在正視「上方」、右側視在正視「右方」，台灣、美國、日本慣用。第一角法（ISO／歐洲慣用）剛好相反：物體在觀察者與投影面之間，俯視在下、右側視在左。',
    visual: `<svg viewBox="0 0 240 90" width="100%" style="background:#F1F5F9;border-radius:6px;display:block">
      <defs><marker id="arr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#4F46E5"/></marker></defs>
      <!-- 觀察者 -->
      <circle cx="22" cy="45" r="8" fill="#FBBF24" stroke="#92400E" stroke-width="1"/>
      <circle cx="20" cy="44" r="2" fill="#1E1B4B"/>
      <text x="22" y="70" text-anchor="middle" font-size="9" fill="#1E1B4B" font-weight="700">觀察者</text>
      <!-- 投影面（中間，像玻璃）-->
      <rect x="85" y="22" width="50" height="46" fill="#fff" stroke="#94A3B8" stroke-width="1" stroke-dasharray="3 2"/>
      <rect x="97" y="34" width="26" height="22" fill="#E0E7FF" stroke="#3730A3" stroke-width="1.2"/>
      <text x="110" y="80" text-anchor="middle" font-size="9" fill="#1E1B4B" font-weight="700">投影面</text>
      <!-- 物體（右側，立方體 isometric mini）-->
      <g transform="translate(195,42)">${STEP_ISO_MINI}</g>
      <text x="195" y="80" text-anchor="middle" font-size="9" fill="#1E1B4B" font-weight="700">物體</text>
      <!-- 投影方向箭頭 -->
      <line x1="32" y1="45" x2="80" y2="45" stroke="#4F46E5" stroke-width="1.4" marker-end="url(#arr1)"/>
      <line x1="140" y1="45" x2="180" y2="45" stroke="#4F46E5" stroke-width="1.4" marker-end="url(#arr1)" stroke-dasharray="4 3"/>
      <text x="52" y="38" font-size="8" fill="#4F46E5" font-style="italic">視線</text>
      <text x="158" y="38" font-size="8" fill="#4F46E5" font-style="italic">穿過投影面</text>
    </svg>`
  },
  {
    name: '6 個基本視圖', icon: '🎲',
    desc: '一個物體可從 6 個方向投影：正視（前視）、俯視、仰視、左側視、右側視、後視。第三角法排列：俯視在正視正上方、仰視在正下方、左側視在左、右側視在右、後視接在右側視的右邊。實作通常只畫 3 個就夠。',
    detail: '選擇原則：選最能表達物體特徵的 3 個視圖。圓柱通常選正視 + 俯視兩個。',
    visual: `<svg viewBox="0 0 272 130" width="100%" style="background:#F1F5F9;border-radius:6px;display:block">
      <!-- 中央立體（step） -->
      <g transform="translate(120,68)">${STEP_ISO_MINI}</g>
      <!-- 6 個方向標籤 + 視圖縮圖 -->
      <!-- 俯視（上）— 矩形 + 分隔線（階梯塊俯視 = 全寬×全深，中線顯示高低分界）-->
      <g transform="translate(120,10)">
        <rect x="-14" y="0" width="28" height="14" fill="#E0E7FF" stroke="#3730A3" stroke-width="1"/>
        <rect x="-10" y="2" width="20" height="10" fill="#A5B4FC" stroke="#3730A3" stroke-width="0.8"/>
        <line x1="0" y1="2" x2="0" y2="12" stroke="#3730A3" stroke-width="0.8"/>
        <text x="0" y="-2" text-anchor="middle" font-size="8" fill="#3730A3" font-weight="700">俯視 TOP</text>
      </g>
      <!-- 仰視（下） -->
      <g transform="translate(120,108)">
        <rect x="-14" y="0" width="28" height="14" fill="#E0E7FF" stroke="#3730A3" stroke-width="1" opacity="0.55"/>
        <text x="0" y="-1" text-anchor="middle" font-size="8" fill="#64748B">仰視 BOTTOM</text>
      </g>
      <!-- 左側視 -->
      <g transform="translate(8,55)">
        <rect x="0" y="0" width="28" height="20" fill="#E0E7FF" stroke="#3730A3" stroke-width="1"/>
        <rect x="6" y="3" width="16" height="14" fill="#A5B4FC" stroke="#3730A3" stroke-width="0.8"/>
        <text x="14" y="30" text-anchor="middle" font-size="8" fill="#3730A3" font-weight="700">左側視</text>
      </g>
      <!-- 右側視（從右看得到低層與上層兩個右面，中間有一條分界線；左側視只看到上層左面一整塊）-->
      <g transform="translate(204,55)">
        <rect x="0" y="0" width="28" height="20" fill="#E0E7FF" stroke="#3730A3" stroke-width="1"/>
        <rect x="6" y="3" width="16" height="14" fill="#A5B4FC" stroke="#3730A3" stroke-width="0.8"/>
        <line x1="6" y1="10" x2="22" y2="10" stroke="#3730A3" stroke-width="0.8"/>
        <text x="14" y="30" text-anchor="middle" font-size="8" fill="#3730A3" font-weight="700">右側視</text>
      </g>
      <!-- 後視（第三角法排在右側視的右方；從背面看，階梯左右相反 = 右高左低的 L 形）-->
      <g transform="translate(238,55)">
        <rect x="0" y="0" width="28" height="20" fill="#E0E7FF" stroke="#3730A3" stroke-width="1"/>
        <polygon points="4,17 24,17 24,3 14,3 14,10 4,10" fill="#A5B4FC" stroke="#3730A3" stroke-width="0.8"/>
        <text x="14" y="30" text-anchor="middle" font-size="8" fill="#3730A3" font-weight="700">後視</text>
      </g>
      <!-- 正視（前，標籤在物體下方） -->
      <text x="120" y="124" text-anchor="middle" font-size="8" fill="#3730A3" font-weight="700">↑ 正視 FRONT（中央）</text>
      <!-- 投影方向虛線 -->
      <g stroke="#94A3B8" stroke-width="0.6" stroke-dasharray="2 2" fill="none">
        <line x1="120" y1="56" x2="120" y2="24"/>
        <line x1="108" y1="68" x2="36" y2="65"/>
        <line x1="132" y1="68" x2="204" y2="65"/>
      </g>
    </svg>`
  },
  {
    name: '投影對齊', icon: '📏',
    desc: '第三角法排列：俯視在正視「上方」、側視在正視「右方」。三視圖之間有投影對齊關係——正視長 = 俯視長（長對正）、正視高 = 側視高（高平齊）、俯視寬 = 側視寬（寬相等，都是物體前後深度）。',
    detail: '這個對齊是判讀的關鍵：長對正、高平齊。俯視在正視上方是 CNS 第三角投影法的標準排列，與第一角法（俯視在下）剛好相反。',
    visual: `<svg viewBox="0 0 240 148" width="100%" style="background:#F1F5F9;border-radius:6px;display:block">
      <!-- 俯視（第三角法：正視上方）— 矩形（同寬於正視 x=10..35）+ 分隔線示意高低分界 -->
      <g transform="translate(50,10)">
        <rect x="0" y="0" width="80" height="30" fill="#fff" stroke="#3730A3" stroke-width="1.2"/>
        <rect x="10" y="5" width="25" height="20" fill="#E0E7FF" stroke="#3730A3" stroke-width="1.2"/>
        <line x1="25" y1="5" x2="25" y2="25" stroke="#3730A3" stroke-width="1"/>
        <text x="40" y="-2" text-anchor="middle" font-size="9" fill="#3730A3" font-weight="700">俯視 TOP</text>
      </g>
      <!-- 正視（居中）-->
      <g transform="translate(50,50)">
        <rect x="0" y="0" width="80" height="50" fill="#fff" stroke="#3730A3" stroke-width="1.2"/>
        <polygon points="10,40 35,40 35,20 25,20 25,10 10,10" fill="#E0E7FF" stroke="#3730A3" stroke-width="1.2"/>
        <text x="40" y="63" text-anchor="middle" font-size="9" fill="#3730A3" font-weight="700">正視 FRONT</text>
      </g>
      <!-- 側視（正視右方）-->
      <g transform="translate(142,50)">
        <rect x="0" y="0" width="40" height="50" fill="#fff" stroke="#3730A3" stroke-width="1.2"/>
        <rect x="10" y="10" width="20" height="30" fill="#E0E7FF" stroke="#3730A3" stroke-width="1.2"/>
        <line x1="10" y1="20" x2="30" y2="20" stroke="#3730A3" stroke-width="1"/>
        <text x="20" y="-2" text-anchor="middle" font-size="9" fill="#3730A3" font-weight="700">側視 SIDE</text>
      </g>
      <!-- 對齊輔助線（黃色虛線）-->
      <g stroke="#FBBF24" stroke-width="1" stroke-dasharray="3 2" fill="none">
        <!-- 長對正：俯視左邊 = 正視左邊 -->
        <line x1="50" y1="40" x2="50" y2="50"/>
        <!-- 長對正：俯視右邊 = 正視右邊 -->
        <line x1="130" y1="40" x2="130" y2="50"/>
        <!-- 高平齊：正視上邊 = 側視上邊 -->
        <line x1="130" y1="50" x2="142" y2="50"/>
        <!-- 高平齊：正視下邊 = 側視下邊 -->
        <line x1="130" y1="100" x2="142" y2="100"/>
      </g>
      <!-- 規則文字 -->
      <text x="196" y="78" font-size="9" fill="#92400E" font-weight="700" font-style="italic">高平齊</text>
      <text x="82" y="47" font-size="9" fill="#92400E" font-weight="700" font-style="italic">長對正</text>
      <!-- 第三角法標示 -->
      <text x="10" y="136" font-size="8.5" fill="#4F46E5" font-style="italic" font-weight="600">▲ CNS 第三角法：俯視在上・正視居中・側視在右</text>
    </svg>`
  },
  {
    name: '線型規範', icon: '✏',
    desc: '實線（粗）＝物體可見輪廓\n虛線（中）＝物體背後不可見輪廓\n中心線（細鏈線）＝對稱軸或圓心\n尺寸線（細）＝標註尺寸用',
    detail: 'CNS 線條分粗、中、細三級（粗約為中的 1.5 倍、中約為細的 2 倍），粗細要配合圖紙大小。A4 圖紙常用 CNS 建議組合：粗 0.5mm（可見輪廓）、中 0.35mm（虛線）、細 0.18mm（中心線、尺寸線）。（資料來源：淡江大學《機械製圖》講義「線條之粗細」一節所列 CNS 建議之線寬組合）',
    visual: `<svg viewBox="0 0 290 110" width="100%" style="background:#F1F5F9;border-radius:6px;display:block">
      <line x1="20" y1="18" x2="130" y2="18" stroke="#1E1B4B" stroke-width="2.4"/>
      <text x="140" y="22" font-size="10" fill="#1E1B4B" font-weight="700">粗實線　0.5mm　可見輪廓</text>
      <line x1="20" y1="42" x2="130" y2="42" stroke="#1E1B4B" stroke-width="1.7" stroke-dasharray="7 3"/>
      <text x="140" y="46" font-size="10" fill="#1E1B4B" font-weight="700">虛線（中）0.35mm　不可見</text>
      <line x1="20" y1="66" x2="130" y2="66" stroke="#1E1B4B" stroke-width="0.85" stroke-dasharray="14 2 2 2"/>
      <text x="140" y="70" font-size="10" fill="#1E1B4B" font-weight="700">中心線（細）0.18mm　對稱軸</text>
      <g>
        <line x1="20" y1="90" x2="100" y2="90" stroke="#1E1B4B" stroke-width="0.85"/>
        <line x1="20" y1="87" x2="20" y2="93" stroke="#1E1B4B" stroke-width="0.85"/>
        <line x1="100" y1="87" x2="100" y2="93" stroke="#1E1B4B" stroke-width="0.85"/>
        <!-- 兩端實心箭頭 -->
        <polygon points="20,90 27,87.5 27,92.5" fill="#1E1B4B"/>
        <polygon points="100,90 93,87.5 93,92.5" fill="#1E1B4B"/>
      </g>
      <text x="140" y="94" font-size="10" fill="#1E1B4B" font-weight="700">尺寸線（細）0.18mm　含箭頭</text>
    </svg>`
  },
  {
    name: '尺寸標註', icon: '📊',
    desc: '標註原則：\n• 長度：只寫數字（預設單位 mm，不寫單位）\n• 直徑：⌀\n• 半徑：R\n• 角度：°\n• 公差：±0.1\n標註位置：在視圖外、不重疊、好找。',
    detail: '同尺寸只標註一次。標到方便製造為原則——孔徑標在「該孔最明顯的視圖」上。',
    visual: `<svg viewBox="0 0 240 110" width="100%" style="background:#F1F5F9;border-radius:6px;display:block">
      <!-- 主物體：方塊含圓孔 -->
      <rect x="50" y="30" width="120" height="50" fill="#E0E7FF" stroke="#1E1B4B" stroke-width="1.6"/>
      <circle cx="110" cy="55" r="14" fill="#fff" stroke="#1E1B4B" stroke-width="1.2"/>
      <line x1="92" y1="55" x2="128" y2="55" stroke="#1E1B4B" stroke-width="0.5" stroke-dasharray="3 1 1 1"/>
      <line x1="110" y1="37" x2="110" y2="73" stroke="#1E1B4B" stroke-width="0.5" stroke-dasharray="3 1 1 1"/>
      <!-- 長度標 -->
      <line x1="50" y1="20" x2="170" y2="20" stroke="#1E1B4B" stroke-width="0.6"/>
      <line x1="50" y1="14" x2="50" y2="26" stroke="#1E1B4B" stroke-width="0.6"/>
      <line x1="170" y1="14" x2="170" y2="26" stroke="#1E1B4B" stroke-width="0.6"/>
      <polygon points="50,20 56,18 56,22" fill="#1E1B4B"/>
      <polygon points="170,20 164,18 164,22" fill="#1E1B4B"/>
      <text x="110" y="14" text-anchor="middle" font-size="9" fill="#1E1B4B" font-weight="700">120</text>
      <!-- 高度標 -->
      <line x1="40" y1="30" x2="40" y2="80" stroke="#1E1B4B" stroke-width="0.6"/>
      <line x1="34" y1="30" x2="46" y2="30" stroke="#1E1B4B" stroke-width="0.6"/>
      <line x1="34" y1="80" x2="46" y2="80" stroke="#1E1B4B" stroke-width="0.6"/>
      <polygon points="40,30 38,36 42,36" fill="#1E1B4B"/>
      <polygon points="40,80 38,74 42,74" fill="#1E1B4B"/>
      <text x="32" y="58" text-anchor="middle" font-size="9" fill="#1E1B4B" font-weight="700" transform="rotate(-90 32 58)">50</text>
      <!-- 直徑標 -->
      <line x1="123.2" y1="50.4" x2="210" y2="20" stroke="#1E1B4B" stroke-width="0.6"/>
      <polygon points="123.2,50.4 129.5,50.3 128.2,46.5" fill="#1E1B4B"/>
      <text x="212" y="22" font-size="10" fill="#dc2626" font-weight="700">⌀28</text>
      <!-- 公差標 -->
      <text x="180" y="100" font-size="9" fill="#1E1B4B" font-weight="700">公差：±0.1</text>
    </svg>`
  },
  {
    name: '剖視圖（補充）', icon: '🔪',
    desc: '物體內部複雜時，「假想切開」展示內部結構。\n在相鄰視圖用割面線（細鏈線，兩端與轉角處加粗）標出剖切位置（如 A-A，箭頭指觀看方向），切到的材料用 45° 剖面線表示。',
    detail: '常見剖視圖：全剖、半剖、局部剖。塑膠模具、引擎內部都用剖視。',
    visual: `<svg viewBox="0 0 240 168" width="100%" style="background:#F1F5F9;border-radius:6px;display:block" role="img" aria-label="剖視圖示意：俯視圖上的 A-A 剖切線，外觀正視圖用虛線，A-A 剖視圖把切到的材料畫上 45 度剖面線">
      <defs>
        <pattern id="hatch45" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="#1E1B4B" stroke-width="0.5"/>
        </pattern>
        <marker id="cutArrow" viewBox="0 0 6 6" refX="6" refY="3" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#DC2626"/>
        </marker>
      </defs>
      <!-- 左上：俯視圖。方塊中央有一個上下貫穿的圓孔（Ø36）。割面線 A-A＝剖切平面（細鏈線、兩端加粗，CNS 3），箭頭指向觀看方向（往後看）-->
      <g transform="translate(20,8)">
        <rect x="0" y="0" width="80" height="44" fill="#E0E7FF" stroke="#1E1B4B" stroke-width="1.4"/>
        <circle cx="40" cy="22" r="18" fill="#F1F5F9" stroke="#1E1B4B" stroke-width="1.4"/>
        <line x1="-10" y1="22" x2="90" y2="22" stroke="#DC2626" stroke-width="0.5" stroke-dasharray="8 2 2 2"/>
        <line x1="-10" y1="22" x2="-2" y2="22" stroke="#DC2626" stroke-width="1.4"/>
        <line x1="82" y1="22" x2="90" y2="22" stroke="#DC2626" stroke-width="1.4"/>
        <line x1="-6" y1="22" x2="-6" y2="12" stroke="#DC2626" stroke-width="1.2" marker-end="url(#cutArrow)"/>
        <line x1="86" y1="22" x2="86" y2="12" stroke="#DC2626" stroke-width="1.2" marker-end="url(#cutArrow)"/>
        <text x="-17" y="10" font-size="9" fill="#DC2626" font-weight="700">A</text>
        <text x="89" y="12" font-size="9" fill="#DC2626" font-weight="700">A</text>
        <text x="104" y="25" font-size="8.5" fill="#1E1B4B">俯視（A-A＝剖切位置）</text>
      </g>
      <!-- 左下：外觀正視圖（看不到的孔壁用虛線）-->
      <g transform="translate(20,72)">
        <rect x="0" y="0" width="80" height="60" fill="#E0E7FF" stroke="#1E1B4B" stroke-width="1.4"/>
        <line x1="22" y1="0" x2="22" y2="60" stroke="#1E1B4B" stroke-width="1" stroke-dasharray="4 2"/>
        <line x1="58" y1="0" x2="58" y2="60" stroke="#1E1B4B" stroke-width="1" stroke-dasharray="4 2"/>
        <line x1="40" y1="-4" x2="40" y2="64" stroke="#1E1B4B" stroke-width="0.5" stroke-dasharray="6 2 2 2"/>
        <text x="40" y="76" text-anchor="middle" font-size="9" fill="#1E1B4B" font-weight="700">外觀正視（虛線難判讀）</text>
      </g>
      <polygon points="108,99 120,99 120,94 130,102 120,110 120,105 108,105" fill="#4F46E5"/>
      <!-- 右下：A-A 剖視圖。切到的材料畫 45° 剖面線；孔的範圍內看到的是孔後方的孔壁，後半塊頂面、底面的邊線仍看得到，要用粗實線畫出來 -->
      <g transform="translate(140,72)">
        <rect x="0" y="0" width="22" height="60" fill="url(#hatch45)" stroke="#1E1B4B" stroke-width="1.4"/>
        <rect x="58" y="0" width="22" height="60" fill="url(#hatch45)" stroke="#1E1B4B" stroke-width="1.4"/>
        <line x1="22" y1="0" x2="58" y2="0" stroke="#1E1B4B" stroke-width="1.4"/>
        <line x1="22" y1="60" x2="58" y2="60" stroke="#1E1B4B" stroke-width="1.4"/>
        <line x1="40" y1="-4" x2="40" y2="64" stroke="#1E1B4B" stroke-width="0.5" stroke-dasharray="6 2 2 2"/>
        <text x="40" y="76" text-anchor="middle" font-size="9" fill="#1E1B4B" font-weight="700">剖視 A-A</text>
        <text x="40" y="88" text-anchor="middle" font-size="8" fill="#1E1B4B">（斜線＝切到的材料）</text>
      </g>
    </svg>`
  },
];

// 2026-10-27：「第三角投影法」「6 個基本視圖」「投影對齊」三張圖改用物件庫（OpenSCAD 實體正投影算出的線條），
// 取代原本手繪、不完整的示意圖。物件＝L 形孔塊（models/orthographic/library/lhole）。
(function useLibrary() {
  const OV = window.OrthoViews, L = window.ORTHO_LIB;
  if (!OV || !L || !L.objects.lhole) return;
  const o = L.objects.lhole, v = o.views;
  const iso = OV.svgSingle(v.iso, { pxPerMm: 1.0, pad: 3, title: '物體（等角圖）' });
  const front = OV.svgSingle(v.front, { pxPerMm: 0.85, pad: 4, title: '描在投影面上的正視圖' });
  CONCEPTS[0].visual = `<div class="proj-fig" role="img" aria-label="第三角法：視線先穿過投影面才到物體">
      <div class="pf-col"><div style="font-size:26px;line-height:1">👁️</div>觀察者</div><div class="pf-arrow">→</div>
      <div class="pf-col"><div class="pf-plane">${front}</div>投影面</div><div class="pf-arrow">→</div>
      <div class="pf-col">${iso}<div>物體</div></div></div>`;
  CONCEPTS[1].visual = `<div class="ov-fig">${OV.svgLayout(v, 'six', { maxWidth: 330, gapMm: 12, title: o.name + '的六個基本視圖（第三角法）' })}</div>`;
  CONCEPTS[2].visual = `<div class="ov-fig">${OV.svgLayout({ front: v.front, top: v.top, right: v.right }, 'three', { maxWidth: 300, projLines: true, title: '第三角法三視圖與投影對齊線' })}</div>`;
})();

const PK = 'ort_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const seen = new Set((loadP().module1_seen) || []);
const grid = document.getElementById('grid');
const progEl = document.getElementById('prog');
const nextBtn = document.getElementById('next-btn');

CONCEPTS.forEach(c => {
  const card = document.createElement('div');
  card.style.cssText = `background:#fff;border:1px solid var(--border);border-radius:14px;padding:18px;cursor:pointer;border-left:5px solid #4F46E5;${seen.has(c.name) ? 'background:#E0E7FF' : ''}`;
  card.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><span style="font-size:30px">${c.icon}</span><h4 style="margin:0;color:#3730A3">${c.name}</h4></div>
    ${c.visual ? `<div style="margin:8px 0 12px">${c.visual}</div>` : ''}
    <p style="font-size:13px;color:#444;margin:6px 0">${c.desc.replace(/\n/g, '<br>')}</p>
    <p style="font-size:12.5px;color:#666;background:#E0E7FF;padding:8px;border-radius:6px"><strong>💡：</strong>${c.detail}</p>`;
  card.addEventListener('click', () => {
    if (!seen.has(c.name)) {
      seen.add(c.name); card.style.background = '#E0E7FF';
      progEl.textContent = `已認識 ${seen.size} / 6 項`;
      const p = loadP(); p.module1_seen = Array.from(seen);
      if (seen.size === 6) { p.module1 = true; nextBtn.style.opacity = 1; nextBtn.style.pointerEvents = 'auto'; if (typeof SoundFX !== 'undefined') SoundFX.unlock(); showToast('🎉 6 個概念都認識！', 'good'); } else if (typeof SoundFX !== 'undefined') SoundFX.pop();
      saveP(p);
    }
  });
  grid.appendChild(card);
});
progEl.textContent = `已認識 ${seen.size} / 6 項`;
if (seen.size === 6) { nextBtn.style.opacity = 1; nextBtn.style.pointerEvents = 'auto'; }
