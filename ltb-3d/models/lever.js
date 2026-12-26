/**
 * 第一類槓桿教學模型（First-class lever teaching model）
 * 單位：mm，Y 軸朝上，底面位於 y = 0，X/Z 置中，正面朝 +Z。
 */

const COLORS = {
  base: 0xdeb887,       // 淺色木質底座
  baseMark: 0x6b4c2a,   // 底座刻度標記
  fulcrum: 0x4d6a85,    // 藍灰金屬支點三角柱
  beam: 0xc8965a,       // 槓桿木質橫樑
  load: 0x686e75,       // 灰鐵重物方塊
  effort: 0xd93829,     // 紅色施力箭頭
  highlight: 0x446688   // 零件選取加亮色
};

const BEAM_LENGTH = 330;
const ARM_SPAN = 300;        // 重物中心到施力點的距離；力臂、支點位置都用這個算，畫面上量到的才會等於公式
const BEAM_HEIGHT = 8;
const BEAM_DEPTH = 24;
const BASE_HEIGHT = 6;
const FULCRUM_HEIGHT = 60;
const FULCRUM_BASE_WIDTH = 40;
const FULCRUM_DEPTH = 40;
const LOAD_SIZE = 30;
const LOAD_FORCE = 10;
const DEADBAND_RATIO = 0.02;
const MAX_TILT_DEG = 13;     // 支點在 0.2 或 0.8 時，梁端離支點最遠 255 mm：傾角 13° 梁端底面高 8.6 mm，在底座頂面（6 mm）之上；15° 會插進底座
const EFFORT_ATTACH_X = ARM_SPAN / 2; // 右端施力點相對於橫樑中心之 X 座標（+150）
const LOAD_CENTER_X = -ARM_SPAN / 2;  // 重物中心相對於橫樑中心之 X 座標（-150；方塊左側齊平橫樑左端 -165）

