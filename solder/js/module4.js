// 焊接平台 模組 4：Canvas 焊接模擬器
const canvas = document.getElementById('solder-canvas');
const ctx = canvas.getContext('2d');

// 關卡定義
const LEVELS = {
  L1: {
    name: 'L1 單點焊接',
    desc: '最基本練習：1 個焊點',
    pads: [{ x: 380, y: 250 }],
  },
  L2: {
    name: 'L2 多點直線',
    desc: '3 個排成直線的焊點',
    pads: [
      { x: 280, y: 250 },
      { x: 380, y: 250 },
      { x: 480, y: 250 },
    ],
  },
  L3: {
    name: 'L3 排針焊接',
    desc: '5 個密集排針',
    pads: [
      { x: 240, y: 250 }, { x: 310, y: 250 }, { x: 380, y: 250 },
      { x: 450, y: 250 }, { x: 520, y: 250 },
    ],
  },
  L4: {
    name: 'L4 SMD 微焊',
    desc: '4 個 SMD 小焊點',
    pads: [
      { x: 320, y: 220, smd: true }, { x: 320, y: 280, smd: true },
      { x: 440, y: 220, smd: true }, { x: 440, y: 280, smd: true },
    ],
  },
  L5: {
    name: 'L5 修正錯誤焊',
    desc: '先把冷焊和連錫吸掉（加熱後按住「吸錫」），再重新焊好',
    desolder: true,
    pads: [
      { x: 280, y: 250, defective: 'cold' },
      { x: 380, y: 250, defective: 'bridge' },
      { x: 480, y: 250 },
    ],
  },
};

// === 狀態 ===
const state = {
  levelId: 'L1',
  level: LEVELS.L1,
  ironTemp: 25,         // 烙鐵溫度（從 25°C 加熱到 350°C）
  ironTargetTemp: 350,
  ironHeatRate: 75,     // 每秒升溫（°C/s）：約 4 秒就緒，保留「烙鐵要先加熱」的概念但不讓學生乾等
  ironX: 200,
  ironY: 100,
  ironVisible: false,
  pressing: false,      // 按住中（送錫）
  desoldering: false,   // 按住「吸錫」中（L5 修正錯誤焊）
  joints: [],           // 已完成的焊點
  particles: [],
  contactStart: null,   // 接觸接點起始時間
  contactPad: null,
  feedingStart: null,
  finished: false,
  startedAt: null,
};

let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;

const PROGRESS_KEY_S = 'solder_progress_v1';
function loadSolderProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY_S)) || { module4_levels: {} }; } catch { return { module4_levels: {} }; }
}
function saveSolderProgress(p) { localStorage.setItem(PROGRESS_KEY_S, JSON.stringify(p)); }

// === 初始化關卡 ===
function initLevel(lvlId) {
  state.levelId = lvlId;
  state.level = LEVELS[lvlId];
  state.joints = state.level.pads.map(p => ({
    x: p.x, y: p.y,
    smd: p.smd || false,
    defective: p.defective || null,
    status: p.defective ? 'defective' : 'empty', // empty / heating / soldered / over / cold / insufficient / bridge
    heatTime: 0,
    early: false,        // 接點還沒熱好就送錫 → 結算成冷焊
    solderAmount: 0,
  }));
  state.ironTemp = 25;
  state.ironVisible = false;
  state.particles = [];
  state.finished = false;
  state.startedAt = null;
  state.contactStart = null;
  state.contactPad = null;
  state.readyShown = false;
  state.desoldering = false;
  // 「吸錫」鈕只在有預設不良焊點的關卡（L5）出現
  const desolderBtn = document.getElementById('btn-desolder');
  if (desolderBtn) desolderBtn.hidden = !state.level.desolder;

  document.getElementById('level-display').textContent = lvlId;
  document.getElementById('joint-count').textContent = `0 / ${state.level.pads.length}`;
  document.getElementById('sim-overlay').textContent = `${state.level.name}：${state.level.desc} ｜ 按「開始焊接」`;
  draw();
}

