// 130 型有刷直流馬達 3D 模型（單位：mm，Y 朝上，正面朝 +Z，底面在 y = 0）

const COLORS = {
  steelCase: 0xbec5cc,
  bronzeBearing: 0xc89d54,
  ferriteMagnet: 0x3a3e45,
  siliconSteel: 0x6b737d,
  laminationDark: 0x454b52,
  enameledCopper: 0xc86432,
  bobbinInsulator: 0xd8dfd0,
  shaftSteel: 0xdce2e8,
  commutatorCopper: 0xd88848,
  commutatorHub: 0x3b2820,
  brushBrass: 0xd8a84e,
  capWhite: 0xf0f2f5,
  highlightEmissive: 0x3877b8
};

// 馬達外框與共用軸心常數（mm）
const BODY_W = 20.1;
const BODY_H = 15.1;
const OUTER_R = BODY_W / 2;      // 10.05
const OUTER_HALF_H = BODY_H / 2; // 7.55
const AXIS_Y = OUTER_HALF_H;     // 7.55，確保底面位於 y = 0

const WALL_T = 0.8;
const INNER_R = OUTER_R - WALL_T;         // 9.25
const INNER_HALF_H = OUTER_HALF_H - WALL_T; // 6.75

// 各零件沿 X 軸組裝座標範圍（總長 38.0 mm，置中於 x = -19.0 ~ +19.0）
const CASE_X_MIN = -11.3;
const CASE_WALL_X_MAX = 8.1;
const CASE_FRONT_X_MAX = 8.9;
const CASE_BOSS_X_MAX = 9.7;

const CAP_BOSS_X_MIN = -17.0;
const CAP_REAR_X_MIN = -16.2;
const CAP_CAVITY_X_MIN = -15.0;
const CAP_SPIGOT_X_MAX = -10.3;

const MAGNET_X_MIN = -7.5;
const MAGNET_X_MAX = 4.5;

const CORE_X_MIN = -4.5;
const CORE_X_MAX = 2.5;

const COIL_X_MIN = -5.6;
const COIL_X_MAX = 3.6;

const SHAFT_X_MIN = -16.2;
const SHAFT_X_MAX = 19.0;
const SHAFT_R = 1.0;

const COMM_X_MIN = -9.8;
const COMM_X_MAX = -6.2;

const BRUSH_X_MIN = -19.0;
const BRUSH_X_MAX = -8.5;

const POLE_COUNT = 3;

