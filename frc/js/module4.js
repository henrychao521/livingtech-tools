// FRC 模組 4：機器人配置策略模擬
const canvas = document.getElementById('frc-field');
const ctx = canvas.getContext('2d');

const CONFIG = {
  drive: 'tank',
  manip: 'intake-only',
  auto: 'basic',
  end: 'park',
};

// 配置選項的得分加權
const DRIVES = {
  tank: { speed: 3, agility: 2, difficulty: 1, defense: 4, name: 'Tank Drive', emoji: '🚜' },
  // 2026-10 審查：Mecanum 的 45° 滾子側向抓地力低、容易被推走，抗推最弱；Swerve 每輪都是一般輪胎、可鎖成 X 形抗推
  mecanum: { speed: 3.5, agility: 4, difficulty: 2.5, defense: 1.5, name: 'Mecanum', emoji: '↔️' },
  swerve: { speed: 4.5, agility: 5, difficulty: 5, defense: 3.5, name: 'Swerve', emoji: '🌀' },
};
const MANIPS = {
  'intake-only': { teleopScore: 8, autoCap: 5, reliability: 4.5, weight: 1, name: '僅 Intake' },
  arm: { teleopScore: 15, autoCap: 10, reliability: 3.5, weight: 2.5, name: '機械手臂' },
  shooter: { teleopScore: 18, autoCap: 12, reliability: 3, weight: 2, name: '射擊機構' },
  combo: { teleopScore: 25, autoCap: 18, reliability: 2.5, weight: 3.5, name: '手臂+射擊' },
};
const AUTOS = {
  basic: { score: 3, complexity: 1, name: '走出起點' },
  'score-one': { score: 7, complexity: 2.5, name: '單次得分' },
  multi: { score: 17, complexity: 5, name: '多任務 vision' },
};
const ENDS = {
  park: { score: 2, complexity: 1, name: 'Park' },
  climb: { score: 12, complexity: 3, name: '爬桿' },
  harmony: { score: 20, complexity: 5, name: '合作爬' },
};

const PK = 'frc_progress_v1';

// 配置點擊
document.querySelectorAll('.config-option').forEach(opt => {
  opt.addEventListener('click', () => {
    const cat = opt.dataset.cat;
    const id = opt.dataset.id;
    document.querySelectorAll(`.config-option[data-cat="${cat}"]`).forEach(o => o.classList.toggle('selected', o === opt));
    CONFIG[cat] = id;
    if (typeof SoundFX !== 'undefined') SoundFX.click();
    markDone(update());
  });
});

// 得分計算（update 與「升級哪一項加分最多」的建議共用同一套算式）
function calcScore(cfg) {
  const d = DRIVES[cfg.drive];
  const m = MANIPS[cfg.manip];
  const a = AUTOS[cfg.auto];
  const e = ENDS[cfg.end];
  // Teleop 估算：manipulator 得分 * 移動速度因子 * 可靠度
  const teleopMatchCount = m.teleopScore * (d.speed / 4) * (m.reliability / 5);
  // 走出起點（mobility）只靠底盤移動，不受機構上限影響；要得分的自動程式才受機構 autoCap 限制
  const autoScore = cfg.auto === 'basic' ? a.score : Math.min(a.score, m.autoCap * (a.complexity / 5 + 0.3));
  const endScore = e.score;
  // 防守得分 (drive 影響)
  const defenseBonus = d.defense * 1.5;
  return { teleopMatchCount, autoScore, endScore, defenseBonus, total: teleopMatchCount + autoScore + endScore + defenseBonus };
}

// 2026-11 審查：原本固定寫「先升 manipulator > autonomous > drivetrain > endgame」，但照這個計分模型，
// 基準配置單獨升級終局 +10～18 分、機構只 +2.5～4 分，照建議做反而加分最少。改成依模型實算「只改一項時加分最多的是哪一項」。
const CAT_TABLE = { drive: [DRIVES, '底盤'], manip: [MANIPS, '機構'], auto: [AUTOS, '自動期'], end: [ENDS, '終局'] };
function bestUpgrade(cfg) {
  const base = calcScore(cfg).total;
  let best = null;
  Object.keys(CAT_TABLE).forEach(cat => {
    Object.keys(CAT_TABLE[cat][0]).forEach(id => {
      if (id === cfg[cat]) return;
      const gain = calcScore(Object.assign({}, cfg, { [cat]: id })).total - base;
      if (gain > 0.05 && (!best || gain > best.gain)) best = { cat, id, gain, label: CAT_TABLE[cat][1] + '改成「' + CAT_TABLE[cat][0][id].name + '」' };
    });
  });
  return best;
}

