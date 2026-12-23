"""燃煤火力發電廠（單部機組，沿海、海水冷卻；教學用縮尺模型）。
流程照順序排：煤場（露天煤堆＋堆取料機軌道）→ 輸煤廊（斜向皮帶廊）→ 鍋爐房（最高的廠房，旁邊是煤倉間）
→ 煙氣經靜電集塵器、排煙脫硫塔 → 高煙囪；鍋爐產生的蒸汽 → 汽機廠房（汽輪機＋發電機，前牆只到 12 m、屋頂剖開一段）
→ 主變壓器 → 輸電鐵塔與輸電線。冷凝器用海水冷卻（取水渠），所以同樣不需要冷卻塔。
尺寸：煙囪高 200 m、頂部外徑 10 m、底徑 20 m（大型燃煤機組常見值，估計；台中電廠煙囪約 250 m）；
鍋爐房約 60 × 60 × 95 m、汽機廠房約 110 × 40 × 35 m（550～800 MW 機組常見值，估計）；
煙囪頂端紅白相間為航空障礙標示（民航法規要求高聳結構物塗裝，色帶比例為示意）。
擺法：汽機廠房在前（-Y，靠海），煤場在 +X，煙囪在後；地面 z=0。
"""
import math
from ep_util import *

M = 1000.0
m = Model("fossil", tol=80.0, ang=0.3)
XH, Y0, Y1 = 170 * M, -120 * M, 150 * M
Y_SHORE = -90 * M

land = box(-XH, XH, Y_SHORE, Y1, -6 * M, 0)
sea = box(-XH, XH, Y0, Y_SHORE, -6 * M, -2 * M)
intake = box(-60 * M, -45 * M, Y_SHORE - 1 * M, -45 * M, -6 * M, -2 * M)
land = land - box(-60 * M, -45 * M, Y_SHORE - 1 * M, -45 * M, -6.5 * M, 1 * M)

# 鍋爐房＋煤倉間
BX, BY = -40 * M, 30 * M
boiler = box(BX - 30 * M, BX + 30 * M, BY - 30 * M, BY + 30 * M, 0, 95 * M)
boiler_top = box(BX - 20 * M, BX + 20 * M, BY - 20 * M, BY + 20 * M, 95 * M, 102 * M)
bunker = box(BX + 30 * M, BX + 45 * M, BY - 30 * M, BY + 30 * M, 0, 70 * M)
# 汽機廠房（鍋爐房前方），前牆只到 12 m、屋頂剖開一段露出汽輪機
TY0, TY1 = BY - 35 * M, BY - 75 * M
TX0, TX1 = -100 * M, 10 * M
W = 1.2 * M
twall = [box(TX0, TX1, TY1, TY1 + W, 0, 12 * M), box(TX0, TX1, TY0 - W, TY0, 0, 35 * M),
         box(TX0, TX0 + W, TY1, TY0, 0, 35 * M), box(TX1 - W, TX1, TY1, TY0, 0, 35 * M)]
troof = [box(TX0, -75 * M, TY1, TY0, 35 * M, 37 * M), box(-15 * M, TX1, TY1, TY0, 35 * M, 37 * M)]
tyc = (TY0 + TY1) / 2
turb = [box(-90 * M, -10 * M, tyc - 8 * M, tyc + 8 * M, 0, 14 * M)]
for x0, ln, r in ((-86, 10, 4.5), (-74, 12, 6), (-60, 12, 6)):
    turb.append(Pos(x0 * M + ln * M / 2, tyc, 18 * M) * Rot(0, 90, 0) * Cylinder(r * M, ln * M))
gen = [Pos(-40 * M, tyc, 18 * M) * Rot(0, 90, 0) * Cylinder(4.5 * M, 14 * M),
       Pos(-29 * M, tyc, 18 * M) * Rot(0, 90, 0) * Cylinder(3 * M, 4 * M)]
