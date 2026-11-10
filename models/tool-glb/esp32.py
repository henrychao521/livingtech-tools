"""ESP32-DevKitC V4 開發板。
外框 54.4 × 27.9 mm：Espressif《ESP32-DevKitC V4 Getting Started Guide》板子尺寸圖（Board Dimensions）。
排針 J2／J3 各 19 腳、腳距 2.54 mm、兩排相距 25.4 mm（1.0 in）：同上腳位圖（Header Block）。
ESP32-WROOM-32 模組 18 × 25.5 × 3.1 mm（屏蔽罩＋PCB 天線段）：Espressif《ESP32-WROOM-32 Datasheet》§Physical Dimensions。
Micro-USB 座、EN／BOOT 按鍵（3.5 × 6 mm 側邊兩顆）、CP2102N（QFN-28 5 × 5）、AMS1117（SOT-223）為通用封裝尺寸，位置依官方實物照示意。
擺法：元件面朝上（+Z），排針朝下（-Z，插麵包板方向）；模組天線端朝 +X、Micro-USB 朝 -X。原點在板子中心。
"""
from common import *

m = Model("esp32", tol=0.02)
L, W, T = 54.4, 27.9, 1.6
P = 2.54
NPIN = 19
ROW = 25.4
C = (Align.CENTER, Align.CENTER, Align.MIN)

parts = {k: [] for k in ("black_plastic", "rubber", "brass", "silver_label", "ic_black",
                         "steel", "red_plastic", "hole_dark", "white_plastic", "gray_plastic")}

# 板子（黑色 PCB），四角小圓角
pcb = Box(L, W, T, align=C)
pcb = safe_fillet(pcb, pcb.edges().filter_by(Axis.Z), 1.0)
parts["black_plastic"].append(pcb)

# 排針：板子下方黑色塑膠座（2.5 mm）＋鍍金腳往下 6 mm；板面上方露出 1 mm 焊點
xs = [(i - (NPIN - 1) / 2) * P for i in range(NPIN)]
for s in (1, -1):
    y = s * ROW / 2
    parts["rubber"].append(Pos(0, y, 0) * Box(NPIN * P, P, 2.5, align=(Align.CENTER, Align.CENTER, Align.MAX)))
    for x in xs:
        parts["brass"].append(Pos(x, y, -2.5) * Box(0.64, 0.64, 6.0, align=(Align.CENTER, Align.CENTER, Align.MAX)))
        parts["brass"].append(Pos(x, y, T) * Cylinder(0.75, 0.6, align=C))

# ESP32-WROOM-32 模組：天線段朝 +X 板緣
MW, ML, MT = 18.0, 25.5, 0.8          # 模組寬、長、載板厚
mx0 = L / 2 - ML                       # 模組在 X 的起點
mod = Pos(mx0 + ML / 2, 0, T) * Box(ML, MW, MT, align=C)
parts["ic_black"].append(mod)
# 屏蔽罩 17.6 × 18.0 × 2.3（模組總高 3.1）
SH = 18.0
shield = Pos(mx0 + 0.6 + SH / 2, 0, T + MT) * Box(SH, 16.6, 2.3, align=C)
shield = safe_fillet(shield, shield.edges().filter_by(Axis.Z), 0.6)
parts["silver_label"].append(shield)
# PCB 天線（蛇形銅箔）
ax0 = mx0 + 0.6 + SH + 0.8
ant_w = ML - (0.6 + SH + 0.8) - 0.8
zz = T + MT
parts["brass"].append(Pos(ax0 + 0.3, 0, zz) * Box(0.5, 14.0, 0.05, align=C))
for k in range(6):
    y = -7.0 + k * 2.8
    parts["brass"].append(Pos(ax0 + ant_w / 2, y, zz) * Box(ant_w, 0.5, 0.05, align=C))
    if k < 5:
        xe = ax0 + (ant_w - 0.25 if k % 2 == 0 else 0.25)
        parts["brass"].append(Pos(xe, y + 1.4, zz) * Box(0.5, 2.8, 0.05, align=C))
# 模組兩側的城堡形焊墊（金色小方塊）
for i in range(13):
    x = mx0 + 1.5 + i * 1.27
    for s in (1, -1):
        parts["brass"].append(Pos(x, s * (MW / 2 - 0.25), T) * Box(0.9, 0.5, MT + 0.02, align=C))

# Micro-USB 母座（凸出板緣 1 mm）
ux = -L / 2 + 2.5 - 1.0
usb = Pos(ux, 0, T) * Box(5.0, 7.5, 2.6, align=C)
usb = safe_fillet(usb, usb.edges().filter_by(Axis.X), 0.8)
usb -= Pos(ux - 2.5, 0, T + 1.3) * Box(3.0, 6.0, 1.6)
parts["steel"].append(usb)
parts["hole_dark"].append(Pos(ux - 1.0, 0, T + 1.3) * Box(0.2, 5.8, 1.4))

# EN、BOOT 按鍵：USB 兩側（EN 在 -Y、BOOT 在 +Y）
for s in (1, -1):
    bx, by = -L / 2 + 3.0, s * 7.8
    parts["steel"].append(Pos(bx, by, T) * Box(3.5, 6.0, 1.6, align=C))
    parts["gray_plastic"].append(Pos(bx, by, T + 1.6) * Box(1.6, 3.0, 0.5, align=C))

# CP2102N USB 轉序列（QFN-28 5 × 5）
parts["ic_black"].append(Pos(-12.0, -3.5, T) * Box(5.0, 5.0, 0.9, align=C))
# AMS1117-3.3 穩壓（SOT-223）
parts["ic_black"].append(Pos(-11.5, 6.0, T) * Box(6.5, 3.5, 1.7, align=C))
parts["steel"].append(Pos(-11.5, 8.6, T) * Box(3.0, 1.4, 0.9, align=C))
# 電源 LED（紅）與幾顆被動元件
parts["red_plastic"].append(Pos(-4.5, 8.5, T) * Box(1.6, 0.8, 0.6, align=C))
for x, y in ((-5.5, -2.0), (-5.5, 1.0), (-5.5, 4.0), (-2.5, -6.0), (-2.5, 6.0), (-17.0, 3.5), (-17.0, -9.0)):
    parts["white_plastic"].append(Pos(x, y, T) * Box(1.6, 0.8, 0.5, align=C))

for mat, shapes in parts.items():
    if shapes:
        m.add(Compound(shapes), mat, mat)

m.dim("board_length", L, "Espressif ESP32-DevKitC V4 Getting Started Guide：Board Dimensions 54.4 mm")
m.dim("board_width", W, "同上：27.9 mm")
m.dim("pins_per_side", NPIN, "同上：J2、J3 各 19 腳")
m.dim("row_spacing", ROW, "同上：兩排排針相距 1.0 in（25.4 mm）")
m.dim("module_size", ML, "ESP32-WROOM-32 Datasheet：18 × 25.5 × 3.1 mm")
m.export()
