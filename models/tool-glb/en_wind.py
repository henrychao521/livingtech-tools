"""陸域水平軸風力機（2 MW 級，三葉片、上風式）。
主要比例依 Vestas V90-2.0 MW：轉子直徑 90 m（葉片約 44 m）、輪轂高度 80 m（另有 95／105 m 可選）
（Vestas V90-2.0 MW 產品型錄）。台灣陸域早期風場多為 2～2.3 MW 級機型，比例相近。
塔架底徑約 4.2 m、頂徑約 2.3 m；機艙約 10 × 3.5 × 4 m；輪轂（導流罩）直徑約 3.5 m；
葉片最大弦長約 3.5 m（在半徑約 9 m 處）、葉尖弦長約 0.5 m、扭轉角由根部約 15° 漸變到葉尖 0°
（大型風機常見值，估計）。葉片斷面用 NACA 四位數翼型公式近似，根部近圓形、往外漸薄。
不仿任何品牌標誌。擺法：轉子面朝 -Y（迎風面＝model-viewer 正面），塔架在原點，地面 z=0。
"""
import math
from ep_util import *

M = 1000.0                     # 1 m = 1000 mm
m = Model("wind", tol=40.0, ang=0.3)
HUB_H = 80 * M
R_ROTOR = 45 * M
HUB_R = 1.75 * M
TOWER_R0, TOWER_R1 = 2.1 * M, 1.15 * M
HUB_Y = -5.0 * M               # 轉子中心在塔架前方


def airfoil(chord, t, twist, r, n=14):
    """在 r 半徑處的翼型斷面（葉片沿 +Z 往外），弦線在 X、厚度在 Y；回傳世界座標前的 Wire。
    t＝厚度比；twist＝扭轉角（度）。用 NACA 00xx 厚度分布＋小彎度。"""
    pts_u, pts_l = [], []
    for i in range(n + 1):
        b = math.pi * i / n
        xc = (1 - math.cos(b)) / 2            # 餘弦分佈，前後緣點較密
        yt = 5 * t * (0.2969 * math.sqrt(xc) - 0.1260 * xc - 0.3516 * xc ** 2 + 0.2843 * xc ** 3 - 0.1036 * xc ** 4)
        yc = 0.03 * (1 - t) * 4 * xc * (1 - xc)  # 小彎度，根部（t 大）幾乎無彎度
        pts_u.append((xc, yc + yt))
        pts_l.append((xc, yc - yt))
    raw = pts_u + pts_l[-2:0:-1]
    out = []
    a = math.radians(twist)
    for xc, yc in raw:
        x = (xc - 0.3) * chord                 # 以 30% 弦長為變距軸
        y = yc * chord
        out.append((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), r))
    return Polyline(*out, close=True)


# 葉片斷面表：(半徑 m, 弦長 m, 厚度比, 扭轉角 度)
SECS = [(1.6, 2.0, 0.95, 15), (4.0, 2.6, 0.60, 14), (9.0, 3.5, 0.32, 11), (18.0, 2.9, 0.24, 7),
        (28.0, 2.0, 0.20, 4), (38.0, 1.2, 0.18, 1.5), (44.6, 0.5, 0.15, 0)]
wires = [airfoil(c * M, t, tw, r * M) for r, c, t, tw in SECS]
blade0 = loft([Face(w) for w in wires], ruled=False)

# 三支葉片：葉片沿 +Z 建，轉到轉子平面（XZ 平面、法線 Y），每支差 120°
hub_c = Vector(0, HUB_Y, HUB_H)
blades = []
for k in range(3):
    ang = 90 + k * 120          # 第一支朝上
    blades.append(Pos(hub_c.X, hub_c.Y, hub_c.Z) * Rot(0, ang - 90, 0) * blade0)
# 葉片原本弦線在 X、厚度在 Y：繞 Y 旋轉後弦線仍在轉子平面內，厚度沿 Y（風向），正確

