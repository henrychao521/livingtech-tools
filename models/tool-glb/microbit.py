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
edge_gold = []
for gp in gold:
    for x in HX:
        gp = gp - Pos(x, HY, -1) * Cylinder(HOLE_R, 10, align=C)
    edge_gold.append(gp)
for x in HX:  # 孔壁鍍金
    tube = Pos(x, HY, 0) * Cylinder(HOLE_R, T, align=C) - Pos(x, HY, -1) * Cylinder(HOLE_R - 0.15, T + 2, align=C)
    edge_gold.append(tube)

# ---- 正面（+Z）----
# 5 × 5 LED 矩陣，間距 4.4 mm，中心在 y = +2.5
LP, LY = 4.4, 2.5
leds = []
for i in range(5):
    for j in range(5):
        leds.append(Pos((i - 2) * LP, LY + (j - 2) * LP, T) * Box(0.9, 1.7, 0.6, align=C))
# A（左）、B（右）按鍵：6 × 6 輕觸開關（金屬框）＋黑色圓帽
btn_base, btn_cap = [], []
for s in (-1, 1):
    bx = s * 19.0
    btn_base.append(Pos(bx, LY, T) * Box(6.0, 6.0, 1.5, align=C))
    btn_cap.append(Pos(bx, LY, T + 1.5) * Cylinder(1.8, 1.4, align=C))
# 觸控標誌：金色跑道形外框＋兩個圓點（V2 新增，可觸控）
LGY = 15.5
outer = Pos(0, LGY, T) * extrude(SlotCenterToCenter(4.0, 5.2), amount=0.06)
inner = Pos(0, LGY, T - 0.01) * extrude(SlotCenterToCenter(4.0, 3.4), amount=0.1)
logo = outer - inner
logo += Pos(-2.0, LGY, T) * Cylinder(0.85, 0.06, align=C)
logo += Pos(2.0, LGY, T) * Cylinder(0.85, 0.06, align=C)
# 麥克風指示 LED（標誌右側）
mic_led = Pos(6.5, LGY, T) * Box(0.8, 1.6, 0.5, align=C)

# ---- 背面（-Z）----
def back_box(x, y, sx, sy, h, rot=0):
    return Pos(x, y, 0) * Rot(0, 0, rot) * Box(sx, sy, h, align=CT)

# Micro-USB（上緣中央，凸出板緣 0.8 mm）
usb = back_box(-0.6, W / 2 - 2.5 + 0.8, 7.5, 5.0, 2.6)
usb = safe_fillet(usb, usb.edges().filter_by(Axis.Y), 0.8)
usb -= Pos(-0.6, W / 2 + 0.8, -1.3) * Box(6.0, 3.0, 1.6)
# 重置／電源鍵
reset_base = back_box(-9.3, W / 2 - 3.6, 6.0, 6.0, 1.5)
reset_cap = Pos(-9.3, W / 2 - 3.6, -1.5) * Cylinder(1.8, 1.0, align=CT)
# JST-PH 2 腳電池座（米白色）
jst = back_box(-18.6, W / 2 - 3.0, 6.0, 4.6, 5.0)
jst -= Pos(-18.6, W / 2 - 3.0, -5.0) * Box(4.6, 3.4, 4.0)
# nRF52833 處理器（7 × 7，斜 45°）、nRF52820 介面晶片（5 × 5）、加速度計＋磁力計（3 × 3）
mcu = back_box(14.3, 4.8, 7.0, 7.0, 0.85, 45)
iface_ic = back_box(-14.9, 4.1, 5.0, 5.0, 0.85, 45)
imu = back_box(13.5, -7.5, 3.0, 3.0, 0.9)
# 喇叭（9 × 9，斜 45°）
speaker = back_box(0.0, 1.2, 9.0, 9.0, 2.6, 45)
# 石英振盪器（金屬殼）
crystals = [back_box(x, y, 3.2, 2.5, 0.8, 45) for x, y in ((-6.0, 12.5), (21.5, -1.0), (-17.5, -6.5))]
# QR 標籤
qr_label = back_box(11.6, 18.0, 5.5, 5.5, 0.08)
# 背面 PCB 天線（金色蛇形銅箔，右上角）
ant = []
for k in range(4):
    x = 16.5 + k * 2.4
    ant.append(Pos(x, 14.0, 0) * Box(0.6, 6.0, 0.05, align=CT))
    if k < 3:
        ant.append(Pos(x + 1.2, 14.0 + (2.7 if k % 2 == 0 else -2.7), 0) * Box(3.0, 0.6, 0.05, align=CT))

