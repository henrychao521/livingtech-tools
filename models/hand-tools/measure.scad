// 量測 Measuring — 捲尺（5 m）
// 2026-11 重畫：原本是黃色方塊，看不出捲尺。依常見 5 m × 19 mm 捲尺（Stanley PowerLock 33-158 類，
// 殼約 75 × 75 × 40 mm）：大圓角殼、側面圓形殼蓋、正面下方出尺口、頂部前方鎖定鈕、側面皮帶夾；
// 尺帶從殼底平貼桌面伸出，末端鉤頭向下彎成 L 形。
// 擺法：出尺口朝 -X，殼側面（Y）是寬 40 mm 的方向。
include <_common.scad>

S = 75; D = 40; RR = 24;

module case_profile() {
  // 前下角（出尺口那一角）方的，其餘三角大圓角
  hull() {
    translate([-S / 2, 0]) square([1, 1]);
    translate([S / 2 - RR, RR]) circle(r = RR);
    translate([S / 2 - RR, S - RR]) circle(r = RR);
    translate([-S / 2 + RR, S - RR]) circle(r = RR);
  }
}
// 殼體（黃）
color([0.98, 0.78, 0.10])
  rotate([90, 0, 0]) linear_extrude(height = D, center = true) case_profile();
// 側面黑色橡膠包覆（前後兩側）
color([0.12, 0.12, 0.13])
  for (s = [-1, 1]) translate([0, s * (D / 2 + 0.6), 0])
    rotate([90, 0, 0]) linear_extrude(height = 1.2, center = true) offset(delta = -2) case_profile();
// 側面圓形殼蓋（鍍鉻）
color([0.78, 0.79, 0.81])
  for (s = [-1, 1]) translate([3, s * (D / 2 + 1.2), 38]) rotate([90, 0, 0]) cylinder(h = 1.2, r = 24, center = true, $fn = 64);
// 皮帶夾（+Y 側）
color([0.70, 0.71, 0.73])
  translate([8, D / 2 + 2.4, 18]) cube([10, 1.5, 50]);
// 鎖定鈕（頂部前方）
color([0.15, 0.15, 0.16])
  translate([-S / 2 + 6, -6, S - 14]) rotate([0, -35, 0]) cube([14, 12, 8]);
// 出尺口（深色開口）
color([0.10, 0.10, 0.10])
  translate([-S / 2 - 0.5, -12, 1]) cube([3, 24, 6]);
// 尺帶（黃色鋼帶，寬 19、伸出 70 mm）
color([0.99, 0.86, 0.18])
  translate([-S / 2 - 70, -9.5, 0]) cube([72, 19, 0.8]);
// 刻度
color([0.10, 0.10, 0.10])
  for (i = [0:34]) translate([-S / 2 - 68 + i * 2, -9.5, 0.8]) cube([0.4, (i % 5 == 0) ? 9 : 5, 0.2]);
color([0.80, 0.10, 0.10])
  for (i = [0:3]) translate([-S / 2 - 66 + i * 20, 2, 0.8]) cube([3, 4, 0.2]);
// 鉤頭（L 形，往下勾）
color([0.62, 0.63, 0.66]) {
  translate([-S / 2 - 72, -11, -7]) cube([1.2, 22, 8]);
  translate([-S / 2 - 72, -11, 0.8]) cube([6, 22, 1]);
}