# 輪轂導流罩：圓柱（接機艙前緣）＋前端半球
SP_Y0, SP_Y1 = HUB_Y + 0.2 * M, HUB_Y - 1.5 * M
spinner = Pos(0, SP_Y0, HUB_H) * Rot(90, 0, 0) * Cylinder(HUB_R, SP_Y0 - SP_Y1, align=(Align.CENTER, Align.CENTER, Align.MIN))
nose = Pos(0, SP_Y1, HUB_H) * (Sphere(HUB_R) & Pos(0, -HUB_R, 0) * Box(4 * M, 2 * HUB_R, 4 * M))
# 機艙：沿 Y 的圓角方盒，前接輪轂、後端略收
NAC_Y0, NAC_Y1 = HUB_Y + 0.2 * M, HUB_Y + 10.4 * M
nac = box(-1.75 * M, 1.75 * M, NAC_Y0, NAC_Y1, HUB_H - 1.9 * M, HUB_H + 2.1 * M)
nac = safe_fillet(nac, nac.edges().filter_by(Axis.Y), 0.6 * M)
cooler = box(-1.2 * M, 1.2 * M, NAC_Y1 - 2.4 * M, NAC_Y1 - 0.6 * M, HUB_H + 2.1 * M, HUB_H + 3.0 * M)  # 頂部冷卻器
anemo = rod((0, NAC_Y1 - 0.4 * M, HUB_H + 2.1 * M), (0, NAC_Y1 - 0.4 * M, HUB_H + 3.6 * M), 0.05 * M)   # 風速計桿
# 塔架：錐管，頂端接機艙底（偏航軸承）
TOWER_TOP = HUB_H - 1.9 * M
tower = Solid.make_cone(TOWER_R0, TOWER_R1, TOWER_TOP - 1.0 * M, Plane(origin=(0, 2.0 * M, 1.0 * M)))
yaw = Pos(0, 2.0 * M, TOWER_TOP - 0.6 * M) * Cylinder(TOWER_R1 + 0.15 * M, 0.6 * M, align=(Align.CENTER, Align.CENTER, Align.MIN))
door = Pos(0, 2.0 * M - TOWER_R0 + 0.02 * M, 2.2 * M) * Box(0.9 * M, 0.3 * M, 2.2 * M)
# 基礎：塔底法蘭＋混凝土基座（露出地面部分）
base = Pos(0, 2.0 * M, 0) * Cylinder(4.0 * M, 1.0 * M, align=(Align.CENTER, Align.CENTER, Align.MIN))

for k, b in enumerate(blades):
    m.add(b, "white_plastic", f"blade_{k + 1}", part="blades")
m.add(spinner + nose, "white_plastic", "spinner")
m.add(nac, "white_plastic", "nacelle")
m.add(cooler, "gray_plastic", "cooler")
m.add(anemo, "dark_steel", "anemometer")
m.add(tower, "white_plastic", "tower", part="tower")
m.add(yaw, "gray_plastic", "yaw")
m.add(door, "gray_plastic", "door", part="tower")
m.add(base, "concrete", "foundation")

# ---- 拆解圖：塔架與機艙沿 +Z 向上拉開，葉片與輪轂罩沿迎風面（-Y）拉開
m.part("foundation", "基礎", "固定在地面，用來穩穩撐住整座風力機，防止強風吹倒。")
m.part("tower", "塔架", "把機艙和葉片架高，高處的風較強且穩定。底部的門讓維修人員進出。", ex=(0, 0, 10 * M))
m.part("yaw", "偏航軸承", "裝在塔架頂端，讓整個機艙可以左右轉動，隨時對準風吹來的方向。", ex=(0, 0, 20 * M))
m.part("nacelle", "機艙", "保護裡面的發電機與機械設備（模型沒有畫出內部），擋住風雨，也固定葉片的轉軸。", ex=(0, 0, 30 * M))
m.part("blades", "葉片", "形狀像飛機機翼，風吹過時產生升力帶動旋轉，把風能轉成機械能。", ex=(0, -22 * M, 30 * M))
m.part("spinner", "輪轂罩", "包住三支葉片的連接處，圓滑外形讓風順暢流過，也能保護內部擋風雨。", ex=(0, -40 * M, 30 * M))
m.part("cooler", "冷卻器", "機艙裡的發電機運轉會發熱，靠它把熱散到外面空氣中，避免過熱。", ex=(0, 0, 40 * M))
m.part("anemometer", "風速計", "裝在機艙頂端，用來量測風有多強，幫助風力機決定何時啟動或停機。", ex=(0, 0, 46 * M))

m.dim("hub_height", HUB_H, "Vestas V90-2.0 MW 輪轂高度 80 m（型錄可選 80／95／105 m）")
m.dim("rotor_diameter", 2 * R_ROTOR, "V90 轉子直徑 90 m")
m.dim("blade_length", (SECS[-1][0] - SECS[0][0] + 1.6) * M, "葉片約 44 m（含根部）")
m.dim("tower_base_d", 2 * TOWER_R0, "塔底徑約 4.2 m（估計）")
export_with_targets(m, [["Z", HUB_H + R_ROTOR, "輪轂高 80 m＋轉子半徑 45 m（葉片朝上時最高點）"],
                        ["X", 2 * 44.6 * math.sin(math.radians(60)) * M, "兩支下葉片葉尖水平距＝2 × 44.6 × sin60°"]])
