"""簡單機械：定滑輪（實驗架吊滑輪，繩子繞過輪槽，一端吊重物、一端拉把手）。
尺寸：
- 滑輪：外徑 80 mm、輪寬 20 mm、半圓輪槽半徑 4 mm（槽底直徑 72 mm），軸徑 8 mm
  （教學用單滑輪常見值，估計；與理化實驗器材行「單滑輪 φ75～80 mm」相近）。
- 吊架：鋼板 U 形叉架（板厚 3 mm）＋吊桿，掛在木製門型實驗架橫樑下。
- 實驗架：底座 400 × 160 × 20 mm、立柱 40 × 40 × 560 mm、橫樑 400 × 40 × 40 mm（估計）。
- 繩徑 6 mm；繩子圍著輪槽半圈（中心半徑 39 mm），兩側垂下。
- 抗力端：1 kg 鉤碼（直徑 50 × 高 60 mm，黃銅密度推算）；施力端：T 形拉把。
擺法：滑輪軸沿 Y，正面（-Y）看得到輪面與繩子繞法。
"""
from common import *

m = Model("sm_pulley", tol=0.05)
R_OUT, WID, R_GROOVE = 40.0, 20.0, 4.0
R_ROPE = 3.0
RC = R_OUT - R_GROOVE + R_ROPE           # 繩中心半徑 = 39（繩圓心距槽圓心 1 mm，1＋3＝4 與槽面內切，貼在槽底）
FRAME_H = 600.0
BEAM_BOT = FRAME_H - 40
AX_Z = BEAM_BOT - 90.0                    # 滑輪軸高度

# 門型實驗架
base = Box(400, 160, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))
base = safe_fillet(base, base.edges().group_by(Axis.Z)[-1], 3)
posts = [Pos(sx * 180, 0, 20) * Box(40, 40, FRAME_H - 20 - 40, align=(Align.CENTER, Align.CENTER, Align.MIN)) for sx in (-1, 1)]
beam = Pos(0, 0, BEAM_BOT) * Box(400, 40, 40, align=(Align.CENTER, Align.CENTER, Align.MIN))
frame = base + posts[0] + posts[1] + beam

# 滑輪
wheel = Pos(0, 0, AX_Z) * (Rot(90, 0, 0) * Cylinder(R_OUT, WID))
wheel -= Pos(0, 0, AX_Z) * (Rot(90, 0, 0) * Torus(R_OUT, R_GROOVE))
# 輪轂凹面（兩側各凹 3 mm，露出輪轂）
for sy in (-1, 1):
    ring = Pos(0, sy * (WID / 2 - 1.5), AX_Z) * (Rot(90, 0, 0) * Cylinder(R_OUT - R_GROOVE - 5, 3.2))
    ring -= Pos(0, sy * (WID / 2 - 1.5), AX_Z) * (Rot(90, 0, 0) * Cylinder(10, 3.4))
    wheel -= ring
axle = Pos(0, 0, AX_Z) * (Rot(90, 0, 0) * Cylinder(4, 34))
nuts = [Pos(0, sy * 15.75, AX_Z) * (Rot(90, 0, 0) * extrude(RegularPolygon(7, 6), amount=1.25, both=True)) for sy in (-1, 1)]

# U 形叉架：兩片側板（在輪兩側，留 1.5 mm 間隙）＋上方連接塊＋吊桿
PLATE_Y = WID / 2 + 1.5 + 1.5
plates = None
for sy in (-1, 1):
    p = Pos(0, sy * PLATE_Y, 0) * slab([(-12, AX_Z), (12, AX_Z), (12, AX_Z + 55), (-12, AX_Z + 55)], 3, plane=Plane.XZ)
    p += Pos(0, sy * PLATE_Y, AX_Z) * (Rot(90, 0, 0) * Cylinder(12, 3))
    plates = p if plates is None else plates + p
