"""電烙鐵（筆式 30～60W，陶瓷／雲母發熱管外熱式）＋螺旋烙鐵架＋海綿座。
尺寸（烙鐵）：握把長 110 mm、最粗直徑 25 mm；隔熱護環直徑 28 mm；發熱管（套管）直徑 9 mm、
露出長約 60 mm；尖頭烙鐵頭直徑 5 mm、露出 37 mm；不含電線全長約 272 mm
（國內常見 30～60W 筆式烙鐵型錄外形多在 φ22～26 握把、全長 210～280 mm 之間，取中間值，常見值（估計））。
電線直徑 7 mm（含尾端護套）。
尺寸（烙鐵架）：鑄鐵底座 195 × 150 × 16 mm，海綿槽放 70 × 60 × 14 mm 清潔海綿；
錐形彈簧架長 90 mm、內徑由 15 mm 漸寬到 37 mm、線徑 3.2 mm，與水平夾 30°（常見值，估計）。
烙鐵靠隔熱護環卡在彈簧錐裡（與彈簧同軸），烙鐵頭朝前下方、不碰到底座與海綿。
"""
from common import *

m = Model("iron", tol=0.05)
ANG = 30.0
ca, sa = math.cos(math.radians(ANG)), math.sin(math.radians(ANG))
U = Vector(ca, 0, -sa)                       # 烙鐵軸向（往烙鐵頭）
O = Vector(40, 30, 81)                       # 彈簧窄端中心（世界座標）
X_O = 170.0                                  # 窄端位置對應烙鐵局部 x

# ── 烙鐵（局部座標：x 軸＝烙鐵軸，x=0 在握把尾端，烙鐵頭朝 +x） ──
def sec(x, r):
    return Plane.YZ.offset(x) * Circle(r)
handle = loft([sec(0, 11), sec(12, 12), sec(45, 12.5), sec(85, 12), sec(110, 11.5)])
for x in range(52, 104, 6):                  # 止滑環溝
    handle -= Pos(x, 0, 0) * (Rot(0, 90, 0) * (Cylinder(14, 2) - Cylinder(11.6, 2.2)))
relief = loft([sec(-40, 4.2), sec(-10, 6.5), sec(0, 9)])
guard = Pos(110, 0, 0) * (Rot(0, 90, 0) * Cylinder(14, 6, align=(Align.CENTER, Align.CENTER, Align.MIN)))
guard += loft([sec(116, 13), sec(130, 8.5)])
nut = Pos(130, 0, 0) * (Rot(0, 90, 0) * Cylinder(7.5, 10, align=(Align.CENTER, Align.CENTER, Align.MIN)))
for i in range(12):
    nut -= Pos(135, 0, 0) * Rot(i * 30, 0, 0) * Pos(0, 0, 7.5) * Box(12, 1.2, 1.2)
sleeve = Pos(140, 0, 0) * (Rot(0, 90, 0) * Cylinder(4.5, 55, align=(Align.CENTER, Align.CENTER, Align.MIN)))
tip = Pos(195, 0, 0) * (Rot(0, 90, 0) * Cylinder(2.5, 20, align=(Align.CENTER, Align.CENTER, Align.MIN)))
tip += loft([sec(215, 2.5), sec(232, 0.45)])
tip = tip + Pos(232, 0, 0) * Sphere(0.45)

IRON = Pos(O) * Rot(0, ANG, 0) * Pos(-X_O, 0, 0)
def W(local):                                 # 局部點 → 世界
    return O + U * (local - X_O)

# ── 錐形彈簧（局部 +Z 指向握把，窄端在原點） ──
R0, HC, PC, CONE = 9.0, 90.0, 9.0, 7.0
RW = 1.6
hx = Helix(pitch=PC, height=HC, radius=R0, cone_angle=CONE)
prof = Plane(origin=hx @ 0, z_dir=hx % 0) * Circle(RW)
coil = sweep(prof, path=hx, is_frenet=True)
COIL = Pos(O) * Rot(0, -(90 - ANG), 0)
def r_at(h):
    return R0 + h * math.tan(math.radians(CONE))

# 兩個夾環＋立柱（夾環套在彈簧外，立柱垂直落到底座）
BASE_T = 16.0
N_UP = Vector(sa, 0, ca)                      # 垂直烙鐵軸、朝上的方向
supports = None
for h in (14.0, 76.0):
    rr = r_at(h) + RW + 2.0
    ctr = O - U * h
    ring = Pos(ctr) * Rot(0, -(90 - ANG), 0) * Torus(rr, 2.0)
    low = ctr - N_UP * (rr + 1.0)
    post = Pos(low.X, low.Y, BASE_T - 1) * Cylinder(3.5, low.Z - BASE_T + 3, align=(Align.CENTER, Align.CENTER, Align.MIN))
    foot = Pos(low.X, low.Y, BASE_T) * Cylinder(8, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))
    s = ring + post + foot
    supports = s if supports is None else supports + s