export const meta = {
  id: 'dc-motor',
  version: 2,
  name: '130 型有刷直流馬達',
  units: 'mm',
  view: [0.75, 0.75, 1.1],
  size: { x: 38, y: 15.1, z: 20.1 },
  sizeTolerance: 0.02,
  sizeSource: '130 型馬達常見型錄尺寸（殼 20.1 × 15.1 × 25.1 mm、軸徑 2 mm）；內部為估計',
  sizeIgnores: [],
  controls: [
    { key: 'angle', label: '轉子轉角', min: 0, max: 360, step: 1, value: 0, unit: '°' }
  ],
  // 拆開量（ex）：全長要在原本 38 mm 的 3 倍以內。轉軸最長，只抽出一段，尾端留在鋼殼的軸孔裡；
  // 線圈的 10 不能再縮，再小就和鐵心疊在一起
  parts: [
    {
      key: 'case',
      label: '鋼殼',
      desc: '中空扁圓形鍍鋅鋼殼，保護內部磁鐵與轉子，並形成磁路導磁外框。',
      ex: [39.5, 0, 0]
    },
    {
      key: 'magnets',
      label: '永久磁鐵',
      desc: '貼附在鋼殼左右兩側圓弧內壁的兩片弧形磁鐵，提供轉子旋轉所需的穩定磁場。',
      ex: [22.5, 0, 0], pin: [-7.5, 5.4, 7.3]
    },
    {
      key: 'core',
      label: '轉子鐵心',
      desc: '三極 T 字形矽鋼片疊壓鐵心，用來集中線圈磁力線並減少渦流損耗。',
      ex: [0, 0, 0], pin: [0.2, 4.6, 2.5]
    },
    {
      key: 'coils',
      label: '線圈',
      desc: '纏繞在轉子鐵心三極上的漆包銅線繞組，通電後產生電磁鐵磁極。',
      ex: [10, 0, 0]
    },
    {
      key: 'shaft',
      label: '轉軸',
      desc: '貫穿轉子與前後軸承的直徑 2 mm 鋼軸，將馬達旋轉動力輸出到外部。',
      ex: [55, 0, 0], pin: [7.9, 0.5, 0.8]
    },
    {
      key: 'commutator',
      label: '換向器',
      desc: '由三片彼此絕緣的銅片組成，隨轉子旋轉並配合電刷切換電流方向。',
      ex: [-6, 0, 0]
    },
    {
      key: 'brushes',
      label: '電刷與端子',
      desc: '兩片彈性銅片電刷與後方接線端子，將外部電源的電流傳導至換向器。',
      ex: [-12.5, 0, 0], pin: [-10, 1, 3.6]
    },
    {
      key: 'cap',
      label: '尾蓋',
      desc: '白色塑膠尾蓋，固定電刷端子、支撐轉軸後端軸承並封閉馬達尾部。',
      ex: [-22, 0, 0]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'dc-motor';

  // 建立 130 馬達特有的扁圓外輪廓（或反向繞行作為內孔路徑）
  function createFlatRoundPath(radius, halfH, asHole = false) {
    const path = asHole ? new THREE.Path() : new THREE.Shape();
    const theta = Math.asin(halfH / radius);
    const zEdge = Math.sqrt(radius * radius - halfH * halfH);

    if (!asHole) {
      path.moveTo(zEdge, -halfH);
      path.absarc(0, 0, radius, -theta, theta, false);
      path.lineTo(-zEdge, halfH);
      path.absarc(0, 0, radius, Math.PI - theta, Math.PI + theta, false);
      path.closePath();
    } else {
      path.moveTo(zEdge, halfH);
      path.absarc(0, 0, radius, theta, -theta, true);
      path.lineTo(-zEdge, -halfH);
      path.absarc(0, 0, radius, Math.PI + theta, Math.PI - theta, true);
      path.closePath();
    }
    return path;
  }

  // 建立直角矩形路徑（用於線圈內孔與尾蓋端子穿孔，避免無謂細分三角面）
  function createRectPath(width, height, cx = 0, cy = 0, asHole = false) {
    const path = asHole ? new THREE.Path() : new THREE.Shape();
    const x0 = cx - width / 2;
    const x1 = cx + width / 2;
    const y0 = cy - height / 2;
    const y1 = cy + height / 2;

    if (!asHole) {
      path.moveTo(x0, y0);
      path.lineTo(x1, y0);
      path.lineTo(x1, y1);
      path.lineTo(x0, y1);
    } else {
      path.moveTo(x0, y1);
      path.lineTo(x1, y1);
      path.lineTo(x1, y0);
      path.lineTo(x0, y0);
    }
    path.closePath();
    return path;
  }

  // 建立圓角矩形路徑（可用於線圈外廓與接線端子）
  function createRoundedRectPath(width, height, radius, cx = 0, cy = 0, asHole = false) {
    const path = asHole ? new THREE.Path() : new THREE.Shape();
    const r = Math.min(radius, width / 2, height / 2);
    const x0 = cx - width / 2;
    const x1 = cx + width / 2;
    const y0 = cy - height / 2;
    const y1 = cy + height / 2;

    if (!asHole) {
      path.moveTo(x0 + r, y0);
      path.lineTo(x1 - r, y0);
      path.quadraticCurveTo(x1, y0, x1, y0 + r);
      path.lineTo(x1, y1 - r);
      path.quadraticCurveTo(x1, y1, x1 - r, y1);
      path.lineTo(x0 + r, y1);
      path.quadraticCurveTo(x0, y1, x0, y1 - r);
      path.lineTo(x0, y0 + r);
      path.quadraticCurveTo(x0, y0, x0 + r, y0);
    } else {
      path.moveTo(x0 + r, y1);
      path.lineTo(x1 - r, y1);
      path.quadraticCurveTo(x1, y1, x1, y1 - r);
      path.lineTo(x1, y0 + r);
      path.quadraticCurveTo(x1, y0, x1 - r, y0);
      path.lineTo(x0 + r, y0);
      path.quadraticCurveTo(x0, y0, x0, y0 + r);
      path.lineTo(x0, y1 - r);
      path.quadraticCurveTo(x0, y1, x0 + r, y1);
    }
    return path;
  }

  // 建立沿 +X 軸擠出的圓環（外半徑、內半徑、厚度）
  function createRingAlongX(outerR, innerR, depth, segments = 36) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    if (innerR > 0) {
      const hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: segments
    });
    geo.rotateY(Math.PI / 2);
    return geo;
  }

  // 1. 鋼殼（case）：中空扁圓筒身 + 含散熱孔前壁 + 前軸承凸台與銅襯套
  function buildCase() {
    const group = new THREE.Group();
    group.name = 'case';
    group.position.set(0, AXIS_Y, 0);

    const steelMat = new THREE.MeshStandardMaterial({
      color: COLORS.steelCase,
      metalness: 0.85,
      roughness: 0.34
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: COLORS.bronzeBearing,
      metalness: 0.82,
      roughness: 0.32
    });

    // 中空主殼體（x = -11.3 ~ +8.1）
    const barrelShape = createFlatRoundPath(OUTER_R, OUTER_HALF_H, false);
    barrelShape.holes.push(createFlatRoundPath(INNER_R, INNER_HALF_H, true));
    const barrelGeo = new THREE.ExtrudeGeometry(barrelShape, {
      depth: CASE_WALL_X_MAX - CASE_X_MIN,
      bevelEnabled: false,
      curveSegments: 36
    });
    barrelGeo.rotateY(Math.PI / 2);
    const barrelMesh = new THREE.Mesh(barrelGeo, steelMat);
    barrelMesh.position.x = CASE_X_MIN;
    group.add(barrelMesh);

    // 前封口端壁（x = +8.1 ~ +8.9，中央留軸孔，兩側各設 1 個散熱通風孔）
    const frontShape = createFlatRoundPath(OUTER_R, OUTER_HALF_H, false);
    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, 1.45, 0, Math.PI * 2, true);
    frontShape.holes.push(centerHole);

    for (const side of [-1, 1]) {
      const ventHole = new THREE.Path();
      ventHole.absarc(side * 5.8, 0, 1.5, 0, Math.PI * 2, true);
      frontShape.holes.push(ventHole);
    }

    const frontGeo = new THREE.ExtrudeGeometry(frontShape, {
      depth: CASE_FRONT_X_MAX - CASE_WALL_X_MAX,
      bevelEnabled: false,
      curveSegments: 36
    });
    frontGeo.rotateY(Math.PI / 2);
    const frontMesh = new THREE.Mesh(frontGeo, steelMat);
    frontMesh.position.x = CASE_WALL_X_MAX;
    group.add(frontMesh);

    // 前端軸承凸台（x = +8.9 ~ +9.7）
    const bossGeo = createRingAlongX(3.05, 1.45, CASE_BOSS_X_MAX - CASE_FRONT_X_MAX, 36);
    const bossMesh = new THREE.Mesh(bossGeo, steelMat);
    bossMesh.position.x = CASE_FRONT_X_MAX;
    group.add(bossMesh);

    // 前端含油青銅軸承襯套（x = +8.6 ~ +9.7，內孔半徑 1.05 mm 配合 1.00 mm 轉軸）
    const bushingGeo = createRingAlongX(1.45, 1.05, CASE_BOSS_X_MAX - 8.6, 36);
    const bushingMesh = new THREE.Mesh(bushingGeo, bronzeMat);
    bushingMesh.position.x = 8.6;
    group.add(bushingMesh);

    return group;
  }

  // 2. 永久磁鐵（magnets）：左右兩片貼附鋼殼圓弧內壁的弧形鐵氧體磁鐵（上下平面側不放磁鐵）
  function buildMagnets() {
    const group = new THREE.Group();
    group.name = 'magnets';
    group.position.set(0, AXIS_Y, 0);

    const magnetMat = new THREE.MeshStandardMaterial({
      color: COLORS.ferriteMagnet,
      metalness: 0.0,
      roughness: 0.75
    });

    // 外輪廓預留 0.10 mm 倒角空間，使擠出後恰好貼合鋼殼圓弧內壁（半徑 9.20）
    // 每片涵蓋 ±45°，上下緣高 ±6.5 mm，在鋼殼平面內壁（±6.75 mm）以內
    const bevel = 0.10;
    const outR = 9.20 - bevel;
    const inR = 5.65 + bevel;
    const spanStart = (-45 * Math.PI) / 180;
    const spanEnd = -spanStart;

    const sideShape = new THREE.Shape();
    sideShape.moveTo(inR * Math.cos(spanStart), inR * Math.sin(spanStart));
    sideShape.lineTo(outR * Math.cos(spanStart), outR * Math.sin(spanStart));
    sideShape.absarc(0, 0, outR, spanStart, spanEnd, false);
    sideShape.lineTo(inR * Math.cos(spanEnd), inR * Math.sin(spanEnd));
    sideShape.absarc(0, 0, inR, spanEnd, spanStart, true);

    const magGeo = new THREE.ExtrudeGeometry(sideShape, {
      depth: (MAGNET_X_MAX - MAGNET_X_MIN) - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      curveSegments: 32
    });
    magGeo.rotateY(Math.PI / 2);

    // 截面轉到 x 軸方向後，第一片在 -Z 側；第二片繞 x 軸轉 180° 到 +Z 側
    for (const turn of [0, Math.PI]) {
      const magnet = new THREE.Mesh(magGeo, magnetMat);
      magnet.rotation.x = turn;
      magnet.position.x = MAGNET_X_MIN + bevel;
      group.add(magnet);
    }

    return group;
  }

  // 3. 轉子鐵心（core）：三極 T 字形矽鋼片疊壓結構
  function buildCore() {
    const group = new THREE.Group();
    group.name = 'core';
    group.position.set(0, AXIS_Y, 0);

    const steelMat = new THREE.MeshStandardMaterial({
      color: COLORS.siliconSteel,
      metalness: 0.78,
      roughness: 0.42
    });
    const spacerMat = new THREE.MeshStandardMaterial({
      color: COLORS.laminationDark,
      metalness: 0.65,
      roughness: 0.5
    });

    function rot2(x, y, ang) {
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      return [x * c - y * s, x * s + y * c];
    }

    const rHub = 2.0;
    const halfNeck = 1.1;
    const xHub = Math.sqrt(rHub * rHub - halfNeck * halfNeck);
    const hubAng = Math.atan2(halfNeck, xHub);
    const xNeckEnd = 4.05;
    const rShoeOut = 5.20;
    const shoeHalfAng = (36 * Math.PI) / 180;
    const shoeCornerX = rShoeOut * Math.cos(shoeHalfAng);
    const shoeCornerY = rShoeOut * Math.sin(shoeHalfAng);

    const coreShape = new THREE.Shape();
    for (let k = 0; k < POLE_COUNT; k++) {
      const a0 = Math.PI / 2 + (k * 2 * Math.PI) / POLE_COUNT;
      const pStart = rot2(xHub, -halfNeck, a0);
      if (k === 0) {
        coreShape.moveTo(pStart[0], pStart[1]);
      } else {
        coreShape.lineTo(pStart[0], pStart[1]);
      }

      const pNeck1 = rot2(xNeckEnd, -halfNeck, a0);
      const pShoe1 = rot2(shoeCornerX, -shoeCornerY, a0);
      const pNeck2 = rot2(xNeckEnd, halfNeck, a0);
      const pHubEnd = rot2(xHub, halfNeck, a0);

      coreShape.lineTo(pNeck1[0], pNeck1[1]);
      coreShape.lineTo(pShoe1[0], pShoe1[1]);
      coreShape.absarc(0, 0, rShoeOut, a0 - shoeHalfAng, a0 + shoeHalfAng, false);
      coreShape.lineTo(pNeck2[0], pNeck2[1]);
      coreShape.lineTo(pHubEnd[0], pHubEnd[1]);
      coreShape.absarc(0, 0, rHub, a0 + hubAng, a0 + (2 * Math.PI) / POLE_COUNT - hubAng, false);
    }
    coreShape.closePath();

    // 中央轉軸孔（半徑 1.02 mm）
    const shaftHole = new THREE.Path();
    shaftHole.absarc(0, 0, 1.02, 0, Math.PI * 2, true);
    coreShape.holes.push(shaftHole);

    // 以 5 片矽鋼片與 4 層深色氧化絕緣層疊壓出總長 7.0 mm 的鐵心
    const sliceCount = 5;
    const totalLen = CORE_X_MAX - CORE_X_MIN; // 7.0
    const spacerT = 0.16;
    const plateT = (totalLen - (sliceCount - 1) * spacerT) / sliceCount;

    const plateGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: plateT,
      bevelEnabled: false,
      curveSegments: 32
    });
    plateGeo.rotateY(Math.PI / 2);

    const spacerGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: spacerT,
      bevelEnabled: false,
      curveSegments: 32
    });
    spacerGeo.rotateY(Math.PI / 2);

    let cursorX = CORE_X_MIN;
    for (let i = 0; i < sliceCount; i++) {
      const plate = new THREE.Mesh(plateGeo, steelMat);
      plate.position.x = cursorX;
      group.add(plate);
      cursorX += plateT;

      if (i < sliceCount - 1) {
        const spacer = new THREE.Mesh(spacerGeo, spacerMat);
        spacer.position.x = cursorX;
        group.add(spacer);
        cursorX += spacerT;
      }
    }

    return group;
  }

  // 4. 線圈（coils）：三組中空漆包銅線繞組與槽內絕緣護套
  function buildCoils() {
    const group = new THREE.Group();
    group.name = 'coils';
    group.position.set(0, AXIS_Y, 0);

    const copperMat = new THREE.MeshStandardMaterial({
      color: COLORS.enameledCopper,
      metalness: 0.86,
      roughness: 0.28
    });
    const insulatorMat = new THREE.MeshStandardMaterial({
      color: COLORS.bobbinInsulator,
      metalness: 0.0,
      roughness: 0.65
    });

    const coilCenterX = (COIL_X_MIN + COIL_X_MAX) / 2; // -1.0
    const coilLen = COIL_X_MAX - COIL_X_MIN;           // 9.2

    // 內層槽絕緣護套（貼合鐵心頸部，保留中空通道）
    const bobShape = createRectPath(coilLen - 1.2, 2.75, coilCenterX, 0, false);
    bobShape.holes.push(createRectPath(7.1, 2.3, coilCenterX, 0, true));
    const bobGeo = new THREE.ExtrudeGeometry(bobShape, {
      depth: 1.55,
      bevelEnabled: false,
      curveSegments: 32
    });
    bobGeo.rotateX(Math.PI / 2);

    // 漆包銅線單層線圈環（含單段斜角倒角模擬線徑），堆疊 4 層呈現纏繞質感
    const wireRingShape = createRoundedRectPath(coilLen - 0.20, 3.30, 0.70, coilCenterX, 0, false);
    wireRingShape.holes.push(createRectPath(7.55, 2.70, coilCenterX, 0, true)); // 內緣收在絕緣護套裡面，不和護套內壁疊在同一面
    const wireRingGeo = new THREE.ExtrudeGeometry(wireRingShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.10,
      bevelSegments: 1,
      curveSegments: 32
    });
    wireRingGeo.rotateX(Math.PI / 2);

    // 引線：每個線圈的頭、尾各一條，接到兩側相鄰換向片的接線勾（勾在極中心兩側各 60° 的槽口）
    const leadR = 0.13;
    const leadFrom = [-5.25, 2.57, 1.30]; // 線圈最內層的端部
    const leadTo = [COMM_X_MAX - 0.05, 1.30, 2.00]; // 接線勾朝鐵心的那一面

    for (let k = 0; k < POLE_COUNT; k++) {
      const poleCoil = new THREE.Group();
      poleCoil.rotation.x = (k * 2 * Math.PI) / POLE_COUNT;

      const bobMesh = new THREE.Mesh(bobGeo, insulatorMat);
      bobMesh.position.y = 3.92;
      poleCoil.add(bobMesh);

      const layerCount = 4;
      const yStart = 2.65;
      const yStep = 0.38;
      for (let layer = 0; layer < layerCount; layer++) {
        const ring = new THREE.Mesh(wireRingGeo, copperMat);
        ring.position.y = yStart + layer * yStep;
        poleCoil.add(ring);
      }

      for (const side of [-1, 1]) {
        const from = new THREE.Vector3(leadFrom[0], leadFrom[1], side * leadFrom[2]);
        const to = new THREE.Vector3(leadTo[0], leadTo[1], side * leadTo[2]);
        const dir = to.clone().sub(from);
        const lead = new THREE.Mesh(new THREE.CylinderGeometry(leadR, leadR, dir.length(), 16), copperMat);
        lead.position.copy(from).add(to).multiplyScalar(0.5);
        lead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        poleCoil.add(lead);
      }

      group.add(poleCoil);
    }

    return group;
  }

  // 5. 轉軸（shaft）：直徑 2 mm 貫穿軸體與前後小倒角
  function buildShaft() {
    const group = new THREE.Group();
    group.name = 'shaft';
    group.position.set(0, AXIS_Y, 0);

    const shaftMat = new THREE.MeshStandardMaterial({
      color: COLORS.shaftSteel,
      metalness: 0.92,
      roughness: 0.25
    });

    const totalLen = SHAFT_X_MAX - SHAFT_X_MIN; // 35.2
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.75, 0.0),
      new THREE.Vector2(SHAFT_R, 0.3),
      new THREE.Vector2(SHAFT_R, 11.7),
      new THREE.Vector2(1.015, 11.75), // 鐵心壓配微凸區段
      new THREE.Vector2(1.015, 18.65),
      new THREE.Vector2(SHAFT_R, 18.7),
      new THREE.Vector2(SHAFT_R, totalLen - 0.4),
      new THREE.Vector2(0.70, totalLen),
      new THREE.Vector2(0.0, totalLen)
    ];

    const shaftGeo = new THREE.LatheGeometry(profile, 40);
    shaftGeo.rotateZ(-Math.PI / 2);
    const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
    shaftMesh.position.x = SHAFT_X_MIN;
    group.add(shaftMesh);

    return group;
  }

  // 6. 換向器（commutator）：絕緣軸套與三片分離式銅片
  function buildCommutator() {
    const group = new THREE.Group();
    group.name = 'commutator';
    group.position.set(0, AXIS_Y, 0);

    const hubMat = new THREE.MeshStandardMaterial({
      color: COLORS.commutatorHub,
      metalness: 0.0,
      roughness: 0.65
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: COLORS.commutatorCopper,
      metalness: 0.88,
      roughness: 0.26
    });

    // 絕緣內軸套（x = -9.8 ~ -6.2）
    const hubGeo = createRingAlongX(2.05, 1.02, COMM_X_MAX - COMM_X_MIN, 36);
    const hubMesh = new THREE.Mesh(hubGeo, hubMat);
    hubMesh.position.x = COMM_X_MIN;
    group.add(hubMesh);

    // 三片彼此絕緣的銅片（每片涵蓋 106° 圓弧，留 14° 絕緣間隙）
    // 片中心對著兩極之間的槽、縫對準極中心：磁鐵與電刷都在左右兩側，極轉到正對磁鐵時才換向
    const segArc = (106 * Math.PI) / 180;
    const segRIn = 2.05;
    const segROut = 2.45;
    const segLen = 3.0; // x = -9.6 ~ -6.6

    for (let k = 0; k < POLE_COUNT; k++) {
      const aCenter = Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / POLE_COUNT;
      const aStart = aCenter - segArc / 2;
      const aEnd = aCenter + segArc / 2;

      const segShape = new THREE.Shape();
      segShape.moveTo(segRIn * Math.cos(aStart), segRIn * Math.sin(aStart));
      segShape.lineTo(segROut * Math.cos(aStart), segROut * Math.sin(aStart));
      segShape.absarc(0, 0, segROut, aStart, aEnd, false);
      segShape.lineTo(segRIn * Math.cos(aEnd), segRIn * Math.sin(aEnd));
      segShape.absarc(0, 0, segRIn, aEnd, aStart, true);

      const segGeo = new THREE.ExtrudeGeometry(segShape, {
        depth: segLen,
        bevelEnabled: false,
        curveSegments: 32
      });
      segGeo.rotateY(Math.PI / 2);
      const segMesh = new THREE.Mesh(segGeo, copperMat);
      segMesh.position.x = COMM_X_MIN + 0.2;
      group.add(segMesh);

      // 前端接線勾片（x = -6.6 ~ -6.2）
      const hookGeo = new THREE.BoxGeometry(0.4, 0.55, 0.55);
      const hookMesh = new THREE.Mesh(hookGeo, copperMat);
      const hookR = 2.38;
      hookMesh.position.set(
        COMM_X_MAX - 0.2,
        hookR * Math.sin(aCenter),
        -hookR * Math.cos(aCenter)
      );
      hookMesh.rotation.x = aCenter - Math.PI / 2;
      group.add(hookMesh);
    }

    return group;
  }

  // 7. 電刷與端子（brushes）：左右兩組彈性銅片電刷與穿出尾蓋的接線端子
  function buildBrushes() {
    const group = new THREE.Group();
    group.name = 'brushes';
    group.position.set(0, AXIS_Y, 0);

    const brassMat = new THREE.MeshStandardMaterial({
      color: COLORS.brushBrass,
      metalness: 0.88,
      roughness: 0.28
    });

    // 接線端子片（含焊線孔，x = -19.0 ~ -15.0）
    const tabLen = 4.0;
    const tabShape = createRoundedRectPath(tabLen, 3.2, 0.4, BRUSH_X_MIN + tabLen / 2, 0, false);
    const solderHole = new THREE.Path();
    solderHole.absarc(BRUSH_X_MIN + 1.4, 0, 0.65, 0, Math.PI * 2, true);
    tabShape.holes.push(solderHole);

    const tabGeo = new THREE.ExtrudeGeometry(tabShape, {
      depth: 0.45,
      bevelEnabled: false,
      curveSegments: 32
    });
    tabGeo.translate(0, 0, -0.225);

    // 內部彎折固定座與彈性電刷臂
    const mountGeo = new THREE.BoxGeometry(2.4, 3.2, 0.45);
    const fingerGeo = new THREE.BoxGeometry(5.6, 0.85, 0.24); // 兩端分別接到固定座與換向片

    for (const side of [-1, 1]) {
      const zTab = side * 5.8;

      const tabMesh = new THREE.Mesh(tabGeo, brassMat);
      tabMesh.position.z = zTab;
      group.add(tabMesh);

      const mountMesh = new THREE.Mesh(mountGeo, brassMat);
      mountMesh.position.set(-14.0, 0, zTab);
      group.add(mountMesh);

      // 雙叉彈性電刷片，從固定座斜向貼近換向器兩側（z = ±2.50）
      const armMidX = (-13.0 + BRUSH_X_MAX) / 2;
      const armMidZ = (zTab + side * 2.50) / 2;
      const armAngle = Math.atan2(side * 2.50 - zTab, BRUSH_X_MAX - (-13.0));

      for (const yOff of [-0.6, 0.6]) {
        const finger = new THREE.Mesh(fingerGeo, brassMat);
        finger.position.set(armMidX, yOff, armMidZ);
        finger.rotation.y = -armAngle;
        group.add(finger);
      }
    }

    return group;
  }

  // 8. 尾蓋（cap）：白色中空塑膠尾蓋、含端子插槽後壁與後軸承凸台
  function buildCap() {
    const group = new THREE.Group();
    group.name = 'cap';
    group.position.set(0, AXIS_Y, 0);

    const capMat = new THREE.MeshStandardMaterial({
      color: COLORS.capWhite,
      metalness: 0.0,
      roughness: 0.45
    });

    // 前端插榫（x = -11.3 ~ -10.3，塞入鋼殼內部）
    const spigotShape = createFlatRoundPath(9.20, 6.70, false);
    spigotShape.holes.push(createFlatRoundPath(7.60, 5.30, true));
    const spigotGeo = new THREE.ExtrudeGeometry(spigotShape, {
      depth: CAP_SPIGOT_X_MAX - CASE_X_MIN,
      bevelEnabled: false,
      curveSegments: 36
    });
    spigotGeo.rotateY(Math.PI / 2);
    const spigotMesh = new THREE.Mesh(spigotGeo, capMat);
    spigotMesh.position.x = CASE_X_MIN;
    group.add(spigotMesh);

    // 尾蓋中空外殼段（x = -15.0 ~ -11.3）
    const bodyShape = createFlatRoundPath(OUTER_R, OUTER_HALF_H, false);
    bodyShape.holes.push(createFlatRoundPath(7.60, 5.30, true));
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: CASE_X_MIN - CAP_CAVITY_X_MIN,
      bevelEnabled: false,
      curveSegments: 36
    });
    bodyGeo.rotateY(Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, capMat);
    bodyMesh.position.x = CAP_CAVITY_X_MIN;
    group.add(bodyMesh);

    // 尾蓋後端壁（x = -16.2 ~ -15.0，保留軸孔、散熱孔與兩道端子穿孔）
    const rearShape = createFlatRoundPath(OUTER_R, OUTER_HALF_H, false);
    const shaftHole = new THREE.Path();
    shaftHole.absarc(0, 0, 1.05, 0, Math.PI * 2, true);
    rearShape.holes.push(shaftHole);

    for (const side of [-1, 1]) {
      rearShape.holes.push(createRectPath(0.75, 3.55, side * 5.8, 0, true));

      const coolHole = new THREE.Path();
      coolHole.absarc(0, side * 4.5, 1.15, 0, Math.PI * 2, true);
      rearShape.holes.push(coolHole);
    }

    const rearGeo = new THREE.ExtrudeGeometry(rearShape, {
      depth: CAP_CAVITY_X_MIN - CAP_REAR_X_MIN,
      bevelEnabled: false,
      curveSegments: 36
    });
    rearGeo.rotateY(Math.PI / 2);
    const rearMesh = new THREE.Mesh(rearGeo, capMat);
    rearMesh.position.x = CAP_REAR_X_MIN;
    group.add(rearMesh);

    // 後端軸承凸台（x = -17.0 ~ -16.2）
    const rearBossGeo = createRingAlongX(3.05, 1.05, CAP_REAR_X_MIN - CAP_BOSS_X_MIN, 36);
    const rearBossMesh = new THREE.Mesh(rearBossGeo, capMat);
    rearBossMesh.position.x = CAP_BOSS_X_MIN;
    group.add(rearBossMesh);

    return group;
  }

  const motorCase = buildCase();
  const magnets = buildMagnets();
  const core = buildCore();
  const coils = buildCoils();
  const shaft = buildShaft();
  const commutator = buildCommutator();
  const brushes = buildBrushes();
  const cap = buildCap();

  root.add(motorCase, magnets, core, coils, shaft, commutator, brushes, cap);

  const parts = {
    case: motorCase,
    magnets,
    core,
    coils,
    shaft,
    commutator,
    brushes,
    cap
  };

  // 記錄各材質原始發光屬性，供 highlight() 安全切換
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

  function set(key, value) {
    if (key !== 'angle') return;
    const num = Number(value);
    if (!Number.isFinite(num)) return;

    const rad = (num * Math.PI) / 180;
    core.rotation.x = rad;
    coils.rotation.x = rad;
    shaft.rotation.x = rad;
    commutator.rotation.x = rad;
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

  set('angle', meta.controls[0].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
