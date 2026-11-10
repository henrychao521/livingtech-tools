// 夾具 Clamp — C 形夾（4 in／100 mm 開口）
// 2026-11 重畫：原本是方框「[」形、螺桿在框外，看不出 C 形夾。
// 形狀依常見 4 in 鍛造 C 形夾（開口約 100 mm、喉深約 60 mm）：工字斷面的 C 形框、
// 上臂端的螺紋座、穿過螺紋座往下旋的螺桿、桿端萬向壓腳、桿頂滑動 T 形手把；下臂端是固定砧座。
// 擺法：C 形開口朝 +X，螺桿沿 Z。
include <_common.scad>

T = 16;          // 框厚（Y）
OPEN = 100;      // 開口（壓腳到砧座最大距離）
THROAT = 62;     // 喉深
SX = 64;         // 螺桿 X 位置

module c_outline() {
  difference() {
    // 外形：左側大圓角
    hull() {
      translate([22, 22]) circle(r = 22);
      translate([22, 138]) circle(r = 22);
      translate([SX + 10, 0]) square([1, 16]);
      translate([SX + 10, 144]) square([1, 16]);
    }
    // 內側開口：喉深 THROAT
    hull() {
      translate([30, 36]) circle(r = 14);
      translate([30, 124]) circle(r = 14);
      translate([SX + 20, 22]) square([1, 116]);
    }
  }
}

// 框（工字斷面：兩側各挖淺槽留下外緣與中間腹板）
color([0.16, 0.32, 0.62])
  difference() {
    rotate([90, 0, 0]) linear_extrude(height = T, center = true) c_outline();
    for (s = [-1, 1])
      translate([0, s * (T / 2 - 2), 0])
        rotate([90, 0, 0]) linear_extrude(height = 4.2, center = true)
          offset(delta = -4) c_outline();
  }
// 上臂端的螺紋座（套筒）
color([0.16, 0.32, 0.62])
  difference() {
    translate([SX, 0, 136]) cylinder(h = 30, r = 10);
    translate([SX, 0, 130]) cylinder(h = 40, r = 6.5);
  }
// 下臂端的固定砧座
color([0.16, 0.32, 0.62])
  translate([SX, 0, 16]) cylinder(h = 6, r = 10);

// 螺桿（Ø12，螺紋用一圈圈淺環示意）
color([0.72, 0.72, 0.74]) {
  translate([SX, 0, 34]) cylinder(h = 150, r = 6);
  for (i = [0:24]) translate([SX, 0, 40 + i * 5.6]) cylinder(h = 1.2, r = 6.6, center = true);
}
// 萬向壓腳（球頭＋圓盤）
color([0.55, 0.55, 0.57]) {
  translate([SX, 0, 32]) sphere(r = 6);
  translate([SX, 0, 22 + 6 + 2]) cylinder(h = 4, r = 11);
}
// 桿頂 T 形滑動手把（沿 Y 穿過桿頭）
color([0.72, 0.72, 0.74]) {
  translate([SX, 0, 184]) sphere(r = 8);
  translate([SX, 0, 184]) rotate([90, 0, 0]) cylinder(h = 84, r = 3.5, center = true);
  for (s = [-1, 1]) translate([SX, s * 42, 184]) sphere(r = 5);
}
