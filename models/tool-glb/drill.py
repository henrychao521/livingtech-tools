"""18V 充電式起子電鑽（手電鑽）。
外形尺寸：長 169 × 寬 79 × 高 255 mm（含電池）、夾頭容量 1.5–13 mm 免鑰匙夾頭
（Makita DDF485 規格；Lectura specs 與經銷商規格表一致）。
電池約 113 × 76 × 64 mm（18V 3.0Ah 滑軌式電池常見值，估計）；其餘斷面依整機尺寸分配（估計）。
外觀不仿任何品牌標誌。擺法：夾頭朝 +X、正面（-Y）看到側面。
"""
import math
from common import *

m = Model("drill", tol=0.06)
L, W, H = 169.0, 79.0, 255.0

# 電池
bat = Pos(66.5, 0, 0) * Box(113, 76, 64, align=(Align.CENTER, Align.CENTER, Align.MIN))
bat = safe_fillet(bat, bat.edges().filter_by(Axis.Z), 8)
bat_band = Pos(66.5, 0, 46) * Box(113.6, 76.6, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))
bat_band = safe_fillet(bat_band, bat_band.edges().filter_by(Axis.Z), 8)
bat_btn = Pos(124, 0, 52) * Box(4, 30, 8)
# 握把底座（電池座）
foot = Pos(64, 0, 64) * Box(112, W, 22, align=(Align.CENTER, Align.CENTER, Align.MIN))
foot = safe_fillet(foot, foot.edges().filter_by(Axis.Z), 10)
led = Pos(119.5, 0, 76) * (Rot(0, 90, 0) * Cylinder(4, 2))
# 握把：橢圓斷面放樣，往前下方傾
grip = loft([Pos(60, 0, 84) * Ellipse(24, 18), Pos(52, 0, 130) * Ellipse(21, 16.5), Pos(45, 0, 192) * Ellipse(23, 17)])
grip_rubber = loft([Pos(53, 0, 92) * Ellipse(20, 17.6), Pos(45, 0, 130) * Ellipse(18, 17.0), Pos(38, 0, 182) * Ellipse(18, 17.4)])
grip_rubber = grip_rubber - Pos(80, 0, 130) * Box(60, 60, 140)   # 只留握把後半
# 機身（馬達＋齒輪箱）：沿 X 放樣
def sec(x, w, h, z):
    return Plane.YZ.offset(x) * Pos(0, z) * Ellipse(w / 2, h / 2)
body = loft([sec(0.0, 30, 40, 222), sec(8, 54, 62, 222), sec(30, 60, 67, 221.5), sec(85, 60, 66, 221.5), sec(112, 56, 56, 221), sec(120, 54, 52, 221)])
# 散熱孔
for i in range(5):
    body -= Pos(14 + i * 6, 0, 222) * Box(2.5, 70, 20)
selector = Pos(92, 0, 253) * Box(18, 12, 4)
selector = safe_fillet(selector, selector.edges().group_by(Axis.Z)[-1], 1.5)
fr = Pos(66, 0, 188) * (Rot(90, 0, 0) * Cylinder(4, 64))
trigger = slab([(60, 152), (74, 156), (76, 184), (62, 186)], 16, plane=Plane.XZ)
# 扭力環（離合器）
clutch = Pos(119, 0, 221) * (Rot(0, 90, 0) * Cylinder(27, 13, align=(Align.CENTER, Align.CENTER, Align.MIN)))
for i in range(24):
    a = i * 15
    clutch -= Pos(125.5, 0, 221) * Rot(a, 0, 0) * Pos(0, 0, 27) * Box(14, 2.2, 2.4)
# 夾頭（免鑰匙）
chuck = loft([sec(132, 44, 44, 221), sec(150, 44, 44, 221), sec(163, 38, 38, 221)])
for i in range(18):
    chuck -= Pos(141, 0, 221) * Rot(i * 20, 0, 0) * Pos(0, 0, 22) * Box(16, 2.0, 2.0)
nose = Pos(163, 0, 221) * (Rot(0, 90, 0) * Cone(16, 9, 6, align=(Align.CENTER, Align.CENTER, Align.MIN)))
nose -= Pos(168, 0, 221) * (Rot(0, 90, 0) * Cylinder(5.5, 10))
jaws = [Pos(166, 0, 221) * Rot(i * 120, 0, 0) * Pos(0, 0, 3.6) * Box(5, 2.2, 3.0) for i in range(3)]
shaft = Pos(126, 0, 221) * (Rot(0, 90, 0) * Cylinder(10, 8, align=(Align.CENTER, Align.CENTER, Align.MIN)))

m.add(body + grip + foot, "teal_body", "housing", part="housing")
m.add(grip_rubber, "black_plastic", "grip_rubber", part="housing")
m.add(led, "white_plastic", "led", part="housing")
m.add(bat + bat_btn, "black_plastic", "battery", part="battery")
m.add(bat_band, "silver_label", "band", part="battery")
m.add(trigger - fr, "black_plastic", "trigger")
m.add(fr, "black_plastic", "fr")
m.add(selector, "black_plastic", "selector")
m.add(clutch, "black_plastic", "clutch")
m.add(chuck, "rubber", "chuck")
m.add(shaft, "steel", "shaft")
m.add(nose, "steel", "nose")
m.add(Compound(jaws), "steel", "jaws")

# ---- 拆解圖：夾頭組沿軸向往 +X 拉開，電池往 -Z、開關往各自方向拉開
m.part("housing", "機身外殼", "裡面裝馬達和齒輪箱，握把方便手持施力，底部用來滑裝電池。")
m.part("clutch", "扭力調整環", "設定鎖螺絲的最大扭力，鎖到設定力量就會打滑，避免鎖太緊滑牙或傷到材料。", ex=(45, 0, 0))
m.part("shaft", "輸出主軸", "把馬達和齒輪減速後的轉動力傳給夾頭，帶動鑽頭或起子頭旋轉。", ex=(85, 0, 0))
m.part("chuck", "夾頭套筒", "用手旋轉外圈就能控制夾爪張開或收緊，不用工具也能快速更換鑽頭。", ex=(120, 0, 0))
m.part("nose", "夾頭前蓋", "包住夾頭前端開口並保護夾爪，讓鑽頭從正中央伸出保持穩定。", ex=(160, 0, 0))
m.part("jaws", "夾爪", "三片夾爪同時收緊，從三個方向牢牢夾住鑽頭或起子頭不打滑。", ex=(195, 0, 0))
m.part("selector", "高低速切換鈕", "切換齒輪箱的轉速檔位，鑽孔時用高速，鎖大螺絲時換低速更有力。", ex=(0, 0, 40))
m.part("fr", "正反轉開關", "左右推動可改變轉向，讓起子鎖緊或退出螺絲，置中時可鎖住扳機。", ex=(0, -75, 0))
m.part("trigger", "扳機開關", "按下才會通電啟動馬達，壓得越深通常轉速越快，放開就停。", ex=(70, 0, 0))
m.part("battery", "充電電池", "提供電鑽運作需要的電力，滑軌式設計方便按卡榫快速拆下充電或更換。", ex=(0, 0, -55))

bb = Compound([body, grip, foot, bat, chuck, nose]).bounding_box()
m.dim("length", bb.size.X, "Makita DDF485 規格：長 169 mm")
m.dim("width", bb.size.Y, "同上：寬 79 mm")
m.dim("height", bb.size.Z, "同上：高 255 mm（含電池）")
m.dim("chuck_capacity_max", 13, "同上：夾頭 1.5–13 mm")
m.export()
