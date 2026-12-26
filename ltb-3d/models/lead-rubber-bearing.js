// 鉛心橡膠支承墊（隔震支承，LRB）切開教學 3D 模型（單位：mm，Y 朝上，正面朝 +Z，底面在 y = 0）

const COLORS = {
  steelPlate: 0x4d5b6a,
  endPlate: 0x6c7a89,
  shimSteel: 0xc6cfd8,
  leadSilver: 0x8e95a0,
  rubberBlack: 0x1c1e22,
  coverRubber: 0x2b2e35,
  highlightEmissive: 0x3877b8
};

// 幾何尺寸常數（mm）
const FLANGE_SIZE = 900;        // 上下連接鋼板邊長（900 × 900 mm）
const FLANGE_CORNER_R = 24;     // 連接鋼板四角圓角半徑
const FLANGE_T = 30;            // 上下連接鋼板厚度
const FLANGE_BEVEL = 1.5;       // 連接鋼板邊緣小倒角
const BOLT_HOLE_R = 22;         // 錨栓孔半徑（直徑 44 mm）

const CYL_RADIUS = 400;         // 支承墊外徑 800 mm（半徑 400 mm）
const COVER_THICK = 20;         // 外圍橡膠保護層厚度
const CORE_RADIUS = CYL_RADIUS - COVER_THICK; // 內部疊層外半徑 380 mm
const LEAD_RADIUS = 80;         // 中心圓柱鉛心半徑 80 mm（直徑 160 mm）

const END_PLATE_T = 46;         // 上下封板厚度
const RUBBER_COUNT = 12;        // 12 層橡膠
const RUBBER_T = 17;            // 每層橡膠厚度（約 16 mm）
const SHIM_COUNT = 11;          // 11 片薄鋼板
const SHIM_T = 4;               // 每片薄鋼板厚度
const STACK_H = RUBBER_COUNT * RUBBER_T + SHIM_COUNT * SHIM_T; // 248 mm

const Y_END_BOT = FLANGE_T;                    // 30 mm
const Y_STACK_BOT = Y_END_BOT + END_PLATE_T;   // 76 mm
const Y_STACK_TOP = Y_STACK_BOT + STACK_H;     // 324 mm
const Y_FLANGE_TOP = Y_STACK_TOP + END_PLATE_T; // 370 mm
const TOTAL_H = Y_FLANGE_TOP + FLANGE_T;       // 400 mm

// 前方切掉四分之一（+Z 方向 ±45° 扇區移除，保留後方 270°）
const CUT_START_ANGLE = (3 * Math.PI) / 4;
const CUT_END_ANGLE = (9 * Math.PI) / 4;

// 拆開時一層一層往上分開，相鄰兩層之間空 LAYER_GAP；全部走垂直方向，才不會互相穿過
const LAYER_GAP = 16;
const LAYER_LIFT = 40;
const spread = (name, count, first) => Object.fromEntries(Array.from({ length: count }, (_, i) => [name + i, [0, (first + 2 * i) * LAYER_GAP, 0]]));

const SHIFT_MIN = -200;
const SHIFT_MAX = 200;

