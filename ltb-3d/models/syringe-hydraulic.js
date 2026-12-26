// 針筒液壓傳動教學模型 3D 模組（單位：mm，Y 朝上，正面朝 +Z，底面在 y = 0）

const COLORS = {
  baseWood: 0xc99c6b,
  clampDark: 0x2c3440,
  fastenerMetal: 0xb8c0c8,
  barrelClear: 0xeaf4fc,
  scaleMark: 0x1e293b,
  rubberBlack: 0x22262b,
  plungerWhite: 0xf1f5f9,
  tubeClear: 0xdff2ff,
  waterBlue: 0x2488e6,
  highlightEmissive: 0x3b82f6
};

// 幾何與液壓常數（mm）
const ID1 = 14.5;
const ID2 = 21.5;
const AREA_RATIO = (ID1 / ID2) * (ID1 / ID2);

const R1_IN = ID1 / 2;   // 7.25 mm
const R1_OUT = 8.6;
const H1_CHAMBER = 66.0;
const H1_WATER_0 = 58.0;
const SEAL1_H = 7.0;
const PLUNGER1_H = 72.0;

const R2_IN = ID2 / 2;   // 10.75 mm
const R2_OUT = 12.3;
const H2_CHAMBER = 86.0;
const H2_WATER_0 = 6.0;
const SEAL2_H = 8.5;
const PLUNGER2_H = 92.0;

const X_POS_1 = -32.0;
const X_POS_2 = 32.0;

const BASE_W = 116.0;
const BASE_D = 54.0;
const BASE_T = 10.0;
const PILLAR_TOP_Y = 92.0;

const NOZZLE_Y0 = 40.0;
const CHAMBER_Y0 = 50.0;
const NOZZLE_R_IN = 2.0;
const NOZZLE_R_OUT = 3.0;

const TUBE_R_IN = 3.05;
const TUBE_R_OUT = 4.3;
const WATER_TUBE_R = 2.95;

const PUSH_MIN = 0;
const PUSH_MAX = 50;

