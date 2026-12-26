"""FDM 3D 印表機（Ender-3 型：龍門 Z 軸、熱床走 Y、Bowden 遠端擠出）。
尺寸：整機約 440 × 440 × 465 mm、列印範圍 220 × 220 × 250 mm（3dprinting.com Creality Ender-3 規格）；
熱床 235 × 235 mm、線材 1.75 mm、噴嘴 0.4 mm（Ender-3 常見規格）。鋁擠型 2020／2040／4040 為通用斷面。
其餘零件位置依整機尺寸分配（估計）。擺法：正面（操作面、螢幕）朝 -Y。
"""
import math
from common import *

m = Model("printer3d", tol=0.15)
FW = 350.0          # 兩側立柱外距
Z_TOP = 465.0

def ext(p, q, a, b):
    """鋁擠型：p→q 中心線，斷面 a×b（a 沿第一個垂直軸）。"""
    p, q = Vector(*p), Vector(*q)
    d = q - p; L = d.length
    if abs(d.Z) > 1e-6 and abs(d.X) < 1e-6 and abs(d.Y) < 1e-6:
        b_ = Box(a, b, L)
    elif abs(d.X) > 1e-6:
        b_ = Box(L, b, a)
    else:
        b_ = Box(a, L, b)
    c = (p + q) * 0.5
    return Pos(c.X, c.Y, c.Z) * b_

# 底座：左右側軌 2040（平躺）、中央 Y 軌 4040、前後橫樑 2040
frame_alu = []
for x in (-FW / 2 + 20, FW / 2 - 20):
    frame_alu.append(ext((x, -190, 10), (x, 190, 10), 40, 20))
frame_alu.append(ext((0, -190, 20), (0, 190, 20), 40, 40))
for y in (-170, 170):
    frame_alu.append(ext((-FW / 2 + 40, y, 10), (FW / 2 - 40, y, 10), 20, 40))
# 立柱 2040、頂橫樑 2040
for x in (-FW / 2 + 10, FW / 2 - 10):
    frame_alu.append(ext((x, 0, 20), (x, 0, Z_TOP - 20), 20, 40))
frame_alu.append(ext((-FW / 2, 0, Z_TOP - 10), (FW / 2, 0, Z_TOP - 10), 20, 40))

# 熱床（235×235）＋ Y 托架＋調平旋鈕
ZB = 72.0
bed = Pos(0, 0, ZB) * Box(235, 235, 3, align=(Align.CENTER, Align.CENTER, Align.MIN))
sheet = Pos(0, 0, ZB + 3) * Box(235, 235, 1, align=(Align.CENTER, Align.CENTER, Align.MIN))
carriage = Pos(0, 0, ZB - 32) * Box(150, 190, 6, align=(Align.CENTER, Align.CENTER, Align.MIN))
wheels, springs = [], []
for sx in (-1, 1):
    for sy in (-1, 1):
        wheels.append(Pos(sx * 100, sy * 100, ZB - 26) * Cylinder(14, 10))      # 調平輪
        springs.append(Pos(sx * 100, sy * 100, ZB - 16) * (Cylinder(4, 20) - Cylinder(1, 30)))

# 正在列印的小零件（PLA）
ZX = 190.0
pla = Pos(0, -55, ZB + 4) * Box(30, 30, ZX - 64 - 6 - ZB - 4 - 0.4, align=(Align.CENTER, Align.CENTER, Align.MIN))  # 正在列印的零件

# X 龍門（2020）＋ X 馬達＋左右 Z 托架＋X 皮帶
x_rail = ext((-FW / 2 + 20, -30, ZX), (FW / 2 - 20, -30, ZX), 20, 20)
x_motor = Pos(-FW / 2 + 5, -55, ZX) * Box(42, 42, 40)                          # X 馬達
z_br_l = Pos(-FW / 2 + 5, -30, ZX) * Box(50, 16, 70)                           # 左側 Z 托架
z_br_r = Pos(FW / 2 - 5, -30, ZX) * Box(30, 16, 60)
x_belt = Pos(0, -45, ZX + 12) * Box(FW - 60, 2, 6)

