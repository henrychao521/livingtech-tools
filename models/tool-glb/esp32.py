"""ESP32-DevKitC V4 開發板。
電路板 48.26 × 27.94 mm，模組的天線段伸出板外 6.04 mm（含天線全長約 54.3 mm）：Espressif 官方尺寸圖 esp32_devkitc_v4_dimensions.pdf。
排針 J2／J3 各 19 腳、腳距 2.54 mm、兩排相距 25.4 mm（1.0 in）：同上尺寸圖與使用指南腳位圖（Header Block）。
ESP32-WROOM-32 模組 18 × 25.5 × 3.1 mm（屏蔽罩＋PCB 天線段）：Espressif《ESP32-WROOM-32 Datasheet》§Physical Dimensions。
Micro-USB 座、EN／BOOT 按鍵（3.5 × 6 mm 側邊兩顆）、CP2102N（QFN-28 5 × 5）、AMS1117（SOT-223）為通用封裝尺寸，位置由同一張尺寸圖量得（2026-12-25），再和使用指南的實物照對照。
擺法：元件面朝上（+Z），排針朝下（-Z，插麵包板方向）；模組天線端朝 +X、Micro-USB 朝 -X。原點在板子中心。
"""
from common import *

m = Model("esp32", tol=0.02)
L, W, T = 48.26, 27.94, 1.6
ANT = 6.04            # 模組天線段伸出板緣的長度（天線下面沒有電路板，周圍要淨空）
P = 2.54
NPIN = 19
ROW = 25.4
C = (Align.CENTER, Align.CENTER, Align.MIN)

# 板子（黑色 PCB），四角小圓角
pcb = Box(L, W, T, align=C)
pcb = safe_fillet(pcb, pcb.edges().filter_by(Axis.Z), 1.0)

# 排針：板子下方黑色塑膠座（2.5 mm）＋鍍金腳往下 6 mm；板面上方露出 1 mm 焊點
header_base, header_pins, solder_pads = [], [], []
xs = [(i - (NPIN - 1) / 2) * P for i in range(NPIN)]
for s in (1, -1):
    y = s * ROW / 2
    header_base.append(Pos(0, y, 0) * Box(NPIN * P, P, 2.5, align=(Align.CENTER, Align.CENTER, Align.MAX)))
    for x in xs:
        header_pins.append(Pos(x, y, -2.5) * Box(0.64, 0.64, 6.0, align=(Align.CENTER, Align.CENTER, Align.MAX)))
        solder_pads.append(Pos(x, y, T) * Cylinder(0.75, 0.6, align=C))

# ESP32-WROOM-32 模組：天線段朝 +X，伸出板緣 ANT
MW, ML, MT = 18.0, 25.5, 0.8          # 模組寬、長、載板厚
mx0 = L / 2 + ANT - ML                 # 模組在 X 的起點
mod = Pos(mx0 + ML / 2, 0, T) * Box(ML, MW, MT, align=C)
# 屏蔽罩 17.6 × 18.0 × 2.3（模組總高 3.1）
SH = 18.0
shield = Pos(mx0 + 0.6 + SH / 2, 0, T + MT) * Box(SH, 16.6, 2.3, align=C)
shield = safe_fillet(shield, shield.edges().filter_by(Axis.Z), 0.6)
# PCB 天線（蛇形銅箔）。厚度畫 0.1 mm：組裝時會把 0.05 mm 以內的薄邊併掉，太薄會被壓成一片平面
ANT_T = 0.1
ax0 = mx0 + 0.6 + SH + 0.8
ant_w = ML - (0.6 + SH + 0.8) - 0.8
zz = T + MT
mod_ant = [Pos(ax0 + 0.3, 0, zz) * Box(0.5, 14.0, ANT_T, align=C)]
for k in range(6):
    y = -7.0 + k * 2.8
    mod_ant.append(Pos(ax0 + ant_w / 2, y, zz) * Box(ant_w, 0.5, ANT_T, align=C))
    if k < 5:
        xe = ax0 + (ant_w - 0.25 if k % 2 == 0 else 0.25)
        mod_ant.append(Pos(xe, y + 1.4, zz) * Box(0.5, 2.8, ANT_T, align=C))
# 模組兩側的城堡形焊墊（金色小方塊）
mod_pads = []
for i in range(13):
    x = mx0 + 1.5 + i * 1.27
    for s in (1, -1):
        mod_pads.append(Pos(x, s * (MW / 2 - 0.25), T) * Box(0.9, 0.5, MT + 0.02, align=C))

# Micro-USB 母座（凸出板緣 1 mm）
ux = -L / 2 + 2.5 - 1.0
usb = Pos(ux, 0, T) * Box(5.0, 7.5, 2.6, align=C)
usb = safe_fillet(usb, usb.edges().filter_by(Axis.X), 0.8)
usb -= Pos(ux - 2.5, 0, T + 1.3) * Box(3.0, 6.0, 1.6)
usb_hole = Pos(ux - 1.0, 0, T + 1.3) * Box(0.2, 5.8, 1.4)

