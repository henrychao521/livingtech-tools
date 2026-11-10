// 凸輪 Cam — 盤形凸輪＋滾子從動件＋導套
// 2026-11 重畫：原本凸輪是平躺的圓盤、從動件立在盤面上，方向不對。
// 改成立在 XZ 平面的蛋形盤凸輪（基圓 R18、凸鼻），裝在沿 Y 的軸上；
// 從動件是垂直推桿，下端滾子貼著凸輪輪廓，上段穿過固定在機架上的導套，只能上下移動。
include <_common.scad>

T = 8;
module cam2d() { difference() { hull() { circle(r = 18); translate([0, 14]) circle(r = 8); } circle(r = 4); } }
// 機架背板＋底座
color(SLATE) layer(12, 4) difference() {
  union() { translate([-24, -30]) square([48, 8]); translate([-9, -30]) square([18, 34]); translate([-6, 0]) square([12, 70]); }
  circle(r = 4);
}
// 凸輪（主動，凸鼻朝上＝從動件在最高點）
color(TEAL) layer(0, T) cam2d();
color(TEAL) layer(6, 4) difference() { circle(r = 8); circle(r = 4); }
// 軸
color(PIN) pin(0, 0, -8, 16, 4);
// 從動件：滾子（R6，與凸鼻頂 z=22 留 0.3 mm，避免切點造成非流形 STL）＋推桿
color(ORANGE) layer(0, T - 2) difference() { translate([0, 28.3]) circle(r = 6); translate([0, 28.3]) circle(r = 2); }
color(ORANGE) layer(-6.5, 3) hull() { translate([0, 28.3]) circle(r = 4); translate([-3, 36]) square([6, 1]); }
color(ORANGE) layer(6.5, 3) hull() { translate([0, 28.3]) circle(r = 4); translate([-3, 36]) square([6, 1]); }
color(ORANGE) translate([-3, -8, 36]) cube([6, 16, 4]);
color(ORANGE) translate([-3, -3, 40]) cube([6, 6, 38]);
color(PIN) pin(0, 28.3, -8.5, 8.5, 2);
// 導套（固定在背板上，推桿穿過）
color(SLATE) difference() {
  translate([-8, -6, 54]) cube([16, 20, 10]);
  translate([-3.4, -3.4, 50]) cube([6.8, 6.8, 20]);
}
