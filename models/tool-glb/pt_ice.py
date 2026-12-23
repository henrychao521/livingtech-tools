"""直列四缸汽油引擎（1.8 L 級，DOHC，教學用外觀模型）。
缸徑 80.5 mm × 行程 88.3 mm、排氣量 1798 cc（Toyota 2ZR-FE 公開規格，作為比例依據；外觀不仿任何品牌）。
缸距 88 mm、連桿長約 140 mm、曲軸中心到缸體頂面約 220 mm、引擎總成約 500 × 520 × 640 mm、飛輪外徑約 280 mm
（1.8 L 直列四缸常見值，估計）。
部件：油底殼、汽缸體、汽缸蓋、凸輪軸蓋（4 個點火線圈）、進氣歧管（4 支歧管＋穩壓室＋節氣門）、
排氣歧管（4 合 1）、正時蓋、皮帶輪組（曲軸、水泵、發電機、惰輪）與傳動皮帶、飛輪（含齒圈）、機油濾芯、機油尺。
擺法：曲軸沿 X；皮帶輪在 +X、飛輪在 -X；排氣側朝 -Y（model-viewer 正面）；油底殼底面 z=0。
"""
import math
from ep_util import *

m = Model("ice", tol=0.4, ang=0.3)
ZC = 200.0                   # 曲軸中心高
DECK = ZC + 220.0            # 缸體頂面
PITCH = 88.0
XS = [(-1.5 + i) * PITCH for i in range(4)]       # 四缸中心 x

def rbox(x0, x1, y0, y1, z0, z1, r, axis=Axis.X):
    b = box(x0, x1, y0, y1, z0, z1)
    return safe_fillet(b, b.edges().filter_by(axis), r)

pan = rbox(-185, 185, -95, 95, 0, 115, 25)
pan_flange = box(-195, 195, -108, 108, 115, 125)
block = rbox(-200, 200, -100, 100, 125, DECK, 8)
skirt_ribs = [box(x - 6, x + 6, -106, 106, 140, 300) for x in (-150, -50, 50, 150)]
head = rbox(-205, 205, -112, 112, DECK, DECK + 115, 10)
camcov = rbox(-195, 195, -88, 88, DECK + 115, DECK + 175, 25)
cam_ribs = [box(-180, 180, y - 4, y + 4, DECK + 175, DECK + 180) for y in (-45, 45)]
coils = [Pos(x, 0, DECK + 150) * Cylinder(16, 80, align=(Align.CENTER, Align.CENTER, Align.MIN)) for x in XS]
coil_heads = [box(x - 22, x + 22, -30, 18, DECK + 210, DECK + 232) for x in XS]
filler = Pos(-120, 50, DECK + 175) * Cylinder(22, 18, align=(Align.CENTER, Align.CENTER, Align.MIN))

