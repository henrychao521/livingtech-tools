// 電磁繼電器構造教學模型（單位：mm，Y 朝上，正面朝 +Z，底座底面在 y = 0）

const COLORS = {
  coverBlue: 0x2b7de0,
  baseBlack: 0x1e2126,
  pinSilver: 0xd0d6dc,
  ironSteel: 0x9aa3ad,
  coilCopper: 0xc96f32,
  bobbinCream: 0xe6dfd1,
  springSteel: 0xbec5cc,
  copperBlade: 0xd88b48,
  brassTerminal: 0xd1a44a,
  contactSilver: 0xe8ecf0,
  actuatorCream: 0xe8dcc4,
  highlightEmissive: 0x3877b8
};

// 整體外框與座標常數（mm）
const TOTAL_W = 29.0;
const TOTAL_H = 25.5;
const TOTAL_D = 13.0;

const BASE_FLANGE_H = 1.2;
const BASE_DECK_Y = 3.0;
const COVER_WALL = 1.0;

// 軛鐵、線圈與鐵心位置
const YOKE_X_OUTER = -11.8;
const YOKE_X_INNER = -10.2;
const YOKE_LEG_TOP_Y = 19.0;
const YOKE_PIVOT_X = -10.4;
const YOKE_PIVOT_Y = 19.6;

const COIL_X = -5.2;
const CORE_TOP_Y = 18.77;

// 回復彈簧固定端與可動端（未通電基準長）
const SPRING_ANCHOR_X = -12.6;
const SPRING_ANCHOR_Y = 12.0;
const SPRING_TAIL_LOCAL_X = -2.2;
const SPRING_TAIL_LOCAL_Y = 0.5;

// 銜鐵與可動接點運動參數
const THETA_OFF = 0.025;
const THETA_ON = -0.105;
const PUSHER_LOCAL_X = 17.4;
const PUSHER_LOCAL_Y = -3.845;

const BLADE_ROOT_X = 0.8;
const BLADE_ROOT_Y = 15.0;
const CONTACT_LOCAL_X = 9.5;
const CONTACT_HALF_H = 0.55;

const TERMINAL_POST_X = 12.0;
const NC_POST_Z = -3.2;
const NO_POST_Z = 3.2;

