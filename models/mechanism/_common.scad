// mechanism 共用設定：配色、平面層、漸開線齒輪、圓角連桿
// 所有機構畫在 XZ 平面（從正面 -Y 看），各零件用 Y 方向的「層」前後錯開，不互相穿透。
$fn = 60;
TEAL = [0.08, 0.71, 0.65];     // 主動件
ORANGE = [0.86, 0.40, 0.20];   // 從動件
SLATE = [0.28, 0.34, 0.43];    // 機架（固定件）
PIN = [0.80, 0.80, 0.82];      // 銷、軸

// 2D 圖形放到 XZ 平面，Y 方向厚 t、中心在 y
module layer(y, t) { translate([0, y, 0]) rotate([90, 0, 0]) linear_extrude(height = t, center = true) children(); }
// 沿 Y 的圓柱（軸、銷）
module pin(x, z, y0, y1, r = 2.5) { translate([x, y1, z]) rotate([90, 0, 0]) cylinder(h = y1 - y0, r = r); }
// 兩孔圓角連桿（2D）
module link2d(p, q, w = 8, hole = 2.6) {
  difference() {
    hull() { translate(p) circle(d = w); translate(q) circle(d = w); }
    translate(p) circle(r = hole); translate(q) circle(r = hole);
  }
}

// 漸開線正齒輪（2D）：齒數 N、模數 m、壓力角 20°；節圓半徑 = m·N/2，齒頂 +m，齒根 −1.25m
function inv_pt(rb, t) = rb * [cos(t * 180 / PI) + t * sin(t * 180 / PI), sin(t * 180 / PI) - t * cos(t * 180 / PI)];
function polar(r, a) = [r * cos(a), r * sin(a)];
module gear2d(N, m, bore = 0) {
  rp = m * N / 2; rb = rp * cos(20); ra = rp + m; rf = rp - 1.25 * m;
  invd = (tan(20) - 20 * PI / 180) * 180 / PI;          // inv(20°)（度）
  half = 90 / N + invd;                                  // 齒在基圓上的半角
  tmax = sqrt(ra * ra / (rb * rb) - 1);
  K = 8;
  flank = [for (k = [0:K]) let(t = tmax * k / K, p = inv_pt(rb, t), r = norm(p), a = atan2(p[1], p[0])) [r, a]];
  pts = [for (i = [0:N - 1]) let(c = i * 360 / N) each concat(
          [polar(rf, c - 180 / N + 0.01)], [polar(rf, c - half)], [polar(max(rf, rb - 0.01), c - half)],
          [for (k = [0:K]) polar(flank[k][0], c - half + flank[k][1])],
          [for (k = [K:-1:0]) polar(flank[k][0], c + half - flank[k][1])],
          [polar(max(rf, rb - 0.01), c + half)], [polar(rf, c + half)])];
  difference() { polygon(pts); if (bore > 0) circle(r = bore); }
}
