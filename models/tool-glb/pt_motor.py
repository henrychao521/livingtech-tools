"""三相鼠籠式感應馬達（IEC 132M 機座、全閉外扇冷卻 TEFC、腳座安裝 B3），前上方切掉四分之一看內部。
安裝尺寸依 IEC 60072-1 機座號 132M：軸心高 H = 132 mm、腳孔橫距 A = 216 mm、縱距 B = 178 mm、
軸伸端到第一排腳孔 C = 89 mm、軸徑 D = 38 mm、軸伸長 E = 80 mm、腳孔 K = 12 mm。
機身外徑約 260 mm（含散熱鰭片）、總長約 480 mm、出線盒約 150 × 150 × 90 mm（同機座常見型錄值，例如 7.5 kW 4 極，估計）。
內部：定子鐵心外徑 210、內徑 136 mm、鐵心長 160 mm；轉子外徑 135 mm（氣隙約 0.5 mm）；
鋁鑄短路環；兩端定子線圈端部（銅色）。內部尺寸為同級馬達常見比例（估計）。
擺法：軸沿 X、軸伸端（輸出端）在 -X；出線盒在 +Y 側面；切口在 -Y 上方（model-viewer 正面看得到）；腳底 z=0。
"""
import math
from ep_util import *

m = Model("motor", tol=0.25, ang=0.25)
H, A, B, C, D, E, K = 132.0, 216.0, 178.0, 89.0, 38.0, 80.0, 12.0
R_FR, R_FIN = 112.0, 130.0          # 機殼本體半徑、鰭片外緣
X0, X1 = -125.0, 125.0              # 機殼（兩端蓋之間）
L_CORE = 160.0

def xcyl(r, x0, x1, y=0.0, z=H):
    return Pos(x0, y, z) * Rot(0, 90, 0) * Cylinder(r, x1 - x0, align=(Align.CENTER, Align.CENTER, Align.MIN))

# 機殼＋散熱鰭片（縱向）
frame = xcyl(R_FR, X0, X1) - xcyl(R_FR - 7, X0 - 1, X1 + 1)
fins = []
NF = 36
for k in range(NF):
    a = 360 * k / NF
    if 140 < a < 220:                # 底部（腳座處）不做鰭片
        continue
    fin = Pos(0, 0, H) * Rot(a, 0, 0) * Pos(0, 0, (R_FR + R_FIN) / 2 - 2) * Box(X1 - X0 - 20, 3.5, R_FIN - R_FR + 4)
    fins.append(fin)
# 腳座（兩側，各有兩個腳孔）
feet = []
for s in (-1, 1):
    ft = box(-B / 2 - 25, B / 2 + 25, s * A / 2 - 22, s * A / 2 + 22, 0, 16)
    ft = ft - Pos(-B / 2, s * A / 2, 0) * Cylinder(K / 2, 50) - Pos(B / 2, s * A / 2, 0) * Cylinder(K / 2, 50)
    feet += [ft, box(-B / 2 - 10, B / 2 + 10, min(s * 60, s * (A / 2 - 10)), max(s * 60, s * (A / 2 - 10)), 14, H - 75)]
# 端蓋（輸出端 DE 在 -X、非輸出端 NDE 在 +X），軸承座凸台
de = xcyl(R_FR + 4, X0 - 28, X0) + xcyl(60, X0 - 42, X0 - 28)
nde = xcyl(R_FR + 4, X1, X1 + 26) + xcyl(55, X1 + 26, X1 + 36)
# 風扇罩（NDE 後方，罩上同心環狀通風孔）＋外扇
cover = xcyl(R_FIN, X1 + 30, X1 + 120) - xcyl(R_FIN - 3, X1 + 30, X1 + 117)
for k in range(24):                 # 罩面徑向通風長槽
    cover = cover - Pos(X1 + 118.5, 0, H) * Rot(360 * k / 24, 0, 0) * Pos(0, 0, 72) * Box(8, 7, 84)
fan = xcyl(30, X1 + 36, X1 + 60)
for k in range(8):
    fan = fan + Pos(X1 + 48, 0, H) * Rot(360 * k / 8, 0, 0) * Pos(0, 0, 70) * Box(22, 3, 90)
# 軸（含鍵）
shaft = xcyl(D / 2, X0 - 42 - E, X1 + 50)
key = box(X0 - 42 - E + 8, X0 - 50, -5, 5, H + D / 2 - 2, H + D / 2 + 3)
# 出線盒（+Y 側面安裝，IEC 馬達常見的側出線選項；放側面是為了讓頂部切口不被擋住）＋電纜入口朝下
tb = box(-75, 75, R_FR - 6, R_FR + 80, H - 75, H + 75)
tb = safe_fillet(tb, tb.edges().filter_by(Axis.Y), 8)
tb_lid = box(-80, 80, R_FR + 80, R_FR + 88, H - 80, H + 80)
gland = Pos(0, R_FR + 40, H - 75) * Cylinder(14, 22, align=(Align.CENTER, Align.CENTER, Align.MAX))
lift = Pos(-40, 45, H + R_FIN + 2) * Rot(0, 90, 0) * (Cylinder(14, 6) - Cylinder(8, 8))
lift_base = box(-50, -30, 35, 55, H + 95, H + R_FIN - 4)
# 銘牌（出線盒蓋外側）
plate = Pos(-10, R_FR + 89, H + 20) * Box(90, 2, 50)

