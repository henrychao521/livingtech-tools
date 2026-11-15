// 模組 5：創作挑戰 — 圖樣庫升級版
const TEMPLATES = [
  {
    id: 'star',
    name: '五角星',
    diff: 'easy',
    desc: '經典造型・適合初學',
    path: (() => {
      const pts = [];
      const cx = 150, cy = 150;
      for (let i = 0; i <= 10; i++) {
        const a = (i * 36 - 90) * Math.PI / 180;
        const r = i % 2 === 0 ? 110 : 45;
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      return pts;
    })(),
  },
  {
    id: 'heart',
    name: '愛心',
    diff: 'easy',
    desc: '節日禮物的好選擇',
    path: (() => {
      const pts = [];
      for (let t = 0; t <= 100; t++) {
        const a = t * Math.PI * 2 / 100;
        const x = 100 * Math.sin(a) * Math.sin(a) * Math.sin(a);
        const y = -(13 * Math.cos(a) - 5 * Math.cos(2*a) - 2 * Math.cos(3*a) - Math.cos(4*a)) * 6;
        pts.push([x + 150, y + 145]);
      }
      return pts;
    })(),
  },
  {
    id: 'fish',
    name: '可愛小魚',
    diff: 'mid',
    desc: '曲線+尾鰭三角',
    path: (() => {
      const pts = [];
      // 身體只畫到 t=47（x=201），尾端留約 19 單位寬的「腰」接尾鰭
      // （原本上下輪廓在 (210,150) 收成一點，尾鰭只靠一個點連著身體，照圖鋸會斷開）
      const TAIL_T = 47;
      // 上半身體
      for (let t = 0; t <= TAIL_T; t++) {
        const a = t * Math.PI / 50;
        pts.push([60 + t * 3, 150 - 50 * Math.sin(a)]);
      }
      // 尾巴上
      pts.push([220, 100]);
      pts.push([255, 80]);
      pts.push([260, 150]);
      pts.push([255, 220]);
      pts.push([220, 200]);
      // 下半身體
      for (let t = TAIL_T; t >= 0; t--) {
        const a = t * Math.PI / 50;
        pts.push([60 + t * 3, 150 + 50 * Math.sin(a)]);
      }
      return pts;
    })(),
  },
  {
    id: 'leaf',
    name: '橡樹葉',
    diff: 'easy',
    desc: '雙弧對稱',
    path: (() => {
      const pts = [];
      // 主弧（左半）
      for (let t = 0; t <= 50; t++) {
        const a = (t / 50) * Math.PI;
        pts.push([150 - 80 * Math.sin(a) * (1 + Math.sin(t * 0.3) * 0.15), 30 + (t / 50) * 240]);
      }
      // 主弧（右半，回程）：從 t=49 開始，下尖端 (150,270) 不重複放點（重複點會造成零長度線段、轉角算錯）
      for (let t = 49; t >= 0; t--) {
        const a = (t / 50) * Math.PI;
        pts.push([150 + 80 * Math.sin(a) * (1 + Math.sin(t * 0.3) * 0.15), 30 + (t / 50) * 240]);
      }
      return pts;
    })(),
  },
  {
    id: 'cat',
    name: '小貓剪影',
    diff: 'hard',
    desc: '耳朵尖角・需慢工',
    path: [
      [105, 90], [85, 50], [120, 65], // 左耳
      [180, 65], [215, 50], [195, 90], // 右耳
      [235, 110], [248, 145], [248, 175], [240, 200],
      [225, 220], [200, 235], [170, 245], [150, 248],
      [130, 245], [100, 235], [75, 220], [60, 200],
      [52, 175], [52, 145], [65, 110], [105, 90],
    ],
  },
  {
    id: 'gear',
    name: '齒輪',
    diff: 'hard',
    desc: '8 齒・內外切換（方齒示意，不是真正的漸開線齒形）',
    path: (() => {
      const pts = [];
      const cx = 150, cy = 150, n = 8;
      for (let i = 0; i <= n * 4; i++) {
        const a = (i / (n * 4)) * Math.PI * 2 - Math.PI / 2;
        const phase = i % 4;
        const r = phase < 2 ? 100 : 60;
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      return pts;
    })(),
  },
  {
    id: 'star4',
    name: '四芒星',
    diff: 'mid',
    desc: '銳角訓練',
    path: (() => {
      const pts = [];
      const cx = 150, cy = 150;
      for (let i = 0; i <= 8; i++) {
        const a = (i * 45 - 90) * Math.PI / 180;
        const r = i % 2 === 0 ? 110 : 35;
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      return pts;
    })(),
  },
  {
    id: 'flower',
    name: '六瓣花',
    diff: 'mid',
    desc: '波浪形花瓣',
    path: (() => {
      const pts = [];
      const cx = 150, cy = 150;
      for (let t = 0; t <= 120; t++) {
        const a = (t / 120) * Math.PI * 2 - Math.PI / 2;
        const r = 70 + 35 * Math.cos(6 * a);
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      return pts;
    })(),
  },
  {
    id: 'butterfly',
    name: '蝴蝶',
    diff: 'hard',
    desc: '對稱複合曲線',
    path: (() => {
      // 2026-11 審查：原本的極座標蝴蝶曲線 e^cos(a)−2cos(4a) 左右翅大小不一，而且每片翅膀都穿過中心、自我交叉，鋸不出來。
      // 改成：只算右半邊（角度從正上方順時針 0→180°，半徑恆為正 → 輪廓不會自我交叉），左半邊用鏡射產生，保證左右完全對稱、一條封閉輪廓。
      const cx = 150, cy = 158, N = 100;
      const g = (d, m, w) => Math.exp(-(((d - m) / w) ** 2) / 2);
      const r = d => 18 + 100 * g(d, 52, 26) + 62 * g(d, 132, 20) + 14 * g(d, 0, 9) + 10 * g(d, 180, 9); // 上翅、下翅、頭、尾
      const right = [];
      for (let i = 0; i <= N; i++) {
        const d = i / N * 180, t = d * Math.PI / 180;
        right.push([+(cx + r(d) * Math.sin(t)).toFixed(1), +(cy - r(d) * Math.cos(t)).toFixed(1)]);
      }
      const left = right.slice(1, -1).reverse().map(([x, y]) => [+(2 * cx - x).toFixed(1), y]);
      return right.concat(left, [right[0]]);
    })(),
  },
];

// 渲染圖樣選單
const grid = document.getElementById('template-grid');
TEMPLATES.forEach(t => {
  const card = document.createElement('div');
  card.className = 'template-card';
  card.dataset.id = t.id;
  // 找出 bbox 並計算 transform
  const bb = getBB(t.path);
  const cx = (bb.minX + bb.maxX) / 2;
  const cy = (bb.minY + bb.maxY) / 2;
  card.innerHTML = `
    <svg class="template-svg" viewBox="0 0 300 300">
      <defs>
        <linearGradient id="tg-${t.id}" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#FFAA55"/>
          <stop offset="1" stop-color="#FF7A00"/>
        </linearGradient>
      </defs>
      <polyline points="${t.path.map(p => p.join(',')).join(' ')}"
        fill="rgba(255,170,85,.12)" stroke="url(#tg-${t.id})" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    </svg>
    <div class="template-name">${t.name}</div>
    <div class="template-meta">
      <span class="difficulty diff-${t.diff}">${t.diff === 'easy' ? '初級' : t.diff === 'mid' ? '中級' : '高級'}</span>
      <span>${t.desc}</span>
    </div>
  `;
  card.addEventListener('click', () => {
    if (typeof SoundFX !== 'undefined') SoundFX.click();
    analyzeTemplate(t);
  });
  grid.appendChild(card);
});

function getBB(pts) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  pts.forEach(([x, y]) => {
    minX = Math.min(minX, x); minY = Math.min(minY, y);
    maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
  });
  return { minX, minY, maxX, maxY };
}

function analyzeTemplate(t) {
  document.querySelectorAll('.template-card').forEach(c => c.classList.toggle('active', c.dataset.id === t.id));
  document.getElementById('plan-output').classList.remove('hidden');

  try {
    const PK = 'scrollsaw_progress_v1';
    const p = JSON.parse(localStorage.getItem(PK)) || {};
    p.module5 = true;
    p.module5_template = t.id;
    localStorage.setItem(PK, JSON.stringify(p));
  } catch (e) {}

  const pts = scaleToCanvas(t.path);
  drawPlanCanvas(pts, t);

  const len = pathLength(t.path);
  const sharpAngles = countSharpAngles(t.path);
  const lenCM = (len / 25).toFixed(1);   // 比例尺：25 單位 = 1 公分（2026-10 審查：介面標示此假設）；內建圖樣寬 184–220 單位 ≈ 7.3–8.8 公分、上傳的 SVG 縮成 180 單位 ≈ 7.2 公分（2026-11-15 實測，介面改寫「約 7–9 公分」）
  // 粗估：假設初學者含轉角平均每分鐘約 10 公分（2026-10 審查：原本每分鐘 1 公分，30 公分的小圖要半小時，偏離常理）；
  // 實際依木材、厚度與機台差很多，介面標示「粗估」並寫出假設
  const timeSec = Math.round(len / 25 / 10 * 60);
  document.getElementById('stat-len').textContent = `${lenCM} cm`;
  document.getElementById('stat-time').textContent = formatTime(timeSec);
  const diffMap = { easy: '★☆☆', mid: '★★☆', hard: '★★★' };
  document.getElementById('stat-diff').textContent = diffMap[t.diff];

  const tips = [];
  if (sharpAngles > 0) tips.push(`<li>共 <strong>${sharpAngles} 處尖角</strong>，需要「在原地慢慢轉動木板」，不要急著推進。</li>`);
  if (t.diff === 'hard') tips.push(`<li>難度較高，建議先在模組 4 把 L4、L5 練到 3 顆星再嘗試。</li>`);
  if (t.id === 'fish' || t.id === 'cat') tips.push(`<li>這個圖形是「外輪廓」切割，從邊緣開始，沿線回到起點即可分離。</li>`);
  if (t.id === 'gear') tips.push(`<li>齒輪是「外輪廓」切割，從邊緣切入即可，不需要穿鋸條。齒根的尖角可以先在廢料側鑽小孔（釋放孔），切到那裡比較好轉向。</li>`);
  if (t.id === 'butterfly' || t.id === 'flower') tips.push(`<li>蝴蝶/花朵是對稱曲線，先畫出對稱軸確認左右對稱，切割時順著輪廓連續鋸，不要中途翻面（翻面後背面沒有畫線、方向也會顛倒）。</li>`);
  tips.push(`<li>建議先用鉛筆把路徑畫在木板上，並以 <strong>0.5mm 細芯</strong>保持線條清晰。</li>`);
  tips.push(`<li>切完後保留 <strong>1mm</strong> 修整空間，用銼刀修平輪廓。</li>`);

  document.getElementById('plan-tips').innerHTML = `
    <h4 style="margin-top:22px;font-size:16px">📋 切割提示</h4>
    <ul style="padding-left:22px;color:var(--text-soft);font-size:14px;line-height:1.9;margin-top:8px">${tips.join('')}</ul>
  `;
  document.getElementById('plan-output').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function scaleToCanvas(pts) {
  const canvas = document.getElementById('plan-canvas');
  const W = canvas.width, H = canvas.height;
  const bb = getBB(pts);
  const w = bb.maxX - bb.minX, h = bb.maxY - bb.minY;
  const margin = 70;
  const scale = Math.min((W - margin * 2) / w, (H - margin * 2) / h);
  const ox = (W - w * scale) / 2 - bb.minX * scale;
  const oy = (H - h * scale) / 2 - bb.minY * scale;
  return pts.map(([x, y]) => [x * scale + ox, y * scale + oy]);
}

function drawPlanCanvas(pts, template) {
  const canvas = document.getElementById('plan-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 木板底
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#e8c896');
  grad.addColorStop(.5, '#d8b378');
  grad.addColorStop(1, '#c89a5e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 木紋
  ctx.strokeStyle = 'rgba(80,40,10,.18)';
  ctx.lineWidth = .8;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    const yBase = (canvas.height / 14) * i + 12;
    ctx.moveTo(0, yBase);
    ctx.bezierCurveTo(
      canvas.width * .25, yBase + Math.sin(i * 1.7) * 6,
      canvas.width * .65, yBase + Math.cos(i * 2.3) * 7,
      canvas.width, yBase + Math.sin(i * 1.1) * 4
    );
    ctx.stroke();
  }

  // 切割路徑
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
  ctx.stroke();
  ctx.setLineDash([]);

  // 標出尖角
  const sharp = findSharpAngleIndices(template.path);
  sharp.forEach(idx => {
    const [x, y] = pts[idx];
    // 紅光暈
    const radial = ctx.createRadialGradient(x, y, 0, x, y, 16);
    radial.addColorStop(0, 'rgba(225,74,74,.5)');
    radial.addColorStop(1, 'rgba(225,74,74,0)');
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    // 紅圓點
    ctx.fillStyle = '#E14A4A';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y + 4);
  });

  // 起點：起點同時是尖角時，綠點移到旁邊空白處、細線指回起點，不蓋住紅點「!」（2026-11-15）
  const [sx, sy] = startMarkerPos(pts, sharp, canvas.width, canvas.height);
  if (sx !== pts[0][0] || sy !== pts[0][1]) {
    ctx.strokeStyle = '#2EBD66';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(sx, sy); ctx.stroke();
  }
  ctx.fillStyle = '#2EBD66';
  ctx.beginPath(); ctx.arc(sx, sy, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
  ctx.fillText('起', sx, sy + 4);

  // 標題列
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.fillRect(0, 0, canvas.width, 56);
  ctx.fillStyle = '#222';
  ctx.font = '700 18px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`切割路徑：${template.name}`, 20, 26);
  ctx.font = '12px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#666';
  ctx.fillText(`紅點 = 尖角，需要在原地慢慢轉動木板  ／  綠點 = 起點`, 20, 44);

  // 浮水印（右下）
  ctx.font = '11px "Inter", sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.textAlign = 'right';
  ctx.fillText('珩宇老師製作・數位線鋸機教學平台', canvas.width - 16, canvas.height - 12);
}

// 起點綠點的位置：起點不是尖角就畫在起點上；是尖角就沿「離開圖樣中心」的方向往外 26px，
// 避開標題列（上方 56px）、畫布邊緣、切割路徑與其他尖角紅點，找不到空位才放右側
function startMarkerPos(pts, sharp, W, H) {
  const [sx, sy] = pts[0];
  if (!sharp.includes(0)) return [sx, sy];
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const base = Math.atan2(sy - cy, sx - cx);
  const R = 26;
  const segDist = (x, y, p, q) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / L2)) : 0;
    return Math.hypot(x - (p[0] + t * dx), y - (p[1] + t * dy));
  };
  for (let k = 0; k < 16; k++) {
    const a = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8;
    const x = sx + R * Math.cos(a), y = sy + R * Math.sin(a);
    if (x < 12 || x > W - 12 || y < 56 + 12 || y > H - 12) continue;
    if (pts.some((p, i) => i > 0 && segDist(x, y, pts[i - 1], p) < 13)) continue;
    if (sharp.some(i => i !== 0 && Math.hypot(pts[i][0] - x, pts[i][1] - y) < 22)) continue;
    return [x, y];
  }
  return [sx + R, sy];
}

function pathLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return len;
}

// 找出轉角超過 50° 的頂點（2026-11-15 三輪檢查：原本 60°，齒輪齒根 57°、四芒星內凹 58° 的內角都沒標到，和「齒根尖角鑽釋放孔」的提示相反）。封閉圖樣（首尾同一點）的起點也要檢查：用「最後一段」和「第一段」算轉角；
// 連續重複的點（零長度線段）跳過，改用前後第一個不重合的點算方向
function findSharpAngleIndices(pts) {
  const result = [];
  const n = pts.length;
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
  const closed = n > 3 && same(pts[0], pts[n - 1]);
  for (let i = closed ? 0 : 1; i < n - 1; i++) {
    if (i > 0 && same(pts[i], pts[i - 1])) continue;       // 重複點只算一次
    let a = i - 1, b = i + 1;
    if (a < 0) a = n - 2;                                   // 封閉圖樣的起點：前一點＝倒數第二點
    while (a > 0 && same(pts[a], pts[i])) a--;
    while (b < n - 1 && same(pts[b], pts[i])) b++;
    const [x1, y1] = pts[a];
    const [x2, y2] = pts[i];
    const [x3, y3] = pts[b];
    const a1 = Math.atan2(y2 - y1, x2 - x1);
    const a2 = Math.atan2(y3 - y2, x3 - x2);
    let diff = Math.abs(a2 - a1);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff > 5 * Math.PI / 18) result.push(i);
  }
  return result;
}

