// 焊接平台 模組 2：安全規範闖關
let dressupScore = 0;
let dressupErrors = 0;
let scenarioScore = 0;

const PROGRESS_KEY_S = 'solder_progress_v1';
function loadSolderProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY_S)) || {}; } catch { return {}; }
}
function saveSolderProgress(p) {
  localStorage.setItem(PROGRESS_KEY_S, JSON.stringify(p));
}

// 座標依 viewBox 500×540（2026-10 改成較擬真的工作台正面場景：學生坐在工作台後方）
// 外形參考：護目鏡有側護片與頭帶；排煙器是桌上型（風扇＋活性碳濾網，放在焊點旁）；
// 烙鐵架有厚重底座、斜放的彈簧座、清潔海綿與銅絲球。
const EQUIP_VISUALS = {
  goggles: { render: () => `
    <g>
      <path d="M163 166 Q160 150 172 150 L228 150 Q240 150 237 166" fill="none" stroke="#334155" stroke-width="4"/>
      <path d="M166 156 Q168 150 176 150 L224 150 Q232 150 234 156 L236 176 Q236 186 226 186 L210 186 Q204 186 200 178 Q196 186 190 186 L174 186 Q164 186 164 176 Z"
        fill="rgba(186,230,253,.45)" stroke="#1f2937" stroke-width="3"/>
      <path d="M164 158 L158 162 L158 180 L165 182 Z M236 158 L242 162 L242 180 L235 182 Z" fill="rgba(148,163,184,.8)" stroke="#1f2937" stroke-width="1.5"/>
      <g fill="#1f2937"><circle cx="182" cy="152" r="1.2"/><circle cx="190" cy="152" r="1.2"/><circle cx="210" cy="152" r="1.2"/><circle cx="218" cy="152" r="1.2"/></g>
      <path d="M172 158 L184 158" stroke="rgba(255,255,255,.85)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M212 158 L224 158" stroke="rgba(255,255,255,.85)" stroke-width="2.5" stroke-linecap="round"/>
    </g>` },
  apron: { render: () => `
    <g>
      <path d="M184 228 Q186 206 200 206 Q214 206 216 228" fill="none" stroke="#1e293b" stroke-width="4"/>
      <path d="M178 228 L222 228 L230 296 Q236 326 238 350 L162 350 Q164 326 170 296 Z" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
      <path d="M170 296 L140 300 M230 296 L260 300" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
      <rect x="184" y="300" width="32" height="26" rx="2" fill="#475569" stroke="#0f172a"/>
      <path d="M182 232 L218 232" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
    </g>` },
  ventilation: { render: () => `
    <g>
      <path d="M186 388 Q150 360 104 314" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="6 5"><animate attributeName="stroke-dashoffset" values="0;-22" dur="1s" repeatCount="indefinite"/></path>
      <path d="M200 382 Q170 330 112 296" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="6 5" opacity=".7"><animate attributeName="stroke-dashoffset" values="0;-22" dur="1.2s" repeatCount="indefinite"/></path>
      <rect x="24" y="336" width="10" height="14" fill="#111827"/><rect x="102" y="336" width="10" height="14" fill="#111827"/>
      <rect x="18" y="250" width="100" height="90" rx="7" fill="#1f2937"/>
      <rect x="26" y="258" width="84" height="74" rx="4" fill="#374151"/>
      <g stroke="#4b5563" stroke-width="1">${[0,1,2,3,4,5,6].map(i => `<line x1="${30 + i * 12}" y1="260" x2="${30 + i * 12}" y2="330"/>`).join('')}</g>
      <circle cx="68" cy="295" r="30" fill="#111827" stroke="#6b7280" stroke-width="2"/>
      <circle cx="68" cy="295" r="20" fill="none" stroke="#6b7280" stroke-width="1.5"/>
      <g fill="#9ca3af"><g><animateTransform attributeName="transform" type="rotate" from="0 68 295" to="360 68 295" dur="0.8s" repeatCount="indefinite"/>
        <ellipse cx="68" cy="282" rx="5" ry="12"/><ellipse cx="68" cy="282" rx="5" ry="12" transform="rotate(120 68 295)"/><ellipse cx="68" cy="282" rx="5" ry="12" transform="rotate(240 68 295)"/></g></g>
      <circle cx="68" cy="295" r="4" fill="#d1d5db"/>
      <circle cx="108" cy="262" r="3" fill="#22c55e"/>
      <text x="68" y="368" text-anchor="middle" font-size="10" fill="#3f2d17" font-family="Noto Sans TC,sans-serif">排煙器</text>
    </g>` },
  'iron-stand': { render: () => {
    // 彈簧座：沿斜軸畫一串橢圓圈
    const ax = [474, 412], bx = [404, 330];
    const coil = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12, cx = ax[0] + (bx[0] - ax[0]) * t, cy = ax[1] + (bx[1] - ax[1]) * t;
      return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="14" ry="5" transform="rotate(-40 ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="#9ca3af" stroke-width="2.4"/>`;
    }).join('');
    return `
    <g>
      <path d="M326 452 L338 420 L486 420 L496 452 Z" fill="#27272a"/>
      <rect x="326" y="450" width="170" height="8" rx="2" fill="#18181b"/>
      <rect x="342" y="404" width="72" height="20" rx="3" fill="#3f3f46"/>
      <rect x="347" y="396" width="62" height="16" rx="3" fill="#eab308"/>
      <rect x="374" y="398" width="8" height="12" rx="2" fill="#a16207"/>
      <ellipse cx="444" cy="420" rx="22" ry="7" fill="#3f3f46"/>
      <path d="M422 420 L424 398 Q444 388 464 398 L466 420 Z" fill="#a16207"/>
      <path d="M428 400 Q436 392 444 400 Q452 392 460 400 M430 408 Q438 400 446 408 Q454 400 462 408" stroke="#facc15" stroke-width="1.6" fill="none"/>
      <path d="M470 420 L478 410" stroke="#52525b" stroke-width="8"/>
      ${coil}
      <g transform="translate(404,330) rotate(-130.5)">
        <rect x="0" y="-5" width="18" height="10" fill="#d4d4d8"/>
        <rect x="18" y="-11" width="70" height="22" rx="9" fill="#1d4ed8"/>
        <rect x="26" y="-11" width="4" height="22" fill="#1e40af"/><rect x="36" y="-11" width="4" height="22" fill="#1e40af"/><rect x="46" y="-11" width="4" height="22" fill="#1e40af"/>
      </g>
      <path d="M347 263 Q330 300 410 312 T 500 300" stroke="#111827" stroke-width="5" fill="none"/>
      <text x="378" y="444" text-anchor="middle" font-size="9" fill="#e5e7eb" font-family="Noto Sans TC,sans-serif">海綿</text>
      <text x="444" y="444" text-anchor="middle" font-size="9" fill="#e5e7eb" font-family="Noto Sans TC,sans-serif">銅絲球</text>
    </g>`; } },
};

