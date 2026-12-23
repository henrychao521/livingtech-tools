"""簡單機械：楔子（劈柴楔打進木頭，兩斜面夾一刃，把木頭往兩側撐開）。
尺寸：
- 劈柴楔：長 200 mm、刃寬 60 mm、背厚 40 mm（兩斜面夾角約 11.4°，理想機械利益＝長÷背厚＝5）
  （鋼製劈柴楔常見值，估計；市售約 2～2.5 kg，長 20～23 cm）。打入木頭 110 mm。
- 木頭：直徑 252 mm（含樹皮 6 mm）、高 280 mm 的木樁（估計）；楔子撐出 V 形裂口貫穿整個木頭，
  刃尖下方再有一道漸細的裂縫。
擺法：楔子刃線沿 Y、尖端朝下；正面（-Y）看得到三角形的楔形斷面與裂口。
"""
from common import *

m = Model("sm_wedge", tol=0.05)
LW, BW, TW = 200.0, 40.0, 60.0       # 楔長、背厚、刃寬
R_LOG, BARK, H_LOG = 120.0, 6.0, 280.0
DEPTH = 110.0
Z_TIP = H_LOG - DEPTH
Z_BACK = Z_TIP + LW

# 劈柴楔：XZ 斷面為細長三角形，背面兩角倒角，沿 Y 擠出刃寬
wedge = slab([(0, Z_TIP), (BW / 2, Z_BACK - 4), (BW / 2 - 4, Z_BACK), (-BW / 2 + 4, Z_BACK), (-BW / 2, Z_BACK - 4)],
             TW, plane=Plane.XZ)
# 背面打擊痕（略為外翻的蘑菇頭）
mush = Pos(0, 0, Z_BACK) * Box(BW - 2, TW + 2, 3, align=(Align.CENTER, Align.CENTER, Align.MIN))
mush = safe_fillet(mush, mush.edges().group_by(Axis.Z)[-1], 1.2)

# 裂口：V 形（與楔子兩斜面同角度、往上延伸出木頭頂），貫穿整個直徑；刃尖下方再一道漸細裂縫
half = BW / 2 / (LW - 4)              # 每 mm 高度張開的半寬（與楔面同斜率）
top_half = (H_LOG + 20 - Z_TIP) * half
gap = slab([(0, Z_TIP), (top_half, H_LOG + 20), (-top_half, H_LOG + 20)], 2 * R_LOG + 40, plane=Plane.XZ)
crack = slab([(0, 40), (0.9, Z_TIP), (-0.9, Z_TIP)], 2 * R_LOG + 40, plane=Plane.XZ)
crack += slab([(-0.9, Z_TIP), (0.9, Z_TIP), (0.3, Z_TIP + 2), (-0.3, Z_TIP + 2)], 2 * R_LOG + 40, plane=Plane.XZ)

core = Cylinder(R_LOG, H_LOG, align=(Align.CENTER, Align.CENTER, Align.MIN))
# 年輪：頂面淺溝
for r in (25, 48, 70, 90, 108):
    ring = Pos(0, 0, H_LOG) * (Cylinder(r + 0.8, 1.6) - Cylinder(r - 0.8, 1.8))
    core -= ring
bark = Cylinder(R_LOG + BARK, H_LOG - 2, align=(Align.CENTER, Align.CENTER, Align.MIN)) - \
       Cylinder(R_LOG, H_LOG, align=(Align.CENTER, Align.CENTER, Align.MIN))
core = core - gap - crack
bark = bark - gap - crack

m.add(core, "wood", "log")
m.add(bark, "sandpaper", "bark")
m.add(wedge + mush, "cast_iron", "wedge")

# ---- 拆解圖：沿垂直軸（Z）拉開，劈柴楔往上拔出、樹皮往下套出
m.part("log", "木頭", "要劈開的木頭，受楔子兩側推力影響，從頂部一路向下裂開。")
m.part("bark", "樹皮", "包在木頭最外層的保護層，會跟著木頭一起被撐開。", (0, 0, -320))
m.part("wedge", "劈柴楔", "兩個斜面夾出尖刃，敲打頂端把向下的力轉成兩側推力，撐開木頭。", (0, 0, 160))

m.dim("wedge_length", LW, "鋼製劈柴楔常見值（估計）")
m.dim("wedge_back", BW, "同上")
m.dim("wedge_width", TW, "同上")
m.dim("log_dia", 2 * (R_LOG + BARK), "估計")
m.dim("insert_depth", DEPTH, "設計值")
m.export()
