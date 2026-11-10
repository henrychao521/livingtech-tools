"""簡單機械：斜面（木製斜面台＋木塊貼在斜面上，繩子沿斜面拉、繞過頂端小滑輪吊砝碼）。
尺寸：
- 斜面台：底長 600 mm、高 200 mm、寬 150 mm（斜面長 632 mm，傾角 18.4°；理想機械利益＝斜面長÷高≈3.2）
  （教學用斜面台常見值，估計）。斜面台底面直接放在地面（z = 0）。
- 木塊 100 × 60 × 50 mm（漆成橘色，前端有吊環），底面與斜面密貼、不懸空（估計）。
- 頂端小滑輪外徑 52 mm（槽底 44 mm），繩徑 6 mm；繩子與斜面平行，繞過滑輪垂下吊 200 g 鉤碼（估計）。
擺法：斜面往 +X 升高，正面（-Y）看到三角形側面。
"""
from common import *

m = Model("sm_inclined_plane", tol=0.05)
LB, H, WD = 600.0, 200.0, 150.0
A = math.atan2(H, LB)                 # 傾角
ca, sa = math.cos(A), math.sin(A)
X0 = -LB / 2
def on_slope(s, d=0.0):
    """沿斜面距底端 s、離斜面法向距離 d 的點（XZ）。"""
    return (X0 + s * ca - d * sa, s * sa + d * ca)

# 斜面台（實心三角柱，底面略為內縮的腳墊避免看起來像紙片）
ramp = slab([(X0, 0), (X0 + LB, 0), (X0 + LB, H)], WD, plane=Plane.XZ)
ramp = safe_fillet(ramp, ramp.edges().filter_by(Axis.Y).group_by(Axis.Z)[-1], 2)

# 木塊：貼在斜面上（底面中心在斜面 s = 230 mm 處）
BL, BW_, BH = 100.0, 60.0, 50.0
S_BLK = 230.0
cx, cz = on_slope(S_BLK, BH / 2)
block = Pos(cx, 0, cz) * Rot(0, -math.degrees(A), 0) * Box(BL, BW_, BH)
block = safe_fillet(block, block.edges(), 2)
# 吊環（在木塊上坡端面中間）
ex, ez = on_slope(S_BLK + BL / 2, BH / 2)
eye_ring = Pos(ex + 7 * ca, 0, ez + 7 * sa) * Rot(0, -math.degrees(A), 0) * (Rot(90, 0, 0) * Torus(5, 1.6))
eye_stem = Pos(ex, 0, ez) * Rot(0, 90 - math.degrees(A), 0) * Cylinder(1.6, 6, align=(Align.CENTER, Align.CENTER, Align.MIN))

# 頂端滑輪：繩中心離斜面 BH/2，滑輪槽與繩同心
R_OUT, R_GROOVE, RR = 26.0, 4.0, 3.0
RP = R_OUT - R_GROOVE + RR            # 繩中心繞滑輪的半徑 25
D_ROPE = BH / 2
pcx, pcz = on_slope(LB / ca + 30, D_ROPE - RP)   # 滑輪中心：斜面頂端再往外 30 mm
wheel = Pos(pcx, 0, pcz) * (Rot(90, 0, 0) * Cylinder(R_OUT, 12))
wheel -= Pos(pcx, 0, pcz) * (Rot(90, 0, 0) * Torus(R_OUT, R_GROOVE))
pin = Pos(pcx, 3, pcz) * (Rot(90, 0, 0) * Cylinder(3, 30))
# 支架：鋼板鎖在斜面台背面（x = X0+LB），延伸到滑輪軸（板在滑輪後方 y = +10）
bx0 = X0 + LB
bracket = slab([(bx0, H - 60), (bx0 + 14, H - 60), (pcx + 10, pcz - 10), (pcx + 10, pcz + 10), (bx0, H + 4)], 3, plane=Plane.XZ)
bracket = Pos(0, 11.5, 0) * bracket
bracket += Pos(pcx, 11.5, pcz) * (Rot(90, 0, 0) * Cylinder(10, 3))
screws = [Pos(bx0 + 2, 11.5, z) * (Rot(0, 90, 0) * Cylinder(4, 4)) for z in (H - 45, H - 20)]

# 繩：木塊吊環 → 滑輪上緣（與斜面平行）→ 繞滑輪 → 垂下
t0 = on_slope(S_BLK + BL / 2 + 12, D_ROPE)
t1 = (pcx - RP * sa, pcz + RP * ca)          # 切點（法向）
seg = Plane.XZ * Polyline((t0[0], t0[1]), (t1[0], t1[1]))
L1 = math.dist(t0, t1)
rope1 = Pos(t0[0], 0, t0[1]) * Rot(0, 90 - math.degrees(A), 0) * Cylinder(RR, L1, align=(Align.CENTER, Align.CENTER, Align.MIN))
arc = Pos(pcx, 0, pcz) * (Rot(90, 0, 0) * Torus(RP, RR))
# 只留 0°（右側）到 90°+A（切點）之間的弧：扣掉其餘扇形
keep = Plane.XZ * make_face(Polyline((pcx, pcz), (pcx + 60, pcz), (pcx + 60, pcz + 60),
                                     (pcx - 60 * sa / ca * 0 - 60 * sa, pcz + 60 * ca), close=True))
keep = extrude(keep, amount=20, both=True)
arc = arc & keep
W_TOP = 70.0
rope2 = Pos(pcx + RP, 0, W_TOP) * Cylinder(RR, pcz - W_TOP, align=(Align.CENTER, Align.CENTER, Align.MIN))
knot = Pos(pcx + RP, 0, W_TOP + 1) * Sphere(4.5)
# 200 g 鉤碼
mass = Pos(pcx + RP, 0, W_TOP - 14 - 40) * Cylinder(14, 40, align=(Align.CENTER, Align.CENTER, Align.MIN))
mass = safe_fillet(mass, mass.edges(), 2)
mstem = Pos(pcx + RP, 0, W_TOP - 14) * Cylinder(2.2, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
meye = Pos(pcx + RP, 0, W_TOP - 4) * (Rot(90, 0, 0) * Torus(4.5, 1.6))

m.add(ramp, "wood", "ramp")
m.add(block, "machine_orange", "block")
m.add(eye_ring + eye_stem + pin + Compound(screws), "steel", "hardware")
m.add(wheel, "gray_plastic", "pulley")
m.add(bracket, "dark_steel", "bracket")
m.add(rope1 + arc + rope2 + knot, "sandpaper", "rope")
m.add(mass + mstem + meye, "brass", "mass")

m.dim("base_length", LB, "教學用斜面台常見值（估計）")
m.dim("height", H, "同上")
m.dim("slope_length", math.hypot(LB, H), "由底長與高算出")
m.dim("angle_deg", math.degrees(A), "atan(200/600)")
m.export()