function countSharpAngles(pts) {
  return findSharpAngleIndices(pts).length;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}分${s}秒` : `${s}秒`;
}

document.getElementById('upload-input').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.name.endsWith('.svg')) {
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(ev.target.result, 'image/svg+xml');
        const src = doc.querySelector('path');
        // 2026-10 審查：原本不管上傳什麼都套用固定正方形；改成真的沿第一條 path 取樣 200 點（不處理 transform）
        if (!src || !src.getAttribute('d')) { showToast('SVG 裡找不到 path，請改用現成圖樣', 'warn'); return; }
        const NS = 'http://www.w3.org/2000/svg';
        const host = document.createElementNS(NS, 'svg');
        host.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden');
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', src.getAttribute('d'));
        host.appendChild(p); document.body.appendChild(host);
        const L = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 0;
        const raw = [];
        for (let i = 0; L > 0 && i <= 200; i++) { const q = p.getPointAtLength(L * i / 200); raw.push([q.x, q.y]); }
        host.remove();
        if (raw.length < 3) { showToast('SVG 路徑無法分析，請改用現成圖樣', 'warn'); return; }
        // 縮放到 60–240 範圍（長邊 180 單位，約 7.2 公分；內建圖樣寬約 7.3–8.8 公分）
        const xs = raw.map(q => q[0]), ys = raw.map(q => q[1]);
        const minX = Math.min(...xs), minY = Math.min(...ys);
        const k = 180 / Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY, 1e-6);
        showToast('SVG 已載入（只讀第一條路徑）', '');
        analyzeTemplate({ id: 'custom', name: file.name, diff: 'mid', desc: '使用者上傳',
          path: raw.map(([x, y]) => [60 + (x - minX) * k, 60 + (y - minY) * k]) });
      } catch (err) {
        showToast('SVG 解析失敗', 'bad');
      }
    };
    reader.readAsText(file);
  } else {
    showToast('目前只支援 SVG 向量圖，請改用 SVG 或選擇現成圖樣', 'warn');
  }
});

document.getElementById('btn-print').onclick = () => {
  if (typeof SoundFX !== 'undefined') SoundFX.click();
  window.print();
};
document.getElementById('btn-download').onclick = () => {
  if (typeof SoundFX !== 'undefined') SoundFX.success();
  const canvas = document.getElementById('plan-canvas');
  const link = document.createElement('a');
  link.download = '切割計畫書.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
};
