// 橋梁工程師實驗室 模組 1：認識橋梁結構
const PK = 'structure_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }

// 年級自適應
function getGrade() { return loadP().grade || '7'; }
function gradeText(map) { const g = getGrade(); return map[g] || map['7']; }

/* ── 熱點資料（8 個） ──────────────────────────────────── */
const HOTSPOTS = {
  'top-chord': {
    name: '上弦桿（Top Chord）',
    role: 'COMPRESSION MEMBER',
    desc: '桁架橋最上方的水平桿件，承受垂直荷重後<strong>受壓</strong>——就像拱的「壓力線」在這裡。上弦桿必須夠粗壯才不會「挫曲」（橫向彎折）。',
    formula: gradeText({ '7': '', '8': 'F < 0 代表壓力（負號表示受壓；實際大小要看荷重、跨度與桁高）', '9': 'σ = F/A，臨界挫曲力 Pcr = π²EI/L²' }),
    color: '#2563eb', tag: '受壓',
    fact: '上弦桿太細或太長時，會突然側向彎折——這就是「挫曲」（Buckling），是壓桿最怕的失效模式。'
  },
  'bot-chord': {
    name: '下弦桿（Bottom Chord）',
    role: 'TENSION MEMBER',
    desc: '桁架橋最下方的水平桿件，垂直荷重讓它<strong>受拉</strong>伸長。鋼和繩索最擅長受拉；混凝土、磚石則不擅長承受張力（木材順著纖維方向其實能受拉，木桁架的下弦就是受拉桿）。',
    formula: gradeText({ '7': '', '8': 'F > 0 代表張力（正號表示受拉；實際大小要看荷重、跨度與桁高）', '9': 'σ = F/A ≤ σ_allow' }),
    color: '#dc2626', tag: '受拉',
    fact: '下弦桿受張力，不會挫曲。但受拉桿件也要注意銷孔、螺栓孔的應力集中——銀橋（Silver Bridge）就是懸吊鏈眼桿的銷孔處裂開而倒塌。'
  },
  'diagonal': {
    name: '斜桿（Diagonal）',
    role: 'DIAGONAL MEMBER',
    desc: '連接上下弦桿的傾斜桿件。受張力還是壓力，取決於桁架型態：Pratt 桁架的斜桿<strong>受拉</strong>（更輕量），Howe 桁架的斜桿<strong>受壓</strong>。',
    formula: gradeText({ '7': '', '8': '力向量分解：Fdiag = V / sin(θ)，V＝這支斜桿要傳的垂直力（本圖熱點 3 這支 V＝0.5P、最外側斜桿 V＝1.5P）', '9': '節點法：ΣFx=0，ΣFy=0' }),
    color: '#7c3aed', tag: '張或壓',
    fact: 'Pratt 桁架讓斜桿受張力（可以用更細的桿）、豎桿受壓，1844 年取得專利後，成為鐵路橋的標準設計。'
  },
  'vertical': {
    name: '豎桿（Vertical Post）',
    role: 'VERTICAL MEMBER',
    desc: '連接上下弦桿的垂直桿件。在 Pratt 桁架中<strong>受壓</strong>，負責把上弦荷重傳遞到下弦。豎桿也是「梁」與「桁架」外形上的主要差異。',
    formula: gradeText({ '7': '', '8': '中央豎桿 Fvert = P；其他豎桿要用節點法求（本圖熱點 4 這支是 1.5P 受壓）', '9': '以節點法逐段求解' }),
    color: '#2563eb', tag: '受壓',
    fact: '桁架橋的豎桿讓橋看起來有「格柵」感。Warren 桁架沒有豎桿，只靠斜桿傳遞力，重量更輕。'
  },
  'pin-support': {
    name: '鉸支承（Pin Support）',
    role: 'PINNED BOUNDARY',
    desc: '可以旋轉但不能移動的支承，同時提供<strong>水平</strong>與<strong>垂直</strong>反力。橋的一端通常設鉸支承，固定住橋的位置。',
    formula: gradeText({ '7': '', '8': '可提供水平與垂直反力（只有垂直荷重時 Rx=0）', '9': 'ΣFx：Rx=0；ΣFy：Ry鉸 + Ry滾 = P' }),
    color: '#0f766e', tag: '鉸接端',
    fact: '橋用鉸支承的原因：讓梁端在載重下彎曲時能自由轉一點角度，不把彎矩硬傳到墩台；溫度造成的水平伸縮則交給另一端的滾支承吸收。'
  },
  'roller-support': {
    name: '滾支承（Roller Support）',
    role: 'ROLLER BOUNDARY',
    desc: '只提供<strong>垂直</strong>反力，水平方向自由滑動。橋的另一端通常設滾支承，允許橋在溫度變化時自由伸縮。',
    formula: gradeText({ '7': '', '8': 'Rx=0，Ry = P·a/L（a＝荷重到鉸支承的距離）', '9': 'ΣM_pin = 0 → Ry = P·a/L' }),
    color: '#0d9488', tag: '滑動端',
    fact: '如果兩端都用鉸支承，橋面熱脹冷縮時沒有地方伸縮，會對橋墩產生很大的水平推力。所以常見做法是一端鉸、一端滾。'
  },
  'joint': {
    name: '節點（Joint / Node）',
    role: 'CONNECTION POINT',
    desc: '多根桿件的交會點。桁架理論中，假設節點為<strong>鉸接</strong>（可旋轉），因此桿件只承受軸力（張力或壓力），不承受彎矩——這大大簡化計算。',
    formula: gradeText({ '7': '', '8': '節點法：ΣFx=0，ΣFy=0', '9': '求出各桿件軸力，再代入截面法驗算' }),
    color: '#1e293b', tag: '鉸接假設',
    fact: '節點是結構的弱點：大部分橋梁失效都從節點開始（焊縫裂、螺栓鬆、銷孔磨損）。I-35W 橋就是節點鋼板太薄。'
  },
  'load': {
    name: '集中載重（Concentrated Load）',
    role: 'APPLIED FORCE',
    desc: '在特定節點向下施加的外力，代表橋上的車輛、行人重量。集中力的位置影響各桿件的受力大小——越靠近橋中央，下弦桿拉力越大。',
    formula: gradeText({ '7': '', '8': 'P 在距左支承 a 處 → 反力 RL = P(L-a)/L', '9': '移動荷重求最不利位置：RL·x = max 時 x = L/2' }),
    color: '#334155', tag: '向下外力',
    fact: '超重車輛會加速橋梁疲勞與損傷：設計承重 20t 的橋若常有 60t 砂石車通過，安全餘裕會被吃掉。台灣也發生過颱風洪水沖刷橋基造成的落橋，例如 2008 年辛樂克颱風時的后豐大橋，交通部運輸研究所的報告指出主因是暴漲溪水沖刷早已裸露的橋墩基礎。'
  },
};

