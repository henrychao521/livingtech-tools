// 衝具 Punch — 中心衝
// 2026-11 重畫：原本是粗細兩段圓柱、沒有尖端。依常見 4 in（100 mm）中心衝：
// 敲擊端去角、Ø10 滾花握身約 50 mm、錐形漸縮段約 33 mm（Ø10→Ø4.4）、尖端 90° 圓錐。
// 擺法：沿 +X 平放，尖端朝 +X。
include <_common.scad>

R = 5; KN0 = 6; KN1 = 48;
color([0.60, 0.61, 0.64])
  difference() {
    rotate([0, 90, 0]) rotate_extrude($fn = 48)
      polygon([[0, 0], [R - 1.2, 0], [R, 1.2], [R, 54], [2.2, 87], [0, 87]]);
    // 滾花：軸向細溝 × 環向細溝（交錯成格紋）
    for (i = [0:29]) rotate([i * 12, 0, 0]) translate([(KN0 + KN1) / 2, 0, R]) cube([KN1 - KN0, 0.7, 1.0], center = true);
    for (x = [KN0:1.6:KN1]) translate([x, 0, 0]) rotate([0, 90, 0])
      difference() { cylinder(h = 0.6, r = R + 1, center = true, $fn = 48); cylinder(h = 1, r = R - 0.45, center = true, $fn = 48); }
  }
// 尖端：90° 圓錐（高＝底半徑）
color([0.30, 0.30, 0.32])
  translate([87, 0, 0]) rotate([0, 90, 0]) cylinder(h = 2.2, r1 = 2.2, r2 = 0, $fn = 48);
