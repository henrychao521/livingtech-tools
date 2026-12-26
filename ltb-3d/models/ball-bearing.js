// 6204 深溝滾珠軸承 3D 模型（單位：mm，Y 朝上，正面朝 +Z，底面在 y = 0）

const COLORS = {
  outerSteel: 0xc4cad2,
  innerSteel: 0xb9c1ca,
  ballChrome: 0xe6ebf0,
  cageSteel: 0x9aa3ad,
  rivetSteel: 0x828b94,
  markerRed: 0xc9422b,
  highlightEmissive: 0x3877b8
};

// ISO 15 尺寸系列 6204 幾何常數（單位：mm）
const OUTER_DIAMETER = 47.0;
const BORE_DIAMETER = 20.0;
const BEARING_WIDTH = 14.0;

const OUTER_RADIUS = OUTER_DIAMETER / 2; // 23.5 mm
const BORE_RADIUS = BORE_DIAMETER / 2;   // 10.0 mm
const HALF_WIDTH = BEARING_WIDTH / 2;    // 7.0 mm
const BEARING_CENTER_Y = OUTER_RADIUS;   // 23.5 mm，使底面位於 y = 0

const BALL_COUNT = 8;
const BALL_DIAMETER = 7.9;
const BALL_RADIUS = BALL_DIAMETER / 2;   // 3.95 mm
const PITCH_DIAMETER = 33.5;
const PITCH_RADIUS = PITCH_DIAMETER / 2; // 16.75 mm

// 滾道溝槽與溝肩參數（溝槽半徑略大於鋼珠半徑以貼合底部）
const GROOVE_RADIUS = 4.05;
const OUTER_SHOULDER_RADIUS = 19.2;
const INNER_SHOULDER_RADIUS = 14.3;
const OUTER_GROOVE_CENTER_R = PITCH_RADIUS + BALL_RADIUS - GROOVE_RADIUS; // 16.65 mm
const INNER_GROOVE_CENTER_R = PITCH_RADIUS - BALL_RADIUS + GROOVE_RADIUS; // 16.85 mm
const GROOVE_MAX_ALPHA = Math.atan2(
  Math.sqrt(GROOVE_RADIUS * GROOVE_RADIUS - (OUTER_SHOULDER_RADIUS - OUTER_GROOVE_CENTER_R) ** 2),
  OUTER_SHOULDER_RADIUS - OUTER_GROOVE_CENTER_R
);
const GROOVE_HALF_Z = GROOVE_RADIUS * Math.sin(GROOVE_MAX_ALPHA);

// 沖壓鋼板保持架尺寸（兩半片於 z = 0 接合並以鉚釘固定）
const CAGE_INNER_RADIUS = 15.05;
const CAGE_OUTER_RADIUS = 18.45;
const CAGE_THICKNESS = 0.65;
const CAGE_POCKET_INNER_R = 4.05;
const CAGE_POCKET_OUTER_R = CAGE_POCKET_INNER_R + CAGE_THICKNESS; // 4.70 mm
const CAGE_FILLET_INNER_R = 0.9;
const CAGE_FILLET_OUTER_R = CAGE_FILLET_INNER_R - CAGE_THICKNESS; // 0.25 mm
const CAGE_FILLET_CENTER_D = Math.sqrt(
  (CAGE_POCKET_INNER_R + CAGE_FILLET_INNER_R) ** 2 - CAGE_FILLET_INNER_R ** 2
);

// 內環轉動 θ 時，保持架與鋼珠的公轉角比例：(1 - d/D) / 2
const CAGE_ORBIT_RATIO = (1 - BALL_DIAMETER / PITCH_DIAMETER) / 2;

