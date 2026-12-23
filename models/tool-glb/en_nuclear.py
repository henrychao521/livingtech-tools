"""核能發電廠（壓水式 PWR，沿海、海水冷卻版；教學用縮尺模型）。
為什麼沒有冷卻塔：台灣的核一～核三廠都設在海邊，用海水直接冷卻冷凝器（取水口取海水、出水口排回海），
所以不做雙曲線冷卻塔，改做取水口、出水口與防波堤（台電核能發電廠簡介；核三廠位於屏東恆春馬鞍山海邊）。
部件（每部機組）：圍阻體（圓柱＋半球頂）、輔助廠房、燃料廠房、汽機廠房（內有汽輪機與發電機，前牆只到 12 m、屋頂剖開一段）、
排氣煙囪；全廠共用：海水取水口（進水渠＋抽水機房＋防波堤）、出水口（排水渠）、開關場與輸電鐵塔。
尺寸：圍阻體內徑約 40 m、總高約 65 m（PWR 大型乾式圍阻體常見值，估計）；
汽機廠房約 100 × 40 × 35 m、輔助廠房約 40 × 30 × 30 m（估計）；兩部機組間距 140 m（估計）。
擺法：海在 -Y（model-viewer 正面先看到海岸與取水口），廠房在陸上，地面 z=0、海面 z=-2 m。
"""
import math
from ep_util import *

M = 1000.0
m = Model("nuclear", tol=80.0, ang=0.3)
R_C = 21 * M                 # 圍阻體外半徑（內徑 40 m＋壁厚約 1 m）
H_CYL = 44 * M               # 圓柱段高
Y_SHORE = -60 * M            # 海岸線
X_HALF, Y_BACK, Y_FRONT = 165 * M, 170 * M, -140 * M
UNITS = (-70 * M, 70 * M)

land = box(-X_HALF, X_HALF, Y_SHORE, Y_BACK, -6 * M, 0)
sea = box(-X_HALF, X_HALF, Y_FRONT, Y_SHORE, -6 * M, -2 * M)

