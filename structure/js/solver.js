/**
 * solver.js — 直接剛度法（Direct Stiffness Method）2D 桁架求解器
 * 教育用途：純原生 JS，無外部依賴，節點數 ≤ 30，< 1ms 求解
 *
 * 公開介面：
 *   const solver = new TrussSolver({ nodes, members, loads, supports });
 *   const result = solver.solve();
 *
 * nodes:    [{ id, x, y }]                          座標單位：m
 * members:  [{ id, n1Id, n2Id, E, A, yieldStress, tensileStress? }] E in Pa, A in m², 強度 in Pa
 *           yieldStress = 抗壓（受壓桿用）；tensileStress = 抗拉（受拉桿用，省略時同 yieldStress）
 * loads:    [{ nodeId, fx, fy }]                     力單位：N（向下為負）
 * supports: [{ nodeId, fixX, fixY }]                 true = 固定該方向自由度
 *
 * returns:
 *   { ok, displacements, memberForces, reactions, safetyFactors, error }
 *   memberForces[id]    = N  (正 = 張力, 負 = 壓力)
 *   safetyFactors[id]   = 強度 * A / |force|（受拉用 tensileStress、受壓用 yieldStress；>2 安全, <1 失效）
 *   displacements[dof]  = m  (全域自由度向量)
 */

class TrussSolver {
  constructor({ nodes, members, loads, supports }) {
    this.nodes    = nodes;
    this.members  = members;
    this.loads    = loads;
    this.supports = supports;
  }