# 列印頭
head = Pos(0, -55, ZX - 20) * Box(46, 40, 62)
head = safe_fillet(head, head.edges().filter_by(Axis.Z), 5)
heater = Pos(0, -55, ZX - 64) * Box(22, 20, 14, align=(Align.CENTER, Align.CENTER, Align.MIN))   # 加熱塊
nozzle = Pos(0, -55, ZX - 64) * Cone(0.4, 3.5, 6, align=(Align.CENTER, Align.CENTER, Align.MAX)) # 噴嘴
fan_cover = Pos(0, -35, ZX - 10) * Box(30, 6, 30)                                                # 風扇蓋

# Z 軸：馬達＋導螺桿＋銅螺帽
z_motor = Pos(-FW / 2 + 5, -30, 45) * Box(42, 42, 40)
z_rod = Pos(-FW / 2 + 5, -30, 65) * Cylinder(4, Z_TOP - 120, align=(Align.CENTER, Align.CENTER, Align.MIN))
z_nut = Pos(-FW / 2 + 5, -30, ZX - 12) * Cylinder(11, 4) + Pos(-FW / 2 + 5, -30, ZX - 4) * Cylinder(6, 12)

# 擠出機（Bowden，左立柱上）＋鐵氟龍管
EX = Vector(-FW / 2 - 20, 0, 320)
ex_body = Pos(EX.X, EX.Y, EX.Z) * Box(40, 42, 42)
ex_arm = Pos(EX.X, EX.Y - 26, EX.Z + 6) * Box(40, 10, 40)
path = Spline((EX.X, EX.Y - 26, EX.Z + 26), (EX.X + 20, -30, EX.Z + 100), (-60, -60, ZX + 150), (0, -55, ZX + 11))
prof = Plane(origin=path @ 0, z_dir=path % 0) * Circle(2.0)
bowden = sweep(prof, path)

# 料架（頂樑上）
spool_base = Pos(0, 20, Z_TOP - 10) * Box(30, 20, 20)
spool_rod = Pos(0, 75, Z_TOP - 10) * (Rot(90, 0, 0) * Cylinder(6, 90))

# 電源供應器（右側）與控制盒＋螢幕（前右）
PSU = Pos(FW / 2 + 25, 40, 150) * Box(50, 115, 215)
ctrl_box = Pos(FW / 2 - 40, -190, 40) * Box(100, 20, 60)
lcd_box = Pos(FW / 2 - 70, -205, 35) * Rot(-20, 0, 0) * Box(98, 20, 64)
lcd_screen = Pos(FW / 2 - 78, -216, 37) * Rot(-20, 0, 0) * Box(62, 1.0, 46)
lcd_knob = Pos(FW / 2 - 33, -216, 37) * Rot(-20, 0, 0) * (Rot(90, 0, 0) * Cylinder(8, 12))

# Y 馬達（後）與皮帶
y_motor = Pos(0, 205, 25) * Box(42, 30, 42)
y_belt = Pos(0, 0, 41) * Box(6, 380, 2)

# ---- 依零件分組加入
m.add(Compound(frame_alu), "black_alu", "frame_alu", part="frame")
m.add(Compound([y_motor, y_belt]), "black_plastic", "frame_ydrive", part="frame")

m.add(Compound([bed, carriage]), "aluminum", "bed_alum", part="bed")
m.add(Compound([sheet] + wheels), "black_plastic", "bed_black", part="bed")
m.add(Compound(springs), "steel", "bed_steel", part="bed")
m.add(pla, "pla_orange", "print", part="bed")

m.add(x_rail, "black_alu", "xgantry_alu", part="x_gantry")
m.add(Compound([x_motor, z_br_l, z_br_r, x_belt]), "black_plastic", "xgantry_black", part="x_gantry")