# EN、BOOT 按鍵：USB 兩側。官方圖 USB 朝下時 EN 在左、Boot 在右，換成這裡的擺法（USB 朝 -X）就是 EN 在 +Y、BOOT 在 -Y；長邊沿板長
bx = -L / 2 + 3.84
btn_en_body = Pos(bx, 8.0, T) * Box(6.0, 3.5, 1.6, align=C)
btn_en_cap = Pos(bx, 8.0, T + 1.6) * Box(3.0, 1.6, 0.5, align=C)
btn_boot_body = Pos(bx, -8.0, T) * Box(6.0, 3.5, 1.6, align=C)
btn_boot_cap = Pos(bx, -8.0, T + 1.6) * Box(3.0, 1.6, 0.5, align=C)

# CP2102N USB 轉序列（QFN-28 5 × 5）
uart = Pos(-11.9, 0, T) * Box(5.0, 5.0, 0.9, align=C)
# AMS1117-3.3 穩壓（SOT-223），散熱片朝 -Y
reg_body = Pos(-5.0, 0, T) * Box(6.5, 3.5, 1.7, align=C)
reg_tab = Pos(-5.0, -2.5, T) * Box(3.0, 1.7, 0.9, align=C)
# 電源 LED（紅）與幾顆被動元件
led = Pos(-11.0, 7.75, T) * Box(1.6, 0.8, 0.6, align=C)
passives = [
    Pos(x, y, T) * Box(1.6, 0.8, 0.5, align=C)
    for x, y in ((-3.2, 7.7), (-3.2, 5.55), (-6.7, 5.55), (-13.8, 7.75), (-15.8, 4.8), (-4.7, -7.65), (-12.6, -7.65))
]

m.add(pcb, "black_plastic", "pcb", part="pcb")
m.add(Compound(passives), "white_plastic", "passives", part="pcb")
m.add(Compound(solder_pads), "brass", "solder_pads", part="pcb")
m.add(mod, "ic_black", "mod_board", part="module")
m.add(Compound(mod_ant), "brass", "mod_ant", part="module")
m.add(Compound(mod_pads), "brass", "mod_pads", part="module")
m.add(shield, "silver_label", "shield")
m.add(usb, "steel", "usb_shell", part="usb")
m.add(usb_hole, "hole_dark", "usb_hole", part="usb")
m.add(btn_en_body, "steel", "btn_en_body", part="btn_en")
m.add(btn_en_cap, "gray_plastic", "btn_en_cap", part="btn_en")
m.add(btn_boot_body, "steel", "btn_boot_body", part="btn_boot")
m.add(btn_boot_cap, "gray_plastic", "btn_boot_cap", part="btn_boot")
m.add(uart, "ic_black", "uart")
m.add(reg_body, "ic_black", "reg_body", part="reg")
m.add(reg_tab, "steel", "reg_tab", part="reg")
m.add(led, "red_plastic", "led")
m.add(Compound(header_base), "rubber", "header_base", part="headers")
m.add(Compound(header_pins), "brass", "header_pins", part="headers")

# ---- 拆解圖：元件面零件往 +Z 拉開（屏蔽罩再往上），排針往 -Z 拉開
m.part("pcb", "電路板", "固定所有電子元件，並用內部的銅線把各個零件的電力與訊號連接起來。")
m.part("module", "無線模組", "開發板的核心，裡面的晶片負責執行程式，前端彎曲的銅線是收發訊號的天線。", (0, 0, 14))
m.part("shield", "金屬屏蔽罩", "蓋在無線模組的晶片上，阻擋外界電磁干擾，避免通訊不穩或當機。", (0, 0, 30))
m.part("usb", "USB 連接埠", "插上傳輸線連接電腦，可以同時提供開發板電力和上傳程式。", (-6, 0, 14))
m.part("btn_en", "重置按鍵", "按下會讓開發板重新開機，程式就會從頭再執行一次。", (0, 8, 18))
m.part("btn_boot", "燒錄按鍵", "按住再重新開機，會進入寫入模式，方便把電腦裡的新程式傳進去。", (0, -6, 14))
m.part("uart", "訊號轉換晶片", "把電腦傳來的訊號翻譯成主晶片聽得懂的格式，才能順利上傳程式。", (0, 0, 16))
m.part("reg", "穩壓晶片", "把外部輸入的電壓降低並保持穩定，避免過高電壓燒壞板上的晶片。", (0, 0, 18))
m.part("led", "電源指示燈", "通電時會亮起紅燈，讓人一眼確認開發板有正常收到電力。", (0, 0, 12))
m.part("headers", "排針", "插在麵包板或連接線上，把板上的電力和訊號引出來接給其他零件。", (0, 0, -20))

m.dim("board_length", L, "Espressif 官方尺寸圖 esp32_devkitc_v4_dimensions.pdf：電路板 48.26 mm，含天線全長約 54.3 mm")
m.dim("board_width", W, "同上：27.94 mm")
m.dim("antenna_overhang", ANT, "同上：RF Antenna 段在板外 6.04 mm")
m.dim("pins_per_side", NPIN, "同上：J2、J3 各 19 腳")
m.dim("row_spacing", ROW, "同上：兩排排針相距 1.0 in（25.4 mm）")
m.dim("module_size", ML, "ESP32-WROOM-32 Datasheet：18 × 25.5 × 3.1 mm")
m.export()