/* ── 4 種橋型圖鑑 ────────────────────────────────────── */
const BRIDGE_TYPES = [
  {
    id: 'beam', name: '梁橋', eng: 'Beam / Girder Bridge',
    desc: '最簡單的橋：把一根梁架在兩個支墩之間。受力後梁的上側受壓、下側受拉，中性軸零應力。跨度越長，需要越高的梁才能抗彎。',
    color: '#64748b',
    svgPath: `<line x1="10" y1="40" x2="190" y2="40" stroke="#64748b" stroke-width="8" stroke-linecap="round"/>
              <rect x="5" y="44" width="18" height="20" fill="#94a3b8"/>
              <rect x="177" y="44" width="18" height="20" fill="#94a3b8"/>
              <text x="100" y="78" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="Inter">上壓下拉</text>`,
    example: '國道高架橋（如國道 1 號五股－楊梅高架段）',
    range: '跨度 5–100 m',
  },
  {
    id: 'arch', name: '拱橋', eng: 'Arch Bridge',
    desc: '以「壓力拱」傳力——荷重沿拱形轉化為壓力，傳到橋台（abutment）。拱橋不需要大量鋼材，但橋台要承受巨大水平推力。',
    color: '#0284c7',
    svgPath: `<path d="M10 70 Q100 10 190 70" stroke="#0284c7" stroke-width="6" fill="none" stroke-linecap="round"/>
              <line x1="10" y1="70" x2="190" y2="70" stroke="#0284c7" stroke-width="2" stroke-dasharray="5 4" opacity=".5"/>
              <rect x="2" y="70" width="16" height="14" fill="#7dd3fc"/>
              <rect x="182" y="70" width="16" height="14" fill="#7dd3fc"/>
              <text x="100" y="82" text-anchor="middle" font-size="9" fill="#0284c7" font-family="Inter" font-weight="700">拱圈受壓</text>`,
    example: '關渡大橋（鋼拱橋，跨淡水河）・國姓糯米橋（日治時期石拱橋，南投縣定古蹟）',
    range: '跨度 20–500 m',
  },
  {
    id: 'cable-stayed', name: '斜張橋', eng: 'Cable-Stayed Bridge',
    desc: '從塔頂拉斜索（cable），把橋面的重量直接傳到主塔。斜索<strong>受拉</strong>，主塔<strong>受壓</strong>。現代長跨度的首選，外型壯觀。',
    color: '#f59e0b',
    svgPath: `<line x1="100" y1="8" x2="100" y2="72" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
              <line x1="100" y1="20" x2="30" y2="65" stroke="#f59e0b" stroke-width="2"/>
              <line x1="100" y1="20" x2="60" y2="65" stroke="#f59e0b" stroke-width="2"/>
              <line x1="100" y1="20" x2="140" y2="65" stroke="#f59e0b" stroke-width="2"/>
              <line x1="100" y1="20" x2="170" y2="65" stroke="#f59e0b" stroke-width="2"/>
              <line x1="10" y1="65" x2="190" y2="65" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
              <text x="100" y="82" text-anchor="middle" font-size="9" fill="#f59e0b" font-family="Inter" font-weight="700">索拉・塔壓</text>`,
    example: '淡江大橋（2026 年通車，主跨 450 m，世界最長單塔不對稱斜張橋）・高屏溪斜張橋（國道 3 號）・高雄大港橋（斜張式旋轉橋）',
    range: '跨度 100–1000 m',
  },
  {
    id: 'truss', name: '桁架橋', eng: 'Truss Bridge',
    desc: '本實驗室的主角：用三角形分割空間，讓每根桿只承受軸力（純張或純壓），沒有彎矩。材料利用率高，適合中跨度鐵路橋和公路橋。',
    color: '#0d9488',
    svgPath: `<line x1="10" y1="60" x2="190" y2="60" stroke="#0d9488" stroke-width="4"/>
              <line x1="40" y1="25" x2="160" y2="25" stroke="#0d9488" stroke-width="4"/>
              <line x1="10" y1="60" x2="40" y2="25" stroke="#0d9488" stroke-width="2.5"/>
              <line x1="160" y1="25" x2="190" y2="60" stroke="#0d9488" stroke-width="2.5"/>
              <line x1="40" y1="25" x2="70" y2="60" stroke="#dc2626" stroke-width="2.5"/>
              <line x1="70" y1="25" x2="100" y2="60" stroke="#dc2626" stroke-width="2.5"/>
              <line x1="130" y1="25" x2="100" y2="60" stroke="#dc2626" stroke-width="2.5"/>
              <line x1="160" y1="25" x2="130" y2="60" stroke="#dc2626" stroke-width="2.5"/>
              <line x1="70" y1="25" x2="70" y2="60" stroke="#2563eb" stroke-width="2" opacity=".7"/>
              <line x1="100" y1="25" x2="100" y2="60" stroke="#2563eb" stroke-width="2" opacity=".7"/>
              <line x1="130" y1="25" x2="130" y2="60" stroke="#2563eb" stroke-width="2" opacity=".7"/>
              <text x="100" y="78" text-anchor="middle" font-size="9" fill="#0d9488" font-family="Inter" font-weight="700">桿件只承受軸力</text>`,
    example: '西螺大橋（華倫桁架）・下淡水溪舊鐵橋（高屏舊鐵橋，普拉特桁架）',
    range: '跨度 30–300 m',
  },
];

