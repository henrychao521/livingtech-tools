// Arduino UNO R3 — 依官方尺寸（與網頁 3D 模型 models/tool-glb/microcontroller.py 同一份數據）
// 2026-11 重畫：原本藍色板、公排針朝上，不像 UNO。
// 外框 68.58 × 53.34 mm、板厚 1.6、4 個 Ø3.2 安裝孔：Arduino A000066 datasheet §5.4；
// 排針（母座）沿 0.1 in 格點，上緣 10＋8 腳（D7/D8 之間 0.16 in 間隙）、下緣電源 8 腳＋類比 6 腳；
// USB-B 母座凸出板緣 6.35 mm、DC 電源座、ATmega328P（DIP-28）裝在 IC 腳座上。
// 擺法：元件面朝上，USB 與電源座朝 -X；原點在板子左下角。
$fn = 32;
IN = 25.4; T = 1.6;
PCB = [0.00, 0.50, 0.55];
BLK = [0.10, 0.10, 0.11];
MET = [0.78, 0.79, 0.81];

color(PCB) difference() {
  linear_extrude(height = T) polygon([[0, 0], [66.04, 0], [68.58, 2.54], [68.58, 40.64], [66.04, 43.18], [66.04, 50.80], [63.5, 53.34], [0, 53.34]]);
  for (p = [[0.55, 0.1], [0.6, 2.0], [2.6, 0.3], [2.6, 1.4]]) translate([p[0] * IN, p[1] * IN, -1]) cylinder(h = 5, d = 3.2);
}
// 母排針（黑色塑膠座，頂面一排方孔）
module female(x0, y, n) {
  color(BLK) difference() {
    translate([x0 - 1.27, y - 1.27, T]) cube([n * 2.54, 2.54, 8.5]);
    for (i = [0:n - 1]) translate([x0 + i * 2.54 - 0.5, y - 0.5, T + 6]) cube([1, 1, 4]);
  }
}
female(0.84 * IN, 2.0 * IN, 10); female(1.90 * IN, 2.0 * IN, 8);
female(0.90 * IN, 0.1 * IN, 8);  female(2.00 * IN, 0.1 * IN, 6);
// USB-B 母座
color(MET) difference() { translate([-6.35, 32.1, T]) cube([16, 12, 10.9]); translate([-7, 34.1, T + 1.8]) cube([5, 8, 7.2]); }
// DC 電源座
color(BLK) difference() { translate([-1.8, 3.1, T]) cube([13.7, 9, 11]); translate([-3, 7.62, T + 6.5]) rotate([0, 90, 0]) cylinder(h = 8, r = 3.2); }
// ATmega328P DIP-28 ＋ 腳座
color(BLK) translate([29, 10.4, T]) cube([36, 10.2, 3]);
color([0.06, 0.06, 0.07]) translate([29.65, 11.8, T + 3]) cube([34.7, 7.4, 3.4]);
color(MET) for (i = [0:13]) for (s = [-1, 1]) translate([47 - 6.5 * 2.54 + i * 2.54 - 0.25, 15.5 + s * 3.95 - 0.3, T + 3]) cube([0.5, 0.6, 2]);
// 16 MHz 石英、重置鈕、ICSP、兩顆電解電容
color(MET) hull() for (dx = [-3.3, 3.3]) translate([32 + dx, 30, T]) cylinder(h = 3.6, r = 2.3);
color(MET) translate([3.5, 46, T]) cube([6, 6, 3.5]);
color(BLK) translate([6.5, 49, T + 3.5]) cylinder(h = 1.5, r = 1.7);
color(BLK) translate([61.5, 23.2, T]) cube([5.08, 7.62, 2.5]);
color([0.85, 0.68, 0.35]) for (i = [0:1]) for (j = [0:2]) translate([62.7 + i * 2.54, 24.5 + j * 2.54, T + 2.5]) cylinder(h = 6, r = 0.35);
color(MET) for (p = [[24, 9], [24, 16.5]]) translate([p[0], p[1], T]) cylinder(h = 5.4, r = 3.15);
// LED（ON、L、TX、RX）
color([0.1, 0.85, 0.3]) for (p = [[47.5, 31], [24, 44], [24, 40.5], [24, 38.5]]) translate([p[0] - 0.8, p[1] - 0.4, T]) cube([1.6, 0.8, 0.6]);
