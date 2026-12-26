"""Arduino UNO R3 開發板。
外框 68.58 × 53.34 mm、板厚 1.6 mm、4 個 Ø3.2 mm 安裝孔位置：Arduino 官方 datasheet A000066 §5.4（Board Outline & Mounting Holes）。
元件位置（2026-12-25 重量）：同一份 datasheet §3.1 的元件配置圖（Board Topology），用 4 個安裝孔校正比例後量得，再和第 1 頁實物照對照。
排針照 0.1 in 格點：SCL 0.74 in、D7 1.80 in、電源排第一腳 1.10 in、A0 2.00 in（D7 與 D8 之間是 0.16 in 的「不對齊」間距）。
USB-B、DC 電源座、ATmega328P（DIP-28）等元件尺寸為通用封裝尺寸。
擺法：元件面朝上（+Z），USB 與電源座朝 -X。原點在板子左下角，輸出時置中。
"""
from common import *

m = Model("microcontroller", tol=0.02)
IN = 25.4
BW, BH, T = 2.7 * IN, 2.1 * IN, 1.6
outline = [(0, 0), (66.04, 0), (66.04, 2.54), (68.58, 5.08), (68.58, 37.85), (66.04, 40.39), (66.04, 51.82), (64.52, 53.34), (0, 53.34)]
pcb = extrude(make_face(Polyline(*outline, close=True)), amount=T)
HOLES = [(0.55 * IN, 0.1 * IN), (0.6 * IN, 2.0 * IN), (2.6 * IN, 0.3 * IN), (2.6 * IN, 1.4 * IN)]
for x, y in HOLES:
    pcb -= Pos(x, y, 0) * Cylinder(1.6, 10)

def female_header(x0, y, n):
    """母排針：x0 為第一腳中心，沿 +X 排 n 腳。"""
    h = Pos(x0 + (n - 1) * 2.54 / 2, y, T) * Box(n * 2.54, 2.54, 8.5, align=(Align.CENTER, Align.CENTER, Align.MIN))
    for i in range(n):
        h -= Pos(x0 + i * 2.54, y, T + 8.5) * Box(1.0, 1.0, 3.0)
    hole = Pos(x0 + (n - 1) * 2.54 / 2, y, T + 8.5 - 2.6) * Box(n * 2.54 - 1.0, 1.4, 0.4)
    return h, hole

# 排針插座：上緣（10 腳、8 腳）與下緣（8 腳、6 腳）
hdr_specs = [
    (0.74 * IN, 2.0 * IN, 10),   # SCL SDA AREF GND D13–D8
    (1.80 * IN, 2.0 * IN, 8),    # D7–D0
    (1.10 * IN, 0.1 * IN, 8),    # 電源 8 腳
    (2.0 * IN, 0.1 * IN, 6),     # 類比 A0–A5
]
hdr_bodies, hdr_holes = [], []
for x0, y, n in hdr_specs:
    h, hole = female_header(x0, y, n)
    hdr_bodies.append(h)
    hdr_holes.append(hole)

# USB-B 母座（凸出板緣 6.35 mm）
usb = Pos(-6.35 + 8.0, 38.1, T) * Box(16.0, 12.0, 10.9, align=(Align.CENTER, Align.CENTER, Align.MIN))
usb -= Pos(-6.35, 38.1, T + 5.45) * Box(4.0, 8.0, 7.2)
usb_hole = Pos(-6.0, 38.1, T + 5.45) * Box(0.6, 7.6, 6.8)

# DC 電源座（黑色）
jack = Pos(-1.8 + 6.85, 7.62, T) * Box(13.7, 9.0, 11.0, align=(Align.CENTER, Align.CENTER, Align.MIN))
jack -= Pos(-1.8, 7.62, T + 6.5) * (Rot(0, 90, 0) * Cylinder(3.2, 8))