/* ── 狀態初始化 ────────────────────────────────────────── */
const p = loadP();
const seenHotspots = new Set(p.m1_hotspots || []);
const seenBridges  = new Set(p.m1_bridges  || []);
const TOTAL = 12; // 8 + 4

function calcProgress() {
  return seenHotspots.size + seenBridges.size;
}

function syncProgress() {
  const done = calcProgress();
  document.getElementById('progress-text').textContent = `${done} / ${TOTAL}`;
  document.getElementById('progress-bar').style.width = Math.min(100, done / TOTAL * 100) + '%';
  if (done >= TOTAL) {
    document.getElementById('unlock').classList.remove('hidden');
    document.getElementById('next-btn').style.opacity = 1;
    document.getElementById('next-btn').style.pointerEvents = 'auto';
    const pp = loadP(); pp.module1 = true; saveP(pp);
  }
}

/* ── 熱點互動 ──────────────────────────────────────────── */
const infoEl = document.getElementById('hotspot-info');
const checklistEl = document.getElementById('hotspot-checklist');

// 建立 checklist
Object.entries(HOTSPOTS).forEach(([id, h]) => {
  const chip = document.createElement('span');
  chip.className = 'part-chip' + (seenHotspots.has(id) ? ' seen' : '');
  chip.dataset.id = id;
  chip.textContent = h.name.split('（')[0];
  checklistEl.appendChild(chip);
});