const SCENARIOS = [
  {
    q: '剛使用完的電烙鐵，拔掉電源後可以馬上用手摸烙鐵頭確認溫度嗎？',
    a: '不行，放回烙鐵架讓它自然冷卻，不要用手摸測試溫度',
    b: '可以，拔電後烙鐵頭就不燙了',
    correct: 'a',
    explain: 'HAKKO 說明書：通電時烙鐵頭溫度 200–480°C，不要碰烙鐵頭與附近的金屬部分。關掉電源後金屬不會立刻變涼，放回烙鐵架讓它自然冷卻，不要用手去摸測試溫度。'
  },
  {
    q: '焊接時聞到刺鼻味怎麼辦？',
    a: '立刻打開窗戶或排煙器，並後退一步換氣',
    b: '戴上口罩就好，繼續焊完這個點再處理',
    correct: 'a',
    explain: '焊接煙含有助焊劑揮發物與微量金屬，長期吸入有害健康。一般口罩擋不住揮發性氣體，聞到刺鼻味代表煙已經太濃，要先停下來通風、排煙，不是忍著焊完。'
  },
  {
    q: '焊錫不小心滴到桌面上，下一步應該？',
    a: '等冷卻凝固後，用刮刀清理',
    b: '趁它還軟，立刻用衛生紙包著抹掉',
    correct: 'a',
    explain: '熔融焊錫溫度高達 200°C 以上，衛生紙隔不了熱，還可能被點燃；抹開的錫也會黏得更大片。等冷卻凝固後再用刮刀處理。'
  },
  {
    q: '電烙鐵不用時應該放在哪？',
    a: '先拔掉電源，再平放在桌面上等它冷卻',
    b: '永遠放在烙鐵架上',
    correct: 'b',
    explain: '拔掉電源不等於安全：剛拔電的烙鐵頭還有攝氏幾百度，不會馬上降溫，平放在桌上照樣燒焦桌面、紙張或電線，也容易滾落燙到人。不管有沒有通電，都要放回烙鐵架。'
  },
  {
    q: '焊接過程中需要看清楚接點，怎麼做最安全？',
    a: '戴好護目鏡，就可以湊到 10 公分內仔細看',
    b: '保持臉部距離 30 公分以上，使用放大鏡',
    correct: 'b',
    explain: '護目鏡擋得住噴濺的錫，擋不住焊接煙；臉太近會直接吸入更多煙，鼻子和嘴也可能被濺到。用放大鏡、燈光輔助，比靠近看安全得多。'
  },
  {
    q: '電烙鐵電源線破皮露銅，發現後該怎麼處理？',
    a: '用絕緣膠帶纏緊兩三層，下課再報修',
    b: '立刻停用，通報老師更換',
    correct: 'b',
    explain: '電源線破損可能造成觸電或短路起火。膠帶纏得再緊也不是正式修復，烙鐵的高溫還會讓膠帶軟化脫落；發現破損就要立刻停用、更換電線。'
  },
  {
    q: '同學焊接到一半被燙到，正確處理順序？',
    a: '沖冷水 → 連續沖 15–30 分鐘 → 通報老師 → 必要時就醫',
    b: '拿冰塊直接冰敷 5 分鐘止痛 → 通報老師',
    correct: 'a',
    explain: '燙傷處理黃金原則「沖、脫、泡、蓋、送」。第一步用流動的冷水連續沖 15–30 分鐘（兒童燙傷基金會建議），把皮膚裡的餘熱帶走。冰塊直接接觸傷口可能凍傷，5 分鐘也不夠把熱帶走；塗牙膏、醬油等則是錯誤民俗療法。'
  },
  // ── Q8–Q12 新增（共 12 題） ────────────────────────────────────
  {
    q: '要加快焊接速度，可以先把焊錫在烙鐵頭上熔成錫球再滴到接點上嗎？',
    a: '不行！助焊劑會在烙鐵頭上提前燃盡，形成氧化錫球掉落，可能短路',
    b: '可以，只要注意溫度就沒問題',
    correct: 'a',
    explain: '焊錫必須送到「接點」讓接點的熱融化，不是在烙鐵頭上融化再滴。在頭上融化會讓助焊劑提前揮發殆盡，產生氧化錫球，焊點品質極差且可能滾落造成短路。'
  },
  {
    q: '「上錫養護（Tinning）」只有拿到全新烙鐵頭時才需要做一次嗎？',
    a: '不對，每次開機預熱後、每次換頭後、以及烙鐵頭變黑時都應該做一次',
    b: '對，新烙鐵頭做過一次就夠了',
    correct: 'a',
    explain: '烙鐵頭每次加熱都會有些氧化，因此每次使用前後都應做 Tinning 保護。看到黑色氧化層時先用海綿清潔再上錫，才能維持良好的傳熱效果與焊點品質。'
  },
  {
    q: '使用含鉛焊錫（Sn63Pb37）後，最重要的衛生動作是？',
    a: '焊接時戴手套，焊完就不必特別洗手',
    b: '焊接後立刻洗手，不摸臉不飲食，教室保持通風',
    correct: 'b',
    explain: 'WHO 明確指出「鉛沒有安全劑量」。含鉛焊錫的鉛會沾在手、工作台和手套上，脫手套時一樣會碰到，再透過手口接觸進入體內。焊接後務必洗手再進食，教室要保持良好通風。'
  },
  {
    q: '下課要離開教室，電烙鐵應該怎麼處理？',
    a: '按下電源開關關閉就好，不需要額外確認',
    b: '拔掉電源插頭，等烙鐵頭冷卻後再收拾，確認周圍無易燃物',
    correct: 'b',
    explain: '開關可能故障（接觸不良），拔插頭才真正斷電。拔電後烙鐵頭還會燙一陣子，必須確認完全冷卻後再收拾，並確認周圍沒有紙張等易燃物，以防火災。'
  },
  {
    q: '焊點完成後表面呈現「霧白粗糙」而非光亮錐形，這是什麼問題？',
    a: '過量焊錫，應減少送錫量',
    b: '冷焊（Cold Joint），通常因焊點未凝固就移動，或加熱時間不足',
    correct: 'b',
    explain: '冷焊（Cold Joint）特徵是焊點表面霧白粗糙、電阻偏高、連接強度差。常見原因：(1) 焊錫凝固前移動了板子或元件；(2) 加熱時間不足，焊錫未充分潤濕接點；(3) 接點氧化或有污染。發現冷焊必須重新加熱補焊。'
  },
];

