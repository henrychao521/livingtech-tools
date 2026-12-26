// 基本手工具 模組 5：保養與維護 + 工作流程模擬器
// 來源編號對應 hand-tools 頁尾「資料來源」區。
const MAINT = [
  { name: '清潔', icon: '🧹', target: '所有工具',
    method: '每次使用後用毛刷掃屑、乾布擦汗液 / 油汙。金屬工具不要用水洗（會生鏽）。鋸子的齒間要清木屑。',
    why: '汗液中的鹽分與木屑會加速金屬生鏽、卡住鋸齒。',
    cite: '' },

  { name: '上油防鏽', icon: '🛢', target: '金屬工具（鉸鏈、刀刃、螺紋等金屬接觸面）',
    method: '每月用「3 in 1 油」或「縫紉機油」塗一層薄油即可。台灣潮濕季節（4–9 月）建議每週檢查。鉸鏈位置上油可保持靈活轉動。',
    why: '形成油膜阻隔水分與氧氣接觸金屬，明顯延長工具壽命。',
    cite: '' },

  { name: '磨刃 / 換刃', icon: '⚔', target: '美工刀（換刃片）、雕刻刀（磨刀石）、鋸（送專業磨）；銼刀齒不可重磨',
    method: '美工刀：把刀片伸出 1 格，用內附折斷器或刀套底部金屬槽折斷舊刃（請勿徒手折）；嚴重缺角整片換新。雕刻刀：用磨刀石（油石）順著原刃角單向磨。鋸：齒形磨耗或變形應送專業鋸刃店重整。',
    why: '鈍刀切要施力大、易滑掉——「鈍刀比利刀危險」。銼刀齒部經熱處理硬化，磨平後無法重磨，只能更換。',
    cite: '[1][2][4]' },

  { name: '鬆緊調整', icon: '🔧', target: '鉗子鉸鏈、活動扳手調整螺桿',
    method: '鉸鏈鬆掉用六角扳手或專用螺絲微調；活動扳手的調節螺絲卡死可用 WD-40 噴一下後再轉。',
    why: '鬆動的工具會在使力時打滑——失控可能傷人或傷工件。',
    cite: '' },

  { name: '修補握把', icon: '🪵', target: '銼刀、雕刻刀等不承受敲擊的木柄',
    method: '銼刀、雕刻刀的木柄輕微裂痕，可用木膠（白膠或環氧）灌入再夾緊 24 小時。\n⚠ 鎚子例外：鎚柄承受敲擊，出現任何裂痕一律停用、更換鎚柄，不可用木膠黏合；鎚頭與柄鬆動也一樣直接換柄。',
    why: '裂柄或鬆動的鎚頭使用中可能整顆飛出——是工坊重大事故之一。',
    cite: '[1]' },

  { name: '收納分類', icon: '📦', target: '所有工具',
    method: '「影子板」（shadow board）：在工具牆上畫工具輪廓，每件有固定位置。或用工具盒分隔。',
    why: '一眼能看出「少了哪件工具」——也方便下一個使用者找工具。',
    cite: '' },

  { name: '防潮處理', icon: '🌫', target: '台灣 4–9 月梅雨季 / 夏天高濕度',
    method: '工具箱放乾燥劑（矽膠包）。長期不用的金屬工具上厚一層油用塑膠袋密封。',
    why: '台灣全年平均相對濕度約 75–80%——金屬工具放在通風差的櫃內，幾週就可能出現浮鏽。',
    cite: '' },

  { name: '報廢判斷', icon: '🚮', target: '所有工具',
    method: '出現以下情況應立即停用並送修或汰換：\n• 鎚柄出現裂痕（OSHA 指出木柄鬆動、碎裂或有裂痕時，鎚頭可能飛出）\n• 鋸齒明顯缺損（影響切割線品質）\n• 螺絲起子刀頭歪斜或圓滑（已無法咬合）\n• 鉗子鉸鏈鬆到夾不住目標物\n• 銼刀齒磨平（手摸無刺感，已無切削力）',
    why: '勉強用損壞工具是事故源——汰換成本遠低於受傷成本。',
    cite: '[1]' },
];

