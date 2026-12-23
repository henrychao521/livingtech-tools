"""簡單機械：槓桿（教室示範用槓桿組，平衡狀態）。
尺寸：
- 槓桿板 600 × 50 × 15 mm 木板，上面每 50 mm 刻一道刻度（示範槓桿常見值，估計）。
- 三角支點高 80 mm、底寬 90 mm，立在 400 × 120 × 18 mm 木底座上（常見值，估計）。
- 抗力端：1 kg 鐵砝碼（直徑 60 × 高 45 mm＋提把，鑄鐵密度 7.2 g/cm³ 推算），距支點 150 mm。
- 施力端：500 g 黃銅鉤碼（直徑 40 × 高 47 mm，黃銅密度 8.5 g/cm³ 推算），距支點 300 mm。
  1 kg × 150 mm ＝ 0.5 kg × 300 mm，槓桿原理平衡；支點偏向抗力端＝省力槓桿。
擺法：板長沿 X，正面（-Y）看到側面；支點在 x = 0。
"""
from common import *

m = Model("sm_lever", tol=0.05)
L, BW, BT = 600.0, 50.0, 15.0
FX = 0.0            # 支點位置
X0 = FX - 200.0     # 板左端（抗力端在左）
BASE_H = 18.0
FUL_H, FUL_W = 80.0, 90.0
TOP = BASE_H + FUL_H          # 支點頂（板底）

# 底座
base = Pos(0, 0, 0) * Box(400, 120, BASE_H, align=(Align.CENTER, Align.CENTER, Align.MIN))
base = safe_fillet(base, base.edges().group_by(Axis.Z)[-1], 3)
# 三角支點（頂端削平 4 mm 寬，讓木板有接觸面）
ful = slab([(-FUL_W / 2, BASE_H), (FUL_W / 2, BASE_H), (2, TOP), (-2, TOP)], 70, plane=Plane.XZ)
# 槓桿板＋刻度溝
board = Pos(X0 + L / 2, 0, TOP) * Box(L, BW, BT, align=(Align.CENTER, Align.CENTER, Align.MIN))
for i in range(13):
    x = X0 + i * 50
    if 0 < i < 12:
        board -= Pos(x, 0, TOP + BT) * Box(1.6, BW + 2, 2.4)
board -= Pos(FX, 0, TOP + BT) * Box(3.0, BW + 2, 4.0)   # 支點正上方刻深一點
board = safe_fillet(board, board.edges().filter_by(Axis.X), 1.5)

# 抗力：1 kg 鐵砝碼（帶提把）
LX = FX - 150
w1 = Pos(LX, 0, TOP + BT) * Cylinder(30, 45, align=(Align.CENTER, Align.CENTER, Align.MIN))
w1 = safe_fillet(w1, w1.edges().group_by(Axis.Z)[-1], 3)
w1h = Pos(LX, 0, TOP + BT + 45) * (Rot(90, 0, 0) * Torus(14, 3.5))
w1h -= Pos(LX, 0, TOP + BT + 45 - 20) * Box(40, 10, 40)
w1h = w1h + Pos(LX - 14, 0, TOP + BT + 43) * Cylinder(3.5, 6) + Pos(LX + 14, 0, TOP + BT + 43) * Cylinder(3.5, 6)

# 施力：500 g 黃銅鉤碼
EX = FX + 300
w2 = Pos(EX, 0, TOP + BT) * Cylinder(20, 47, align=(Align.CENTER, Align.CENTER, Align.MIN))
w2 = safe_fillet(w2, w2.edges().group_by(Axis.Z)[-1], 2)
hook_stem = Pos(EX, 0, TOP + BT + 47) * Cylinder(2.5, 14, align=(Align.CENTER, Align.CENTER, Align.MIN))
hook = Pos(EX + 7, 0, TOP + BT + 61) * (Rot(90, 0, 0) * Torus(7, 2.5))
hook -= Pos(EX + 7, 0, TOP + BT + 61 - 10) * Box(4, 10, 10, align=(Align.MAX, Align.CENTER, Align.CENTER))

m.add(base, "wood", "base")
m.add(ful, "red_plastic", "fulcrum")
m.add(board, "wood", "board")
m.add(w1 + w1h, "cast_iron", "load")
m.add(w2 + hook_stem + hook, "brass", "effort")

# ---- 拆解圖：由下往上沿組裝方向（+Z）拉開
m.part("base", "底座", "承載整組槓桿並加大底面積，讓槓桿操作時能穩穩立住不易傾倒。")
m.part("fulcrum", "支點", "撐住槓桿板讓它繞著此處轉動，頂端削平能讓木板放上去更穩定。", (0, 0, 70))
m.part("board", "槓桿板", "繞著支點轉動的木板，用來傳遞力量，上方刻度方便比較力臂長短。", (0, 0, 140))
m.part("load", "抗力砝碼", "放在短力臂端的重物，代表要被抬起的物體，上方提把方便拿取。", (0, 0, 220))
m.part("effort", "施力鉤碼", "放在長力臂端的配重，只需較小重量就能與另一端的重物達成平衡。", (0, 0, 220))

m.dim("board_length", L, "示範槓桿板常見值（估計）")
m.dim("load_arm", FX - LX, "抗力臂 150 mm（設計值）")
m.dim("effort_arm", EX - FX, "施力臂 300 mm（設計值）")
m.dim("fulcrum_height", FUL_H, "常見值（估計）")
m.export()
