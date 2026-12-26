// 鑽床 模組 4：轉速選配模擬
const PK = 'dpress_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }

// 5 段皮帶對應 RPM
const BELT_RPM = { 1: 500, 2: 720, 3: 1100, 4: 1700, 5: 2400 };

// 材料屬性（理想切削速度 Vc 範圍，m/min；HSS 鑽頭參考值，1 SFM = 0.3048 m/min）
const MATERIALS = {
  wood: { name: '軟木', color: '#a16207', dust: '#92400e', idealVc: [30, 150], hardness: 1, needOil: false },
  hardwood: { name: '硬木', color: '#78350f', dust: '#451a03', idealVc: [45, 105], hardness: 1.8, needOil: false },
  aluminum: { name: '鋁', color: '#cbd5e1', dust: '#94a3b8', idealVc: [60, 120], hardness: 2.5, needOil: true },
  steel: { name: '不鏽鋼', color: '#475569', dust: '#94a3b8', idealVc: [9, 24], hardness: 4, needOil: true },
};

const cv = document.getElementById('dpress-canvas');
const ctx = cv.getContext('2d');
const W = cv.width, H = cv.height;
const $ = id => document.getElementById(id);
const els = {
  mat: $('material'), dia: $('s-dia'), belt: $('s-belt'),
  vDia: $('v-dia'), vBelt: $('v-belt'), vRec: $('v-recommend'),
  eSfm: $('e-sfm'), eCut: $('e-cut'), eHeat: $('e-heat'), eOil: $('e-oil'),
  verdict: $('verdict'),
  start: $('btn-drill'), reset: $('btn-reset'),
};

let state = {
  drilling: false,
  bitY: 80,
  holeDepth: 0,
  chips: [],
  smoke: [],
  startTime: 0,
};

function calc() {
  const m = MATERIALS[els.mat.value];
  const dia = parseFloat(els.dia.value);
  const belt = parseInt(els.belt.value);
  const rpm = BELT_RPM[belt];
  // 切削速度 Vc（m/min）＝ π × 直徑(mm) × 轉速(RPM) ÷ 1000（與手電鑽模組同一公式）
  const vc = Math.round(Math.PI * dia * rpm / 1000);
  const sfm = Math.round(vc / 0.3048); // 英制 SFM 僅供對照
  const ideal = m.idealVc;
  // 推薦轉速：用理想 Vc 的中位
  const idealMid = (ideal[0] + ideal[1]) / 2;
  const recRpm = Math.round(idealMid * 1000 / (Math.PI * dia));
  const bestBelt = Object.entries(BELT_RPM).reduce((best, [b, r]) => Math.abs(r - recRpm) < Math.abs(BELT_RPM[best] - recRpm) ? parseInt(b) : best, 3);
  let cutLabel = 'OK';
  if (vc < ideal[0] * 0.6) cutLabel = '太慢';
  else if (vc > ideal[1] * 1.4) cutLabel = '太快';
  else if (vc < ideal[0] || vc > ideal[1]) cutLabel = '可接受';
  else cutLabel = '理想';
  // 已在最高速（第 5 段）仍低於理想：小鑽頭的物理限制，不是學生選錯，判「可接受」
  const atMaxSpeed = belt === 5 && vc < ideal[0];
  if (atMaxSpeed) cutLabel = '可接受';
  // 過熱：切削速度過高 + 硬材料
  const heatScore = Math.max(0, (vc - ideal[1]) / ideal[1]) * m.hardness;
  const heatLabel = heatScore < 0.3 ? '低' : heatScore < 0.8 ? '中' : '高';
  // 2026-11-15：面板、畫布訊息列、鑽孔結果用同一套門檻——會過熱燒孔（heatScore ≥ 0.8）的組合一律標「太快」，
  // 不再出現「切削狀態：可接受」卻燒孔（不鏽鋼 4mm 第 5 段等 4 組）
  if (heatScore >= 0.8 && cutLabel !== '太慢') cutLabel = '太快';
  return { m, dia, belt, rpm, vc, sfm, ideal, cutLabel, heatScore, heatLabel, bestBelt, recRpm, atMaxSpeed };
}

function updateValueDisplays() {
  els.vDia.textContent = els.dia.value + ' mm';
  els.vBelt.textContent = `第 ${els.belt.value} 段（${BELT_RPM[els.belt.value]} RPM）`;
  document.querySelectorAll('.speed-cell').forEach(c => c.classList.toggle('active', parseInt(c.dataset.b) === parseInt(els.belt.value)));
}