cont, aux, tb_wall, roof, turb, gen, stack = [], [], [], [], [], [], []
for ux in UNITS:
    cy = 70 * M
    shell = Pos(ux, cy, 0) * Cylinder(R_C, H_CYL, align=(Align.CENTER, Align.CENTER, Align.MIN))
    dome = Pos(ux, cy, H_CYL) * (Sphere(R_C) & Pos(0, 0, R_C / 2) * Box(2 * R_C + 1, 2 * R_C + 1, R_C))
    cont.append(shell.fuse(dome))
    cont.append(Pos(ux, cy, 0) * Cylinder(R_C + 1.5 * M, 3 * M, align=(Align.CENTER, Align.CENTER, Align.MIN)))  # 基座環
    # 輔助廠房（圍阻體旁）、燃料廠房（另一側）
    side = 1 if ux > 0 else -1
    aux.append(box(ux - side * (R_C - 2 * M), ux - side * (R_C + 34 * M), cy - 20 * M, cy + 20 * M, 0, 30 * M))
    aux.append(box(ux + side * (R_C - 2 * M), ux + side * (R_C + 22 * M), cy - 12 * M, cy + 18 * M, 0, 22 * M))
    # 排氣煙囪（貼輔助廠房）
    sx = ux - side * (R_C + 30 * M)
    stack.append(Pos(sx, cy + 24 * M, 0) * Cylinder(2.2 * M, 75 * M, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    # 汽機廠房：圍阻體前方（靠海），長邊沿 X；屋頂開一段看汽輪機
    ty0, ty1 = cy - R_C - 6 * M, cy - R_C - 46 * M
    tx0, tx1 = ux - 50 * M, ux + 50 * M
    W = 1.2 * M
    tb_wall += [box(tx0, tx1, ty1, ty1 + W, 0, 12 * M), box(tx0, tx1, ty0 - W, ty0, 0, 35 * M),
                box(tx0, tx0 + W, ty1, ty0, 0, 35 * M), box(tx1 - W, tx1, ty1, ty0, 0, 35 * M)]
    roof += [box(tx0, ux - 20 * M, ty1, ty0, 35 * M, 37 * M), box(ux + 30 * M, tx1, ty1, ty0, 35 * M, 37 * M)]
    # 汽輪機（高壓＋兩低壓缸）＋發電機，沿 X 一字排開
    tyc = (ty0 + ty1) / 2
    turb.append(box(ux - 40 * M, ux + 32 * M, tyc - 8 * M, tyc + 8 * M, 0, 14 * M))          # 運轉層平台
    for x0, ln, r in ((-36, 10, 4.5), (-24, 14, 7), (-8, 14, 7)):
        turb.append(Pos(ux + x0 * M + ln * M / 2, tyc, 18 * M) * Rot(0, 90, 0) * Cylinder(r * M, ln * M))
    gen.append(Pos(ux + 14 * M, tyc, 18 * M) * Rot(0, 90, 0) * Cylinder(4.5 * M, 14 * M))
    gen.append(Pos(ux + 24 * M, tyc, 18 * M) * Rot(0, 90, 0) * Cylinder(3 * M, 4 * M))         # 勵磁機
    # 主蒸汽管：圍阻體 → 汽機廠房
    turb.append(rod((ux - 8 * M, cy - R_C + 1 * M, 20 * M), (ux - 8 * M, ty0 - 1 * M, 20 * M), 1.2 * M))
    turb.append(rod((ux + 8 * M, cy - R_C + 1 * M, 20 * M), (ux + 8 * M, ty0 - 1 * M, 20 * M), 1.2 * M))

# 海水取水（西側）：防波堤圍出取水池 → 進水渠 → 抽水機房 → 冷卻水管（實際埋在地下，這裡畫在地面）→ 汽機廠房冷凝器
breakwater = [box(-163 * M, -155 * M, -125 * M, Y_SHORE, -6 * M, 4 * M),
              box(-163 * M, -95 * M, -133 * M, -125 * M, -6 * M, 4 * M)]
intake_ch = box(-140 * M, -112 * M, Y_SHORE - 1 * M, -30 * M, -6 * M, -2 * M)        # 進水渠（切進陸地，水面與海面同高）
pump = box(-150 * M, -100 * M, -30 * M, -12 * M, 0, 14 * M)                          # 抽水機房
R_CW = 2.5 * M
cw_pipes = [rod((-118 * M, -12.5 * M, R_CW), (-118 * M, -4 * M, R_CW), R_CW),
            rod((-118 * M, -4 * M, R_CW), (UNITS[1] - 10 * M, -4 * M, R_CW), R_CW)]
for ux in UNITS:
    cw_pipes.append(rod((ux - 10 * M, -4 * M, R_CW), (ux - 10 * M, 6 * M, R_CW), R_CW))
# 溫排水（東側）：各機組排水渠 → 排水幹渠 → 出水口導流堤（遠離取水口，避免熱水回流）
DZ0, DZ1 = -4 * M, -1.2 * M
outfall = [box(-46 * M, 126 * M, -22 * M, -14 * M, DZ0, DZ1),
           box(114 * M, 126 * M, Y_SHORE - 1 * M, -14 * M, DZ0, DZ1)]
for ux in UNITS:
    outfall.append(box(ux + 24 * M, ux + 32 * M, -14.5 * M, 3.5 * M, DZ0, DZ1))
jetty = [box(108 * M, 112 * M, -100 * M, Y_SHORE, -6 * M, 3 * M), box(128 * M, 132 * M, -100 * M, Y_SHORE, -6 * M, 3 * M)]
# 開關場＋輸電鐵塔（廠區後方）
switch = box(-60 * M, 60 * M, 120 * M, 160 * M, 0, 0.5 * M)
pyl = []
for px in (-40 * M, 40 * M):
    py = 140 * M
    for dx in (-3 * M, 3 * M):
        for dy in (-3 * M, 3 * M):
            pyl.append(rod((px + dx, py + dy, 0.5 * M), (px + dx * 0.25, py + dy * 0.25, 42 * M), 0.4 * M))
    for z, w in ((32 * M, 11 * M), (40 * M, 8 * M)):
        pyl.append(box(px - w, px + w, py - 0.5 * M, py + 0.5 * M, z, z + 1.5 * M))

m.add(Compound(cont), "concrete", "containment")
m.add(Compound(aux), "white_plastic", "aux")
m.add(Compound(stack), "machine_gray", "stack")
m.add(Compound(tb_wall), "wall_blue", "turbine_hall")
m.add(Compound(roof), "roof_gray", "roof")
m.add(Compound(turb), "steel", "turbine")
m.add(Compound(gen), "red_plastic", "generator")
# 渠道在陸地上挖開（水面低於地面）
for ch in [intake_ch] + outfall:
    bb = ch.bounding_box()
    land = land - box(bb.min.X, bb.max.X, bb.min.Y, bb.max.Y, -6.5 * M, 1 * M)
m.add(land, "grass", "land", part="site")
m.add(Compound([sea, intake_ch] + outfall), "sea", "sea", part="site")
m.add(pump, "white_plastic", "pump", part="intake")
m.add(Compound(breakwater), "concrete", "breakwater", part="intake")
m.add(Compound(jetty), "concrete", "jetty")
m.add(Compound(cw_pipes), "dark_steel", "cw_pipes")
m.add(switch, "ground", "switchyard", part="switchyard")
m.add(Compound(pyl), "bridge_steel", "pylon", part="switchyard")

# ---- 拆解圖：海與陸地留原位；圍阻體與汽機廠房屋頂往上掀，露出汽輪機與發電機；周邊設施依方位拉開
m.part("site", "廠區陸地與海洋", "電廠蓋在海邊，海水從西側渠道抽進來冷卻，再從東側排水渠排回海裡。")
m.part("containment", "圍阻體", "裡面裝反應爐，用厚實的鋼筋混凝土密封，防止輻射外洩。", ex=(0, 0, 110 * M))
m.part("aux", "輔助與燃料廠房", "輔助廠房處理冷卻水與安全系統，燃料廠房用來存放與搬運核燃料。", ex=(0, 0, 10 * M))
m.part("stack", "排氣煙囪", "過濾後的廠房通風空氣從這裡往高處排出，並持續監測是否有異常。", ex=(0, 25 * M, 10 * M))
m.part("turbine_hall", "汽機廠房", "包圍並保護汽輪機與發電機，隔絕風雨並降低運轉時的噪音。", ex=(0, -25 * M, 10 * M))
m.part("turbine", "汽輪機", "高壓蒸汽從管路送進來推動葉片旋轉，把熱能轉換成機械能。", ex=(0, -25 * M, 55 * M))
m.part("generator", "發電機", "和汽輪機同一根軸一起轉動，把機械能轉換成電力。", ex=(0, -25 * M, 80 * M))
m.part("roof", "汽機廠房屋頂", "蓋在汽機廠房上方遮風擋雨，保護內部的汽輪機與發電機。", ex=(0, -25 * M, 85 * M))
m.part("intake", "海水取水設施", "防波堤擋住海浪圍出平靜水面，抽水機房把乾淨的海水抽進廠內。", ex=(-55 * M, -20 * M, 25 * M))
m.part("cw_pipes", "冷卻水管", "把抽上來的海水送到汽機廠房下方，讓用過的蒸汽冷卻變回水。", ex=(0, -60 * M, 15 * M))
m.part("jetty", "出水口導流堤", "引導冷卻後的溫排水往外海流，避免熱水回流到取水口。", ex=(0, -45 * M, 25 * M))
m.part("switchyard", "開關場與鐵塔", "集合並切換兩部機組發出的電力，再經由輸電鐵塔把電送出去。", ex=(0, 65 * M, 10 * M))

m.dim("containment_d", 2 * R_C, "圍阻體外徑約 42 m（內徑約 40 m，估計）")
m.dim("containment_h", H_CYL + R_C, "圍阻體總高約 65 m（估計）")
m.dim("units", 2, "兩部機組（核三廠為兩部 PWR 機組）")
export_with_targets(m, [["X", 2 * X_HALF, "沙盤寬 340 m（模型值）"], ["Z", 75 * M + 6 * M, "排氣煙囪 75 m＋地基 6 m"]])