export const meta = {
  id: 'lever',
  name: '第一類槓桿教學模型',
  units: 'mm',
  size: { x: 330, y: 74, z: 60 },
  sizeTolerance: 0.02,
  sizeSource: '教學示意模型（尺寸為設計值，不對應特定產品）',
  sizeIgnores: ['load', 'effort'],
  frameBox: [[-172, 0, -30], [166, 234, 30]], // 支點 0.2～0.8、施力 0～40 全部組合掃出來的外框（mm）；箭頭最長 160，頂端到 y = 234。取景照這個範圍，拉滑桿才不會超出畫面
  controls: [
    { key: 'fulcrum', label: '支點位置（離重物）', min: 0.2, max: 0.8, step: 0.01, value: 0.5, unit: '' },
    { key: 'effort', label: '施力大小', min: 0, max: 40, step: 1, value: 10, unit: ' kgw' }
  ],
  parts: [
    { key: 'base', label: '底座', desc: '放槓桿的底板，上面有刻度。' },
    { key: 'fulcrum', label: '支點三角柱', desc: '支點。左右移動它，抗力臂和施力臂的長度就跟著改變。' },
    { key: 'beam', label: '槓桿橫梁', desc: '繞著支點轉動的橫桿。' },
    { key: 'load', label: '重物（抗力）', desc: '放在左端的重物，重 10 kgw，就是抗力。' },
    { key: 'effort', label: '施力箭頭', desc: '在右端往下壓的力，箭頭越長代表施力越大。' }
  ]
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'lever-root';

  const geometries = [];
  const materials = [];

  function trackGeo(geo) {
    geometries.push(geo);
    return geo;
  }

  function trackMat(mat) {
    materials.push(mat);
    return mat;
  }

  // 1. 底座（base）：330 x 6 x 60 mm，底面位於 y = 0
  const baseGroup = new THREE.Group();
  baseGroup.name = 'base';
  const baseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: COLORS.base,
      roughness: 0.78,
      metalness: 0.04
    })
  );
  const baseGeo = trackGeo(new THREE.BoxGeometry(BEAM_LENGTH, BASE_HEIGHT, 60));
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.set(0, BASE_HEIGHT * 0.5, 0);
  baseGroup.add(baseMesh);

  // 底座前緣刻度標記（對應 fulcrum = 0.2 ~ 0.8）
  const markMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: COLORS.baseMark,
      roughness: 0.85,
      metalness: 0.02
    })
  );
  const markGeo = trackGeo(new THREE.BoxGeometry(1.2, 0.2, 6));
  for (let i = 2; i <= 8; i += 1) {
    const frac = i / 10;
    const markMesh = new THREE.Mesh(markGeo, markMat);
    markMesh.position.set(-ARM_SPAN * 0.5 + frac * ARM_SPAN, BASE_HEIGHT + 0.1, 24);
    baseGroup.add(markMesh);
  }
  root.add(baseGroup);

  // 2. 支點三角柱（fulcrum）：底寬 40 mm、高 60 mm、深 40 mm，底面位於底座頂面 y = 6
  const fulcrumGroup = new THREE.Group();
  fulcrumGroup.name = 'fulcrum';
  const fulcrumShape = new THREE.Shape();
  fulcrumShape.moveTo(-FULCRUM_BASE_WIDTH * 0.5, 0);
  fulcrumShape.lineTo(FULCRUM_BASE_WIDTH * 0.5, 0);
  fulcrumShape.lineTo(0, FULCRUM_HEIGHT);
  fulcrumShape.closePath();

  const fulcrumGeo = trackGeo(
    new THREE.ExtrudeGeometry(fulcrumShape, {
      depth: FULCRUM_DEPTH,
      bevelEnabled: false,
      curveSegments: 1
    })
  );
  fulcrumGeo.translate(0, 0, -FULCRUM_DEPTH * 0.5);

  const fulcrumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: COLORS.fulcrum,
      roughness: 0.48,
      metalness: 0.35
    })
  );
  const fulcrumMesh = new THREE.Mesh(fulcrumGeo, fulcrumMat);
  fulcrumGroup.add(fulcrumMesh);
  fulcrumGroup.position.set(0, BASE_HEIGHT, 0);
  root.add(fulcrumGroup);

  // 旋轉樞軸群組：原點永遠位於支點頂尖 (fulcrumX, 66, 0)
  const pivotGroup = new THREE.Group();
  pivotGroup.name = 'lever-pivot';
  pivotGroup.position.set(0, BASE_HEIGHT + FULCRUM_HEIGHT, 0);
  root.add(pivotGroup);

  // 3. 槓桿橫樑（beam）：330 x 8 x 24 mm，底面貼齊支點頂尖並繞其旋轉
  const beamGroup = new THREE.Group();
  beamGroup.name = 'beam';
  const beamGeo = trackGeo(new THREE.BoxGeometry(BEAM_LENGTH, BEAM_HEIGHT, BEAM_DEPTH));
  const beamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: COLORS.beam,
      roughness: 0.65,
      metalness: 0.06
    })
  );
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.set(0, BEAM_HEIGHT * 0.5, 0);
  beamGroup.add(beamMesh);
  pivotGroup.add(beamGroup);

  // 4. 重物方塊（load）：30 x 30 x 30 mm 灰鐵塊，置於橫樑左端上方
  const loadGroup = new THREE.Group();
  loadGroup.name = 'load';
  const loadGeo = trackGeo(new THREE.BoxGeometry(LOAD_SIZE, LOAD_SIZE, LOAD_SIZE));
  const loadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: COLORS.load,
      roughness: 0.42,
      metalness: 0.68
    })
  );
  const loadMesh = new THREE.Mesh(loadGeo, loadMat);
  loadMesh.position.set(0, LOAD_SIZE * 0.5, 0);
  loadGroup.add(loadMesh);
  pivotGroup.add(loadGroup);

  // 5. 施力箭頭（effort）：圓柱桿身 + 圓錐箭頭，指向下方 (-Y) 壓在橫樑右端
  const effortGroup = new THREE.Group();
  effortGroup.name = 'effort';
  const effortMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: COLORS.effort,
      roughness: 0.38,
      metalness: 0.12
    })
  );

  // 使用單位高度幾何體配合 Y 軸縮放，避免拖曳滑桿時反覆配置幾何體
  const shaftGeo = trackGeo(new THREE.CylinderGeometry(2.5, 2.5, 1, 20));
  const shaftMesh = new THREE.Mesh(shaftGeo, effortMat);
  effortGroup.add(shaftMesh);

  const headGeo = trackGeo(new THREE.ConeGeometry(6, 1, 24));
  const headMesh = new THREE.Mesh(headGeo, effortMat);
  headMesh.rotation.z = Math.PI; // 尖端朝 -Y
  effortGroup.add(headMesh);

  root.add(effortGroup);

  const parts = {
    base: baseGroup,
    fulcrum: fulcrumGroup,
    beam: beamGroup,
    load: loadGroup,
    effort: effortGroup
  };

  // 狀態與物理計算
  const state = {
    fulcrum: 0.5,
    effort: 10
  };
  let currentTiltDeg = 0;
  let currentMA = 1;

  function update() {
    const fulcrumFrac = state.fulcrum;
    const effortForce = state.effort;

    // 力臂與力矩計算
    const dl = fulcrumFrac * ARM_SPAN;
    const de = (1 - fulcrumFrac) * ARM_SPAN;
    const tl = LOAD_FORCE * dl;
    const te = effortForce * de;
    const relDiff = (te - tl) / tl;

    if (Math.abs(relDiff) < DEADBAND_RATIO) {
      currentTiltDeg = 0;
    } else {
      currentTiltDeg = -MAX_TILT_DEG * Math.tanh(relDiff * 3);
    }
    currentMA = de / dl;

    const tiltRad = (currentTiltDeg * Math.PI) / 180;
    const fulcrumX = -ARM_SPAN * 0.5 + fulcrumFrac * ARM_SPAN;
    const pivotY = BASE_HEIGHT + FULCRUM_HEIGHT;

    // 移動支點三角柱與旋轉樞軸至指定 X 位置
    fulcrumGroup.position.x = fulcrumX;
    pivotGroup.position.set(fulcrumX, pivotY, 0);
    pivotGroup.rotation.z = tiltRad;

    // 橫樑在水平時永遠置中於底座上方 (X: -165 ~ +165)，不隨支點平移
    beamGroup.position.set(-fulcrumX, 0, 0);
    loadGroup.position.set(-fulcrumX + LOAD_CENTER_X, BEAM_HEIGHT, 0);

    // 施力箭頭尖端貼齊橫樑右端頂面，且箭身永遠垂直向下 (-Y)
    const localAttachX = -fulcrumX + EFFORT_ATTACH_X;
    const localAttachY = BEAM_HEIGHT;
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);
    const tipWorldX = fulcrumX + localAttachX * cosT - localAttachY * sinT;
    const tipWorldY = pivotY + localAttachX * sinT + localAttachY * cosT;
    effortGroup.position.set(tipWorldX, tipWorldY, 0);

    const arrowLen = Math.max(8, effortForce * 4);
    const headLen = Math.min(14, arrowLen * 0.45);
    const shaftLen = arrowLen - headLen;

    headMesh.scale.y = headLen;
    headMesh.position.y = headLen * 0.5;
    shaftMesh.scale.y = shaftLen;
    shaftMesh.position.y = headLen + shaftLen * 0.5;
  }

  function set(key, value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;

    if (key === 'fulcrum') {
      state.fulcrum = clamp(num, 0.2, 0.8);
      update();
    } else if (key === 'effort') {
      state.effort = clamp(num, 0, 40);
      update();
    }
  }

  function highlight(key) {
    const partKeys = Object.keys(parts);
    for (let i = 0; i < partKeys.length; i += 1) {
      const partObj = parts[partKeys[i]];
      partObj.traverse((child) => {
        if (child.isMesh && child.material && child.material.emissive) {
          child.material.emissive.setHex(0x000000);
          child.material.emissiveIntensity = 0;
        }
      });
    }

    if (key == null || typeof key !== 'string' || !parts[key]) {
      return;
    }

    parts[key].traverse((child) => {
      if (child.isMesh && child.material && child.material.emissive) {
        child.material.emissive.setHex(COLORS.highlight);
        child.material.emissiveIntensity = 0.7;
      }
    });
  }

  function dispose() {
    for (let i = 0; i < geometries.length; i += 1) {
      geometries[i].dispose();
    }
    for (let i = 0; i < materials.length; i += 1) {
      materials[i].dispose();
    }
  }

  function getTilt() {
    return currentTiltDeg;
  }

  function getMA() {
    return currentMA;
  }

  // 初始化預設狀態
  update();

  return {
    root,
    parts,
    set,
    highlight,
    dispose,
    getTilt,
    getMA
  };
}