# 底座＋海綿
BX0, BX1, BY0, BY1 = -90.0, 105.0, -75.0, 75.0
base = Pos((BX0 + BX1) / 2, (BY0 + BY1) / 2, 0) * Box(BX1 - BX0, BY1 - BY0, BASE_T, align=(Align.CENTER, Align.CENTER, Align.MIN))
base = safe_fillet(base, base.edges().filter_by(Axis.Z), 14)
base = safe_fillet(base, base.edges().group_by(Axis.Z)[-1], 3)
SP = Vector(5, -38, 0)
base -= Pos(SP.X, SP.Y, BASE_T) * Box(74, 64, 20, align=(Align.CENTER, Align.CENTER, Align.CENTER))
sponge = Pos(SP.X, SP.Y, BASE_T - 10) * Box(70, 60, 14, align=(Align.CENTER, Align.CENTER, Align.MIN))
sponge = safe_fillet(sponge, sponge.edges(), 2)
feet = [Pos(x, y, 0) * Cylinder(9, 2, align=(Align.CENTER, Align.CENTER, Align.MAX)) for x in (BX0 + 18, BX1 - 18) for y in (BY0 + 18, BY1 - 18)]

# 電線：由護套尾端沿軸往後，再彎下落到桌面往後拖
B = W(-40)
p1 = B - U * 25
G = -2 + 3.5                                  # 桌面＝腳墊底面 z=-2，電線躺在桌上
pts = [B, B - U * 20, Vector(B.X - 40, B.Y + 4, B.Z + 2), Vector(B.X - 65, B.Y + 8, B.Z - 30),
       Vector(B.X - 82, B.Y + 12, 95), Vector(B.X - 95, B.Y + 15, 40), Vector(B.X - 108, B.Y + 18, 8),
       Vector(B.X - 135, B.Y + 21, G), Vector(B.X - 160, B.Y + 25, G), Vector(B.X - 200, B.Y + 30, G)]
path = Spline(*pts)
cord = sweep(Plane(origin=path @ 0, z_dir=path % 0) * Circle(3.5), path=path)

m.add(IRON * handle, "blue_handle", "handle")
m.add(IRON * relief, "black_plastic", "relief", part="cord")
m.add(IRON * guard, "black_plastic", "guard")
m.add(cord, "rubber", "cord", part="cord")
m.add(IRON * nut, "chrome", "nut")
m.add(IRON * sleeve, "dark_steel", "sleeve")
m.add(IRON * tip, "chrome", "tip")
m.add(COIL * coil + supports, "steel", "coil")
m.add(base, "cast_iron", "base")
m.add(Compound(feet), "rubber", "feet", part="base")
m.add(sponge, "yellow_plastic", "sponge")

# ---- 拆解圖：海綿與烙鐵架往上抬起，烙鐵沿軸向退離彈簧架並依組裝順序拉開
m.part("base", "鑄鐵底座", "重量夠重，放烙鐵時不會翻倒，下方橡膠腳墊可止滑並避免刮傷桌面。")
m.part("sponge", "清潔海綿", "沾水後用來擦掉烙鐵頭上多餘的焊錫與氧化物，保持導熱順暢。", ex=(0, 0, 45))
m.part("coil", "螺旋烙鐵架", "暫時不用時把烙鐵插進去，隔開高溫金屬避免燙到人或燒壞桌面。", ex=(0, 0, 40))
m.part("tip", "烙鐵頭", "把熱傳到尖端，用來熔化焊錫並加熱電子零件的接腳。", ex=(-160, 0, 133))
m.part("sleeve", "發熱套管", "保護裡面的發熱元件，把產生的熱穩定傳給前方的烙鐵頭。", ex=(-186, 0, 148))
m.part("nut", "固定螺帽", "鎖住前方的發熱套管，防止加熱或使用時鬆動移位。", ex=(-212, 0, 163))
m.part("guard", "隔熱護環", "擋在握把和金屬管之間避免手指滑去燙傷，也能卡住螺旋烙鐵架。", ex=(-238, 0, 178))
m.part("handle", "握把", "讓人安心握持的絕緣把手，環形凹槽能防滑，避免操作時手滑。", ex=(-268, 0, 195))
m.part("cord", "電源線", "將電源送到發熱元件，尾端護套可防止電線彎折時斷裂。", ex=(-299, 0, 213))

tip_w = W(232)
print("tip world", tip_w, "handle end", W(-40))
m.dim("iron_length_no_cord", 272, "常見值（估計）：握把 110＋隔熱段 20＋套管 65＋烙鐵頭露出 37＋尾端護套 40")
m.dim("handle_dia", 25, "常見值（估計）")
m.dim("sleeve_dia", 9, "常見值（估計）")
m.dim("tip_dia", 5, "常見值（估計）")
m.dim("base_footprint_x", BX1 - BX0, "常見值（估計）")
m.dim("coil_length", HC, "常見值（估計）")
m.export()