# ATmega328P DIP-28 ＋ IC 腳座
cx, cy = 46.3, 16.4
sock = Pos(cx, cy, T) * Box(35.4, 10.2, 3.0, align=(Align.CENTER, Align.CENTER, Align.MIN))
chip = Pos(cx, cy, T + 3.0) * Box(34.7, 7.4, 3.4, align=(Align.CENTER, Align.CENTER, Align.MIN))
# 缺口（判斷第 1 腳的記號）：在遠離 USB 的一端（+X）。實物約 Ø2 mm，這裡放大到 R1.6、深 2 mm，底面用深色，俯視才看得出來
NOTCH_R, NOTCH_D = 1.6, 2.0
chip -= Pos(cx + 17.35, cy, T + 6.4) * Cylinder(NOTCH_R, NOTCH_D * 2)
chip_notch = Pos(cx + 17.35, cy, T + 6.4 - NOTCH_D) * Cylinder(NOTCH_R, 0.1, align=(Align.CENTER, Align.CENTER, Align.MIN))
chip_notch &= Pos(cx, cy, T + 3.0) * Box(34.7, 7.4, 3.4, align=(Align.CENTER, Align.CENTER, Align.MIN))
mcu_pins = []
for i in range(14):
    x = cx - 6.5 * 2.54 + i * 2.54
    for s in (1, -1):
        mcu_pins.append(Pos(x, cy + s * 3.95, T + 3.6) * Box(0.5, 0.6, 1.6))

# ATmega16U2（USB 轉序列，QFN）
usb_ic = Pos(20.0, 34.7, T) * Box(5.0, 5.0, 0.9, align=(Align.CENTER, Align.CENTER, Align.MIN))

# ICSP 2×3 公排針（右側中段）
ICX, ICY = 64.9, 27.9
icsp = Pos(ICX, ICY, T) * Box(5.08, 7.62, 2.5, align=(Align.CENTER, Align.CENTER, Align.MIN))
icsp_pins = []
for i in range(2):
    for j in range(3):
        icsp_pins.append(Pos(ICX - 1.27 + i * 2.54, ICY - 2.54 + j * 2.54, T + 2.5) * Box(0.64, 0.64, 6.0, align=(Align.CENTER, Align.CENTER, Align.MIN)))

# 16 MHz 石英振盪器（HC-49/S），在傳輸轉換晶片旁邊，接的也是那顆晶片（官方線路圖 Y1 → ATMEGA16U2）
xtal = Pos(18.95, 26.4, T) * Box(11.0, 4.6, 3.6, align=(Align.CENTER, Align.CENTER, Align.MIN))
xtal = safe_fillet(xtal, xtal.edges().filter_by(Axis.Z), 2.2)

# 重置按鈕
btn = Pos(6.5, 49.0, T) * Box(6.0, 6.0, 3.5, align=(Align.CENTER, Align.CENTER, Align.MIN))
btn_cap = Pos(6.5, 49.0, T + 3.5) * Cylinder(1.7, 1.5, align=(Align.CENTER, Align.CENTER, Align.MIN))

