// 手鋸 Saw — 西式手板鋸（木柄＋錐形鋸板）
// 2026-11 重畫：原本鋸柄是六角形環。依常見西式手板鋸：鋸板從鋸跟往鋸尖漸窄（背線斜直）、
// 下緣一排鋸齒（推切：齒的陡邊朝鋸尖）、鋸跟裝封閉式手槍型木柄（有握孔、上下兩個角、3 顆黃銅鉚釘）。
// 實物鋸板約 500 mm；此處縮成 260 mm，鋸齒放大成 6 mm 齒距，縮圖上才看得出齒形與方向。
// 擺法：鋸板在 XZ 平面，鋸尖朝 -X，鋸齒朝下（-Z）。
include <_common.scad>

BL = 260; TOE = 42; HEEL = 72; P = 6; TOOTH = 4.5; TB = 0.9;

// 鋸板（含齒）
color([0.78, 0.79, 0.81])
  rotate([90, 0, 0]) linear_extrude(height = TB, center = true)
    union() {
      polygon([[0, 0], [BL + 10, 0], [BL + 10, HEEL], [0, TOE]]);
      for (i = [0:floor(BL / P) - 1])
        translate([i * P, 0]) polygon([[0, 0], [P, 0], [0.6, -TOOTH]]);   // 陡邊在鋸尖側（-X）
    }
// 手槍型握把（兩側夾住鋸板，總厚 22）
module handle2d() {
  offset(r = 4) offset(delta = -4)
    difference() {
      polygon([[BL - 6, -4], [BL - 6, HEEL + 10], [BL + 24, HEEL + 20], [BL + 52, HEEL + 14],
               [BL + 66, HEEL - 6], [BL + 70, 34], [BL + 66, 10], [BL + 76, -14], [BL + 54, -16],
               [BL + 24, -12]]);
      translate([BL + 40, 32]) rotate(-12) scale([0.55, 1]) circle(r = 26, $fn = 48);
    }
}
color([0.62, 0.36, 0.17])
  rotate([90, 0, 0]) linear_extrude(height = 22, center = true) handle2d();
// 黃銅鉚釘（兩側各 3 顆）
color([0.85, 0.68, 0.30])
  for (p = [[BL + 4, 8], [BL + 4, HEEL - 2], [BL + 18, HEEL / 2 + 6]])
    translate([p[0], 0, p[1]]) rotate([90, 0, 0]) cylinder(h = 24, r = 3.2, center = true, $fn = 32);
