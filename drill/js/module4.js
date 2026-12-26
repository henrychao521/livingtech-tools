// 手電鑽 模組 4：鑽孔參數模擬
const PK = 'drill_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }

// 材料屬性
// vc：這個材料在手電鑽上合適的切削速度區間（m/min，Vc = π × 直徑 × 轉速 ÷ 1000）
//     數值配合模組 1、2 教的轉速：木材小孔 800–1500 RPM、硬木大孔 300–600 RPM、金屬 400–800 RPM
const MATERIALS = {
  wood: { name: '軟木', color: '#a16207', dust: '#92400e', vc: [10, 45], idealBit: 'wood', hardness: 1, dustType: 'curl' },
  hardwood: { name: '硬木', color: '#78350f', dust: '#451a03', vc: [8, 30], idealBit: 'wood', hardness: 2, dustType: 'curl' },
  plastic: { name: '塑膠', color: '#0891b2', dust: '#67e8f9', vc: [8, 25], idealBit: 'hss', hardness: 1.5, dustType: 'strip' },
  aluminum: { name: '鋁', color: '#cbd5e1', dust: '#94a3b8', vc: [10, 40], idealBit: 'hss', hardness: 2.5, dustType: 'spiral', metal: true },
  steel: { name: '不鏽鋼', color: '#475569', dust: '#94a3b8', vc: [4, 16], idealBit: 'hss', hardness: 4, dustType: 'spiral', metal: true },
};
const BIT_NAMES = { wood: '木工螺旋', hss: 'HSS 高速鋼', masonry: '磚石碳化鎢' };

const cv = document.getElementById('drill-canvas');
const ctx = cv.getContext('2d');
const W = cv.width, H = cv.height;

const $ = id => document.getElementById(id);

const els = {
  mat: $('material'), bit: $('bit-type'), dia: $('s-dia'), rpm: $('s-rpm'), feed: $('s-feed'), torque: $('s-torque'),
  vDia: $('v-dia'), vRpm: $('v-rpm'), vFeed: $('v-feed'), vTorque: $('v-torque'),
  eMatch: $('e-match'), eCut: $('e-cut'), eHeat: $('e-heat'), eBias: $('e-bias'),
  verdict: $('verdict'),
  start: $('btn-drill'), reset: $('btn-reset'),
};

const FEED_LABEL = ['', '極輕', '輕', '中', '重', '極重'];

let state = {
  drilling: false,
  holeDepth: 0,
  bitY: 100,
  chips: [],
  smoke: [],
  startTime: 0,
};

function readParams() {
  const m = MATERIALS[els.mat.value];
  const b = els.bit.value;
  const dia = parseFloat(els.dia.value);
  const rpm = parseInt(els.rpm.value);
  const feed = parseInt(els.feed.value);
  const torque = parseInt(els.torque.value);
  // 適配性
  let match = 'OK';
  if (b !== m.idealBit) {
    if (m.metal && b === 'wood') match = '✗ 木工鑽鑽金屬會崩刃';
    else if (b === 'wood') match = '⚠ 木工鑽鑽塑膠，孔緣容易崩裂，建議改用 HSS';  // 2026-10 審查：塑膠不是金屬，不該判成崩刃
    else if (m.idealBit === 'wood' && b === 'hss') match = '⚠ 可用但效率差';
    else if (b === 'masonry' && m.idealBit !== 'masonry') match = '✗ 磚石鑽不適合此材料';
    else match = '⚠ 不理想';
  }
  // 切削速度 Vc（m/min）＝ π × 直徑(mm) × 轉速(RPM) ÷ 1000，依材料各自的合適區間判定
  const vc = Math.PI * dia * rpm / 1000;
  const cutLabel = vc < m.vc[0] ? '太慢' : vc <= m.vc[1] ? '理想' : '太快';
  // 過熱：高 RPM × 硬材料 × 大進刀
  // 2026-11-21 三輪檢查：先四捨五入到 1e-6 再比門檻，避免 1.2000000000000002 這類浮點誤差把剛好等於門檻的組合判成「中」
  // （滑桿 rpm 每格 50、直徑每格 0.5，分數最小間隔約 2.6e-4，四捨五入到 1e-6 不會改變其他組合）
  const heatScore = Math.round((rpm / 2000) * m.hardness * (feed / 3) * (dia / 8) * 1e6) / 1e6;
  // 面板標籤與 showResult() 同一組門檻（>1.2 有點熱→警告、>2 過熱燒孔→失敗；冒煙也從 1.2 起），面板與結果不會互相矛盾
  const heatLabel = heatScore > 2 ? '高' : heatScore > 1.2 ? '中' : '低';
  // 偏鑽：重進刀 + 大直徑為主；起鑽轉速太快鑽頭容易打滑，轉速越高風險越高
  const biasScore = Math.round((0.5 + 0.5 * rpm / 2000) * (feed / 5) * (dia / 13) * 1e6) / 1e6;   // 同上，避免 0.30000000000000004
  // 同上：與 showResult() 的 >0.3 略偏（警告）、>0.5 嚴重偏鑽（失敗）一致
  const biasLabel = biasScore > 0.5 ? '高' : biasScore > 0.3 ? '中' : '低';
  // 離合器：扭力環不在鑽孔模式 時，段位低於這個材料與直徑所需的扭力就會跳脫
  const clutchNeed = Math.min(20, Math.ceil(m.hardness * dia / 1.5));
  const clutchSlip = torque > 0 && torque < clutchNeed;
  return { m, b, dia, rpm, feed, torque, match, vc, cutLabel, heatScore, heatLabel, biasScore, biasLabel, clutchSlip };
}