// 更新 SVG 著色
function syncHotspotSVG() {
  document.querySelectorAll('.hotspot-group').forEach(g => {
    const seen = seenHotspots.has(g.dataset.id);
    const circle = g.querySelector('.hotspot-circle');
    if (seen) {
      circle.setAttribute('fill', '#0d9488');
    }
  });
}
syncHotspotSVG();

document.querySelectorAll('.hotspot-group').forEach(g => {
  g.addEventListener('click', () => {
    const id = g.dataset.id;
    const h = HOTSPOTS[id];
    if (!h) return;
    if (typeof SoundFX !== 'undefined') SoundFX.pop();

    // 顯示說明
    infoEl.innerHTML = `
      <h3>${h.name}</h3>
      <p class="role" style="font-size:11px;font-weight:700;letter-spacing:.1em;color:${h.color};margin-bottom:10px">${h.role}
        <span style="margin-left:8px;padding:2px 8px;background:${h.color}20;color:${h.color};border-radius:999px;font-size:10px">${h.tag}</span>
      </p>
      <p class="desc" style="font-size:14px;color:var(--text-soft);line-height:1.7">${h.desc}</p>
      ${h.formula ? `<p style="margin-top:10px;font-size:13px;font-family:Inter;color:var(--primary-dark);font-weight:600">📐 ${h.formula}</p>` : ''}
      <div class="fact-box"><strong style="color:var(--accent)">💡 重點：</strong>${h.fact}</div>
    `;

    if (!seenHotspots.has(id)) {
      seenHotspots.add(id);
      g.querySelector('.hotspot-circle').setAttribute('fill', '#0d9488');
      document.querySelector(`.part-chip[data-id="${id}"]`)?.classList.add('seen');
      if (typeof SoundFX !== 'undefined') SoundFX.success();
      const pp = loadP(); pp.m1_hotspots = Array.from(seenHotspots);
      if (seenHotspots.size === 8) { pp.m1_hotspots_done = true; showToast('✅ 8 個元件全認識！繼續看橋型圖鑑', 'good'); }
      saveP(pp);
      syncProgress();
    }
  });
});

/* ── 橋型圖鑑 ──────────────────────────────────────────── */
const bridgeGrid = document.getElementById('bridge-type-grid');
const bridgeInfo = document.getElementById('bridge-type-info');

BRIDGE_TYPES.forEach(bt => {
  const card = document.createElement('div');
  card.className = 'bridge-type-card' + (seenBridges.has(bt.id) ? ' seen' : '');
  card.innerHTML = `
    <svg class="bridge-type-svg" viewBox="0 0 200 90" xmlns="http://www.w3.org/2000/svg"
         style="background:#f8fafc;border-radius:8px;padding:4px">
      ${bt.svgPath}
    </svg>
    <h4>${bt.name} <small style="font-size:12px;font-weight:500;color:#888">${bt.eng}</small></h4>
    <p>${bt.desc.substring(0, 60)}…</p>
    <div style="margin-top:8px;font-size:12px;color:var(--text-muted)">📏 ${bt.range}　🏛 例：${bt.example}</div>
  `;
  card.addEventListener('click', () => {
    if (typeof SoundFX !== 'undefined') SoundFX.pop();
    bridgeInfo.style.display = 'block';
    bridgeInfo.innerHTML = `
      <h3 style="color:${bt.color}">${bt.name}</h3>
      <p class="role" style="font-size:11px;font-weight:700;letter-spacing:.1em;color:${bt.color};margin-bottom:10px">${bt.eng}</p>
      <p class="desc" style="font-size:14px;color:var(--text-soft);line-height:1.7">${bt.desc}</p>
      <div style="margin-top:14px;display:flex;gap:16px;flex-wrap:wrap;font-size:13px">
        <span>📏 跨度：<strong>${bt.range}</strong></span>
        <span>🏛 台灣例：<strong>${bt.example}</strong></span>
      </div>
    `;
    if (!seenBridges.has(bt.id)) {
      seenBridges.add(bt.id);
      card.classList.add('seen');
      if (typeof SoundFX !== 'undefined') SoundFX.success();
      const pp = loadP(); pp.m1_bridges = Array.from(seenBridges);
      if (seenBridges.size === 4) { pp.m1_bridges_done = true; showToast('🎉 4 種橋型全看完！', 'good'); }
      saveP(pp);
      syncProgress();
    }
  });
  bridgeGrid.appendChild(card);
});

