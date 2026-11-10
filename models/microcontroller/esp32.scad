// ESP32-DevKitC V4 — 依官方尺寸（與網頁 3D 模型 models/tool-glb/esp32.py 同一份數據）
// 2026-11 重畫：原本深藍板、排針朝上像柵欄。
// 板 54.4 × 27.9 mm：Espressif ESP32-DevKitC V4 Getting Started Guide（Board Dimensions）；
// J2／J3 各 19 腳、腳距 2.54、兩排相距 25.4 mm，排針朝下（插麵包板）；
// ESP32-WROOM-32 模組 18 × 25.5 × 3.1 mm（屏蔽罩＋PCB 天線）：ESP32-WROOM-32 Datasheet。
// 擺法：元件面朝上，天線端朝 +X、Micro-USB 朝 -X；原點在板子中心。
$fn = 24;
L = 54.4; W = 27.9; T = 1.6; P = 2.54; ROW = 25.4;
BLK = [0.10, 0.10, 0.11]; MET = [0.78, 0.79, 0.81]; GOLD = [0.85, 0.68, 0.35];

color(BLK) translate([-L / 2, -W / 2, 0]) cube([L, W, T]);
// 排針：板下黑色塑膠座＋往下的鍍金腳，板面露出焊點
for (s = [-1, 1]) {
  color([0.05, 0.05, 0.05]) translate([-19 * P / 2, s * ROW / 2 - P / 2, -2.5]) cube([19 * P, P, 2.5]);
  color(GOLD) for (i = [0:18]) {
    translate([(i - 9) * P - 0.32, s * ROW / 2 - 0.32, -8.5]) cube([0.64, 0.64, 6]);
    translate([(i - 9) * P, s * ROW / 2, T]) cylinder(h = 0.6, r = 0.75);
  }
}
// WROOM-32 模組：載板＋屏蔽罩＋蛇形天線
MX = L / 2 - 25.5;
color([0.12, 0.12, 0.14]) translate([MX, -9, T]) cube([25.5, 18, 0.8]);
color(MET) translate([MX + 0.6, -8.3, T + 0.8]) cube([18, 16.6, 2.3]);
color(GOLD) translate([MX + 19.6, 0, T + 0.8]) for (k = [0:5]) {
  translate([0, -7 + k * 2.8, 0]) cube([4.3, 0.5, 0.05]);
  if (k < 5) translate([(k % 2 == 0) ? 3.8 : 0, -7 + k * 2.8, 0]) cube([0.5, 2.8, 0.05]);
}
// Micro-USB（凸出板緣 1 mm）、EN／BOOT 按鍵
color(MET) difference() { translate([-L / 2 - 1, -3.75, T]) cube([5, 7.5, 2.6]); translate([-L / 2 - 2, -3, T + 0.5]) cube([3, 6, 1.6]); }
for (s = [-1, 1]) {
  color(MET) translate([-L / 2 + 1.25, s * 7.8 - 3, T]) cube([3.5, 6, 1.6]);
  color([0.42, 0.44, 0.47]) translate([-L / 2 + 2.2, s * 7.8 - 1.5, T + 1.6]) cube([1.6, 3, 0.5]);
}
// CP2102N、AMS1117、電源 LED
color([0.06, 0.06, 0.07]) { translate([-14.5, -6, T]) cube([5, 5, 0.9]); translate([-14.75, 4.25, T]) cube([6.5, 3.5, 1.7]); }
color([0.85, 0.12, 0.10]) translate([-5.3, 8.1, T]) cube([1.6, 0.8, 0.6]);