  solve() {
    const { nodes, members, loads, supports } = this;
    const n = nodes.length;
    const DOF = 2 * n; // 每節點 2 個自由度 (x, y)

    // 建立節點 id → index 映射
    const nodeIdx = {};
    nodes.forEach((nd, i) => { nodeIdx[nd.id] = i; });

    // 1. 組裝全域剛度矩陣 K (DOF × DOF)
    const K = Array.from({ length: DOF }, () => new Array(DOF).fill(0));

    const memberData = {};
    for (const m of members) {
      const i = nodeIdx[m.n1Id];
      const j = nodeIdx[m.n2Id];
      const ni = nodes[i], nj = nodes[j];
      const dx = nj.x - ni.x, dy = nj.y - ni.y;
      const L = Math.sqrt(dx * dx + dy * dy);
      if (L < 1e-10) continue;
      const c = dx / L, s = dy / L;
      const EA_L = (m.E * m.A) / L;

      // 局部剛度貢獻 (4×4 → 散布至全域)
      const cc = c * c, ss = s * s, cs = c * s;
      const ke = [
        [ cc,  cs, -cc, -cs],
        [ cs,  ss, -cs, -ss],
        [-cc, -cs,  cc,  cs],
        [-cs, -ss,  cs,  ss],
      ];
      const dofs = [2*i, 2*i+1, 2*j, 2*j+1];
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          K[dofs[r]][dofs[col]] += EA_L * ke[r][col];
        }
      }
      const yieldStress = m.yieldStress || 250e6;
      memberData[m.id] = { i, j, L, c, s, EA_L, E: m.E, A: m.A, yieldStress, tensileStress: m.tensileStress || yieldStress };
    }

    // 2. 組裝載重向量 F
    const F = new Array(DOF).fill(0);
    for (const ld of loads) {
      const i = nodeIdx[ld.nodeId];
      if (i === undefined) continue;
      F[2*i]   += ld.fx || 0;
      F[2*i+1] += ld.fy || 0;
    }

    // 3. 套用支承條件（消去固定自由度）
    const fixedDOFs = new Set();
    for (const sp of supports) {
      const i = nodeIdx[sp.nodeId];
      if (i === undefined) continue;
      if (sp.fixX) fixedDOFs.add(2*i);
      if (sp.fixY) fixedDOFs.add(2*i+1);
    }

    // 縮減矩陣（移除固定 DOF）
    const freeDOFs = [];
    for (let d = 0; d < DOF; d++) { if (!fixedDOFs.has(d)) freeDOFs.push(d); }
    const nr = freeDOFs.length;
    const Kr = freeDOFs.map(r => freeDOFs.map(c => K[r][c]));
    const Fr = freeDOFs.map(r => F[r]);

    // 4. Gauss 消去法求解 Kr * dr = Fr
    // 奇異判定用相對門檻（2026-11-15 三輪檢查）：剛度矩陣元素約 1e8（EA/L），不穩定結構（機構）
    // 消去後只剩浮點誤差（約 1e-8）的主元，原本的絕對門檻 1e-14 擋不下，四連桿機構會被判成「安全」。
    // 改成跟矩陣本身的大小比：主元 < 1e-9 × 最大對角元素就視為奇異。
    let maxDiag = 0;
    for (let k = 0; k < nr; k++) maxDiag = Math.max(maxDiag, Math.abs(Kr[k][k]));
    const pivotTol = 1e-9 * Math.max(maxDiag, 1e-300);
    const aug = Kr.map((row, i) => [...row, Fr[i]]);
    for (let col = 0; col < nr; col++) {
      // 主元素選取（部分主元）
      let maxRow = col;
      for (let row = col + 1; row < nr; row++) {
        if (Math.abs(aug[row][col]) > Math.abs(aug[maxRow][col])) maxRow = row;
      }
      [aug[col], aug[maxRow]] = [aug[maxRow], aug[col]];
      const pivot = aug[col][col];
      if (!(Math.abs(pivot) >= pivotTol)) {   // 也擋下 NaN
        return { ok: false, error: '剛度矩陣奇異（結構不穩定或缺少支承）' };
      }
      for (let row = col + 1; row < nr; row++) {
        const factor = aug[row][col] / pivot;
        for (let c2 = col; c2 <= nr; c2++) {
          aug[row][c2] -= factor * aug[col][c2];
        }
      }
    }
    // 回代
    const dr = new Array(nr).fill(0);
    for (let row = nr - 1; row >= 0; row--) {
      let sum = aug[row][nr];
      for (let c2 = row + 1; c2 < nr; c2++) sum -= aug[row][c2] * dr[c2];
      dr[row] = sum / aug[row][row];
    }

    // 5. 全域位移向量
    const d = new Array(DOF).fill(0);
    freeDOFs.forEach((dof, k) => { d[dof] = dr[k]; });

    // 6. 計算桿件軸力與安全係數
    const memberForces = {};
    const safetyFactors = {};
    for (const m of members) {
      const { i, j, L, c, s, EA_L, A, yieldStress, tensileStress } = memberData[m.id] || {};
      if (!memberData[m.id]) continue;
      const u1 = d[2*i], v1 = d[2*i+1], u2 = d[2*j], v2 = d[2*j+1];
      // 軸向延伸量 = (u2-u1)*c + (v2-v1)*s
      const deltaL = (u2 - u1) * c + (v2 - v1) * s;
      const force = EA_L * L * deltaL / L; // = EA/L * deltaL
      // 等同 force = EA_L * deltaL（EA_L = EA/L，deltaL 為相對位移投影）
      const axialForce = EA_L * ((u2 - u1) * c + (v2 - v1) * s);
      memberForces[m.id] = axialForce;
      const stress = Math.abs(axialForce) / A;
      // 受拉看抗拉強度、受壓看抗壓強度（混凝土受拉只有約 2MPa，不能拿 25MPa 抗壓強度來算）
      const strength = axialForce > 0 ? tensileStress : yieldStress;
      safetyFactors[m.id] = stress > 1e-6 ? strength / stress : Infinity;
    }

    // 7. 計算支承反力
    const reactions = {};
    for (const sp of supports) {
      const i = nodeIdx[sp.nodeId];
      if (i === undefined) continue;
      let Rx = 0, Ry = 0;
      for (let c2 = 0; c2 < DOF; c2++) {
        Rx += K[2*i][c2] * d[c2];
        Ry += K[2*i+1][c2] * d[c2];
      }
      reactions[sp.nodeId] = { Rx: Rx - (F[2*i] || 0), Ry: Ry - (F[2*i+1] || 0) };
    }

    return { ok: true, displacements: d, memberForces, reactions, safetyFactors };
  }
}

// 材料常數資料庫（供 module3/4 使用）
// yieldStress＝抗壓（受壓桿）強度；tensileStress＝抗拉強度，省略時與抗壓相同。
// 混凝土抗拉只有抗壓的約 1/10（模組 2 教的約 2～3MPa），保守取 2MPa。
const MATERIALS = {
  steel:    { name: '鋼', E: 200e9, yieldStress: 250e6, density: 7850, color: '#94a3b8' },
  wood:     { name: '木材', E: 12e9,  yieldStress: 30e6,  density: 600,  color: '#a16207' },
  bamboo:   { name: '竹子', E: 17e9,  yieldStress: 80e6,  density: 700,  color: '#65a30d' },
  concrete: { name: '混凝土', E: 30e9, yieldStress: 25e6, tensileStress: 2e6, density: 2400, color: '#78716c' },
};