m.add(pcb, "black_plastic", "pcb_board", part="pcb")
m.add(Compound(edge_gold), "brass", "edge_connector", part="pcb")
m.add(Compound(crystals), "silver_label", "crystals", part="pcb")
m.add(qr_label, "white_plastic", "qr_label", part="pcb")
m.add(Compound(ant), "brass", "pcb_antenna", part="pcb")
m.add(Compound(leds), "red_plastic", "led_matrix", part="leds")
m.add(Compound(btn_base), "steel", "buttons_base", part="buttons")
m.add(Compound(btn_cap), "rubber", "buttons_cap", part="buttons")
m.add(logo, "brass", "touch_logo", part="touch")
m.add(mic_led, "red_plastic", "mic_led", part="mic_led")
m.add(mcu, "ic_black", "mcu_chip", part="mcu")
m.add(iface_ic, "ic_black", "interface_chip", part="iface_ic")
m.add(imu, "ic_black", "motion_sensor", part="imu")
m.add(speaker, "rubber", "speaker", part="speaker")
m.add(usb, "steel", "usb_port", part="usb")
m.add(reset_base, "steel", "reset_base", part="reset")
m.add(reset_cap, "rubber", "reset_cap", part="reset")
m.add(jst, "white_plastic", "battery_socket", part="battery")

# ---- 拆解圖：正面元件往 +Z、背面元件往 -Z 分層垂直拉開 ----
m.part("pcb", "電路板", "裝載並連接所有零件，下緣的金手指和大圓孔用來接線或插入擴充座。")
m.part("leds", "顯示燈陣列", "二十五顆紅色小燈排成方陣，用來顯示文字、數字和簡單圖案。", (0, 0, 18))
m.part("buttons", "左右按鍵", "板子正面的兩顆按鍵，按下時能傳送訊號，常用來切換功能或操作遊戲。", (0, 0, 32))
m.part("touch", "觸控標誌", "正面上方的金色感應區，手指輕觸就能當作額外的按鈕使用。", (0, 0, 18))
m.part("mic_led", "麥克風指示燈", "麥克風正在收音時會亮起，提醒使用者目前正在偵測聲音。", (0, 0, 18))
m.part("mcu", "主處理器", "整塊板子的大腦，負責執行程式、控制燈光和感測器，並處理無線通訊。", (0, 0, -18))
m.part("iface_ic", "介面晶片", "負責幫電腦和主處理器傳遞資料，讓寫好的程式能順利燒錄進板子。", (0, 0, -18))
m.part("imu", "動作感測器", "偵測板子的傾斜、搖晃和移動方向，也能像指北針一樣分辨方位。", (0, 0, -18))
m.part("speaker", "喇叭", "直接播放音樂和提示音，不用另外接線就能讓作品發出聲音。", (0, 0, -32))
m.part("usb", "USB 連接埠", "用來插上連接線和電腦相連，除了傳送程式，也能同時供電。", (0, 0, -32))
m.part("reset", "重置鍵", "按一下就能重新啟動程式；長按會讓板子進入省電休眠，再按一下喚醒。", (0, 0, -32))
m.part("battery", "電池插座", "拔掉電腦連接線後，可以從這裡接上電池盒，讓板子獨立運作。", (0, 0, -32))

m.dim("board_width", L, "tech.microbit.org/hardware：micro:bit V2 外形 51.60 mm × 42.00 mm")
m.dim("board_height", W, "同上")
m.dim("pcb_thickness", T, "邊緣連接器 1.6 mm 板厚")
m.dim("big_pin_hole_dia", HOLE_R * 2, "4 mm 香蕉插頭可插（示意）")
m.export()
