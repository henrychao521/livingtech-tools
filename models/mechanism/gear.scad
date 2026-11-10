// 齒輪組 Gear Pair — 兩個嚙合的漸開線正齒輪
// 2026-11 重畫：原本齒形是梯形、兩輪「齒根圓」相切，齒互相穿透。
// 改成模數 2.4、壓力角 20° 的漸開線齒：大輪 24 齒（節圓 R28.8）、小輪 12 齒（節圓 R14.4），
// 中心距＝兩節圓半徑和 43.2；小輪轉半齒（15°）讓齒對進大輪齒槽。齒數比 2:1。
include <_common.scad>

M = 2.4; N1 = 24; N2 = 12; T = 8;
R1 = M * N1 / 2; R2 = M * N2 / 2;
X1 = -R1; X2 = R2;          // 兩節圓在原點相切（嚙合點）
// 大輪（主動，減重孔 4 個）
color(TEAL) translate([X1, 0, 0]) layer(0, T)
  difference() { gear2d(N1, M, 4); for (a = [45:90:315]) rotate(a) translate([R1 * 0.55, 0]) circle(r = 5.5); }
color(TEAL) translate([X1, 0, 0]) layer(0, T + 4) difference() { circle(r = 8); circle(r = 4); }
// 小輪（從動）
color(ORANGE) translate([X2, 0, 0]) layer(0, T) rotate(180 / N2) gear2d(N2, M, 3);
color(ORANGE) translate([X2, 0, 0]) layer(0, T + 4) difference() { circle(r = 6); circle(r = 3); }
// 軸
color(PIN) { pin(X1, 0, -12, 12, 4); pin(X2, 0, -12, 12, 3); }