// 作答紀錄（js/sheet-log.js）：情境題全部答完送一筆；重新挑戰＝新的一份
const SLQ = window.SheetLog && SheetLog.quiz({ kind: 'quiz', questions: SheetLog.fromScenarios(SCENARIOS) });
// 環境配置關算一題遊戲（放錯不該放的物品算失誤），完成時單獨送一筆
const SLP = window.SheetLog && SheetLog.quiz({ kind: 'game', questions: [{ key: 'ppe', t: 'game', stem: '焊接環境配置：護目鏡、圍裙、通風、烙鐵架放到對應位置；紙張、徒手、飲料杯不能放' }] });
const items = document.querySelectorAll('.draggable');
const zones = document.querySelectorAll('.svg-dropzone'); // SVG-based dropzones now
const sceneEl = document.getElementById('scene');
const sceneSvg = sceneEl.querySelector('svg');
let dragged = null;

// 在 SVG <rect> 上加 hover 樣式（取代 div 版本）
zones.forEach(z => {
  z.addEventListener('mouseenter', () => {
    if (!z.classList.contains('filled')) z.setAttribute('stroke', '#FF7A00');
  });
  z.addEventListener('mouseleave', () => {
    if (!z.classList.contains('filled')) z.setAttribute('stroke', '#cbd5e1');
  });
});

