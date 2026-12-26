// QFP 積體電路晶片封裝 3D 教學模型（單位：mm，Y 朝上，正面朝 +Z，底面在 y = 0）

const COLORS = {
  moldEpoxy: 0x1c1f24,
  pin1Mark: 0x353b45,
  leadSilver: 0xcbd2da,
  padCopper: 0xc87542,
  siliconBase: 0x2a3038,
  siliconActive: 0x1d3b4e,
  circuitCore: 0x326a7a,
  circuitArray: 0x457c68,
  circuitTrace: 0xb8964e,
  bondPadGold: 0xe2b84c,
  goldWire: 0xebc254,
  highlightEmissive: 0x3877b8
};

// 封裝與內部構造幾何常數（mm）
const OUTER_SIZE = 16.0;       // 含接腳外框寬深（±8.0 mm）
const BODY_SIZE = 14.0;        // 環氧樹脂封裝本體寬深（±7.0 mm）
const BODY_HALF = BODY_SIZE / 2;
const DRAFT_SIZE = 13.76;      // 頂面與底面微內縮脫模階寬度
const CAVITY_SIZE = 12.0;      // 示意用凹穴寬深（±6.0 mm），實物是灌滿的實心樹脂
const CAVITY_HALF = CAVITY_SIZE / 2;

const STANDOFF_H = 0.20;       // 封裝底面離板高度（底面 y = 0 來自接腳底部）
const BODY_H = 1.40;           // 樹脂封裝體總高度（y = 0.20 ~ 1.60）
const PARTING_Y = STANDOFF_H + BODY_H / 2; // 0.90 mm，上下封裝分模線與導線架中心面

const LEAD_T = 0.16;           // 導線架與接腳厚度（y = 0.82 ~ 0.98）
const LEAD_W = 0.44;           // 外部接腳寬度
const INNER_TIP_W = 0.34;      // 內部引腳末端寬度
const INNER_TIP_R = 4.05;      // 內部引腳最內端半徑位置
const PIN_PER_SIDE = 12;       // 每邊接腳數
const PIN_PITCH = 1.0;         // 接腳間距
const INNER_PITCH = 0.60;      // 內部引腳收束間距

const PAD_SIZE = 6.4;          // 銅色晶片承載座邊長
const PAD_H = 0.16;            // 承載座厚度（y = 0.46 ~ 0.62）
const PAD_BOTTOM_Y = 0.46;     // 下封裝體凹槽底面高度

const DIE_SIZE = 4.8;          // 矽晶片邊長
const DIE_H = 0.28;            // 矽晶片本體厚度（y = 0.62 ~ 0.90）
const DIE_PAD_PITCH = 0.38;    // 晶片邊緣焊墊間距
const DIE_PAD_R = 2.18;        // 焊墊中心距晶片中心距離

const WIRE_RADIUS = 0.025;     // 金線半徑
const WIRE_LAND_R = 4.30;      // 金線落在內引腳上的半徑位置