steam = [rod((BX - 10 * M, BY - 29 * M, 28 * M), (BX - 10 * M, TY0 - 1 * M, 28 * M), 1.5 * M), rod((BX + 5 * M, BY - 29 * M, 28 * M), (BX + 5 * M, TY0 - 1 * M, 28 * M), 1.5 * M)]   # 主蒸汽管
# 主變壓器（汽機廠房西側）
xfmr = [box(TX0 - 22 * M, TX0 - 8 * M, tyc - 8 * M, tyc + 8 * M, 0, 10 * M)]
fins = [box(TX0 - 23 * M, TX0 - 7 * M, tyc + y - 0.4 * M, tyc + y + 0.4 * M, 1 * M, 9 * M) for y in (-6 * M, -3 * M, 0, 3 * M, 6 * M)]
# 煙氣處理：集塵器 → 脫硫塔 → 煙囪（在鍋爐房後方）
esp = box(BX - 25 * M, BX + 25 * M, BY + 40 * M, BY + 65 * M, 0, 35 * M)
fgd = Pos(BX + 45 * M, BY + 80 * M, 0) * Cylinder(10 * M, 45 * M, align=(Align.CENTER, Align.CENTER, Align.MIN))
duct = [box(BX - 15 * M, BX + 15 * M, BY + 30 * M, BY + 40 * M, 50 * M, 62 * M),     # 鍋爐 → 集塵器
        box(BX + 25 * M, BX + 40 * M, BY + 58 * M, BY + 74 * M, 20 * M, 30 * M),     # 集塵器 → 脫硫塔
        box(BX + 45 * M, BX + 65 * M, BY + 75 * M, BY + 85 * M, 35 * M, 43 * M)]     # 脫硫塔 → 煙囪
CX, CY = BX + 75 * M, BY + 80 * M
H_CH = 200 * M
chimney = Solid.make_cone(10 * M, 5 * M, H_CH - 30 * M, Plane(origin=(CX, CY, 0)))
bands = []
for k in range(3):                                     # 頂端 30 m：紅白相間（各 5 m）
    z0 = H_CH - 30 * M + k * 10 * M
    bands.append(Pos(CX, CY, z0) * Cylinder(5 * M, 5 * M, align=(Align.CENTER, Align.CENTER, Align.MIN)))
whites = [Pos(CX, CY, H_CH - 25 * M + k * 10 * M) * Cylinder(5 * M, 5 * M, align=(Align.CENTER, Align.CENTER, Align.MIN)) for k in range(3)]
# 煤場：露天煤堆（長條稜錐）＋堆取料機軌道＋斜向輸煤廊（煤場 → 煤倉間頂）
coal = []
for cy_ in (15 * M, 90 * M):
    prof = [(-12 * M, 0), (12 * M, 0), (2 * M, 12 * M), (-2 * M, 12 * M)]
    face = Plane.XZ * make_face(Polyline(*prof, close=True))
    pile = extrude(face, amount=70 * M)                # 沿 -Y
    coal.append(Pos(110 * M, cy_ + 35 * M, 0) * pile)
rails = [box(124 * M, 126 * M, -20 * M, 130 * M, 0, 0.8 * M), box(94 * M, 96 * M, -20 * M, 130 * M, 0, 0.8 * M)]
stacker = [box(92 * M, 98 * M, 30 * M, 38 * M, 0.8 * M, 14 * M), bar((95 * M, 34 * M, 14 * M), (115 * M, 34 * M, 8 * M), 2.5 * M)]
conv_p0 = Vector(110 * M, -30 * M, 4 * M)
conv_p1 = Vector(BX + 45 * M, BY - 10 * M, 66 * M)
conveyor = [bar((conv_p0.X, conv_p0.Y, conv_p0.Z), (conv_p1.X, conv_p1.Y, conv_p1.Z), 6 * M, 5 * M)]
transfer = box(105 * M, 116 * M, -36 * M, -24 * M, 0, 12 * M)                         # 轉運站
conv_leg = [bar((conv_p0.X + t * (conv_p1.X - conv_p0.X), conv_p0.Y + t * (conv_p1.Y - conv_p0.Y), 0),
                (conv_p0.X + t * (conv_p1.X - conv_p0.X), conv_p0.Y + t * (conv_p1.Y - conv_p0.Y),
                 conv_p0.Z + t * (conv_p1.Z - conv_p0.Z) - 3 * M), 1.5 * M) for t in (0.3, 0.55, 0.8)]
conv_ground = bar((95 * M, -30 * M, 2 * M), (120 * M, -30 * M, 2 * M), 3 * M)            # 煤場底部皮帶
# 冷卻水管（取水渠 → 汽機廠房冷凝器）
cw = [rod((-52.5 * M, -46 * M, 2.5 * M), (-52.5 * M, TY1 + 2 * M, 2.5 * M), 2.5 * M)]
# 輸電：鐵塔兩座＋導線
pyl, wires = [], []
TOW = [(-140 * M, -10 * M), (-140 * M, 90 * M)]
for px, py in TOW:
    for dx in (-3 * M, 3 * M):
        for dy in (-3 * M, 3 * M):
            pyl.append(rod((px + dx, py + dy, 0), (px + dx * 0.25, py + dy * 0.25, 45 * M), 0.4 * M))
    for z, w in ((34 * M, 11 * M), (42 * M, 8 * M)):
        pyl.append(box(px - w, px + w, py - 0.5 * M, py + 0.5 * M, z, z + 1.5 * M))