items.forEach(item => {
  item.addEventListener('dragstart', e => { if (item.classList.contains('placed')) { e.preventDefault(); return; } dragged = item; e.dataTransfer.effectAllowed = 'move'; if (typeof SoundFX !== 'undefined') SoundFX.click(); });
  item.addEventListener('click', () => {
    if (item.classList.contains('placed')) return;
    items.forEach(i => i.style.outline = '');
    item.style.outline = '3px solid #DC2626';
    dragged = item;
    if (typeof SoundFX !== 'undefined') SoundFX.click();
  });
});

// 鍵盤操作：配備項目與放置區都可用 Tab 移到、Enter／空白鍵選取（等同點選）
function activateOnKey(el) {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
}
items.forEach(item => {
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  const icon = item.querySelector('.icon');
  if (icon) icon.setAttribute('aria-hidden', 'true');
  activateOnKey(item);
});
zones.forEach(zone => {
  zone.setAttribute('tabindex', '0');
  zone.setAttribute('role', 'button');
  zone.setAttribute('aria-label', `放置區：${zone.dataset.label}`);
  activateOnKey(zone);
});

zones.forEach(zone => {
  zone.addEventListener('dragover', e => {
    e.preventDefault();
    zone.classList.add('over');
    zone.setAttribute('stroke', '#FF7A00');
    zone.setAttribute('stroke-width', '3');
    zone.setAttribute('fill', 'rgba(255,122,0,.15)');
  });
  zone.addEventListener('dragleave', () => {
    zone.classList.remove('over');
    if (!zone.classList.contains('filled')) {
      zone.setAttribute('stroke', '#cbd5e1');
      zone.setAttribute('stroke-width', '1.5');
      zone.setAttribute('fill', 'transparent');
    }
  });
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('over');
    handleDrop(zone);
  });
  zone.addEventListener('click', () => { if (dragged) handleDrop(zone); });
});