function updateValueDisplays() {
  els.vDia.textContent = parseFloat(els.dia.value).toFixed(1) + ' mm';
  els.vRpm.textContent = els.rpm.value + ' RPM';
  els.vFeed.textContent = FEED_LABEL[parseInt(els.feed.value)];
  const t = parseInt(els.torque.value);
  els.vTorque.textContent = t === 0 ? '鑽孔模式（鑽頭圖示）' : `第 ${t} 段`;
}

function updateEstimates() {
  const p = readParams();
  // 鑽頭適配（材質配對）與切削速度（RPM×直徑）為「獨立指標」：
  // - 適配 = 鑽頭硬度／齒形是否對材料；可用但效率差時仍可成功，只是耗時與磨損加倍
  // - 切削速度 = π×直徑×轉速 換算 m/min，依材料判定；過快會過熱、過慢效率差
  // 兩者可獨立出現任何組合（如「鑽頭非最佳」+「切削速度理想」=轉速對但鑽頭硬度不對）
  els.eMatch.textContent = p.match;
  els.eMatch.style.color = p.match === 'OK' ? '#22c55e' : p.match.includes('✗') ? '#dc2626' : '#eab308';
  els.eCut.textContent = `${p.cutLabel}（${p.vc.toFixed(0)} m/min）`;
  els.eCut.style.color = p.cutLabel === '理想' ? '#22c55e' : '#eab308';
  els.eHeat.textContent = p.heatLabel;
  els.eHeat.style.color = p.heatLabel === '低' ? '#22c55e' : p.heatLabel === '中' ? '#eab308' : '#dc2626';
  els.eBias.textContent = p.biasLabel;
  els.eBias.style.color = p.biasLabel === '低' ? '#22c55e' : p.biasLabel === '中' ? '#eab308' : '#dc2626';
}