function update() {
  const d = DRIVES[CONFIG.drive];
  const m = MANIPS[CONFIG.manip];
  const a = AUTOS[CONFIG.auto];
  const e = ENDS[CONFIG.end];

  const { teleopMatchCount, autoScore, endScore, defenseBonus, total } = calcScore(CONFIG);
  const totalScore = Math.round(total);

  document.getElementById('total-score').textContent = totalScore;

  // 細項顯示
  document.getElementById('score-breakdown').innerHTML = `
    <div class="stat-row"><span>${d.emoji} 操控期得分（機構×底盤速度×可靠度）</span><span class="val">${(teleopMatchCount).toFixed(1)} pts</span></div>
    <div class="stat-row" style="font-size:12px;color:#888"><span>　└ 機構基準分 ${m.teleopScore} × 速度係數 ${(d.speed / 4).toFixed(2)} × 可靠度 ${(m.reliability / 5).toFixed(2)}</span><span></span></div>
    <div class="stat-row"><span>🤖 自動期</span><span class="val">${autoScore.toFixed(1)} pts</span></div>
    <div class="stat-row"><span>🏁 終局</span><span class="val">${endScore} pts</span></div>
    <div class="stat-row"><span>🛡️ 防守加成</span><span class="val">+${defenseBonus.toFixed(1)} pts</span></div>
    <div class="stat-row"><span>⚙️ 設計難度</span><span class="val ${d.difficulty + m.weight + a.complexity > 10 ? 'bad' : d.difficulty + m.weight + a.complexity > 6 ? 'warn' : 'good'}">${(d.difficulty + m.weight + a.complexity).toFixed(1)} / 15</span></div>
    <div class="stat-row"><span>💪 可靠度</span><span class="val ${m.reliability >= 4 ? 'good' : m.reliability >= 3 ? '' : 'bad'}">${m.reliability.toFixed(1)} / 5</span></div>
  `;

  // 建議
  // 2026-10 審查：建議要看目前選了什麼，不能固定一句（已選合作爬或射擊機構時原本仍建議升級成同一項）
  const ORDER_END = ['park', 'climb', 'harmony'];
  const nextEnd = ORDER_END[ORDER_END.indexOf(CONFIG.end) + 1];
  const up = bestUpgrade(CONFIG);
  const upTip = up
    ? `建議：照這個計分模型，目前只改一項時加分最多的是把${up.label}（約 +${up.gain.toFixed(1)} 分）；實際還要一併考量設計難度與可靠度。`
    : '建議：這個計分模型裡已經沒有單獨改一項就能加分的選擇，下一步先提高可靠度。';
  // 2026-11-15 三輪檢查：已選合作爬時原本固定建議「強化自動期或提高可靠度」，但已選多任務自動程式時沒有可強化的選項，
  // 可靠度也不是可調項目；改用和下面同一套「只改一項加分最多」的實算建議
  const endTip = nextEnd
    ? `可考慮把 endgame 升級為${ENDS[nextEnd].name}（+${ENDS[nextEnd].score - e.score} 分）。`
    : 'endgame 已是最高的合作爬。' + (up ? upTip : '');
  let rec = '';
  let recClass = '';
  if (totalScore >= 55) {
    rec = '🏆 <strong>頂級配置！</strong>這套組合預測能在區域賽進入 alliance pick（前 8 強）。但難度高，需要充足時間製造與測試。建議：駕駛員至少 100+ practice match。';
    recClass = 'success';
  } else if (totalScore >= 40) {
    rec = '✅ <strong>穩健配置！</strong>實用度高，適合多數隊伍。在區域賽應能進入中段。' + endTip;
    recClass = 'success';
  } else if (totalScore >= 25) {
    rec = '⚠️ <strong>基本配置！</strong>能比賽但難拿名次。' + upTip;
    recClass = 'warn';
  } else {
    // 2026-11-15 三輪檢查：只有真的選「走出起點＋Park」才說「僅能 mobility + park」，選了爬桿或得分型自動程式時不這樣講
    const onlyBasic = CONFIG.auto === 'basic' && CONFIG.end === 'park';
    rec = '❌ <strong>太基礎了！</strong>' + (onlyBasic ? '這套配置在大部分賽季可能僅能 mobility + park。' : '這套配置總分偏低。') + '至少升級一個項目。' + upTip;
    recClass = 'bad';
  }
  // 額外提醒
  if (CONFIG.drive === 'swerve' && CONFIG.manip === 'combo') {
    rec += '<br><br>⚡ <strong>注意</strong>：Swerve + 全能 manipulator 是頂尖配置但成本可觀（主流 COTS swerve 如 MK4i / MAXSwerve / SDS 約 $500–$700 / module，加馬達與編碼器後一組 $800–$1200；整套 4 個約 $3000–$5000 USD）。確保預算與時間。';
  }
  if (CONFIG.auto === 'multi' && m.reliability < 4) {
    rec += '<br><br>⚠️ <strong>注意</strong>：複雜自動程式 + 低可靠度 manipulator = 自動期失敗率高。建議先穩定 mechanism 再做進階 auto。';
  }
  document.getElementById('recommendation').innerHTML = `<div class="recommendation ${recClass}">${rec}</div>`;

  drawField();
  return totalScore;
}

