"""太陽能板（60 片電池格單晶矽模組＋地面固定支架）。
模組：1650 × 992 × 35 mm、6 × 10 = 60 片 156.75 mm 電池片、陽極處理鋁框、背面接線盒＋兩條 4 mm² 線材與 MC4 接頭
（60 片型模組常見規格，例如 Jinko／Canadian Solar 60-cell 型錄的外框尺寸；本件不仿任何品牌）。
傾角 22°：台灣位於北緯約 22～25°，固定式支架常以接近緯度的角度朝南（常見值，估計）。
支架：鋁擠型斜樑＋前短後長立柱＋底座（常見地面型支架，尺寸估計）；離地 0.5 m（估計）。
擺法：板面朝南＝朝 -Y（model-viewer 正面），低邊在前。
"""
import math
from ep_util import *

m = Model("solar", tol=0.3, ang=0.3)
L, W, T = 1650.0, 992.0, 35.0          # 長（沿傾斜方向）、寬（X）、厚
TILT = 22.0
CELL, NX, NY = 156.75, 6, 10
GAP = 2.5                                # 電池片間距（估計）
FR = 16.0                                # 鋁框正面框邊寬（估計；電池片外緣到框約 20～30 mm）
LOW = 500.0                              # 板低邊離地（估計）

# ---- 先在「平放」座標建模組：板面朝 +Z，長邊沿 Y，中心在原點，玻璃面 z=0
frame = box(-W / 2, W / 2, -L / 2, L / 2, -T, 0) - box(-W / 2 + FR, W / 2 - FR, -L / 2 + FR, L / 2 - FR, -T - 1, 1)
frame_lip = box(-W / 2 + FR, W / 2 - FR, -L / 2 + FR, L / 2 - FR, -T, -T + 3) - \
    box(-W / 2 + FR + 15, W / 2 - FR - 15, -L / 2 + FR + 15, L / 2 - FR - 15, -T - 1, 0)   # 背面內翻邊
backsheet = box(-W / 2 + FR, W / 2 - FR, -L / 2 + FR, L / 2 - FR, -6, -3)                    # 白色背板＋EVA（電池片間白縫）
cells, bus = [], []
x0 = -(NX * CELL + (NX - 1) * GAP) / 2
y0 = -(NY * CELL + (NY - 1) * GAP) / 2
for i in range(NX):
    for j in range(NY):
        cx = x0 + CELL / 2 + i * (CELL + GAP)
        cy = y0 + CELL / 2 + j * (CELL + GAP)
        c = Pos(cx, cy, -2.5) * Box(CELL, CELL, 1.0)
        cells.append(c)
    # 每一行（沿 Y）3 條匯流排
    for k in (-1, 0, 1):
        bx = x0 + CELL / 2 + i * (CELL + GAP) + k * CELL / 3
        bus.append(box(bx - 0.9, bx + 0.9, y0, -y0, -2.0, -1.6))
# 匯流排在上下端接到橫向匯流帶
for yy in (y0 - 8, -y0 + 8):
    bus.append(box(x0, -x0, yy - 3, yy + 3, -2.0, -1.6))
# 接線盒（背面靠上緣）＋兩條線＋MC4
jb = box(-60, 60, L / 2 - 260, L / 2 - 160, -T - 22, -6)
jb = safe_fillet(jb, jb.edges().filter_by(Axis.Z), 6)
cable, mc4 = [], []
for sx in (-1, 1):
    a = (sx * 40, L / 2 - 210, -T - 10)
    b = (sx * 160, L / 2 - 210, -T - 10)
    cable.append(rod(a, b, 3.5))
    cable.append(rod(b, (sx * 160, L / 2 - 110, -T - 10), 3.5))
    mc4.append(rod((sx * 160, L / 2 - 110, -T - 10), (sx * 160, L / 2 - 40, -T - 10), 8))

# ---- 傾斜並抬到支架上：繞 X 軸轉 TILT，使低邊在 -Y
tilt = Rot(TILT, 0, 0)
lowz = LOW + (L / 2) * math.sin(math.radians(TILT)) + T * math.cos(math.radians(TILT))
place = Pos(0, 0, lowz) * tilt
P = lambda s: place * s

