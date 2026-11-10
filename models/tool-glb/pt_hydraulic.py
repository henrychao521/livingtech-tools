"""液壓傳動示意（帕斯卡原理教具：小活塞缸＋大活塞缸＋連通油管，前半剖開看得到油）。
為什麼選這個：國中「動力與傳動」講液壓時核心是帕斯卡原理（密閉液體各處壓力相等，F1/A1 = F2/A2）。
手動液壓千斤頂外殼把油缸包起來看不到原理，所以改做兩缸相連、前半剖開的示意教具；
小活塞上有手壓桿（同千斤頂的壓桿），大活塞上頂著一個重物。
尺寸（教具，估計）：小缸內徑 20 mm、大缸內徑 80 mm → 面積比 16 倍（施力 10 N 可頂起約 160 N）；
缸壁厚 4 mm、缸高 小 160／大 140 mm、連通管內徑 8 mm、底座 420 × 160 × 20 mm。
油的顏色為示意（實際液壓油多為淡黃或紅色）。
擺法：兩缸沿 X 排（小缸 -X、大缸 +X），剖開面朝 -Y（model-viewer 正面），底座底面 z=0。
"""
import math
from ep_util import *

m = Model("hydraulic", tol=0.08, ang=0.2)
BASE_T = 20.0
R1, R2 = 10.0, 40.0          # 小、大缸內半徑
WALL = 4.0
X1, X2 = -120.0, 90.0        # 小、大缸中心 x
H1, H2 = 160.0, 140.0        # 缸高（從缸底座上方算）
Z0 = BASE_T + 30.0           # 缸底內面高度（缸下方有 30 mm 底座塊，油管在裡面）
OIL1, OIL2 = Z0 + 95.0, Z0 + 60.0       # 小、大活塞底面高（油面）
R_TUBE = 4.0

cutter = box(-400, 400, -200, 0, -10, 400)       # 前半（y<0）剖掉
def half(s):
    return s - cutter

base = box(-210, 210, -80, 80, 0, BASE_T)
blocks = [box(X1 - 25, X1 + 25, -30, 30, BASE_T, Z0), box(X2 - 55, X2 + 55, -55, 55, BASE_T, Z0)]
chan_block = box(X1 + 25, X2 - 55, -15, 15, BASE_T, Z0)   # 連通管外殼
# 缸筒（透明的部分用剖切表現）
cyl1 = Pos(X1, 0, Z0) * (Cylinder(R1 + WALL, H1, align=(Align.CENTER, Align.CENTER, Align.MIN)) -
                         Cylinder(R1, H1 + 1, align=(Align.CENTER, Align.CENTER, Align.MIN)))
cyl2 = Pos(X2, 0, Z0) * (Cylinder(R2 + WALL, H2, align=(Align.CENTER, Align.CENTER, Align.MIN)) -
                         Cylinder(R2, H2 + 1, align=(Align.CENTER, Align.CENTER, Align.MIN)))
# 底座塊內的油道：小缸底 → 水平 → 大缸底
z_t = Z0 - 12
duct = [rod((X1, 0, Z0 + 1), (X1, 0, z_t - R_TUBE), R_TUBE),
        rod((X1 - R_TUBE, 0, z_t), (X2 + R_TUBE, 0, z_t), R_TUBE),
        rod((X2, 0, z_t - R_TUBE), (X2, 0, Z0 + 1), R_TUBE)]
duct_s = duct[0].fuse(duct[1], duct[2])
blocks_all = blocks[0].fuse(blocks[1], chan_block)
blocks_all = blocks_all - duct_s
# 油：兩缸內＋油道
oil = [Pos(X1, 0, Z0) * Cylinder(R1, OIL1 - Z0, align=(Align.CENTER, Align.CENTER, Align.MIN)),
       Pos(X2, 0, Z0) * Cylinder(R2, OIL2 - Z0, align=(Align.CENTER, Align.CENTER, Align.MIN)), duct_s]