function drawScene() {
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, W, H);
  const p = readParams();

  // 工件
  const wood = { x: W/2 - 220, y: H - 180, w: 440, h: 90 };
  ctx.fillStyle = p.m.color;
  ctx.fillRect(wood.x, wood.y, wood.w, wood.h);
  // 工件紋理
  ctx.strokeStyle = 'rgba(0,0,0,.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(wood.x, wood.y + i * 11 + 5);
    ctx.lineTo(wood.x + wood.w, wood.y + i * 11 + 5);
    ctx.stroke();
  }
  // 工作台
  ctx.fillStyle = '#374151';
  ctx.fillRect(wood.x - 30, wood.y + wood.h, wood.w + 60, 18);
  // 已鑽的孔
  if (state.holeDepth > 0) {
    ctx.fillStyle = '#000';
    const holeR = p.dia * 0.7;   // = 鑽頭畫寬 bitW 的一半：孔徑＝鑽頭直徑
    ctx.beginPath();
    ctx.ellipse(W/2, wood.y + 8, holeR, holeR * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    // 孔的深度（顯示為內部漸層）
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(W/2 - holeR, wood.y + 4, holeR * 2, Math.min(state.holeDepth, wood.h));
  }

  // 鑽頭
  const drillTipY = wood.y + Math.min(state.holeDepth, wood.h);
  const bitW = p.dia * 1.4;
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(W/2 - bitW/2, state.bitY, bitW, drillTipY - state.bitY - 8);
  // 螺旋紋
  // 右旋麻花鑽直立時溝槽呈「/」（左下往右上）；正轉時紋路往柄端（上）移動＝把切屑往上排出
  if (state.drilling) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(W/2 - bitW/2, state.bitY, bitW, drillTipY - 8 - state.bitY);
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    const offset = (Date.now() / 30) % 6;
    for (let i = state.bitY; i < drillTipY - 8 + 6; i += 6) {
      ctx.beginPath();
      ctx.moveTo(W/2 - bitW/2, i + 6 - offset);
      ctx.lineTo(W/2 + bitW/2, i - offset);
      ctx.stroke();
    }
    ctx.restore();
  }
  // 鑽頭尖
  ctx.fillStyle = '#4b5563';
  ctx.beginPath();
  ctx.moveTo(W/2 - bitW/2, drillTipY - 10);
  ctx.lineTo(W/2 + bitW/2, drillTipY - 10);
  ctx.lineTo(W/2, drillTipY);
  ctx.closePath();
  ctx.fill();

  // 夾頭
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(W/2 - 24, state.bitY - 36, 48, 36);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(W/2 - 24, state.bitY - 12, 48, 4); // 夾頭刻紋

  // 手電鑽本體：手槍式造型（直立鑽孔姿勢——馬達殼在夾頭上方、握把向右下斜出、電池在握把端）
  const cx0 = W / 2, y0 = state.bitY - 36;
  // 握把（先畫，疊在機身後面）
  ctx.save();
  ctx.translate(cx0 + 28, y0 - 38);
  ctx.rotate(Math.PI / 8);
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.roundRect(0, -13, 78, 26, 11);
  ctx.fill();
  // 防滑紋
  ctx.fillStyle = '#92400e';
  for (let i = 0; i < 3; i++) ctx.fillRect(24 + i * 13, -9, 5, 18);
  // 扳機（握把前緣下側，食指位置）
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.roundRect(2, 12, 11, 16, 5);
  ctx.fill();
  // 電池包（握把末端）
  ctx.fillStyle = '#1F2937';
  ctx.beginPath();
  ctx.roundRect(66, -18, 38, 36, 5);
  ctx.fill();
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 8px Inter';
  ctx.textAlign = 'center';
  ctx.fillText('18V', 85, 3);
  ctx.restore();
  // 馬達殼（直立，底部接扭力環）
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(cx0 - 32, y0 - 60, 64, 50, 9);
  ctx.fill();
  // 散熱孔
  ctx.fillStyle = '#b45309';
  for (let i = 0; i < 2; i++) ctx.fillRect(cx0 - 20, y0 - 50 + i * 11, 26, 5);
  // 品牌字
  ctx.fillStyle = '#fff7ed';
  ctx.font = '700 8px Inter';
  ctx.textAlign = 'center';
  ctx.fillText('CORDLESS', cx0, y0 - 16);
  // 扭力環（夾頭上方一圈）
  ctx.fillStyle = '#374151';
  ctx.fillRect(cx0 - 28, y0 - 10, 56, 10);
  ctx.fillStyle = '#6b7280';
  for (let i = 0; i < 6; i++) ctx.fillRect(cx0 - 26 + i * 9, y0 - 8, 4, 6);

  // 木屑
  state.chips.forEach(c => {
    ctx.fillStyle = p.m.dust;
    if (p.m.dustType === 'curl') {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(c.x - c.r, c.y - 1, c.r * 2, 2);
    }
  });

  // 過熱煙霧
  state.smoke.forEach(s => {
    ctx.fillStyle = `rgba(150,150,150,${s.alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // 訊息列
  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 14px Inter';
  ctx.textAlign = 'left';
  ctx.fillText(`${p.m.name} · ${BIT_NAMES[p.b]} · ⌀${p.dia.toFixed(1)} mm · ${p.rpm} RPM`, 16, 28);
}

function tickSim() {
  if (!state.drilling) return;
  const p = readParams();
  // 移動鑽頭往下（速度受 feed 與適配性影響）
  const speedFactor = (p.feed / 3) * (p.match === 'OK' ? 1 : p.match.includes('✗') ? 0.2 : 0.6);
  state.bitY += 0.6 * speedFactor;
  state.holeDepth += 0.6 * speedFactor;

  // 產生木屑
  if (Math.random() < 0.4 * speedFactor) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    state.chips.push({
      x: W/2 + dir * (p.dia * 2 + Math.random() * 20),
      y: H - 180 + Math.random() * 10,
      r: 2 + Math.random() * 3,
      vy: -1 - Math.random() * 2,
      vx: dir * (1 + Math.random() * 2),
      life: 60,
    });
  }
  // 過熱煙霧
  if (p.heatScore > 1.2 && Math.random() < (p.heatScore - 1) * 0.3) {
    state.smoke.push({
      x: W/2 + (Math.random() - 0.5) * 20,
      y: H - 175,
      r: 4 + Math.random() * 4,
      alpha: 0.6,
      vy: -0.8,
    });
  }

  // 更新粒子
  state.chips = state.chips.filter(c => { c.x += c.vx; c.y += c.vy; c.vy += 0.1; c.life--; return c.life > 0; });
  state.smoke = state.smoke.filter(s => { s.y += s.vy; s.r += 0.2; s.alpha -= 0.015; return s.alpha > 0; });

  // 扭力環不在鑽孔模式 且段位不夠：鑽頭咬入後離合器跳脫，無法繼續進刀
  if (p.clutchSlip && state.holeDepth >= 15) {
    state.drilling = false;
    showResult();
    return;
  }

  // 鑽穿後停止
  if (state.holeDepth >= 100) {
    state.drilling = false;
    showResult();
  }
}

function showResult() {
  const p = readParams();
  const dur = ((Date.now() - state.startTime) / 1000).toFixed(1);
  let level = 'good', msg = '';
  if (p.match.includes('✗')) {
    level = 'bad';
    msg = `❌ 失敗：${p.match}。鑽頭可能崩刃或無法切入。`;
  } else if (p.clutchSlip) {
    level = 'bad';
    msg = `❌ 離合器跳脫：扭力環第 ${p.torque} 段扭力不夠，鑽頭停在孔裡。鑽孔請把扭力環轉到鑽頭圖示（鑽孔模式）。`;
  } else if (p.heatScore > 2 || p.biasScore > 0.5) {
    level = 'bad';
    const reasons = [];
    if (p.heatScore > 2) reasons.push('過熱燒孔');
    if (p.biasScore > 0.5) reasons.push('嚴重偏鑽');
    msg = `❌ 失敗：${reasons.join('、')}。需要調整轉速或進刀力。`;
  } else if (p.heatScore > 1.2 || p.biasScore > 0.3 || p.match !== 'OK' || p.cutLabel !== '理想' || p.torque > 0) {
    level = 'warn';
    const issues = [];
    if (p.torque > 0) issues.push('扭力環沒轉到鑽頭圖示（鑽孔模式離合器不跳脫）');
    if (p.heatScore > 1.2) issues.push('有點熱');
    if (p.biasScore > 0.3) issues.push('略偏');
    if (p.match !== 'OK') issues.push('鑽頭非最佳');
    // 2026-11-15 三輪檢查：小直徑鑽頭在滑桿最高轉速仍到不了理想切削速度，是物理限制，不再叫學生「轉速太慢」（同鑽床模組 4）
    const atMaxRpm = p.rpm >= (parseInt(els.rpm.max) || 2000);
    if (p.cutLabel === '太慢' && atMaxRpm) issues.push(`已是最高轉速，${p.dia} mm 小鑽頭的切削速度到不了理想範圍是正常的`);
    else if (p.cutLabel !== '理想') issues.push(`轉速${p.cutLabel}`);
    msg = `⚠ 可接受但不理想：${issues.join('、')}。耗時 ${dur} 秒。`;
  } else {
    level = 'good';
    msg = `✓ 完美鑽孔！耗時 ${dur} 秒。轉速、進刀、鑽頭都對。`;
    const prog = loadP();
    prog.module4 = true;
    prog.module4_best = Math.min(prog.module4_best || 999, parseFloat(dur));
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

['mat', 'bit', 'dia', 'rpm', 'feed', 'torque'].forEach(k => els[k].addEventListener('input', () => { updateValueDisplays(); updateEstimates(); }));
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