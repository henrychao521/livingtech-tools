// 智慧手環拆解教學 3D 模型（單位：mm，Y 朝上，正面朝 +Z，錶體底面在 y = 0）

const COLORS = {
  glassTint: 0x18222e,
  glassMask: 0x0c0e12,
  touchRing: 0x3b4858,
  screenShield: 0xaab4be,
  oledBlack: 0x090c10,
  screenCyan: 0x2de2e6,
  screenTrack: 0x133840,
  fpcCopper: 0xc97b36,
  frameDark: 0x242830,
  sideTrimMetal: 0x8f98a3,
  pinSilver: 0xcfd5dc,
  pcbGreen: 0x166b3a,
  padGold: 0xd9a83e,
  icBlack: 0x171a20,
  icLegSilver: 0xc2cad2,
  smdBrown: 0x8c5e3c,
  batteryPouch: 0xbec5cc,
  kaptonAmber: 0xd48b1c,
  motorSilver: 0xc6cdd4,
  motorRubber: 0x1c2026,
  motorBrass: 0xd19f38,
  wireRed: 0xc93838,
  wireBlack: 0x1c1e22,
  backDark: 0x1e2229,
  lensClear: 0x8fc5d4,
  ppgPcbDark: 0x153c28,
  ppgBarrier: 0x111418,
  ppgGreen: 0x22e868,
  ppgDiodeDark: 0x182430,
  strapCharcoal: 0x262a33,
  strapHoleDark: 0x161920,
  claspSilver: 0xc4cbd3,
  highlightEmissive: 0x3377cc
};

// 智慧手環錶體整體規格常數（mm）
const BODY_W = 20.0;
const BODY_H = 47.0;
const BODY_D = 12.0;
const BODY_CY = BODY_H / 2; // 23.5 mm，使錶體底面位於 y = 0、頂面位於 y = 47
const BODY_R = 7.0;

const CAVITY_W = 15.8;
const CAVITY_H = 38.6;
const CAVITY_R = 4.2;

