// 基本手工具 模組 3：各工具握姿（實拍待補）
// 每張卡先顯示程式繪製的簡化示意（工具外形＋手的位置），標「示意，待換實拍」；
// 實拍照片放到 hand-tools/assets/grip/ 對應檔名後，頁面自動改顯示照片（<img> 載入失敗才退回示意圖）。
// 握姿重點取自本平台模組 1 各工具「訣竅／風險」與模組 3 步驟 4、5（出處編號見頁尾資料來源），不另加未查證的說法。
// 待補素材清單：docs/待補素材清單.md（由 tools/ 產生，與本檔資料同源）
(function (root) {
  const GRIPS = [
    { no: 'H-01', id: 'hammer', tool: '羊角鎚', img: 'hammer-grip-side.jpg', video: 'hammer-swing-side.mp4', sec: 6, angle: '側面（與鎚子揮動的平面垂直），鏡頭與工作台同高',
      grip: '握握把末端；輕敲小釘以手腕為主，一般釘釘子由手肘帶動前臂揮動，手腕保持穩定、對準釘頭', other: '扶釘的手遠離釘點，或用尖嘴鉗夾住釘子定位',
      safety: '戴護目鏡（釘子可能彈飛）', cite: '[1][4]' },
    { no: 'H-02', id: 'driver', tool: '螺絲起子', img: 'driver-grip-side.jpg', angle: '側面斜上方 45°，看得到刀頭卡進螺絲頭',
      grip: '握握把中段（控制好），刀頭要穩穩卡進螺絲頭再轉動', other: '扶穩工件，手指不要在刀頭前方',
      safety: '選對刀頭種類與尺寸（PH0–PH3），避免崩牙打滑', cite: '[4]' },
    { no: 'H-03', id: 'backsaw', tool: '夾背鋸（日式拉切／西式推切）', img: 'backsaw-grip-side.jpg', video: 'backsaw-stroke-side.mp4', sec: 8, angle: '側面，鏡頭對準鋸條平面；另拍一張俯視看起鋸拇指位置',
      grip: '握把手；長鋸用全臂、短鋸用前臂帶動', other: '起鋸時用拇指側面扶住鋸條，離鋸齒一段距離',
      safety: '工件先用夾具夾緊；依鋸子種類在推或拉時施力', cite: '[4]' },
    { no: 'H-04', id: 'hacksaw', tool: '鋼鋸', img: 'hacksaw-grip-side.jpg', video: 'hacksaw-stroke-side.mp4', sec: 8, angle: '側面，工件夾在桌虎鉗上，鏡頭與鋸弓同平面',
      grip: '一手握把手、另一手扶鋸弓前端；推時施力、拉回放鬆', other: '扶鋸弓前端的手在鋸弓上，不碰鋸條',
      safety: '工件夾緊在桌虎鉗；鋸條鋸齒朝前（推切）', cite: '[4]' },
    { no: 'H-05', id: 'coping', tool: '線鋸（弓形）', img: 'coping-saw-grip-front.jpg', angle: '正面稍高，看得到鋸條與工件上的線',
      grip: '握把手，鋸條垂直工件上下運動', other: '工件先夾緊（見步驟 3），扶工件的手遠離鋸條',
      safety: '看鋸條齒向判斷推切或拉切（鋸齒朝把手就是拉切）', cite: '[4]' },
    { no: 'H-06', id: 'file', tool: '銼刀', img: 'file-grip-side.jpg', video: 'file-stroke-side.mp4', sec: 6, angle: '側面，工件夾在桌虎鉗上',
      grip: '一手握柄、另一手扶壓銼刀前端', other: '工件夾在桌虎鉗上，不用手拿工件',
      safety: '只推著銼（單向），回拉時抬起；銼刀一定要裝柄', cite: '' },
    { no: 'H-07', id: 'pliers', tool: '鉗子（尖嘴鉗、斜口鉗）', img: 'pliers-grip-top.jpg', angle: '俯視，手與鉗子都入鏡',
      grip: '握把手中段（控制好）', other: '剪線時側著剪（碎片不朝人）',
      safety: '剪線時側著剪、戴護目鏡；斜口鉗不剪硬鋼絲', cite: '[1][4]' },
    { no: 'H-08', id: 'knife', tool: '美工刀＋鋼尺', img: 'knife-ruler-grip-top.jpg', angle: '俯視，鋼尺、兩隻手、切割墊都入鏡',
      grip: '握刀的手靠近刀刃處（精細），刀子貼著鋼尺、往遠離身體的方向切', other: '壓緊鋼尺，手指不要伸到刀子要走的那一側',
      safety: '刀刃方向遠離扶工件的手；下面墊切割墊', cite: '' },
    { no: 'H-09', id: 'wrench', tool: '扳手', img: 'wrench-grip-side.jpg', angle: '側面，看得到施力方向',
      grip: '握扳手柄，朝自己「拉」而不是推', other: '不要放在扳手可能滑脫的路徑上',
      safety: '活動扳手先把調整輪轉到夾緊；梅花扳手比開口扳手不易打滑', cite: '[4][5]' },
    { no: 'H-10', id: 'punch', tool: '中心衝＋鎚子', img: 'punch-grip-side.jpg', angle: '側面，鏡頭與工件同高',
      grip: '一手握衝具、衝尖對準記號；另一手握鎚子（握法同 H-01），用圓頭鎚等金屬鎚敲擊', other: '工件用虎鉗或夾具固定，不用手拿工件；持衝具的手握穩衝具中段',
      safety: '不要用橡膠槌敲衝具；用完衝尖要保護收納', cite: '[4]' },
  ];

  // ── 簡化示意：工具外形（灰）＋手（米色連指手套輪廓）＋箭頭。viewBox 0 0 240 120 ──
  const F = 'font-family="Noto Sans TC,sans-serif"';
  const mitt = (x, y, rot, label) => `<g transform="translate(${x},${y}) rotate(${rot})">
      <path d="M-14,-18 Q-16,-30 -4,-30 L14,-30 Q22,-30 22,-20 L22,14 Q22,24 12,24 L-6,24 Q-16,24 -16,14 Z" fill="#fde2c4" stroke="#b07a4f" stroke-width="1.6"/>
      <path d="M-16,-6 Q-30,-8 -28,6 Q-26,14 -16,10" fill="#fde2c4" stroke="#b07a4f" stroke-width="1.6"/>
      ${label ? `<text x="0" y="40" font-size="10" text-anchor="middle" fill="#7c4a22" ${F} transform="rotate(${-rot})">${label}</text>` : ''}</g>`;
  const arrow = (x1, y1, x2, y2, c = '#dc2626') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2.5" marker-end="url(#gArr)"/>`;
  const DEFS = `<defs><marker id="gArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#dc2626"/></marker><marker id="gArrS" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="#dc2626"/></marker></defs>`;   // gArrS：起點用、尖端朝線段反方向（雙向箭頭的左端，2026-11-15；不用 auto-start-reverse 以相容舊版 WebKit）
  const T = '#64748b', W = '#a16207';
  const SKETCH = {
    hammer: `<rect x="20" y="61" width="152" height="12" rx="5" fill="${W}"/>
      <path d="M188,52 Q190,24 160,12 L146,8 Q150,14 156,18 Q172,28 168,52 Z" fill="${T}"/>
      <line x1="158" y1="17" x2="175" y2="46" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="166" y="50" width="24" height="34" rx="3" fill="${T}"/><path d="M169,84 L187,84 L189,100 L167,100 Z" fill="${T}"/><rect x="164" y="100" width="28" height="5" rx="1" fill="#475569"/>
      <rect x="174" y="108" width="8" height="3" fill="#475569"/><line x1="178" y1="111" x2="178" y2="117" stroke="#475569" stroke-width="2"/><rect x="120" y="116" width="110" height="4" fill="#d6b88c"/>
      <text x="124" y="34" font-size="9" fill="#334155" text-anchor="end" ${F}>羊角（起釘）</text><text x="160" y="96" font-size="9" fill="#334155" text-anchor="end" ${F}>鎚面</text>
      ${mitt(46, 67, 0, '握末端')}<path d="M202,26 Q232,58 204,100" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#gArr)"/><text x="236" y="20" font-size="9" fill="#dc2626" text-anchor="end" ${F}>往下揮擊釘頭</text>`,
    driver: `<rect x="20" y="52" width="70" height="30" rx="12" fill="#dc2626"/><rect x="90" y="63" width="100" height="8" fill="#94a3b8"/><rect x="190" y="61" width="12" height="12" fill="${T}"/>
      ${mitt(56, 66, 0, '握握把')}<path d="M40 30 a14 6 0 1 0 28 0" fill="none" stroke="#dc2626" stroke-width="2" marker-end="url(#gArr)"/>`,
    backsaw: `<polygon points="20,50 170,50 170,92 20,92" fill="#cbd5e1"/><rect x="20" y="44" width="150" height="8" fill="${T}"/>
      <path d="M20,92 ${Array.from({ length: 25 }, (_, i) => `L${26 + i * 6},${i % 2 ? 92 : 97}`).join(' ')} L170,92" fill="#94a3b8"/>
      <path d="M170 42 L212 42 L218 96 L170 96 Z" fill="${W}"/>${mitt(196, 70, 0, '握把手')}<circle cx="34" cy="62" r="7" fill="#fde2c4" stroke="#b07a4f"/><text x="8" y="36" font-size="10" fill="#7c4a22" ${F}>起鋸：拇指扶鋸條（離齒）</text>
      <line x1="22" y1="106" x2="112" y2="106" stroke="#dc2626" stroke-width="2.5" marker-end="url(#gArr)" marker-start="url(#gArrS)"/><text x="8" y="119" font-size="10" fill="#dc2626" ${F}>推或拉時施力（依鋸種）</text>`,
    hacksaw: `<path d="M30 40 L190 40 L190 86 M30 40 L30 86" fill="none" stroke="${T}" stroke-width="6"/><line x1="30" y1="80" x2="190" y2="80" stroke="#94a3b8" stroke-width="4"/>
      <path d="M190 40 L222 48 L222 92 L196 92 Z" fill="#1e3a8a"/>${mitt(210, 72, 0, '握把手')}${mitt(36, 30, 0, '')}<text x="64" y="26" font-size="10" fill="#7c4a22" ${F}>扶前端</text>${arrow(150, 106, 90, 106)}<text x="120" y="102" font-size="10" text-anchor="middle" fill="#dc2626" ${F}>推時施力</text>`,
    coping: `<path d="M40 30 L40 92 M40 30 L170 30 L170 92" fill="none" stroke="${T}" stroke-width="6"/><line x1="40" y1="92" x2="170" y2="92" stroke="#94a3b8" stroke-width="2"/>
      <rect x="170" y="86" width="52" height="13" rx="5" fill="${W}"/>${mitt(198, 92, 0, '')}<text x="236" y="56" font-size="10" text-anchor="end" fill="#7c4a22" ${F}>握把手</text>
      <line x1="60" y1="108" x2="150" y2="108" stroke="#dc2626" stroke-width="2.5" marker-end="url(#gArr)" marker-start="url(#gArrS)"/><text x="40" y="20" font-size="10" fill="#dc2626" ${F}>沿鋸條方向來回運動</text>`,
    file: `<rect x="20" y="56" width="56" height="22" rx="9" fill="${W}"/><polygon points="76,58 210,62 210,72 76,76" fill="#94a3b8"/>
      ${Array.from({ length: 18 }, (_, i) => `<line x1="${82 + i * 7}" y1="59" x2="${78 + i * 7}" y2="75" stroke="#64748b"/>`).join('')}
      ${mitt(46, 66, 0, '握柄')}${mitt(188, 46, 0, '扶壓前端')}${arrow(90, 104, 170, 104)}<text x="130" y="100" font-size="10" text-anchor="middle" fill="#dc2626" ${F}>只推不拉</text>`,
    pliers: `<path d="M210 56 L130 62 L120 70 L130 74 L210 64 Z" fill="${T}"/><path d="M210 82 L130 78 L120 70 L130 66 L210 74 Z" fill="${T}" opacity=".85"/>
      <path d="M118 66 L24 40 L20 48 L116 72 Z" fill="#dc2626"/><path d="M118 74 L24 100 L20 92 L116 68 Z" fill="#dc2626"/><circle cx="120" cy="70" r="6" fill="#334155"/>
      ${mitt(62, 70, 0, '握把手中段')}<line x1="30" y1="22" x2="30" y2="38" stroke="#dc2626" stroke-width="2.5" marker-end="url(#gArr)"/><line x1="30" y1="118" x2="30" y2="102" stroke="#dc2626" stroke-width="2.5" marker-end="url(#gArr)"/>
      <text x="40" y="20" font-size="10" fill="#dc2626" ${F}>握緊＝鉗口閉合</text>`,
    knife: `<rect x="10" y="30" width="220" height="28" fill="#e2e8f0" stroke="#94a3b8"/>${Array.from({ length: 21 }, (_, i) => `<line x1="${14 + i * 10}" y1="30" x2="${14 + i * 10}" y2="${i % 5 ? 36 : 40}" stroke="#64748b"/>`).join('')}
      <rect x="10" y="58" width="220" height="56" fill="#bbf7d0" opacity=".6"/><line x1="10" y1="58" x2="230" y2="58" stroke="#dc2626" stroke-width="1" stroke-dasharray="4 3"/>
      <g transform="translate(200,30) scale(.8)">${mitt(0, 0, 0, '')}</g><text x="12" y="20" font-size="10" fill="#7c4a22" ${F}>壓尺的手在刀後方、不越過切割線</text>
      <polygon points="120,59 132,62 132,70" fill="#cbd5e1" stroke="#64748b"/><rect x="132" y="61" width="56" height="13" rx="3" fill="#facc15"/>
      <g transform="translate(166,90) scale(.75)">${mitt(0, 0, 0, '')}</g>
      ${arrow(112, 66, 30, 66)}<text x="70" y="84" font-size="10" text-anchor="middle" fill="#dc2626" ${F}>刀貼尺邊往前切</text>`,
    wrench: `<rect x="40" y="60" width="150" height="14" rx="6" fill="${T}"/><circle cx="40" cy="67" r="20" fill="${T}"/><circle cx="40" cy="67" r="9" fill="#f8fafc"/>
      ${mitt(172, 66, 0, '握柄端')}${arrow(196, 30, 196, 104)}<text x="210" y="70" font-size="10" fill="#dc2626" ${F}>拉</text>`,
    punch: `<rect x="96" y="46" width="18" height="50" rx="3" fill="#94a3b8"/><polygon points="96,96 114,96 105,106" fill="${T}"/><rect x="20" y="106" width="200" height="12" fill="#cbd5e1"/>
      ${mitt(78, 74, 0, '')}<text x="8" y="100" font-size="10" fill="#7c4a22" ${F}>握衝具</text>
      <rect x="86" y="22" width="38" height="16" rx="3" fill="${T}"/><rect x="124" y="26" width="96" height="8" rx="3" fill="${W}"/>
      <line x1="105" y1="2" x2="105" y2="19" stroke="#dc2626" stroke-width="2.5" marker-end="url(#gArr)"/><text x="114" y="14" font-size="10" fill="#dc2626" ${F}>對準頂端垂直往下敲</text>`,
  };
  function sketch(id) {
    return `<svg viewBox="0 0 240 120" role="img" aria-label="握姿簡化示意">${DEFS}<rect width="240" height="120" fill="#f8fafc"/>${SKETCH[id] || ''}</svg>`;
  }
  const BASE = '../assets/grip/';
  // 已放進 hand-tools/assets/grip/ 的實拍檔名（照片或影片）。補上檔案後把檔名加進來，頁面才會去載入；
  // 不在清單裡的一律只顯示示意圖，不送出會 404 的請求。
  const AVAILABLE = new Set([]);
  function card(g) {
    const ph = `<div class="grip-ph" data-for="${g.no}">${sketch(g.id)}<p><strong>握姿照片待補（清單編號 ${g.no}）</strong><br>示意，待換實拍｜檔名 <code>hand-tools/assets/grip/${g.img}</code></p></div>`;
    const vid = g.video && AVAILABLE.has(g.video) ? `<video class="grip-video" controls muted playsinline preload="metadata" hidden><source src="${BASE + g.video}" type="video/mp4"></video>` : '';
    return `<div class="grip-card" id="grip-${g.id}">
      <h4>${g.no}　${g.tool}</h4>
      <div class="grip-fig">${AVAILABLE.has(g.img) ? `<img src="${BASE + g.img}" alt="${g.tool}握姿實拍" loading="lazy" hidden>` : ''}${ph}</div>${vid}
      <ul><li><strong>握：</strong>${g.grip}</li><li><strong>另一手：</strong>${g.other}</li><li><strong>安全：</strong>${g.safety}</li></ul>
      ${g.cite ? `<p class="grip-cite">📚 參考：${g.cite}（見頁尾資料來源）</p>` : ''}</div>`;
  }
  // 照片存在就顯示照片、隱藏示意；影片存在才顯示播放器
  function wire(scope) {
    scope.querySelectorAll('.grip-fig img').forEach(img => {
      const ph = img.nextElementSibling;
      const ok = () => { if (img.naturalWidth > 0) { img.hidden = false; ph.hidden = true; } };
      img.addEventListener('load', ok); img.addEventListener('error', () => { img.hidden = true; ph.hidden = false; });
      if (img.complete) ok();
    });
    scope.querySelectorAll('video.grip-video').forEach(v => {
      v.addEventListener('loadedmetadata', () => { v.hidden = false; });
      const s = v.querySelector('source'); if (s) s.addEventListener('error', () => { v.hidden = true; });
    });
  }
  function mount(container) {
    container.innerHTML = GRIPS.map(card).join('');
    wire(container);
  }
  const api = { GRIPS, sketch, card, mount };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HTGrip = api;
})(typeof window !== 'undefined' ? window : this);
