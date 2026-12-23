"""簡單機械：螺旋（螺旋千斤頂：梯形螺紋螺桿旋入底座螺帽，轉動橫桿把頂盤升起）。
尺寸：
- 螺桿：Tr40×10 梯形螺紋（外徑 40 mm、節距 10 mm、牙深 5 mm、牙角 30°，單線右旋；
  ISO 2904 外徑 40 的節距可選 3／7／10，取最粗的 10 讓螺旋斜線看得清楚）。露出底座的螺紋約 12 圈，是一條連續的螺旋線（Helix＋sweep）。
- 底座（鑄鐵、漆橘色）：底盤直徑 150 mm、總高 175 mm（3～5 噸螺旋千斤頂常見值，估計）。
- 頂頭直徑 70 mm、高 45 mm，十字貫穿孔插 400 mm 長、直徑 18 mm 的扳桿；頂盤直徑 64 mm（估計）。
  轉一圈扳桿（半徑 200 mm，走 1257 mm）頂盤只升 10 mm → 理想機械利益約 126（不計摩擦）。
擺法：螺桿沿 Z 直立，扳桿沿 X。
"""
from common import *

m = Model("sm_screw", tol=0.05)
D, P = 40.0, 10.0
H1 = P / 2                      # 牙深
R_CORE = D / 2 - H1             # 15
W_CREST = 0.366 * P
W_ROOT = W_CREST + 2 * H1 * math.tan(math.radians(15))
Z_HOUSE = 175.0
Z_T0, Z_T1 = 150.0, 300.0       # 螺紋起訖（下端藏在底座裡）

# 底座：底盤＋錐形本體＋頂端螺帽座
house = Cylinder(75, 16, align=(Align.CENTER, Align.CENTER, Align.MIN))
house = safe_fillet(house, house.edges().group_by(Axis.Z)[-1], 4)
house += loft([Pos(0, 0, 16) * Circle(60), Pos(0, 0, Z_HOUSE - 20) * Circle(36)])
house += Pos(0, 0, Z_HOUSE - 20) * Cylinder(38, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))
house = safe_fillet(house, house.edges().group_by(Axis.Z)[-1], 2)
house -= Pos(0, 0, 40) * Cylinder(D / 2 + 0.6, Z_HOUSE, align=(Align.CENTER, Align.CENTER, Align.MIN))
house -= Pos(0, 0, Z_HOUSE + 1) * Cylinder(32, 7, align=(Align.CENTER, Align.CENTER, Align.MAX))
nut = Pos(0, 0, Z_HOUSE) * Cylinder(32, 6, align=(Align.CENTER, Align.CENTER, Align.MAX))   # 銅螺帽（頂面露出）
nut -= Pos(0, 0, Z_HOUSE) * Cylinder(D / 2 + 0.6, 20)

# 螺桿：心軸＋沿螺旋線掃掠的梯形牙
core = Pos(0, 0, 60) * Cylinder(R_CORE, Z_T1 + 4 - 60, align=(Align.CENTER, Align.CENTER, Align.MIN))
RH = R_CORE + H1 / 2
hx = Helix(pitch=P, height=Z_T1 - Z_T0, radius=RH)
o, t = hx @ 0, hx % 0
pl = Plane(origin=o, x_dir=(1, 0, 0), z_dir=t)
prof = pl * make_face(Polyline((-H1 / 2 - 0.3, -W_ROOT / 2), (H1 / 2, -W_CREST / 2), (H1 / 2, W_CREST / 2),
                               (-H1 / 2 - 0.3, W_ROOT / 2), close=True))
thread = Pos(0, 0, Z_T0) * sweep(prof, path=hx, is_frenet=True)
# 螺紋上端修平（車削收尾）
thread -= Pos(0, 0, Z_T1 - 2) * Cylinder(30, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))
screw = core

# 頂頭：十字孔＋扳桿＋頂盤
Z_HEAD = Z_T1 + 2
head = Pos(0, 0, Z_HEAD) * Cylinder(35, 45, align=(Align.CENTER, Align.CENTER, Align.MIN))
head = safe_fillet(head, head.edges(), 3)
for a in (0, 90):
    head -= Pos(0, 0, Z_HEAD + 22) * Rot(0, 0, a) * (Rot(0, 90, 0) * Cylinder(9.5, 80))
bar = Pos(0, 0, Z_HEAD + 22) * (Rot(0, 90, 0) * Cylinder(9, 400))
bar = safe_fillet(bar, bar.edges(), 3)
cap = Pos(0, 0, Z_HEAD + 45) * Cylinder(32, 14, align=(Align.CENTER, Align.CENTER, Align.MIN))
for i in range(8):
    cap -= Pos(0, 0, Z_HEAD + 59) * Rot(0, 0, i * 22.5) * Box(70, 3, 3)

m.add(house, "machine_orange", "housing")
m.add(nut, "brass", "nut")
m.add(screw, "steel", "screw", part="screw")
m.add(thread, "steel", "thread", part="screw", tol=0.08)
m.add(head, "dark_steel", "head")
m.add(cap, "cast_iron", "cap")
m.add(bar, "chrome", "bar")

# ---- 拆解圖：沿螺桿軸線往上依序拉開，扳桿隨頂頭上升並往 +X 抽出
m.part("housing", "底座", "穩穩撐住整個千斤頂，把上方傳下來的重量平均分散到地面。")
m.part("nut", "銅螺帽", "固定在底座頂端，裡面的螺紋配合螺桿轉動，讓它能上下升降並減少磨損。", ex=(0, 0, 50))
m.part("screw", "螺桿", "轉動時會沿著螺帽螺旋前進而升降，把旋轉的動作轉成舉升重物的力量。", ex=(0, 0, 215))
m.part("head", "頂頭", "裝在螺桿最上方，開有十字穿孔用來插扳桿，方便施力轉動螺桿。", ex=(0, 0, 270))
m.part("bar", "扳桿", "插在頂頭孔裡轉動螺桿，利用較長的力臂形成槓桿，讓施力時更省力。", ex=(285, 0, 270))
m.part("cap", "頂盤", "直接頂住重物的平盤，頂面的溝槽能增加摩擦力，避免重物滑動。", ex=(0, 0, 320))

m.dim("thread_major_dia", D, "Tr40×10（ISO 2904 梯形螺紋）")
m.dim("pitch", P, "同上")
m.dim("thread_depth", H1, "同上：牙深 0.5P")
m.dim("bar_length", 400, "估計")
m.dim("overall_height", Z_HEAD + 59, "估計")
m.export()
