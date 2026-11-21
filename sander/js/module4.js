// 砂磨機 模組 4：粒度與表面模擬
const PK = 'sander_progress_v1';
function loadP() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } }
function saveP(p) { localStorage.setItem(PK, JSON.stringify(p)); }

const GRITS = [60, 80, 120, 180, 240, 320];
// 每粒度對應的 Ra 值（μm，估算）
const GRIT_RA = { 60: 15, 80: 10, 120: 6, 180: 3, 240: 1.5, 320: 0.8 };
const MATERIALS = {
  softwood: { name: '軟木', color: '#fde68a', burnColor: '#451a03', hardness: 1, idealGrit: [80, 180] },
  hardwood: { name: '硬木', color: '#d4a373', burnColor: '#1c0f02', hardness: 1.8, idealGrit: [120, 240] },
  // 2026-11-15：塑膠建議範圍改成和模組 5「塑膠熔融」的預防方法一致（較粗粒度 120–180 短時間磨；太細容易積熱）
  plastic: { name: '塑膠', color: '#67e8f9', burnColor: '#0c4a6e', hardness: 1.2, idealGrit: [120, 180] },
  aluminum: { name: '鋁', color: '#cbd5e1', burnColor: '#475569', hardness: 2.5, idealGrit: [180, 320] },
};

const cv = document.getElementById('sander-canvas');
const ctx = cv.getContext('2d');
const W = cv.width, H = cv.height;
const $ = id => document.getElementById(id);
const els = {
  mat: $('material'), grit: $('s-grit'), feed: $('s-feed'), time: $('s-time'),
  vGrit: $('v-grit'), vFeed: $('v-feed'), vTime: $('v-time'),
  eRemove: $('e-remove'), eRa: $('e-ra'), eHeat: $('e-heat'), eNext: $('e-next'),
  verdict: $('verdict'),
  start: $('btn-sand'), reset: $('btn-reset'),
};

const FEED_LABELS = ['', '極慢', '慢', '中', '快', '極快'];
let state = {
  sanding: false,
  beltOffset: 0,
  workpieceX: 200,
  dust: [],
  smoke: [],
  surface: 1.0, // 0 = smooth, 1 = rough
  burned: false,
  startTime: 0,
};

function calc() {
  const m = MATERIALS[els.mat.value];
  const gi = parseInt(els.grit.value);
  const grit = GRITS[gi];
  const feed = parseInt(els.feed.value);
  const time = parseInt(els.time.value);
  const baseRa = GRIT_RA[grit];
  const ra = baseRa.toFixed(1);
  // 去料量（教學模擬值，mm）：粗粒度 × 接觸時間 ×（6 − 進料檔位）（2026-10 審查：原本乘進料速度，變成越快去料越多；進料越快同一處接觸砂帶越短、去料越少。範圍仍是 0–1 mm，中速時數值不變）
  const remove = Math.round((1 / (gi + 1)) * time * (6 - feed) * 2) / 100;
  // 過熱：時間長 + 進料慢 + 硬材料
  const heatScore = (time / 5) * (1 / (feed / 3)) * m.hardness;
  const heatLabel = heatScore < 0.7 ? '低' : heatScore < 1.3 ? '中' : heatScore < 2.0 ? '高' : '極高';
  // 下一級粒度建議
  // 2026-11-15：已到這個材料建議範圍的最細一級就不再建議下一級（原本建議了，照做卻被判「太細」）
  let nextGrit = '已是最細';
  // 2026-11-21 三輪檢查：已經超過建議上限（例如軟木用 240／320 號）時不再說「已到最細的 180 號」，改建議換回上限，和下方「太細」判定一致
  if (grit > m.idealGrit[1]) nextGrit = `已超過${m.name}建議範圍（最細 ${m.idealGrit[1]} 號），換回 ${m.idealGrit[1]} 號即可`;
  else if (grit === m.idealGrit[1]) nextGrit = `已到${m.name}建議範圍最細的 ${m.idealGrit[1]} 號，不必再換更細的`;
  else if (gi < GRITS.length - 1) nextGrit = `下一級用 ${GRITS[gi + 1]} 號`;
  return { m, grit, gi, feed, time, ra, remove, heatScore, heatLabel, nextGrit };
}