export const meta = {
  version: 2,
  id: 'ball-bearing',
  name: '6204 深溝滾珠軸承',
  units: 'mm',
  size: { x: 47, y: 47, z: 14 },
  sizeTolerance: 0.02,
  sizeSource: 'ISO 15 尺寸系列（6204：內徑 20、外徑 47、寬 14 mm）；鋼珠與保持架為估計',
  sizeIgnores: [],
  controls: [
    { key: 'spin', label: '內環轉角', min: 0, max: 360, step: 1, value: 0, unit: '°' }
  ],
  parts: [
    {
      key: 'outer',
      label: '外環',
      desc: '軸承最外側的鋼環，內壁有圓弧滾道溝槽，固定在機座內支撐鋼珠滾動。',
      ex: [0, 0, 0]
    },
    {
      key: 'balls',
      label: '鋼珠',
      desc: '8 顆直徑 7.9 mm 的精磨鋼珠，在內外環的溝槽間滾動以大幅減少摩擦。',
      ex: [0, 0, 23], pin: [16.3, 3.9, 0]
    },
    {
      key: 'cage',
      label: '保持架',
      desc: '兩片沖壓鋼板鉚接而成的保持架，將 8 顆鋼珠隔開並維持等距。',
      ex: [0, 0, 44], pin: [14.2, 6.1, 0.6]
    },
    {
      key: 'inner',
      label: '內環',
      desc: '套在轉軸上的內側鋼環（內徑 20 mm），隨轉軸旋轉並帶動鋼珠公轉。',
      ex: [0, 0, 68]
    }
  ]
};

