// 棘輪 Ratchet — 單向鋸齒棘輪＋掣子（棘爪）＋彈簧
// 2026-11 重畫：原本齒是對稱的、掣子浮在一旁沒卡進齒。
// 棘輪 16 齒：每齒一面是徑向的「止動面」、一面是斜坡；掣子尖端頂住止動面。
// 棘輪逆時針轉（從正面看）時斜坡把掣子抬起滑過；想順時針轉時止動面推掣子朝樞軸方向，被卡死——只能單向轉。
include <_common.scad>

N = 16; RT = 26; RR = 20; T = 6;
module wheel2d() {
  difference() {
    polygon([for (i = [0:N - 1]) let(a = 90 + i * 360 / N) each [polar(RR, a), polar(RT, a), polar(RR + 0.6, a + 360 / N - 1)]]);
    circle(r = 4);
  }
}
PV = [20, 34];   // 掣子樞軸
module pawl2d() {
  difference() {
    hull() {
      translate(PV) circle(r = 4.5);
      polygon([[0.25, 21.0], [0.25, 25.2], [3.0, 26.6], [3.0, 21.6]]);
    }
    translate(PV) circle(r = 2);
  }
}
// 機架（背板：撐住棘輪軸與掣子樞軸）
color(SLATE) layer(8, 4) hull() { circle(r = 12); translate(PV) circle(r = 7); translate([-8, -32]) square([16, 2]); }
color(SLATE) layer(8, 4) translate([-34, -34]) square([68, 6]);
// 棘輪（主動）
color(TEAL) layer(0, T) wheel2d();
// 掣子（與棘輪同一層，尖端貼住止動面）
color([0.86, 0.15, 0.15]) layer(0, T) pawl2d();
// 軸、樞軸銷
color(PIN) { pin(0, 0, -8, 10, 4); pin(PV[0], PV[1], -6, 10, 2); }
// 片彈簧：從機架壓在掣子背上
color([0.55, 0.55, 0.58]) layer(-1, 3) polygon([[30, 44], [32, 42], [9, 27.6], [8.2, 28.8]]);
color(SLATE) layer(4, 6) translate([29, 41]) square([6, 6]);
// 方向標示箭頭（可以轉的方向：逆時針，畫在棘輪左側、前方薄片）
color([0.95, 0.80, 0.20]) layer(-4, 1) {
  intersection() {
    difference() { circle(r = 34); circle(r = 31); }
    polygon([[0, 0], polar(80, 125), polar(80, 180), polar(80, 230)]);
  }
  polygon([polar(29, 230), polar(36, 230), polar(32.5, 230) + 7 * [cos(320), sin(320)]]);
}