function updateValueDisplays() {
  els.vGrit.textContent = `${GRITS[els.grit.value]} 號`;
  els.vFeed.textContent = FEED_LABELS[parseInt(els.feed.value)];
  els.vTime.textContent = `${els.time.value} 秒`;
  document.querySelectorAll('.grit-cell').forEach(c => c.classList.toggle('active', parseInt(c.dataset.g) === parseInt(els.grit.value)));
}
function updateEstimates() {
  const r = calc();
  // 2026-11 審查：320 號、極快、1 秒會四捨五入成「約 0.00 mm」，看起來像完全沒磨到
  els.eRemove.textContent = r.remove > 0 ? `約 ${r.remove.toFixed(2)} mm` : '不到 0.01 mm';
  els.eRa.textContent = `${r.ra} μm`;
  els.eHeat.textContent = r.heatLabel;
  els.eHeat.style.color = r.heatLabel === '低' ? '#22c55e' : r.heatLabel === '中' ? '#eab308' : '#dc2626';
  els.eNext.textContent = r.nextGrit;
}

function drawScene() {
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, W, H);
  const r = calc();

  // 砂帶與滾輪
  // 2026-11 修正：砂帶是一條封閉環帶，繞在兩個滾輪「外側」——上段切於兩輪頂、下段切於兩輪底、
  // 兩端包住滾輪外半圈；原本畫成兩條直線夾在滾輪裡面（滾輪上下凸出砂帶）是錯的。
  const beltY = 220;
  const beltT = 12;                 // 砂帶厚度
  const outerR = 60;                // 砂帶外緣半徑：上段磨削面在 y = beltY - outerR = 160（工件底面）
  const wheelR = outerR - beltT;    // 滾輪半徑 48，砂帶貼在外圍
  const midR = wheelR + beltT / 2;  // 砂帶中心線半徑
  const xL = 150, xR = 610;
  // 滾輪
  [xL, xR].forEach(cx => {
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.arc(cx, beltY, wheelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, beltY, 12, 0, Math.PI * 2);
    ctx.fill();
  });
  // 壓板（金屬灰，在兩滾輪之間、緊貼砂帶上段「背面」托住砂帶；磨削面朝上給工件）
  ctx.fillStyle = '#334155';
  ctx.fillRect(xL + wheelR + 4, beltY - wheelR, (xR - xL) - 2 * (wheelR + 4), 8);
  // 砂帶（封閉環：上段 → 右輪外半圈 → 下段 → 左輪外半圈）
  const gritSize = 4 - r.gi * 0.5;
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = beltT;
  ctx.beginPath();
  ctx.moveTo(xL, beltY - midR);
  ctx.lineTo(xR, beltY - midR);
  ctx.arc(xR, beltY, midR, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(xL, beltY + midR);
  ctx.arc(xL, beltY, midR, Math.PI / 2, Math.PI * 3 / 2);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 1;
  // 砂粒紋理（移動：上段往右、下段往左，整條環帶同向循環）
  // 砂帶線速度由馬達決定、固定不變（進料速度只影響工件移動）；用經過時間換算，60／120Hz 螢幕一樣快（約 240 px/s）
  if (state.sanding) state.beltOffset = (Date.now() * 0.24) % 14;
  ctx.fillStyle = '#451a03';
  for (let x = xL + state.beltOffset; x < xR; x += 14) {
    ctx.beginPath();
    ctx.arc(x, beltY - midR, gritSize, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let x = xR - state.beltOffset; x > xL; x -= 14) {
    ctx.beginPath();
    ctx.arc(x, beltY + midR, gritSize, 0, Math.PI * 2);
    ctx.fill();
  }

  // 工件
  const wpX = state.workpieceX;
  const wpY = beltY - outerR - 20; // 工件底面貼在砂帶上段（外緣 y=160）
  // 後方靠板（2026-10 審查：原本畫成懸在工件上方的長條；靠板在砂帶後方、從台面立起，工件靠著它，所以畫在工件後面）
  ctx.fillStyle = 'rgba(91,33,182,.55)';
  ctx.fillRect(150, wpY - 14, 460, beltY - outerR - (wpY - 14));
  ctx.fillStyle = '#ede9fe'; ctx.font = '700 11px Noto Sans TC, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('後方靠板', 156, wpY - 2);
  ctx.fillStyle = state.burned ? r.m.burnColor : r.m.color;
  ctx.fillRect(wpX, wpY, 100, 20);
  // 工件表面紋理（粗糙感）
  ctx.strokeStyle = `rgba(0,0,0,${state.surface * 0.5})`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(wpX + i * 18, wpY + 2 + Math.sin(i) * state.surface * 3);
    ctx.lineTo(wpX + i * 18, wpY + 18 + Math.cos(i) * state.surface * 3);
    ctx.stroke();
  }


  // 粉塵粒子
  state.dust.forEach(d => {
    ctx.fillStyle = `rgba(146,64,14,${d.alpha})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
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
  ctx.fillStyle = '#A78BFA';
  ctx.font = '700 13px Inter';
  ctx.textAlign = 'left';
  ctx.fillText(`${r.m.name} · ${r.grit} 號 · ${FEED_LABELS[r.feed]}速 · ${r.time}s · Ra ${r.ra}μm`, 14, 32);
}

function tickSim() {
  if (!state.sanding) return;
  const r = calc();
  // 2026-11 審查：累加一律用實際經過時間（60Hz 與 120Hz 螢幕結果相同）；f＝相當於幾個 60Hz 畫格
  const now = Date.now();
  const dt = Math.min(0.1, Math.max(0, (now - (state.lastTick || now)) / 1000));
  state.lastTick = now;
  const f = dt * 60;
  // 工件移動：依進料速度在砂帶上來回推，磨滿滑桿設定的接觸時間才結束
  // （原本單向走到底就結束，快速進料 2.7～4.4 秒就跑出砂帶，但判定仍照滑桿的接觸時間算）
  state.workpieceX += state.dir * r.feed * 0.4 * f;
  if (state.workpieceX > 500) { state.workpieceX = 500; state.dir = -1; }
  if (state.workpieceX < 160) { state.workpieceX = 160; state.dir = 1; }
  // 表面紋理：往「這個粒度磨得出來的粗糙度」靠近（60 號停在最粗、320 號最細），和畫面顯示的 Ra 同方向
  // （原本用 1/(粒度序+1) 當變平滑的速度，結果 60 號 3 秒就磨平、320 號還很粗，和 Ra 相反）
  const target = GRIT_RA[r.grit] / GRIT_RA[60];
  state.surface += (target - state.surface) * (1 - Math.exp(-2 * dt));
  // 產生粉塵
  if (Math.random() < 0.5) {
    state.dust.push({
      x: state.workpieceX + Math.random() * 100,
      y: 220 - 60,
      r: 1.5 + Math.random() * 2,
      vy: -1 - Math.random() * 2,
      vx: (Math.random() - 0.5) * 3,
      alpha: 0.7,
    });
  }
  // 過熱
  if (r.heatScore > 1.3 && Math.random() < (r.heatScore - 1) * 0.3 * f) {
    state.smoke.push({
      x: state.workpieceX + 50,
      y: 220 - 60 - 25,
      r: 4 + Math.random() * 4,
      alpha: 0.7,
      vy: -0.8,
    });
  }
  // 燒焦機率與原本 60Hz 時相同（冒煙機率 × 0.05），改成依經過時間換算
  if (r.heatScore > 1.8 && Math.random() < (r.heatScore - 1) * 0.3 * 0.05 * f) state.burned = true;
  // 粒子更新
  state.dust = state.dust.filter(d => { d.x += d.vx; d.y += d.vy; d.alpha -= 0.015; return d.alpha > 0; });
  state.smoke = state.smoke.filter(s => { s.y += s.vy; s.r += 0.2; s.alpha -= 0.012; return s.alpha > 0; });

  // 結束條件
  if ((now - state.startTime) / 1000 >= r.time) {
    state.sanding = false;
    showResult();
  }
}

function showResult() {
  const r = calc();
  let level = 'good', msg = '';
  const HOT = { softwood: '木材表面會燒焦變黑', hardwood: '木材表面會燒焦變黑', plastic: '塑膠會軟化、熔融並黏在砂帶上', aluminum: '鋁會變得很燙、碎屑黏在砂帶上' };
  // 燒毀時的說法依材料：只有木材是「焦黑」，塑膠是熔融黏帶、鋁是發燙黏屑（與上面 HOT 同義）
  const BURNT = { softwood: '工件焦黑！', hardwood: '工件焦黑！', plastic: '塑膠工件軟化熔融、黏在砂帶上！', aluminum: '鋁件過燙、碎屑黏在砂帶上！' };
  if (state.burned) {
    level = 'bad';
    msg = `❌ ${BURNT[els.mat.value] || '工件過熱受損！'}接觸時間太長 / 進料太慢，表面已${els.mat.value === 'softwood' || els.mat.value === 'hardwood' ? '燒毀' : '受損'}無法救。應該${r.feed < 3 ? '加快進料' : '縮短接觸時間'}。`;
  } else if (r.heatScore >= 1.3) {
    // 與估算欄「過熱風險：高」（≥1.3）及冒煙門檻一致：畫面冒煙、標紅就判過熱
    level = 'bad';
    msg = `⚠ 過熱嚴重（本模擬的簡化估算）：實際操作時${HOT[els.mat.value] || '工件會過熱受損'}。降低接觸時間或加快進料。`;
  } else if (r.grit < r.m.idealGrit[0] || r.grit > r.m.idealGrit[1]) {
    // 直接用粒度號數和這個材料的建議範圍比較
    level = 'warn';
    msg = `⚠ 粒度不在${r.m.name}的建議範圍（${r.m.idealGrit[0]}–${r.m.idealGrit[1]} 號）：${r.grit < r.m.idealGrit[0] ? '太粗、表面留深紋' : (els.mat.value === 'plastic' ? '太細、容易積熱熔融' : '太細、磨削效率低')}。表面 Ra = ${r.ra}μm。`;
  } else if (r.heatScore < 0.7) {
    // 「完美」只給過熱風險「低」（<0.7）；「中」落到下面的「可接受但不理想」
    level = 'good';
    msg = `✓ 砂磨完美！表面 Ra = ${r.ra}μm，過熱風險${r.heatLabel}。建議下一步：${r.nextGrit}。`;
    const prog = loadP();
    prog.module4 = true;
    saveP(prog);
    if (typeof SoundFX !== 'undefined') SoundFX.win();
  } else {
    level = 'warn';
    msg = `⚠ 可接受但不理想。表面 Ra = ${r.ra}μm。建議：${r.nextGrit}。`;
  }
  // 2026-10 審查：選鋁時提醒，木工砂磨機多接木屑集塵，能不能磨金屬要依機台說明書與學校規定
  if (els.mat.value === 'aluminum') msg += '　⚠ 砂磨金屬會產生很燙的碎屑；接木屑集塵的木工砂磨機能不能磨金屬，要依機台說明書與學校實習工場規定，先問老師。';
  els.verdict.className = 'verdict ' + level;
  els.verdict.textContent = msg;
}

function loop() {
  if (document.hidden) { window.__rafPaused = true; return; }
  tickSim();
  drawScene();
  requestAnimationFrame(loop);
}

function startSand() {
  state.sanding = true;
  state.dir = 1;
  state.lastTick = Date.now();
  state.workpieceX = 180;
  state.surface = 1.0;
  state.burned = false;
  state.dust = [];
  state.smoke = [];
  state.startTime = Date.now();
  els.verdict.className = 'verdict warn';
  els.verdict.textContent = '⚙ 砂磨中...';
  if (typeof SoundFX !== 'undefined') SoundFX.pop();
}
function resetSim() {
  state.sanding = false;
  state.workpieceX = 200;
  state.surface = 1.0;
  state.burned = false;
  state.dust = [];
  state.smoke = [];
  els.verdict.className = 'verdict warn';
  els.verdict.textContent = '點「開始砂磨」看結果';
}

['mat', 'grit', 'feed', 'time'].forEach(k => els[k].addEventListener('input', () => { updateValueDisplays(); updateEstimates(); }));
document.querySelectorAll('.grit-cell').forEach(c => c.addEventListener('click', () => {
  els.grit.value = c.dataset.g;
  updateValueDisplays(); updateEstimates();
}));
els.start.addEventListener('click', startSand);
els.reset.addEventListener('click', resetSim);

updateValueDisplays();
updateEstimates();
resetSim();
loop();
// 分頁切到背景時 rAF 自動停止，切回來再續跑（省電，教室平板友善）
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && window.__rafPaused) { window.__rafPaused = false; loop(); }
});