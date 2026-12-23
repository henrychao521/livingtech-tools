"""簡單機械：輪軸（轆轤／絞盤：大手輪＋同軸小捲筒，繩子纏在捲筒上吊水桶）。
尺寸：
- 手輪外徑 300 mm（輪緣 20 mm 寬、6 支輪輻），捲筒（軸）直徑 60 mm，兩者同軸 → 輪半徑 ÷ 軸半徑 = 5，
  理想機械利益 5（教學示範比例，估計；民俗轆轤輪徑約軸徑 4～6 倍）。
- 鋼軸直徑 20 mm，穿過兩支木立柱（50 × 40 × 400 mm），立在 300 × 340 × 20 mm 木底座上（估計）。
- 繩徑 6 mm，在捲筒上纏 3.5 圈（真正的螺旋纏繞），從捲筒左側切線垂下吊水桶。
- 水桶口徑 90 mm、底徑 76 mm、高 80 mm（小型鐵皮桶常見值，估計）。
擺法：軸沿 Y，手輪在正面（-Y），正面看到輪面；手輪上有搖柄。
"""
from common import *

m = Model("sm_wheel_axle", tol=0.05)
AX_Z = 370.0
RW, RD, RA = 150.0, 30.0, 10.0      # 手輪、捲筒、鋼軸半徑
RR = 3.0                             # 繩半徑
PIN = 110.0                          # 立柱內側 y
POST_T = 40.0

# 底座與立柱
base = Box(300, 2 * (PIN + POST_T) + 20, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))
base = safe_fillet(base, base.edges().group_by(Axis.Z)[-1], 3)
frame = base
for sy in (-1, 1):
    yc = sy * (PIN + POST_T / 2)
    post = Pos(0, yc, 20) * Box(50, POST_T, AX_Z + 30 - 20, align=(Align.CENTER, Align.CENTER, Align.MIN))
    post = safe_fillet(post, post.edges().group_by(Axis.Z)[-1], 4)
    post -= Pos(0, yc, AX_Z) * (Rot(90, 0, 0) * Cylinder(RA + 0.5, POST_T + 2))
    frame += post

# 捲筒（木）＋兩端擋盤
drum = Pos(0, 0, AX_Z) * (Rot(90, 0, 0) * Cylinder(RD, 2 * PIN - 20))
for sy in (-1, 1):
    drum += Pos(0, sy * (PIN - 16), AX_Z) * (Rot(90, 0, 0) * Cylinder(RD + 14, 8))
drum -= Pos(0, 0, AX_Z) * (Rot(90, 0, 0) * Cylinder(RA, 2 * PIN))

# 鋼軸
Y_FRONT = -(PIN + POST_T + 40)
axle = Pos(0, (Y_FRONT + PIN + POST_T + 10) / 2, AX_Z) * (Rot(90, 0, 0) * Cylinder(RA, (PIN + POST_T + 10) - Y_FRONT + 6))

# 手輪（鑄鐵）：輪緣＋6 輪輻＋輪轂
YW = -(PIN + POST_T + 25)
rim = Pos(0, YW, AX_Z) * (Rot(90, 0, 0) * (Cylinder(RW, 20) - Cylinder(RW - 16, 22)))
rim = safe_fillet(rim, rim.edges(), 3)
hub = Pos(0, YW, AX_Z) * (Rot(90, 0, 0) * Cylinder(28, 30))
wheel = rim + hub
for i in range(6):
    sp = Pos(0, YW, AX_Z) * Rot(0, i * 60, 0) * Pos(0, 0, (RW - 8) / 2) * Cylinder(7, RW - 8)
    wheel += sp
wheel -= Pos(0, YW, AX_Z) * (Rot(90, 0, 0) * Cylinder(RA, 40))
# 搖柄：在輪緣右上方，往正面伸出
ang = math.radians(30)
kx, kz = (RW - 8) * math.cos(ang), AX_Z + (RW - 8) * math.sin(ang)
crank_pin = Pos(kx, YW - 10, kz) * (Rot(90, 0, 0) * Cylinder(6, 30, align=(Align.CENTER, Align.CENTER, Align.MIN)))
knob = Pos(kx, YW - 22, kz) * (Rot(90, 0, 0) * Cylinder(14, 70, align=(Align.CENTER, Align.CENTER, Align.MIN)))
knob = safe_fillet(knob, knob.edges(), 5)