function handleDrop(zone) {
  if (!dragged) return;
  if (dragged.classList.contains('placed')) { dragged = null; return; }  // 2026-09-26 審查：避免重複加分
  const accept = zone.dataset.accept;
  const id = dragged.dataset.id;
  const correct = dragged.dataset.correct === '1';
  if (id === accept && correct) {
    zone.classList.add('filled');
    // SVG dropzone 變綠色表示成功
    zone.setAttribute('stroke', '#16A34A');
    zone.setAttribute('stroke-width', '2');
    zone.setAttribute('fill', 'rgba(22,163,74,.12)');
    dragged.classList.add('placed');
    dragged.draggable = false;
    dragged.style.outline = '';
    dressupScore += 7.5;
    addEquipToScene(id);
    sceneSvg.querySelectorAll(`[data-zone-label="${accept}"]`).forEach(el => { el.style.display = 'none'; });  // 放好後隱藏提示字，不和圖形重疊
    if (typeof SoundFX !== 'undefined') SoundFX.success();
    showFeedback(`✓ 正確！${getRightReason(id)}`, 'success');
  } else if (correct) {
    if (typeof SoundFX !== 'undefined') SoundFX.warn();
    { const el = dragged; el.classList.add('wrong-shake'); setTimeout(() => el.classList.remove('wrong-shake'), 400); }
    // 提示這件配備「該放的」部位，不是剛剛放錯的那一區（2026-11-15 三輪檢查）
    const right = document.querySelector(`.svg-dropzone[data-accept="${id}"]`);
    showFeedback(`位置不對，請放到「${right ? right.dataset.label : '正確'}」對應的部位`, 'error');
  } else {
    dressupErrors++;
    if (typeof SoundFX !== 'undefined') SoundFX.error();
    { const el = dragged; el.classList.add('wrong-shake'); setTimeout(() => el.classList.remove('wrong-shake'), 400); }
    const itemName = dragged.querySelector('div div:first-child').textContent;
    showFeedback(`⚠ 「${itemName}」是危險行為！${getWrongReason(id)}`, 'error');
  }
  dragged = null;
  updateScore();
  checkDressupComplete();
}

function addEquipToScene(id) {
  const visual = EQUIP_VISUALS[id];
  if (!visual) return;
  const wrapper = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  wrapper.setAttribute('class', 'equip-' + id);
  wrapper.setAttribute('opacity', '0');
  wrapper.innerHTML = visual.render();
  sceneSvg.appendChild(wrapper);
  requestAnimationFrame(() => {
    wrapper.setAttribute('opacity', '1');
    wrapper.style.transition = 'opacity .4s';
  });
}