# 穩壓 IC（SOT-223）與兩顆電解電容
reg_body = Pos(7.9, 17.4, T) * Box(3.5, 6.5, 1.7, align=(Align.CENTER, Align.CENTER, Align.MIN))
reg_tab = Pos(5.25, 17.4, T) * Box(1.9, 3.0, 1.0, align=(Align.CENTER, Align.CENTER, Align.MIN))   # 散熱片朝 USB 側
caps_can, caps_base = [], []
CAP_BASE = [(-3.3, -3.3), (3.3, -3.3), (3.3, 1.7), (1.7, 3.3), (-1.7, 3.3), (-3.3, 1.7)]              # 底座上方兩個切角（右邊那顆緊鄰晶片腳座）
for x, y in ((18.55, 9.15), (25.65, 9.15)):
    caps_can.append(Pos(x, y, T) * Cylinder(3.15, 5.4, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    caps_base.append(Pos(x, y, T) * extrude(make_face(Polyline(*CAP_BASE, close=True)), amount=1.2))

# LED（ON、L、TX、RX）
leds = [Pos(x, y, T) * Box(1.6, 0.8, 0.6, align=(Align.CENTER, Align.CENTER, Align.MIN))
        for x, y in ((58.4, 36.6), (27.95, 42.15), (27.95, 36.6), (27.95, 34.3))]

ox, oy = -BW / 2, -BH / 2
m.add(Pos(ox, oy, 0) * pcb, "pcb_teal", "pcb", part="pcb")
m.add(Pos(ox, oy, 0) * Compound(hdr_bodies), "black_plastic", "headers_body", part="headers")
m.add(Pos(ox, oy, 0) * Compound(hdr_holes), "hole_dark", "headers_holes", part="headers")
m.add(Pos(ox, oy, 0) * usb, "steel", "usb_shell", part="usb")
m.add(Pos(ox, oy, 0) * usb_hole, "hole_dark", "usb_hole", part="usb")
m.add(Pos(ox, oy, 0) * jack, "black_plastic", "dc_jack", part="dc_jack")
m.add(Pos(ox, oy, 0) * sock, "black_plastic", "socket", part="socket")
m.add(Pos(ox, oy, 0) * chip, "ic_black", "mcu_body", part="mcu")
m.add(Pos(ox, oy, 0) * chip_notch, "hole_dark", "mcu_notch", part="mcu")
m.add(Pos(ox, oy, 0) * Compound(mcu_pins), "steel", "mcu_pins", part="mcu")
m.add(Pos(ox, oy, 0) * usb_ic, "ic_black", "usb_ic", part="usb_ic")
m.add(Pos(ox, oy, 0) * icsp, "black_plastic", "icsp_base", part="icsp")
m.add(Pos(ox, oy, 0) * Compound(icsp_pins), "brass", "icsp_pins", part="icsp")
m.add(Pos(ox, oy, 0) * xtal, "silver_label", "crystal", part="crystal")
m.add(Pos(ox, oy, 0) * btn, "steel", "reset_body", part="reset")
m.add(Pos(ox, oy, 0) * btn_cap, "black_plastic", "reset_cap", part="reset")
m.add(Pos(ox, oy, 0) * reg_body, "ic_black", "reg_body", part="power")
m.add(Pos(ox, oy, 0) * reg_tab, "steel", "reg_tab", part="power")
m.add(Pos(ox, oy, 0) * Compound(caps_can), "steel", "caps_can", part="power")
m.add(Pos(ox, oy, 0) * Compound(caps_base), "black_plastic", "caps_base", part="power")
m.add(Pos(ox, oy, 0) * Compound(leds), "led_green", "leds", part="leds")

# ---- 拆解圖：所有零件依實際插裝方向往上（+Z）分層拉開
m.part("pcb", "電路板", "承載所有電子零件，並用裡面的銅線把它們互相連接起來。")
m.part("socket", "晶片腳座", "用來插裝主控晶片，晶片壞掉時不用焊錫就能直接拔下來更換。", (0, 0, 14))
m.part("mcu", "主控晶片", "開發板的大腦，負責執行寫好的程式，並控制各種輸入與輸出。", (0, 0, 36))
m.part("headers", "排針插座", "板子邊緣的插孔，用來插線連接感測器、馬達驅動板，或提供電力。", (0, 0, 52))
m.part("usb", "USB 連接埠", "連接電腦來傳送程式與資料，也可以順便供給板子電力。", (0, 0, 26))
m.part("usb_ic", "傳輸轉換晶片", "負責把電腦傳來的訊號，轉成主控晶片能讀懂的資料格式。", (0, 0, 14))
m.part("dc_jack", "外部電源插座", "不接電腦時，可以從這裡插上變壓器或電池組供電。", (0, 0, 26))
m.part("power", "穩壓與電容", "把外部電壓降到合適大小並過濾雜訊，讓晶片能穩定運作。", (0, 0, 16))
m.part("crystal", "石英振盪器", "產生 16 MHz 的固定節拍，給旁邊的傳輸轉換晶片用；主控晶片另有自己的陶瓷諧振器。", (0, 0, 20))
m.part("reset", "重置按鈕", "按下去會讓板子重新啟動，從頭再執行一次程式。", (0, 0, 16))
m.part("icsp", "燒錄排針", "用來直接對主控晶片寫入程式，也可以連接特定擴充模組。", (0, 0, 8))
m.part("leds", "指示燈", "亮燈時能一眼看出是否通電，以及板子有沒有在傳送資料。", (0, 0, 14))

m.dim("board_length", BW, "Arduino A000066 datasheet §5.4：2700 mil（68.58 mm）；官方規格表 68.6 mm")
m.dim("board_width", BH, "同上：2100 mil（53.34 mm）")
m.dim("mount_hole_dia", 3.2, "同上：4 × Ø3.20 mm")
m.dim("hole_spacing_x_right", 2.6 * IN, "同上：左緣到右側兩孔 2600 mil")
m.dim("pcb_thickness", T, "常見 FR-4 板厚 1.6 mm")
m.export()
