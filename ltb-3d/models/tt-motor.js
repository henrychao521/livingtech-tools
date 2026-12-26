// TT 減速馬達與輪胎 3D 模型（單位：mm，Y 朝上，正面朝 +Z，底面在 y = 0）

const COLORS = {
  tireBlack: 0x1e2126,
  plasticYellow: 0xf4c414,
  gearWhite: 0xf4f4ee,
  shaftWhite: 0xebe8dc,
  steelSilver: 0xc2c8cf,
  motorSilver: 0xd0d6dc,
  endbellBlack: 0x22262c,
  copperTab: 0xd49442,
  highlightEmissive: 0x3b78b8
};

// 整體配置與規格尺寸（mm）
const X_SHAFT = 11.5; // 輸出軸與輪胎中心 X（使整體 X 範圍 -44 ~ +44 mm，全長 88 mm）
const Y_SHAFT = 32.5; // 輸出軸與輪胎中心 Y（輪胎半徑 32.5 mm，底面位於 y = 0）
const Z_GB = -9.3;    // 齒輪箱左右殼接合面 Z（使整體 Z 範圍 -27.7 ~ +27.7 mm）

const GB_HALF_W = 9.4;       // 齒輪箱單側殼寬度（總寬 18.8 mm）
const GB_HALF_H = 11.25;     // 齒輪箱半高（總高 22.5 mm）
const GB_WALL = 1.5;         // 齒輪箱殼壁厚
const GB_BACK_X = X_SHAFT - 22.5;  // -11.0 mm
const GB_FRONT_X = X_SHAFT + 14.5; // +26.0 mm（齒輪箱總長 37.0 mm）
const GB_COLLAR_X = GB_BACK_X - 4.5; // -15.5 mm（馬達前定位座）

const SHAFT_HALF_LEN = 18.4; // 輸出軸單側長度（總長 36.8 mm，兩側各伸出殼外 9.0 mm）
const SHAFT_RADIUS = 2.7;    // 輸出軸直徑 5.4 mm
const SHAFT_FLAT = 1.83;     // 輸出軸雙扁厚度 3.66 mm（半厚 1.83 mm）

const WHEEL_RADIUS = 32.5;   // 輪胎外徑 65 mm
const WHEEL_WIDTH = 26.0;    // 輪胎寬度 26 mm
const WHEEL_Z_INNER = Z_GB + GB_HALF_W + 1.6; // +1.7 mm（與齒輪箱保留 1.6 mm 間隙）
const WHEEL_Z_CENTER = WHEEL_Z_INNER + WHEEL_WIDTH / 2; // +14.7 mm

const MOTOR_CAN_LEN = 25.0;  // 130 馬達金屬殼長 25 mm（-40.5 ~ -15.5 mm）
const MOTOR_RADIUS = 10.2;   // 130 馬達高 20.4 mm
const MOTOR_FLAT = 7.7;      // 130 馬達寬 15.4 mm
const MOTOR_TAIL_X = -44.0;  // 電源端子最尾端（馬達＋齒輪箱總長 70.0 mm）

// 1:48 四級減速：24/10 × 25/10 × 25/10 × 32/10 = 48（馬達軸上的主動小齒輪也是 10 齒）
// 模數 m = 0.36 mm、末級 0.38 mm；相鄰兩輪的軸心距＝兩節圓半徑和（6.30、6.30、7.98 mm）
// 第 1 組是冠齒輪，軸心和馬達軸同高（y = Y_SHAFT），小齒輪才會正對齒圈
const GEAR_MODULE = 0.36;
const PINION_TEETH = 10;
const GEAR_SPECS = [
  { x: -5.0, y: Y_SHAFT, bigTeeth: 24, smallTeeth: 10, bigZ0: -4.2, bigZ1: -2.25, smZ0: -2.25, smZ1: 0.2 },
  { x: 1.167, y: 33.789, bigTeeth: 25, smallTeeth: 10, bigZ0: -1.2, bigZ1: 0.2, smZ0: 0.4, smZ1: 2.8 },
  { x: 4.593, y: 28.503, bigTeeth: 25, smallTeeth: 10, smMod: 0.38, bigZ0: 0.4, bigZ1: 2.8, smZ0: 3.0, smZ1: 5.6 },
  { x: X_SHAFT, y: Y_SHAFT, bigTeeth: 32, smallTeeth: 0, bigMod: 0.38, bigZ0: 3.0, bigZ1: 5.6, smZ0: -5.6, smZ1: 3.0 }
];