function updateEstimates() {
  const r = calc();
  els.vRec.textContent = `第 ${r.bestBelt} 段（${BELT_RPM[r.bestBelt]} RPM）`;
  els.vRec.style.color = r.bestBelt === r.belt ? '#22c55e' : '#eab308';
  els.eSfm.textContent = `${r.vc} m/min（約 ${r.sfm} SFM）`;
  els.eCut.textContent = r.cutLabel;
  els.eCut.style.color = r.cutLabel === '理想' ? '#22c55e' : r.cutLabel === '可接受' ? '#eab308' : '#dc2626';
  els.eHeat.textContent = r.heatLabel;
  els.eHeat.style.color = r.heatLabel === '低' ? '#22c55e' : r.heatLabel === '中' ? '#eab308' : '#dc2626';
  els.eOil.textContent = r.m.needOil ? '需要（金屬鑽孔）' : '不需要';
  els.eOil.style.color = r.m.needOil ? '#eab308' : '#22c55e';
}

function drawScene() {
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, W, H);
  const r = calc();
  // 立柱
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(W/2 + 80, 50, 24, H - 100);
  // 工作台
  ctx.fillStyle = '#14532D';
  ctx.fillRect(W/2 - 180, H - 200, 360, 28);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(W/2 - 180, H - 202, 360, 6);
  // 工件
  ctx.fillStyle = r.m.color;
  ctx.fillRect(W/2 - 90, H - 220, 180, 18);
  // 已鑽的孔
  if (state.holeDepth > 0) {
    ctx.fillStyle = '#000';
    const hr = r.dia * 0.6;   // 孔寬＝鑽頭寬（bitW = dia × 1.2，半寬 0.6）
    ctx.beginPath();
    ctx.ellipse(W/2, H - 213, hr, hr * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(W/2 - hr, H - 218, hr * 2, Math.min(state.holeDepth, 18));
  }
  // 主軸
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(W/2 - 8, 80, 16, state.bitY - 80);
  // 夾頭
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(W/2 - 18, state.bitY, 36, 40);
  // 鑽頭
  const bitW = r.dia * 1.2;
  ctx.fillStyle = '#6b7280';
  // 2026-10 審查：鑽尖原本在 H-210，未鑽孔就已插進工件（工件頂面 H-220）。
  // 改成鑽尖 = 工件頂面 + 已鑽深度；鑽完（深度 18）鑽尖剛好到工件底面
  const tipY = H - 220 + state.holeDepth, coneY = tipY - 8;
  ctx.fillRect(W/2 - bitW/2, state.bitY + 40, bitW, coneY - (state.bitY + 40));
  ctx.beginPath();
  ctx.moveTo(W/2 - bitW/2, coneY);
  ctx.lineTo(W/2 + bitW/2, coneY);
  ctx.lineTo(W/2, tipY);
  ctx.closePath();
  ctx.fillStyle = '#4b5563';
  ctx.fill();
  // 機身（頭部）
  ctx.fillStyle = '#15803D';
  ctx.fillRect(W/2 - 100, 30, 200, 60);
  ctx.fillStyle = '#22c55e';
  ctx.font = '700 12px Inter';
  ctx.textAlign = 'center';
  ctx.fillText(`${r.rpm} RPM · BELT ${r.belt}`, W/2, 65);

  // 木屑
  state.chips.forEach(c => {
    ctx.fillStyle = r.m.dust;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  });
  // 過熱煙霧
  state.smoke.forEach(s => {
    ctx.fillStyle = `rgba(150,150,150,${s.alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
  // 訊息列
  ctx.fillStyle = '#22c55e';
  ctx.font = '700 13px Inter';
  ctx.textAlign = 'left';
  ctx.fillText(`${r.m.name} · ⌀${r.dia} mm · Vc ${r.vc} m/min · ${r.cutLabel}`, 14, 24);
}

function tickSim() {
  if (!state.drilling) return;
  const r = calc();
  const speedFactor = r.cutLabel === '理想' ? 1 : r.cutLabel === '可接受' ? 0.7 : r.cutLabel === '太快' ? 0.4 : 0.3;
  state.bitY += 0.5 * speedFactor;
  state.holeDepth += 0.5 * speedFactor;

  if (Math.random() < 0.4 * speedFactor) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    state.chips.push({
      x: W/2 + dir * (r.dia * 1.5 + Math.random() * 16),
      y: H - 215 + Math.random() * 8,
      r: 2 + Math.random() * 3,
      vy: -1 - Math.random() * 2,
      vx: dir * (1 + Math.random() * 2),
      life: 60,
    });
  }
  if (r.heatScore > 0.5 && Math.random() < r.heatScore * 0.3) {
    state.smoke.push({
      x: W/2 + (Math.random() - 0.5) * 18,
      y: H - 210,
      r: 3 + Math.random() * 3,
      alpha: 0.6,
      vy: -0.7,
    });
  }
  state.chips = state.chips.filter(c => { c.x += c.vx; c.y += c.vy; c.vy += 0.1; c.life--; return c.life > 0; });
  state.smoke = state.smoke.filter(s => { s.y += s.vy; s.r += 0.2; s.alpha -= 0.015; return s.alpha > 0; });

  if (state.holeDepth >= 18) {
    state.drilling = false;
    showResult();
  }
}

function showResult() {
  const r = calc();
  const dur = ((Date.now() - state.startTime) / 1000).toFixed(1);
  let level = 'good', msg = '';
  // 與面板「過熱風險：高」同一門檻（heatScore ≥ 0.8）：面板標紅就判過熱，不會再出現「面板高、結果可接受」
  if (r.heatScore >= 0.8) {
    level = 'bad';
    msg = `❌ 轉速太高造成過熱燒孔。${r.m.name} 應該用第 ${r.bestBelt} 段（${BELT_RPM[r.bestBelt]} RPM）。`;
  } else if (r.cutLabel === '太快') {
    // 面板標「太快」（超過理想上限 1.4 倍）但還沒到過熱門檻：結果也判不合格，和面板紅字一致
    level = 'bad';
    msg = r.bestBelt === r.belt
      ? `❌ 轉速太高，切削速度 ${r.vc} m/min 超過理想範圍（${r.ideal[0]}–${r.ideal[1]} m/min）太多。請改用更低一段試試。`
      : `❌ 轉速太高，切削速度 ${r.vc} m/min 超過理想範圍（${r.ideal[0]}–${r.ideal[1]} m/min）太多。應該調到第 ${r.bestBelt} 段（${BELT_RPM[r.bestBelt]} RPM）。`;
  } else if (r.cutLabel === '太慢') {
    level = 'bad';
    msg = r.bestBelt === r.belt
      ? `❌ 轉速太低，切削效率差、鑽頭容易卡。請改用更高一段試試。`
      : `❌ 轉速太低，切削效率差、鑽頭容易卡。應該調到第 ${r.bestBelt} 段。`;
  } else if (r.cutLabel !== '理想') {
    level = 'warn';
    msg = r.atMaxSpeed
      ? `⚠ 已是最高速（第 5 段），這個直徑在${r.m.name}上可接受（切削速度 ${r.vc} m/min，理想 ${r.ideal[0]}–${r.ideal[1]}，小鑽頭達不到是正常的）。耗時 ${dur} 秒。`
      : `⚠ 可接受但不理想（切削速度 ${r.vc} m/min，理想 ${r.ideal[0]}–${r.ideal[1]} m/min）。耗時 ${dur} 秒。`;
  } else {
    level = 'good';
    msg = `✓ 完美鑽孔！切削速度 ${r.vc} m/min 在理想範圍。耗時 ${dur} 秒。${r.m.needOil ? '提醒：實際操作金屬鑽孔要加切削液。' : ''}`;
    const prog = loadP();
    prog.module4 = true;
    saveP(prog);
    if (typeof SoundFX !== 'undefined') SoundFX.win();
  }
  els.verdict.className = 'verdict ' + level;
  els.verdict.textContent = msg;
}

function loop() {
  if (document.hidden) { window.__rafPaused = true; return; }
  tickSim();
  drawScene();
  requestAnimationFrame(loop);
}

function startDrill() {
  state.drilling = true;
  state.bitY = 100;
  state.holeDepth = 0;
  state.chips = [];
  state.smoke = [];
  state.startTime = Date.now();
  els.verdict.className = 'verdict warn';
  els.verdict.textContent = '⚙ 鑽孔中...';
  if (typeof SoundFX !== 'undefined') SoundFX.pop();
}
function resetSim() {
  state.drilling = false;
  state.bitY = 100;
  state.holeDepth = 0;
  state.chips = [];
  state.smoke = [];
  els.verdict.className = 'verdict warn';
  els.verdict.textContent = '點「開始鑽孔」看結果';
}

['mat', 'dia', 'belt'].forEach(k => els[k].addEventListener('input', () => { updateValueDisplays(); updateEstimates(); }));
document.querySelectorAll('.speed-cell').forEach(c => c.addEventListener('click', () => {
  els.belt.value = c.dataset.b;
  updateValueDisplays(); updateEstimates();
}));
els.start.addEventListener('click', startDrill);
els.reset.addEventListener('click', resetSim);

updateValueDisplays();
updateEstimates();
resetSim();
loop();
// 分頁切到背景時 rAF 自動停止，切回來再續跑（省電，教室平板友善）
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && window.__rafPaused) { window.__rafPaused = false; loop(); }
});