// === 鍵盤 / 指針（滑鼠＋觸控筆＋手指） ===
// 觸控時烙鐵頭畫在指尖左上方（js/pointer-offset.js），手指不會擋住烙鐵頭與接點；滑鼠不偏移
let touchAim = null;   // { x, y }：手指實際位置（畫布座標），只在觸控拖曳中有值，用來畫指尖圈與放大鏡
function aimIron(e) {
  const t = window.SolderPointer.tipFromPointer(e, canvas.getBoundingClientRect(), canvas.width, canvas.height);
  mouseX = t.x;
  mouseY = t.y;
  touchAim = t.offset ? { x: t.fingerX, y: t.fingerY } : null;
}
canvas.addEventListener('pointermove', aimIron);
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  aimIron(e);
  // 觸控不在 pointerdown 送錫（手指一碰就餵錫會造成大量誤判冷焊），改用「送錫」鈕
  if (e.pointerType === 'mouse') state.pressing = true;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
});
canvas.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') state.pressing = false; touchAim = null; });
canvas.addEventListener('pointercancel', () => { state.pressing = false; touchAim = null; });
canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') state.pressing = false; });
window.addEventListener('keydown', e => {
  if (e.code === 'Space') { state.pressing = true; e.preventDefault(); }
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space') { state.pressing = false; e.preventDefault(); }
});
// 「送錫」鈕：平板按住即送錫；桌機也可用（等同按住空白鍵）
const feedBtn = document.getElementById('btn-feed');
if (feedBtn) {
  feedBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    state.pressing = true;
    feedBtn.classList.add('feeding');
    try { feedBtn.setPointerCapture(e.pointerId); } catch (_) {}
  });
  ['pointerup', 'pointercancel'].forEach(ev => feedBtn.addEventListener(ev, () => {
    state.pressing = false;
    feedBtn.classList.remove('feeding');
  }));
  feedBtn.addEventListener('contextmenu', e => e.preventDefault());
}
// 「吸錫」鈕（L5）：按住即用吸錫器／吸錫線吸掉不良焊點的舊錫，和送錫分開，不會一邊吸一邊送錫
const desolderBtn = document.getElementById('btn-desolder');
if (desolderBtn) {
  desolderBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    state.desoldering = true;
    state.pressing = false;
    desolderBtn.classList.add('feeding');
    try { desolderBtn.setPointerCapture(e.pointerId); } catch (_) {}
  });
  ['pointerup', 'pointercancel'].forEach(ev => desolderBtn.addEventListener(ev, () => {
    state.desoldering = false;
    desolderBtn.classList.remove('feeding');
  }));
  desolderBtn.addEventListener('contextmenu', e => e.preventDefault());
}
// 鍵盤：按住 D 鍵吸錫（只在有吸錫鈕的關卡）
window.addEventListener('keydown', e => {
  if (e.code === 'KeyD' && state.level.desolder) { state.desoldering = true; e.preventDefault(); }
});
window.addEventListener('keyup', e => {
  if (e.code === 'KeyD') state.desoldering = false;
});

// === 主迴圈 ===
function loop() {
  if (document.hidden) { window.__rafPaused = true; return; }
  update();
  draw();
  requestAnimationFrame(loop);
}

