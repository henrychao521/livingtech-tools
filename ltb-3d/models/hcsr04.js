// HC-SR04 超音波測距模組 3D 模型（單位：mm，Y 朝上，正面朝 +Z，底面在 y = 0）

const COLORS = {
  pcbBlue: 0x0d5ba8,
  padGold: 0xd4a843,
  solderSilver: 0xc8cfd6,
  icBlack: 0x1e2228,
  icLegSilver: 0xbec6ce,
  smdCapBrown: 0x8b6240,
  aluminiumCan: 0xd2d7dc,
  meshSilver: 0xaab2ba,
  cavityDark: 0x15191f,
  resonatorCone: 0x7a828c,
  crystalSilver: 0xdbe0e5,
  crystalSpacer: 0xd6d1c4,
  headerPlastic: 0x1d2025,
  pinGold: 0xe0b44c,
  beamCyan: 0x66ccff,
  pulseRingCyan: 0x99e6ff,
  highlightEmissive: 0x3877b8
};

// 模組整體尺寸與幾何常數（mm）
const PCB_W = 45;
const PCB_H = 20;
const PCB_T = 1.6;
const PCB_Z_BACK = -6.1;
const PCB_Z_FRONT = PCB_Z_BACK + PCB_T; // -4.5 mm
const IC_DEPTH = 1.4; // 背面晶片厚度，使整體 Z 範圍為 -7.5 ~ +7.5（共 15 mm）

const TRANSDUCER_RADIUS = 8.0; // 外徑 16 mm
const TRANSDUCER_LEN = 12.0;   // 長度 12 mm（-4.5 ~ +7.5）
const TRANSDUCER_X = 13.0;     // 中心距中線約 13 mm（估計）
const TRANSDUCER_Y = 10.0;     // 垂直置中於 20 mm 電路板

const PIN_PITCH = 2.54;
const PIN_COUNT = 4;

const BEAM_LENGTH = 150;
const BEAM_HALF_ANGLE_RAD = (7.5 * Math.PI) / 180;
const BEAM_END_RADIUS = BEAM_LENGTH * Math.tan(BEAM_HALF_ANGLE_RAD);

