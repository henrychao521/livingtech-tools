// 3D 印表機 模組 4：切片參數模擬
const canvas = document.getElementById('printer-canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const params = { model: 'benchy', layer: 0.2, infill: 20, speed: 60, temp: 200 };
let printState = { running: false, progress: 0, startTime: 0 };

// 模型形狀（簡化 2D 投影 + 高度）
// shellFrac＝外殼（外牆＋頂底層）佔模型體積的比例，不受填充率影響；各模型不同：
//   實心方塊／圓柱：外牆 0.8 mm、頂底約 1 mm → 約 15%；Benchy 是薄壁船體，外殼佔一半以上
const MODELS = {
  cube: { name: '立方體', width: 30, height: 30, layers: 150, volumeFactor: 1, shellFrac: 0.16, color: '#06B6D4', shape: 'rect' },
  cylinder: { name: '圓柱', width: 30, height: 40, layers: 200, volumeFactor: 0.785, shellFrac: 0.15, color: '#10B981', shape: 'circle' },
  // Benchy 是 60×31×48 mm 的船，不是方底；用 width² 會把體積灌大約 5 倍
  // （原本顯示 61 g，實際 0.2mm/20% 約 11-13 g）。depth 與實心佔比改用實測值。
  benchy: { name: '3D Benchy', width: 60, depth: 31, height: 48, layers: 240, volumeFactor: 0.174, shellFrac: 0.55, color: '#8B5CF6', shape: 'boat' },
  vase: { name: '花瓶', width: 40, height: 80, layers: 400, volumeFactor: 0.5, color: '#EC4899', shape: 'vase' },
};

function recalcEstimates() {
  const m = MODELS[params.model];
  // 計算層數 (height in mm / layer thickness)
  const layers = Math.round(m.height / params.layer);
  // 總體積 (cm³) = w*h*model factor / 1000
  const totalVolume = m.width * (m.depth || m.width) * m.height * m.volumeFactor / 1000;
  // 有效體積（實際擠出的塑膠）：外殼不受填充影響 + 內部依填充率
  // Benchy 0.2 mm／20%：15.53 cm³ × (0.55 + 0.45×0.2) × 1.24 ≈ 12.3 g（實際約 11–13 g；原本一律用殼 30% 只算出 8.5 g）
  const shell = m.shellFrac != null ? m.shellFrac : 0.3;
  const effVolume = totalVolume * (shell + (1 - shell) * params.infill / 100);
  // 重量 = 有效體積 × PLA 密度 1.24 g/cm³（Prusament TDS）
  const weight = effVolume * 1.24;
  // 時間估算（分鐘）：擠出體積 ÷ 每秒擠出量（層高 × 線寬 0.4 mm × 速度），再乘上空移、加減速的經驗係數
  // 係數 2.6 讓 0.2mm/20%/60mm/s 的 Benchy 約 1.5 小時；層越薄、速度越慢、填充越多 → 時間越長
  // （原本用「層數 × 寬度」估，30 mm 方塊會算成 2 時 42 分，比 Benchy 還多 80%）
  const LINE_W = 0.4, TIME_K = 2.6;
  const time = effVolume * 1000 / (params.layer * LINE_W * params.speed) / 60 * TIME_K;
  // 列印溫度：本模擬以 PLA 計算（重量也用 PLA 密度），PLA 適溫約 190–220°C，偏離就扣品質分
  const TEMP_OK = [190, 220];
  const tempDev = params.temp < TEMP_OK[0] ? TEMP_OK[0] - params.temp : params.temp > TEMP_OK[1] ? params.temp - TEMP_OK[1] : 0;
  const tempPenalty = Math.min(40, tempDev * 2);
  // 外觀品質評分（層高 + 速度 + 溫度）；填充率影響的是強度與重量，不影響外表面，另列「強度」
  const quality = Math.max(0, Math.min(100, 100 - (params.layer - 0.1) * 200 - (params.speed - 50) * 0.5 - tempPenalty));
  const strength = params.infill >= 60 ? '高' : params.infill >= 15 ? '中' : '低';
  const strEl = document.getElementById('e-strength');
  if (strEl) strEl.textContent = `${strength}（填充 ${params.infill}%）`;
  const tempNote = document.getElementById('e-temp-note');
  if (tempNote) {
    tempNote.textContent = params.temp < TEMP_OK[0] ? '⚠️ PLA 溫度過低：容易擠出不足、層間黏不牢'
      : params.temp > TEMP_OK[1] ? '⚠️ PLA 溫度過高：容易牽絲、表面粗糙、懸空處下垂'
      : '✓ PLA 適溫（約 190–220°C）';
    tempNote.style.color = tempDev ? '#b45309' : '#16a34a';
  }

  document.getElementById('e-layers').textContent = layers + ' 層';
  document.getElementById('e-weight').textContent = weight.toFixed(1) + ' g';
  const totalMin = Math.round(time);
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  document.getElementById('e-time').textContent = hours > 0 ? `${hours} 時 ${mins} 分` : `${mins} 分`;
  const qualityEmoji = quality > 80 ? '⭐⭐⭐ 細緻' : quality > 60 ? '⭐⭐ 標準' : quality > 40 ? '⭐ 粗糙' : '⚠️ 過粗';
  document.getElementById('e-quality').textContent = qualityEmoji;
}

// === 滑桿 ===
['layer', 'infill', 'speed', 'temp'].forEach(key => {
  const slider = document.getElementById('s-' + key);
  const display = document.getElementById('v-' + key);
  slider.addEventListener('input', () => {
    params[key] = parseFloat(slider.value);
    if (key === 'layer') display.textContent = params[key].toFixed(2) + ' mm';
    else if (key === 'infill') display.textContent = params[key] + '%';
    else if (key === 'speed') display.textContent = params[key] + ' mm/s';
    else if (key === 'temp') display.textContent = params[key] + '°C';
    recalcEstimates();
  });
});
document.getElementById('model').addEventListener('change', e => {
  params.model = e.target.value;
  recalcEstimates();
});

// === 繪製 ===
function draw() {
  ctx.clearRect(0, 0, W, H);
  // 背景：3D 印表機列印視角
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1e293b');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 列印床（紅色長方形）
  const bedY = H - 100;
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(80, bedY, W - 160, 30);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(80, bedY, W - 160, 6);
  ctx.fillStyle = '#fef2f2';
  ctx.font = 'bold 11px Inter';
  ctx.textAlign = 'center';
  // 本模擬固定以 PLA 計算（重量用 PLA 密度、適溫 190–220°C 以外扣品質分），熱床也固定 PLA 的 60°C；
  // 原本依噴頭溫度改成 PETG 85°C／ABS 100°C，會和右側「PLA 溫度過高」同時出現、互相矛盾
  const bedTemp = params.temp >= 180 ? 60 : 25;
  ctx.fillText(`HEATED BED ${bedTemp}°C`, W / 2, bedY + 22);

  // 模型輪廓 + 切片層
  drawModel();

  // X 軸與噴頭
  drawPrinter();

  // HUD
  drawHUD();
}

function drawModel() {
  const m = MODELS[params.model];
  const cx = W / 2;
  const baseY = H - 100;
  // 縮放（顯示在畫面中合理大小）
  const scale = 4;
  const w = m.width * scale;
  const h = m.height * scale;
  const left = cx - w / 2;
  const top = baseY - h;

  // 計算列印進度的層
  const totalLayers = Math.round(m.height / params.layer);
  const visibleLayers = printState.running ? Math.floor(totalLayers * printState.progress) : totalLayers;
  const layerH = h / totalLayers;
  // 2026-09-28 教師決定 Q40：尚未開始列印時，改用半透明＋虛線外框表示「切片預覽」，
  // 避免學生以為成品已經印好；按下開始後才從第一層實心長起。
  const preview = !printState.running && printState.progress < 1;
  const outline = [];  // 預覽外框：記錄每層左右邊界

  // 繪製每層（從下往上）
  if (preview) { ctx.save(); ctx.globalAlpha = 0.22; }
  for (let i = 0; i < visibleLayers; i++) {
    const layerY = baseY - (i + 1) * layerH;
    const ratio = i / totalLayers;
    // 形狀
    let layerLeft = left, layerW = w;
    if (m.shape === 'circle') {
      // 圓柱不變
    } else if (m.shape === 'vase') {
      // 花瓶：中間粗，上下細
      const profile = 0.6 + 0.5 * Math.sin(ratio * Math.PI);
      layerW = w * profile;
      layerLeft = cx - layerW / 2;
    } else if (m.shape === 'boat') {
      // 船：底部寬上部窄
      const profile = ratio < 0.5 ? 1 : 1 - (ratio - 0.5) * 0.7;
      layerW = w * profile;
      layerLeft = cx - layerW / 2;
    }
    outline.push([layerLeft, layerLeft + layerW, layerY]);
    // 顏色：略有層感
    const alpha = 0.85 + (i % 2) * 0.1;
    ctx.fillStyle = m.color + (Math.floor(alpha * 255).toString(16).padStart(2, '0'));
    if (m.shape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(cx, layerY + layerH / 2, w / 2, layerH * .7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(layerLeft, layerY, layerW, layerH + 0.5);
    }
    // 層分界線
    if (params.layer > 0.15) {
      ctx.strokeStyle = 'rgba(0,0,0,.2)';
      ctx.lineWidth = .5;
      ctx.beginPath();
      ctx.moveTo(layerLeft, layerY);
      ctx.lineTo(layerLeft + layerW, layerY);
      ctx.stroke();
    }
  }

  if (preview) {
    ctx.restore();
    // 虛線外框（線框預覽）
    if (outline.length) {
      ctx.save();
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(outline[0][0], baseY);
      outline.forEach(([l, , y]) => ctx.lineTo(l, y));
      for (let k = outline.length - 1; k >= 0; k--) ctx.lineTo(outline[k][1], outline[k][2]);
      ctx.lineTo(outline[0][1], baseY);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('切片預覽（尚未列印）', cx, top - 12);
      ctx.restore();
    }
    return;
  }

  // 填充紋理（內部）
  if (visibleLayers > 5 && params.infill > 0 && params.infill < 100) {
    // 只畫在已印出的外殼輪廓內（用上面記錄的每層左右邊界裁切），斜線不會穿出模型
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(outline[0][0], baseY);
    outline.forEach(([l, , y]) => ctx.lineTo(l, y));
    for (let k = outline.length - 1; k >= 0; k--) ctx.lineTo(outline[k][1], outline[k][2]);
    ctx.lineTo(outline[0][1], baseY);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = `rgba(255,255,255,${params.infill / 200})`;
    ctx.lineWidth = .5;
    const step = Math.max(8, 30 - params.infill / 4);
    const visibleH = visibleLayers * layerH;
    for (let x = left; x < left + w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x + visibleH, baseY - visibleH);
      ctx.stroke();
    }
    for (let x = left; x < left + w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x - visibleH, baseY - visibleH);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 正在列印的層（高亮）
  if (printState.running && visibleLayers < totalLayers) {
    const currentY = baseY - (visibleLayers + 1) * layerH;
    ctx.fillStyle = '#fbbf24';
    if (m.shape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(cx, currentY + layerH / 2, w / 2, layerH * .8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 2026-10 審查：花瓶、小船每層寬度不同，高亮層要用該層的實際寬度，不能用最大外框
      const ratio = visibleLayers / totalLayers;
      const profile = m.shape === 'vase' ? 0.6 + 0.5 * Math.sin(ratio * Math.PI)
        : m.shape === 'boat' ? (ratio < 0.5 ? 1 : 1 - (ratio - 0.5) * 0.7) : 1;
      ctx.fillRect(cx - w * profile / 2, currentY, w * profile, layerH + 1);
    }
    // 閃爍光暈
    const glow = ctx.createRadialGradient(cx, currentY, 0, cx, currentY, 60);
    glow.addColorStop(0, 'rgba(251,191,36,.5)');
    glow.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 80, currentY - 20, 160, 30);
  }
}

function drawPrinter() {
  // X 軸框架（橫桿）
  // 2026-10 審查：噴頭總成從橫桿往下 54 px 才到噴嘴尖端；原本沒扣，噴嘴一開始就插進熱床、全程在模型裡拖行。
  // 改成噴嘴尖端＝目前列印層的頂面（熱床面 H-100 往上「模型高度 × 進度」）
  const armY = printState.running ? H - 100 - 54 - (MODELS[params.model].height * 4 * printState.progress) - 2 : 80;
  ctx.fillStyle = '#475569';
  ctx.fillRect(60, armY, W - 120, 8);
  // 噴頭
  const m = MODELS[params.model];
  const time = performance.now() / 100;
  const noseX = printState.running ? W / 2 + Math.sin(time / 5) * (m.width * 2) : W / 2;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(noseX - 18, armY + 8, 36, 36);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(noseX - 16, armY + 12, 32, 12);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9px Inter';
  ctx.textAlign = 'center';
  ctx.fillText(params.temp + '°C', noseX, armY + 21);
  // 噴嘴
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(noseX - 5, armY + 44);
  ctx.lineTo(noseX + 5, armY + 44);
  ctx.lineTo(noseX, armY + 54);
  ctx.closePath();
  ctx.fill();
  // 列印中的線材
  if (printState.running) {
    ctx.strokeStyle = MODELS[params.model].color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(noseX, armY + 54);
    ctx.lineTo(noseX, armY + 54 + 4);
    ctx.stroke();
  }
}

function drawHUD() {
  // 進度條（頂部）
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(0, 0, W, 38);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Inter';
  ctx.textAlign = 'left';
  if (printState.running) {
    ctx.fillText(`▶ PRINTING ${MODELS[params.model].name} ${Math.round(printState.progress * 100)}%`, 16, 25);
  } else if (printState.progress >= 1) {
    ctx.fillText(`✓ COMPLETE`, 16, 25);
  } else {
    ctx.fillText(`READY ${MODELS[params.model].name}`, 16, 25);
  }
  // 進度條
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(W - 220, 12, 200, 14);
  ctx.fillStyle = '#06B6D4';
  ctx.fillRect(W - 220, 12, 200 * printState.progress, 14);
}

function loop() {
  if (document.hidden) { window.__rafPaused = true; return; }
  if (printState.running) {
    // 列印速度依速度參數
    const m = MODELS[params.model];
    const totalTimeMs = (m.height / params.layer) * (60 / params.speed) * 200;
    const elapsed = performance.now() - printState.startTime;
    printState.progress = Math.min(1, elapsed / totalTimeMs);
    if (printState.progress >= 1) {
      printState.running = false;
      lockSlicing(false);
      if (typeof SoundFX !== 'undefined') SoundFX.win();
      const PK = 'printer3d_progress_v1';
      let p; try { p = JSON.parse(localStorage.getItem(PK)) || {}; } catch { p = {}; }
      p.module4 = true;
      p.module4_levels = p.module4_levels || {};
      p.module4_levels[params.model] = 3;
      localStorage.setItem(PK, JSON.stringify(p));
      showToast('🎉 列印完成！', 'good');
    }
  }
  draw();
  requestAnimationFrame(loop);
}

// 列印中不能改切片參數（實機也是切片完才列印）；改了總時間會變，進度會跳動
function lockSlicing(locked) {
  ['s-layer', 's-infill', 's-speed', 'model'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.disabled = locked;
  });
}

document.getElementById('btn-print').onclick = () => {
  if (printState.running) return;
  lockSlicing(true);
  printState.running = true;
  printState.progress = 0;
  printState.startTime = performance.now();
  if (typeof SoundFX !== 'undefined') SoundFX.click();
};
document.getElementById('btn-reset').onclick = () => {
  printState.running = false;
  lockSlicing(false);
  printState.progress = 0;
};

recalcEstimates();
loop();
// 分頁切到背景時 rAF 自動停止，切回來再續跑（省電，教室平板友善）
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && window.__rafPaused) { window.__rafPaused = false; loop(); }
});