function update() {
  // 2026-11 審查：升溫與送錫量原本每幀加固定值（假設 60fps），120Hz 螢幕上送錫快一倍、同樣操作評分不同。
  // 改用實際經過時間 dt（秒）；分頁切回來時 dt 夾在 0.1 秒內
  const nowT = performance.now();
  const dt = Math.min(0.1, Math.max(0, (nowT - (state.lastUpdate || nowT)) / 1000));
  state.lastUpdate = nowT;
  // 烙鐵溫度上升
  if (state.ironTemp < state.ironTargetTemp) {
    state.ironTemp = Math.min(state.ironTargetTemp, state.ironTemp + state.ironHeatRate * dt);
  }
  document.getElementById('temp-display').textContent = Math.round(state.ironTemp) + '°C';
  const tempEl = document.getElementById('temp-display');
  if (state.ironTemp >= 320) tempEl.classList.replace('heating', 'ready');
  else { tempEl.classList.add('heating'); tempEl.classList.remove('ready'); }

  document.getElementById('iron-state').textContent = state.ironTemp >= 320 ? '已就緒' : '加熱中';

  // 烙鐵到溫的瞬間更新畫面提示（原本停留在「等溫度達 320°C」不會變）
  if (state.ironTemp >= 320 && state.startedAt && !state.readyShown) {
    state.readyShown = true;
    document.getElementById('sim-overlay').textContent = state.level.desolder
      ? '✓ 烙鐵已就緒｜先加熱不良焊點，按住「吸錫」吸掉舊錫，再重新送錫'
      : '✓ 烙鐵已就緒｜移到接點加熱約 1 秒，再按住送錫';
  }

  if (!state.startedAt || state.finished) return;
  if (state.ironTemp < 320) return; // 還沒熱好

  // 檢測烙鐵是否接觸接點
  let touching = null;
  for (const j of state.joints) {
    if (j.status === 'soldered' || j.status === 'over') continue;
    const dx = mouseX - j.x;
    const dy = mouseY - j.y;
    const r = j.smd ? 18 : 22;
    if (Math.hypot(dx, dy) < r) { touching = j; break; }
  }

  if (touching && touching !== state.contactPad) {
    state.contactPad = touching;
    state.contactStart = performance.now();
  } else if (!touching) {
    state.contactPad = null;
    state.contactStart = null;
  }

  // 接觸時持續加熱接點
  if (state.contactPad) {
    const elapsed = (performance.now() - state.contactStart) / 1000;
    state.contactPad.heatTime = elapsed;

    // 噴小煙
    if (Math.random() < 0.3) {
      state.particles.push({
        x: state.contactPad.x + (Math.random() - 0.5) * 8,
        y: state.contactPad.y - 8,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -Math.random() * 1.5 - 0.5,
        life: 1,
        size: 2 + Math.random() * 3,
        color: `rgba(180,180,180,`,
      });
    }

    // 接觸時按住送錫（吸錫中不送錫）
    if (state.pressing && !state.desoldering) {
      // 必須先加熱 1 秒以上才能送錫（不能直接碰錫絲到冷接點）
      // 1 秒與模組 1「加熱不足（＜ 1 秒）＝冷焊」、模組 3「加熱 1–2 秒」一致
      if (elapsed >= 1.0) {
        state.contactPad.solderAmount = Math.min(2, state.contactPad.solderAmount + 1.5 * dt);   // 每秒 1.5（＝原本 60fps 時每幀 0.025）

        // 噴橘色火花
        if (Math.random() < 0.5) {
          state.particles.push({
            x: state.contactPad.x + (Math.random() - 0.5) * 6,
            y: state.contactPad.y,
            vx: (Math.random() - 0.5) * 3,
            vy: -Math.random() * 2 - 1,
            life: 1,
            size: 1 + Math.random() * 1.5,
            color: '#fbbf24',
          });
        }
      } else {
        // 太早送錫（接點還沒熱就碰錫絲）→ 記下來，結算時算冷焊；一直按著不放也一樣
        if (state.contactPad.solderAmount === 0) state.contactPad.solderAmount = 0.001;
        state.contactPad.early = true;
      }
    }
  }

  // 評估接點狀態
  state.joints.forEach(j => {
    // 補救：冷焊或缺錫的焊點重新加熱 1 秒以上，舊錫重新熔化，可再補錫、離開時重新判定
    if ((j.status === 'cold' || j.status === 'insufficient') && state.contactPad === j && j.heatTime >= 1.0) {
      j.status = 'empty';
      j.early = false;
    }
    if (j.status === 'empty' && j.solderAmount > 0) {
      // 焊接中，未完成
      // 太早送錫（j.early）的點不論停留多久，烙鐵一離開就定型成冷焊（原本停不到 0.3 秒就離開會卡在 empty）
      // 2026-11-15：判斷「離開這個點」用 contactPad !== j；密集焊墊間一幀就從 A 滑到 B 時，A 也要定型
      if ((j.heatTime > 0.3 || j.early) && state.contactPad !== j) {
        // 烙鐵離開了，定型：太早送錫＝冷焊（加熱不足）；錫量太少＝缺錫
        if (j.early) j.status = 'cold';
        else if (j.solderAmount < 0.3) j.status = 'insufficient';
        else if (j.solderAmount > 1.5) j.status = 'over';
        else j.status = 'soldered';
        j.heatTime = j.solderAmount > 1.4 ? 4 + (j.solderAmount - 1.4) * 5 : 0;

        if (j.status === 'soldered') {
          if (typeof SoundFX !== 'undefined') SoundFX.success();
        } else if (typeof SoundFX !== 'undefined') {
          SoundFX.warn();
        }
      }
    }

    // 過熱（接點停留太久 > 4 秒）
    if (j === state.contactPad && j.heatTime > 4) {
      j.status = 'burnt';
    }

    // 修正模式：烙鐵加熱不良焊點 1 秒以上、按住「吸錫」才吸掉舊錫（和送錫分開）
    // 連錫跨在這個點和下一個點之間：烙鐵放在兩端任一點加熱都能吸（2026-10 審查）
    const nextJ = state.joints[state.joints.indexOf(j) + 1];
    const onIt = state.contactPad === j || (j.defective === 'bridge' && nextJ && state.contactPad === nextJ);
    // 已經燒焦（burnt）的點吸錫也救不回來，不洗回 empty（2026-11-15）
    if (j.defective && j.status !== 'burnt' && onIt && state.desoldering && state.contactPad.heatTime > 1.0) {
      j.defective = null;
      j.status = 'empty';
      j.solderAmount = 0;
      j.early = false;   // 吸錫前太早送錫的旗標一起清掉，重新加熱送錫才不會仍判冷焊（2026-11-15）
      state.desoldering = false;
      if (desolderBtn) desolderBtn.classList.remove('feeding');
      showToast('已吸除不良焊錫，放開「吸錫」後按住送錫重新焊', 'good');
    }
  });

  // 粒子更新
  state.particles = state.particles.filter(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.03;
    p.life -= 0.02;
    return p.life > 0;
  });

  // 完成度判定（冷焊、缺錫還可以補熱重修，不算結束）
  const allDone = state.joints.every(j =>
    j.status === 'soldered' || j.status === 'over' || j.status === 'burnt'
  );
  const goodCount = state.joints.filter(j => j.status === 'soldered').length;
  document.getElementById('joint-count').textContent = `${goodCount} / ${state.level.pads.length}`;
  if (allDone) state.finished = true;
}