export const meta = {
  id: 'hcsr04',
  name: 'HC-SR04 超音波測距模組',
  units: 'mm',
  size: { x: 45, y: 20, z: 15 },
  sizeTolerance: 0.02,
  sizeSource: 'Elecfreaks HC-SR04 規格書（45 × 20 × 15 mm）；收發頭位置為估計',
  sizeIgnores: ['pins', 'beam'],
  controls: [
    { key: 'beam', label: '顯示聲波範圍', min: 0, max: 1, step: 1, value: 1, unit: '' },
    { key: 'pulse', label: '聲波位置', min: 0, max: 1, step: 0.01, value: 0.3, unit: '' }
  ],
  parts: [
    {
      key: 'pcb', ex: [0, 0, 0], pin: [20, 16.9, -4.5],
      label: '電路板',
      desc: '藍色印刷電路板（45 × 20 mm），承載收發頭、石英振盪器與背面驅動晶片'
    },
    {
      key: 'transmitter', ex: [0, 0, 22],
      label: '發射頭 (T)',
      desc: '左側鋁殼超音波發射器，將電訊號轉換為 40 kHz 超音波脈衝'
    },
    {
      key: 'receiver', ex: [0, 0, 22],
      label: '接收頭 (R)',
      desc: '右側鋁殼超音波接收器，偵測目標物反射回來的超音波回波'
    },
    {
      key: 'crystal', ex: [0, 8, 10],
      label: '石英振盪器',
      desc: '位於兩顆收發頭之間上方的 HC-49 金屬殼石英晶體，提供時脈基準'
    },
    {
      key: 'pins', ex: [0, -12, 0],
      label: '排針接腳',
      desc: '底部 4 支 2.54 mm 間距排針（VCC、Trig、Echo、GND）'
    },
    {
      key: 'beam',
      label: '超音波束',
      desc: '從發射頭向前展開的 15° 測距聲波錐形範圍與行進脈衝環'
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'hcsr04';

  // 建立圓角矩形路徑（可用於電路板與石英晶體外殼）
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

  // 1. 電路板（pcb）：藍色板身、四角安裝孔、焊盤、背面 3 顆驅動與微控制晶片
  function buildPcb() {
    const group = new THREE.Group();
    group.name = 'pcb';

    const pcbMat = new THREE.MeshStandardMaterial({
      color: COLORS.pcbBlue,
      roughness: 0.42,
      metalness: 0.08
    });
    const padMat = new THREE.MeshStandardMaterial({
      color: COLORS.padGold,
      roughness: 0.3,
      metalness: 0.85
    });
    const solderMat = new THREE.MeshStandardMaterial({
      color: COLORS.solderSilver,
      roughness: 0.28,
      metalness: 0.88
    });
    const icMat = new THREE.MeshStandardMaterial({
      color: COLORS.icBlack,
      roughness: 0.65,
      metalness: 0.05
    });
    const legMat = new THREE.MeshStandardMaterial({
      color: COLORS.icLegSilver,
      roughness: 0.25,
      metalness: 0.9
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: COLORS.smdCapBrown,
      roughness: 0.5,
      metalness: 0.1
    });

    // 電路板主體（中心在 y = 10，使底邊位於 y = 0、頂邊位於 y = 20）
    const boardShape = createRoundedRectShape(PCB_W, PCB_H, 0.5);
    const holeOffsets = [
      [-20.5, -8],
      [20.5, -8],
      [-20.5, 8],
      [20.5, 8]
    ];
    for (const [hx, hy] of holeOffsets) {
      const hole = new THREE.Path();
      hole.absarc(hx, hy, 0.85, 0, Math.PI * 2, true);
      boardShape.holes.push(hole);
    }

    const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
      depth: PCB_T,
      bevelEnabled: false,
      curveSegments: 10
    });
    const boardMesh = new THREE.Mesh(boardGeo, pcbMat);
    boardMesh.position.set(0, PCB_H / 2, PCB_Z_BACK);
    group.add(boardMesh);

    // 四角安裝孔鍍金環（前後兩面）
    const ringGeo = new THREE.RingGeometry(0.85, 1.45, 20);
    for (const [hx, hy] of holeOffsets) {
      const frontRing = new THREE.Mesh(ringGeo, padMat);
      frontRing.position.set(hx, PCB_H / 2 + hy, PCB_Z_FRONT + 0.05);
      group.add(frontRing);

      const backRing = new THREE.Mesh(ringGeo, padMat);
      backRing.rotation.y = Math.PI;
      backRing.position.set(hx, PCB_H / 2 + hy, PCB_Z_BACK - 0.05);
      group.add(backRing);
    }

    // 底部 4 腳位焊盤（對應 VCC、Trig、Echo、GND）
    const pinPadGeo = new THREE.CylinderGeometry(0.7, 0.7, PCB_T + 0.06, 16);
    pinPadGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < PIN_COUNT; i++) {
      const px = (i - (PIN_COUNT - 1) / 2) * PIN_PITCH;
      const pad = new THREE.Mesh(pinPadGeo, solderMat);
      pad.position.set(px, 1.3, PCB_Z_BACK + PCB_T / 2);
      group.add(pad);
    }

    // 背面 3 顆 SOIC 晶片（使整體背面最遠達 z = -7.5 mm）
    const icSpecs = [
      { x: -12.0, y: 10.0, w: 8.6, h: 4.0, pinsPerSide: 7 },
      { x: 0.0, y: 10.2, w: 9.8, h: 4.2, pinsPerSide: 8 },
      { x: 12.0, y: 10.0, w: 9.8, h: 4.2, pinsPerSide: 8 }
    ];
    const icLegGeo = new THREE.BoxGeometry(0.45, 0.9, 0.45);
    for (const spec of icSpecs) {
      const icGeo = new THREE.BoxGeometry(spec.w, spec.h, IC_DEPTH);
      const icMesh = new THREE.Mesh(icGeo, icMat);
      icMesh.position.set(spec.x, spec.y, PCB_Z_BACK - IC_DEPTH / 2);
      group.add(icMesh);

      const step = (spec.w - 1.4) / (spec.pinsPerSide - 1);
      const startX = spec.x - (spec.w - 1.4) / 2;
      for (let p = 0; p < spec.pinsPerSide; p++) {
        const lx = startX + p * step;
        const topLeg = new THREE.Mesh(icLegGeo, legMat);
        topLeg.position.set(lx, spec.y + spec.h / 2 + 0.35, PCB_Z_BACK - 0.25);
        group.add(topLeg);

        const botLeg = new THREE.Mesh(icLegGeo, legMat);
        botLeg.position.set(lx, spec.y - spec.h / 2 - 0.35, PCB_Z_BACK - 0.25);
        group.add(botLeg);
      }
    }

    // 背面小型貼片電容與電阻裝飾
    const smdGeo = new THREE.BoxGeometry(1.6, 0.9, 0.65);
    const smdCoords = [
      [-6.2, 15.8],
      [-3.4, 15.8],
      [3.4, 15.8],
      [6.2, 15.8],
      [-6.5, 4.8],
      [6.5, 4.8]
    ];
    for (const [sx, sy] of smdCoords) {
      const smd = new THREE.Mesh(smdGeo, capMat);
      smd.position.set(sx, sy, PCB_Z_BACK - 0.325);
      group.add(smd);
    }

    return group;
  }

  // 2 & 3. 超音波收發頭共用建構器（鋁殼圓柱體 + 前緣捲邊 + 深色音腔 + 細金屬網罩）
  function buildTransducer(name, xPos) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(xPos, TRANSDUCER_Y, PCB_Z_FRONT);

    const canMat = new THREE.MeshStandardMaterial({
      color: COLORS.aluminiumCan,
      roughness: 0.26,
      metalness: 0.88
    });
    const meshMat = new THREE.MeshStandardMaterial({
      color: COLORS.meshSilver,
      roughness: 0.35,
      metalness: 0.82
    });
    const cavityMat = new THREE.MeshStandardMaterial({
      color: COLORS.cavityDark,
      roughness: 0.88,
      metalness: 0.05
    });
    const coneMat = new THREE.MeshStandardMaterial({
      color: COLORS.resonatorCone,
      roughness: 0.35,
      metalness: 0.78
    });

    // 鋁製外殼輪廓（繞 Y 軸旋轉成型後再轉為朝 +Z）
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(7.75, 0.0),
      new THREE.Vector2(TRANSDUCER_RADIUS, 0.3),
      new THREE.Vector2(TRANSDUCER_RADIUS, TRANSDUCER_LEN - 0.45),
      new THREE.Vector2(7.6, TRANSDUCER_LEN),
      new THREE.Vector2(6.95, TRANSDUCER_LEN),
      new THREE.Vector2(6.75, TRANSDUCER_LEN - 0.22),
      new THREE.Vector2(6.75, TRANSDUCER_LEN - 1.05)
    ];
    const canGeo = new THREE.LatheGeometry(profile, 40);
    canGeo.rotateX(Math.PI / 2);
    const canMesh = new THREE.Mesh(canGeo, canMat);
    group.add(canMesh);

    // 內部深色吸音背板
    const backingGeo = new THREE.CylinderGeometry(6.78, 6.78, 0.2, 32);
    backingGeo.rotateX(Math.PI / 2);
    const backingMesh = new THREE.Mesh(backingGeo, cavityMat);
    backingMesh.position.z = TRANSDUCER_LEN - 1.0;
    group.add(backingMesh);

    // 網罩後方中央鋁質諧振錐
    const resonatorGeo = new THREE.ConeGeometry(2.8, 1.0, 24);
    resonatorGeo.rotateX(Math.PI / 2);
    const resonatorMesh = new THREE.Mesh(resonatorGeo, coneMat);
    resonatorMesh.position.z = TRANSDUCER_LEN - 0.65;
    group.add(resonatorMesh);

    // 前方金屬細網罩（外圈環 + 橫直交織細金屬條）
    const meshRimGeo = new THREE.TorusGeometry(6.65, 0.14, 8, 36);
    const meshRim = new THREE.Mesh(meshRimGeo, meshMat);
    meshRim.position.z = TRANSDUCER_LEN - 0.38;
    group.add(meshRim);

    const meshRadius = 6.65;
    const pitch = 1.35;
    for (let i = -4; i <= 4; i++) {
      const offset = i * pitch;
      const chordLen = 2 * Math.sqrt(Math.max(0, meshRadius * meshRadius - offset * offset));
      if (chordLen < 1.2) continue;

      const hBarGeo = new THREE.BoxGeometry(chordLen, 0.16, 0.12);
      const hBar = new THREE.Mesh(hBarGeo, meshMat);
      hBar.position.set(0, offset, TRANSDUCER_LEN - 0.36);
      group.add(hBar);

      const vBarGeo = new THREE.BoxGeometry(0.16, chordLen, 0.12);
      const vBar = new THREE.Mesh(vBarGeo, meshMat);
      vBar.position.set(offset, 0, TRANSDUCER_LEN - 0.42);
      group.add(vBar);
    }

    return group;
  }

  // 4. 石英振盪器（crystal）：HC-49 金屬外殼，位於兩收發頭之間靠近上緣
  function buildCrystal() {
    const group = new THREE.Group();
    group.name = 'crystal';
    group.position.set(0, 17.2, PCB_Z_FRONT);

    const metalMat = new THREE.MeshStandardMaterial({
      color: COLORS.crystalSilver,
      roughness: 0.24,
      metalness: 0.9
    });
    const spacerMat = new THREE.MeshStandardMaterial({
      color: COLORS.crystalSpacer,
      roughness: 0.7,
      metalness: 0.05
    });

    // 底部絕緣墊片
    const spacerShape = createRoundedRectShape(10.8, 4.4, 2.2);
    const spacerGeo = new THREE.ExtrudeGeometry(spacerShape, {
      depth: 0.25,
      bevelEnabled: false,
      curveSegments: 12
    });
    const spacerMesh = new THREE.Mesh(spacerGeo, spacerMat);
    group.add(spacerMesh);

    // 金屬底座凸緣
    const flangeShape = createRoundedRectShape(10.6, 4.3, 2.15);
    const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
      depth: 0.55,
      bevelEnabled: false,
      curveSegments: 12
    });
    const flangeMesh = new THREE.Mesh(flangeGeo, metalMat);
    flangeMesh.position.z = 0.25;
    group.add(flangeMesh);

    // 上方圓弧金屬蓋殼
    const capShape = createRoundedRectShape(9.4, 3.4, 1.7);
    const capGeo = new THREE.ExtrudeGeometry(capShape, {
      depth: 2.55,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.25,
      bevelSegments: 2,
      curveSegments: 12
    });
    const capMesh = new THREE.Mesh(capGeo, metalMat);
    capMesh.position.z = 0.8;
    group.add(capMesh);

    return group;
  }

  // 5. 排針接腳（pins）：底部 4 支 2.54 mm 排針朝下延伸，位於 y = 0 以下
  function buildPins() {
    const group = new THREE.Group();
    group.name = 'pins';

    const plasticMat = new THREE.MeshStandardMaterial({
      color: COLORS.headerPlastic,
      roughness: 0.72,
      metalness: 0.06
    });
    const pinMat = new THREE.MeshStandardMaterial({
      color: COLORS.pinGold,
      roughness: 0.25,
      metalness: 0.92
    });

    const headerZ = -3.15; // 緊貼電路板正面下方
    const blockH = 2.5;
    const blockD = 2.5;

    // 4 段式塑膠絕緣基座（y = -2.5 ~ 0）
    const blockGeo = new THREE.BoxGeometry(PIN_PITCH - 0.14, blockH, blockD);
    const shaftLen = 9.0;
    const shaftGeo = new THREE.BoxGeometry(0.64, shaftLen, 0.64);
    const tipGeo = new THREE.ConeGeometry(0.36, 0.55, 4);
    tipGeo.rotateY(Math.PI / 4);
    tipGeo.rotateX(Math.PI);

    // 連接進電路板底部焊盤的直角折腳
    const bendVertGeo = new THREE.BoxGeometry(0.64, 1.5, 0.64);
    const bendHorizLen = Math.abs(headerZ - (PCB_Z_BACK + PCB_T / 2)) + 0.5;
    const bendHorizGeo = new THREE.BoxGeometry(0.64, 0.64, bendHorizLen);

    for (let i = 0; i < PIN_COUNT; i++) {
      const px = (i - (PIN_COUNT - 1) / 2) * PIN_PITCH;

      const block = new THREE.Mesh(blockGeo, plasticMat);
      block.position.set(px, -blockH / 2, headerZ);
      group.add(block);

      const shaft = new THREE.Mesh(shaftGeo, pinMat);
      shaft.position.set(px, -shaftLen / 2, headerZ);
      group.add(shaft);

      const tip = new THREE.Mesh(tipGeo, pinMat);
      tip.position.set(px, -shaftLen - 0.275, headerZ);
      group.add(tip);

      const bendVert = new THREE.Mesh(bendVertGeo, pinMat);
      bendVert.position.set(px, 0.75, headerZ);
      group.add(bendVert);

      const bendHoriz = new THREE.Mesh(bendHorizGeo, pinMat);
      bendHoriz.position.set(
        px,
        1.3,
        (headerZ + PCB_Z_BACK + PCB_T / 2) / 2
      );
      group.add(bendHoriz);
    }

    return group;
  }

  // 6. 超音波束（beam）：從發射頭前端沿 +Z 展開的半透明聲波錐 + 脈衝環
  function buildBeam() {
    const group = new THREE.Group();
    group.name = 'beam';
    group.position.set(-TRANSDUCER_X, TRANSDUCER_Y, PCB_Z_FRONT + TRANSDUCER_LEN);

    const coneMat = new THREE.MeshStandardMaterial({
      color: COLORS.beamCyan,
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: COLORS.pulseRingCyan,
      emissive: COLORS.pulseRingCyan,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.75
    });

    // 圓錐尖端在原點 z = 0，底圓在 z = BEAM_LENGTH（150 mm）
    const coneGeo = new THREE.CylinderGeometry(0, BEAM_END_RADIUS, BEAM_LENGTH, 48, 1, true);
    coneGeo.rotateX(-Math.PI / 2);
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.position.z = BEAM_LENGTH / 2;
    group.add(coneMesh);

    // 單位半徑脈衝環（依 pulse 參數沿 +Z 移動並等比例縮放半徑）
    const ringGeo = new THREE.TorusGeometry(1, 0.045, 14, 48);
    const pulseRing = new THREE.Mesh(ringGeo, ringMat);
    group.add(pulseRing);

    return { group, pulseRing };
  }

  const pcb = buildPcb();
  const transmitter = buildTransducer('transmitter', -TRANSDUCER_X);
  const receiver = buildTransducer('receiver', TRANSDUCER_X);
  const crystal = buildCrystal();
  const pins = buildPins();
  const { group: beam, pulseRing } = buildBeam();

  root.add(pcb, transmitter, receiver, crystal, pins, beam);

  const parts = {
    pcb,
    transmitter,
    receiver,
    crystal,
    pins,
    beam
  };

  // 記錄所有材質原始自發光設定，供 highlight() 安全還原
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

  function updatePulseRing(t) {
    const clamped = Math.min(1, Math.max(0, t));
    pulseRing.position.z = clamped * BEAM_LENGTH;
    const radius = Math.max(0.05, clamped * BEAM_END_RADIUS * 0.94);
    pulseRing.scale.set(radius, radius, radius);
  }

  function set(key, value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;

    if (key === 'beam') {
      beam.visible = num >= 0.5;
    } else if (key === 'pulse') {
      updatePulseRing(num);
    }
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

  // 套用預設控制值
  set('beam', meta.controls[0].value);
  set('pulse', meta.controls[1].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