// 斷面積預設值（教學用）
const DEFAULT_AREA = 0.004; // 0.004 m² ≈ 64mm × 64mm

/**
 * 顏色對應：
 *   力 > threshold → 張力（紅）
 *   力 < -threshold → 壓力（藍）
 *   其他 → 零力（灰）
 */
function memberColor(force, sf) {
  if (sf !== undefined && sf < 1.5) return '#f97316'; // 危險（橘）
  if (sf !== undefined && sf < 2) return '#ca8a04';   // 偏低（黃），與總評三段一致
  if (Math.abs(force) < 1) return '#94a3b8';          // 零力
  return force > 0 ? '#dc2626' : '#2563eb';            // 張力紅 / 壓力藍
}

/**
 * 從節點座標自動生成 5 種預設橋型
 * @param {string} type 'simply'|'pratt'|'howe'|'warren'|'k'
 * @param {number} span 跨度（m）
 * @param {number} height 桁高（m）
 * @param {string} material 材料 key
 * @returns { nodes, members, loads, supports }
 */
function generateBridge(type, span, height, material = 'steel') {
  const mat = MATERIALS[material];
  const E = mat.E, A = DEFAULT_AREA, y = mat.yieldStress, t = mat.tensileStress || mat.yieldStress;
  const panels = type === 'simply' ? 2 : 6;
  const panelW = span / panels;
  const nodes = [], members = [];

  // 下弦節點 (y=0)
  for (let i = 0; i <= panels; i++) {
    nodes.push({ id: `L${i}`, x: i * panelW, y: 0 });
  }

  if (type === 'simply') {
    // 簡支梁：梁靠「彎曲」承重，不是只受軸力的二力桿，不能交給上面的桁架求解器
    // （原本把荷重加在支承 L0 上，桿件軸力永遠 0，SF 恆為 ∞）。
    // 這裡只提供繪圖用的幾何（跨中節點 L1 放集中荷重），內力請改用 solveSimplyBeam()。
    members.push({ id: 'M0', n1Id: 'L0', n2Id: 'L1', E, A, yieldStress: y, tensileStress: t });
    members.push({ id: 'M1', n1Id: 'L1', n2Id: 'L2', E, A, yieldStress: y, tensileStress: t });
    return {
      nodes,
      members,
      loads: [{ nodeId: 'L1', fx: 0, fy: -100000 }],
      supports: [{ nodeId: 'L0', fixX: true, fixY: true }, { nodeId: 'L2', fixX: false, fixY: true }],
      beam: true,
    };
  }

  // 上弦節點 (y = height)
  for (let i = 1; i < panels; i++) {
    nodes.push({ id: `U${i}`, x: i * panelW, y: height });
  }
  const topStart = panels + 1; // index of U1 in nodes[]

  // 下弦桿
  for (let i = 0; i < panels; i++) members.push({ id: `B${i}`, n1Id: `L${i}`, n2Id: `L${i+1}`, E, A, yieldStress: y, tensileStress: t });
  // 上弦桿
  for (let i = 1; i < panels - 1; i++) members.push({ id: `T${i}`, n1Id: `U${i}`, n2Id: `U${i+1}`, E, A, yieldStress: y, tensileStress: t });
  // 端斜桿
  members.push({ id: 'E0', n1Id: 'L0', n2Id: 'U1', E, A, yieldStress: y, tensileStress: t });
  members.push({ id: 'E1', n1Id: `L${panels}`, n2Id: `U${panels-1}`, E, A, yieldStress: y, tensileStress: t });

  if (type === 'pratt') {
    // 豎桿 + V形斜桿（斜桿受拉）
    // 斜桿由上弦往跨中向下傾：左半 Ui→L(i+1)（↘）、右半 U(i+1)→Li（↙），在下弦中央會合成 V
    for (let i = 1; i < panels; i++) {
      members.push({ id: `V${i}`, n1Id: `L${i}`, n2Id: `U${i}`, E, A, yieldStress: y, tensileStress: t });
    }
    for (let i = 1; i < panels - 1; i++) {
      const left = i < panels / 2;
      if (left) members.push({ id: `D${i}`, n1Id: `L${i+1}`, n2Id: `U${i}`, E, A, yieldStress: y, tensileStress: t });
      else      members.push({ id: `D${i}`, n1Id: `L${i}`, n2Id: `U${i+1}`, E, A, yieldStress: y, tensileStress: t });
    }
  } else if (type === 'howe') {
    // 豎桿 + 反V斜桿（斜桿受壓）
    // 斜桿由下弦往跨中向上升：左半 Li→U(i+1)（↗）、右半 L(i+1)→Ui（↖），在上弦中央會合成倒 V
    for (let i = 1; i < panels; i++) {
      members.push({ id: `V${i}`, n1Id: `L${i}`, n2Id: `U${i}`, E, A, yieldStress: y, tensileStress: t });
    }
    for (let i = 1; i < panels - 1; i++) {
      const left = i < panels / 2;
      if (left) members.push({ id: `D${i}`, n1Id: `L${i}`, n2Id: `U${i+1}`, E, A, yieldStress: y, tensileStress: t });
      else      members.push({ id: `D${i}`, n1Id: `L${i+1}`, n2Id: `U${i}`, E, A, yieldStress: y, tensileStress: t });
    }
  } else if (type === 'warren') {
    // Warren 桁架：無豎桿，等腰三角形
    // 上弦節點放在每一格的中點：U1～U6 位於 0.5、1.5 … 5.5 格（6 格要 6 個上弦節點才左右對稱，
    // 原本只有 5 個，右端斜桿 E1 被迫跨 1.5 格、內力左右不對稱）
    for (let i = 1; i < panels; i++) {
      const uNode = nodes.find(n => n.id === `U${i}`);
      if (uNode) uNode.x = (i - 0.5) * panelW;
    }
    nodes.push({ id: `U${panels}`, x: (panels - 0.5) * panelW, y: height });
    members.push({ id: `T${panels-1}`, n1Id: `U${panels-1}`, n2Id: `U${panels}`, E, A, yieldStress: y, tensileStress: t });
    members.find(m => m.id === 'E1').n2Id = `U${panels}`;
    // 內部斜桿（zigzag）：Ui→Li（上→下） + Li→U(i+1)（下→上）各 5 根
    // 與兩端斜桿 E0(L0→U1)、E1(Ln→Un) 合計 12 根斜桿；全橋 13 節點、23 根桿件（2×13−3，靜定）
    for (let i = 1; i < panels; i++) {
      members.push({ id: `DA${i}`, n1Id: `U${i}`, n2Id: `L${i}`, E, A, yieldStress: y, tensileStress: t });
      members.push({ id: `DB${i}`, n1Id: `L${i}`, n2Id: `U${i+1}`, E, A, yieldStress: y, tensileStress: t });
    }
  } else if (type === 'k') {
    // K型桁架：豎桿中點加一個節點 Mi，兩根斜桿從 Mi 分別連到相鄰豎桿的上端與下端，
    // 和豎桿合起來就是一個「K」。左半 K 開口朝跨中、右半鏡射；中央豎桿不分段。
    // 原本兩根斜桿在面板中央交叉、交點沒有節點，其實是 X 形交叉斜撐。
    const mid = panels / 2;
    for (let i = 1; i < panels; i++) {
      if (i === mid) {
        members.push({ id: `V${i}`, n1Id: `L${i}`, n2Id: `U${i}`, E, A, yieldStress: y, tensileStress: t });
        continue;
      }
      nodes.push({ id: `M${i}`, x: i * panelW, y: height / 2 });
      members.push({ id: `VL${i}`, n1Id: `L${i}`, n2Id: `M${i}`, E, A, yieldStress: y, tensileStress: t });
      members.push({ id: `VU${i}`, n1Id: `M${i}`, n2Id: `U${i}`, E, A, yieldStress: y, tensileStress: t });
      const toward = i < mid ? i + 1 : i - 1; // 斜桿連到靠跨中那一根豎桿的上下端
      members.push({ id: `KU${i}`, n1Id: `M${i}`, n2Id: `U${toward}`, E, A: A * 0.8, yieldStress: y, tensileStress: t });
      members.push({ id: `KL${i}`, n1Id: `M${i}`, n2Id: `L${toward}`, E, A: A * 0.8, yieldStress: y, tensileStress: t });
    }
  }

  // 均布荷重：在每個下弦內部節點施加集中力
  const loads = [];
  const totalLoad = -100000; // 100 kN 向下
  for (let i = 1; i < panels; i++) {
    loads.push({ nodeId: `L${i}`, fx: 0, fy: totalLoad / (panels - 1) });
  }

  const supports = [
    { nodeId: 'L0',       fixX: true,  fixY: true  }, // 鉸支承
    { nodeId: `L${panels}`, fixX: false, fixY: true }, // 滾支承
  ];

  return { nodes, members, loads, supports };
}

