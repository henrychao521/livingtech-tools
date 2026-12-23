"""水力發電廠（混凝土重力壩＋壩後式發電廠，教學用縮尺模型，河谷剖切成沙盤）。
部件：壩體、上游水庫水面、進水口、壓力鋼管（2 條）、下游廠房（前牆只到半高、屋頂只蓋後半，
看得到 2 組立軸法蘭西斯水輪機＋發電機）、尾水渠、兩岸山體。
尺寸：壩高 100 m、壩頂寬 8 m、下游坡 1:0.8、上游面垂直——混凝土重力壩的典型斷面（常見值，估計；
台灣例：翡翠水庫壩高 122.5 m〔台北翡翠水庫管理局〕，為拱壩，本件採較易看懂的重力壩斷面）。
壩頂長 220 m（為了沙盤比例縮短，估計）。壓力鋼管內徑 6 m、廠房 90 × 30 × 25 m、
發電機定子外徑約 14 m（大型水力機組常見值，估計）。正常蓄水位 92 m（壩頂下 8 m，估計）。
擺法：下游朝 -Y（model-viewer 正面先看到廠房與壩下游面），水庫在 +Y，地面 z=0。
"""
import math
from ep_util import *

M = 1000.0
m = Model("hydro", tol=60.0, ang=0.3)
H, CREST, SLOPE = 100 * M, 8 * M, 0.8
L = 220 * M                            # 壩頂長
WL = 92 * M                            # 水庫水位
Y_UP = 170 * M                         # 水庫往上游延伸
Y_DN = -200 * M                        # 下游沙盤邊
toe = -(CREST + (H - 10 * M) * SLOPE)  # 下游坡腳 y（坡從壩頂下 10 m 開始）

# ---- 壩體：YZ 斷面擠出成 X 向
sec = [(0, 0), (0, H), (-CREST, H), (-CREST, H - 10 * M), (toe, 0)]
dam = extrude(Plane.YZ.offset(-L / 2) * make_face(Polyline(*[(y, z) for y, z in sec], close=True)), amount=L)
# 壩頂路面護欄
rail = [box(-L / 2, L / 2, -0.6 * M, 0, H, H + 1.2 * M), box(-L / 2, L / 2, -CREST, -CREST + 0.6 * M, H, H + 1.2 * M)]
# 溢洪道閘門墩（壩頂中央，示意）
piers = [box(x - 1.5 * M, x + 1.5 * M, -CREST - 1 * M, 1 * M, H, H + 8 * M) for x in (-30 * M, -10 * M, 10 * M, 30 * M)]
gates = [box(x - 8.5 * M, x + 8.5 * M, 0.5 * M, 1.5 * M, WL - 2 * M, H + 4 * M) for x in (-20 * M, 0, 20 * M)]
hoist = box(-32 * M, 32 * M, -CREST - 1 * M, 1 * M, H + 8 * M, H + 10 * M)

# ---- 兩岸山體：沿 Y 用幾個梯形斷面放樣；壩下游逐漸降低，讓正面看得到廠房
hills = []
HW = 50 * M                                       # 山體寬
STATIONS = [(Y_UP, 1.0), (-10 * M, 1.0), (toe - 10 * M, 0.30), (Y_DN, 0.10)]   # (y, 高度比例)
for s in (-1, 1):
    x0 = s * L / 2
    secs = []
    for y, k in STATIONS:
        prof = [(x0, 0), (x0, (H + 10 * M) * k), (x0 + s * 20 * M, (H + 22 * M) * k), (x0 + s * HW, (H + 15 * M) * k), (x0 + s * HW, 0)]
        secs.append(Pos(0, y, 0) * (Plane.XZ * make_face(Polyline(*prof, close=True))))
    hills.append(loft(secs, ruled=True))
ground = box(-L / 2, L / 2, Y_DN, Y_UP, -5 * M, 0)

# ---- 水庫（壩上游、兩岸之間）
reservoir = box(-L / 2, L / 2, 0, Y_UP, 0, WL)

