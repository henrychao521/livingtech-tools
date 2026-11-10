// 軸4：夾爪（兩指夾具）
include <_common.scad>

// 夾爪基座
color([0.40, 0.40, 0.43])
  translate([-12, -8, 0]) cube([24, 16, 16]);

// 腕關節圓柱
color([0.35, 0.35, 0.38])
  translate([0, 0, -12]) rotate([90, 0, 0]) cylinder(h = 16, r = 8, center = true);

// 左夾爪
color([0.50, 0.52, 0.55])
  translate([-20, -4, 10]) {
    cube([8, 8, 35]);
    // 爪尖（斜切）
    translate([0, 0, 35]) rotate([0, -15, 0]) cube([8, 8, 18]);
  }

// 右夾爪（對稱）
color([0.50, 0.52, 0.55])
  translate([12, -4, 10]) {
    cube([8, 8, 35]);
    translate([8, 0, 35]) rotate([0, 15, 0]) translate([-8, 0, 0]) cube([8, 8, 18]);
  }

// 夾爪內側橡膠墊（防滑）
color([0.15, 0.15, 0.15]) {
  translate([-12, -2, 12]) cube([2, 4, 30]);
  translate([10, -2, 12]) cube([2, 4, 30]);
}

// 夾爪樞軸銷（2026-11 補：夾爪靠這兩根銷開合，原本沒畫）
color([0.80, 0.80, 0.82])
  for (x = [-16, 16]) translate([x, 0, 14]) rotate([90, 0, 0]) cylinder(h = 12, r = 2.2, center = true);

// 針筒（夾爪控制）：2026-11 修正——原本與基座隔 0.5 mm 懸空，改成嵌進基座背面 0.3 mm（避免切線接觸的非流形 STL）並加固定夾
color([0.70, 0.78, 0.85, 0.75])
  translate([0, 13.2, 0]) cylinder(h = 28, r = 5.5);
color([0.60, 0.60, 0.65])
  translate([0, 13.2, 28]) cylinder(h = 12, r = 2);
color([0.40, 0.40, 0.43])
  translate([-7, 8, 4]) cube([14, 2, 8]);

// 連桿（連接針筒和夾爪）
color([0.55, 0.56, 0.58]) {
  translate([-10, 6, 16]) rotate([30, 0, 30]) cube([3, 3, 18]);
  translate([7, 6, 16]) rotate([30, 0, -30]) cube([3, 3, 18]);
}