export const meta = {
  version: 2,
  id: 'smart-band',
  name: '智慧手環',
  units: 'mm',
  size: { x: BODY_W, y: BODY_H, z: BODY_D },
  sizeTolerance: 0.02,
  sizeSource: '常見智慧手環的外形比例（尺寸為估計）',
  sizeIgnores: ['strap'],
  controls: [
    { key: 'pulse', label: '心率綠光', min: 0, max: 1, step: 1, value: 1, unit: '' }
  ],
  parts: [
    {
      key: 'glass',
      label: '玻璃面板',
      desc: '保護螢幕的透明強化玻璃，邊緣印有黑色遮框。',
      ex: [0, 0, 26]
    },
    {
      key: 'screen',
      label: '顯示螢幕',
      desc: '超薄發光面板，以青色圖形顯示時間與步數資訊。',
      ex: [0, 0, 14]
    },
    {
      key: 'frame',
      label: '中框',
      desc: '中空外殼骨架，負責支撐玻璃面板並固定內部零件。',
      ex: [0, 0, 0]
    },
    {
      key: 'board',
      label: '主機板',
      desc: '綠色電路板，裝有主控晶片、藍牙天線與加速度計。',
      ex: [0, 0, -14], pin: [3.5, 25.3, 2.5]
    },
    {
      key: 'battery',
      label: '鋰電池',
      desc: '鋁箔軟包充電電池，提供手環運作所需的電力。',
      ex: [0, 0, -24], pin: [6.3, 38.9, 0.5]
    },
    {
      key: 'vibrator',
      label: '震動馬達',
      desc: '帶偏心銅塊的小圓柱馬達，收到通知時旋轉產生震動。',
      ex: [0, 0, -35]
    },
    {
      key: 'ppg',
      label: '心率感測器',
      desc: '兩顆綠光發射燈與中央光感測器，用來量測脈搏血流。',
      ex: [0, 0, -47]
    },
    {
      key: 'back',
      label: '底殼',
      desc: '貼近手腕的背蓋，中央設有讓感測光線通過的透明窗。',
      ex: [0, 0, -60], pin: [-2.7, 26.3, -3.5]
    },
    {
      key: 'strap',
      label: '錶帶',
      desc: '上下兩段微彎的彈性矽膠錶帶，將手環固定在手腕上。',
      ex: [0, 0, -76]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'smart-band';

  // 建立圓角矩形輪廓（順時針或逆時針路徑，可用於外輪廓與中空孔洞）
  function createRoundedRectPath(width, height, radius, isHole) {
    const path = isHole ? new THREE.Path() : new THREE.Shape();
    const hw = width / 2;
    const hh = height / 2;
    const r = Math.min(radius, hw, hh);
    if (!isHole) {
      path.moveTo(-hw + r, -hh);
      path.lineTo(hw - r, -hh);
      path.quadraticCurveTo(hw, -hh, hw, -hh + r);
      path.lineTo(hw, hh - r);
      path.quadraticCurveTo(hw, hh, hw - r, hh);
      path.lineTo(-hw + r, hh);
      path.quadraticCurveTo(-hw, hh, -hw, hh - r);
      path.lineTo(-hw, -hh + r);
      path.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    } else {
      path.moveTo(-hw + r, -hh);
      path.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
      path.lineTo(-hw, hh - r);
      path.quadraticCurveTo(-hw, hh, -hw + r, hh);
      path.lineTo(hw - r, hh);
      path.quadraticCurveTo(hw, hh, hw, hh - r);
      path.lineTo(hw, -hh + r);
      path.quadraticCurveTo(hw, -hh, hw - r, -hh);
      path.lineTo(-hw + r, -hh);
    }
    return path;
  }

  // 建立可指定倒角與中空孔洞的圓角矩形擠出幾何體（總外框為 finalW × finalH × finalD）
  function createHollowBevelBox(finalW, finalH, finalR, finalD, holeW, holeH, holeR, bevel) {
    const b = bevel;
    const shape = createRoundedRectPath(finalW - 2 * b, finalH - 2 * b, Math.max(0.2, finalR - b), false);
    if (holeW > 0 && holeH > 0) {
      const hole = createRoundedRectPath(holeW + 2 * b, holeH + 2 * b, holeR + b, true);
      shape.holes.push(hole);
    }
    return new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.05, finalD - 2 * b),
      bevelEnabled: b > 0,
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: b > 0 ? 3 : 1,
      curveSegments: 32
    });
  }

  // 1. 玻璃面板（glass）：外圍黑邊遮罩 + 2.5D 透明強化玻璃（z = 4.8 ~ 6.0）
  function buildGlass() {
    const group = new THREE.Group();
    group.name = 'glass';

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.glassTint,
      roughness: 0.08,
      metalness: 0,
      transparent: true,
      opacity: 0.36,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: false
    });
    const maskMat = new THREE.MeshStandardMaterial({
      color: COLORS.glassMask,
      roughness: 0.35,
      metalness: 0
    });
    const touchMat = new THREE.MeshStandardMaterial({
      color: COLORS.touchRing,
      roughness: 0.4,
      metalness: 0
    });

    // 透明強化玻璃本體（18.4 × 45.4 mm，厚度 1.2 mm，位於 z = 4.8 ~ 6.0）
    const glassGeo = createHollowBevelBox(18.4, 45.4, 6.2, 1.2, 0, 0, 0, 0.25);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.set(0, BODY_CY, 5.05);
    group.add(glassMesh);

    // 背面四周黑色遮框（18.0 × 45.0 mm，中央開 13.4 × 30.8 mm 透視窗，z = 4.8 ~ 4.95）
    const maskGeo = createHollowBevelBox(18.0, 45.0, 6.0, 0.15, 13.4, 30.8, 1.4, 0);
    const maskMesh = new THREE.Mesh(maskGeo, maskMat);
    maskMesh.position.set(0, BODY_CY, 4.75); // 比玻璃背面多出 0.05，兩面不重疊
    group.add(maskMesh);

    // 下方電容觸控圓環記號（幾何環形，不含文字）
    const touchGeo = new THREE.RingGeometry(1.15, 1.55, 36);
    const touchMesh = new THREE.Mesh(touchGeo, touchMat);
    touchMesh.position.set(0, 5.2, 4.97);
    group.add(touchMesh);

    return group;
  }

  // 2. 顯示螢幕（screen）：OLED 基板、發光青色幾何介面與底部軟排線（z = 3.5 ~ 4.8）
  function buildScreen() {
    const group = new THREE.Group();
    group.name = 'screen';

    const shieldMat = new THREE.MeshStandardMaterial({
      color: COLORS.screenShield,
      roughness: 0.3,
      metalness: 0.85
    });
    const oledMat = new THREE.MeshStandardMaterial({
      color: COLORS.oledBlack,
      roughness: 0.25,
      metalness: 0
    });
    const cyanMat = new THREE.MeshStandardMaterial({
      color: COLORS.screenCyan,
      emissive: COLORS.screenCyan,
      emissiveIntensity: 0.9,
      roughness: 0.3,
      metalness: 0
    });
    const trackMat = new THREE.MeshStandardMaterial({
      color: COLORS.screenTrack,
      emissive: COLORS.screenTrack,
      emissiveIntensity: 0.4,
      roughness: 0.4,
      metalness: 0
    });
    const fpcMat = new THREE.MeshStandardMaterial({
      color: COLORS.fpcCopper,
      roughness: 0.35,
      metalness: 0.75
    });

    // 背面金屬遮罩背板（14.8 × 34.4 × 0.3 mm，z = 3.5 ~ 3.8）
    const shieldGeo = createHollowBevelBox(14.8, 34.4, 1.8, 0.3, 0, 0, 0, 0);
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.position.set(0, BODY_CY, 3.5);
    group.add(shieldMesh);

    // 黑色 OLED 面板本體（14.4 × 33.8 × 0.7 mm，z = 3.8 ~ 4.5）
    const panelGeo = createHollowBevelBox(14.4, 33.8, 1.6, 0.7, 0, 0, 0, 0);
    const panelMesh = new THREE.Mesh(panelGeo, oledMat);
    panelMesh.position.set(0, BODY_CY, 3.8);
    group.add(panelMesh);

    // 青色幾何狀態列（頂部電量條與 3 格訊號方塊）
    const uiZ = 4.65;
    const batteryBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 0.25), cyanMat);
    batteryBar.position.set(3.8, 37.6, uiZ);
    group.add(batteryBar);

    for (let i = 0; i < 3; i++) {
      const sigBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.7 + i * 0.4, 0.25),
        cyanMat
      );
      sigBar.position.set(-4.8 + i * 1.15, 37.3 + i * 0.2, uiZ);
      group.add(sigBar);
    }

    // 中央步數進度圓環（底軌全環 + 70% 青色進度弧 + 中央橫條指示）
    const ringTrackGeo = new THREE.RingGeometry(3.7, 4.5, 40);
    const ringTrack = new THREE.Mesh(ringTrackGeo, trackMat);
    ringTrack.position.set(0, 29.8, 4.54);
    group.add(ringTrack);

    const ringArcGeo = new THREE.RingGeometry(3.7, 4.5, 40, 1, Math.PI * 0.5, Math.PI * 1.45);
    const ringArc = new THREE.Mesh(ringArcGeo, cyanMat);
    ringArc.position.set(0, 29.8, 4.58);
    group.add(ringArc);

    const centerTopBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.1, 0.24), cyanMat);
    centerTopBar.position.set(0, 30.6, uiZ);
    group.add(centerTopBar);

    const centerBotBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.24), cyanMat);
    centerBotBar.position.set(0, 29.0, uiZ);
    group.add(centerBotBar);

    // 下半部心率／活動長條圖（迴圈產生 6 根不同高度的青色長條）
    const barHeights = [2.2, 3.8, 5.2, 3.0, 4.6, 2.8];
    for (let i = 0; i < barHeights.length; i++) {
      const h = barHeights[i];
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 0.24), cyanMat);
      bar.position.set(-4.5 + i * 1.8, 16.5 + h / 2, uiZ);
      group.add(bar);
    }

    // 底部頁面切換膠囊方塊
    const navPill = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.75, 0.22), cyanMat);
    navPill.position.set(0, 10.6, uiZ);
    group.add(navPill);

    // 螢幕下緣軟性排線（FPC 接腳折片）
    const fpcTab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.4, 0.2), fpcMat);
    fpcTab.position.set(0, 6.2, 3.55);
    group.add(fpcTab);

    return group;
  }

  // 3. 中框（frame）：真正中空的外殼骨架 + 前框台階 + 內部鎖點與金屬彈簧銷（z = -2.2 ~ 5.4）
  function buildFrame() {
    const group = new THREE.Group();
    group.name = 'frame';

    const frameMat = new THREE.MeshStandardMaterial({
      color: COLORS.frameDark,
      roughness: 0.42,
      metalness: 0
    });
    const metalTrimMat = new THREE.MeshStandardMaterial({
      color: COLORS.sideTrimMetal,
      roughness: 0.3,
      metalness: 0.85
    });
    const pinMat = new THREE.MeshStandardMaterial({
      color: COLORS.pinSilver,
      roughness: 0.28,
      metalness: 0.88
    });

    // 主中空外牆（20.0 × 47.0 mm 外徑，內部 15.8 × 38.6 mm 完全貫穿中空，z = -2.2 ~ 4.8）
    const wallGeo = createHollowBevelBox(BODY_W, BODY_H, BODY_R, 7.0, CAVITY_W, CAVITY_H, CAVITY_R, 0.2);
    const wallMesh = new THREE.Mesh(wallGeo, frameMat);
    wallMesh.position.set(0, BODY_CY, -2.0);
    group.add(wallMesh);

    // 前緣護框台階（容納玻璃面板的淺凹槽，z = 4.8 ~ 5.4）
    const lipGeo = createHollowBevelBox(BODY_W, BODY_H, BODY_R, 0.6, 18.6, 45.6, 6.3, 0.15);
    const lipMesh = new THREE.Mesh(lipGeo, frameMat);
    lipMesh.position.set(0, BODY_CY, 4.95);
    group.add(lipMesh);

    // 內腔四角主機板定位柱（迴圈產生，讓中空內腔具有真實支撐結構）
    const bossGeo = new THREE.CylinderGeometry(0.9, 0.9, 3.2, 32);
    bossGeo.rotateX(Math.PI / 2);
    const bossCoords = [
      [-6.8, 39.2],
      [6.8, 39.2],
      [-6.8, 7.8],
      [6.8, 7.8]
    ];
    for (const [bx, by] of bossCoords) {
      const boss = new THREE.Mesh(bossGeo, frameMat);
      boss.position.set(bx, by, -0.2);
      group.add(boss);
    }

    // 右側齊平感應側鍵金屬飾條（表面在 x = 10.05）
    const sideButtonGeo = createHollowBevelBox(0.35, 9.0, 0.15, 2.6, 0, 0, 0, 0.1);
    const sideButton = new THREE.Mesh(sideButtonGeo, metalTrimMat);
    sideButton.position.set(9.875, BODY_CY, 0.3); // 比外殼凸出 0.05，兩面不重疊
    group.add(sideButton);

    // 上下錶帶固定槽內的金屬彈簧軸銷（y = 1.1 與 y = 45.9）
    const springPinGeo = new THREE.CylinderGeometry(0.45, 0.45, 13.6, 32);
    springPinGeo.rotateZ(Math.PI / 2);
    for (const py of [1.1, BODY_H - 1.1]) {
      const pin = new THREE.Mesh(springPinGeo, pinMat);
      pin.position.set(0, py, -1.6);
      group.add(pin);
    }

    return group;
  }

  // 4. 主機板（board）：綠色電路板、主控黑晶片、藍牙天線走線、加速度計與電容（z = 1.0 ~ 3.3）
  function buildBoard() {
    const group = new THREE.Group();
    group.name = 'board';

    const pcbMat = new THREE.MeshStandardMaterial({
      color: COLORS.pcbGreen,
      roughness: 0.48,
      metalness: 0
    });
    const padMat = new THREE.MeshStandardMaterial({
      color: COLORS.padGold,
      roughness: 0.28,
      metalness: 0.88
    });
    const icMat = new THREE.MeshStandardMaterial({
      color: COLORS.icBlack,
      roughness: 0.62,
      metalness: 0
    });
    const legMat = new THREE.MeshStandardMaterial({
      color: COLORS.icLegSilver,
      roughness: 0.26,
      metalness: 0.9
    });
    const smdMat = new THREE.MeshStandardMaterial({
      color: COLORS.smdBrown,
      roughness: 0.55,
      metalness: 0
    });

    // 綠色電路板基板（15.0 × 37.4 × 1.0 mm，z = 1.4 ~ 2.4）
    const pcbGeo = createHollowBevelBox(15.0, 37.4, 3.6, 1.0, 0, 0, 0, 0);
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    pcbMesh.position.set(0, BODY_CY, 1.4);
    group.add(pcbMesh);

    const pcbFrontZ = 2.4;

    // 頂部藍牙天線蛇行金色走線（位於 y = 37.0 ~ 40.4）
    const traceMat = padMat;
    const antennaPts = [
      new THREE.Vector3(-4.2, 36.8, pcbFrontZ + 0.06),
      new THREE.Vector3(-4.2, 40.0, pcbFrontZ + 0.06),
      new THREE.Vector3(-2.1, 40.0, pcbFrontZ + 0.06),
      new THREE.Vector3(-2.1, 37.8, pcbFrontZ + 0.06),
      new THREE.Vector3(0.0, 37.8, pcbFrontZ + 0.06),
      new THREE.Vector3(0.0, 40.0, pcbFrontZ + 0.06),
      new THREE.Vector3(2.1, 40.0, pcbFrontZ + 0.06),
      new THREE.Vector3(2.1, 37.8, pcbFrontZ + 0.06),
      new THREE.Vector3(4.2, 37.8, pcbFrontZ + 0.06),
      new THREE.Vector3(4.2, 40.2, pcbFrontZ + 0.06)
    ];
    for (let i = 0; i < antennaPts.length - 1; i++) {
      const p1 = antennaPts[i];
      const p2 = antennaPts[i + 1];
      const len = p1.distanceTo(p2);
      const segGeo = new THREE.BoxGeometry(
        Math.abs(p2.x - p1.x) > 0.1 ? len + 0.45 : 0.45,
        Math.abs(p2.y - p1.y) > 0.1 ? len + 0.45 : 0.45,
        0.12
      );
      const seg = new THREE.Mesh(segGeo, traceMat);
      seg.position.set((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, p1.z);
      group.add(seg);
    }

    // 中央黑色主控晶片（SoC，5.6 × 5.6 × 0.85 mm）與四周銀色接腳
    const mcuGeo = new THREE.BoxGeometry(5.6, 5.6, 0.85);
    const mcuMesh = new THREE.Mesh(mcuGeo, icMat);
    mcuMesh.position.set(0.6, 23.0, pcbFrontZ + 0.425);
    group.add(mcuMesh);

    const pinGeo = new THREE.BoxGeometry(0.45, 0.35, 0.2);
    for (let i = -3; i <= 3; i++) {
      const offset = i * 0.72;
      const leftPin = new THREE.Mesh(pinGeo, legMat);
      leftPin.position.set(0.6 - 3.0, 23.0 + offset, pcbFrontZ + 0.1);
      group.add(leftPin);

      const rightPin = new THREE.Mesh(pinGeo, legMat);
      rightPin.position.set(0.6 + 3.0, 23.0 + offset, pcbFrontZ + 0.1);
      group.add(rightPin);
    }

    // 三軸加速度計小方塊（2.5 × 2.5 × 0.6 mm，位於主控晶片上方偏左）
    const accelGeo = new THREE.BoxGeometry(2.5, 2.5, 0.6);
    const accelMesh = new THREE.Mesh(accelGeo, icMat);
    accelMesh.position.set(-4.0, 31.2, pcbFrontZ + 0.3);
    group.add(accelMesh);

    const accelPadGeo = new THREE.BoxGeometry(3.0, 3.0, 0.08);
    const accelPad = new THREE.Mesh(accelPadGeo, padMat);
    accelPad.position.set(-4.0, 31.2, pcbFrontZ + 0.04);
    group.add(accelPad);

    // 周邊貼片電容與電阻（迴圈排列）
    const smdGeo = new THREE.BoxGeometry(1.4, 0.8, 0.55);
    const smdPositions = [
      [3.5, 31.8],
      [3.5, 29.8],
      [-4.6, 23.0],
      [-4.6, 20.6],
      [3.8, 16.5],
      [-3.8, 16.5]
    ];
    for (const [sx, sy] of smdPositions) {
      const smd = new THREE.Mesh(smdGeo, smdMat);
      smd.position.set(sx, sy, pcbFrontZ + 0.275);
      group.add(smd);
    }

    // 下方螢幕排線插座
    const fpcSocket = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.8, 0.85), icMat);
    fpcSocket.position.set(0, 9.6, pcbFrontZ + 0.425);
    group.add(fpcSocket);

    // 背面電池接點與心率感測器鍍金焊盤（z = 1.0 ~ 1.4）
    const backPadGeo = new THREE.BoxGeometry(1.6, 1.6, 0.4);
    for (let i = 0; i < 4; i++) {
      const pad = new THREE.Mesh(backPadGeo, padMat);
      pad.position.set(-2.4 + i * 1.6, 14.2, 1.2);
      group.add(pad);
    }

    return group;
  }

  // 5. 鋰電池（battery）：銀色鋁箔軟包電芯、頂部絕緣膠帶與正負極鎳片（z = -2.0 ~ 0.8）
  function buildBattery() {
    const group = new THREE.Group();
    group.name = 'battery';

    const pouchMat = new THREE.MeshStandardMaterial({
      color: COLORS.batteryPouch,
      roughness: 0.34,
      metalness: 0.72
    });
    const kaptonMat = new THREE.MeshStandardMaterial({
      color: COLORS.kaptonAmber,
      roughness: 0.4,
      metalness: 0
    });
    const pcmMat = new THREE.MeshStandardMaterial({
      color: COLORS.icBlack,
      roughness: 0.55,
      metalness: 0
    });
    const tabMat = new THREE.MeshStandardMaterial({
      color: COLORS.pinSilver,
      roughness: 0.28,
      metalness: 0.88
    });

    // 鋁箔軟包電池主體（12.8 × 21.0 × 2.8 mm，位於上方區域 y = 18.8 ~ 39.8，z = -2.0 ~ 0.8）
    const cellGeo = createHollowBevelBox(12.8, 21.0, 1.4, 2.8, 0, 0, 0, 0.35);
    const cellMesh = new THREE.Mesh(cellGeo, pouchMat);
    cellMesh.position.set(0, 29.3, -1.65);
    group.add(cellMesh);

    // 頂端保護電路模組（PCM）與琥珀色耐高溫絕緣膠帶
    const pcmMesh = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.5, 1.6), pcmMat);
    pcmMesh.position.set(0, 40.2, -0.6);
    group.add(pcmMesh);

    const tapeMesh = new THREE.Mesh(new THREE.BoxGeometry(12.4, 2.4, 2.2), kaptonMat);
    tapeMesh.position.set(0, 39.8, -0.6);
    group.add(tapeMesh);

    // 正負極金屬鎳片導腳
    const tabGeo = new THREE.BoxGeometry(1.4, 1.8, 0.25);
    for (const tx of [-3.2, 3.2]) {
      const tab = new THREE.Mesh(tabGeo, tabMat);
      tab.position.set(tx, 41.2, 0.2);
      group.add(tab);
    }

    return group;
  }

  // 6. 震動馬達（vibrator）：小圓柱機身、減震橡膠套與偏心銅塊（z = -2.0 ~ 0.6）
  function buildVibrator() {
    const group = new THREE.Group();
    group.name = 'vibrator';

    const bodyMat = new THREE.MeshStandardMaterial({
      color: COLORS.motorSilver,
      roughness: 0.28,
      metalness: 0.86
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: COLORS.motorRubber,
      roughness: 0.82,
      metalness: 0
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: COLORS.motorBrass,
      roughness: 0.26,
      metalness: 0.9
    });
    const redWireMat = new THREE.MeshStandardMaterial({
      color: COLORS.wireRed,
      roughness: 0.6,
      metalness: 0
    });
    const blackWireMat = new THREE.MeshStandardMaterial({
      color: COLORS.wireBlack,
      roughness: 0.6,
      metalness: 0
    });

    const motorY = 11.2;
    const motorZ = -0.7;

    // 圓柱形馬達金屬外殼（直徑 2.4 mm、長 7.4 mm，橫置於電池下方空腔）
    const bodyGeo = new THREE.CylinderGeometry(1.2, 1.2, 7.4, 32);
    bodyGeo.rotateZ(Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.set(-0.6, motorY, motorZ);
    group.add(bodyMesh);

    // 黑色矽膠減震固定套環（直徑 2.6 mm，z = -2.0 ~ 0.6）
    const sleeveGeo = new THREE.CylinderGeometry(1.3, 1.3, 2.2, 32);
    sleeveGeo.rotateZ(Math.PI / 2);
    const sleeveMesh = new THREE.Mesh(sleeveGeo, rubberMat);
    sleeveMesh.position.set(-0.6, motorY, motorZ);
    group.add(sleeveMesh);

    // 轉軸與半圓偏心銅塊（旋轉時產生離心震動）
    const shaftGeo = new THREE.CylinderGeometry(0.32, 0.32, 2.6, 32);
    shaftGeo.rotateZ(Math.PI / 2);
    const shaftMesh = new THREE.Mesh(shaftGeo, bodyMat);
    shaftMesh.position.set(4.3, motorY, motorZ);
    group.add(shaftMesh);

    const weightShape = new THREE.Shape();
    weightShape.absarc(0, 0, 1.25, 0, Math.PI, false);
    weightShape.lineTo(1.25, 0);
    const weightGeo = new THREE.ExtrudeGeometry(weightShape, {
      depth: 2.0,
      bevelEnabled: false,
      curveSegments: 32
    });
    weightGeo.rotateY(Math.PI / 2);
    const weightMesh = new THREE.Mesh(weightGeo, brassMat);
    weightMesh.position.set(3.5, motorY, motorZ);
    group.add(weightMesh);

    // 左端紅黑電源引線
    const leadPairs = [
      { dy: 0.45, mat: redWireMat },
      { dy: -0.45, mat: blackWireMat }
    ];
    for (const lead of leadPairs) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.3, motorY + lead.dy, motorZ),
        new THREE.Vector3(-5.6, motorY + lead.dy * 1.4, motorZ + 0.3),
        new THREE.Vector3(-5.8, motorY + 2.4 + lead.dy, motorZ + 1.0)
      ]);
      const wireGeo = new THREE.TubeGeometry(curve, 32, 0.2, 16, false);
      const wireMesh = new THREE.Mesh(wireGeo, lead.mat);
      group.add(wireMesh);
    }

    return group;
  }

  // 7. 底殼（back）：貼合中框的背蓋、內部凹槽、凸起光學窗與充電金屬觸點（z = -6.0 ~ -2.2）
  function buildBack() {
    const group = new THREE.Group();
    group.name = 'back';

    const backMat = new THREE.MeshStandardMaterial({
      color: COLORS.backDark,
      roughness: 0.46,
      metalness: 0
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.lensClear,
      roughness: 0.08,
      metalness: 0,
      transparent: true,
      opacity: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false
    });
    const contactMat = new THREE.MeshStandardMaterial({
      color: COLORS.padGold,
      roughness: 0.28,
      metalness: 0.9
    });

    // 外圍扣合框（20.0 × 47.0 mm，中空內凹 15.8 × 38.6 mm，與中框在 z = -2.2 貼合）
    const rimGeo = createHollowBevelBox(BODY_W, BODY_H, BODY_R, 1.0, CAVITY_W, CAVITY_H, CAVITY_R, 0.15);
    const rimMesh = new THREE.Mesh(rimGeo, backMat);
    rimMesh.position.set(0, BODY_CY, -3.05);
    group.add(rimMesh);

    // 弧形收邊背蓋主體（中央開 8.0 × 5.6 mm 感測開口，z = -5.4 ~ -3.2）
    const shellGeo = createHollowBevelBox(19.3, 46.3, 6.65, 2.2, 8.0, 5.6, 1.4, 0.35);
    const shellMesh = new THREE.Mesh(shellGeo, backMat);
    shellMesh.position.set(0, BODY_CY, -5.05);
    group.add(shellMesh);

    // 中央心率感測透鏡保護框（z = -6.0 ~ -5.4）
    const bezelGeo = createHollowBevelBox(10.0, 7.6, 1.8, 0.6, 7.4, 5.0, 1.1, 0.15);
    const bezelMesh = new THREE.Mesh(bezelGeo, backMat);
    bezelMesh.position.set(0, BODY_CY, -5.85);
    group.add(bezelMesh);

    // 中央透明光學窗（7.3 × 4.9 mm，z = -5.95 ~ -5.45）
    const lensGeo = createHollowBevelBox(7.3, 4.9, 1.05, 0.5, 0, 0, 0, 0);
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    lensMesh.position.set(0, BODY_CY, -5.95);
    group.add(lensMesh);

    // 背面兩個磁吸充電鍍金接點（y = 11.2）
    const pinGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.35, 32);
    pinGeo.rotateX(Math.PI / 2);
    for (const cx of [-2.4, 2.4]) {
      const contact = new THREE.Mesh(pinGeo, contactMat);
      contact.position.set(cx, 11.2, -5.32);
      group.add(contact);
    }

    return group;
  }

  // 8. 心率感測器（ppg）：感測小板、兩顆綠色 LED、隔光牆與中央光電二極體（z = -5.2 ~ -3.4）
  function buildPpg() {
    const group = new THREE.Group();
    group.name = 'ppg';

    const subPcbMat = new THREE.MeshStandardMaterial({
      color: COLORS.ppgPcbDark,
      roughness: 0.48,
      metalness: 0
    });
    const barrierMat = new THREE.MeshStandardMaterial({
      color: COLORS.ppgBarrier,
      roughness: 0.6,
      metalness: 0
    });
    const ledMat = new THREE.MeshStandardMaterial({
      color: COLORS.ppgGreen,
      emissive: COLORS.ppgGreen,
      emissiveIntensity: 1.0,
      roughness: 0.22,
      metalness: 0
    });
    const diodeMat = new THREE.MeshStandardMaterial({
      color: COLORS.ppgDiodeDark,
      roughness: 0.25,
      metalness: 0
    });
    const padMat = new THREE.MeshStandardMaterial({
      color: COLORS.padGold,
      roughness: 0.28,
      metalness: 0.88
    });

    // 心率感測子電路板（8.8 × 6.2 × 0.8 mm，z = -4.2 ~ -3.4）
    const subPcbGeo = createHollowBevelBox(8.8, 6.2, 1.0, 0.8, 0, 0, 0, 0);
    const subPcb = new THREE.Mesh(subPcbGeo, subPcbMat);
    subPcb.position.set(0, BODY_CY, -4.2);
    group.add(subPcb);

    // 防光漏隔牆外框（z = -5.2 ~ -4.2）
    const barrierGeo = createHollowBevelBox(7.0, 3.8, 0.6, 1.0, 6.2, 3.0, 0.3, 0);
    const barrier = new THREE.Mesh(barrierGeo, barrierMat);
    barrier.position.set(0, BODY_CY, -5.2);
    group.add(barrier);

    // 左右兩側內部隔光條，避免綠光直接側漏進光電二極體
    const dividerGeo = new THREE.BoxGeometry(0.35, 3.0, 0.95);
    for (const dx of [-1.15, 1.15]) {
      const div = new THREE.Mesh(dividerGeo, barrierMat);
      div.position.set(dx, BODY_CY, -4.68);
      group.add(div);
    }

    // 中央光電二極體（接收皮膚反射綠光，z = -5.05 ~ -4.2）
    const diodeBase = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.2, 0.85), diodeMat);
    diodeBase.position.set(0, BODY_CY, -4.625);
    group.add(diodeBase);

    // 左右兩顆綠色 LED 晶片與透明聚光帽（z = -5.1 ~ -4.2）
    const ledBaseGeo = new THREE.BoxGeometry(1.2, 1.2, 0.5);
    const ledDomeGeo = new THREE.CylinderGeometry(0.42, 0.55, 0.4, 32);
    ledDomeGeo.rotateX(Math.PI / 2);
    for (const lx of [-2.15, 2.15]) {
      const ledBase = new THREE.Mesh(ledBaseGeo, ledMat);
      ledBase.position.set(lx, BODY_CY, -4.45);
      group.add(ledBase);

      const ledDome = new THREE.Mesh(ledDomeGeo, ledMat);
      ledDome.position.set(lx, BODY_CY, -4.9);
      group.add(ledDome);
    }

    // 背面連接金手指接點（朝 +Z 接往主機板）
    const padGeo = new THREE.BoxGeometry(0.7, 1.0, 0.15);
    for (let i = 0; i < 4; i++) {
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(-1.65 + i * 1.1, BODY_CY + 2.2, -3.325);
      group.add(pad);
    }

    return { group, ledMat };
  }

  // 9. 錶帶（strap）：上下兩段微彎彈性矽膠錶帶 + 固定環與扣釘（可低於 y = 0）
  function buildStrap() {
    const group = new THREE.Group();
    group.name = 'strap';

    const strapMat = new THREE.MeshStandardMaterial({
      color: COLORS.strapCharcoal,
      roughness: 0.78,
      metalness: 0
    });
    const holeMat = new THREE.MeshStandardMaterial({
      color: COLORS.strapHoleDark,
      roughness: 0.85,
      metalness: 0
    });
    const claspMat = new THREE.MeshStandardMaterial({
      color: COLORS.claspSilver,
      roughness: 0.28,
      metalness: 0.86
    });

    const strapW = 15.2;
    const segments = 32;

    // 產生微彎錶帶側剖面並沿 X 軸擠出
    function buildCurvedStrapSegment(isTop) {
      const dir = isTop ? 1 : -1;
      const yStart = isTop ? BODY_H - 0.6 : 0.6;
      const spanY = 23.5;
      const curveZ = -9.2;
      const zStart = -2.1;

      const outerPts = [];
      const innerPts = [];

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const y = yStart + dir * spanY * t;
        const z = zStart + curveZ * (t * t);

        // 切線方向（dY, dZ）與外法線（朝 +Z 外側）
        const dy = dir * spanY;
        const dz = 2 * curveZ * t;
        const len = Math.hypot(dy, dz);
        const nz = Math.abs(dy) / len;
        const ny = (-dir * dz) / len;

        const halfT = 1.3 - 0.25 * t;
        // Shape 座標系：(xShape = -z, yShape = y)，經 rotateY(PI/2) 後對應真實 (z, y)
        outerPts.push(new THREE.Vector2(-(z + nz * halfT), y + ny * halfT));
        innerPts.push(new THREE.Vector2(-(z - nz * halfT), y - ny * halfT));
      }

      const shape = new THREE.Shape();
      shape.moveTo(outerPts[0].x, outerPts[0].y);
      for (let i = 1; i < outerPts.length; i++) {
        shape.lineTo(outerPts[i].x, outerPts[i].y);
      }
      for (let i = innerPts.length - 1; i >= 0; i--) {
        shape.lineTo(innerPts[i].x, innerPts[i].y);
      }
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: strapW - 0.5,
        bevelEnabled: true,
        bevelSize: 0.25,
        bevelThickness: 0.25,
        bevelSegments: 2,
        curveSegments: 32
      });
      geo.translate(0, 0, -(strapW - 0.5) / 2);
      geo.rotateY(Math.PI / 2);
      return new THREE.Mesh(geo, strapMat);
    }

    const topStrap = buildCurvedStrapSegment(true);
    const botStrap = buildCurvedStrapSegment(false);
    group.add(topStrap, botStrap);

    // 上段錶帶的矽膠固定環與金屬扣釘
    const keeperT = 0.62;
    const keeperY = BODY_H - 0.6 + 23.5 * keeperT;
    const keeperZ = -2.1 - 9.2 * (keeperT * keeperT);
    const keeperAngle = Math.atan2(2 * -9.2 * keeperT, 23.5);
    const keeperGeo = createHollowBevelBox(strapW + 1.4, 3.6, 0.8, 3.4, strapW + 0.1, 2.2, 0.4, 0.2);
    const keeperMesh = new THREE.Mesh(keeperGeo, strapMat);
    keeperMesh.position.set(0, keeperY, keeperZ - 1.7);
    keeperMesh.rotation.x = keeperAngle;
    group.add(keeperMesh);

    const claspT = 0.82;
    const claspY = BODY_H - 0.6 + 23.5 * claspT;
    const claspZ = -2.1 - 9.2 * (claspT * claspT);
    const claspHead = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.7, 32), claspMat);
    claspHead.rotation.x = Math.PI / 2 + Math.atan2(2 * -9.2 * claspT, 23.5);
    claspHead.position.set(0, claspY, claspZ + 1.25);
    group.add(claspHead);

    // 下段錶帶的 6 個調整孔凹槽（迴圈排列並貼合曲面切線角度）
    const holeGeo = new THREE.CylinderGeometry(0.95, 0.95, 2.5, 32);
    for (let i = 0; i < 6; i++) {
      const t = 0.28 + i * 0.105;
      const hy = 0.6 - 23.5 * t;
      const hz = -2.1 - 9.2 * (t * t);
      const slopeAngle = Math.atan2(2 * -9.2 * t, -23.5);
      const hole = new THREE.Mesh(holeGeo, holeMat);
      hole.position.set(0, hy, hz);
      hole.rotation.x = slopeAngle;
      group.add(hole);
    }

    return group;
  }

  const glass = buildGlass();
  const screen = buildScreen();
  const frame = buildFrame();
  const board = buildBoard();
  const battery = buildBattery();
  const vibrator = buildVibrator();
  const back = buildBack();
  const { group: ppg, ledMat: ppgLedMat } = buildPpg();
  const strap = buildStrap();

  root.add(glass, screen, frame, board, battery, vibrator, back, ppg, strap);

  const parts = {
    glass,
    screen,
    frame,
    board,
    battery,
    vibrator,
    back,
    ppg,
    strap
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

  function set(key, value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;

    if (key === 'pulse') {
      const intensity = num >= 0.5 ? 1.0 : 0.08;
      ppgLedMat.emissiveIntensity = intensity;
      const orig = originalEmissive.get(ppgLedMat);
      if (orig) orig.intensity = intensity;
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
  set('pulse', meta.controls[0].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