syncProgress();

/* ── 補充：單位的量感（直覺快問） ─────────────────────── */
const UNIT_QUIZ = [
  { q: '哪個比較重？', opts: ['1 kN 的力', '一袋 50 kg 的水泥'], ans: 0,
    explain: '1 kN = 1000 N ≈ 100 kg 重（一台重機車），比 50 kg 水泥袋重了一倍。' },
  { q: '哪個比較重？', opts: ['500 N 的力', '一台 100 kg 的重型機車'], ans: 1,
    explain: '100 kg × 9.8 ≈ 980 N，重機車接近 1 kN，比 500 N（約 51 kg 重）重得多。' },
  { q: '1 MPa 的壓力作用在 1 平方公分上，大約等於在上面放了什麼？',
    opts: ['一顆蘋果（約 0.1 kg）', '一隻貓（約 4 kg）', '一袋 10 kg 的白米', '一台重機車（約 100 kg）'], ans: 2,
    explain: '1 MPa = 100 N/cm² ≈ 10.2 kgf/cm²，相當於每平方公分扛一袋 10 kg 白米。' },
];
const uQuizEl = document.getElementById('unit-quiz');
if (uQuizEl) {
  const uAnswered = new Set(); let uCorrect = 0;
  // 作答紀錄（js/sheet-log.js）：3 題答完送一筆
  const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', questions: UNIT_QUIZ.map((q, i) => ({
    key: 'unit' + i, t: 'single', stem: q.q, options: q.opts, answer: q.ans })) });
  UNIT_QUIZ.forEach((q, i) => {
    const div = document.createElement('div');
    div.style.cssText = 'background:#fff;border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:8px';
    div.innerHTML = `<p style="font-size:14px;margin-bottom:6px"><strong>題 ${i + 1}：</strong>${q.q}</p>
      <div class="choice-grid" style="grid-template-columns:repeat(${q.opts.length > 2 ? 2 : q.opts.length},1fr)">${q.opts.map((o, k) => `<button class="choice" data-q="${i}" data-k="${k}">${o}</button>`).join('')}</div>
      <div class="feedback-slot"></div>`;
    uQuizEl.appendChild(div);
  });
  uQuizEl.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
    const i = parseInt(b.dataset.q);
    if (uAnswered.has(i)) return;
    const ok = parseInt(b.dataset.k) === UNIT_QUIZ[i].ans;
    if (SLQ) SLQ.answer('unit' + i, parseInt(b.dataset.k));
    const card = b.closest('div[style*="border-radius"]');
    card.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (parseInt(x.dataset.k) === UNIT_QUIZ[i].ans) x.classList.add('correct'); if (x === b && !ok) x.classList.add('wrong'); });
    card.querySelector('.feedback-slot').innerHTML = `<div class="feedback ${ok ? 'success' : 'error'}" style="margin-top:6px">${ok ? '✓' : '✗'} ${UNIT_QUIZ[i].explain}</div>`;
    if (ok) { uCorrect++; if (typeof SoundFX !== 'undefined') SoundFX.success(); } else if (typeof SoundFX !== 'undefined') SoundFX.error();
    uAnswered.add(i);
    if (uAnswered.size === UNIT_QUIZ.length) {
      if (SLQ) SLQ.finish({ score: uCorrect, max: UNIT_QUIZ.length });
      const pp = loadP(); pp.m1_unit_sense = true; pp.m1_unit_score = uCorrect; saveP(pp);
      if (typeof SoundFX !== 'undefined') SoundFX.win();
      showToast(`⚖️ 單位量感快問 ${uCorrect}/${UNIT_QUIZ.length} 答對`, uCorrect === UNIT_QUIZ.length ? 'good' : 'info');
    }
  }));
}