export const meta = {
  id: 'relay',
  version: 2,
  name: '電磁繼電器',
  units: 'mm',
  size: { x: TOTAL_W, y: TOTAL_H, z: TOTAL_D },
  sizeTolerance: 0.02,
  sizeSource: '小型功率繼電器常見外形比例（尺寸為估計）',
  sizeIgnores: ['pins'],
  controls: [
    { key: 'on', label: '線圈通電', min: 0, max: 1, step: 1, value: 0, unit: '' }
  ],
  parts: [
    {
      key: 'cover',
      label: '外罩',
      desc: '半透明藍色塑膠外罩，保護內部機構並方便觀察動作。',
      ex: [0, 41, 0], pin: [-13.4, 16.7, -5.5]
    },
    {
      key: 'armature',
      label: '銜鐵',
      desc: '可繞軛鐵頂端轉動的軟鐵片，受磁力吸引往下擺動。',
      ex: [-4, 19, 0]
    },
    {
      key: 'spring',
      label: '回復彈簧',
      desc: '金屬拉簧連接銜鐵與軛鐵，斷電時把銜鐵拉回原位。',
      ex: [-14, 6, -10]
    },
    {
      key: 'moving',
      label: '可動接點',
      desc: '隨銜鐵連動的導電彈片，切換接通上方或下方接點。',
      ex: [10, 14, 0]
    },
    {
      key: 'fixed',
      label: '固定接點',
      desc: '上下兩組固定銅片與接點，分別對應常閉與常開端。',
      ex: [20, 6, 0]
    },
    {
      key: 'yoke',
      label: '軛鐵',
      desc: 'L形軟鐵導磁支架，將磁力線導向銜鐵並支撐轉軸。',
      ex: [-23, 6, 0]
    },
    {
      key: 'coil',
      label: '線圈與鐵心',
      desc: '銅線繞在塑膠骨架與軟鐵心上，通電後產生磁力。',
      ex: [-10, 13, 0]
    },
    {
      key: 'base',
      label: '底座',
      desc: '黑色絕緣塑膠底座，固定線圈、軛鐵與接點腳座。',
      ex: [0, 0, 0]
    },
    {
      key: 'pins',
      label: '接腳',
      desc: '底部五支金屬插腳，包含線圈兩端與三個開關端子。',
      ex: [0, -10, 0]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'relay';

  // 建立 2D 圓角矩形輪廓（中心於原點）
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

  // 建立中空圓角矩形輪廓（外框與內孔）
  function createHollowRoundedRectShape(outerW, outerH, outerR, innerW, innerH, innerR) {
    const shape = createRoundedRectShape(outerW, outerH, outerR);
    const hole = new THREE.Path();
    const x0 = -innerW / 2;
    const y0 = -innerH / 2;
    const r = Math.min(innerR, innerW / 2, innerH / 2);
    hole.moveTo(x0 + r, y0);
    hole.lineTo(x0 + innerW - r, y0);
    hole.quadraticCurveTo(x0 + innerW, y0, x0 + innerW, y0 + r);
    hole.lineTo(x0 + innerW, y0 + innerH - r);
    hole.quadraticCurveTo(x0 + innerW, y0 + innerH, x0 + innerW - r, y0 + innerH);
    hole.lineTo(x0 + r, y0 + innerH);
    hole.quadraticCurveTo(x0, y0 + innerH, x0, y0 + innerH - r);
    hole.lineTo(x0, y0 + r);
    hole.quadraticCurveTo(x0, y0, x0 + r, y0);
    shape.holes.push(hole);
    return shape;
  }

  // 計算特定通電比例 t (0~1) 時的銜鐵、推桿與可動接點角度
  function computeKinematics(t) {
    const theta = THETA_OFF + (THETA_ON - THETA_OFF) * t;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const pushX = YOKE_PIVOT_X + PUSHER_LOCAL_X * cosT - PUSHER_LOCAL_Y * sinT;
    const pushY = YOKE_PIVOT_Y + PUSHER_LOCAL_X * sinT + PUSHER_LOCAL_Y * cosT;
    const alpha = Math.atan2(pushY - BLADE_ROOT_Y, pushX - BLADE_ROOT_X);

    const tailX = YOKE_PIVOT_X + SPRING_TAIL_LOCAL_X * cosT - SPRING_TAIL_LOCAL_Y * sinT;
    const tailY = YOKE_PIVOT_Y + SPRING_TAIL_LOCAL_X * sinT + SPRING_TAIL_LOCAL_Y * cosT;

    return { theta, alpha, tailX, tailY };
  }

  // 1. 藍色半透明外罩（cover）：真正中空且正面 +Z 設有大型剖面觀察窗
  function buildCover() {
    const group = new THREE.Group();
    group.name = 'cover';

    const coverMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.coverBlue,
      roughness: 0.22,
      metalness: 0,
      transparent: true,
      opacity: 0.4,
      transmission: 0.15,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const innerW = TOTAL_W - COVER_WALL * 2;
    const innerD = TOTAL_D - COVER_WALL * 2;

    // 底部圍裙（y = 1.2 ~ 3.6）與頂部圍領（y = 23.3 ~ 24.5）
    const ringShape = createHollowRoundedRectShape(TOTAL_W, TOTAL_D, 0.7, innerW, innerD, 0.35);
    const lowerSkirtGeo = new THREE.ExtrudeGeometry(ringShape, {
      depth: 2.35,
      bevelEnabled: false,
      curveSegments: 32
    });
    lowerSkirtGeo.rotateX(-Math.PI / 2);
    const lowerSkirt = new THREE.Mesh(lowerSkirtGeo, coverMat);
    lowerSkirt.position.y = BASE_FLANGE_H + 0.05; // 底緣和底板頂面錯開 0.05 mm，不搶同一個平面
    group.add(lowerSkirt);

    const upperCollarGeo = new THREE.ExtrudeGeometry(ringShape, {
      depth: 1.2,
      bevelEnabled: false,
      curveSegments: 32
    });
    upperCollarGeo.rotateX(-Math.PI / 2);
    const upperCollar = new THREE.Mesh(upperCollarGeo, coverMat);
    upperCollar.position.y = 23.3;
    group.add(upperCollar);

    // 頂蓋（y = 24.5 ~ 25.5，含邊緣小倒角）
    const roofShape = createRoundedRectShape(TOTAL_W - 0.3, TOTAL_D - 0.3, 0.55);
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 0.7,
      bevelEnabled: true,
      bevelThickness: 0.15,
      bevelSize: 0.15,
      bevelSegments: 2,
      curveSegments: 32
    });
    roofGeo.rotateX(-Math.PI / 2);
    const roof = new THREE.Mesh(roofGeo, coverMat);
    roof.position.y = 24.65;
    group.add(roof);

    // 中段 C 字形剖面殼壁（y = 3.6 ~ 23.3，正面 +Z 留出 -12.3 ~ +12.3 觀察窗）
    const hw = TOTAL_W / 2;
    const hd = TOTAL_D / 2;
    const ihw = innerW / 2;
    const ihd = innerD / 2;
    const rOut = 0.7;
    const rIn = 0.35;
    const winHalf = 12.3;

    const cWall = new THREE.Shape();
    cWall.moveTo(-winHalf, hd);
    cWall.lineTo(-hw + rOut, hd);
    cWall.quadraticCurveTo(-hw, hd, -hw, hd - rOut);
    cWall.lineTo(-hw, -hd + rOut);
    cWall.quadraticCurveTo(-hw, -hd, -hw + rOut, -hd);
    cWall.lineTo(hw - rOut, -hd);
    cWall.quadraticCurveTo(hw, -hd, hw, -hd + rOut);
    cWall.lineTo(hw, hd - rOut);
    cWall.quadraticCurveTo(hw, hd, hw - rOut, hd);
    cWall.lineTo(winHalf, hd);
    cWall.lineTo(winHalf, ihd);
    cWall.lineTo(ihw - rIn, ihd);
    cWall.quadraticCurveTo(ihw, ihd, ihw, ihd - rIn);
    cWall.lineTo(ihw, -ihd + rIn);
    cWall.quadraticCurveTo(ihw, -ihd, ihw - rIn, -ihd);
    cWall.lineTo(-ihw + rIn, -ihd);
    cWall.quadraticCurveTo(-ihw, -ihd, -ihw, -ihd + rIn);
    cWall.lineTo(-ihw, ihd - rIn);
    cWall.quadraticCurveTo(-ihw, ihd, -ihw + rIn, ihd);
    cWall.lineTo(-winHalf, ihd);
    cWall.closePath();

    const cWallGeo = new THREE.ExtrudeGeometry(cWall, {
      depth: 19.7,
      bevelEnabled: false,
      curveSegments: 32
    });
    cWallGeo.rotateX(Math.PI / 2);
    const cWallMesh = new THREE.Mesh(cWallGeo, coverMat);
    cWallMesh.position.y = 23.3;
    group.add(cWallMesh);

    return group;
  }

  // 2. 可動銜鐵（armature）：軟鐵擺臂＋右端絕緣尼龍推桿
  function buildArmature() {
    const group = new THREE.Group();
    group.name = 'armature';

    const pivotGroup = new THREE.Group();
    pivotGroup.position.set(YOKE_PIVOT_X, YOKE_PIVOT_Y, 0);
    group.add(pivotGroup);

    const ironMat = new THREE.MeshStandardMaterial({
      color: COLORS.ironSteel,
      roughness: 0.3,
      metalness: 0.85
    });
    const actuatorMat = new THREE.MeshStandardMaterial({
      color: COLORS.actuatorCream,
      roughness: 0.5,
      metalness: 0
    });

    // 軟鐵片主體（含左側回復彈簧掛耳）
    const armShape = new THREE.Shape();
    armShape.moveTo(-2.4, 0.35);
    armShape.lineTo(-1.4, 0.35);
    armShape.lineTo(-1.2, 0.0);
    armShape.lineTo(13.6, 0.0);
    armShape.lineTo(13.6, 1.3);
    armShape.lineTo(-2.4, 1.3);
    armShape.closePath();

    const armGeo = new THREE.ExtrudeGeometry(armShape, {
      depth: 7.0,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 2,
      curveSegments: 32
    });
    armGeo.translate(0, 0, -3.5);
    const armMesh = new THREE.Mesh(armGeo, ironMat);
    pivotGroup.add(armMesh);

    // 左端掛簧圓銷
    const tailPinGeo = new THREE.CylinderGeometry(0.28, 0.28, 1.6, 32);
    tailPinGeo.rotateX(Math.PI / 2);
    const tailPin = new THREE.Mesh(tailPinGeo, ironMat);
    tailPin.position.set(SPRING_TAIL_LOCAL_X, SPRING_TAIL_LOCAL_Y, 0);
    pivotGroup.add(tailPin);

    // 絕緣尼龍推桿與叉狀撥片（傳動至可動接點片）
    const pusherArmGeo = new THREE.BoxGeometry(6.4, 1.2, 3.2);
    const pusherArm = new THREE.Mesh(pusherArmGeo, actuatorMat);
    pusherArm.position.set(14.8, 0.65, 0);
    pivotGroup.add(pusherArm);

    const dropperGeo = new THREE.BoxGeometry(1.1, 4.4, 3.0); // 比彈片寬 0.2，側面不和彈片切齊
    const dropper = new THREE.Mesh(dropperGeo, actuatorMat);
    dropper.position.set(PUSHER_LOCAL_X, -1.65, 0);
    pivotGroup.add(dropper);

    const upperForkGeo = new THREE.BoxGeometry(1.3, 0.36, 3.2);
    const upperFork = new THREE.Mesh(upperForkGeo, actuatorMat);
    upperFork.position.set(PUSHER_LOCAL_X, PUSHER_LOCAL_Y + 0.38, 0);
    pivotGroup.add(upperFork);

    const lowerForkGeo = new THREE.BoxGeometry(1.3, 0.36, 3.2);
    const lowerFork = new THREE.Mesh(lowerForkGeo, actuatorMat);
    lowerFork.position.set(PUSHER_LOCAL_X, PUSHER_LOCAL_Y - 0.38, 0);
    pivotGroup.add(lowerFork);

    // 固定鉚釘
    const rivetGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.5, 32);
    const rivet = new THREE.Mesh(rivetGeo, ironMat);
    rivet.position.set(12.6, 0.68, 0);
    pivotGroup.add(rivet);

    return { group, pivotGroup };
  }

  // 3. 回復彈簧（spring）：螺旋彈簧與兩端掛鉤
  function buildSpring() {
    const group = new THREE.Group();
    group.name = 'spring';

    const springMat = new THREE.MeshStandardMaterial({
      color: COLORS.springSteel,
      roughness: 0.26,
      metalness: 0.9
    });

    const springPivot = new THREE.Group();
    springPivot.position.set(SPRING_ANCHOR_X, SPRING_ANCHOR_Y, 0);
    group.add(springPivot);

    const { tailX, tailY } = computeKinematics(0);
    const restLen = Math.hypot(tailX - SPRING_ANCHOR_X, tailY - SPRING_ANCHOR_Y);

    // 以局部 Y = 0 ~ restLen 建立螺旋曲線
    const points = [];
    const turns = 10;
    const coilRadius = 0.52;
    const wireRadius = 0.13;
    const hookLen = 0.85;
    const helixLen = restLen - hookLen * 2;

    points.push(new THREE.Vector3(0, 0, 0));
    points.push(new THREE.Vector3(0, hookLen * 0.65, 0));

    const steps = turns * 12;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const angle = u * turns * Math.PI * 2;
      const y = hookLen + u * helixLen;
      points.push(new THREE.Vector3(
        Math.cos(angle) * coilRadius,
        y,
        Math.sin(angle) * coilRadius
      ));
    }

    points.push(new THREE.Vector3(0, restLen - hookLen * 0.65, 0));
    points.push(new THREE.Vector3(0, restLen, 0));

    const curve = new THREE.CatmullRomCurve3(points);
    const springGeo = new THREE.TubeGeometry(curve, 128, wireRadius, 32, false);
    const springMesh = new THREE.Mesh(springGeo, springMat);
    springPivot.add(springMesh);

    return { group, springPivot, restLen };
  }

  // 4. 可動接點（moving）：底部垂直端子柱＋彈性銅片＋雙面銀合金接點鉚釘
  function buildMoving() {
    const group = new THREE.Group();
    group.name = 'moving';

    const bladeMat = new THREE.MeshStandardMaterial({
      color: COLORS.copperBlade,
      roughness: 0.28,
      metalness: 0.85
    });
    const contactMat = new THREE.MeshStandardMaterial({
      color: COLORS.contactSilver,
      roughness: 0.25,
      metalness: 0.92
    });

    // 固定於底座的垂直導電腳柱
    const stemH = BLADE_ROOT_Y - 2.6;
    const stemGeo = new THREE.BoxGeometry(0.5, stemH, 3.0);
    const stem = new THREE.Mesh(stemGeo, bladeMat);
    stem.position.set(BLADE_ROOT_X, 2.6 + stemH / 2, 0);
    group.add(stem);

    // 彎折圓軸過渡段
    const knuckleGeo = new THREE.CylinderGeometry(0.26, 0.26, 3.0, 32);
    knuckleGeo.rotateX(Math.PI / 2);
    const knuckle = new THREE.Mesh(knuckleGeo, bladeMat);
    knuckle.position.set(BLADE_ROOT_X, BLADE_ROOT_Y, 0);
    group.add(knuckle);

    // 可擺動的水平彈片與雙面接點
    const bladePivot = new THREE.Group();
    bladePivot.position.set(BLADE_ROOT_X, BLADE_ROOT_Y, 0);
    group.add(bladePivot);

    const bladeLen = 10.2;
    const bladeGeo = new THREE.BoxGeometry(bladeLen, 0.35, 2.8);
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.set(bladeLen / 2, 0, 0);
    bladePivot.add(blade);

    const rivetGeo = new THREE.CylinderGeometry(0.85, 0.85, CONTACT_HALF_H * 2, 36);
    const rivet = new THREE.Mesh(rivetGeo, contactMat);
    rivet.position.set(CONTACT_LOCAL_X, 0, 0);
    bladePivot.add(rivet);

    return { group, bladePivot };
  }

  // 5. 固定接點（fixed）：常閉 NC（上）與常開 NO（下）支架與銀合金靜接點
  function buildFixed() {
    const group = new THREE.Group();
    group.name = 'fixed';

    const bracketMat = new THREE.MeshStandardMaterial({
      color: COLORS.brassTerminal,
      roughness: 0.28,
      metalness: 0.86
    });
    const contactMat = new THREE.MeshStandardMaterial({
      color: COLORS.contactSilver,
      roughness: 0.25,
      metalness: 0.92
    });

    const kinOff = computeKinematics(0);
    const kinOn = computeKinematics(1);

    // 精確計算未通電時可動接點頂面中心 (NC 接觸面)
    const ncHitX = BLADE_ROOT_X + CONTACT_LOCAL_X * Math.cos(kinOff.alpha) - CONTACT_HALF_H * Math.sin(kinOff.alpha);
    const ncHitY = BLADE_ROOT_Y + CONTACT_LOCAL_X * Math.sin(kinOff.alpha) + CONTACT_HALF_H * Math.cos(kinOff.alpha);

    // 精確計算通電時可動接點底面中心 (NO 接觸面)
    const noHitX = BLADE_ROOT_X + CONTACT_LOCAL_X * Math.cos(kinOn.alpha) + CONTACT_HALF_H * Math.sin(kinOn.alpha);
    const noHitY = BLADE_ROOT_Y + CONTACT_LOCAL_X * Math.sin(kinOn.alpha) - CONTACT_HALF_H * Math.cos(kinOn.alpha);

    const buttonH = 0.65;
    const buttonGeo = new THREE.CylinderGeometry(0.9, 0.9, buttonH, 36);

    // 建立單一固定接點支架（垂直柱 + 橫向跨臂 + 傾斜接點墊）
    function createFixedTerminal(postZ, hitX, hitY, tiltAngle, isUpper) {
      const sub = new THREE.Group();
      const sign = isUpper ? 1 : -1;
      const normalX = -Math.sin(tiltAngle) * sign;
      const normalY = Math.cos(tiltAngle) * sign;

      // 靜接點銀合金按鈕，使其接觸面剛好貼在 (hitX, hitY)
      const btn = new THREE.Mesh(buttonGeo, contactMat);
      btn.position.set(
        hitX + normalX * (buttonH / 2),
        hitY + normalY * (buttonH / 2),
        0
      );
      btn.rotation.z = tiltAngle;
      sub.add(btn);

      // 接點背板（垂直於接觸面法線）
      const padCenterX = hitX + normalX * (buttonH + 0.25);
      const padCenterY = hitY + normalY * (buttonH + 0.25);
      const padGeo = new THREE.BoxGeometry(2.3, 0.5, 2.4);
      const pad = new THREE.Mesh(padGeo, bracketMat);
      pad.position.set(padCenterX, padCenterY, 0);
      pad.rotation.z = tiltAngle;
      sub.add(pad);

      // 連接至對應端子立柱（X = 12.0, Z = postZ）
      const bridgeY = isUpper ? 18.4 : 11.4;
      const bridgeX = padCenterX + Math.cos(tiltAngle) * 1.05;
      const bridgeYFrom = padCenterY + Math.sin(tiltAngle) * 1.05;

      // 垂直小折段從背板接到水平橋臂
      const riserH = Math.abs(bridgeY - bridgeYFrom) + 0.4;
      const riserGeo = new THREE.BoxGeometry(0.5, riserH, 2.4);
      const riser = new THREE.Mesh(riserGeo, bracketMat);
      riser.position.set(bridgeX, (bridgeY + bridgeYFrom) / 2, 0);
      sub.add(riser);

      // 橫向跨臂（沿 Z 軸由 Z=0 跨到 postZ）
      const zSpan = Math.abs(postZ) + 0.6;
      const armZGeo = new THREE.BoxGeometry(Math.abs(TERMINAL_POST_X - bridgeX) + 0.5, 0.5, zSpan);
      const armZ = new THREE.Mesh(armZGeo, bracketMat);
      armZ.position.set((TERMINAL_POST_X + bridgeX) / 2, bridgeY, postZ / 2);
      sub.add(armZ);

      // 垂直端子立柱（插在底座 y = 2.6 至 bridgeY）
      const postH = bridgeY - 2.6;
      const postGeo = new THREE.BoxGeometry(1.2, postH, 0.5);
      const post = new THREE.Mesh(postGeo, bracketMat);
      post.position.set(TERMINAL_POST_X, 2.6 + postH / 2, postZ);
      sub.add(post);

      return sub;
    }

    group.add(createFixedTerminal(NC_POST_Z, ncHitX, ncHitY, kinOff.alpha, true));
    group.add(createFixedTerminal(NO_POST_Z, noHitX, noHitY, kinOn.alpha, false));

    return group;
  }

  // 6. L 形軛鐵（yoke）：導磁底座、垂直立柱、支點刀口與回復彈簧掛耳
  function buildYoke() {
    const group = new THREE.Group();
    group.name = 'yoke';

    const yokeMat = new THREE.MeshStandardMaterial({
      color: COLORS.ironSteel,
      roughness: 0.32,
      metalness: 0.85
    });

    // L 形主體輪廓（底腳與左側立柱）
    const lShape = new THREE.Shape();
    lShape.moveTo(YOKE_X_OUTER, BASE_DECK_Y + 1.0);
    lShape.quadraticCurveTo(YOKE_X_OUTER, BASE_DECK_Y, YOKE_X_OUTER + 1.0, BASE_DECK_Y);
    lShape.lineTo(-2.5, BASE_DECK_Y);
    lShape.lineTo(-2.5, 4.6);
    lShape.lineTo(YOKE_X_INNER, 4.6);
    lShape.lineTo(YOKE_X_INNER, YOKE_LEG_TOP_Y);
    lShape.lineTo(YOKE_X_OUTER, YOKE_LEG_TOP_Y);
    lShape.closePath();

    const yokeGeo = new THREE.ExtrudeGeometry(lShape, {
      depth: 7.6,
      bevelEnabled: false,
      curveSegments: 32
    });
    yokeGeo.translate(0, 0, -3.8);
    const yokeMesh = new THREE.Mesh(yokeGeo, yokeMat);
    group.add(yokeMesh);

    // 頂端支點刀口（提供銜鐵 y = 19.6 轉動支撐，左側退讓以免碰撞尾巴）
    const ridgeGeo = new THREE.BoxGeometry(0.5, 0.6, 7.6);
    const ridge = new THREE.Mesh(ridgeGeo, yokeMat);
    ridge.position.set(YOKE_PIVOT_X, 19.3, 0);
    group.add(ridge);

    // 兩側限位耳片（防止銜鐵前後滑動）
    const earGeo = new THREE.BoxGeometry(1.4, 1.4, 0.3);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, yokeMat);
      ear.position.set(YOKE_PIVOT_X, 19.7, side * 3.8);
      group.add(ear);
    }

    // 回復彈簧掛耳（左側）
    const lugGeo = new THREE.BoxGeometry(1.3, 0.5, 1.2);
    const lug = new THREE.Mesh(lugGeo, yokeMat);
    lug.position.set(-12.45, SPRING_ANCHOR_Y, 0);
    group.add(lug);

    return group;
  }

  // 7. 線圈與鐵心（coil）：直立軟鐵心、絕緣塑膠骨架、多圈銅繞組與引線
  function buildCoil() {
    const group = new THREE.Group();
    group.name = 'coil';

    const coreMat = new THREE.MeshStandardMaterial({
      color: COLORS.ironSteel,
      roughness: 0.28,
      metalness: 0.88
    });
    const bobbinMat = new THREE.MeshStandardMaterial({
      color: COLORS.bobbinCream,
      roughness: 0.55,
      metalness: 0
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: COLORS.coilCopper,
      roughness: 0.28,
      metalness: 0.86
    });

    // 軟鐵心（坐落於軛鐵底腳 y = 4.6 至磁極頂面 y = 18.77）
    const coreProfile = [
      new THREE.Vector2(0, 4.6),
      new THREE.Vector2(2.2, 4.6),
      new THREE.Vector2(2.2, 17.85),
      new THREE.Vector2(2.7, 17.95),
      new THREE.Vector2(2.7, CORE_TOP_Y - 0.12),
      new THREE.Vector2(2.55, CORE_TOP_Y),
      new THREE.Vector2(0, CORE_TOP_Y)
    ];
    const coreGeo = new THREE.LatheGeometry(coreProfile, 40);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.x = COIL_X;
    group.add(coreMesh);

    // 絕緣尼龍骨架（下法蘭、內筒、上法蘭）
    const bobbinProfile = [
      new THREE.Vector2(2.3, 4.8),
      new THREE.Vector2(4.5, 4.8),
      new THREE.Vector2(4.5, 5.7),
      new THREE.Vector2(2.75, 5.7),
      new THREE.Vector2(2.75, 16.8),
      new THREE.Vector2(4.5, 16.8),
      new THREE.Vector2(4.5, 17.7),
      new THREE.Vector2(2.3, 17.7),
      new THREE.Vector2(2.3, 4.8)
    ];
    const bobbinGeo = new THREE.LatheGeometry(bobbinProfile, 40);
    const bobbinMesh = new THREE.Mesh(bobbinGeo, bobbinMat);
    bobbinMesh.position.x = COIL_X;
    group.add(bobbinMesh);

    // 銅線繞組（以環槽輪廓表現多層漆包線質感）
    const windingProfile = [];
    const yStart = 5.75;
    const yEnd = 16.75;
    const grooveCount = 22;
    windingProfile.push(new THREE.Vector2(2.76, yStart));
    for (let i = 0; i <= grooveCount * 4; i++) {
      const u = i / (grooveCount * 4);
      const y = yStart + u * (yEnd - yStart);
      const wave = Math.abs(Math.sin(u * grooveCount * Math.PI));
      const r = 4.08 + 0.17 * wave;
      windingProfile.push(new THREE.Vector2(r, y));
    }
    windingProfile.push(new THREE.Vector2(2.76, yEnd));
    const windingGeo = new THREE.LatheGeometry(windingProfile, 48);
    const windingMesh = new THREE.Mesh(windingGeo, copperMat);
    windingMesh.position.x = COIL_X;
    group.add(windingMesh);

    // 兩條線圈引線從骨架下緣通往底座兩支線圈端子
    for (const side of [-1, 1]) {
      const leadCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(COIL_X - 3.6, 6.0, side * 1.4),
        new THREE.Vector3(COIL_X - 4.4, 5.2, side * 2.6),
        new THREE.Vector3(-10.5, 4.2, side * 3.75),
        new THREE.Vector3(-10.5, 2.8, side * 3.75)
      ]);
      const leadGeo = new THREE.TubeGeometry(leadCurve, 32, 0.18, 32, false);
      const leadMesh = new THREE.Mesh(leadGeo, copperMat);
      group.add(leadMesh);
    }

    return group;
  }

  // 8. 黑色絕緣底座（base）：底板凸緣、內台階、絕緣隔牆與端子座
  function buildBase() {
    const group = new THREE.Group();
    group.name = 'base';

    const baseMat = new THREE.MeshStandardMaterial({
      color: COLORS.baseBlack,
      roughness: 0.72,
      metalness: 0
    });

    // 外圍底板（y = 0 ~ 1.2，29 × 13 mm）
    const flangeShape = createRoundedRectShape(TOTAL_W, TOTAL_D, 0.7);
    const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
      depth: BASE_FLANGE_H,
      bevelEnabled: false,
      curveSegments: 32
    });
    flangeGeo.rotateX(-Math.PI / 2);
    const flange = new THREE.Mesh(flangeGeo, baseMat);
    group.add(flange);

    // 內台階（y = 1.2 ~ 3.0，供藍色外罩套合；四邊各比外罩內壁小 0.05 mm，兩個面貼在一起會閃爍）
    const deckShape = createRoundedRectShape(TOTAL_W - COVER_WALL * 2 - 0.1, TOTAL_D - COVER_WALL * 2 - 0.1, 0.45);
    const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
      depth: BASE_DECK_Y - BASE_FLANGE_H,
      bevelEnabled: false,
      curveSegments: 32
    });
    deckGeo.rotateX(-Math.PI / 2);
    const deck = new THREE.Mesh(deckGeo, baseMat);
    deck.position.y = BASE_FLANGE_H;
    group.add(deck);

    // 線圈區與接點區之間的絕緣隔牆（增加沿面絕緣距離）
    const barrierGeo = new THREE.BoxGeometry(0.5, 8.8, 10.4);
    const barrier = new THREE.Mesh(barrierGeo, baseMat);
    barrier.position.set(0.05, BASE_DECK_Y + 4.4, 0);
    group.add(barrier);

    // 各接腳定位凸台
    const bossCoords = [
      [-10.5, -3.75, 1.5, 1.3],
      [-10.5, 3.75, 1.5, 1.3],
      [BLADE_ROOT_X, 0, 1.4, 3.6],
      [TERMINAL_POST_X, NC_POST_Z, 1.8, 1.3],
      [TERMINAL_POST_X, NO_POST_Z, 1.8, 1.3]
    ];
    for (const [bx, bz, bw, bd] of bossCoords) {
      const bossGeo = new THREE.BoxGeometry(bw, 0.6, bd);
      const boss = new THREE.Mesh(bossGeo, baseMat);
      boss.position.set(bx, BASE_DECK_Y + 0.3, bz);
      group.add(boss);
    }

    return group;
  }

  // 9. 五支金屬接腳（pins）：線圈兩支、COM、NC、NO，位於 y < 0
  function buildPins() {
    const group = new THREE.Group();
    group.name = 'pins';

    const pinMat = new THREE.MeshStandardMaterial({
      color: COLORS.pinSilver,
      roughness: 0.25,
      metalness: 0.9
    });

    const pinSpecs = [
      { x: -10.5, z: -3.75, w: 1.0, d: 0.5 },
      { x: -10.5, z: 3.75, w: 1.0, d: 0.5 },
      { x: BLADE_ROOT_X, z: 0, w: 1.2, d: 0.5 },
      { x: TERMINAL_POST_X, z: NC_POST_Z, w: 1.2, d: 0.5 },
      { x: TERMINAL_POST_X, z: NO_POST_Z, w: 1.2, d: 0.5 }
    ];

    const shaftLen = 3.7;
    const tipLen = 0.8;

    for (const spec of pinSpecs) {
      const shaftGeo = new THREE.BoxGeometry(spec.w, shaftLen, spec.d);
      const shaft = new THREE.Mesh(shaftGeo, pinMat);
      shaft.position.set(spec.x, -shaftLen / 2, spec.z);
      group.add(shaft);

      // 楔形接腳尖端（以梯形擠出成型）
      const tipShape = new THREE.Shape();
      tipShape.moveTo(-spec.w / 2, 0);
      tipShape.lineTo(spec.w / 2, 0);
      tipShape.lineTo(spec.w * 0.22, -tipLen);
      tipShape.lineTo(-spec.w * 0.22, -tipLen);
      tipShape.closePath();

      const tipGeo = new THREE.ExtrudeGeometry(tipShape, {
        depth: spec.d * 0.72,
        bevelEnabled: false,
        curveSegments: 32
      });
      tipGeo.translate(0, 0, -(spec.d * 0.72) / 2);
      const tip = new THREE.Mesh(tipGeo, pinMat);
      tip.position.set(spec.x, -shaftLen, spec.z);
      group.add(tip);
    }

    return group;
  }

  const cover = buildCover();
  const { group: armature, pivotGroup: armaturePivot } = buildArmature();
  const { group: spring, springPivot, restLen: springRestLen } = buildSpring();
  const { group: moving, bladePivot } = buildMoving();
  const fixed = buildFixed();
  const yoke = buildYoke();
  const coil = buildCoil();
  const base = buildBase();
  const pins = buildPins();

  root.add(cover, armature, spring, moving, fixed, yoke, coil, base, pins);

  const parts = {
    cover,
    armature,
    spring,
    moving,
    fixed,
    yoke,
    coil,
    base,
    pins
  };

  // 記錄各材質初始自發光設定，供 highlight() 還原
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

  function applyState(t) {
    const clamped = Math.min(1, Math.max(0, t));
    const { theta, alpha, tailX, tailY } = computeKinematics(clamped);

    armaturePivot.rotation.z = theta;
    bladePivot.rotation.z = alpha;

    const dx = tailX - SPRING_ANCHOR_X;
    const dy = tailY - SPRING_ANCHOR_Y;
    const dist = Math.max(0.5, Math.hypot(dx, dy));
    springPivot.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
    springPivot.scale.set(1, dist / springRestLen, 1);
  }

  function set(key, value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    if (key === 'on') {
      applyState(num);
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

  // 套用預設狀態（on = 0）
  set('on', meta.controls[0].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