export const meta = {
  version: 2,
  id: 'chip-package',
  name: 'QFP 積體電路晶片封裝',
  units: 'mm',
  size: { x: OUTER_SIZE, y: STANDOFF_H + BODY_H, z: OUTER_SIZE },
  sizeTolerance: 0.02,
  sizeSource: '四邊扁平封裝常見尺寸（本體 14 × 14 × 1.4 mm、含腳 16 × 16 mm）；內部為示意',
  sizeIgnores: [],
  controls: [],
  parts: [
    {
      key: 'mold_top',
      label: '上封裝體',
      desc: '環氧樹脂灌滿成形的外殼，把晶片和金線整個包住；切成上下兩半只是為了看裡面。',
      ex: [0, 24.2, 0]
    },
    {
      key: 'wires',
      label: '金線',
      desc: '四十八條細金線呈弧形連接晶片焊墊與內側接腳，負責傳遞電訊號。',
      ex: [0, 19.2, 0]
    },
    {
      key: 'die',
      label: '矽晶片',
      desc: '中央的方形矽晶圓小塊，表面蝕刻著積體電路與外圍金屬焊墊。',
      ex: [0, 15, 0]
    },
    {
      key: 'leads',
      label: '導線架與接腳',
      desc: '四邊各十二支海鷗翼形金屬接腳，負責將內部訊號連到外部電路板。',
      ex: [0, 10, 0]
    },
    {
      key: 'pad',
      label: '晶片承載座',
      desc: '位於封裝中央的銅色方形金屬片，用來支撐矽晶片並幫助散熱。',
      ex: [0, 5, 0]
    },
    {
      key: 'mold_bottom',
      label: '下封裝體',
      desc: '和上半是同一塊環氧樹脂，實際沒有空腔；凹槽只是示意，方便看承載座與接腳。',
      ex: [0, 0, 0]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'chip-package';

  // 建立逆時針圓角矩形外輪廓
  function createRoundedRectShape(width, height, radius) {
    const shape = new THREE.Shape();
    const x0 = -width / 2;
    const y0 = -height / 2;
    const r = Math.min(radius, width / 2, height / 2);
    shape.moveTo(x0 + r, y0);
    shape.lineTo(x0 + width - r, y0);
    shape.quadraticCurveTo(x0 + width, y0, x0 + width, y0 + r);
    shape.lineTo(x0 + width, y0 + height - r);
    shape.quadraticCurveTo(x0 + width, y0 + height, x0 + width - r, y0 + height);
    shape.lineTo(x0 + r, y0 + height);
    shape.quadraticCurveTo(x0, y0 + height, x0, y0 + height - r);
    shape.lineTo(x0, y0 + r);
    shape.quadraticCurveTo(x0, y0, x0 + r, y0);
    return shape;
  }

  // 建立順時針圓角矩形內孔路徑（供中空封裝體挖洞）
  function createRoundedRectHole(width, height, radius) {
    const path = new THREE.Path();
    const x0 = -width / 2;
    const y0 = -height / 2;
    const r = Math.min(radius, width / 2, height / 2);
    path.moveTo(x0 + r, y0);
    path.quadraticCurveTo(x0, y0, x0, y0 + r);
    path.lineTo(x0, y0 + height - r);
    path.quadraticCurveTo(x0, y0 + height, x0 + r, y0 + height);
    path.lineTo(x0 + width - r, y0 + height);
    path.quadraticCurveTo(x0 + width, y0 + height, x0 + width, y0 + height - r);
    path.lineTo(x0 + width, y0 + r);
    path.quadraticCurveTo(x0 + width, y0, x0 + width - r, y0);
    path.lineTo(x0 + r, y0);
    return path;
  }

  // 建立分模線四角樹脂護齒幾何（閃避最外側接腳通道並貼齊內凹穴）
  function createCornerToothGeo(height) {
    const slotEdge = 5.75;
    const r = 0.35;
    const shape = new THREE.Shape();
    shape.moveTo(CAVITY_HALF, slotEdge);
    shape.lineTo(BODY_HALF, slotEdge);
    shape.lineTo(BODY_HALF, BODY_HALF - r);
    shape.quadraticCurveTo(BODY_HALF, BODY_HALF, BODY_HALF - r, BODY_HALF);
    shape.lineTo(slotEdge, BODY_HALF);
    shape.lineTo(slotEdge, CAVITY_HALF);
    shape.lineTo(CAVITY_HALF, CAVITY_HALF);
    shape.lineTo(CAVITY_HALF, slotEdge);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 32
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }

  // 為上／下封裝體加上與導線架接腳交錯的分模齒槽
  function addPartingTeeth(group, mat, baseY, height) {
    const wallSpan = BODY_HALF - CAVITY_HALF;
    const toothCenterR = (BODY_HALF + CAVITY_HALF) / 2;
    const toothGeo = new THREE.BoxGeometry(wallSpan, height, 0.50);
    const cornerGeo = createCornerToothGeo(height);
    const sideAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

    for (const angle of sideAngles) {
      const sideGroup = new THREE.Group();
      sideGroup.rotation.y = angle;

      // 四個角落護齒
      const cornerMesh = new THREE.Mesh(cornerGeo, mat);
      cornerMesh.position.y = baseY;
      sideGroup.add(cornerMesh);

      // 每邊 12 支接腳之間的 11 顆分模齒
      for (let k = 0; k < PIN_PER_SIDE - 1; k++) {
        const offset = (k - (PIN_PER_SIDE - 2) / 2) * PIN_PITCH;
        const tooth = new THREE.Mesh(toothGeo, mat);
        tooth.position.set(toothCenterR, baseY + height / 2, offset);
        sideGroup.add(tooth);
      }

      group.add(sideGroup);
    }
  }

  // 1. 上封裝體（mold_top）：y = 0.90 ~ 1.60，中空凹穴容納晶片與金線，頂面含第 1 腳凹點
  function buildMoldTop() {
    const group = new THREE.Group();
    group.name = 'mold_top';

    const epoxyMat = new THREE.MeshStandardMaterial({
      color: COLORS.moldEpoxy,
      roughness: 0.58,
      metalness: 0.0
    });
    const markMat = new THREE.MeshStandardMaterial({
      color: COLORS.pin1Mark,
      roughness: 0.48,
      metalness: 0.0
    });

    // 頂部微內縮蓋板（y = 1.54 ~ 1.60），前左角開出第 1 腳辨識凹孔
    const capShape = createRoundedRectShape(DRAFT_SIZE, DRAFT_SIZE, 0.32);
    const pin1Hole = new THREE.Path();
    pin1Hole.absarc(-5.2, -5.2, 0.55, 0, Math.PI * 2, true);
    capShape.holes.push(pin1Hole);

    const capGeo = new THREE.ExtrudeGeometry(capShape, {
      depth: 0.06,
      bevelEnabled: false,
      curveSegments: 32
    });
    capGeo.rotateX(-Math.PI / 2);
    const capMesh = new THREE.Mesh(capGeo, epoxyMat);
    capMesh.position.y = 1.54;
    group.add(capMesh);

    // 第 1 腳凹孔底面圓盤（x = -5.2, z = +5.2，y = 1.54 ~ 1.56）
    const pin1DiscGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.02, 32);
    const pin1Disc = new THREE.Mesh(pin1DiscGeo, markMat);
    pin1Disc.position.set(-5.2, 1.55, 5.2);
    group.add(pin1Disc);

    // 上半實心頂板（y = 1.34 ~ 1.54）
    const topPlateShape = createRoundedRectShape(BODY_SIZE, BODY_SIZE, 0.35);
    const topPlateGeo = new THREE.ExtrudeGeometry(topPlateShape, {
      depth: 0.20,
      bevelEnabled: false,
      curveSegments: 32
    });
    topPlateGeo.rotateX(-Math.PI / 2);
    const topPlateMesh = new THREE.Mesh(topPlateGeo, epoxyMat);
    topPlateMesh.position.y = 1.34;
    group.add(topPlateMesh);

    // 上半中空圍牆（y = 0.98 ~ 1.34）
    const wallShape = createRoundedRectShape(BODY_SIZE, BODY_SIZE, 0.35);
    wallShape.holes.push(createRoundedRectHole(CAVITY_SIZE, CAVITY_SIZE, 0.25));
    const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
      depth: 0.36,
      bevelEnabled: false,
      curveSegments: 32
    });
    wallGeo.rotateX(-Math.PI / 2);
    const wallMesh = new THREE.Mesh(wallGeo, epoxyMat);
    wallMesh.position.y = PARTING_Y + LEAD_T / 2;
    group.add(wallMesh);

    // 上分模線接腳齒槽（y = 0.90 ~ 0.98）
    addPartingTeeth(group, epoxyMat, PARTING_Y, LEAD_T / 2);

    return group;
  }

  // 2. 金線（wires）：48 條由晶片焊墊拱起連至內引腳的細金線（y = 0.92 ~ 1.25）
  function buildWires() {
    const group = new THREE.Group();
    group.name = 'wires';

    const wireMat = new THREE.MeshStandardMaterial({
      color: COLORS.goldWire,
      roughness: 0.26,
      metalness: 0.95
    });

    const sideAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    const fingerSpan = CAVITY_HALF - INNER_TIP_R;
    const landFrac = (WIRE_LAND_R - INNER_TIP_R) / fingerSpan;

    for (let i = 0; i < PIN_PER_SIDE; i++) {
      const idx = i - (PIN_PER_SIDE - 1) / 2;
      const zPad = idx * DIE_PAD_PITCH;
      const zOuter = idx * PIN_PITCH;
      const zInner = idx * INNER_PITCH;
      const zLand = zInner + landFrac * (zOuter - zInner);

      // 依線弧標準軌跡：焊球頸部垂直拉高後平滑拱落至內引腳
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(DIE_PAD_R, 0.92, zPad),
        new THREE.Vector3(DIE_PAD_R + 0.05, 1.12, zPad),
        new THREE.Vector3(2.85, 1.24, zPad * 0.72 + zLand * 0.28),
        new THREE.Vector3(3.62, 1.16, zPad * 0.25 + zLand * 0.75),
        new THREE.Vector3(WIRE_LAND_R, PARTING_Y + LEAD_T / 2, zLand)
      ]);
      const wireGeo = new THREE.TubeGeometry(curve, 12, WIRE_RADIUS, 8, false);

      for (const angle of sideAngles) {
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        wireMesh.rotation.y = angle;
        group.add(wireMesh);
      }
    }

    return group;
  }

  // 3. 矽晶片（die）：貼合於承載座上方（y = 0.62 ~ 0.92），含表面電路區塊與 48 個焊墊
  function buildDie() {
    const group = new THREE.Group();
    group.name = 'die';

    const baseMat = new THREE.MeshStandardMaterial({
      color: COLORS.siliconBase,
      roughness: 0.28,
      metalness: 0.62
    });
    const activeMat = new THREE.MeshStandardMaterial({
      color: COLORS.siliconActive,
      roughness: 0.26,
      metalness: 0.68
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: COLORS.circuitCore,
      roughness: 0.28,
      metalness: 0.75
    });
    const arrayMat = new THREE.MeshStandardMaterial({
      color: COLORS.circuitArray,
      roughness: 0.28,
      metalness: 0.75
    });
    const traceMat = new THREE.MeshStandardMaterial({
      color: COLORS.circuitTrace,
      roughness: 0.26,
      metalness: 0.85
    });
    const padMat = new THREE.MeshStandardMaterial({
      color: COLORS.bondPadGold,
      roughness: 0.25,
      metalness: 0.92
    });

    const dieBottomY = PAD_BOTTOM_Y + PAD_H; // 0.62 mm
    const dieTopY = dieBottomY + DIE_H;      // 0.90 mm

    // 矽晶片主體
    const dieGeo = new THREE.BoxGeometry(DIE_SIZE, DIE_H, DIE_SIZE);
    const dieMesh = new THREE.Mesh(dieGeo, baseMat);
    dieMesh.position.y = dieBottomY + DIE_H / 2;
    group.add(dieMesh);

    // 表面主動電路區底層
    const activeGeo = new THREE.BoxGeometry(3.86, 0.01, 3.86);
    const activeMesh = new THREE.Mesh(activeGeo, activeMat);
    activeMesh.position.y = dieTopY + 0.005;
    group.add(activeMesh);

    // 中央處理核心區塊與周邊對稱邏輯區塊（純幾何結構）
    const coreGeo = new THREE.BoxGeometry(1.36, 0.012, 1.36);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.y = dieTopY + 0.014;
    group.add(coreMesh);

    // 四角記憶體與快取陣列區塊
    const bankGeo = new THREE.BoxGeometry(1.12, 0.012, 0.82);
    const bankCoords = [
      [-1.22, -1.30],
      [1.22, -1.30],
      [-1.22, 1.30],
      [1.22, 1.30]
    ];
    for (const [bx, bz] of bankCoords) {
      const bank = new THREE.Mesh(bankGeo, arrayMat);
      bank.position.set(bx, dieTopY + 0.014, bz);
      group.add(bank);
    }

    // 細金屬電源環與資料匯流排條
    const ringBarW = 3.45;
    const hBusGeo = new THREE.BoxGeometry(ringBarW, 0.008, 0.07);
    const vBusGeo = new THREE.BoxGeometry(0.07, 0.008, ringBarW);
    for (const sign of [-1, 1]) {
      const hBus = new THREE.Mesh(hBusGeo, traceMat);
      hBus.position.set(0, dieTopY + 0.014, sign * 1.78);
      group.add(hBus);

      const vBus = new THREE.Mesh(vBusGeo, traceMat);
      vBus.position.set(sign * 1.78, dieTopY + 0.014, 0);
      group.add(vBus);
    }

    const crossStripGeo = new THREE.BoxGeometry(0.68, 0.01, 0.14);
    for (const sign of [-1, 1]) {
      const stripX = new THREE.Mesh(crossStripGeo, traceMat);
      stripX.position.set(sign * 1.24, dieTopY + 0.014, 0);
      group.add(stripX);

      const stripZ = new THREE.Mesh(crossStripGeo, traceMat);
      stripZ.rotation.y = Math.PI / 2;
      stripZ.position.set(0, dieTopY + 0.014, sign * 1.24);
      group.add(stripZ);
    }

    // 四邊共 48 顆金屬焊墊（y = 0.90 ~ 0.92）
    const bondPadGeo = new THREE.BoxGeometry(0.20, 0.02, 0.20);
    const sideAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    for (const angle of sideAngles) {
      const sideGroup = new THREE.Group();
      sideGroup.rotation.y = angle;
      for (let i = 0; i < PIN_PER_SIDE; i++) {
        const offset = (i - (PIN_PER_SIDE - 1) / 2) * DIE_PAD_PITCH;
        const padMesh = new THREE.Mesh(bondPadGeo, padMat);
        padMesh.position.set(DIE_PAD_R, dieTopY + 0.01, offset);
        sideGroup.add(padMesh);
      }
      group.add(sideGroup);
    }

    return group;
  }

  // 4. 導線架與接腳（leads）：48 支海鷗翼外接腳（y = 0.00 ~ 0.98）與內側扇形引腳
  function buildLeads() {
    const group = new THREE.Group();
    group.name = 'leads';

    const leadMat = new THREE.MeshStandardMaterial({
      color: COLORS.leadSilver,
      roughness: 0.26,
      metalness: 0.90
    });

    // 海鷗翼外接腳側面剖面（r = 5.95 ~ 8.00 mm，底部落在 y = 0.00 mm）
    const gullShape = new THREE.Shape();
    gullShape.moveTo(5.95, 0.98);
    gullShape.lineTo(7.09, 0.98);
    gullShape.quadraticCurveTo(7.17, 0.98, 7.205, 0.908);
    gullShape.lineTo(7.544, 0.214);
    gullShape.quadraticCurveTo(7.57, 0.16, 7.63, 0.16);
    gullShape.lineTo(8.00, 0.16);
    gullShape.lineTo(8.00, 0.00);
    gullShape.lineTo(7.559, 0.00);
    gullShape.quadraticCurveTo(7.469, 0.00, 7.430, 0.081);
    gullShape.lineTo(7.096, 0.766);
    gullShape.quadraticCurveTo(7.070, 0.82, 7.01, 0.82);
    gullShape.lineTo(5.95, 0.82);
    gullShape.closePath();

    const gullGeo = new THREE.ExtrudeGeometry(gullShape, {
      depth: LEAD_W,
      bevelEnabled: false,
      curveSegments: 32
    });
    gullGeo.translate(0, 0, -LEAD_W / 2);

    // 預先建立單邊 12 支內部扇形收束引腳幾何（四邊共用）
    const innerGeos = [];
    const leadBottomY = PARTING_Y - LEAD_T / 2; // 0.82 mm
    for (let i = 0; i < PIN_PER_SIDE; i++) {
      const idx = i - (PIN_PER_SIDE - 1) / 2;
      const zOuter = idx * PIN_PITCH;
      const zInner = idx * INNER_PITCH;

      const fingerShape = new THREE.Shape();
      fingerShape.moveTo(INNER_TIP_R, -(zInner - INNER_TIP_W / 2));
      fingerShape.lineTo(CAVITY_HALF + 0.02, -(zOuter - LEAD_W / 2));
      fingerShape.lineTo(CAVITY_HALF + 0.02, -(zOuter + LEAD_W / 2));
      fingerShape.lineTo(INNER_TIP_R, -(zInner + INNER_TIP_W / 2));
      fingerShape.closePath();

      const fingerGeo = new THREE.ExtrudeGeometry(fingerShape, {
        depth: LEAD_T,
        bevelEnabled: false
      });
      fingerGeo.rotateX(-Math.PI / 2);
      innerGeos.push({ geo: fingerGeo, zOuter });
    }

    const sideAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    for (const angle of sideAngles) {
      const sideGroup = new THREE.Group();
      sideGroup.rotation.y = angle;

      for (let i = 0; i < PIN_PER_SIDE; i++) {
        const { geo, zOuter } = innerGeos[i];

        const outerMesh = new THREE.Mesh(gullGeo, leadMat);
        outerMesh.position.z = zOuter;
        sideGroup.add(outerMesh);

        const innerMesh = new THREE.Mesh(geo, leadMat);
        innerMesh.position.y = leadBottomY;
        sideGroup.add(innerMesh);
      }

      group.add(sideGroup);
    }

    return group;
  }

  // 5. 晶片承載座（pad）：銅色方形導熱座（y = 0.46 ~ 0.62）
  function buildPad() {
    const group = new THREE.Group();
    group.name = 'pad';

    const copperMat = new THREE.MeshStandardMaterial({
      color: COLORS.padCopper,
      roughness: 0.30,
      metalness: 0.88
    });

    const padShape = createRoundedRectShape(PAD_SIZE - 0.10, PAD_SIZE - 0.10, 0.28);
    const padGeo = new THREE.ExtrudeGeometry(padShape, {
      depth: PAD_H - 0.04,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.05,
      bevelSegments: 1,
      curveSegments: 32
    });
    padGeo.rotateX(-Math.PI / 2);

    const padMesh = new THREE.Mesh(padGeo, copperMat);
    padMesh.position.y = PAD_BOTTOM_Y + 0.02;
    group.add(padMesh);

    return group;
  }

  // 6. 下封裝體（mold_bottom）：y = 0.20 ~ 0.90，中空凹槽承接晶片承載座與導線架
  function buildMoldBottom() {
    const group = new THREE.Group();
    group.name = 'mold_bottom';

    const epoxyMat = new THREE.MeshStandardMaterial({
      color: COLORS.moldEpoxy,
      roughness: 0.58,
      metalness: 0.0
    });

    // 底部微內縮底板（y = 0.20 ~ 0.26）
    const baseShape = createRoundedRectShape(DRAFT_SIZE, DRAFT_SIZE, 0.32);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.06,
      bevelEnabled: false,
      curveSegments: 32
    });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, epoxyMat);
    baseMesh.position.y = STANDOFF_H;
    group.add(baseMesh);

    // 凹槽底板實體（y = 0.26 ~ 0.46）
    const floorShape = createRoundedRectShape(BODY_SIZE, BODY_SIZE, 0.35);
    const floorGeo = new THREE.ExtrudeGeometry(floorShape, {
      depth: 0.20,
      bevelEnabled: false,
      curveSegments: 32
    });
    floorGeo.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(floorGeo, epoxyMat);
    floorMesh.position.y = STANDOFF_H + 0.06;
    group.add(floorMesh);

    // 下半中空圍牆（y = 0.46 ~ 0.82）
    const wallShape = createRoundedRectShape(BODY_SIZE, BODY_SIZE, 0.35);
    wallShape.holes.push(createRoundedRectHole(CAVITY_SIZE, CAVITY_SIZE, 0.25));
    const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
      depth: 0.36,
      bevelEnabled: false,
      curveSegments: 32
    });
    wallGeo.rotateX(-Math.PI / 2);
    const wallMesh = new THREE.Mesh(wallGeo, epoxyMat);
    wallMesh.position.y = PAD_BOTTOM_Y;
    group.add(wallMesh);

    // 下分模線接腳齒槽（y = 0.82 ~ 0.90）
    addPartingTeeth(group, epoxyMat, PARTING_Y - LEAD_T / 2, LEAD_T / 2);

    return group;
  }

  const mold_top = buildMoldTop();
  const wires = buildWires();
  const die = buildDie();
  const leads = buildLeads();
  const pad = buildPad();
  const mold_bottom = buildMoldBottom();

  root.add(mold_top, wires, die, leads, pad, mold_bottom);

  const parts = {
    mold_top,
    wires,
    die,
    leads,
    pad,
    mold_bottom
  };

  // 記錄各材質原始自發光設定，供 highlight() 安全還原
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

  function set() {
    // 本模型無可調參數，忽略任何傳入鍵值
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
          mat.emissiveIntensity = 0.65;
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

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