export const meta = {
  version: 2,
  id: 'lead-rubber-bearing',
  name: '鉛心橡膠支承墊',
  units: 'mm',
  size: { x: FLANGE_SIZE, y: TOTAL_H, z: FLANGE_SIZE },
  sizeTolerance: 0.02,
  sizeSource: '教學示意模型（直徑 800 mm 級隔震支承墊的常見比例，尺寸為設計值）',
  sizeIgnores: [],
  zoom: 0.78, // 開場退遠一點，滑桿拉到 ±200 mm 時下連接板才不會被切掉
  controls: [
    { key: 'shift', label: '地震水平位移', min: SHIFT_MIN, max: SHIFT_MAX, step: 5, value: 0, unit: ' mm', rest: 0 }
  ],
  parts: [
    {
      key: 'bottom',
      label: '下連接板',
      desc: '固定在橋墩或基礎上的下鋼板與下封板，穩固支承整座隔震墊並傳遞地震力。',
      ex: [0, 0, 0], pin: [118.9, 30, 225.8]
    },
    {
      key: 'rubber',
      label: '橡膠層',
      desc: '十二層高彈性黑色橡膠圓片，地震時能水平錯動變形並靠彈性回復原位。',
      ex: [0, LAYER_LIFT, 0], pin: [-77.9, 150.3, -18.2],
      sub: spread('rubber', RUBBER_COUNT, 0)
    },
    {
      key: 'shims',
      label: '薄鋼板',
      desc: '夾在橡膠層間的十一片薄鋼板，限制橡膠往側邊鼓出以承受上方巨大重量。',
      ex: [0, LAYER_LIFT, 0], pin: [-51.7, 137.7, -61],
      sub: spread('shim', SHIM_COUNT, 1)
    },
    {
      key: 'lead',
      label: '鉛心',
      desc: '中心直徑 160 mm 的圓柱鉛心，地震時產生塑性剪切變形來吸收能量。',
      ex: [0, 700, 0]
    },
    {
      key: 'cover',
      label: '橡膠保護層',
      desc: '包覆在疊層外側的橡膠護套，保護內部薄鋼板與橡膠層免受日曬與鏽蝕。',
      ex: [0, 800, 0], pin: [346.3, 241.3, 199.9]
    },
    {
      key: 'top',
      label: '上連接板',
      desc: '鎖固在建築或橋梁底部的上鋼板與上封板，將上部結構重量均勻傳入支承墊。',
      ex: [0, 840, 0]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'lead-rubber-bearing';

  // 記錄需隨地震位移剪切變形的幾何體基準頂點與法線
  const rubberShearRecords = [];
  const shimEntries = [];
  let coverShearRecord = null;
  let leadShearRecord = null;

  // 建立圓角正方形路徑（中心在原點）
  function createRoundedSquareShape(size, radius) {
    const shape = new THREE.Shape();
    const half = size / 2;
    const r = Math.min(radius, half);
    shape.moveTo(-half + r, -half);
    shape.lineTo(half - r, -half);
    shape.quadraticCurveTo(half, -half, half, -half + r);
    shape.lineTo(half, half - r);
    shape.quadraticCurveTo(half, half, half - r, half);
    shape.lineTo(-half + r, half);
    shape.quadraticCurveTo(-half, half, -half, half - r);
    shape.lineTo(-half, -half + r);
    shape.quadraticCurveTo(-half, -half, -half + r, -half);
    return shape;
  }

  // 建立前方切掉 90° 的 270° 環形扇區幾何（底部在 y = 0，頂部在 y = height）
  function createCutRingSectorGeometry(rIn, rOut, height, steps = 1, curveSegments = 48) {
    const shape = new THREE.Shape();
    shape.moveTo(rIn * Math.cos(CUT_START_ANGLE), rIn * Math.sin(CUT_START_ANGLE));
    shape.lineTo(rOut * Math.cos(CUT_START_ANGLE), rOut * Math.sin(CUT_START_ANGLE));
    shape.absarc(0, 0, rOut, CUT_START_ANGLE, CUT_END_ANGLE, false);
    shape.lineTo(rIn * Math.cos(CUT_END_ANGLE), rIn * Math.sin(CUT_END_ANGLE));
    shape.absarc(0, 0, rIn, CUT_END_ANGLE, CUT_START_ANGLE, true);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      steps,
      bevelEnabled: false,
      curveSegments
    });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, height, 0);
    return geo;
  }

  // 建立方形連接鋼板幾何（900 × 900 × 30 mm，含 12 個周邊錨栓孔與小倒角）
  function createFlangeGeometry() {
    const shapeSize = FLANGE_SIZE - 2 * FLANGE_BEVEL;
    const cornerR = FLANGE_CORNER_R - FLANGE_BEVEL;
    const shape = createRoundedSquareShape(shapeSize, cornerR);

    const holeCoords = [
      [-380, -380], [380, -380], [-380, 380], [380, 380],
      [-380, -225], [-380, 225], [380, -225], [380, 225],
      [-225, -380], [225, -380], [-225, 380], [225, 380]
    ];
    const holeR = BOLT_HOLE_R + FLANGE_BEVEL;
    for (const [hx, hy] of holeCoords) {
      const hole = new THREE.Path();
      hole.absarc(hx, hy, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: FLANGE_T - 2 * FLANGE_BEVEL,
      bevelEnabled: true,
      bevelThickness: FLANGE_BEVEL,
      bevelSize: FLANGE_BEVEL,
      bevelSegments: 2,
      curveSegments: 32
    });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, FLANGE_T - FLANGE_BEVEL, 0);
    return geo;
  }

  // 複製幾何體初始頂點與法線，供地震水平位移時無記憶體配置地更新剪切變形
  function createShearRecord(geometry) {
    const pos = geometry.attributes.position;
    const norm = geometry.attributes.normal;
    return {
      geometry,
      pos,
      norm,
      count: pos.count,
      basePos: new Float32Array(pos.array),
      baseNorm: new Float32Array(norm.array)
    };
  }

  // 套用線性水平剪切至局部座標幾何體（dx = dxBot + slope * y0）
  function applyLinearShear(record, dxBot, slope) {
    const { geometry, pos, norm, count, basePos, baseNorm } = record;
    const posArr = pos.array;
    const normArr = norm.array;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      posArr[i3] = basePos[i3] + dxBot + slope * basePos[i3 + 1];

      const nx0 = baseNorm[i3];
      const ny0 = baseNorm[i3 + 1];
      const nz0 = baseNorm[i3 + 2];
      const ny1 = ny0 - slope * nx0;
      const len = Math.hypot(nx0, ny1, nz0);
      if (len > 1e-6) {
        normArr[i3] = nx0 / len;
        normArr[i3 + 1] = ny1 / len;
        normArr[i3 + 2] = nz0 / len;
      }
    }
    pos.needsUpdate = true;
    norm.needsUpdate = true;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  }

  // 套用鉛心分段剪切（上下封板段保持垂直嵌固，中間疊層段線性剪切）
  function applyLeadShear(record, shift) {
    const { geometry, pos, norm, count, basePos, baseNorm } = record;
    const posArr = pos.array;
    const normArr = norm.array;
    const fullSlope = shift / STACK_H;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const y0 = basePos[i3 + 1];
      let dx = 0;
      let slope = 0;
      if (y0 >= Y_STACK_TOP) {
        dx = shift;
        slope = y0 === Y_STACK_TOP ? fullSlope * 0.5 : 0;
      } else if (y0 > Y_STACK_BOT) {
        dx = fullSlope * (y0 - Y_STACK_BOT);
        slope = fullSlope;
      } else if (y0 === Y_STACK_BOT) {
        slope = fullSlope * 0.5;
      }
      posArr[i3] = basePos[i3] + dx;

      const nx0 = baseNorm[i3];
      const ny0 = baseNorm[i3 + 1];
      const nz0 = baseNorm[i3 + 2];
      const ny1 = ny0 - slope * nx0;
      const len = Math.hypot(nx0, ny1, nz0);
      if (len > 1e-6) {
        normArr[i3] = nx0 / len;
        normArr[i3 + 1] = ny1 / len;
        normArr[i3 + 2] = nz0 / len;
      }
    }
    pos.needsUpdate = true;
    norm.needsUpdate = true;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  }

  // 1. 下連接板（bottom）：方形下連接鋼板（y = 0..30）+ 切開式下封板（y = 30..76）
  function buildBottom() {
    const group = new THREE.Group();
    group.name = 'bottom';

    const flangeMat = new THREE.MeshStandardMaterial({
      color: COLORS.steelPlate,
      metalness: 0.72,
      roughness: 0.38
    });
    const endPlateMat = new THREE.MeshStandardMaterial({
      color: COLORS.endPlate,
      metalness: 0.78,
      roughness: 0.34
    });

    const flangeMesh = new THREE.Mesh(createFlangeGeometry(), flangeMat);
    group.add(flangeMesh);

    const endPlateGeo = createCutRingSectorGeometry(LEAD_RADIUS, CYL_RADIUS, END_PLATE_T, 1, 48);
    const endPlateMesh = new THREE.Mesh(endPlateGeo, endPlateMat);
    endPlateMesh.position.y = Y_END_BOT;
    group.add(endPlateMesh);

    return group;
  }

  // 2. 橡膠層（rubber）：12 層黑色橡膠疊層（每層厚 17 mm，r = 80..380）
  function buildRubber() {
    const group = new THREE.Group();
    group.name = 'rubber';

    const rubberMat = new THREE.MeshStandardMaterial({
      color: COLORS.rubberBlack,
      metalness: 0,
      roughness: 0.82
    });

    for (let i = 0; i < RUBBER_COUNT; i++) {
      const yBot = Y_STACK_BOT + i * (RUBBER_T + SHIM_T);
      const layerGeo = createCutRingSectorGeometry(LEAD_RADIUS, CORE_RADIUS, RUBBER_T, 1, 48);
      const layerMesh = new THREE.Mesh(layerGeo, rubberMat);
      layerMesh.name = 'rubber' + i;
      layerMesh.position.y = yBot;
      group.add(layerMesh);

      const yTop = yBot + RUBBER_T;
      const botRefY = i === 0 ? Y_STACK_BOT : yBot - SHIM_T * 0.5;
      const topRefY = i === RUBBER_COUNT - 1 ? Y_STACK_TOP : yTop + SHIM_T * 0.5;
      rubberShearRecords.push({
        record: createShearRecord(layerGeo),
        botFrac: (botRefY - Y_STACK_BOT) / STACK_H,
        topFrac: (topRefY - Y_STACK_BOT) / STACK_H
      });
    }

    return group;
  }

  // 3. 薄鋼板（shims）：11 片內部加勁薄鋼板（每片厚 4 mm，r = 80..380）
  function buildShims() {
    const group = new THREE.Group();
    group.name = 'shims';

    const shimMat = new THREE.MeshStandardMaterial({
      color: COLORS.shimSteel,
      metalness: 0.88,
      roughness: 0.26
    });

    const shimGeo = createCutRingSectorGeometry(LEAD_RADIUS, CORE_RADIUS, SHIM_T, 1, 48);
    for (let j = 0; j < SHIM_COUNT; j++) {
      const yBot = Y_STACK_BOT + RUBBER_T + j * (RUBBER_T + SHIM_T);
      const yCenter = yBot + SHIM_T * 0.5;
      const shimMesh = new THREE.Mesh(shimGeo, shimMat);
      shimMesh.name = 'shim' + j;
      shimMesh.position.y = yBot;
      group.add(shimMesh);

      shimEntries.push({
        mesh: shimMesh,
        frac: (yCenter - Y_STACK_BOT) / STACK_H
      });
    }

    return group;
  }

  // 4. 鉛心（lead）：中心直徑 160 mm 實心圓柱純鉛心（y = 30..370，嵌入上下封板）
  function buildLead() {
    const group = new THREE.Group();
    group.name = 'lead';

    const leadMat = new THREE.MeshStandardMaterial({
      color: COLORS.leadSilver,
      metalness: 0.68,
      roughness: 0.44
    });

    const chamfer = 1.5;
    const profile = [
      new THREE.Vector2(0, Y_END_BOT),
      new THREE.Vector2(LEAD_RADIUS - chamfer, Y_END_BOT),
      new THREE.Vector2(LEAD_RADIUS, Y_END_BOT + chamfer),
      new THREE.Vector2(LEAD_RADIUS, Y_STACK_BOT)
    ];

    const stackSegs = 16;
    for (let k = 1; k < stackSegs; k++) {
      profile.push(new THREE.Vector2(LEAD_RADIUS, Y_STACK_BOT + (k / stackSegs) * STACK_H));
    }

    profile.push(
      new THREE.Vector2(LEAD_RADIUS, Y_STACK_TOP),
      new THREE.Vector2(LEAD_RADIUS, Y_FLANGE_TOP - chamfer),
      new THREE.Vector2(LEAD_RADIUS - chamfer, Y_FLANGE_TOP),
      new THREE.Vector2(0, Y_FLANGE_TOP)
    );

    const leadGeo = new THREE.LatheGeometry(profile, 48);
    const leadMesh = new THREE.Mesh(leadGeo, leadMat);
    group.add(leadMesh);

    leadShearRecord = createShearRecord(leadGeo);
    return group;
  }

  // 5. 橡膠保護層（cover）：外圍 20 mm 厚中空保護橡膠（y = 76..324，r = 380..400）
  function buildCover() {
    const group = new THREE.Group();
    group.name = 'cover';

    const coverMat = new THREE.MeshStandardMaterial({
      color: COLORS.coverRubber,
      metalness: 0,
      roughness: 0.76
    });

    const coverGeo = createCutRingSectorGeometry(CORE_RADIUS, CYL_RADIUS, STACK_H, 8, 48);
    const coverMesh = new THREE.Mesh(coverGeo, coverMat);
    coverMesh.position.y = Y_STACK_BOT;
    group.add(coverMesh);

    coverShearRecord = createShearRecord(coverGeo);
    return group;
  }

  // 6. 上連接板（top）：切開式上封板（y = 324..370）+ 方形上連接鋼板（y = 370..400）
  function buildTop() {
    const group = new THREE.Group();
    group.name = 'top';

    const endPlateMat = new THREE.MeshStandardMaterial({
      color: COLORS.endPlate,
      metalness: 0.78,
      roughness: 0.34
    });
    const flangeMat = new THREE.MeshStandardMaterial({
      color: COLORS.steelPlate,
      metalness: 0.72,
      roughness: 0.38
    });

    const endPlateGeo = createCutRingSectorGeometry(LEAD_RADIUS, CYL_RADIUS, END_PLATE_T, 1, 48);
    const endPlateMesh = new THREE.Mesh(endPlateGeo, endPlateMat);
    endPlateMesh.position.y = Y_STACK_TOP;
    group.add(endPlateMesh);

    const flangeMesh = new THREE.Mesh(createFlangeGeometry(), flangeMat);
    flangeMesh.position.y = Y_FLANGE_TOP;
    group.add(flangeMesh);

    return group;
  }

  const bottom = buildBottom();
  const rubber = buildRubber();
  const shims = buildShims();
  const lead = buildLead();
  const cover = buildCover();
  const top = buildTop();

  root.add(bottom, rubber, shims, lead, cover, top);

  const parts = {
    bottom,
    rubber,
    shims,
    lead,
    cover,
    top
  };

  // 記錄各零件原始自發光設定，供 highlight() 安全還原
  const originalEmissive = new Map();
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (mat.emissive && !originalEmissive.has(mat)) {
        originalEmissive.set(mat, {
          hex: mat.emissive.getHex(),
          intensity: mat.emissiveIntensity !== undefined ? mat.emissiveIntensity : 1
        });
      }
    }
  });

  function updateShift(rawShift) {
    // 滑桿往右拉，地面就往右移。shift 是「上面比下面多錯開多少」，方向和地面相反，所以取負號
    const shift = -Math.min(SHIFT_MAX, Math.max(SHIFT_MIN, rawShift));
    // 地震時動的是地面：下連接板跟著地面移動，上連接板（建築物）留在原位；
    // 中間各層以下連接板為基準往上錯開，所以整組一起平移 -shift
    for (const key of Object.keys(parts)) parts[key].position.x = key === 'top' ? 0 : -shift;

    for (const entry of shimEntries) {
      entry.mesh.position.x = shift * entry.frac;
    }
    for (const item of rubberShearRecords) {
      const dxBot = shift * item.botFrac;
      const dxTop = shift * item.topFrac;
      const slope = (dxTop - dxBot) / RUBBER_T;
      applyLinearShear(item.record, dxBot, slope);
    }
    if (coverShearRecord) {
      applyLinearShear(coverShearRecord, 0, shift / STACK_H);
    }
    if (leadShearRecord) {
      applyLeadShear(leadShearRecord, shift);
    }
  }

  function set(key, value) {
    if (key !== 'shift') return;
    if (value === null || value === '' || typeof value === 'boolean') return;
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    updateShift(num);
  }

  function highlight(key) {
    for (const [mat, orig] of originalEmissive.entries()) {
      mat.emissive.setHex(orig.hex);
      mat.emissiveIntensity = orig.intensity;
    }
    if (key == null || !parts[key]) return;

    parts[key].traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (mat.emissive) {
          mat.emissive.setHex(COLORS.highlightEmissive);
          mat.emissiveIntensity = 0.55;
        }
      }
    });
  }

  function dispose() {
    const geometries = new Set();
    const materials = new Set();
    root.traverse((obj) => {
      if (obj.geometry) geometries.add(obj.geometry);
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          for (const m of obj.material) materials.add(m);
        } else {
          materials.add(obj.material);
        }
      }
    });
    for (const geo of geometries) geo.dispose();
    for (const mat of materials) mat.dispose();
    originalEmissive.clear();
  }

  set('shift', meta.controls[0].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
