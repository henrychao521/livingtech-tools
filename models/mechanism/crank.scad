// 曲柄滑塊 Crank-Slider — 曲柄盤＋連桿＋滑塊＋上下導軌
// 2026-11 重畫：原本連桿兩端沒有接到曲柄銷與滑塊（中間斷開一段）。
// 曲柄半徑 15、連桿長 50；圖示曲柄轉到 60°：曲柄銷 (-22.5, 13.0)，滑塊銷 x = 25.8（由幾何算出）。
include <_common.scad>

C = [-30, 0]; R = 15; L = 50; A = 60;
P = C + R * [cos(A), sin(A)];
S = [P[0] + sqrt(L * L - P[1] * P[1]), 0];
// 機架：背板＋曲柄軸座
color(SLATE) layer(10, 4) difference() { union() { translate([-52, -24]) square([116, 6]); translate([-36, -24]) square([12, 24]); translate([-30, 0]) circle(r = 7); } translate(C) circle(r = 4); }
// 上下導軌（固定在背板上，夾住滑塊）
color(SLATE) layer(4, 8) { translate([4, 8]) square([58, 4]); translate([4, -12]) square([58, 4]); }
color(SLATE) layer(9, 2) { translate([4, -18]) square([4, 30]); translate([58, -18]) square([4, 30]); }
// 曲柄盤（主動）
color(TEAL) translate([C[0], 0, C[1]]) layer(4, 6) difference() { circle(r = 20); circle(r = 4); }
color(PIN) pin(C[0], C[1], -2, 12, 4);
// 連桿
color(ORANGE) layer(-2.5, 4) link2d(P, S, 9, 2.6);
// 滑塊（在導軌之間）
color([0.96, 0.68, 0.32]) layer(4, 8) translate(S - [8, 8]) square([16, 16]);
// 曲柄銷、滑塊銷
color(PIN) { pin(P[0], P[1], -5.5, 4, 2.5); pin(S[0], S[1], -5.5, 4, 2.5); }