m.add(P(frame + frame_lip), "aluminum", "frame")
m.add(P(backsheet), "white_plastic", "backsheet")
m.add(P(Compound(cells)), "pv_cell", "cells")
m.add(P(Compound(bus)), "silver_label", "busbar")
m.add(P(jb), "black_plastic", "jbox")
m.add(P(Compound(cable)), "rubber", "cable")
m.add(P(Compound(mc4)), "rubber", "mc4")


def onpanel(y, z_off=-T):
    """平放座標 (x, y, z_off) 轉到世界座標後的點。"""
    v = (place * Pos(0, y, z_off)).position
    return v


# ---- 支架：模組底下兩支橫向檁條（貼框背面）→ 兩支斜樑 → 前短後長立柱＋斜撐 → 混凝土墩
purlin, rack, feet = [], [], []
for yy in (-L / 4, L / 4):
    purlin.append(P(box(-W / 2 + 40, W / 2 - 40, yy - 20, yy + 20, -T - 40, -T)))       # 檁條
for x in (-W * 0.3, W * 0.3):
    rack.append(P(box(x - 20, x + 20, -L / 2 + 40, L / 2 - 40, -T - 80, -T - 40)))     # 斜樑
    fa = onpanel(-L / 2 + 150, -T - 80)
    fb = onpanel(L / 2 - 150, -T - 80)
    rack.append(bar((x, fa.Y, 40), (x, fa.Y, fa.Z + 10), 40))                          # 前立柱
    rack.append(bar((x, fb.Y, 40), (x, fb.Y, fb.Z + 10), 40))                          # 後立柱
    rack.append(bar((x, fa.Y, 160), (x, fb.Y, fb.Z - 60), 30))                         # 斜撐
    feet.append(box(x - 120, x + 120, fa.Y - 120, fa.Y + 120, 0, 40))                 # 混凝土墩
    feet.append(box(x - 120, x + 120, fb.Y - 120, fb.Y + 120, 0, 40))
m.add(Compound(purlin), "aluminum", "purlin")
m.add(Compound(rack), "aluminum", "rack")
m.add(Compound(feet), "concrete", "feet")

# ---- 拆解圖：模組各層沿板面法線拉開，接線盒與線材往背面上緣拉開，支架往下
m.part("frame", "鋁框", "包住模組四周，保護內部脆弱的電池片，也讓整片板子可以固定在支架上。")
m.part("cells", "電池片", "照到陽光會直接產生直流電；外面其實還蓋著強化玻璃和封裝膠膜，這裡省略沒畫。", (0, -142, 352))
m.part("busbar", "匯流條", "貼在電池片上的金屬細條，負責把各片產生的電流收集起來往外送。", (0, -285, 705))
m.part("backsheet", "背板", "貼在電池片背面，用來絕緣並擋住水氣和灰塵，避免內部受潮損壞。", (0, 142, -352))
m.part("jbox", "接線盒", "裝在背面上方，把匯流條收集到的電接出來，再由電線往外輸送。", (0, 390, -400))
m.part("cable", "輸出電線", "從接線盒拉出的兩條電線，把發出的電傳到其他太陽能板或電力設備。", (0, 520, -348))
m.part("mc4", "防水接頭", "裝在電線尾端的專用插頭，方便快速連接其他板子或電線，也能防止進水。", (0, 613, -311))
m.part("purlin", "橫梁", "貼在模組背面的橫桿，用來承托太陽能板並連接到下方的支架。", (0, 0, -640))
m.part("rack", "支架", "由斜梁、前後立柱和斜撐組成，撐起整片板子並讓板面朝向陽光斜擺。", (0, 0, -1120))
m.part("feet", "混凝土底座", "壓在立柱底部的厚重水泥塊，用來固定整個支架，避免被強風吹倒或移動。", (0, 0, -1350))

m.dim("module_L", L, "60 片型模組常見 1650 × 992 × 35 mm（型錄常見值）")
m.dim("module_W", W, "同上")
m.dim("cells", NX * NY, "6 × 10 = 60 片 156.75 mm 電池片")
m.dim("tilt_deg", TILT, "台灣緯度約 22～25°，固定式支架常用值（估計）")
export_with_targets(m, [["X", W, "模組寬 992 mm（支架在框內）"]])