// === 繪製 ===
function draw() {
  // 背景（深綠 PCB 桌面感）
  const grad = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 100, canvas.width/2, canvas.height/2, 600);
  grad.addColorStop(0, '#0a3d1f');
  grad.addColorStop(1, '#052614');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // PCB 板
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.4)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(80, 180, canvas.width - 160, 140);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#15803d';
  ctx.fillRect(80, 180, canvas.width - 160, 8);
  // 走線
  ctx.strokeStyle = 'rgba(255,200,100,.3)';
  ctx.lineWidth = 1.5;
  state.joints.forEach((j, i) => {
    // SMD 關卡（2026-10 審查）：同一顆貼片元件兩端焊墊之間畫走線等於把元件短路；改成每個焊墊各自往外引出一段走線
    if (j.smd) {
      ctx.beginPath();
      ctx.moveTo(j.x, j.y);
      ctx.lineTo(j.x, j.y + (j.y < 250 ? -40 : 40));
      ctx.stroke();
      return;
    }
    if (i > 0) {
      ctx.beginPath();
      ctx.moveTo(state.joints[i - 1].x, state.joints[i - 1].y + (j.smd ? 15 : 30));
      ctx.lineTo(j.x, j.y + (j.smd ? 15 : 30));
      ctx.stroke();
    }
  });
  ctx.restore();

  // 焊墊（接點）
  state.joints.forEach(j => drawPad(j));
  // SMD 貼片元件放在焊墊上、焊點之前畫：焊錫包住電極外側，不再被不透明的電極蓋住（2026-11-15）
  if (state.joints[0]?.smd) drawSmdBodies();
  // 焊點最後才畫：連錫會蓋住相鄰焊墊（2026-10 審查：原本下一個焊墊的銅環畫在連錫上面）
  state.joints.forEach(j => drawJoint(j));

  // 元件腳（一般焊點才有，SMD 沒有）
  state.joints.forEach(j => {
    if (j.smd) return;
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(j.x, j.y - 70);
    ctx.lineTo(j.x, j.y);
    ctx.stroke();
  });

  // 元件本體（橫桿）
  if (!state.joints[0]?.smd && state.joints.length > 1) {
    const xs = state.joints.map(j => j.x);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(minX - 14, state.joints[0].y - 90, maxX - minX + 28, 22);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COMPONENT', (minX + maxX) / 2, state.joints[0].y - 75);
  } else if (!state.joints[0]?.smd) {
    // 單點：方形元件
    const j = state.joints[0];
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(j.x - 30, j.y - 90, 60, 22);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('測試點 TP', j.x, j.y - 75);   // 2026-10 審查：單一焊點的元件不能標 LED（LED 有兩支腳）
  }
  // SMD 元件本體改在焊點之前畫（drawSmdBodies）

  // 粒子（煙、火花）
  state.particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color === 'rgba(180,180,180,' ? `rgba(180,180,180,${p.life * .5})` : p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // 烙鐵（跟隨滑鼠）＋ 錫絲（另一手，從右下伸入）
  if (state.ironVisible) {
    drawIron(mouseX, mouseY);
    drawSolderWire(mouseX, mouseY);
    if (touchAim) drawTouchAid(touchAim.x, touchAim.y, mouseX, mouseY);
  }
}