export const meta = {
  version: 2,
  id: 'tt-motor',
  name: 'TT 減速馬達與輪胎',
  units: 'mm',
  view: [-0.95, 0.5, -1.15],      // 從齒輪箱與馬達那一側看，輪子在後面
  size: { x: 88, y: 65, z: 55.4 },
  sizeTolerance: 0.02,
  sizeSource: 'TT 減速馬達常見型錄尺寸（減速比 1:48、輪徑 65 mm）；內部齒輪為估計',
  sizeIgnores: [],
  controls: [
    { key: 'angle', label: '輪子轉角', min: 0, max: 360, step: 1, value: 0, unit: '°' }
  ],
  parts: [
    {
      key: 'tire',
      label: '輪胎',
      desc: '直徑 65 mm 黑色橡膠胎皮，外側有防滑胎紋並包覆黃色輪框。',
      ex: [0, 0, 54], pin: [-27.4, 16.2, 10]
    },
    {
      key: 'hub',
      label: '輪框',
      desc: '黃色塑膠輪框與六輻條結構，中央扁孔套合輸出軸帶動輪胎旋轉。',
      ex: [0, 0, 20], pin: [-4.5, 4.2, 22.6]
    },
    {
      key: 'cover_r',
      label: '右側殼',
      desc: '齒輪箱右半邊黃色中空外殼，設有輸出軸孔、安裝孔與齒輪定位槽。',
      ex: [0, 0, 13], pin: [-0.6, 33.1, -3.4]
    },
    {
      key: 'gears',
      label: '減速齒輪組',
      desc: '四組白色塑膠齒輪接力減速，把馬達轉速降到四十八分之一，力量變大。',
      ex: [0, 0, 0]
    },
    {
      key: 'outshaft',
      label: '輸出軸',
      desc: '穿出左右兩側的雙扁輸出軸，與輪框扁孔卡合並同步傳遞動力。',
      ex: [0, 0, -30], pin: [-0.5, 2.7, -3.3]
    },
    {
      key: 'cover_l',
      label: '左側殼',
      desc: '齒輪箱左半邊黃色中空外殼，與右側殼對合包覆齒輪組並固定馬達。',
      ex: [0, 0, -56]
    },
    {
      key: 'motor',
      label: '直流馬達',
      desc: '130 型銀色直流有刷馬達，尾端接電源端子並透過軸上小齒輪驅動齒輪箱。',
      ex: [-28, 0, 0]
    },
    {
      key: 'clip',
      label: '馬達固定帶',
      desc: '套在馬達本體上的黃色塑膠束帶，用來將直流馬達緊緊固定於齒輪箱。',
      ex: [-56, 0, 0], pin: [-31.2, 30.1, -0.9]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'tt-motor';

  // 共用材質
  const tireMat = new THREE.MeshStandardMaterial({
    color: COLORS.tireBlack,
    roughness: 0.85,
    metalness: 0
  });
  const yellowPlasticMat = new THREE.MeshStandardMaterial({
    color: COLORS.plasticYellow,
    roughness: 0.42,
    metalness: 0
  });
  const gearWhiteMat = new THREE.MeshStandardMaterial({
    color: COLORS.gearWhite,
    roughness: 0.38,
    metalness: 0
  });
  const shaftWhiteMat = new THREE.MeshStandardMaterial({
    color: COLORS.shaftWhite,
    roughness: 0.36,
    metalness: 0
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: COLORS.steelSilver,
    roughness: 0.28,
    metalness: 0.85
  });
  const motorSilverMat = new THREE.MeshStandardMaterial({
    color: COLORS.motorSilver,
    roughness: 0.28,
    metalness: 0.86
  });
  const endbellMat = new THREE.MeshStandardMaterial({
    color: COLORS.endbellBlack,
    roughness: 0.65,
    metalness: 0
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: COLORS.copperTab,
    roughness: 0.3,
    metalness: 0.85
  });

  // 建立雙扁軸（Stadium / Double-D）外輪廓或孔洞路徑
  function traceDoubleD(target, radius, flatHalf, clockwise) {
    const yInt = Math.sqrt(Math.max(0, radius * radius - flatHalf * flatHalf));
    const alpha = Math.atan2(yInt, flatHalf);
    if (!clockwise) {
      target.moveTo(flatHalf, -yInt);
      target.lineTo(flatHalf, yInt);
      target.absarc(0, 0, radius, alpha, Math.PI - alpha, false);
      target.lineTo(-flatHalf, -yInt);
      target.absarc(0, 0, radius, Math.PI + alpha, Math.PI * 2 - alpha, false);
    } else {
      target.moveTo(flatHalf, yInt);
      target.lineTo(flatHalf, -yInt);
      target.absarc(0, 0, radius, -alpha, -(Math.PI - alpha), true);
      target.lineTo(-flatHalf, yInt);
      target.absarc(0, 0, radius, Math.PI - alpha, alpha, true);
    }
    return target;
  }

  // 建立正齒輪輪廓（中心在原點，XY 平面）
  function createGearShape(teeth, mod, boreRadius, doubleDFlat) {
    const rPitch = (teeth * mod) / 2;
    const rOuter = rPitch + mod * 0.9;
    const rRoot = Math.max(boreRadius + 0.35, rPitch - mod * 1.15);
    const shape = new THREE.Shape();
    const step = (Math.PI * 2) / teeth;

    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const aRoot0 = a0 - step * 0.28;
      const aTip0 = a0 - step * 0.14;
      const aTip1 = a0 + step * 0.14;
      const aRoot1 = a0 + step * 0.28;
      const aNext = a0 + step * 0.5;

      const x0 = Math.cos(aRoot0) * rRoot;
      const y0 = Math.sin(aRoot0) * rRoot;
      if (i === 0) shape.moveTo(x0, y0);
      else shape.lineTo(x0, y0);

      shape.lineTo(Math.cos(aTip0) * rOuter, Math.sin(aTip0) * rOuter);
      shape.lineTo(Math.cos(aTip1) * rOuter, Math.sin(aTip1) * rOuter);
      shape.lineTo(Math.cos(aRoot1) * rRoot, Math.sin(aRoot1) * rRoot);
      shape.lineTo(Math.cos(aNext) * rRoot, Math.sin(aNext) * rRoot);
    }
    shape.closePath();

    if (doubleDFlat) {
      const hole = traceDoubleD(new THREE.Path(), boreRadius, doubleDFlat, true);
      shape.holes.push(hole);
    } else if (boreRadius > 0) {
      const hole = new THREE.Path();
      hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    return shape;
  }

  // 1. 輪胎（tire）：中空橡膠胎皮與人字形防滑胎紋（以軸心為組原點，方便繞 Z 旋轉）
  function buildTire() {
    const group = new THREE.Group();
    group.name = 'tire';
    group.position.set(X_SHAFT, Y_SHAFT, 0);

    // 胎體斷面（含內側卡住輪框凸緣的凹槽）。點的順序決定面朝哪一邊：外圈往 +y 走、內圈往回走，面才會朝外；
    // 反過來繞的話面會朝內，看不到靠近自己這一側的胎側
    const hw = WHEEL_WIDTH / 2; // 13.0 mm
    const profile = [
      new THREE.Vector2(25.0, -hw + 0.8),
      new THREE.Vector2(26.0, -hw),
      new THREE.Vector2(30.8, -hw),
      new THREE.Vector2(31.6, -hw + 0.9),
      new THREE.Vector2(31.6, hw - 0.9),
      new THREE.Vector2(30.8, hw),
      new THREE.Vector2(26.0, hw),
      new THREE.Vector2(25.0, hw - 0.8),
      new THREE.Vector2(25.0, hw - 2.4),
      new THREE.Vector2(26.3, hw - 2.7),
      new THREE.Vector2(26.3, -hw + 2.7),
      new THREE.Vector2(25.0, -hw + 2.4),
      new THREE.Vector2(25.0, -hw + 0.8)
    ];
    const carcassGeo = new THREE.LatheGeometry(profile, 64);
    carcassGeo.rotateX(Math.PI / 2);
    const carcassMesh = new THREE.Mesh(carcassGeo, tireMat);
    carcassMesh.position.z = WHEEL_Z_CENTER;
    group.add(carcassMesh);

    // 外圍 24 組人字形防滑胎紋（外緣半徑精準控制在 32.5 mm，使 y = 0 貼地）
    const treadCount = 24;
    const treadW = 2.1;
    const treadH = 1.1;
    const treadLen = 10.6;
    const cornerComp = WHEEL_RADIUS - Math.sqrt(WHEEL_RADIUS * WHEEL_RADIUS - (treadW / 2) * (treadW / 2));
    const treadR = WHEEL_RADIUS - treadH / 2 - cornerComp;
    const treadGeo = new THREE.BoxGeometry(treadW, treadH, treadLen);

    for (let i = 0; i < treadCount; i++) {
      const baseAngle = (i / treadCount) * Math.PI * 2;
      for (const side of [-1, 1]) {
        const angle = baseAngle + (side > 0 ? 0.06 : -0.06);
        const lug = new THREE.Mesh(treadGeo, tireMat);
        lug.position.set(
          Math.cos(angle) * treadR,
          Math.sin(angle) * treadR,
          WHEEL_Z_CENTER + side * 6.0
        );
        // 先對準徑向法線，再繞法線偏轉形成人字紋
        lug.rotation.order = 'ZYX';
        lug.rotation.z = angle - Math.PI / 2;
        lug.rotation.y = side * 0.34;
        group.add(lug);
      }
    }

    return group;
  }

  // 2. 輪框（hub）：黃色外框、六輻條與中央雙扁孔軸套（以軸心為組原點）
  function buildHub() {
    const group = new THREE.Group();
    group.name = 'hub';
    group.position.set(X_SHAFT, Y_SHAFT, 0);

    // 外輪緣圓筒：中段凸起（半徑 26.2）嵌在胎皮內側凹槽（半徑 26.3）裡，兩端留給胎唇（半徑 25.0）
    const rimProfile = [
      new THREE.Vector2(22.6, -11.4),
      new THREE.Vector2(24.9, -11.4),
      new THREE.Vector2(24.9, -10.5),
      new THREE.Vector2(26.2, -10.2),
      new THREE.Vector2(26.2, 10.2),
      new THREE.Vector2(24.9, 10.5),
      new THREE.Vector2(24.9, 11.4),
      new THREE.Vector2(22.6, 11.4),
      new THREE.Vector2(22.6, -11.4)
    ];
    const rimGeo = new THREE.LatheGeometry(rimProfile, 48);
    rimGeo.rotateX(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, yellowPlasticMat);
    rimMesh.position.z = WHEEL_Z_CENTER;
    group.add(rimMesh);

    // 中央雙扁孔軸套（向內延伸至齒輪箱側預留間隙處，與輸出軸穩固結合）
    const bossOuterR = 6.2;
    const bossLen = 20.5;
    const bossShape = new THREE.Shape();
    bossShape.absarc(0, 0, bossOuterR, 0, Math.PI * 2, false);
    const bossHole = traceDoubleD(new THREE.Path(), SHAFT_RADIUS + 0.08, SHAFT_FLAT + 0.06, true);
    bossShape.holes.push(bossHole);

    const bossGeo = new THREE.ExtrudeGeometry(bossShape, {
      depth: bossLen,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.2,
      bevelOffset: -0.2, // 倒角只往內收，雙扁孔才不會變小而卡進輸出軸
      bevelSegments: 2,
      curveSegments: 32
    });
    const bossMesh = new THREE.Mesh(bossGeo, yellowPlasticMat);
    bossMesh.position.z = WHEEL_Z_INNER + 0.3;
    group.add(bossMesh);

    // 內圈裝飾環與 6 支立體輻條
    const innerRingGeo = new THREE.TorusGeometry(13.2, 1.35, 16, 48);
    const innerRing = new THREE.Mesh(innerRingGeo, yellowPlasticMat);
    innerRing.position.z = WHEEL_Z_CENTER + 4.8;
    group.add(innerRing);

    const spokeGeo = new THREE.BoxGeometry(18.0, 4.6, 3.2);
    const ribGeo = new THREE.BoxGeometry(17.2, 1.5, 1.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, yellowPlasticMat);
      spoke.position.set(
        Math.cos(a) * 14.0,
        Math.sin(a) * 14.0,
        WHEEL_Z_CENTER + 4.8
      );
      spoke.rotation.z = a;
      group.add(spoke);

      const rib = new THREE.Mesh(ribGeo, yellowPlasticMat);
      rib.position.set(
        Math.cos(a) * 14.0,
        Math.sin(a) * 14.0,
        WHEEL_Z_CENTER + 6.7
      );
      rib.rotation.z = a;
      group.add(rib);
    }

    return group;
  }

  // 3 & 6. 齒輪箱半邊外殼共用建構器（side = +1 為右側殼 +Z，side = -1 為左側殼 -Z）
  function buildGearboxHalf(side) {
    const group = new THREE.Group();
    group.name = side > 0 ? 'cover_r' : 'cover_l';

    const wallThick = GB_WALL; // 1.5 mm
    const cavityDepth = GB_HALF_W - wallThick - 0.6; // 7.3 mm（留 0.6 mm 給外側軸承凸台，總寬 18.8 mm）
    const lugY = 3.6;
    const lugAngle = Math.asin(lugY / GB_HALF_H);
    const noseArcX = X_SHAFT + Math.sqrt(GB_HALF_H * GB_HALF_H - lugY * lugY);

    // 外殼側板外輪廓（中心 Y = 0，後續定位到 Y_SHAFT）
    const plateShape = new THREE.Shape();
    plateShape.moveTo(GB_BACK_X + 1.2, -GB_HALF_H);
    plateShape.lineTo(X_SHAFT, -GB_HALF_H);
    plateShape.absarc(X_SHAFT, 0, GB_HALF_H, -Math.PI / 2, -lugAngle, false);
    plateShape.lineTo(GB_FRONT_X - 0.8, -lugY);
    plateShape.quadraticCurveTo(GB_FRONT_X, -lugY, GB_FRONT_X, -lugY + 0.8);
    plateShape.lineTo(GB_FRONT_X, lugY - 0.8);
    plateShape.quadraticCurveTo(GB_FRONT_X, lugY, GB_FRONT_X - 0.8, lugY);
    plateShape.lineTo(noseArcX, lugY);
    plateShape.absarc(X_SHAFT, 0, GB_HALF_H, lugAngle, Math.PI / 2, false);
    plateShape.lineTo(GB_BACK_X + 1.2, GB_HALF_H);
    plateShape.quadraticCurveTo(GB_BACK_X, GB_HALF_H, GB_BACK_X, GB_HALF_H - 1.2);
    plateShape.lineTo(GB_BACK_X, -GB_HALF_H + 1.2);
    plateShape.quadraticCurveTo(GB_BACK_X, -GB_HALF_H, GB_BACK_X + 1.2, -GB_HALF_H);

    // 側板上的輸出軸孔、兩個 M3 固定通孔、前端定位孔
    const shaftHole = new THREE.Path();
    shaftHole.absarc(X_SHAFT, 0, 3.55, 0, Math.PI * 2, true);
    plateShape.holes.push(shaftHole);

    const mountHolePositions = [
      [X_SHAFT - 13.0, 8.8],
      [X_SHAFT - 13.0, -8.8]
    ];
    for (const [mx, my] of mountHolePositions) {
      const mHole = new THREE.Path();
      mHole.absarc(mx, my, 1.6, 0, Math.PI * 2, true);
      plateShape.holes.push(mHole);
    }

    const frontHole = new THREE.Path();
    frontHole.absarc(GB_FRONT_X - 2.0, 0, 1.05, 0, Math.PI * 2, true);
    plateShape.holes.push(frontHole);

    const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: wallThick,
      bevelEnabled: false,
      curveSegments: 32
    });
    const plateMesh = new THREE.Mesh(plateGeo, yellowPlasticMat);
    plateMesh.position.set(
      0,
      Y_SHAFT,
      side > 0 ? Z_GB + cavityDepth : Z_GB - cavityDepth - wallThick
    );
    group.add(plateMesh);

    // 中空圍牆（U 形外圍牆，尾端預留馬達軸與凸台入口，使內部真正中空）
    const innerR = GB_HALF_H - wallThick; // 9.75 mm
    const motorOpenY = 5.2;
    const rimShape = new THREE.Shape();
    rimShape.moveTo(GB_BACK_X, motorOpenY);
    rimShape.lineTo(GB_BACK_X, GB_HALF_H - 1.2);
    rimShape.quadraticCurveTo(GB_BACK_X, GB_HALF_H, GB_BACK_X + 1.2, GB_HALF_H);
    rimShape.lineTo(X_SHAFT, GB_HALF_H);
    rimShape.absarc(X_SHAFT, 0, GB_HALF_H, Math.PI / 2, lugAngle, true);
    rimShape.lineTo(GB_FRONT_X - 0.8, lugY);
    rimShape.quadraticCurveTo(GB_FRONT_X, lugY, GB_FRONT_X, lugY - 0.8);
    rimShape.lineTo(GB_FRONT_X, -lugY + 0.8);
    rimShape.quadraticCurveTo(GB_FRONT_X, -lugY, GB_FRONT_X - 0.8, -lugY);
    rimShape.lineTo(noseArcX, -lugY);
    rimShape.absarc(X_SHAFT, 0, GB_HALF_H, -lugAngle, -Math.PI / 2, true);
    rimShape.lineTo(GB_BACK_X + 1.2, -GB_HALF_H);
    rimShape.quadraticCurveTo(GB_BACK_X, -GB_HALF_H, GB_BACK_X, -GB_HALF_H + 1.2);
    rimShape.lineTo(GB_BACK_X, -motorOpenY);
    rimShape.lineTo(GB_BACK_X + wallThick, -motorOpenY);
    rimShape.lineTo(GB_BACK_X + wallThick, -innerR);
    rimShape.lineTo(X_SHAFT, -innerR);
    rimShape.absarc(X_SHAFT, 0, innerR, -Math.PI / 2, Math.PI / 2, false);
    rimShape.lineTo(GB_BACK_X + wallThick, innerR);
    rimShape.lineTo(GB_BACK_X + wallThick, motorOpenY);
    rimShape.closePath();

    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: cavityDepth,
      bevelEnabled: false,
      curveSegments: 32
    });
    const rimMesh = new THREE.Mesh(rimGeo, yellowPlasticMat);
    rimMesh.position.set(0, Y_SHAFT, side > 0 ? Z_GB : Z_GB - cavityDepth);
    group.add(rimMesh);

    // 兩個 M3 安裝孔中空套筒（貫穿中空腔體）
    const sleeveShape = new THREE.Shape();
    sleeveShape.absarc(0, 0, 2.4, 0, Math.PI * 2, false);
    const sleeveInner = new THREE.Path();
    sleeveInner.absarc(0, 0, 1.6, 0, Math.PI * 2, true);
    sleeveShape.holes.push(sleeveInner);
    const sleeveGeo = new THREE.ExtrudeGeometry(sleeveShape, {
      depth: cavityDepth,
      bevelEnabled: false,
      curveSegments: 32
    });
    for (const [mx, my] of mountHolePositions) {
      const sleeve = new THREE.Mesh(sleeveGeo, yellowPlasticMat);
      sleeve.position.set(mx, Y_SHAFT + my, side > 0 ? Z_GB : Z_GB - cavityDepth);
      group.add(sleeve);
    }

    // 輸出軸外側加強凸台環（0.6 mm，讓殼體外寬精準達 18.8 mm）
    const collarShape = new THREE.Shape();
    collarShape.absarc(0, 0, 5.1, 0, Math.PI * 2, false);
    const collarHole = new THREE.Path();
    collarHole.absarc(0, 0, 3.55, 0, Math.PI * 2, true);
    collarShape.holes.push(collarHole);
    const collarGeo = new THREE.ExtrudeGeometry(collarShape, {
      depth: 0.6,
      bevelEnabled: false,
      curveSegments: 32
    });
    const collarMesh = new THREE.Mesh(collarGeo, yellowPlasticMat);
    collarMesh.position.set(
      X_SHAFT,
      Y_SHAFT,
      side > 0 ? Z_GB + GB_HALF_W - 0.6 : Z_GB - GB_HALF_W
    );
    group.add(collarMesh);

    // 右側殼的輸出軸襯套（z = -2.9 ~ -0.1 mm）：外圍填滿殼孔，中間留孔讓軸轉動。
    // 這一圈不能做在輸出軸上，否則拆開時軸往左抽出，它會穿過第 4 組大齒輪
    if (side > 0) {
      const bushShape = new THREE.Shape();
      bushShape.absarc(0, 0, 3.55, 0, Math.PI * 2, false);
      const bushHole = new THREE.Path();
      bushHole.absarc(0, 0, SHAFT_RADIUS + 0.1, 0, Math.PI * 2, true);
      bushShape.holes.push(bushHole);
      const bushGeo = new THREE.ExtrudeGeometry(bushShape, {
        depth: 2.8,
        bevelEnabled: false,
        curveSegments: 32
      });
      const bush = new THREE.Mesh(bushGeo, yellowPlasticMat);
      bush.position.set(X_SHAFT, Y_SHAFT, Z_GB + GB_HALF_W - 3.0);
      group.add(bush);
    }

    // 內壁齒輪軸定位凹槽（供 3 支鋼軸插置）
    const pinPocketShape = new THREE.Shape();
    pinPocketShape.absarc(0, 0, 2.0, 0, Math.PI * 2, false);
    const pinPocketHole = new THREE.Path();
    pinPocketHole.absarc(0, 0, 0.92, 0, Math.PI * 2, true);
    pinPocketShape.holes.push(pinPocketHole);
    const pinPocketGeo = new THREE.ExtrudeGeometry(pinPocketShape, {
      depth: 1.4,
      bevelEnabled: false,
      curveSegments: 32
    });
    for (let i = 0; i < 3; i++) {
      const spec = GEAR_SPECS[i];
      const pocket = new THREE.Mesh(pinPocketGeo, yellowPlasticMat);
      pocket.position.set(
        spec.x,
        spec.y,
        side > 0 ? Z_GB + cavityDepth - 1.4 : Z_GB - cavityDepth
      );
      group.add(pocket);
    }

    // 尾端半圓形馬達夾持定位座（x = -15.5 ~ -11.0 mm）：右殼取 +Z 半圈、左殼取 -Z 半圈，
    // 做成封閉的實心半圓環，拆開後從裡面或外面看都完整
    const socketOuter = 6.7;
    const socketInner = 5.1;
    const socketShape = new THREE.Shape();
    socketShape.absarc(0, 0, socketOuter, -Math.PI / 2, Math.PI / 2, false);
    socketShape.absarc(0, 0, socketInner, Math.PI / 2, -Math.PI / 2, true);
    socketShape.closePath();
    const socketGeo = new THREE.ExtrudeGeometry(socketShape, {
      depth: GB_BACK_X - GB_COLLAR_X,
      bevelEnabled: false,
      curveSegments: 32
    });
    socketGeo.rotateY(side > 0 ? -Math.PI / 2 : Math.PI / 2);
    const socket = new THREE.Mesh(socketGeo, yellowPlasticMat);
    socket.position.set(side > 0 ? GB_BACK_X : GB_COLLAR_X, Y_SHAFT, Z_GB);
    group.add(socket);

    // 外殼上下邊緣扣合定位凸耳
    const tabGeo = new THREE.BoxGeometry(4.2, 1.3, 2.0);
    for (const ty of [Y_SHAFT + GB_HALF_H - 0.55, Y_SHAFT - GB_HALF_H + 0.55]) {
      const tab = new THREE.Mesh(tabGeo, yellowPlasticMat);
      tab.position.set(X_SHAFT - 8.5, ty, Z_GB + side * (GB_HALF_W - 1.6));
      group.add(tab);
    }

    return group;
  }

  // 4. 減速齒輪組（gears）：4 組同軸複式齒輪（含第 1 組冠齒輪）與 3 支鋼軸
  function buildGears() {
    const group = new THREE.Group();
    group.name = 'gears';
    const gearMeshes = [];

    for (let i = 0; i < GEAR_SPECS.length; i++) {
      const spec = GEAR_SPECS[i];
      const gearNode = new THREE.Group();
      gearNode.position.set(spec.x, spec.y, Z_GB);

      const isOutput = i === GEAR_SPECS.length - 1;
      const boreR = isOutput ? SHAFT_RADIUS + 0.06 : 0.92;
      const flatHalf = isOutput ? SHAFT_FLAT + 0.05 : 0;

      const bigDepth = spec.bigZ1 - spec.bigZ0;
      if (i === 0) {
        // 第 1 組是冠齒輪：圓盤正面有一圈 24 個面齒（節圓半徑 4.32 mm），與馬達軸上的主動小齒輪垂直嚙合
        const discShape = new THREE.Shape();
        discShape.absarc(0, 0, 4.75, 0, Math.PI * 2, false);
        const discHole = new THREE.Path();
        discHole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
        discShape.holes.push(discHole);
        const discGeo = new THREE.ExtrudeGeometry(discShape, { depth: bigDepth, bevelEnabled: false, curveSegments: 32 });
        const disc = new THREE.Mesh(discGeo, gearWhiteMat);
        disc.position.z = spec.bigZ0;
        gearNode.add(disc);

        // 面齒：由內（半徑 3.95）往外（4.70）等比例加寬，齒根寬、齒頂窄；底部埋進圓盤 0.05 mm
        const rIn = 3.95;
        const rOut = 4.70;
        const toothH = 0.80;
        const crownStep = (Math.PI * 2) / spec.bigTeeth;
        const toothGeo = new THREE.BoxGeometry(rOut - rIn, 1, toothH);
        const tp = toothGeo.attributes.position;
        for (let v = 0; v < tp.count; v++) {
          const r = tp.getX(v) + (rIn + rOut) / 2;
          const half = r * crownStep * (tp.getZ(v) < 0 ? 0.24 : 0.12);
          tp.setXYZ(v, r, tp.getY(v) < 0 ? -half : half, tp.getZ(v));
        }
        toothGeo.computeVertexNormals();
        for (let c = 0; c < spec.bigTeeth; c++) {
          const tooth = new THREE.Mesh(toothGeo, gearWhiteMat);
          tooth.name = 'crown-tooth';
          tooth.position.z = spec.bigZ1 - 0.05 + toothH / 2;
          tooth.rotation.z = c * crownStep;
          gearNode.add(tooth);
        }
      } else {
        // 第 2～4 組的大齒輪
        const bigGeo = new THREE.ExtrudeGeometry(createGearShape(spec.bigTeeth, spec.bigMod || GEAR_MODULE, boreR, flatHalf), {
          depth: bigDepth,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.04,
          bevelOffset: -0.04, // 倒角只往內收，齒厚才不會變胖
          bevelSegments: 1,
          curveSegments: 32
        });
        const bigMesh = new THREE.Mesh(bigGeo, gearWhiteMat);
        bigMesh.name = 'gear-big';
        bigMesh.position.z = spec.bigZ0;
        gearNode.add(bigMesh);
      }

      if (spec.smallTeeth > 0) {
        // 同軸小齒輪（前 3 組）
        const smShape = createGearShape(spec.smallTeeth, spec.smMod || GEAR_MODULE, boreR, 0);
        const smDepth = spec.smZ1 - spec.smZ0;
        const smGeo = new THREE.ExtrudeGeometry(smShape, {
          depth: smDepth,
          bevelEnabled: true,
          bevelThickness: 0.05,
          bevelSize: 0.03,
          bevelOffset: -0.03,
          bevelSegments: 1,
          curveSegments: 32
        });
        const smMesh = new THREE.Mesh(smGeo, gearWhiteMat);
        smMesh.name = 'gear-small';
        smMesh.position.z = spec.smZ0;
        gearNode.add(smMesh);
      } else {
        // 第 4 組輸出齒輪的同軸階梯離合軸套（保留雙扁軸孔；外半徑 3.05，讓第 3 組大齒輪轉得過去）
        const hubShape = new THREE.Shape();
        hubShape.absarc(0, 0, 3.05, 0, Math.PI * 2, false);
        const hubHole = traceDoubleD(new THREE.Path(), boreR, flatHalf, true);
        hubShape.holes.push(hubHole);
        const hubDepth = spec.smZ1 - spec.smZ0;
        const hubGeo = new THREE.ExtrudeGeometry(hubShape, {
          depth: hubDepth,
          bevelEnabled: false,
          curveSegments: 32
        });
        const hubMesh = new THREE.Mesh(hubGeo, gearWhiteMat);
        hubMesh.position.z = spec.smZ0;
        gearNode.add(hubMesh);
      }

      gearNode.name = `stage-${i + 1}`;
      group.add(gearNode);
      gearMeshes.push(gearNode);
    }

    // 前 3 組複式齒輪各自的固定鋼軸（長 14.2 mm，兩端插進左右殼內壁的定位凹槽）
    const pinLen = 14.2;
    const pinGeo = new THREE.CylinderGeometry(0.88, 0.88, pinLen, 32);
    pinGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      const spec = GEAR_SPECS[i];
      const pin = new THREE.Mesh(pinGeo, steelMat);
      pin.position.set(spec.x, spec.y, Z_GB);
      group.add(pin);
    }

    return { group, gearMeshes };
  }

  // 5. 輸出軸（outshaft）：雙扁輸出軸（以軸心為組原點，方便繞 Z 旋轉）
  function buildOutshaft() {
    const group = new THREE.Group();
    group.name = 'outshaft';
    group.position.set(X_SHAFT, Y_SHAFT, 0);

    const totalLen = SHAFT_HALF_LEN * 2; // 36.8 mm
    const shaftShape = traceDoubleD(new THREE.Shape(), SHAFT_RADIUS, SHAFT_FLAT, false);
    const shaftGeo = new THREE.ExtrudeGeometry(shaftShape, {
      depth: totalLen - 0.5,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.15,
      bevelOffset: -0.15, // 倒角只往內收，軸徑維持 5.4 mm、雙扁厚 3.66 mm
      bevelSegments: 2,
      curveSegments: 32
    });
    const shaftMesh = new THREE.Mesh(shaftGeo, shaftWhiteMat);
    shaftMesh.position.z = Z_GB - SHAFT_HALF_LEN + 0.25;
    group.add(shaftMesh);

    // 穿過左側殼處的圓柱軸承環（與外殼 3.55 mm 圓孔貼合）；靠輪子那一圈做在右側殼上
    const bearingGeo = new THREE.CylinderGeometry(3.45, 3.45, 2.8, 32);
    bearingGeo.rotateX(Math.PI / 2);
    const bearing = new THREE.Mesh(bearingGeo, shaftWhiteMat);
    bearing.position.z = Z_GB - (GB_HALF_W - 1.6);
    group.add(bearing);

    return group;
  }

  // 7. 直流馬達（motor）：130 型銀色馬達、尾蓋、電源端子，以及會轉的馬達軸與主動小齒輪
  function buildMotor() {
    const group = new THREE.Group();
    group.name = 'motor';
    const rotor = new THREE.Group(); // 原點在馬達軸線上，繞 X 軸旋轉
    rotor.name = 'rotor';
    rotor.position.set(0, Y_SHAFT, Z_GB);
    group.add(rotor);

    // 馬達金屬主殼（雙扁橢圓柱，兩端倒角各 0.3 mm 含在 25 mm 裡，x = -40.5 ~ -15.5 mm，不插進殼尾定位座）
    const canShape = traceDoubleD(new THREE.Shape(), MOTOR_RADIUS, MOTOR_FLAT, false);
    const canGeo = new THREE.ExtrudeGeometry(canShape, {
      depth: MOTOR_CAN_LEN - 0.6,
      bevelEnabled: true,
      bevelThickness: 0.3,
      bevelSize: 0.25,
      bevelSegments: 2,
      curveSegments: 32
    });
    canGeo.rotateY(Math.PI / 2);
    const canMesh = new THREE.Mesh(canGeo, motorSilverMat);
    canMesh.position.set(GB_COLLAR_X - MOTOR_CAN_LEN + 0.3, Y_SHAFT, Z_GB);
    group.add(canMesh);

    // 前端塑膠/金屬定位凸台（伸入齒輪箱尾端座，x = -15.5 ~ -11.0 mm）
    const frontBossGeo = new THREE.CylinderGeometry(5.0, 5.0, 4.5, 32);
    frontBossGeo.rotateZ(Math.PI / 2);
    const frontBoss = new THREE.Mesh(frontBossGeo, motorSilverMat);
    frontBoss.position.set(GB_COLLAR_X + 2.25, Y_SHAFT, Z_GB);
    group.add(frontBoss);

    // 馬達鋼軸（伸入齒輪箱至 x = -8.25 mm，不碰到第 1 組的小齒輪）
    const mShaftLen = 7.25;
    const mShaftGeo = new THREE.CylinderGeometry(1.0, 1.0, mShaftLen, 32);
    mShaftGeo.rotateZ(Math.PI / 2);
    const mShaft = new THREE.Mesh(mShaftGeo, steelMat);
    mShaft.position.x = GB_COLLAR_X + mShaftLen / 2;
    rotor.add(mShaft);

    // 馬達軸端 10 齒主動小齒輪（x = -10.2 ~ -8.4 mm，壓在第 1 組冠齒輪的面齒上）
    const pinionShape = createGearShape(PINION_TEETH, GEAR_MODULE, 0.98, 0);
    const pinionGeo = new THREE.ExtrudeGeometry(pinionShape, {
      depth: 1.8,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.03,
      bevelOffset: -0.03,
      bevelSegments: 1,
      curveSegments: 32
    });
    pinionGeo.rotateY(Math.PI / 2);
    const pinionMesh = new THREE.Mesh(pinionGeo, gearWhiteMat);
    pinionMesh.name = 'pinion';
    pinionMesh.position.x = -10.2;
    rotor.add(pinionMesh);

    // 尾端黑色塑膠端蓋（x = -43.0 ~ -40.5 mm）；外形比金屬殼端面小 0.3 mm，
    // 一樣大的話兩個面會交錯，交界處出現黑白鋸齒線
    const endbellShape = traceDoubleD(new THREE.Shape(), MOTOR_RADIUS - 0.45, MOTOR_FLAT - 0.45, false);
    const endbellGeo = new THREE.ExtrudeGeometry(endbellShape, {
      depth: 2.5,
      bevelEnabled: true,
      bevelThickness: 0.2,
      bevelSize: 0.15,
      bevelSegments: 2,
      curveSegments: 32
    });
    endbellGeo.rotateY(Math.PI / 2);
    const endbellMesh = new THREE.Mesh(endbellGeo, endbellMat);
    endbellMesh.position.set(GB_COLLAR_X - MOTOR_CAN_LEN - 2.5, Y_SHAFT, Z_GB);
    group.add(endbellMesh);

    // 尾端中央軸承蓋凸起
    const rearCapGeo = new THREE.CylinderGeometry(3.2, 3.4, 1.2, 32);
    rearCapGeo.rotateZ(Math.PI / 2);
    const rearCap = new THREE.Mesh(rearCapGeo, endbellMat);
    rearCap.position.set(GB_COLLAR_X - MOTOR_CAN_LEN - 3.0, Y_SHAFT, Z_GB);
    group.add(rearCap);

    // 尾端兩片銅製電源端子（最尾端達 x = -44.0 mm）
    const tabGeo = new THREE.BoxGeometry(1.8, 2.2, 0.5);
    for (const ty of [Y_SHAFT + 5.8, Y_SHAFT - 5.8]) {
      const tab = new THREE.Mesh(tabGeo, copperMat);
      tab.position.set(MOTOR_TAIL_X + 0.9, ty, Z_GB);
      group.add(tab);
    }

    return { group, rotor };
  }

  // 8. 馬達固定帶（clip）：黃色塑膠束帶（套於馬達中段 x = -31.0 ~ -23.0 mm）
  function buildClip() {
    const group = new THREE.Group();
    group.name = 'clip';

    const bandWidth = 8.0;
    const bandShape = traceDoubleD(new THREE.Shape(), MOTOR_RADIUS + 1.2, MOTOR_FLAT + 1.2, false);
    // 內孔＝馬達殼（含倒角外擴 0.25）＋固定帶自己的倒角 0.12＋間隙 0.05
    const bandHole = traceDoubleD(new THREE.Path(), MOTOR_RADIUS + 0.42, MOTOR_FLAT + 0.42, true);
    bandShape.holes.push(bandHole);

    const bandGeo = new THREE.ExtrudeGeometry(bandShape, {
      depth: bandWidth,
      bevelEnabled: true,
      bevelThickness: 0.15,
      bevelSize: 0.12,
      bevelSegments: 2,
      curveSegments: 32
    });
    bandGeo.rotateY(Math.PI / 2);
    const bandMesh = new THREE.Mesh(bandGeo, yellowPlasticMat);
    bandMesh.position.set(-31.0, Y_SHAFT, Z_GB);
    group.add(bandMesh);

    // 固定帶外側加強鎖耳肋條
    const ribGeo = new THREE.BoxGeometry(bandWidth, 3.2, 0.9);
    for (const side of [-1, 1]) {
      const rib = new THREE.Mesh(ribGeo, yellowPlasticMat);
      rib.position.set(-27.0, Y_SHAFT, Z_GB + side * (MOTOR_FLAT + 1.35));
      group.add(rib);
    }

    return group;
  }

  const tire = buildTire();
  const hub = buildHub();
  const cover_r = buildGearboxHalf(1);
  const { group: gears, gearMeshes } = buildGears();
  const outshaft = buildOutshaft();
  const cover_l = buildGearboxHalf(-1);
  const { group: motor, rotor } = buildMotor();
  const clip = buildClip();

  root.add(tire, hub, cover_r, gears, outshaft, cover_l, motor, clip);

  const parts = {
    tire,
    hub,
    cover_r,
    gears,
    outshaft,
    cover_l,
    motor,
    clip
  };

  // 每個零件各用一份自己的材質（同一零件內仍共用），點選時才只會亮那一件
  for (const part of Object.values(parts)) {
    const own = new Map();
    part.traverse((obj) => {
      if (!obj.isMesh) return;
      if (!own.has(obj.material)) own.set(obj.material, obj.material.clone());
      obj.material = own.get(obj.material);
    });
  }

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

  // 各組轉角是輸出軸的幾倍：由齒數比往前推，相鄰兩輪轉向相反 → [-20, 8, -3.2, 1]
  // 起始角（phases）讓每一對嚙合的齒輪在軸心連線上「一邊是齒、另一邊是齒縫」
  const ratios = [0, 0, 0, 1];
  const phases = [0, 0, 0, 0];
  for (let i = GEAR_SPECS.length - 2; i >= 0; i--) {
    const a = GEAR_SPECS[i];
    const b = GEAR_SPECS[i + 1];
    ratios[i] = (-ratios[i + 1] * b.bigTeeth) / a.smallTeeth;
    const dir = Math.atan2(b.y - a.y, b.x - a.x);
    const uBig = ((dir + Math.PI - phases[i + 1]) * b.bigTeeth) / (Math.PI * 2);
    phases[i] = dir - ((0.5 - uBig) * Math.PI * 2) / a.smallTeeth;
  }
  // 馬達小齒輪：24/10 再加速一次 → 48 倍；起始角讓它的齒縫對著冠齒輪最靠近馬達的那一齒
  const pinionRatio = (-ratios[0] * GEAR_SPECS[0].bigTeeth) / PINION_TEETH;
  const pinionPhase = ((Math.PI - phases[0]) * GEAR_SPECS[0].bigTeeth) / PINION_TEETH + Math.PI / PINION_TEETH;

  function set(key, value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;

    if (key === 'angle') {
      const rad = (num * Math.PI) / 180;
      tire.rotation.z = rad;
      hub.rotation.z = rad;
      outshaft.rotation.z = rad;

      // 整條傳動鏈一起轉：輸出軸轉 1 圈，馬達軸轉 48 圈
      gearMeshes.forEach((node, i) => {
        node.rotation.z = phases[i] + rad * ratios[i];
      });
      rotor.rotation.x = pinionPhase + rad * pinionRatio;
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
  set('angle', meta.controls[0].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