/**
 * 簡支梁的梁公式（教學用）
 *   跨中集中荷重 P：支承反力各 P/2，跨中彎矩 M_max = P·L/4
 *   矩形實心斷面 b × h：斷面模數 S = b·h² / 6，最大彎曲應力 σ = M / S
 *   梁深取經驗值 h = L / 20、梁寬 b = h / 2
 * @param {number} span 跨度（m）
 * @param {number} loadN 跨中集中荷重（N）
 * @param {string} material 材料 key
 * @returns { M, S, sigma, sf, sfComp, sfTens, b, h, weight }  M: N·m、sigma: Pa、weight: kg；sf = min(受壓側, 受拉側)
 */
const BEAM_SPAN_DEPTH = 20;
function solveSimplyBeam(span, loadN, material = 'steel') {
  const mat = MATERIALS[material];
  const h = span / BEAM_SPAN_DEPTH, b = h / 2;
  const S = b * h * h / 6;
  const M = loadN * span / 4;
  const sigma = M / S;
  // 上緣受壓、下緣受拉，兩側應力同為 σ；取較弱的一側（混凝土是受拉側 2MPa 先裂）
  const tensile = mat.tensileStress || mat.yieldStress;
  const sfComp = sigma > 1e-6 ? mat.yieldStress / sigma : Infinity;
  const sfTens = sigma > 1e-6 ? tensile / sigma : Infinity;
  const sf = Math.min(sfComp, sfTens);
  const weight = b * h * span * mat.density;
  return { M, S, sigma, sf, sfComp, sfTens, b, h, weight };
}