// 報廢情境：OSHA 3080 手工具一節（[1]）與 29 CFR 1910.242(a)（[3]）（2026-11-15 查證後改寫，查無的出處已移除）
const QUIZ = [
  { sit: '鎚子木柄出現 3 cm 細裂痕，敲擊時稍有晃動', ans: 'replace',
    explain: '應報廢/換柄。OSHA 的手工具安全手冊指出，鎚子等工具的木柄鬆動、碎裂或有裂痕時，鎚頭可能飛出打到使用者或旁人；這支鎚柄有裂痕、敲擊時又會晃動，應立即停用。木膠修補僅適用於「無敲擊負荷」的工具（如刀柄）。',
    cite: '[1]' },

  { sit: '銼刀齒嚴重磨平（手摸無刺感，光滑）', ans: 'replace',
    explain: '報廢。銼齒經熱處理硬化，磨平後無法重磨（強行重磨會破壞硬度與齒形）。繼續用只是浪費時間、磨不動。',
    cite: '' },

  { sit: '螺絲起子刀頭歪斜約 30°', ans: 'replace',
    explain: '報廢。歪斜的刀頭鎖螺絲必崩牙、拆螺絲也容易打滑，傷工件也傷人。',
    cite: '' },

  { sit: '尖嘴鉗鉸鏈卡卡轉不順，鉗口本身完好', ans: 'repair',
    explain: '可修：噴 WD-40 鬆動後上油即可。鉸鏈本身沒壞、只是缺潤滑。',
    cite: '' },

  { sit: '鋼鋸框架有 5° 輕微彎曲，鋸條尚可張緊', ans: 'replace',
    explain: '應停用、交給老師處理或汰換。鋼鋸框在裝鋸條時承受張力，變形的框架鋸條容易歪斜、斷裂彈出；所以不要自己敲回正。OSHA 的手工具安全手冊也指出，不得發放或允許使用不安全的手工具。',
    cite: '[1]' },
];