# ---- 內部：定子鐵心、線圈端部、轉子（含短路環）
core_r0, core_r1 = 68.0, 105.0
stator = xcyl(core_r1, -L_CORE / 2, L_CORE / 2) - xcyl(core_r0, -L_CORE / 2 - 1, L_CORE / 2 + 1)
slots = []
for k in range(36):                                                  # 定子槽（內緣開槽，槽內放線圈）
    slots.append(Pos(0, 0, H) * Rot(360 * k / 36, 0, 0) * Pos(0, 0, core_r0 + 9) * Box(L_CORE + 2, 6, 18))
stator = stator - Compound(slots)
coil_in = [Pos(0, 0, H) * Rot(360 * k / 36, 0, 0) * Pos(0, 0, core_r0 + 9) * Box(L_CORE, 5.6, 16) for k in range(36)]
ends = []
for s in (-1, 1):
    x0 = s * L_CORE / 2
    ring = xcyl(core_r0 + 22, min(x0, x0 + s * 32), max(x0, x0 + s * 32)) - xcyl(core_r0 + 2, x0 - 40, x0 + 40)
    ends.append(ring)
rotor = xcyl(67.5, -L_CORE / 2, L_CORE / 2)
shorts = [xcyl(64, -L_CORE / 2 - 12, -L_CORE / 2) - xcyl(40, -200, 200), xcyl(64, L_CORE / 2, L_CORE / 2 + 12) - xcyl(40, -200, 200)]

# ---- 切口：前上方切掉四分之一（y<0、z>H），只切機殼、鰭片、定子與線圈，轉子與軸保留完整
cutter = box(-L_CORE / 2 - 45, L_CORE / 2 + 45, -200, 0, H, H + 200)
def cut(s):
    return s - cutter
outer = [cut(frame)] + [cut(f) for f in fins]

m.add(Compound(outer), "motor_blue", "frame", part="frame")
core_void = xcyl(R_FR - 1, X0 - 60, X1 + 60)          # 腳座、吊環只做到機殼表面，不伸進內部
m.add(Compound(feet) - core_void, "motor_blue", "feet", part="frame")
m.add(de, "motor_blue", "de")
m.add(nde, "motor_blue", "nde")
m.add(cut(cover), "motor_blue", "cover")
m.add(fan, "black_plastic", "fan")
m.add(shaft, "steel", "shaft_bar", part="shaft")
m.add(key, "steel", "shaft_key", part="shaft")
m.add(tb, "motor_blue", "tbox", part="tbox")
m.add(gland, "black_plastic", "gland", part="tbox")
m.add(tb_lid, "motor_blue", "tlid", part="tlid")
m.add(plate, "silver_label", "plate", part="tlid")
m.add(Compound([lift, lift_base]) - core_void, "steel", "lift", part="frame")
m.add(cut(stator), "dark_steel", "stator")
m.add(Compound([cut(c) for c in coil_in] + [cut(e) for e in ends]), "copper", "windings")
m.add(rotor - xcyl(D / 2 + 0.5, -300, 300), "machine_gray", "rotor_core", part="rotor")
m.add(Compound(shorts), "aluminum", "cage", part="rotor")

# ---- 拆解圖：沿軸向拉開（輸出端往 -X、風扇端往 +X），出線盒往 +Y
m.part("frame", "機殼", "固定並保護內部，外面的散熱鰭片把熱散到空氣中，下方腳座鎖在機台上。")
m.part("stator", "定子鐵心", "矽鋼片疊成，不會轉。內圈的槽用來放線圈。", (-230, 0, 0))
m.part("windings", "定子線圈", "通入三相交流電，產生會旋轉的磁場。", (-400, 0, 0))
m.part("rotor", "轉子", "鋁條和兩端短路環組成鼠籠。旋轉磁場在裡面感應出電流，推著它轉。", (-600, 0, 0))
m.part("shaft", "轉軸", "和轉子一起轉，把動力傳出去。軸上的鍵用來卡住皮帶輪或聯軸器。", (-800, 0, 0))
m.part("de", "輸出端端蓋", "裡面裝軸承，把轉軸撐在正中央。", (-960, 0, 0))
m.part("nde", "風扇端端蓋", "撐住轉軸的另一端。", (110, 0, 0))
m.part("fan", "冷卻風扇", "裝在轉軸尾端，馬達一轉就跟著吹風。", (210, 0, 0))
m.part("cover", "風扇罩", "擋住風扇避免碰傷，並引導風沿著鰭片吹。", (330, 0, 0))
m.part("tbox", "出線盒", "電源線從這裡接到線圈。", (0, 150, 0))
m.part("tlid", "出線盒蓋與銘牌", "銘牌寫著額定電壓、電流、功率和轉速。", (0, 290, 0))

m.dim("shaft_height", H, "IEC 60072-1 機座 132：軸心高 132 mm")
m.dim("foot_A", A, "IEC 132：A = 216 mm")
m.dim("foot_B", B, "IEC 132M：B = 178 mm")
m.dim("shaft_D", D, "IEC 132：D = 38 mm、E = 80 mm")
export_with_targets(m, [["Y", R_FIN + R_FR + 90, "鰭片外緣半徑 130 ＋ 出線盒含銘牌 202 mm（模型值）"],
                        ["X", 2 * 125 + 28 + 14 + E + 120, "軸伸 E 80＋端蓋＋機殼 250＋風扇罩（模型值）"]])