# 正時蓋（+X 端）
tcov = rbox(200, 228, -95, 95, 110, DECK + 160, 30, Axis.X)
# 皮帶輪組（在 x=250 的 YZ 平面）
PX = 250.0
pulleys = {"crank": ((0, ZC), 72), "pump": ((-55, DECK - 30), 55), "alt": ((-170, ZC + 60), 32), "idler": ((70, DECK - 40), 30)}
pul = []
for (y, z), r in pulleys.values():
    pul.append(Pos(228, y, z) * Rot(0, 90, 0) * Cylinder(r, 42, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    pul.append(Pos(228 + 40, y, z) * Rot(0, 90, 0) * Cylinder(r * 0.35, 8, align=(Align.CENTER, Align.CENTER, Align.MIN)))
# 傳動皮帶：各皮帶輪外圓的凸包（外）減內凸包，擠出 24 mm
def hull_face(off):
    pts = []
    for (y, z), r in pulleys.values():
        for k in range(48):
            a = 2 * math.pi * k / 48
            pts.append((y + (r + off) * math.cos(a), z + (r + off) * math.sin(a)))
    # 2D 凸包（Andrew 演算法）
    pts = sorted(set((round(a, 3), round(b, 3)) for a, b in pts))
    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0:
            up.pop()
        up.append(p)
    hull = lo[:-1] + up[:-1]
    return Plane.YZ.offset(PX - 12) * make_face(Polyline(*hull, close=True))
belt = extrude(hull_face(5), amount=24) - extrude(hull_face(0), amount=24)
alt = Pos(150, -170, ZC + 60) * Rot(0, 90, 0) * Cylinder(62, 150)            # 發電機本體（軸接到皮帶輪）
alt_bracket = box(100, 200, -125, -100, ZC + 30, ZC + 90)
# 飛輪（-X 端）＋齒圈＋鐘形殼凸緣
fly = Pos(-240, 0, ZC) * Rot(0, 90, 0) * Cylinder(140, 22)
ring = Pos(-240, 0, ZC) * Rot(0, 90, 0) * (Cylinder(146, 16) - Cylinder(136, 20))
teeth = [Pos(-240, 148 * math.cos(2 * math.pi * k / 60), ZC + 148 * math.sin(2 * math.pi * k / 60)) *
         Rot(360 * k / 60, 0, 0) * Box(16, 6, 4) for k in range(60)]
fly_hub = Pos(-218, 0, ZC) * Rot(0, 90, 0) * Cylinder(45, 22)

# 排氣歧管（-Y 側，4 合 1）：每缸一支，彎下來在集合管匯流
exh = []
for x in XS:
    exh.append(box(x - 26, x + 26, -122, -112, DECK + 25, DECK + 85))          # 法蘭
    path = FilletPolyline((x, -115, DECK + 55), (x, -175, DECK + 45), (x * 0.3, -200, DECK - 70), radius=30)
    exh.append(sweep(Plane(origin=path @ 0, z_dir=path % 0) * Circle(19), path))
exh.append(Pos(0, -200, DECK - 60) * Cylinder(42, 70, align=(Align.CENTER, Align.CENTER, Align.MAX)))    # 集合管
exh.append(Pos(0, -200, DECK - 130) * Cylinder(28, 150, align=(Align.CENTER, Align.CENTER, Align.MAX)))  # 前排氣管
# 進氣歧管（+Y 側）：4 支彎管＋穩壓室＋節氣門
intk = []
PLY, PLZ = 245.0, DECK - 20
for x in XS:
    intk.append(box(x - 28, x + 28, 112, 124, DECK + 30, DECK + 90))
    path = FilletPolyline((x, 118, DECK + 60), (x, 200, DECK + 110), (x, PLY + 10, DECK + 50), (x, PLY, PLZ), radius=35)
    intk.append(sweep(Plane(origin=path @ 0, z_dir=path % 0) * Circle(21), path))
plenum = Pos(-15, PLY, PLZ) * Rot(0, 90, 0) * Cylinder(58, 380)
plenum = safe_fillet(plenum, plenum.edges(), 20)
throttle = Pos(-205 - 25, PLY, PLZ) * Rot(0, 90, 0) * Cylinder(36, 50)
thr_body = box(-215, -195, PLY - 45, PLY + 45, PLZ - 45, PLZ + 45)
# 機油濾芯（-Y 側下方）＋機油尺
oilf = Pos(-100, -100, 210) * Rot(90, 0, 0) * Cylinder(38, 95, align=(Align.CENTER, Align.CENTER, Align.MIN))
dip_tube = rod((-160, -100, 300), (-160, -125, DECK + 120), 5)
dip_handle = Pos(-160, -125, DECK + 132) * Rot(90, 0, 0) * (Cylinder(16, 8) - Cylinder(9, 10))

m.add(Compound([pan]), "dark_steel", "pan")
m.add(Compound([pan_flange, block] + skirt_ribs), "cast_iron", "block", part="block")
m.add(head, "aluminum", "head")
m.add(Compound([camcov] + cam_ribs), "red_plastic", "camcover", part="camcover")
m.add(filler, "black_plastic", "filler", part="camcover")
m.add(Compound(coils + coil_heads), "black_plastic", "coils")
m.add(tcov, "black_plastic", "timing_cover")
m.add(Compound(pul), "dark_steel", "pulleys", part="belt_drive")
m.add(belt, "rubber", "belt", part="belt_drive")
m.add(Compound([alt, alt_bracket]), "aluminum", "alternator")
m.add(Compound([fly, fly_hub] + teeth), "steel", "flywheel")
m.add(Compound(exh), "chrome", "exhaust")
m.add(Compound(intk + [plenum, thr_body]), "gray_plastic", "intake", part="intake")
m.add(throttle, "aluminum", "throttle", part="intake")
m.add(oilf, "blue_handle", "oilfilter")
m.add(dip_tube, "steel", "dip", part="block")
m.add(dip_handle, "yellow_plastic", "dip_handle", part="block")

# ---- 拆解圖：汽缸體為基準，上下、前後與曲軸兩端依序拉開
m.part("block", "汽缸體", "引擎的主體，支撐各個零件並提供冷卻水與機油通道，側邊黃色拉環是用來檢查油量的機油尺。")
m.part("pan", "油底殼", "鎖在引擎最下方用來儲存機油，機油流回這裡後再被抽上去潤滑各個運動零件。", (0, 0, -160))
m.part("head", "汽缸蓋", "蓋在汽缸體上方封閉燃燒室，裡面裝有控制進氣與排氣的汽門機構。", (0, 0, 180))
m.part("camcover", "汽門室蓋", "罩住汽缸蓋頂部防止機油噴出並阻擋灰塵，上面的圓蓋用來補充新機油。", (0, 0, 320))
m.part("coils", "點火線圈", "將低電壓轉成高電壓送到火星塞，產生火花來點燃汽缸裡的混合氣。", (0, 0, 480))
m.part("intake", "進氣歧管", "把外界空氣分配給每個汽缸，一端的節氣門用來控制進氣量大小。", (0, 200, 0))
m.part("exhaust", "排氣歧管", "把各個汽缸燃燒後的廢氣收集起來，匯流後導往排氣管排出車外。", (0, -220, 0))
m.part("oilfilter", "機油濾芯", "過濾機油裡的金屬屑與雜質，避免髒污磨損引擎內部的零件。", (0, -115, 0))
m.part("timing_cover", "正時蓋", "包覆引擎側面的正時傳動機構，防止機油外漏與灰塵沙石進入。", (160, 0, 0))
m.part("belt_drive", "皮帶輪與皮帶", "利用引擎轉動帶動水泵與發電機等附屬裝置一起運轉。", (310, 0, 0))
m.part("alternator", "發電機", "由皮帶帶動發電，供應全車電器用電並持續幫電瓶充電。", (210, -150, 0))
m.part("flywheel", "飛輪", "靠慣性讓引擎轉動更平穩，外圈的齒環用來配合啟動馬達發動引擎。", (-220, 0, 0))

m.dim("bore", 80.5, "Toyota 2ZR-FE 缸徑 80.5 mm（比例依據）")
m.dim("stroke", 88.3, "同上，行程 88.3 mm")
m.dim("bore_pitch", PITCH, "缸距 88 mm（估計）")
m.dim("flywheel_d", 280, "飛輪外徑約 280 mm（估計）")
bb = Compound([s for _, s, _, _ in m.parts]).bounding_box()
export_with_targets(m, [["Z", bb.size.Z, "油底殼底面到點火線圈頂（模型值，約 650 mm）"],
                        ["X", bb.size.X, "飛輪到皮帶輪（模型值，約 520 mm）"]])
