// BBC micro:bit V2 — 依官方尺寸（與網頁 3D 模型 models/tool-glb/microbit.py 同一份數據）
// 2026-11 重畫：原本紅色板、黃色圓點，顏色與形狀都不對。
// 板 51.60 × 42.00 mm、厚 1.6（tech.microbit.org/hardware）：黑色板；
// 正面 5×5 紅色 LED、A／B 兩顆按鍵、金色觸控標誌；下緣金手指＋5 個大孔（0、1、2、3V、GND）；
// 背面 Micro-USB、重置鍵、JST 電池座、處理器、喇叭。大孔間距等示意值依官方實物照比例量得。
// 擺法：LED 面朝上，金手指朝 -Y；原點在板子中心。
$fn = 32;
L = 51.6; W = 42; T = 1.6;
BLK = [0.10, 0.10, 0.11]; GOLD = [0.85, 0.68, 0.35]; MET = [0.78, 0.79, 0.81];
HX = [-22, -11, 0, 11, 22]; HY = -W / 2 + 6.5;

color(BLK) difference() {
  hull() {
    for (s = [-1, 1]) translate([s * (L / 2 - 3), W / 2 - 3, 0]) cylinder(h = T, r = 3);
    translate([-L / 2, -W / 2, 0]) cube([L, 1, T]);
  }
  for (x = HX) translate([x, HY, -1]) cylinder(h = 5, r = 2);
}
// 金手指（正反兩面）：大孔金環＋往板緣的寬條、中間細條
for (z = [T, -0.06]) color(GOLD) difference() {
  union() {
    for (x = HX) { translate([x, HY, z]) cylinder(h = 0.06, r = 2.9); translate([x - 2.3, -W / 2, z]) cube([4.6, 6.5, 0.06]); }
    for (i = [0:36]) translate([(i - 18) * 1.27 - 0.4, -W / 2, z]) cube([0.8, 4.2, 0.06]);
  }
  for (x = HX) translate([x, HY, -1]) cylinder(h = 5, r = 2);
}
// 5×5 LED（紅）
color([0.80, 0.12, 0.10]) for (i = [0:4]) for (j = [0:4]) translate([(i - 2) * 4.4 - 0.45, 2.5 + (j - 2) * 4.4 - 0.85, T]) cube([0.9, 1.7, 0.6]);
// A、B 按鍵
for (s = [-1, 1]) { color(MET) translate([s * 19 - 3, -0.5, T]) cube([6, 6, 1.5]); color([0.06, 0.06, 0.06]) translate([s * 19, 2.5, T + 1.5]) cylinder(h = 1.4, r = 1.8); }
// 觸控標誌（金色跑道形外框＋兩點）
color(GOLD) translate([0, 15.5, T]) {
  difference() { hull() for (s = [-1, 1]) translate([s * 2, 0, 0]) cylinder(h = 0.06, r = 2.6); hull() for (s = [-1, 1]) translate([s * 2, 0, -0.1]) cylinder(h = 0.3, r = 1.7); }
  for (s = [-1, 1]) translate([s * 2, 0, 0]) cylinder(h = 0.06, r = 0.85);
}
// 背面元件
color(MET) translate([-0.6 - 3.75, W / 2 - 4.2, -2.6]) cube([7.5, 5, 2.6]);
color(MET) translate([-9.3 - 3, W / 2 - 6.6, -1.5]) cube([6, 6, 1.5]);
color([0.93, 0.90, 0.80]) translate([-18.6 - 3, W / 2 - 5.3, -5]) cube([6, 4.6, 5]);
color([0.06, 0.06, 0.07]) { translate([14.3, 4.8, -0.85]) rotate(45) translate([-3.5, -3.5, 0]) cube([7, 7, 0.85]); translate([-14.9, 4.1, -0.85]) rotate(45) translate([-2.5, -2.5, 0]) cube([5, 5, 0.85]); }
color([0.06, 0.06, 0.06]) translate([0, 1.2, -2.6]) rotate(45) translate([-4.5, -4.5, 0]) cube([9, 9, 2.6]);