yoke = Pos(0, 0, AX_Z + 55) * Box(24, 2 * PLATE_Y + 3, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
rod = Pos(0, 0, AX_Z + 63) * Cylinder(5, BEAM_BOT - AX_Z - 63, align=(Align.CENTER, Align.CENTER, Align.MIN))
washer = Pos(0, 0, BEAM_BOT - 3) * Cylinder(12, 3, align=(Align.CENTER, Align.CENTER, Align.MIN))

# 繩：上半圈在輪槽裡＋兩條垂直段
arc = Pos(0, 0, AX_Z) * (Rot(90, 0, 0) * Torus(RC, R_ROPE))
arc -= Pos(0, 0, AX_Z) * Box(2 * RC + 20, 20, 2 * RC + 20, align=(Align.CENTER, Align.CENTER, Align.MAX))
LOAD_TOP = 150.0       # 鉤碼頂（含鉤）
HANDLE_Z = 260.0
rope_l = Pos(-RC, 0, LOAD_TOP) * Cylinder(R_ROPE, AX_Z - LOAD_TOP, align=(Align.CENTER, Align.CENTER, Align.MIN))
rope_r = Pos(RC, 0, HANDLE_Z) * Cylinder(R_ROPE, AX_Z - HANDLE_Z, align=(Align.CENTER, Align.CENTER, Align.MIN))
rope = arc + rope_l + rope_r

# 抗力：1 kg 鉤碼，繩端打結在鉤環上
mass = Pos(-RC, 0, LOAD_TOP - 20 - 60) * Cylinder(25, 60, align=(Align.CENTER, Align.CENTER, Align.MIN))
mass = safe_fillet(mass, mass.edges(), 2.5)
stem = Pos(-RC, 0, LOAD_TOP - 20) * Cylinder(3, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
eye = Pos(-RC, 0, LOAD_TOP - 6) * (Rot(90, 0, 0) * Torus(6, 2.2))
knot = Pos(-RC, 0, LOAD_TOP + 2) * Sphere(5)

# 施力：T 形拉把（紅色握把）
grip = Pos(RC, 0, HANDLE_Z - 14) * (Rot(0, 90, 0) * Cylinder(10, 90))
grip = safe_fillet(grip, grip.edges(), 3)
grip_stem = Pos(RC, 0, HANDLE_Z - 8) * Cylinder(4, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))

m.add(frame, "wood", "frame")
m.add(wheel, "gray_plastic", "wheel")
m.add(axle + nuts[0] + nuts[1], "steel", "axle")
m.add(plates + yoke + rod + washer, "dark_steel", "yoke")
m.add(rope + knot, "sandpaper", "rope")
m.add(mass + stem + eye, "brass", "load")
m.add(grip, "red_handle", "handle", part="handle")
m.add(grip_stem, "steel", "handle_stem", part="handle")

# ---- 拆解圖：實驗架為基準，吊架、滑輪、滑輪軸沿 -Y 軸向拉開，繩子與兩端掛件再往 -Y／-Z 分離
m.part("frame", "實驗架", "穩穩撐起滑輪和吊掛的重物，讓實驗時滑輪不會跟著亂動。")
m.part("yoke", "吊架", "固定在橫梁下面並夾住滑輪兩側，讓滑輪能掛在半空中轉動。", (0, -110, -40))
m.part("wheel", "滑輪", "外圍有一圈凹槽可以卡住繩子，轉動時減少摩擦，讓拉繩更順。", (0, -175, -40))
m.part("axle", "滑輪軸與螺帽", "穿過吊架和滑輪中心把兩者連在一起，兩端的螺帽鎖緊避免脫落。", (0, -235, -40))
m.part("rope", "繩子", "繞過滑輪凹槽連接重物和拉把，把拉下的力量傳到另一端把重物拉高。", (0, -310, 0))
m.part("load", "鉤碼", "掛在繩子一端的重物，用來提供拉力測試需要的重量，上方有吊環方便綁繩。", (0, -310, -50))
m.part("handle", "拉把", "綁在繩子的施力端，用手握著往下拉比較好施力，手也比較不會被繩子勒痛。", (0, -310, -55))

m.dim("wheel_od", 2 * R_OUT, "教學用單滑輪常見值（估計）")
m.dim("groove_root_dia", 2 * (R_OUT - R_GROOVE), "同上")
m.dim("rope_dia", 2 * R_ROPE, "常見值（估計）")
m.dim("frame_height", FRAME_H, "實驗架（估計）")
m.export()
