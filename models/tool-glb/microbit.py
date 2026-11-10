"""BBC micro:bit V2 開發板。
外框 51.60 × 42.00 mm：Micro:bit Educational Foundation〈micro:bit V2 hardware〉技術頁（tech.microbit.org/hardware）；
板厚 1.6 mm：金手指邊緣連接器配合 1.6 mm 卡槽（同上 Edge Connector 說明）。
正面：5 × 5 LED 矩陣、A／B 按鍵、金色觸控標誌；下緣金手指＋5 個大孔（0、1、2、3V、GND，可夾鱷魚夾、插 4 mm 香蕉插頭）。
背面：nRF52833 處理器、nRF52820 介面晶片、喇叭、Micro-USB、重置鍵、JST-PH 2 腳電池座。
大孔位置、元件位置與 LED 間距依官方實物照（背面照，本檔已左右鏡像換成正面座標）按 14.2 px/mm 比例量得，屬示意值。
擺法：LED 面朝上（+Z），金手指朝 -Y（正對觀看者）；原點在板子中心。
"""
from common import *

m = Model("microbit", tol=0.02)
L, W, T = 51.6, 42.0, 1.6
C = (Align.CENTER, Align.CENTER, Align.MIN)
CT = (Align.CENTER, Align.CENTER, Align.MAX)
parts = {k: [] for k in ("black_plastic", "brass", "red_plastic", "ic_black", "steel", "rubber",
                         "white_plastic", "silver_label")}

# 板子：上方兩角圓角 R3，下方（金手指端）兩角小圓角 R0.8
pcb = Box(L, W, T, align=C)
top_edges = pcb.edges().filter_by(Axis.Z).filter_by_position(Axis.Y, W / 2 - 0.1, W / 2 + 0.1)
pcb = safe_fillet(pcb, top_edges, 3.0)
bot_edges = pcb.edges().filter_by(Axis.Z).filter_by_position(Axis.Y, -W / 2 - 0.1, -W / 2 + 0.1)
pcb = safe_fillet(pcb, bot_edges, 0.8)

# 金手指：5 個大孔（Ø4.0）＋金色環，等距 11.0 mm
HOLE_R, RING_R = 2.0, 2.9
HY = -W / 2 + 6.5
HX = [(i - 2) * 11.0 for i in range(5)]
for x in HX:
    pcb -= Pos(x, HY, 0) * Cylinder(HOLE_R, 10)
parts["black_plastic"].append(pcb)

gold = []
for z, al in ((T, C), (0, CT)):
    # 下緣金手指條（0.8 寬、腳距 1.27），從板緣往上 4.2 mm
    n = 37
    for i in range(n):
        x = (i - (n - 1) / 2) * 1.27
        gold.append(Pos(x, -W / 2 + 2.1, z) * Box(0.8, 4.2, 0.05, align=al))
    for x in HX:
        ring = Pos(x, HY, z) * Cylinder(RING_R, 0.05, align=al)
        gold.append(ring)
        # 大孔下方接到板緣的寬金手指
        gold.append(Pos(x, -W / 2 + (HY + W / 2) / 2, z) * Box(4.6, HY + W / 2, 0.05, align=al))
for gp in gold:
    for x in HX:
        gp = gp - Pos(x, HY, -1) * Cylinder(HOLE_R, 10, align=C)
    parts["brass"].append(gp)
for x in HX:  # 孔壁鍍金
    tube = Pos(x, HY, 0) * Cylinder(HOLE_R, T, align=C) - Pos(x, HY, -1) * Cylinder(HOLE_R - 0.15, T + 2, align=C)
    parts["brass"].append(tube)

# ---- 正面（+Z）----
# 5 × 5 LED 矩陣，間距 4.4 mm，中心在 y = +2.5
LP, LY = 4.4, 2.5
for i in range(5):
    for j in range(5):
        parts["red_plastic"].append(Pos((i - 2) * LP, LY + (j - 2) * LP, T) * Box(0.9, 1.7, 0.6, align=C))
# A（左）、B（右）按鍵：6 × 6 輕觸開關（金屬框）＋黑色圓帽
for s in (-1, 1):
    bx = s * 19.0
    parts["steel"].append(Pos(bx, LY, T) * Box(6.0, 6.0, 1.5, align=C))
    parts["rubber"].append(Pos(bx, LY, T + 1.5) * Cylinder(1.8, 1.4, align=C))