const PK = 'ht_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }
const mEl = document.getElementById('maint');
MAINT.forEach(m => {
  const c = document.createElement('div');
  c.style.cssText = 'background:#fff;border:1px solid var(--border);border-radius:12px;padding:14px;border-left:5px solid #64748B';
  c.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><span style="font-size:26px">${m.icon}</span><h4 style="margin:0;color:#334155;font-size:15px">${m.name}</h4></div>
    <p style="font-size:12px;color:#64748B;font-weight:700;background:#F1F5F9;padding:5px 10px;border-radius:5px;margin:6px 0">適用：${m.target}</p>
    <p style="font-size:12.5px;color:#444;margin:6px 0">${m.method.replace(/\n/g, '<br>')}</p>
    <p style="font-size:12px;color:#666"><strong>為什麼：</strong>${m.why}</p>
    ${m.cite ? `<p style="font-size:11px;color:#94a3b8;margin-top:4px">📚 參考：${m.cite}（見頁尾資料來源）</p>` : ''}`;
  mEl.appendChild(c);
});

const quizEl = document.getElementById('quiz');
let answered = new Set(); let correct = 0;
// 作答紀錄（js/sheet-log.js）：全部答完送一筆
const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', questions: QUIZ.map((q, i) => ({ key: 'q' + i, t: 'scenario', stem: q.sit, options: ['可修復繼續用', '應該報廢'], answer: ['repair', 'replace'].indexOf(q.ans) })) });
QUIZ.forEach((q, i) => {
  const div = document.createElement('div');
  div.className = 'quiz-item';
  div.style.cssText = 'background:#fff;border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:8px';
  div.innerHTML = `<p style="font-size:13.5px;margin-bottom:6px"><strong>情境 ${i + 1}：</strong>${q.sit}</p>
    <div class="choice-grid" style="grid-template-columns:1fr 1fr"><button class="choice" data-q="${i}" data-c="repair">🔧 可修復繼續用</button><button class="choice" data-q="${i}" data-c="replace">🚮 應該報廢</button></div>
    <div class="feedback-slot"></div>`;
  quizEl.appendChild(div);
});

quizEl.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
  const i = parseInt(b.dataset.q);
  if (answered.has(i)) return;
  const ok = b.dataset.c === QUIZ[i].ans;
  if (SLQ) SLQ.answer('q' + i, ['repair', 'replace'].indexOf(b.dataset.c));
  const parent = b.closest('.quiz-item');
  parent.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (x.dataset.c === QUIZ[i].ans) x.classList.add('correct'); if (x === b && !ok) x.classList.add('wrong'); });
  parent.querySelector('.feedback-slot').innerHTML = `<div class="feedback ${ok?'success':'error'}" style="margin-top:6px">${ok?'✓':'✗'} ${QUIZ[i].explain}${QUIZ[i].cite ? `<br><span style="font-size:11px;color:#94a3b8">📚 參考：${QUIZ[i].cite}（見頁尾資料來源）</span>` : ''}</div>`;
  if (ok) { correct++; if (typeof SoundFX !== 'undefined') SoundFX.success(); } else if (typeof SoundFX !== 'undefined') SoundFX.error();
  answered.add(i);
  if (answered.size === QUIZ.length) {
    if (SLQ) SLQ.finish({ score: correct, max: QUIZ.length });
    const p = loadP(); p.module5 = true; p.module5_score = correct; saveP(p);
    if (typeof SoundFX !== 'undefined') SoundFX.win();
    showToast(`🎓 ${correct}/${QUIZ.length} 答對`, 'good');
  }
}));

// =====================================================================
// 🧪 Canvas 互動：「收工保養工作流程」模擬
// 學生把 4 個保養動作卡（清潔／上油／檢查歸位／影子板）拖到時間軸正確順序。
// 同時要避免「先上油再擦汗液」等順序錯誤。
// =====================================================================
const wfCanvas = document.getElementById('workflow-canvas');
if (wfCanvas && wfCanvas.getContext) {
  const ctx = wfCanvas.getContext('2d');
  // 寬度依畫布實際寬度計算，視窗縮放時重算；窄螢幕（< 520px）改成四格上下排列，卡片文字才不會被截掉
  // W、H 是 CSS 像素；畫布實際像素乘上螢幕倍率（iPhone 是 3），字才不會糊
  let W, H, vertical;
  function layout() {
    W = wfCanvas.clientWidth || 720;
    vertical = W < 520;
    H = vertical ? 60 + 4 * 72 + 30 : 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    wfCanvas.width = Math.round(W * dpr);
    wfCanvas.height = Math.round(H * dpr);
    wfCanvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  layout();

  // 正確順序：1. 清潔 → 2. 檢查 → 3. 上油（金屬工具）→ 4. 歸位影子板
  const STEPS_DEF = [
    { id: 'clean',   label: '🧹 用毛刷與乾布清掉木屑、汗液與油汙', correct: 0, color: '#0EA5E9' },
    { id: 'inspect', label: '🔍 檢查鎚柄、銼齒、刀頭、鉸鏈狀態',   correct: 1, color: '#10B981' },
    { id: 'oil',     label: '🛢 金屬接觸面薄薄上一層防鏽油',       correct: 2, color: '#F59E0B' },
    { id: 'shadow',  label: '📦 歸位到影子板（shadow board）原位',  correct: 3, color: '#8B5CF6' },
  ];

  let cards = STEPS_DEF.map((s, i) => ({ ...s, current: i, dragging: false }));
  // 初始隨機打亂
  // Fisher–Yates 洗牌，而且保證不是正確順序，免得一進頁面就自動過關
  do {
    for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    cards.forEach((c, i) => c.current = i);
  } while (cards.every(c => c.current === c.correct));

  function slotX(i) { return 60 + i * ((W - 120) / 4); }
  function slotW() { return (W - 120) / 4 - 12; }
  // 每一格與格內卡片的位置（橫排：四欄；直排：四列）
  function slotRect(i) {
    return vertical ? { x: 16, y: 50 + i * 72, w: W - 32, h: 64 } : { x: slotX(i), y: 60, w: slotW(), h: 160 };
  }
  function cardRect(i) {
    const r = slotRect(i);
    return vertical ? { x: r.x + 64, y: r.y + 6, w: r.w - 70, h: 52 } : { x: r.x + 4, y: 95, w: r.w - 8, h: 110 };
  }
  // 放開時落在哪一格（橫排看 x、直排看 y）
  function slotAt(mx, my) {
    for (let i = 0; i < 4; i++) {
      const r = slotRect(i);
      if (vertical ? (my >= r.y && my <= r.y + r.h) : (mx >= r.x && mx <= r.x + r.w)) return i;
    }
    return -1;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // 時間軸底
    ctx.fillStyle = '#F1F5F9';
    if (vertical) ctx.fillRect(38, 40, 4, H - 70); else ctx.fillRect(40, 40, W - 80, 4);
    for (let i = 0; i < 4; i++) {
      const r = slotRect(i);
      // slot
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 12);
      ctx.fill(); ctx.stroke();
      // step number
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 13px Inter';
      ctx.textAlign = 'center';
      if (vertical) ctx.fillText(`步驟 ${i + 1}`, r.x + 32, r.y + r.h / 2 + 5);
      else ctx.fillText(`步驟 ${i + 1}`, r.x + r.w / 2, 80);
    }
    // cards on slots
    cards.forEach(c => {
      if (c.dragging) return;
      const cr = cardRect(c.current);
      drawCard(c, cr.x, cr.y, cr.w, cr.h);
    });
    // dragging card on top
    cards.forEach(c => {
      if (c.dragging) { const cr = cardRect(0); drawCard(c, c.dx, c.dy, cr.w, cr.h); }
    });
    // result hint
    const allCorrect = cards.every(c => c.current === c.correct);
    showHint(allCorrect);
    if (allCorrect) {
      ctx.fillStyle = '#16A34A';
      ctx.font = '700 16px Inter, "Noto Sans TC"';
      ctx.textAlign = 'center';
      ctx.fillText('✓ 順序正確！清潔 → 檢查 → 上油 → 歸位', W / 2, H - 30 + (vertical ? 22 : 0));
      if (!wfCanvas.dataset.passed) {
        wfCanvas.dataset.passed = '1';
        const p = loadP(); p.module5_workflow = true; saveP(p);
        if (typeof SoundFX !== 'undefined') SoundFX.win();
      }
    }
  }

  // 排錯時說明哪裡不對。只說本頁寫到的理由。
  const hintEl = document.createElement('div');
  hintEl.setAttribute('aria-live', 'polite');
  hintEl.style.cssText = 'margin-top:8px;padding:10px 12px;border-radius:10px;font-size:14px;line-height:1.6;max-width:720px';
  wfCanvas.insertAdjacentElement('afterend', hintEl);
  let moved = false;
  function showHint(ok) {
    if (ok) { hintEl.style.background = '#F0FDF4'; hintEl.style.color = '#166534'; hintEl.textContent = '✓ 順序正確：清潔 → 檢查 → 上油 → 歸位影子板。'; return; }
    if (!moved) { hintEl.style.background = '#F1F5F9'; hintEl.style.color = '#334155'; hintEl.textContent = '卡片現在是打亂的。按住一張卡拖到另一格，兩張會交換位置。'; return; }
    const at = id => cards.find(c => c.id === id).current;
    const wrong = cards.filter(c => c.current !== c.correct).map(c => c.current + 1).sort((x, y) => x - y).map(n => '步驟 ' + n);
    let why = '';
    if (at('oil') < at('clean')) why = '上油排在清潔前面：還沒清掉的汗液和木屑會被留在金屬上——汗液中的鹽分與木屑會加速金屬生鏽（見上方「清潔」卡）。';
    else if (at('shadow') !== 3) why = '歸位影子板是收工的最後一步。';
    else why = '本頁的順序是：先清潔、再檢查、再上油，最後歸位影子板。';
    hintEl.style.background = '#FFF7ED'; hintEl.style.color = '#7C2D12';
    hintEl.textContent = '還不對（' + wrong.join('、') + ' 放錯）。' + why;
  }

  function drawCard(c, x, y, w, h) {
    ctx.fillStyle = c.color;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '600 12.5px "Noto Sans TC", Inter';
    ctx.textAlign = 'left';
    // 自動換行
    const lines = wrap(c.label, w - 16, ctx);
    const top = vertical ? y + h / 2 - (lines.length - 1) * 9 + 4 : y + 26;
    lines.forEach((line, i) => ctx.fillText(line, x + 8, top + i * 18));
  }

  function wrap(text, maxW, c) {
    const out = [];
    let buf = '';
    for (const ch of text) {
      if (c.measureText(buf + ch).width > maxW) { out.push(buf); buf = ch; }
      else buf += ch;
    }
    if (buf) out.push(buf);
    return out.slice(0, 5);
  }

  function pick(mx, my) {
    for (let i = cards.length - 1; i >= 0; i--) {
      const c = cards[i];
      const r = cardRect(c.current);
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return c;
    }
    return null;
  }

  function moveTo(c, mx, my) { const cr = cardRect(0); c.dx = mx - cr.w / 2; c.dy = my - cr.h / 2; }

  function swapToSlot(card, slot) {
    moved = true;
    const occupant = cards.find(c => c !== card && c.current === slot);
    if (occupant) occupant.current = card.current;
    card.current = slot;
  }

  // mouse
  wfCanvas.addEventListener('mousedown', e => {
    const r = wfCanvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (W / r.width);
    const my = (e.clientY - r.top) * (H / r.height);
    const c = pick(mx, my);
    if (c) { c.dragging = true; moveTo(c, mx, my); draw(); }
  });
  wfCanvas.addEventListener('mousemove', e => {
    const r = wfCanvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (W / r.width);
    const my = (e.clientY - r.top) * (H / r.height);
    const c = cards.find(x => x.dragging);
    if (c) { moveTo(c, mx, my); draw(); }
  });
  // 綁在 window：在畫布外放開，卡片也會落下（落在格外就回原位）
  window.addEventListener('mouseup', e => {
    const r = wfCanvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (W / r.width);
    const my = (e.clientY - r.top) * (H / r.height);
    const c = cards.find(x => x.dragging);
    if (c) {
      const inside = mx >= 0 && mx <= W && my >= 0 && my <= H;
      const target = inside ? slotAt(mx, my) : -1;
      if (target >= 0) swapToSlot(c, target);
      c.dragging = false;
      draw();
    }
  });
  // touch
  // 只有按在卡片上才 preventDefault；按在空白處可以照常捲動頁面
  wfCanvas.addEventListener('touchstart', e => {
    const t = e.touches[0];
    const r = wfCanvas.getBoundingClientRect();
    const mx = (t.clientX - r.left) * (W / r.width);
    const my = (t.clientY - r.top) * (H / r.height);
    const c = pick(mx, my);
    if (c) { e.preventDefault(); c.dragging = true; moveTo(c, mx, my); draw(); }
  }, { passive: false });
  wfCanvas.addEventListener('touchmove', e => {
    if (!cards.some(x => x.dragging)) return;
    e.preventDefault();
    const t = e.touches[0];
    const r = wfCanvas.getBoundingClientRect();
    const mx = (t.clientX - r.left) * (W / r.width);
    const my = (t.clientY - r.top) * (H / r.height);
    const c = cards.find(x => x.dragging);
    if (c) { moveTo(c, mx, my); draw(); }
  }, { passive: false });
  wfCanvas.addEventListener('touchend', e => {
    const t = e.changedTouches[0];
    const r = wfCanvas.getBoundingClientRect();
    const mx = (t.clientX - r.left) * (W / r.width);
    const my = (t.clientY - r.top) * (H / r.height);
    const c = cards.find(x => x.dragging);
    if (c) {
      const inside = mx >= 0 && mx <= W && my >= 0 && my <= H;
      const target = inside ? slotAt(mx, my) : -1;
      if (target >= 0) swapToSlot(c, target);
      c.dragging = false;
      draw();
    }
  });

  // roundRect polyfill (older Safari)
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      this.beginPath();
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }

  draw();
  // 視窗縮放（例如手機轉向）時重算寬度與排列
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); draw(); }, 150);
  });
}