function getWrongReason(id) {
  // 只引用說明書與法規原文（見頁面「本關依據」）
  return {
    paper: 'HAKKO 說明書：不要讓烙鐵頭靠近或碰到可燃物；不用時把烙鐵放在烙鐵架上。',
    'bare-hand': 'HAKKO 說明書：通電時烙鐵頭溫度 200–480°C，不要碰烙鐵頭與附近的金屬部分。',
    cup: '《鉛中毒預防規則》第 44 條：鉛作業場所禁止飲食或吸菸。HAKKO 說明書也提醒：不要讓焊台沾濕、不要用濕手操作。',
  }[id] || '';
}
// 放對時顯示依據（短句，完整原文見「本關依據」）
function getRightReason(id) {
  return {
    goggles: '依據《職業安全衛生設施規則》第 287 條：防護眼鏡。',
    apron: '依據《職業安全衛生設施規則》第 287 條：防護衣。',
    ventilation: '依據《職業安全衛生設施規則》第 292 條（局部排氣、整體換氣）；HAKKO 說明書：作業區要通風良好。',
    'iron-stand': 'HAKKO 說明書：不使用時把烙鐵放在烙鐵架上。',
  }[id] || '';
}

function showFeedback(msg, type) {
  const fb = document.getElementById('dressup-feedback');
  fb.innerHTML = `<div class="feedback ${type}">${msg}</div>`;
  setTimeout(() => fb.innerHTML = '', 4000);
}