# ---- 進水口＋壓力鋼管 ×2（沿下游坡面外露）＋廠房
R_P = 3.0 * M
PH_Y0, PH_Y1 = toe - 4 * M, toe - 34 * M        # 廠房上游牆、下游牆 y
PH_H = 25 * M
UNIT_X = (-22 * M, 22 * M)
Z_UNIT = 8 * M                                   # 水輪機中心高程
intake, pipes, gen, turb = [], [], [], []
for x in UNIT_X:
    intake.append(box(x - 6 * M, x + 6 * M, 0, 6 * M, 50 * M, WL + 4 * M))                 # 進水塔（貼上游面）
    intake.append(box(x - 6.5 * M, x + 6.5 * M, 5.5 * M, 6.5 * M, 52 * M, 70 * M))        # 攔污柵框
    z_in = 60 * M
    y_face = -(CREST + (H - 10 * M - z_in) * SLOPE)                                         # 管子穿出下游面的位置
    p1 = (x, 3 * M, z_in)
    # 沿坡面往下：與坡面平行、離坡面一個管半徑
    off = R_P * 1.2
    pa = Vector(x, y_face - off, z_in)
    pb = Vector(x, -(CREST + (H - 10 * M - Z_UNIT - off) * SLOPE) - off, Z_UNIT + off * 0.2)
    pc = Vector(x, PH_Y0 + 2 * M, Z_UNIT)
    path = FilletPolyline(p1, pa, pb, pc, radius=3 * R_P)
    pipes.append(sweep(Plane(origin=path @ 0, z_dir=path % 0) * Circle(R_P), path))
    # 機組：蝸殼（扁圓盤）＋發電機（定子）＋上蓋＋主軸
    ux, uy = x, (PH_Y0 + PH_Y1) / 2
    turb.append(Pos(ux, uy, Z_UNIT - 2.5 * M) * Cylinder(9 * M, 5 * M, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    turb.append(rod((ux, uy, Z_UNIT), (ux, PH_Y0 + 2.5 * M, Z_UNIT), R_P))                  # 蝸殼入口
    gen.append(Pos(ux, uy, 12 * M) * Cylinder(7 * M, 6 * M, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    gen.append(Pos(ux, uy, 18 * M) * Cylinder(4 * M, 1.5 * M, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    turb.append(rod((ux, uy, Z_UNIT + 2.5 * M), (ux, uy, 12 * M), 1.0 * M))                 # 主軸
# 廠房：後牆、兩側牆、前牆半高、屋頂只蓋上游半邊（剖開看機組）
WALL = 1.2 * M
PHX = 45 * M
ph = [box(-PHX, PHX, PH_Y0 - WALL, PH_Y0, 0, PH_H),
      box(-PHX, -PHX + WALL, PH_Y1, PH_Y0, 0, PH_H), box(PHX - WALL, PHX, PH_Y1, PH_Y0, 0, PH_H),
      box(-PHX, PHX, PH_Y1, PH_Y1 + WALL, 0, 7 * M)]
roof = box(-PHX, PHX, (PH_Y0 + PH_Y1) / 2 + 8 * M, PH_Y0, PH_H, PH_H + 1.2 * M)
floor_ = box(-PHX + WALL, PHX - WALL, PH_Y1 + WALL, PH_Y0 - WALL, 0, 1.0 * M)
crane = box(-PHX + WALL, PHX - WALL, PH_Y0 - 6 * M, PH_Y0 - 4 * M, 21 * M, 22.5 * M)      # 廠房天車
# 尾水：前牆下方的尾水管出口（暗色）＋尾水渠水面
outlets = [box(x - 5 * M, x + 5 * M, PH_Y1 - 0.2 * M, PH_Y1 + 0.2 * M, 0.5 * M, 5 * M) for x in UNIT_X]
tail = box(-55 * M, 55 * M, Y_DN, PH_Y1 - 0.2 * M, 0, 1.5 * M)
bank = [box(s * 55 * M, s * 55 * M + s * 3 * M, Y_DN, PH_Y1, 0, 2.5 * M) for s in (-1, 1)]
# 輸電：開關場一座鐵塔（廠房旁）
pyl = []
for px in (-80 * M,):
    py = PH_Y1 - 30 * M
    for dx in (-3 * M, 3 * M):
        for dy in (-3 * M, 3 * M):
            pyl.append(rod((px + dx, py + dy, 0), (px + dx * 0.25, py + dy * 0.25, 40 * M), 0.4 * M))
    pyl.append(box(px - 10 * M, px + 10 * M, py - 0.5 * M, py + 0.5 * M, 32 * M, 33.5 * M))
    pyl.append(box(px - 7 * M, px + 7 * M, py - 0.5 * M, py + 0.5 * M, 38 * M, 39.5 * M))

m.add(Compound([dam] + rail + piers + [hoist]), "concrete", "dam", part="dam")
m.add(Compound(gates), "machine_gray", "gates", part="gates")
m.add(Compound(intake), "concrete", "intake", part="intake")
m.add(Compound(hills), "grass", "hills", part="dam")
m.add(ground, "ground", "ground", part="dam")
m.add(reservoir, "water", "reservoir", part="reservoir")
m.add(Compound(pipes), "dark_steel", "penstock", part="penstock")
m.add(Compound(ph + [roof]), "white_plastic", "powerhouse", part="powerhouse")
m.add(floor_, "gray_plastic", "floor", part="dam")
m.add(crane, "yellow_plastic", "crane", part="crane")
m.add(Compound(gen), "red_plastic", "generator", part="generator")
m.add(Compound(turb), "steel", "turbine", part="turbine")
m.add(Compound(outlets), "hole_dark", "outlets", part="powerhouse")
m.add(Compound([tail] + bank), "water", "tailwater", part="tailwater")
m.add(Compound(pyl), "bridge_steel", "pylon", part="pylon")

# ---- 拆解圖：大壩與地形留原位，機組與廠房往上拉開，鋼管與鐵塔往兩側，上下游水體沿河道拉開
m.part("dam", "壩體與地形", "擋住上游河水，並與兩岸山體、河床和廠房地板一起支撐發電廠。")
m.part("reservoir", "上游水庫", "把河水蓄在高處儲存位能，提供發電需要的水量和水壓。", (0, 190 * M, 0))
m.part("intake", "進水口", "引導水庫的水流入鋼管，外面的柵欄可以擋住樹枝等雜物。", (0, 0, 80 * M))
m.part("gates", "溢洪道閘門", "水量過多時打開閘門把水排向下游，避免水位太高危及壩體。", (0, 0, 105 * M))
m.part("penstock", "壓力鋼管", "把高處的水快速送到廠房，將水的位能轉成衝擊水輪機的動能。", (200 * M, 0, 0))
m.part("turbine", "水輪機", "水流衝擊內部葉片帶動轉軸旋轉，把水能轉成機械能。", (0, 0, 128 * M))
m.part("generator", "發電機", "由水輪機轉軸帶動旋轉，把機械能轉成我們需要的電能。", (0, 0, 145 * M))
m.part("crane", "廠房天車", "用來吊運笨重的水輪機和發電機零件，方便安裝與檢修。", (0, 0, 165 * M))
m.part("powerhouse", "廠房外殼", "保護裡面的機組不被風吹雨淋，下方出口讓發完電的水流出去。", (0, 0, 200 * M))
m.part("tailwater", "尾水渠", "接住發完電從水輪機流出的水，平穩地導回下游河道。", (0, -100 * M, 0))
m.part("pylon", "輸電鐵塔", "架高電線把發電廠產生的電力往遠處輸送出去。", (-105 * M, 0, 0))

m.dim("dam_height", H, "重力壩壩高 100 m（常見值，估計；翡翠水庫 122.5 m）")
m.dim("crest_length", L, "壩頂長 220 m（沙盤縮短，估計）")
m.dim("penstock_d", 2 * R_P, "壓力鋼管內徑 6 m（估計）")
m.dim("water_level", WL, "正常蓄水位 92 m（估計）")
export_with_targets(m, [["X", L + 100 * M, "壩頂長 220 m＋兩岸山體各 50 m"]])