// 完成模組 4 標記：選過任何一項配置才算；以前開頁先算一次預設配置時就記完成，學生什麼都沒做也會打勾（2026-12-26）
function markDone(score) {
  let p; try { p = JSON.parse(localStorage.getItem(PK)) || {}; } catch { p = {}; }
  p.module4 = true;
  p.module4_score = score;
  localStorage.setItem(PK, JSON.stringify(p));
}

function drawField() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // 場地（俯視）
  // 中線
  ctx.fillStyle = '#2d4f6e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // 紅藍區
  ctx.fillStyle = 'rgba(220,38,38,.15)';
  ctx.fillRect(0, 0, canvas.width / 2, canvas.height);
  ctx.fillStyle = 'rgba(0,102,179,.15)';
  ctx.fillRect(canvas.width / 2, 0, canvas.width / 2, canvas.height);
  // 中線
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  // 起點區
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 60, 70, 280);
  ctx.strokeRect(650, 60, 70, 280);
  // 得分區
  ctx.fillStyle = 'rgba(34,197,94,.3)';
  ctx.fillRect(140, 80, 60, 80);
  ctx.fillRect(140, 240, 60, 80);
  ctx.fillRect(560, 80, 60, 80);
  ctx.fillRect(560, 240, 60, 80);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Inter';
  ctx.textAlign = 'center';
  ctx.fillText('得分區', 170, 130);
  // Game piece（場地中間）
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = '#FF6600';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 80 + i * 60, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // 機器人（依配置畫）
  drawRobot(180, 200, 'red');
  drawRobot(580, 200, 'blue');

  // 標題
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Inter';
  ctx.textAlign = 'left';
  ctx.fillText('紅隊聯盟', 50, 35);
  ctx.textAlign = 'right';
  ctx.fillText('藍隊聯盟', canvas.width - 50, 35);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('Game Piece', canvas.width / 2, 30);

  // 配置標籤
  const d = DRIVES[CONFIG.drive];
  const m = MANIPS[CONFIG.manip];
  ctx.fillStyle = '#fff';
  ctx.font = '12px Inter';
  ctx.textAlign = 'left';
  ctx.fillText(`${d.emoji} ${d.name}`, 130, 380);
  ctx.fillText(`${m.name}`, 230, 380);
}

function drawRobot(x, y, color) {
  // Bumper
  ctx.fillStyle = color === 'red' ? '#dc2626' : '#0066B3';
  ctx.fillRect(x - 28, y - 28, 56, 56);
  // 主體
  ctx.fillStyle = color === 'red' ? '#7f1d1d' : '#004A87';
  ctx.fillRect(x - 22, y - 22, 44, 44);
  // 輪子
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(x - 30, y - 32, 8, 12);
  ctx.fillRect(x + 22, y - 32, 8, 12);
  ctx.fillRect(x - 30, y + 20, 8, 12);
  ctx.fillRect(x + 22, y + 20, 8, 12);
  // 機械手臂依配置（如果有）
  if (CONFIG.manip === 'arm' || CONFIG.manip === 'combo') {
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - 22);
    ctx.lineTo(x, y - 50);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 10, y - 55, 20, 8);
  }
  if (CONFIG.manip === 'shooter' || CONFIG.manip === 'combo') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(x + 22, y - 10);
    ctx.lineTo(x + 35, y - 6);
    ctx.lineTo(x + 35, y + 6);
    ctx.lineTo(x + 22, y + 10);
    ctx.closePath();
    ctx.fill();
  }
}

update();