oil_s = oil[0].fuse(oil[1], oil[2])
# 活塞（含黑色密封環）＋活塞桿
pist, seals = [], []
for x, r, z, rod_r, rod_h in ((X1, R1, OIL1, 4.0, 90.0), (X2, R2, OIL2, 12.0, 0.0)):
    pist.append(Pos(x, 0, z) * Cylinder(r - 0.3, 18 if r < 20 else 24, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    seals.append(Pos(x, 0, z + 5) * (Cylinder(r, 3, align=(Align.CENTER, Align.CENTER, Align.MIN)) -
                                     Cylinder(r - 1.5, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))))
rod2 = Pos(X2, 0, OIL2 + 24) * Cylinder(14, Z0 + H2 + 6 - OIL2 - 24, align=(Align.CENTER, Align.CENTER, Align.MIN))
# 大活塞頂板＋重物
TOP2 = Z0 + H2 + 6
plate2 = Pos(X2, 0, TOP2) * Cylinder(48, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
weight = box(X2 - 45, X2 + 45, -45, 45, TOP2 + 8, TOP2 + 68)
weight = safe_fillet(weight, weight.edges(), 4)
hook = Pos(X2, 0, TOP2 + 68) * Rot(90, 0, 0) * (Cylinder(14, 6) - Cylinder(8, 8))
# 小缸壓桿（槓桿）：支點座在小缸左側，桿往右上方伸出，壓在小活塞桿頂端
TOP1 = Z0 + H1 + 30
piv = Vector(X1 - 45, 0, TOP1 + 5)
tip = Vector(X1 + 120, 0, piv.Z + 40)
def on_lever(x):
    return piv.Z + (tip.Z - piv.Z) * (x - piv.X) / (tip.X - piv.X)
post = box(piv.X - 6, piv.X + 6, -8, 8, BASE_T, piv.Z)
pin = Pos(piv.X, 0, piv.Z) * Rot(90, 0, 0) * Cylinder(5, 26)
lever = bar((piv.X - 8, 0, on_lever(piv.X - 8)), (tip.X, 0, tip.Z), 10, 8)
gx0, gx1 = tip.X - 15, tip.X + 35
grip = rod((gx0, 0, on_lever(gx0)), (gx1, 0, on_lever(gx1)), 8)
cap_top = on_lever(X1) - 5.5                    # 活塞桿頂帽貼在壓桿下緣
rod1_cap = Pos(X1, 0, cap_top) * Cylinder(7, 6, align=(Align.CENTER, Align.CENTER, Align.MAX))
rod1 = Pos(X1, 0, OIL1 + 18) * Cylinder(4, cap_top - 6 - OIL1 - 18, align=(Align.CENTER, Align.CENTER, Align.MIN))
# 頂蓋（缸口導套）
caps = [Pos(X1, 0, Z0 + H1) * (Cylinder(R1 + WALL + 2, 8, align=(Align.CENTER, Align.CENTER, Align.MIN)) -
                               Cylinder(4.3, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))),
        Pos(X2, 0, Z0 + H2) * (Cylinder(R2 + WALL + 2, 6, align=(Align.CENTER, Align.CENTER, Align.MIN)) -
                               Cylinder(14.3, 8, align=(Align.CENTER, Align.CENTER, Align.MIN)))]

m.add(base, "wood", "base")
m.add(half(blocks_all), "aluminum", "blocks")
m.add(Compound([half(cyl1), half(cyl2)] + [half(c) for c in caps]), "aluminum", "cylinders")
m.add(half(oil_s), "hydraulic_oil", "oil")
m.add(Compound([half(p) for p in pist] + [rod1, rod2, rod1_cap]), "steel", "pistons")
m.add(Compound([half(s) for s in seals]), "rubber", "seals")
m.add(Compound([plate2, post, pin, lever]), "dark_steel", "lever")
m.add(grip, "red_handle", "grip")
m.add(Compound([weight, hook]), "yellow_plastic", "weight")

m.dim("bore_small", 2 * R1, "小缸內徑 20 mm（估計）")
m.dim("bore_large", 2 * R2, "大缸內徑 80 mm（估計）→ 面積比 (80/20)² = 16")
m.dim("area_ratio", (R2 / R1) ** 2, "A2/A1 = 16")
export_with_targets(m, [["X", 420.0, "底座長 420 mm"]])