export function build(THREE) {
  const root = new THREE.Group();
  root.name = 'ball-bearing';

  const markerMat = new THREE.MeshStandardMaterial({
    color: COLORS.markerRed,
    roughness: 0.55,
    metalness: 0.0
  });

  // 1. 外環（outer）：中空鋼環、內壁圓弧滾道溝槽、邊緣倒角與正面轉動標記線
  function buildOuter() {
    const group = new THREE.Group();
    group.name = 'outer';
    group.position.set(0, BEARING_CENTER_Y, 0);

    const outerMat = new THREE.MeshStandardMaterial({
      color: COLORS.outerSteel,
      roughness: 0.26,
      metalness: 0.88
    });

    const chamferOut = 0.6;
    const chamferIn = 0.4;
    const profile = [
      new THREE.Vector2(OUTER_SHOULDER_RADIUS + chamferIn, -HALF_WIDTH),
      new THREE.Vector2(OUTER_RADIUS - chamferOut, -HALF_WIDTH),
      new THREE.Vector2(OUTER_RADIUS, -HALF_WIDTH + chamferOut),
      new THREE.Vector2(OUTER_RADIUS, HALF_WIDTH - chamferOut),
      new THREE.Vector2(OUTER_RADIUS - chamferOut, HALF_WIDTH),
      new THREE.Vector2(OUTER_SHOULDER_RADIUS + chamferIn, HALF_WIDTH),
      new THREE.Vector2(OUTER_SHOULDER_RADIUS, HALF_WIDTH - chamferIn),
      new THREE.Vector2(OUTER_SHOULDER_RADIUS, GROOVE_HALF_Z)
    ];

    // 外環內側圓弧滾道（由 +Z 側向 -Z 側掃掠，維持逆時針外法線）
    const grooveSteps = 32;
    for (let i = 1; i < grooveSteps; i++) {
      const alpha = GROOVE_MAX_ALPHA * (1 - (2 * i) / grooveSteps);
      const r = OUTER_GROOVE_CENTER_R + GROOVE_RADIUS * Math.cos(alpha);
      const y = GROOVE_RADIUS * Math.sin(alpha);
      profile.push(new THREE.Vector2(r, y));
    }

    profile.push(
      new THREE.Vector2(OUTER_SHOULDER_RADIUS, -GROOVE_HALF_Z),
      new THREE.Vector2(OUTER_SHOULDER_RADIUS, -HALF_WIDTH + chamferIn),
      new THREE.Vector2(OUTER_SHOULDER_RADIUS + chamferIn, -HALF_WIDTH)
    );

    const ringGeo = new THREE.LatheGeometry(profile, 48);
    ringGeo.rotateX(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, outerMat);
    group.add(ringMesh);

    // 正面端面 12 點鐘方向參考標記線（與內環標記線在 0° 時對齊）
    const markerGeo = new THREE.BoxGeometry(0.8, 3.0, 0.04);
    const markerMesh = new THREE.Mesh(markerGeo, markerMat);
    markerMesh.position.set(0, 21.25, HALF_WIDTH);
    group.add(markerMesh);

    return group;
  }

  // 2. 鋼珠（balls）：8 顆沿節圓等距排列的精磨鋼珠
  function buildBalls() {
    const group = new THREE.Group();
    group.name = 'balls';
    group.position.set(0, BEARING_CENTER_Y, 0);

    const ballMat = new THREE.MeshStandardMaterial({
      color: COLORS.ballChrome,
      roughness: 0.25,
      metalness: 0.95
    });

    const ballGeo = new THREE.SphereGeometry(BALL_RADIUS, 32, 20);
    for (let i = 0; i < BALL_COUNT; i++) {
      const angle = (i * Math.PI * 2) / BALL_COUNT;
      const ball = new THREE.Mesh(ballGeo, ballMat);
      ball.position.set(
        PITCH_RADIUS * Math.cos(angle),
        PITCH_RADIUS * Math.sin(angle),
        0
      );
      group.add(ball);
    }

    return group;
  }

  // 計算沖壓保持架單片在平面座標 (x, y) 處的內外表面 Z 高度
  function sampleCageHalfZ(x, y, ballCenters) {
    let minDist = Infinity;
    for (let k = 0; k < ballCenters.length; k++) {
      const d = Math.hypot(x - ballCenters[k].x, y - ballCenters[k].y);
      if (d < minDist) minDist = d;
    }

    const tanDistInner = (CAGE_FILLET_CENTER_D * CAGE_POCKET_INNER_R) / (CAGE_POCKET_INNER_R + CAGE_FILLET_INNER_R);
    const tanDistOuter = (CAGE_FILLET_CENTER_D * CAGE_POCKET_OUTER_R) / (CAGE_POCKET_OUTER_R + CAGE_FILLET_OUTER_R);

    let zInner = 0;
    if (minDist < tanDistInner) {
      zInner = Math.sqrt(Math.max(0, CAGE_POCKET_INNER_R * CAGE_POCKET_INNER_R - minDist * minDist));
    } else if (minDist < CAGE_FILLET_CENTER_D) {
      const dx = CAGE_FILLET_CENTER_D - minDist;
      zInner = CAGE_FILLET_INNER_R - Math.sqrt(Math.max(0, CAGE_FILLET_INNER_R * CAGE_FILLET_INNER_R - dx * dx));
    }

    let zOuter = CAGE_THICKNESS;
    if (minDist < tanDistOuter) {
      zOuter = Math.sqrt(Math.max(0, CAGE_POCKET_OUTER_R * CAGE_POCKET_OUTER_R - minDist * minDist));
    } else if (minDist < CAGE_FILLET_CENTER_D) {
      const dx = CAGE_FILLET_CENTER_D - minDist;
      zOuter = CAGE_FILLET_INNER_R - Math.sqrt(Math.max(0, CAGE_FILLET_OUTER_R * CAGE_FILLET_OUTER_R - dx * dx));
    }

    return { zInner, zOuter };
  }

  // 建立單片沖壓鋼板保持架幾何（+Z 半片，有 8 個包覆鋼珠的圓弧口袋）
  function createHalfCageGeometry() {
    const ballCenters = [];
    for (let k = 0; k < BALL_COUNT; k++) {
      const angle = (k * Math.PI * 2) / BALL_COUNT;
      ballCenters.push({
        x: PITCH_RADIUS * Math.cos(angle),
        y: PITCH_RADIUS * Math.sin(angle)
      });
    }

    const thetaSegs = 192;
    const radSegs = 6;
    const cols = thetaSegs + 1;
    const rows = radSegs + 1;
    const thetaStart = Math.PI / BALL_COUNT; // 由平坦橋部中央起算，避免接縫法線不連續

    const outerPos = [];
    const innerPos = [];
    for (let u = 0; u <= thetaSegs; u++) {
      const theta = thetaStart + (u / thetaSegs) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      for (let v = 0; v <= radSegs; v++) {
        const r = CAGE_INNER_RADIUS + (v / radSegs) * (CAGE_OUTER_RADIUS - CAGE_INNER_RADIUS);
        const x = r * cosT;
        const y = r * sinT;
        const { zInner, zOuter } = sampleCageHalfZ(x, y, ballCenters);

        outerPos.push(x, y, zOuter);
        innerPos.push(x, y, zInner);
      }
    }

    const positions = [];
    const indices = [];

    // 1. 正面表面（+Z 外法線）
    const frontOffset = 0;
    for (let i = 0; i < outerPos.length; i++) positions.push(outerPos[i]);
    for (let u = 0; u < thetaSegs; u++) {
      for (let v = 0; v < radSegs; v++) {
        const i00 = frontOffset + u * rows + v;
        const i01 = i00 + 1;
        const i10 = frontOffset + (u + 1) * rows + v;
        const i11 = i10 + 1;
        indices.push(i00, i01, i11, i00, i11, i10);
      }
    }

    // 2. 背面內腔面（-Z 外法線）
    const backOffset = positions.length / 3;
    for (let i = 0; i < innerPos.length; i++) positions.push(innerPos[i]);
    for (let u = 0; u < thetaSegs; u++) {
      for (let v = 0; v < radSegs; v++) {
        const i00 = backOffset + u * rows + v;
        const i01 = i00 + 1;
        const i10 = backOffset + (u + 1) * rows + v;
        const i11 = i10 + 1;
        indices.push(i00, i11, i01, i00, i10, i11);
      }
    }

    // 3. 外側環緣壁面（+r 外法線）
    const outerWallOffset = positions.length / 3;
    for (let u = 0; u <= thetaSegs; u++) {
      const idx = (u * rows + radSegs) * 3;
      positions.push(innerPos[idx], innerPos[idx + 1], innerPos[idx + 2]);
      positions.push(outerPos[idx], outerPos[idx + 1], outerPos[idx + 2]);
    }
    for (let u = 0; u < thetaSegs; u++) {
      const b0 = outerWallOffset + u * 2;
      const t0 = b0 + 1;
      const b1 = b0 + 2;
      const t1 = b0 + 3;
      indices.push(b0, b1, t1, b0, t1, t0);
    }

    // 4. 內側環緣壁面（-r 外法線）
    const innerWallOffset = positions.length / 3;
    for (let u = 0; u <= thetaSegs; u++) {
      const idx = (u * rows) * 3;
      positions.push(innerPos[idx], innerPos[idx + 1], innerPos[idx + 2]);
      positions.push(outerPos[idx], outerPos[idx + 1], outerPos[idx + 2]);
    }
    for (let u = 0; u < thetaSegs; u++) {
      const b0 = innerWallOffset + u * 2;
      const t0 = b0 + 1;
      const b1 = b0 + 2;
      const t1 = b0 + 3;
      indices.push(b0, t1, b1, b0, t0, t1);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // 3. 保持架（cage）：兩片對扣的沖壓鋼板與 8 顆接合鉚釘
  function buildCage() {
    const group = new THREE.Group();
    group.name = 'cage';
    group.position.set(0, BEARING_CENTER_Y, 0);

    const cageMat = new THREE.MeshStandardMaterial({
      color: COLORS.cageSteel,
      roughness: 0.38,
      metalness: 0.78
    });
    const rivetMat = new THREE.MeshStandardMaterial({
      color: COLORS.rivetSteel,
      roughness: 0.36,
      metalness: 0.80
    });

    const halfCageGeo = createHalfCageGeometry();
    const frontHalf = new THREE.Mesh(halfCageGeo, cageMat);
    group.add(frontHalf);

    const backHalf = new THREE.Mesh(halfCageGeo, cageMat);
    backHalf.rotation.x = Math.PI;
    group.add(backHalf);

    // 兩片保持架橋部之間的 8 顆圓頭鉚釘
    const rivetProfile = [
      new THREE.Vector2(0.0, -0.92),
      new THREE.Vector2(0.38, -0.88),
      new THREE.Vector2(0.58, -0.74),
      new THREE.Vector2(0.58, -0.65),
      new THREE.Vector2(0.38, -0.65),
      new THREE.Vector2(0.38, 0.65),
      new THREE.Vector2(0.58, 0.65),
      new THREE.Vector2(0.58, 0.74),
      new THREE.Vector2(0.38, 0.88),
      new THREE.Vector2(0.0, 0.92)
    ];
    const rivetGeo = new THREE.LatheGeometry(rivetProfile, 32);
    rivetGeo.rotateX(Math.PI / 2);

    for (let i = 0; i < BALL_COUNT; i++) {
      const bridgeAngle = ((i + 0.5) * Math.PI * 2) / BALL_COUNT;
      const rivet = new THREE.Mesh(rivetGeo, rivetMat);
      rivet.position.set(
        PITCH_RADIUS * Math.cos(bridgeAngle),
        PITCH_RADIUS * Math.sin(bridgeAngle),
        0
      );
      group.add(rivet);
    }

    return group;
  }

  // 4. 內環（inner）：內徑 20 mm 中空鋼環、外壁圓弧滾道溝槽與正面轉動標記線
  function buildInner() {
    const group = new THREE.Group();
    group.name = 'inner';
    group.position.set(0, BEARING_CENTER_Y, 0);

    const innerMat = new THREE.MeshStandardMaterial({
      color: COLORS.innerSteel,
      roughness: 0.26,
      metalness: 0.88
    });

    const chamferIn = 0.6;
    const chamferOut = 0.4;
    const profile = [
      new THREE.Vector2(BORE_RADIUS + chamferIn, -HALF_WIDTH),
      new THREE.Vector2(INNER_SHOULDER_RADIUS - chamferOut, -HALF_WIDTH),
      new THREE.Vector2(INNER_SHOULDER_RADIUS, -HALF_WIDTH + chamferOut),
      new THREE.Vector2(INNER_SHOULDER_RADIUS, -GROOVE_HALF_Z)
    ];

    // 內環外側圓弧滾道（由 -Z 側向 +Z 側掃掠，維持逆時針外法線）
    const grooveSteps = 32;
    for (let i = 1; i < grooveSteps; i++) {
      const alpha = GROOVE_MAX_ALPHA * (-1 + (2 * i) / grooveSteps);
      const r = INNER_GROOVE_CENTER_R - GROOVE_RADIUS * Math.cos(alpha);
      const y = GROOVE_RADIUS * Math.sin(alpha);
      profile.push(new THREE.Vector2(r, y));
    }

    profile.push(
      new THREE.Vector2(INNER_SHOULDER_RADIUS, GROOVE_HALF_Z),
      new THREE.Vector2(INNER_SHOULDER_RADIUS, HALF_WIDTH - chamferOut),
      new THREE.Vector2(INNER_SHOULDER_RADIUS - chamferOut, HALF_WIDTH),
      new THREE.Vector2(BORE_RADIUS + chamferIn, HALF_WIDTH),
      new THREE.Vector2(BORE_RADIUS, HALF_WIDTH - chamferIn),
      new THREE.Vector2(BORE_RADIUS, -HALF_WIDTH + chamferIn),
      new THREE.Vector2(BORE_RADIUS + chamferIn, -HALF_WIDTH)
    );

    const ringGeo = new THREE.LatheGeometry(profile, 48);
    ringGeo.rotateX(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, innerMat);
    group.add(ringMesh);

    // 正面端面轉動標記線（材質另外複製一份：和外環共用的話，點一個環另一個環的標記也會亮）
    const markerGeo = new THREE.BoxGeometry(0.8, 3.0, 0.04);
    const markerMesh = new THREE.Mesh(markerGeo, markerMat.clone());
    markerMesh.position.set(0, 12.25, HALF_WIDTH);
    group.add(markerMesh);

    return group;
  }

  const outer = buildOuter();
  const balls = buildBalls();
  const cage = buildCage();
  const inner = buildInner();

  root.add(outer, balls, cage, inner);

  const parts = {
    outer,
    balls,
    cage,
    inner
  };

  // 記錄原始自發光屬性供 highlight() 安全還原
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

    if (key === 'spin') {
      const clampedDeg = Math.min(360, Math.max(0, num));
      const innerRad = (-clampedDeg * Math.PI) / 180;
      const cageRad = innerRad * CAGE_ORBIT_RATIO;

      inner.rotation.z = innerRad;
      balls.rotation.z = cageRad;
      cage.rotation.z = cageRad;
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

  set('spin', meta.controls[0].value);

  return {
    root,
    parts,
    set,
    highlight,
    dispose
  };
}