// 觸控輔助：指尖圈＋指尖到烙鐵頭的虛線，並在畫面上方角落放一個 2.5 倍放大鏡看烙鐵頭與接點
function drawTouchAid(fx, fy, tx, ty) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(fx, fy, 26, 0, Math.PI * 2); ctx.stroke();
  // 放大鏡：放在烙鐵頭的另一側上角，避免擋到正在焊的地方
  const R = 78, Z = 2.5;
  const cx = tx < canvas.width / 2 ? canvas.width - R - 12 : R + 12;
  const cy = R + 12;
  const src = (2 * R) / Z;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = '#0a3d1f'; ctx.fill();
  ctx.save(); ctx.clip();
  // 來源框夾在畫布內（舊版 Safari 對超出邊界的來源框會丟例外）
  const sx = Math.max(0, Math.min(canvas.width - src, tx - src / 2));
  const sy = Math.max(0, Math.min(canvas.height - src, ty - src / 2));
  ctx.drawImage(canvas, sx, sy, src, src, cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8); ctx.stroke();
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 16px Inter, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('放大 2.5×', cx, cy + R + 18);
  ctx.restore();
}

// 錫絲：模擬真實焊接的雙手技法——左手烙鐵、右手送錫。
// 平時懸在接點旁待命，按住送錫且接點夠熱時才頂上去（對應 M3 教的「烙鐵先到、錫絲後到」）
function drawSolderWire(tx, ty) {
  const feeding = state.pressing && state.contactPad && state.ironTemp >= 320;
  const dirX = 0.82, dirY = 0.57;             // 從右下方 35° 角伸入
  const gap = feeding ? 1 : 24;               // 送錫時碰到接點，否則保持距離
  const tipX = tx + dirX * gap;
  const tipY = ty + dirY * gap;
  const endX = tipX + dirX * 170;
  const endY = tipY + dirY * 170;

  // 錫絲本體（銀灰、微高光）
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6b7280';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.lineTo(endX, endY); ctx.stroke();
  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(tipX - 0.8, tipY - 1.2); ctx.lineTo(endX - 0.8, endY - 1.2); ctx.stroke();

  if (feeding) {
    // 接觸端熔融的小錫珠
    const melt = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 7);
    melt.addColorStop(0, '#f3f4f6');
    melt.addColorStop(.6, '#9ca3af');
    melt.addColorStop(1, 'rgba(156,163,175,0)');
    ctx.fillStyle = melt;
    ctx.beginPath(); ctx.arc(tipX, tipY, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPad(j) {
  // 銅環
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  if (j.smd) {
    ctx.fillRect(j.x - 12, j.y - 8, 24, 16);
    ctx.strokeRect(j.x - 12, j.y - 8, 24, 16);
  } else {
    ctx.beginPath();
    ctx.arc(j.x, j.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 中心孔
    ctx.fillStyle = '#0a0a0a';
    ctx.beginPath();
    ctx.arc(j.x, j.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 加熱光暈（接觸中）
  if (j === state.contactPad && state.ironTemp >= 320) {
    const intensity = Math.min(1, j.heatTime / 1.5);
    const glow = ctx.createRadialGradient(j.x, j.y, 0, j.x, j.y, 30);
    glow.addColorStop(0, `rgba(255, 100, 0, ${0.6 * intensity})`);
    glow.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(j.x, j.y, 30, 0, Math.PI * 2);
    ctx.fill();
  }

}

// SMD：同一直行上下兩個焊墊之間放一顆貼片元件（兩端金屬電極 + 黑色本體），焊墊露出兩端
// 在 draw() 裡排在焊墊之後、焊點之前畫（2026-11-15：原本畫在焊點上面，把焊點蓋掉大半）
function drawSmdBodies() {
  const byX = {};
  state.joints.forEach(j => { (byX[j.x] = byX[j.x] || []).push(j); });
  Object.values(byX).forEach(group => {
    if (group.length < 2) return;
    const ys = group.map(j => j.y);
    const top = Math.min(...ys), bot = Math.max(...ys), x = group[0].x;
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(x - 9, top - 2, 18, bot - top + 4);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x - 9, top + 6, 18, bot - top - 12);
    ctx.fillStyle = '#e5e7eb';
    ctx.font = 'bold 8px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SMD', x, (top + bot) / 2 + 3);
  });
}

function drawJoint(j) {
  if (j.solderAmount === 0 && !j.defective && j.status !== 'burnt') return;   // 沒送錫就燒焦也要畫焦痕（2026-11-15）

  const status = j.status === 'burnt' ? 'burnt' : (j.defective || j.status);   // 不良焊點被烤焦也要畫焦痕，和結算一致
  ctx.save();
  switch (status) {
    case 'soldered': // 完美焊點：飽滿錐形 + 高光
      drawShinyCone(j.x, j.y, j.smd ? 10 : 14, j.smd ? 6 : 9);
      break;
    case 'cold': // 冷焊：表面顆粒、暗淡
      drawColdJoint(j.x, j.y, j.smd ? 9 : 12);
      break;
    case 'insufficient': // 缺錫：錫只包住腳的一小圈，銅環露出
      ctx.fillStyle = '#b8b8b8';
      ctx.beginPath();
      ctx.arc(j.x, j.y, j.smd ? 4 : 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'over': // 過量錫：圓球
      drawOverSolder(j.x, j.y, j.smd ? 14 : 18);
      break;
    case 'burnt': // 燒焦
      drawBurnt(j.x, j.y, j.smd ? 12 : 16);
      break;
    case 'bridge': // 連錫
      drawBridge(j.x, j.y);
      break;
    case 'defective':
    default: // 焊接中
      const r = (j.smd ? 8 : 11) + j.solderAmount * 4;
      ctx.fillStyle = `rgba(192,192,192,${0.7 + j.solderAmount * 0.15})`;
      ctx.beginPath();
      ctx.arc(j.x, j.y, r, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
  ctx.restore();
}

function drawShinyCone(x, y, w, h) {
  // 漸層錐形
  const grad = ctx.createRadialGradient(x - w/3, y - h/2, 1, x, y, w);
  grad.addColorStop(0, '#f0f0f0');
  grad.addColorStop(.5, '#a0a0a0');
  grad.addColorStop(1, '#606060');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
  // 高光
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ctx.beginPath();
  ctx.ellipse(x - w/3, y - h/3, w/4, h/5, 0, 0, Math.PI * 2);
  ctx.fill();
  // 邊緣
  ctx.strokeStyle = '#404040';
  ctx.lineWidth = .8;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawColdJoint(x, y, r) {
  // 顆粒霧面
  ctx.fillStyle = '#888';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // 顆粒紋理（隨機點）
  ctx.fillStyle = 'rgba(60,60,60,.5)';
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * r * 0.8;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOverSolder(x, y, r) {
  // 大球狀
  const grad = ctx.createRadialGradient(x - r/3, y - r/3, 1, x, y, r);
  grad.addColorStop(0, '#d0d0d0');
  grad.addColorStop(1, '#505050');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#303030';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawBurnt(x, y, r) {
  // 焦黃焦黑
  const grad = ctx.createRadialGradient(x, y, 1, x, y, r * 1.5);
  grad.addColorStop(0, '#1a1a1a');
  grad.addColorStop(.4, '#8b4513');
  grad.addColorStop(1, 'rgba(139,69,19,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0a0a';
  ctx.beginPath();
  ctx.arc(x, y, r * .6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBridge(x, y) {
  // 連錫：把這個點與下一個點連起來
  const idx = state.joints.findIndex(j => j.x === x && j.y === y);
  const next = state.joints[idx + 1];
  if (!next) {
    drawShinyCone(x, y, 12, 8);
    return;
  }
  // 大坨錫覆蓋兩個點
  ctx.fillStyle = '#888';
  ctx.beginPath();
  ctx.ellipse((x + next.x) / 2, y, Math.abs(next.x - x) / 2 + 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#404040';
  ctx.stroke();
  // 標籤
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 10px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('連錫！', (x + next.x) / 2, y - 18);
}

function drawIron(x, y) {
  const dx = x - 0;
  // 假設烙鐵從左上方來
  const angle = Math.atan2(y - 60, x - 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // 握柄
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(-180, -15, 130, 30);
  // 烙鐵頭金屬段
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(-50, -10, 30, 20);
  // 烙鐵頭橘紅
  const tipGrad = ctx.createLinearGradient(-20, 0, 5, 0);
  tipGrad.addColorStop(0, '#fbbf24');
  tipGrad.addColorStop(.5, '#f59e0b');
  tipGrad.addColorStop(1, '#dc2626');
  ctx.fillStyle = tipGrad;
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(0, 0);
  ctx.lineTo(-20, 8);
  ctx.closePath();
  ctx.fill();
  // 高光
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.fillRect(-20, -6, 18, 2);
  // 加熱光暈
  if (state.ironTemp >= 320) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 25);
    glow.addColorStop(0, 'rgba(255, 100, 0, .5)');
    glow.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// === 控制按鈕 ===
document.getElementById('btn-start').onclick = () => {
  state.startedAt = performance.now();
  state.ironVisible = true;
  document.getElementById('sim-overlay').textContent = '開始焊接！等溫度達 320°C';
  if (typeof SoundFX !== 'undefined') SoundFX.click();
};
document.getElementById('btn-reset').onclick = () => {
  initLevel(state.levelId);
  if (typeof SoundFX !== 'undefined') SoundFX.click();
};
document.getElementById('btn-finish').onclick = () => {
  evaluate();
};

document.querySelectorAll('.level-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (typeof SoundFX !== 'undefined') SoundFX.click();
    initLevel(btn.dataset.lvl);
  });
});

function evaluate() {
  if (!state.startedAt) {
    showToast('請先按「開始焊接」', 'warn');
    return;
  }
  // 2026-11-15 三輪檢查：烙鐵還停在接點上就按「提交評分」（平板放開手指，烙鐵不會移開）時，
  // 接點原本卡在「焊接中」不結算、送錫正確也得 0 分。改成視同烙鐵離開，照「離開才定型」同一組規則結算
  if (state.contactPad && !state.finished) {
    mouseX = -999;
    mouseY = -999;
    update();
  }
  const total = state.joints.length;
  const good = state.joints.filter(j => j.status === 'soldered').length;
  const cold = state.joints.filter(j => j.status === 'cold').length;
  const insufficient = state.joints.filter(j => j.status === 'insufficient').length;
  const defective = state.joints.filter(j => j.status === 'defective').length;
  const over = state.joints.filter(j => j.status === 'over').length;
  const burnt = state.joints.filter(j => j.status === 'burnt').length;
  const empty = state.joints.filter(j => j.status === 'empty' && j.solderAmount === 0).length;

  const ratio = good / total;
  const stars = ratio >= 0.95 ? 3 : ratio >= 0.66 ? 2 : ratio > 0 ? 1 : 0;

  const prog = loadSolderProgress();
  prog.module4_levels = prog.module4_levels || {};
  prog.module4_levels[state.levelId] = Math.max(prog.module4_levels[state.levelId] || 0, stars);
  saveSolderProgress(prog);
  document.getElementById('star-' + state.levelId).textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);

  if (typeof SoundFX !== 'undefined') {
    if (stars === 3) SoundFX.win();
    else if (stars > 0) SoundFX.star(stars);
    else SoundFX.error();
  }

  const detail = {
    '完美焊點': `${good} / ${total}`,
  };
  if (cold) detail['冷焊'] = cold;
  if (insufficient) detail['缺錫'] = insufficient;
  if (defective) detail['未修正（原本的不良焊點）'] = defective;
  if (over) detail['過量錫'] = over;
  if (burnt) detail['燒焦 PCB'] = burnt;
  if (empty) detail['漏焊'] = empty;

  showResult(stars, detail);
}

function showResult(stars, detail) {
  const modal = document.getElementById('result-modal');
  document.getElementById('r-title').textContent = stars === 3 ? '🎉 完美焊接！' : stars > 0 ? '焊接完成（可優化）' : '😵 焊接失敗';
  document.getElementById('r-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  document.getElementById('r-stars').style.color = stars > 0 ? '#FFB400' : '#999';
  document.getElementById('r-detail').innerHTML = Object.entries(detail).map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`).join('');
  if (!modal.open) modal.showModal();   // 原生 <dialog>：鎖住鍵盤焦點、背景不可互動
}

// 過關視窗一定要選一個按鈕：擋掉 Esc（Safari 還不支援 closedby="none"）
document.getElementById('result-modal').addEventListener('cancel', e => e.preventDefault());

document.getElementById('r-retry').onclick = () => {
  document.getElementById('result-modal').close();
  initLevel(state.levelId);
};
document.getElementById('r-next').onclick = () => {
  document.getElementById('result-modal').close();
  const order = ['L1', 'L2', 'L3', 'L4', 'L5'];
  const idx = order.indexOf(state.levelId);
  const next = order[Math.min(order.length - 1, idx + 1)];
  document.querySelectorAll('.level-btn').forEach(b => b.classList.toggle('active', b.dataset.lvl === next));
  initLevel(next);
};

// 載入星等
const prog = loadSolderProgress();
Object.entries(prog.module4_levels || {}).forEach(([k, s]) => {
  const el = document.getElementById('star-' + k);
  if (el) el.textContent = '★'.repeat(s) + '☆'.repeat(3 - s);
});

initLevel('L1');
loop();
// 分頁切到背景時 rAF 自動停止，切回來再續跑（省電，教室平板友善）
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && window.__rafPaused) { window.__rafPaused = false; loop(); }
});