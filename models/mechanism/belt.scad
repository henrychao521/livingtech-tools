// 皮帶輪 Belt Drive — 兩個 V 槽皮帶輪＋V 形皮帶＋機架
// 2026-11 修正：原本皮帶輪的「V 槽」把輪心整片挖空，輪子只剩兩片薄圓盤；改成輪轂＋輪輻板＋外緣 V 槽。
// 大輪節徑 R21、小輪 R11（減速比約 1:1.9），中心距 53；皮帶是兩輪的開口式外切環帶，嵌在槽內。
include <_common.scad>

X1 = -25; X2 = 28; R1 = 22; R2 = 12; W = 10;
module pulley(r, col) {
  color(col) difference() {
    rotate([90, 0, 0]) cylinder(h = W, r = r, center = true);
    // V 槽（外緣一圈）
    rotate([90, 0, 0]) difference() {
      union() { cylinder(h = 4, r1 = r + 1, r2 = r + 1, center = true); }
      cylinder(h = 6, r = r - 3, center = true);
      for (s = [-1, 1]) translate([0, 0, s * 2.6]) cylinder(h = 2, r1 = s > 0 ? r - 3 : r + 2, r2 = s > 0 ? r + 2 : r - 3, center = true);
    }
    // 輪輻板兩側凹陷
    for (s = [-1, 1]) translate([0, s * (W / 2), 0]) rotate([90, 0, 0]) difference() { cylinder(h = 4, r = r - 5, center = true); cylinder(h = 5, r = r * 0.35, center = true); }
    rotate([90, 0, 0]) cylinder(h = W + 2, r = 3, center = true);
  }
}
translate([X1, 0, 0]) pulley(R1, TEAL);
translate([X2, 0, 0]) pulley(R2, ORANGE);
// V 形皮帶（外 r+0.8、內 r−2.6，寬 3.6，在 V 槽內）
color([0.16, 0.16, 0.16]) layer(0, 3.6) difference() {
  hull() { translate([X1, 0]) circle(r = R1 + 0.8); translate([X2, 0]) circle(r = R2 + 0.8); }
  hull() { translate([X1, 0]) circle(r = R1 - 2.6); translate([X2, 0]) circle(r = R2 - 2.6); }
}
// 軸
color(PIN) { pin(X1, 0, -9, 14, 3); pin(X2, 0, -9, 14, 3); }
// 機架（背板＋底座，撐兩根軸）
color(SLATE) layer(12, 4) difference() {
  union() { translate([-56, -34]) square([100, 6]); hull() { translate([X1, 0]) circle(r = 7); translate([X1 - 6, -30]) square([12, 1]); } hull() { translate([X2, 0]) circle(r = 7); translate([X2 - 6, -30]) square([12, 1]); } }
  translate([X1, 0]) circle(r = 3); translate([X2, 0]) circle(r = 3);
}