# 繩：在捲筒上纏 3.5 圈（局部 Z 軸＝捲筒軸，之後轉成世界 Y）
P = 2 * RR + 0.6
TURNS = 3.5
hx = Helix(pitch=P, height=P * TURNS, radius=RD + RR)
prof = Plane(origin=hx @ 0, z_dir=hx % 0) * Circle(RR)
coil = sweep(prof, path=hx, is_frenet=True)
end_l = hx @ 1       # 局部終點，角度 180°（x = -R）
# 局部 → 世界：繞 X 轉 +90°（局部 Z → 世界 -Y、局部 Y → 世界 +Z），再平移
Y0 = 20.0            # 纏繞起點（世界 y）
TO_W = Pos(0, Y0, AX_Z) * Rot(90, 0, 0)
coil_w = TO_W * coil
ex = (TO_W * Pos(end_l.X, end_l.Y, end_l.Z)).position
BUCKET_RIM = 120.0
BAIL_TOP = BUCKET_RIM + 38
drop = Pos(ex.X, ex.Y, BAIL_TOP) * Cylinder(RR, ex.Z - BAIL_TOP + 1.0, align=(Align.CENTER, Align.CENTER, Align.MIN))
knot = Pos(ex.X, ex.Y, BAIL_TOP + 1) * Sphere(5)

# 水桶（鐵皮）＋提把
BH = 80.0
bz = BUCKET_RIM - BH
bucket = Pos(ex.X, ex.Y, bz) * Cone(38, 45, BH, align=(Align.CENTER, Align.CENTER, Align.MIN))
bucket -= Pos(ex.X, ex.Y, bz + 2) * Cone(36, 43, BH, align=(Align.CENTER, Align.CENTER, Align.MIN))
bead = Pos(ex.X, ex.Y, BUCKET_RIM) * Torus(45, 2)
bail = Pos(ex.X, ex.Y, BUCKET_RIM - 8) * (Rot(90, 0, 0) * Torus(46, 1.8))
bail -= Pos(ex.X, ex.Y, BUCKET_RIM - 8) * Box(120, 10, 60, align=(Align.CENTER, Align.CENTER, Align.MAX))
ears = [Pos(ex.X + sx * 46, ex.Y, BUCKET_RIM - 8) * Sphere(4) for sx in (-1, 1)]
water = Pos(ex.X, ex.Y, bz + 2) * Cone(36, 41.5, BH - 18, align=(Align.CENTER, Align.CENTER, Align.MIN))

m.add(frame, "wood", "frame")
m.add(drum, "wood", "drum")
m.add(axle, "steel", "axle")
m.add(wheel, "cast_iron", "wheel")
m.add(crank_pin, "steel", "crank_pin", part="knob")
m.add(knob, "red_handle", "knob", part="knob")
m.add(coil_w + drop + knot, "sandpaper", "rope")
m.add(bucket + bead + bail + Compound(ears), "aluminum", "bucket", part="bucket")
m.add(water, "glass_blue", "water", part="bucket")

# ---- 拆解圖：手輪與搖柄往正面（-Y）拉、轉軸往背面（+Y）抽、捲筒往上（+Z）提、繩子與水桶往左（-X）拉開
m.part("frame", "底座與立柱", "立柱撐住轉軸，底座讓整組裝置穩穩站在平面上。")
m.part("drum", "捲筒", "半徑比手輪小，繩子纏繞在上面，兩端擋盤防止繩子滑落。", ex=(0, 0, 210))
m.part("axle", "轉軸", "穿過兩支立柱並連接手輪與捲筒，讓兩者同軸一起轉動。", ex=(0, 420, 0))
m.part("wheel", "手輪", "半徑比捲筒大，從這裡施力轉動就能省力帶動捲筒。", ex=(0, -160, 0))
m.part("knob", "搖柄", "固定在手輪邊緣，方便用手握住施力轉動手輪。", ex=(0, -260, 0))
m.part("rope", "繩子", "纏在捲筒上，把捲筒的轉動轉成往上的拉力來吊起水桶。", ex=(-240, 0, 0))
m.part("bucket", "水桶", "掛在繩子末端用來裝水，是需要被省力拉起來的重物。", ex=(-240, 0, -70))

m.dim("wheel_dia", 2 * RW, "教學示範比例（估計）")
m.dim("drum_dia", 2 * RD, "同上；輪徑 ÷ 軸徑 = 5")
m.dim("rope_dia", 2 * RR, "常見值（估計）")
m.dim("axle_height", AX_Z, "估計")
m.export()
