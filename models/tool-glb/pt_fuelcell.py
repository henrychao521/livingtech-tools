"""質子交換膜燃料電池電堆（PEMFC，教學用放大模型）。
結構：端板（鋁）→ 絕緣板 → 集電板（銅，有接線耳）→［雙極板（石墨）＋膜電極組 MEA］× N → 另一側同樣 → 拉桿與螺帽鎖緊。
端板上四個接管：氫氣進口（紅）、氫氣出口（紅，排氣／回收）、空氣進口（藍）、空氣出口兼排水口（白，生成的水由此排出）。
另做一片抽出的雙極板平放在電堆前方，看得到蛇行流道（實物為石墨色，這片改淺灰以便看清流道）。
尺寸：雙極板 200 × 150 mm、教學模型取 20 組單電池、每片雙極板 3 mm、MEA 1 mm（為了看得清楚，層數比實際少、
厚度比實際厚；車用電堆一般有 300～400 片單電池、單片厚約 1～1.5 mm，例如 Toyota Mirai 第一代 370 片〔Toyota 公開資料〕）；
端板 240 × 190 × 20 mm、拉桿 M8 × 8 支（估計）。
擺法：電堆疊層沿 X，接管在 +X 端板（model-viewer 等角視圖看得到）；底座 z=0。
"""
import math
from ep_util import *

m = Model("fuelcell", tol=0.15, ang=0.25)
PW, PH = 150.0, 200.0           # 雙極板寬（Y）、高（Z）
N = 20
T_BP, T_MEA = 3.0, 1.0
ZC = 40 + 190 / 2               # 電堆中心高（底座 40 mm）

def plate(x0, t, w, h, inset=0.0):
    return box(x0, x0 + t, -w / 2 + inset, w / 2 - inset, ZC - h / 2 + inset, ZC + h / 2 - inset)

x = 0.0
bps, meas = [], []
stack_x0 = x
for i in range(N):
    bps.append(plate(x, T_BP, PW, PH)); x += T_BP
    meas.append(plate(x, T_MEA, PW + 3, PH + 3))          # MEA（含外圍墊片）略凸出雙極板，側面看是一條條金色細線
    x += T_MEA
bps.append(plate(x, T_BP, PW, PH)); x += T_BP
stack_x1 = x
# 集電板（銅，上方伸出接線耳）、絕緣板、端板
cu, ins, endp = [], [], []
for side, xs in ((-1, stack_x0), (1, stack_x1)):
    xc = xs if side > 0 else xs - 2
    cu.append(plate(xc, 2, PW, PH))
    tab_y = -45 if side < 0 else 45
    cu.append(box(xc, xc + 2, tab_y - 15, tab_y + 15, ZC + PH / 2, ZC + PH / 2 + 30))
    xi = xc + 2 if side > 0 else xc - 6
    ins.append(plate(xi, 6, PW + 10, PH + 10))
    xe = xi + 6 if side > 0 else xi - 20
    endp.append(plate(xe, 20, 190, 240))
X_E0, X_E1 = endp[0].bounding_box().min.X, endp[1].bounding_box().max.X
# 拉桿 8 支＋兩端螺帽
rods, nuts = [], []
for y in (-85, 85):
    for z in (ZC - 110, ZC - 37, ZC + 37, ZC + 110):
        rods.append(rod((X_E0 - 18, y, z), (X_E1 + 18, y, z), 4))
        for xx in (X_E0 - 5, X_E1 + 5):
            nuts.append(Pos(xx, y, z) * Rot(0, 90, 0) * Cylinder(7.5, 10))
# 端板上的接管（+X 端）：短管＋管接頭
ports = {"h2_in": ((55, ZC + 80), "red_plastic"), "h2_out": ((-55, ZC - 80), "red_plastic"),
         "air_in": ((-55, ZC + 80), "blue_handle"), "air_out": ((55, ZC - 80), "white_plastic")}
pipe = {}
for k, ((y, z), mat) in ports.items():
    p = rod((X_E1, y, z), (X_E1 + 45, y, z), 9) + Pos(X_E1 + 45, y, z) * Rot(0, 90, 0) * Cylinder(13, 14, align=(Align.CENTER, Align.CENTER, Align.MIN))
    pipe.setdefault(mat, []).append(p)
# 排水口：空氣出口下方再接一支往下彎的排水管
drain_path = FilletPolyline((X_E1 + 59, 55, ZC - 80), (X_E1 + 90, 55, ZC - 80), (X_E1 + 90, 55, 20), radius=18)
pipe["white_plastic"].append(sweep(Plane(origin=drain_path @ 0, z_dir=drain_path % 0) * Circle(9), drain_path))
# 接線（集電板接線耳上的螺栓）
bolts = [Pos(xs, y, ZC + PH / 2 + 20) * Rot(0, 90, 0) * Cylinder(5, 12) for xs, y in ((stack_x0 - 1, -45), (stack_x1 + 1, 45))]
# 底座：兩支 L 形腳架（鎖在端板下方）＋底板
base = [box(X_E0 - 30, X_E1 + 110, -110, 110, 0, 10)]
for xe in (X_E0, X_E1 - 20):
    base.append(box(xe, xe + 20, -95, 95, 10, ZC - 120))
