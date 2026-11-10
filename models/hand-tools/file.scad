// 銼刀 File — 平銼（8 in）＋木柄
// 2026-11 重畫：原本直立、銼身像梯子。改成平放：
// 銼身依 8 in（200 mm）平銼的常見尺寸：寬 20 mm、厚 5 mm，末段約 1/3 寬度與厚度漸縮到尖端；
// 頂面雙紋（上紋約 65°、下紋約 45° 兩組斜溝交叉）；莖部插入木柄，柄口有金屬箍。
// 擺法：銼身沿 +X，平面朝上（+Z）。
include <_common.scad>

L = 200; W = 20; TH = 5;

module blade_shape() {
  hull() {
    translate([0, -W / 2, -TH / 2]) cube([L * 0.66, W, TH]);
    translate([L - 1, -W * 0.27, -TH * 0.35]) cube([1, W * 0.54, TH * 0.7]);
  }
}
// 銼身＋雙紋
color([0.62, 0.63, 0.66])
  difference() {
    blade_shape();
    intersection() {
      translate([4, -W, TH / 2 - 0.5]) cube([L - 8, 2 * W, 2]);
      union() {
        for (i = [0:70]) translate([i * 3 - 20, 0, TH / 2]) rotate([0, 0, 65]) cube([0.8, 60, 1.2], center = true);
        for (i = [0:50]) translate([i * 4.2 - 20, 0, TH / 2]) rotate([0, 0, -45]) cube([0.6, 60, 0.8], center = true);
      }
    }
  }
// 肩部（銼身與莖部之間）
color([0.40, 0.40, 0.42])
  hull() {
    translate([0, -W / 2, -TH / 2]) cube([0.1, W, TH]);
    translate([-8, -4, -2.5]) cube([0.1, 8, 5]);
  }
// 金屬箍
color([0.70, 0.62, 0.40])
  translate([-8, 0, 0]) rotate([0, -90, 0]) cylinder(h = 10, r = 11, $fn = 48);
// 木柄（中段略鼓、尾端收圓）
color([0.62, 0.36, 0.17])
  translate([-18, 0, 0]) rotate([0, -90, 0])
    rotate_extrude($fn = 48)
      polygon([[0, 0], [10.5, 0], [13, 30], [12.5, 70], [10, 92], [6, 98], [0, 99]]);