for xo in (-10 * M, 10 * M, -7 * M, 7 * M):
    zz = 34 * M if abs(xo) > 8 * M else 42 * M
    wires.append(rod((TOW[0][0] + xo, TOW[0][1], zz - 0.3 * M), (TOW[1][0] + xo, TOW[1][1], zz - 0.3 * M), 0.25 * M))
    wires.append(rod((TX0 - 15 * M, tyc, 10 * M), (TOW[0][0] + xo, TOW[0][1], zz - 0.3 * M), 0.25 * M))

m.add(land, "grass", "land", part="site")
m.add(Compound([sea, intake]), "sea", "sea", part="site")
m.add(Compound(coal), "coal", "coal", part="coal_yard")
m.add(Compound(rails), "steel", "rails", part="coal_yard")
m.add(Compound(stacker + conveyor + conv_leg + [conv_ground]), "machine_orange", "conveyor_belt", part="conveyor")
m.add(transfer, "concrete", "transfer", part="conveyor")
m.add(bunker, "machine_gray", "bunker")
m.add(Compound([boiler, boiler_top]), "white_plastic", "boiler_body", part="boiler")
m.add(Compound(steam), "steel", "steam", part="boiler")
m.add(Compound(twall), "wall_blue", "twall", part="turbine_hall")
m.add(Compound(cw), "dark_steel", "cw", part="turbine_hall")
m.add(Compound(troof), "roof_gray", "roof")
m.add(Compound(turb), "steel", "turbine")
m.add(Compound(gen), "red_plastic", "generator")
m.add(Compound([esp] + duct + [fgd]), "concrete", "flue")
m.add(Compound([chimney] + whites), "white_plastic", "chimney_body", part="chimney")
m.add(Compound(bands), "red_plastic", "chimney_bands", part="chimney")
m.add(Compound(xfmr + fins), "machine_green", "transformer", part="power_out")
m.add(Compound(pyl + wires), "bridge_steel", "pylon", part="power_out")

# ---- 拆解圖：陸地、海與汽機廠房留原位，鍋爐、屋頂與發電機組往上掀，其餘依流程向四周拉開
m.part("site", "廠區與海水", "廠房蓋在岸邊，海邊的取水渠把海水引進廠內，幫蒸汽冷卻降溫。")
m.part("coal_yard", "煤場", "露天存放備用的燃煤，旁邊的軌道讓堆取料機能來回堆煤和取煤。", (55 * M, 0, 0))
m.part("conveyor", "輸煤系統", "堆取料機把煤送上轉運站和斜向輸送帶，一路運到煤倉間上方。", (45 * M, 0, 30 * M))
m.part("bunker", "煤倉間", "暫存送來的燃煤，再定量送進鍋爐，讓發電能夠連續不斷地進行。", (25 * M, 15 * M, 45 * M))
m.part("boiler", "鍋爐房", "燃燒煤粉把水加熱成高溫高壓蒸汽，再經主蒸汽管送去推動汽輪機。", (0, 15 * M, 55 * M))
m.part("turbine_hall", "汽機廠房", "保護裡面的汽輪機和發電機免受風雨侵襲，下方連著海水冷卻水管。")
m.part("roof", "廠房屋頂", "遮蔽汽機廠房上方，避免風雨直接打到汽輪機與發電機，同時隔熱與隔音。", (0, 0, 72 * M))
m.part("turbine", "汽輪機", "高溫高壓蒸汽衝擊葉片帶動轉軸，把熱能轉換成推動發電機的動能。", (0, 0, 45 * M))
m.part("generator", "發電機", "跟著汽輪機一起轉動，把動能轉換成電能，再送到主變壓器。", (0, 0, 68 * M))
m.part("flue", "集塵與脫硫", "煙氣先經過靜電集塵器去除灰塵，再到脫硫塔去除硫氧化物。", (0, 55 * M, 0))
m.part("chimney", "煙囪", "把處理後的煙氣往高空排放，頂端的紅白條紋用來提醒飛機避開。", (30 * M, 80 * M, 0))
m.part("power_out", "變壓與輸電", "主變壓器把電壓升高，減少輸送損耗，再經輸電鐵塔與電線送出。", (-55 * M, 0, 0))

m.dim("chimney_h", H_CH, "煙囪 200 m（大型燃煤機組常見值，估計；台中電廠約 250 m）")
m.dim("boiler_h", 102 * M, "鍋爐房約 95 m＋頂部構造（估計）")
export_with_targets(m, [["Z", H_CH + 6 * M, "煙囪 200 m＋地基 6 m"], ["X", 2 * XH, "沙盤寬 340 m（模型值）"]])