function checkDressupComplete() {
  const placed = document.querySelectorAll('.draggable.placed').length;
  if (placed === 4) {
    if (SLP && !SLP.sent) { SLP.answer('ppe', dressupErrors === 0, { tries: dressupErrors + 1 }); SLP.finish(); }
    if (typeof SoundFX !== 'undefined') SoundFX.unlock();
    document.getElementById('dressup-feedback').innerHTML =
      `<div class="feedback success">🎉 環境配置完成！${dressupErrors > 0 ? `（過程中錯誤 ${dressupErrors} 次，這些都是常見的危險行為）` : '一次到位，太棒了'}</div>`;
    renderScenarios();
    document.querySelector('#scenario-list').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderScenarios() {
  const list = document.getElementById('scenario-list');
  if (list.dataset.rendered === '1') return;
  list.dataset.rendered = '1';
  SCENARIOS.forEach((s, i) => {
    const div = document.createElement('div');
    div.className = 'scenario';
    // 兩個選項的顯示位置每題隨機（原本正解是 a,a,a,b,b,b… 三題一組）；data-c 仍是原始代號，判分與作答紀錄不受影響
    const order = Math.random() < 0.5 ? ['a', 'b'] : ['b', 'a'];
    div.innerHTML = `
      <h4>${s.q}</h4>
      <div class="choice-grid">
        ${order.map((k, n) => `<button class="choice" data-q="${i}" data-c="${k}">${'AB'[n]}. ${s[k]}</button>`).join('\n        ')}
      </div>
      <div class="feedback-slot"></div>
    `;
    list.appendChild(div);
  });
  list.querySelectorAll('.choice').forEach(btn => {
    btn.addEventListener('click', () => answerScenario(btn));
  });
}

const answered = new Set();
function answerScenario(btn) {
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
    `<div class="feedback ${correct ? 'success' : 'error'}">${correct ? '✓ 答對了！' : '✗ 不正確。'} ${s.explain}</div>`;
  if (correct) { scenarioScore += 10; if (typeof SoundFX !== 'undefined') SoundFX.success(); }
  else if (typeof SoundFX !== 'undefined') SoundFX.error();
  answered.add(i);
  updateScore();
  checkAllDone();
}

function checkAllDone() {
  if (answered.size === SCENARIOS.length) {
    const result = document.getElementById('scenario-result');
    const total = dressupScore + scenarioScore;
    if (SLQ) SLQ.finish({ score: scenarioScore, max: SCENARIOS.length * 10 });
    // 必修安全關：情境題要 12 題全對才通過（原本環境配置 30 分＋答對 9 題＝120 分就過，可以答錯 3 題安全題）
    const wrongCount = SCENARIOS.length - scenarioScore / 10;
    if (wrongCount === 0) {
      result.innerHTML = `<div class="feedback success" style="font-size:16px;margin-top:20px"><strong>🏆 你以 ${Math.round(total)} 分通過了焊接安全規範闖關！</strong></div>`;
      document.getElementById('unlock').classList.remove('hidden');
      document.getElementById('next-btn').style.opacity = 1;
      document.getElementById('next-btn').style.pointerEvents = 'auto';
      if (typeof SoundFX !== 'undefined') SoundFX.win();
      const prog = loadSolderProgress();
      prog.module2 = true; prog.safetyPassed = true;
      saveSolderProgress(prog);
    } else {
      result.innerHTML = `<div class="feedback error" style="font-size:15px;margin-top:20px">目前 ${Math.round(total)} 分，情境題答錯 ${wrongCount} 題。安全情境題要全部答對才能通過；環境配置不必重做，請先看完上面每題的說明，再按下方按鈕重新作答情境題。<br><button type="button" class="btn btn-primary" id="retry-scenario" style="margin-top:12px">🔄 重新挑戰情境題</button></div>`;
      document.getElementById('retry-scenario').addEventListener('click', resetScenarios);
    }
  }
}

// 情境題未達門檻：只清掉情境題作答狀態重新作答，環境配置關分數保留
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
  updateScore();
  list.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updateScore() {
  const total = Math.round(dressupScore + scenarioScore);
  document.getElementById('score-display').textContent = total;
  document.getElementById('progress-bar').style.width = Math.min(100, total / 1.5) + '%';
}

// 已通過過安全闖關（localStorage 有紀錄）：回頭複習或重新整理時，下一關維持解鎖
(function restorePassed() {
  const prog = loadSolderProgress();
  if (!(prog.module2 || prog.safetyPassed)) return;
  document.getElementById('unlock').classList.remove('hidden');
  const next = document.getElementById('next-btn');
  next.style.opacity = 1;
  next.style.pointerEvents = 'auto';
})();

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
    <p style="color:#64748b;font-size:14px;margin-bottom:16px">以下為焊接安全的官方資料與職業傷害記錄，作為各項安全規範的具體佐證。</p>

    <div style="${CARD_ACCIDENT}">
      <div style="font-weight:700;color:#c2410c;margin-bottom:6px">🔥 烙鐵頭有多燙：攝氏三、四百度</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">美國倫斯勒理工學院（RPI）環境衛生與安全處的焊接安全準則指出：電烙鐵的工作溫度通常在 <strong>315–425°C（600–800°F）</strong>，碰到烙鐵、熔化的焊錫或剛加熱過的零件，都可能造成嚴重燙傷；不使用時一定要放回烙鐵架，不可以直接放在桌面上；剛焊好的零件在烙鐵移開後還會燙一陣子，要等完全冷卻再碰。這正是「放回烙鐵架讓它自然冷卻」「不要用手摸測試溫度」「確認冷卻後再收拾」這幾條規則的根本原因。</p>
      <a href="https://ehs.rpi.edu/lab-research-shop-safety/soldering-safety-guidelines" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：RPI Environmental Health &amp; Safety — Soldering Safety Guidelines（英文）</a>
    </div>

    <div style="${CARD_RESEARCH}">
      <div style="font-weight:700;color:#1e40af;margin-bottom:6px">🫁 松香助焊劑的煙霧：反覆吸入可能引發氣喘｜史丹佛大學 EHS</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">史丹佛大學環境衛生與安全處的焊接安全參考資料指出：電子焊接用的焊錫通常含有松香芯，焊接時松香受熱產生的煙霧會刺激眼睛與呼吸道，<strong>反覆暴露可能引發氣喘</strong>。資料建議在排煙櫃裡焊接，或使用其他局部排氣裝置，焊接時間超過幾分鐘時尤其重要。</p>
      <a href="https://ehs-library.stanford.edu/reference/soldering-safety-reference-sheet" target="_blank" rel="noopener noreferrer" style="${TL}">📄 原文來源：Stanford EHS — Soldering Safety Reference Sheet（英文）</a>
    </div>

    <div style="${CARD_GOV}">
      <div style="font-weight:700;color:#15803d;margin-bottom:6px">🏛️ 燙傷急救五步驟「沖、脫、泡、蓋、送」｜冷水沖 15–30 分鐘</div>
      <p style="margin:0 0 8px;font-size:14px;color:#374151">中華民國兒童燙傷基金會與臺北市政府消防局防災教育雲，都用「沖、脫、泡、蓋、送」整理燒燙傷的處置步驟。其中「沖」：兒童燙傷基金會寫要<strong>連續沖水 15–30 分鐘</strong>，臺北市消防局寫用乾淨的冷水輕輕沖洗或浸泡 20 至 30 分鐘。完整步驟請看下面兩個原始頁面。</p>
      <a href="https://www.cbf.org.tw/ugC_News_Detail.asp?hidNewsCatID=2&hidNewsID=241" target="_blank" rel="noopener noreferrer" style="${TL}">📄 參考來源：中華民國兒童燙傷基金會 —「沖脫泡蓋送」落實正確急救五步驟（中文）</a><br>
      <a href="https://www.disasterlearning.gov.taipei/tw/Knowledge/ugC_Knowledge_Detail.aspx?ID=120&TID=6" target="_blank" rel="noopener noreferrer" style="${TL}">📄 參考來源：臺北市政府消防局防災教育雲 — 燒燙傷處置：沖脫泡蓋送（中文）</a>
    </div>

    <p style="font-size:12px;color:#94a3b8;margin-top:4px">※ 以上連結均為政府、大學、研究機構或公益團體的官方資料，引用於教學安全佐證之用。</p>
  `;
  const nav = document.querySelector('.module-nav-bottom');
  if (nav) nav.parentNode.insertBefore(sec, nav);
})();

/* ── Layer C：360° 環場實景預覽（Pannellum.js）────────────────
 * 素材未就緒（hasAsset=false）時整個區塊不渲染，學生不會看到佔位符。
 * 拍攝流程：360° 相機（Insta360 / GoPro Max / iPhone 全景）置於工作站
 * 正中央、高度約 120cm，確認烙鐵架/PCB/助焊劑/海綿/排煙器入鏡，
 * 輸出 4096×2048 以上等距柱狀投影 JPEG，存至
 * solder/assets/360/workstation-360.jpg 後把 hasAsset 改為 true。 */
;(function () {
  const panoramaPath = 'solder/assets/360/workstation-360.jpg';
  const hasAsset = false; // ← 拍攝 360° 照片並上傳後改為 true

  if (!hasAsset) return; // 素材未就緒：不顯示本區塊

  const sec = document.createElement('section');
  sec.className = 'panel';

  {
    sec.innerHTML = `
      <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:6px">🌐 360° 焊接工作站環場實景</h3>
      <p style="color:#64748b;font-size:14px;margin-bottom:12px">拖曳或點擊環場畫面，自由探索焊接工作站的每個角落。</p>
      <div id="panorama-viewer" style="width:100%;height:420px;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0"></div>
    `;
    if (!document.getElementById('pannellum-css')) {
      const link = document.createElement('link');
      link.id = 'pannellum-css';
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css';
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js';
    script.onload = () => {
      pannellum.viewer('panorama-viewer', {
        type: 'equirectangular',
        panorama: '../../' + panoramaPath,
        autoLoad: true,
        autoRotate: -2,
        compass: false,
        showControls: true,
        title: '焊接工作站 360° 實景',
        hotSpots: []
      });
    };
    document.body.appendChild(script);
  }

  const nav = document.querySelector('.module-nav-bottom');
  if (nav) nav.parentNode.insertBefore(sec, nav);
})();
