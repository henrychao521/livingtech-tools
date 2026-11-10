"""能源（en_*）與動力系統（pt_*）模型共用的小工具（2026-11-11）。"""
import json, os
from common import *


def rod(p, q, r):
    """p→q 的圓柱（mm）。"""
    p, q = Vector(*p), Vector(*q)
    d = q - p
    return Plane(origin=p, z_dir=d) * Cylinder(r, d.length, align=(Align.CENTER, Align.CENTER, Align.MIN))


def bar(p, q, w, h=None):
    """p→q 的方桿（斷面 w×h）。"""
    p, q = Vector(*p), Vector(*q)
    d = q - p
    return Plane(origin=p, z_dir=d) * Box(w, h or w, d.length, align=(Align.CENTER, Align.CENTER, Align.MIN))


def box(x0, x1, y0, y1, z0, z1):
    """以座標範圍建方塊。"""
    return Pos((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) * Box(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))


def export_with_targets(m, targets):
    """匯出後把量測目標（[軸, mm, 出處]）寫進 manifest，measure_glb.py 會拿來對帳。"""
    info = m.export()
    p = os.path.join(OUT, m.name, "manifest.json")
    info["targets"] = targets
    json.dump(info, open(p, "w"), ensure_ascii=False, indent=1)
    return info