# 觸控標誌：金色跑道形外框＋兩個圓點（V2 新增，可觸控）
LGY = 15.5
outer = Pos(0, LGY, T) * extrude(SlotCenterToCenter(4.0, 5.2), amount=0.06)
inner = Pos(0, LGY, T - 0.01) * extrude(SlotCenterToCenter(4.0, 3.4), amount=0.1)
logo = outer - inner
logo += Pos(-2.0, LGY, T) * Cylinder(0.85, 0.06, align=C)
logo += Pos(2.0, LGY, T) * Cylinder(0.85, 0.06, align=C)
parts["brass"].append(logo)
# 麥克風指示 LED（標誌右側）
parts["red_plastic"].append(Pos(6.5, LGY, T) * Box(0.8, 1.6, 0.5, align=C))

# ---- 背面（-Z）----
def back_box(x, y, sx, sy, h, rot=0):
    return Pos(x, y, 0) * Rot(0, 0, rot) * Box(sx, sy, h, align=CT)

# Micro-USB（上緣中央，凸出板緣 0.8 mm）
usb = back_box(-0.6, W / 2 - 2.5 + 0.8, 7.5, 5.0, 2.6)
usb = safe_fillet(usb, usb.edges().filter_by(Axis.Y), 0.8)
usb -= Pos(-0.6, W / 2 + 0.8, -1.3) * Box(6.0, 3.0, 1.6)
parts["steel"].append(usb)
# 重置／電源鍵
parts["steel"].append(back_box(-9.3, W / 2 - 3.6, 6.0, 6.0, 1.5))
parts["rubber"].append(Pos(-9.3, W / 2 - 3.6, -1.5) * Cylinder(1.8, 1.0, align=CT))
# JST-PH 2 腳電池座（米白色）
jst = back_box(-18.6, W / 2 - 3.0, 6.0, 4.6, 5.0)
jst -= Pos(-18.6, W / 2 - 3.0, -5.0) * Box(4.6, 3.4, 4.0)
parts["white_plastic"].append(jst)
# nRF52833 處理器（7 × 7，斜 45°）、nRF52820 介面晶片（5 × 5）、加速度計＋磁力計（3 × 3）
parts["ic_black"].append(back_box(14.3, 4.8, 7.0, 7.0, 0.85, 45))
parts["ic_black"].append(back_box(-14.9, 4.1, 5.0, 5.0, 0.85, 45))
parts["ic_black"].append(back_box(13.5, -7.5, 3.0, 3.0, 0.9))
# 喇叭（9 × 9，斜 45°）
parts["rubber"].append(back_box(0.0, 1.2, 9.0, 9.0, 2.6, 45))
# 石英振盪器（金屬殼）
for x, y in ((-6.0, 12.5), (21.5, -1.0), (-17.5, -6.5)):
    parts["silver_label"].append(back_box(x, y, 3.2, 2.5, 0.8, 45))
# QR 標籤
parts["white_plastic"].append(back_box(11.6, 18.0, 5.5, 5.5, 0.08))
# 背面 PCB 天線（金色蛇形銅箔，右上角）
ant = []
for k in range(4):
    x = 16.5 + k * 2.4
    ant.append(Pos(x, 14.0, 0) * Box(0.6, 6.0, 0.05, align=CT))
    if k < 3:
        ant.append(Pos(x + 1.2, 14.0 + (2.7 if k % 2 == 0 else -2.7), 0) * Box(3.0, 0.6, 0.05, align=CT))
parts["brass"].append(Compound(ant))

for mat, shapes in parts.items():
    if shapes:
        m.add(Compound(shapes), mat, mat)

m.dim("board_width", L, "tech.microbit.org/hardware：micro:bit V2 外形 51.60 mm × 42.00 mm")
m.dim("board_height", W, "同上")
m.dim("pcb_thickness", T, "邊緣連接器 1.6 mm 板厚")
m.dim("big_pin_hole_dia", HOLE_R * 2, "4 mm 香蕉插頭可插（示意）")
m.export()
