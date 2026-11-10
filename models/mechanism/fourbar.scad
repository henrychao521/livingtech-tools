// 四連桿 Four-bar Linkage — 機架＋曲柄＋連接桿＋搖桿
// 2026-11 重畫：原本上連桿是一根水平方塊，兩端沒接到左右桿的頂點。
// 固定樞軸 A(-30,0)、D(30,0)（機架長 60）；曲柄 AB 長 25（圖示 70°）、連接桿 BC 長 45、搖桿 DC 長 35；
// B、C 由兩圓交點算出：B(-21.45, 23.49)、C(22.27, 34.14)。
include <_common.scad>

A = [-30, 0]; D = [30, 0]; B = [-21.45, 23.49]; Cc = [22.27, 34.14];
// 機架（固定桿＋兩個軸座）
color(SLATE) layer(8, 4) { translate([-40, -12]) square([80, 6]); for (p = [A, D]) hull() { translate(p) circle(r = 5); translate(p - [6, 12]) square([12, 1]); } }
// 曲柄（主動）、搖桿（從動）在同一層；連接桿在前一層
color(TEAL) layer(3, 4) link2d(A, B, 8);
color(TEAL) layer(3, 4) link2d(D, Cc, 8);
color(ORANGE) layer(-1.5, 3) link2d(B, Cc, 8);
// 銷
color(PIN) { for (p = [A, D]) pin(p[0], p[1], 0, 11, 2.5); for (p = [B, Cc]) pin(p[0], p[1], -4, 6, 2.5); }