# 抽出的一片雙極板：平放在底板前方，蛇行流道朝上（板厚 4 mm、流道深 2 mm、寬 6 mm，估計）
SX, SY, SZ = (X_E0 + X_E1) / 2, -175.0, 10.0
sp = box(SX - PH / 2, SX + PH / 2, SY - PW / 2, SY + PW / 2, SZ, SZ + 4)
ch = []
nch = 9
pitch = (PW - 40) / (nch - 1)
for i in range(nch):
    yc = SY - PW / 2 + 20 + i * pitch
    ch.append(box(SX - PH / 2 + 20, SX + PH / 2 - 20, yc - 3, yc + 3, SZ + 2, SZ + 5))
for i in range(nch - 1):                                               # 兩端轉彎，交錯接成一條蛇行
    xe = SX + PH / 2 - 26 if i % 2 == 0 else SX - PH / 2 + 20
    y0 = SY - PW / 2 + 20 + i * pitch
    ch.append(box(xe, xe + 6, y0 - 3, y0 + pitch + 3, SZ + 2, SZ + 5))
# 進出口孔（對角）
ch.append(Pos(SX - PH / 2 + 23, SY - PW / 2 + 8, SZ) * Cylinder(5, 20))
ch.append(Pos(SX + PH / 2 - 23, SY + PW / 2 - 8, SZ) * Cylinder(5, 20))
sp = sp - Compound(ch)
base[0] = box(X_E0 - 30, X_E1 + 110, SY - PW / 2 - 15, 110, 0, 10)

m.add(Compound(bps), "graphite", "bipolar")
m.add(Compound(meas), "membrane", "mea")
m.add(Compound(cu[:2]), "copper", "collector_l_plate", part="collector_l")
m.add(bolts[0], "copper", "collector_l_bolt", part="collector_l")
m.add(Compound(cu[2:]), "copper", "collector_r_plate", part="collector_r")
m.add(bolts[1], "copper", "collector_r_bolt", part="collector_r")
m.add(ins[0], "white_plastic", "insulator_l")
m.add(ins[1], "white_plastic", "insulator_r")
m.add(endp[0], "aluminum", "endplate_l")
m.add(endp[1], "aluminum", "endplate_r")
m.add(Compound(rods), "steel", "tie_rods", part="tierods")
m.add(Compound(nuts), "steel", "tie_nuts", part="tierods")
m.add(pipe["red_plastic"][0], "red_plastic", "h2_in", part="pipes")
m.add(pipe["red_plastic"][1], "red_plastic", "h2_out", part="pipes")
m.add(Compound(pipe["blue_handle"]), "blue_handle", "air", part="pipes")
m.add(Compound(pipe["white_plastic"]), "pla_white", "water", part="pipes")
m.add(base[0], "black_alu", "base_plate", part="base")
m.add(Compound(base[1:]), "black_alu", "base_brackets", part="base")
m.add(sp, "machine_gray", "spare_plate", part="spare")

# ---- 拆解圖：沿堆疊方向 X 依序拉開（左側往 -X、右側往 +X），流道示範雙極板往上抬
m.part("base", "底座", "撐起整個燃料電池電堆，讓機身穩穩固定在地面上。")
m.part("endplate_l", "左端板", "用拉桿把整疊電池壓緊，防止裡面的氣體漏出去。", (-155, 0, 0))
m.part("insulator_l", "左絕緣板", "擋在金屬端板和集電板之間，避免電流跑去外殼造成短路。", (-115, 0, 0))
m.part("collector_l", "左集電板", "收集電池產生的電流，從上方的接線耳把電導出去。", (-75, 0, 0))
m.part("bipolar", "雙極板", "分隔相鄰的單電池並導引氣體，同時把電流一格一格往下傳。", (-35, 0, 0))
m.part("mea", "膜電極組", "夾在雙極板之間的核心薄片，氫氣和氧氣在這裡反應產生電和水。", (75, 0, 0))
m.part("collector_r", "右集電板", "位於電堆另一側，和左集電板搭配形成完整的輸出電路。", (115, 0, 0))
m.part("insulator_r", "右絕緣板", "把集電板和右端板隔開，防止電流經由拉桿或機殼漏電。", (155, 0, 0))
m.part("endplate_r", "右端板", "和左端板一起夾緊電堆，上面開孔用來裝進出氣與排水管。", (195, 0, 0))
m.part("tierods", "拉桿與螺帽", "貫穿兩側端板並鎖緊，讓每一層緊密貼合不漏氣也不接觸不良。", (-345, 0, 0))
m.part("pipes", "進出氣與排水管", "把氫氣和空氣送進電堆，並將反應產生的水與廢氣排出去。", (235, 0, 0))
m.part("spare", "流道示範雙極板", "平放在前方的雙極板，上面的彎曲溝槽用來讓氣體均勻流過。", (0, 0, 30))

m.dim("cells", N, "教學模型 20 組（實際車用 300～400 片，例如 Mirai 第一代 370 片）")
m.dim("plate_w", PW, "雙極板 150 × 200 mm（估計）")
m.dim("stack_len", stack_x1 - stack_x0, "20 × (3 + 1) + 3 mm")
export_with_targets(m, [["Z", ZC + PH / 2 + 30, "底座＋電堆＋接線耳（模型值）"]])