/**
 * 在 Canvas 上繪製桁架（含 FEM 結果著色）
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} W canvas width
 * @param {number} H canvas height
 * @param {{ nodes, members }} truss
 * @param {{ memberForces, safetyFactors }} result — null = 未求解
 * @param {string|null} selectedMemberId
 */
function drawTruss(ctx, W, H, truss, result, selectedMemberId) {
  const { nodes, members } = truss;

  // 計算 bounding box → 置中縮放
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  nodes.forEach(n => {
    minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
    minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
  });
  const pw = W * 0.82, ph = H * 0.70;
  const scaleX = (maxX - minX) < 1e-6 ? 1 : pw / (maxX - minX);
  const scaleY = (maxY - minY) < 1e-6 ? Infinity : ph / (maxY - minY);
  const sc = Math.min(scaleX, scaleY);
  const offX = (W - (maxX - minX) * sc) / 2 - minX * sc;
  const offY = H * 0.85 - maxY * sc; // 底部留空

  const tx = x => x * sc + offX;
  const ty = y => H * 0.85 - y * sc; // Y 軸翻轉（螢幕 y 向下）

  ctx.clearRect(0, 0, W, H);

  // 力標籤的避讓：6 格桁架畫在 600px 寬的畫布上，豎桿、斜桿、端斜桿的中點都在同一高度，
  // 標籤全放中點會疊成一團。這裡沿桿件取幾個候選位置，挑第一個不跟已放好的標籤重疊的。
  const placedLabels = [];
  const labelOverlaps = r => placedLabels.some(q => r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y);
  if (truss.loads) {
    // 先把荷重箭頭＋文字的範圍登記進去，桿件標籤才不會壓到
    truss.loads.forEach(ld => {
      const nd = nodes.find(n => n.id === ld.nodeId);
      if (!nd || !ld.fy || Math.abs(ld.fy) < 1) return;
      placedLabels.push({ x: tx(nd.x) - 16, y: ty(nd.y) - 50, w: 32, h: 46 });
    });
  }

  // 桿件
  members.forEach(m => {
    const ni = nodes.find(n => n.id === m.n1Id);
    const nj = nodes.find(n => n.id === m.n2Id);
    if (!ni || !nj) return;

    const force = result?.memberForces?.[m.id] ?? 0;
    const sf    = result?.safetyFactors?.[m.id];
    const color = result ? memberColor(force, sf) : '#64748b';
    const thick = m.id === selectedMemberId ? 5 : (Math.abs(force) > 1000 ? 3 : 2);

    ctx.beginPath();
    ctx.moveTo(tx(ni.x), ty(ni.y));
    ctx.lineTo(tx(nj.x), ty(nj.y));
    ctx.strokeStyle = color;
    ctx.lineWidth = thick;
    ctx.stroke();

    // 力標籤
    if (result) {
      const kN = (Math.abs(force) < 1 ? 0 : force / 1000).toFixed(1); // 零力桿不要印成 -0.0
      const label = `${force > 0 ? '+' : ''}${kN} kN`;
      ctx.font = 'bold 10px Inter,sans-serif';
      const w = ctx.measureText(label).width + 4, h = 11;
      const x1 = tx(ni.x), y1 = ty(ni.y), x2 = tx(nj.x), y2 = ty(nj.y);
      const Lp = Math.hypot(x2 - x1, y2 - y1) || 1;
      const nx = -(y2 - y1) / Lp, ny = (x2 - x1) / Lp; // 垂直於桿件的單位向量
      let best = null;
      outer: for (const t of [0.5, 0.35, 0.65, 0.25, 0.75]) {
        for (const side of [-1, 1]) {
          const px = x1 + (x2 - x1) * t + nx * side * 9;
          const py = y1 + (y2 - y1) * t + ny * side * 9;
          const r = { x: px - w / 2, y: py - h / 2, w, h };
          if (!best) best = r;
          if (!labelOverlaps(r)) { best = r; break outer; }
        }
      }
      placedLabels.push(best);
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, best.x + w / 2, best.y + h / 2);
    }
  });

  // 節點
  nodes.forEach(n => {
    ctx.beginPath();
    ctx.arc(tx(n.x), ty(n.y), 5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // 支承符號
  const drawPin = (x, y) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 10, y + 16);
    ctx.lineTo(x + 10, y + 16);
    ctx.closePath();
    ctx.fillStyle = '#0f766e';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 18);
    ctx.lineTo(x + 12, y + 18);
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  const drawRoller = (x, y) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 10, y + 16);
    ctx.lineTo(x + 10, y + 16);
    ctx.closePath();
    ctx.fillStyle = '#0d9488';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 8, y + 20, 3, 0, Math.PI * 2);
    ctx.arc(x,     y + 20, 3, 0, Math.PI * 2);
    ctx.arc(x + 8, y + 20, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#0d9488';
    ctx.fill();
  };

  if (truss.supports) {
    truss.supports.forEach((sp, i) => {
      const nd = nodes.find(n => n.id === sp.nodeId);
      if (!nd) return;
      if (sp.fixX && sp.fixY) drawPin(tx(nd.x), ty(nd.y) + 5);
      else                     drawRoller(tx(nd.x), ty(nd.y) + 5);
    });
  }

  // 水平載重箭頭（2026-10 審查：颱風、地震情境有水平力 fx，原本只畫垂直箭頭）
  if (truss.loads) {
    truss.loads.forEach(ld => {
      const nd = nodes.find(n => n.id === ld.nodeId);
      if (!nd || !ld.fx || Math.abs(ld.fx) < 1) return;
      const x0 = tx(nd.x), y0 = ty(nd.y) + 14, dir = Math.sign(ld.fx);
      const xs = x0 - dir * 30, xe = x0 - dir * 4;
      ctx.beginPath(); ctx.moveTo(xs, y0); ctx.lineTo(xe, y0);
      ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(xe + dir * 2, y0); ctx.lineTo(xe - dir * 8, y0 - 5); ctx.lineTo(xe - dir * 8, y0 + 5);
      ctx.fillStyle = '#7c3aed'; ctx.fill();
      ctx.font = 'bold 9px Inter,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${Math.abs(ld.fx / 1000).toFixed(1)} kN`, xs, y0 + 13);
    });
  }

  // 載重箭頭
  if (truss.loads) {
    truss.loads.forEach(ld => {
      const nd = nodes.find(n => n.id === ld.nodeId);
      if (!nd || !ld.fy || Math.abs(ld.fy) < 1) return;
      const x0 = tx(nd.x), y0 = ty(nd.y);
      const len = 32;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - len);
      ctx.lineTo(x0, y0 - 6);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0 - 6, y0 - 14);
      ctx.lineTo(x0, y0 - 4);
      ctx.lineTo(x0 + 6, y0 - 14);
      ctx.fillStyle = '#334155';
      ctx.fill();
      const kN = Math.abs(ld.fy / 1000).toFixed(0);
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 10px Inter,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${kN} kN`, x0, y0 - len - 8);
    });
  }
}