export const meta = {
  id: 'syringe-hydraulic',
  version: 2,
  name: '針筒液壓傳動組',
  units: 'mm',
  size: { x: 116, y: 139, z: 54 },
  sizeTolerance: 0.02,
  sizeSource: '10 mL 與 30 mL 塑膠針筒常見尺寸（內徑約 14.5 與 21.5 mm，估計）',
  sizeIgnores: ['plunger1', 'plunger2'],
  controls: [
    { key: 'push', label: '小活塞下壓', min: 0, max: 50, step: 1, value: 0, unit: ' mm' }
  ],
  parts: [
    {
      key: 'base',
      label: '底板與支架',
      desc: '固定兩支針筒的底座與立柱夾座，讓針筒直立並穩固支撐。',
      ex: [0, 0, 0]
    },
    {
      key: 'barrel1',
      label: '小針筒筒身',
      desc: '左邊 10 mL 半透明針筒外殼，內徑 14.5 mm 並印有刻度線。',
      ex: [0, 58, 0]
    },
    {
      key: 'plunger1',
      label: '小活塞',
      desc: '推動小針筒的十字形推桿，下壓時把水擠進連接軟管裡。',
      ex: [0, 86, 0]
    },
    {
      key: 'seal1',
      label: '小橡皮頭',
      desc: '套在小活塞前端的黑色橡皮塞，緊貼筒壁防止水流漏出來。',
      ex: [0, 76, 0]
    },
    {
      key: 'barrel2',
      label: '大針筒筒身',
      desc: '右邊 30 mL 半透明針筒外殼，內徑 21.5 mm 並印有刻度線。',
      ex: [0, 58, 0]
    },
    {
      key: 'plunger2',
      label: '大活塞',
      desc: '大針筒的十字形推桿，水壓推升橡皮頭時會跟著一起上升。',
      ex: [0, 158, 0]
    },
    {
      key: 'seal2',
      label: '大橡皮頭',
      desc: '套在大活塞前端的黑色橡皮塞，承受水壓上升並保持密合。',
      ex: [0, 148, 0]
    },
    {
      key: 'tube',
      label: '軟管',
      desc: '連接兩支針筒底部出口的透明軟管，讓水在兩筒之間流動。',
      ex: [0, 0, 42]
    },
    {
      key: 'water',
      label: '水',
      desc: '充滿兩支針筒下端與軟管的藍色水，靠不可壓縮性傳遞推力。',
      ex: [0, 0, 65]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'syringe-hydraulic';

  // 建立圓角矩形輪廓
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

  // 沿 XY 平面曲線產生實心或真正中空管件（避免 Frenet 扭轉，並附上正確表面法向量）
  function createPlanarTubeGeometry(curve, tubularSegments, rInner, rOuter, radialSegments) {
    const positions = [];
    const normals = [];
    const indices = [];

    const points = [];
    const tangents = [];
    const normalDirs = [];
    const binormal = new THREE.Vector3(0, 0, 1);

    for (let i = 0; i <= tubularSegments; i++) {
      const t = i / tubularSegments;
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const norm = new THREE.Vector3().crossVectors(binormal, tan).normalize();
      points.push(pt);
      tangents.push(tan);
      normalDirs.push(norm);
    }

    function pushWall(radius, outward) {
      const baseIndex = positions.length / 3;
      const sign = outward ? 1 : -1;
      for (let i = 0; i <= tubularSegments; i++) {
        const pt = points[i];
        const nDir = normalDirs[i];
        for (let j = 0; j <= radialSegments; j++) {
          const theta = (j / radialSegments) * Math.PI * 2;
          const cos = Math.cos(theta);
          const sin = Math.sin(theta);
          const nx = nDir.x * cos + binormal.x * sin;
          const ny = nDir.y * cos + binormal.y * sin;
          const nz = nDir.z * cos + binormal.z * sin;
          positions.push(pt.x + radius * nx, pt.y + radius * ny, pt.z + radius * nz);
          normals.push(sign * nx, sign * ny, sign * nz);
        }
      }

      const stride = radialSegments + 1;
      for (let i = 0; i < tubularSegments; i++) {
        for (let j = 0; j < radialSegments; j++) {
          const a = baseIndex + i * stride + j;
          const b = baseIndex + (i + 1) * stride + j;
          const c = baseIndex + (i + 1) * stride + (j + 1);
          const d = baseIndex + i * stride + (j + 1);
          if (outward) {
            indices.push(a, d, b, b, d, c);
          } else {
            indices.push(a, b, d, b, c, d);
          }
        }
      }
    }

    function pushAnnularCap(segIndex, flipNormal) {
      const pt = points[segIndex];
      const nDir = normalDirs[segIndex];
      const tan = tangents[segIndex];
      const capSign = flipNormal ? 1 : -1;
      const baseIndex = positions.length / 3;

      for (let j = 0; j <= radialSegments; j++) {
        const theta = (j / radialSegments) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        const dx = nDir.x * cos + binormal.x * sin;
        const dy = nDir.y * cos + binormal.y * sin;
        const dz = nDir.z * cos + binormal.z * sin;
        positions.push(pt.x + rInner * dx, pt.y + rInner * dy, pt.z + rInner * dz);
        normals.push(capSign * tan.x, capSign * tan.y, capSign * tan.z);
        positions.push(pt.x + rOuter * dx, pt.y + rOuter * dy, pt.z + rOuter * dz);
        normals.push(capSign * tan.x, capSign * tan.y, capSign * tan.z);
      }

      for (let j = 0; j < radialSegments; j++) {
        const in0 = baseIndex + j * 2;
        const out0 = in0 + 1;
        const in1 = baseIndex + (j + 1) * 2;
        const out1 = in1 + 1;
        if (flipNormal) {
          indices.push(in0, out0, in1, in1, out0, out1);
        } else {
          indices.push(in0, in1, out0, in1, out1, out0);
        }
      }
    }

    pushWall(rOuter, true);
    if (rInner > 0) {
      pushWall(rInner, false);
      pushAnnularCap(0, false);
      pushAnnularCap(tubularSegments, true);
    } else {
      pushAnnularCap(0, false);
      pushAnnularCap(tubularSegments, true);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }

  // 1. 底板與支架（base）：圓角倒角木底板、兩支背面立柱、C 型抱夾與鎖固螺絲
  function buildBase() {
    const group = new THREE.Group();
    group.name = 'base';

    const woodMat = new THREE.MeshStandardMaterial({
      color: COLORS.baseWood,
      roughness: 0.72,
      metalness: 0
    });
    const clampMat = new THREE.MeshStandardMaterial({
      color: COLORS.clampDark,
      roughness: 0.55,
      metalness: 0
    });
    const screwMat = new THREE.MeshStandardMaterial({
      color: COLORS.fastenerMetal,
      roughness: 0.28,
      metalness: 0.85
    });

    // 底板主體（X: -58~+58, Y: 0~10, Z: -27~+27）
    const bevelSize = 0.8;
    const bevelThick = 0.8;
    const boardShape = createRoundedRectShape(
      BASE_W - bevelSize * 2,
      BASE_D - bevelSize * 2,
      5.0 - bevelSize
    );
    const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
      depth: BASE_T - bevelThick * 2,
      bevelEnabled: true,
      bevelThickness: bevelThick,
      bevelSize: bevelSize,
      bevelSegments: 3,
      curveSegments: 32
    });
    boardGeo.rotateX(-Math.PI / 2);
    boardGeo.translate(0, bevelThick, 0);
    const boardMesh = new THREE.Mesh(boardGeo, woodMat);
    group.add(boardMesh);

    // 兩立柱之間的水平補強橫桿
    const braceGeo = new THREE.BoxGeometry(X_POS_2 - X_POS_1, 8.0, 6.0);
    const braceMesh = new THREE.Mesh(braceGeo, clampMat);
    braceMesh.position.set(0, 34.0, -20.0);
    group.add(braceMesh);

    // 左、右支撐立柱、安裝腳座、螺絲與 C 型抱夾
    const standSpecs = [
      { x: X_POS_1, rOut: R1_OUT },
      { x: X_POS_2, rOut: R2_OUT }
    ];
    const footGeo = new THREE.BoxGeometry(24.0, 3.6, 16.0);
    const pillarGeo = new THREE.BoxGeometry(12.0, PILLAR_TOP_Y - 9.8, 8.0);
    const screwShaftGeo = new THREE.CylinderGeometry(1.5, 1.5, 1.4, 32);
    const screwCapGeo = new THREE.CylinderGeometry(1.0, 1.5, 0.5, 32);

    for (const spec of standSpecs) {
      // 底座固定腳座
      const foot = new THREE.Mesh(footGeo, clampMat);
      foot.position.set(spec.x, BASE_T + 1.8 - 0.1, -18.5);
      group.add(foot);

      // 左右兩顆金屬固定螺絲
      for (const sx of [-8.5, 8.5]) {
        const screwBody = new THREE.Mesh(screwShaftGeo, screwMat);
        screwBody.position.set(spec.x + sx, BASE_T + 3.5 + 0.7, -18.5);
        group.add(screwBody);

        const screwCap = new THREE.Mesh(screwCapGeo, screwMat);
        screwCap.position.set(spec.x + sx, BASE_T + 3.5 + 1.65, -18.5);
        group.add(screwCap);
      }

      // 背面立柱（z = -24 ~ -16, y = 9.8 ~ 92）
      const pillar = new THREE.Mesh(pillarGeo, clampMat);
      pillar.position.set(spec.x, 9.8 + (PILLAR_TOP_Y - 9.8) / 2, -20.0);
      group.add(pillar);

      // C 型抱夾（開口朝 +Z，緊貼針筒外壁而不穿透）
      const rIn = spec.rOut + 0.05;
      const rOutClamp = spec.rOut + 3.6;
      const startAngle = -0.25;
      const endAngle = Math.PI + 0.25;

      const clampShape = new THREE.Shape();
      clampShape.absarc(0, 0, rOutClamp, startAngle, endAngle, false);
      clampShape.absarc(0, 0, rIn, endAngle, startAngle, true);
      clampShape.closePath();

      const clampGeo = new THREE.ExtrudeGeometry(clampShape, {
        depth: 14.0,
        bevelEnabled: false,
        curveSegments: 32
      });
      clampGeo.rotateX(-Math.PI / 2);
      const clampMesh = new THREE.Mesh(clampGeo, clampMat);
      clampMesh.position.set(spec.x, 78.0, 0);
      group.add(clampMesh);

      // 連接立柱與抱夾背面的懸臂頸部
      const clampBackZ = -rOutClamp;
      const neckLen = Math.max(3.0, Math.abs(-16.0 - clampBackZ) + 2.0);
      const neckGeo = new THREE.BoxGeometry(12.0, 14.0, neckLen);
      const neckMesh = new THREE.Mesh(neckGeo, clampMat);
      neckMesh.position.set(spec.x, 85.0, (-16.0 + clampBackZ) / 2);
      group.add(neckMesh);
    }

    return group;
  }

  // 2 & 5. 針筒筒身共用建構器（真正中空筒壁、底部錐形出液口、上方手指翼緣、正面刻度線）
  function buildBarrel(spec) {
    const group = new THREE.Group();
    group.name = spec.name;
    group.position.set(spec.x, 0, 0);

    const barrelMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.barrelClear,
      roughness: 0.18,
      metalness: 0,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const scaleMat = new THREE.MeshStandardMaterial({
      color: COLORS.scaleMark,
      roughness: 0.5,
      metalness: 0
    });

    const topY = CHAMBER_Y0 + spec.chamberH;
    const profile = [
      new THREE.Vector2(NOZZLE_R_IN, NOZZLE_Y0),
      new THREE.Vector2(NOZZLE_R_OUT - 0.15, NOZZLE_Y0),
      new THREE.Vector2(NOZZLE_R_OUT, NOZZLE_Y0 + 0.3),
      new THREE.Vector2(NOZZLE_R_OUT + 0.28, NOZZLE_Y0 + 2.2),
      new THREE.Vector2(NOZZLE_R_OUT, NOZZLE_Y0 + 2.8),
      new THREE.Vector2(NOZZLE_R_OUT + 0.15, CHAMBER_Y0 - 0.6),
      new THREE.Vector2(spec.rOut - 0.9, CHAMBER_Y0),
      new THREE.Vector2(spec.rOut, CHAMBER_Y0 + 1.0),
      new THREE.Vector2(spec.rOut, topY),
      new THREE.Vector2(spec.rIn + 0.25, topY),
      new THREE.Vector2(spec.rIn, topY - 0.4),
      new THREE.Vector2(spec.rIn, CHAMBER_Y0 + 0.6),
      new THREE.Vector2(NOZZLE_R_IN + 0.8, CHAMBER_Y0),
      new THREE.Vector2(NOZZLE_R_IN, CHAMBER_Y0 - 0.6),
      new THREE.Vector2(NOZZLE_R_IN, NOZZLE_Y0)
    ];

    const bodyGeo = new THREE.LatheGeometry(profile, 48);
    const bodyMesh = new THREE.Mesh(bodyGeo, barrelMat);
    bodyMesh.renderOrder = 2;
    group.add(bodyMesh);

    // 上方橢圓形手指握持翼緣（中央開孔維持中空貫通）
    const flangeBevel = 0.25;
    const flangeShape = createRoundedRectShape(
      spec.flangeW - flangeBevel * 2,
      spec.flangeD - flangeBevel * 2,
      spec.flangeD / 2 - flangeBevel
    );
    const hole = new THREE.Path();
    hole.absarc(0, 0, spec.rIn + flangeBevel, 0, Math.PI * 2, true);
    flangeShape.holes.push(hole);

    const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
      depth: spec.flangeT - flangeBevel * 2,
      bevelEnabled: true,
      bevelThickness: flangeBevel,
      bevelSize: flangeBevel,
      bevelSegments: 2,
      curveSegments: 32
    });
    flangeGeo.rotateX(-Math.PI / 2);
    flangeGeo.translate(0, topY + flangeBevel, 0);
    const flangeMesh = new THREE.Mesh(flangeGeo, barrelMat);
    flangeMesh.renderOrder = 2;
    group.add(flangeMesh);

    // 正面（+Z）刻度線
    const markRadius = spec.rOut + 0.05;
    for (let i = 1; i <= spec.tickCount; i++) {
      const isMajor = i % spec.majorEvery === 0;
      const arcAngle = isMajor ? 0.56 : 0.30;
      const tickH = isMajor ? 0.48 : 0.30;
      const tickY = CHAMBER_Y0 + i * spec.tickStepY;
      if (tickY > topY - 2.0) break;

      const tickGeo = new THREE.CylinderGeometry(
        markRadius,
        markRadius,
        tickH,
        32,
        1,
        true,
        -arcAngle / 2,
        arcAngle
      );
      const tickMesh = new THREE.Mesh(tickGeo, scaleMat);
      tickMesh.position.y = tickY;
      group.add(tickMesh);
    }

    return group;
  }

  // 3 & 6. 橡皮活塞頭共用建構器（雙密封肋條 + 凹槽）
  function buildSeal(name, xPos, rIn, height) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(xPos, 0, 0);

    const rubberMat = new THREE.MeshStandardMaterial({
      color: COLORS.rubberBlack,
      roughness: 0.82,
      metalness: 0
    });

    const rRib = rIn - 0.05; // 比筒身內壁小 0.05 mm，兩個面貼在一起會閃爍
    const rWaist = rIn - 0.65;
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(rRib - 0.35, 0.0),
      new THREE.Vector2(rRib, 0.45),
      new THREE.Vector2(rRib, height * 0.28),
      new THREE.Vector2(rWaist, height * 0.36),
      new THREE.Vector2(rWaist, height * 0.64),
      new THREE.Vector2(rRib, height * 0.72),
      new THREE.Vector2(rRib, height - 0.45),
      new THREE.Vector2(rRib - 0.35, height),
      new THREE.Vector2(0.0, height)
    ];

    const geo = new THREE.LatheGeometry(profile, 48);
    const mesh = new THREE.Mesh(geo, rubberMat);
    group.add(mesh);

    return group;
  }

  // 4 & 7. 活塞推桿共用建構器（十字形推桿 + 底座圓盤 + 導正環 + 拇指壓盤）
  function buildPlunger(spec) {
    const group = new THREE.Group();
    group.name = spec.name;
    group.position.set(spec.x, 0, 0);

    const plungerMat = new THREE.MeshStandardMaterial({
      color: COLORS.plungerWhite,
      roughness: 0.42,
      metalness: 0
    });

    // 貼合橡皮頭頂面的底座圓盤
    const baseDiskGeo = new THREE.CylinderGeometry(spec.diskR, spec.diskR, spec.diskH, 32);
    const baseDisk = new THREE.Mesh(baseDiskGeo, plungerMat);
    baseDisk.position.y = spec.diskH / 2;
    group.add(baseDisk);

    // 十字形推桿（互成 90° 兩片肋板）
    const shaftH = spec.height - spec.diskH - spec.padH;
    const ribA = new THREE.Mesh(
      new THREE.BoxGeometry(spec.ribW, shaftH, spec.ribT),
      plungerMat
    );
    ribA.position.y = spec.diskH + shaftH / 2;
    group.add(ribA);

    const ribB = new THREE.Mesh(
      new THREE.BoxGeometry(spec.ribT, shaftH, spec.ribW),
      plungerMat
    );
    ribB.position.y = spec.diskH + shaftH / 2;
    group.add(ribB);

    // 中段強化導正圓盤
    const midDiskGeo = new THREE.CylinderGeometry(spec.diskR - 0.2, spec.diskR - 0.2, 1.4, 32);
    const midDisk = new THREE.Mesh(midDiskGeo, plungerMat);
    midDisk.position.y = spec.height * 0.5;
    group.add(midDisk);

    // 頂部按壓圓盤（含小倒角上緣）
    const padGeo = new THREE.CylinderGeometry(spec.padR, spec.padR, spec.padH - 0.4, 48);
    const pad = new THREE.Mesh(padGeo, plungerMat);
    pad.position.y = spec.height - spec.padH / 2 - 0.2;
    group.add(pad);

    const padChamferGeo = new THREE.CylinderGeometry(spec.padR - 0.4, spec.padR, 0.4, 48);
    const padChamfer = new THREE.Mesh(padChamferGeo, plungerMat);
    padChamfer.position.y = spec.height - 0.2;
    group.add(padChamfer);

    return group;
  }

  // 8. 透明軟管（tube）：真正中空管壁，兩端垂直套合於針筒出口外側
  function buildTube() {
    const group = new THREE.Group();
    group.name = 'tube';

    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.tubeClear,
      roughness: 0.22,
      metalness: 0,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(X_POS_1, 47.0, 0),
      new THREE.Vector3(X_POS_1, 40.0, 0),
      new THREE.Vector3(X_POS_1, 33.0, 0),
      new THREE.Vector3(-23.0, 20.0, 0),
      new THREE.Vector3(0.0, 17.0, 0),
      new THREE.Vector3(23.0, 20.0, 0),
      new THREE.Vector3(X_POS_2, 33.0, 0),
      new THREE.Vector3(X_POS_2, 40.0, 0),
      new THREE.Vector3(X_POS_2, 47.0, 0)
    ]);

    const tubeGeo = createPlanarTubeGeometry(tubeCurve, 64, TUBE_R_IN, TUBE_R_OUT, 32);
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.renderOrder = 2;
    group.add(tubeMesh);

    return group;
  }

  // 9. 水（water）：軟管內水柱 + 兩支出口細水柱 + 兩筒內可變高度水柱
  function buildWater() {
    const group = new THREE.Group();
    group.name = 'water';

    const waterMat = new THREE.MeshStandardMaterial({
      color: COLORS.waterBlue,
      roughness: 0.15,
      metalness: 0,
      transparent: true,
      opacity: 0.80,
      depthWrite: true
    });

    // 軟管內連續彎曲水柱
    const waterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(X_POS_1, 40.4, 0),
      new THREE.Vector3(X_POS_1, 33.0, 0),
      new THREE.Vector3(-23.0, 20.0, 0),
      new THREE.Vector3(0.0, 17.0, 0),
      new THREE.Vector3(23.0, 20.0, 0),
      new THREE.Vector3(X_POS_2, 33.0, 0),
      new THREE.Vector3(X_POS_2, 40.4, 0)
    ]);
    const tubeWaterGeo = createPlanarTubeGeometry(waterCurve, 64, 0, WATER_TUBE_R, 32);
    const tubeWaterMesh = new THREE.Mesh(tubeWaterGeo, waterMat);
    tubeWaterMesh.renderOrder = 1;
    group.add(tubeWaterMesh);

    // 兩支針筒出口內的細水柱
    const nozzleWaterGeo = new THREE.CylinderGeometry(
      NOZZLE_R_IN - 0.04,
      NOZZLE_R_IN - 0.04,
      CHAMBER_Y0 - NOZZLE_Y0 + 0.2,
      32
    );
    for (const xPos of [X_POS_1, X_POS_2]) {
      const nWater = new THREE.Mesh(nozzleWaterGeo, waterMat);
      nWater.position.set(xPos, (NOZZLE_Y0 + CHAMBER_Y0) / 2, 0);
      nWater.renderOrder = 1;
      group.add(nWater);
    }

    // 小針筒內可變高度水柱（底面固定於 CHAMBER_Y0 = 50）
    const col1Geo = new THREE.CylinderGeometry(R1_IN - 0.05, R1_IN - 0.05, 1.0, 48);
    col1Geo.translate(0, 0.5, 0);
    const col1 = new THREE.Mesh(col1Geo, waterMat);
    col1.position.set(X_POS_1, CHAMBER_Y0, 0);
    col1.renderOrder = 1;
    group.add(col1);

    // 大針筒內可變高度水柱（底面固定於 CHAMBER_Y0 = 50）
    const col2Geo = new THREE.CylinderGeometry(R2_IN - 0.05, R2_IN - 0.05, 1.0, 48);
    col2Geo.translate(0, 0.5, 0);
    const col2 = new THREE.Mesh(col2Geo, waterMat);
    col2.position.set(X_POS_2, CHAMBER_Y0, 0);
    col2.renderOrder = 1;
    group.add(col2);

    return { group, col1, col2 };
  }

  const base = buildBase();
  const barrel1 = buildBarrel({
    name: 'barrel1',
    x: X_POS_1,
    rIn: R1_IN,
    rOut: R1_OUT,
    chamberH: H1_CHAMBER,
    flangeW: 28.0,
    flangeD: 20.0,
    flangeT: 2.5,
    tickCount: 20,
    majorEvery: 2,
    tickStepY: 3.025
  });
  const seal1 = buildSeal('seal1', X_POS_1, R1_IN, SEAL1_H);
  const plunger1 = buildPlunger({
    name: 'plunger1',
    x: X_POS_1,
    height: PLUNGER1_H,
    diskR: R1_IN - 0.75,
    diskH: 1.6,
    ribW: (R1_IN - 1.0) * 2,
    ribT: 1.6,
    padR: R1_IN + 1.75,
    padH: 2.4
  });
  const barrel2 = buildBarrel({
    name: 'barrel2',
    x: X_POS_2,
    rIn: R2_IN,
    rOut: R2_OUT,
    chamberH: H2_CHAMBER,
    flangeW: 36.0,
    flangeD: 27.0,
    flangeT: 3.0,
    tickCount: 15,
    majorEvery: 5,
    tickStepY: 5.5
  });
  const seal2 = buildSeal('seal2', X_POS_2, R2_IN, SEAL2_H);
  const plunger2 = buildPlunger({
    name: 'plunger2',
    x: X_POS_2,
    height: PLUNGER2_H,
    diskR: R2_IN - 0.95,
    diskH: 2.0,
    ribW: (R2_IN - 1.1) * 2,
    ribT: 2.0,
    padR: R2_IN + 1.75,
    padH: 2.6
  });
  const tube = buildTube();
  const { group: water, col1, col2 } = buildWater();

  root.add(base, barrel1, plunger1, seal1, barrel2, plunger2, seal2, tube, water);

  const parts = {
    base,
    barrel1,
    plunger1,
    seal1,
    barrel2,
    plunger2,
    seal2,
    tube,
    water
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

  let currentPush = 0;

  function applyPush(pushMm) {
    currentPush = Math.min(PUSH_MAX, Math.max(PUSH_MIN, pushMm));
    const bigRise = currentPush * AREA_RATIO;

    const h1 = H1_WATER_0 - currentPush;
    const h2 = H2_WATER_0 + bigRise;

    col1.scale.y = h1;
    col2.scale.y = h2;

    const seal1Y = CHAMBER_Y0 + h1;
    seal1.position.y = seal1Y;
    plunger1.position.y = seal1Y + SEAL1_H;

    const seal2Y = CHAMBER_Y0 + h2;
    seal2.position.y = seal2Y;
    plunger2.position.y = seal2Y + SEAL2_H;
  }

  function set(key, value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    if (key === 'push') {
      applyPush(num);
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
          mat.emissiveIntensity = 0.6;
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

  function getBig() {
    return currentPush * AREA_RATIO;
  }

  // 套用預設控制值
  set('push', meta.controls[0].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose,
    getBig
  };
}