m.add(head, "black_plastic", "hotend_body", part="hotend")
m.add(heater, "aluminum", "hotend_heater", part="hotend")
m.add(nozzle, "brass", "hotend_nozzle", part="hotend")
m.add(fan_cover, "pla_white", "hotend_fan", part="hotend")

m.add(z_motor, "black_plastic", "z_motor", part="z_axis")
m.add(z_rod, "steel", "z_rod", part="z_axis")
m.add(z_nut, "brass", "z_nut", part="z_axis")

m.add(ex_body, "black_plastic", "extruder_body", part="extruder")
m.add(ex_arm, "red_plastic", "extruder_arm", part="extruder")

m.add(bowden, "pla_white", "bowden")

m.add(spool_base, "black_plastic", "spool_base", part="spool_holder")
m.add(spool_rod, "steel", "spool_rod", part="spool_holder")

m.add(PSU, "black_plastic", "psu")

m.add(Compound([ctrl_box, lcd_box]), "black_plastic", "control_box", part="control")
m.add(lcd_screen, "pla_white", "control_lcd", part="control")
m.add(lcd_knob, "steel", "control_knob", part="control")

# ---- 拆解圖：熱床／橫樑／噴頭往 -Y 拉開，升降螺桿與擠出機往 -X，料架往上，電源往 +X，控制面板往前右
m.part("frame", "框架", "支撐整台機器並讓各個零件固定對準，底部還有馬達與皮帶負責前後移動熱床。")
m.part("bed", "熱床與成品", "加熱板會保溫讓列印中的成品牢牢黏住不翹邊，四個旋鈕用來調整平台水平。", ex=(0, -320, 0))
m.part("x_gantry", "橫移橫梁", "承載噴頭組左右移動，側邊的馬達與皮帶拉動噴頭，整根橫梁也能跟著上下升降。", ex=(0, -195, 0))
m.part("hotend", "噴頭組", "把線材加熱熔化，再從細小的黃銅噴嘴擠出一層一層的形狀，風扇負責散熱。", ex=(0, -320, 0))
m.part("z_axis", "升降螺桿", "馬達帶動螺桿旋轉，配合銅螺帽推動橫梁平穩上下移動，控制每一層的高度。", ex=(-110, 0, 0))
m.part("extruder", "擠出機", "夾住塑膠線材並以穩定的速度往導管裡推，讓噴頭持續有材料可以擠出。", ex=(-220, 0, 0))
m.part("bowden", "鐵氟龍導管", "光滑的細管把線材從擠出機一路順暢導引到噴頭，避免移動時拉扯或卡住。", ex=(0, -210, 100))
m.part("spool_holder", "料架", "固定在頂端用來掛上整捲線材，讓線材在列印時能順著旋轉輕鬆拉出。", ex=(0, 0, 110))
m.part("psu", "電源供應器", "把插座的交流電轉成穩定低壓直流電，安全供應熱床、噴頭與各顆馬達使用。", ex=(120, 0, 0))
m.part("control", "控制面板", "螢幕顯示溫度和列印進度，轉動旁邊的旋鈕可以選擇檔案與調整機器設定。", ex=(150, -110, 0))

alu = frame_alu + [x_rail]
black = [sheet] + wheels + [x_motor, z_br_l, z_br_r, head, z_motor, ex_body, spool_base, PSU, ctrl_box, lcd_box, y_motor, y_belt, x_belt]
alum = [bed, carriage, heater]
steel = springs + [z_rod, spool_rod, lcd_knob]
white = [fan_cover, bowden, lcd_screen]

allc = Compound(alu + black + alum + steel + white)
bb = allc.bounding_box()
print("bbox", bb.min, bb.max)
m.dim("width", bb.size.X, "3dprinting.com Ender-3：440 mm")
m.dim("depth", bb.size.Y, "同上：440 mm")
m.dim("height", bb.size.Z, "同上：465 mm")
m.dim("bed_size", 235, "Ender-3 熱床 235 × 235 mm（列印範圍 220 × 220）")
m.dim("z_build_height", 250, "列印高度 250 mm（龍門行程，示意位置 Z=190）")
m.export()
