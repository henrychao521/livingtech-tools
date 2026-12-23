"""拆解圖改寫的機器驗收：同一支模型，改寫前（git HEAD）和改寫後比對，外形必須一樣，只多了零件資料。
用法：python check_parts.py <新版.py> [原版.py]；最後一行輸出 JSON {ok, problems, parts}"""
import sys, json, re, runpy, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from build123d import Compound
grab = {}
def fake(self):
    grab["m"] = self; bb = Compound([s for _, s, _, _ in self.parts]).bounding_box()
    d = os.path.join(common.OUT, "_chk_" + self.name); os.makedirs(d, exist_ok=True); self.name = "_chk_" + self.name
    json.dump({}, open(os.path.join(d, "manifest.json"), "w")); return {}
common.Model.export = fake
def load(p):
    grab.clear(); runpy.run_path(p, run_name="__main__"); m = grab["m"]; v = {}
    for _, s, mat, _ in m.parts: v[mat] = v.get(mat, 0) + sum(x.volume for x in s.solids())
    bb = Compound([s for _, s, _, _ in m.parts]).bounding_box()
    return m, v, [bb.min.X, bb.min.Y, bb.min.Z, bb.max.X, bb.max.Y, bb.max.Z]
new, nv, nb = load(sys.argv[1]); P = []
if len(sys.argv) > 2:
    old, ov, ob = load(sys.argv[2])
    if max(abs(a - b) for a, b in zip(nb, ob)) > 0.05: P.append(f"外框變了：原 {[round(x,2) for x in ob]} 新 {[round(x,2) for x in nb]}")
    for k in set(ov) | set(nv):
        a, b = ov.get(k, 0), nv.get(k, 0)
        if b > a * 1.02 + 1 or b < a * 0.85 - 1: P.append(f"材質 {k} 的實體體積總和變了：原 {a:.0f} 新 {b:.0f} mm³（只能分組，不能改形狀）")
    if new.dims != old.dims: P.append("m.dim() 的關鍵尺寸被改了")
g, info = new.group, new.info
if not info: P.append("沒有呼叫 m.part() 登記零件")
if set(g.values()) ^ set(info): P.append(f"add() 的零件和 part() 不一致：{sorted(set(g.values()) ^ set(info))}")
if len(g) != len(new.parts): P.append("add() 的 label 有重複")
if info and not 2 <= len(info) <= 14: P.append(f"零件數 {len(info)}，要 2～14 件")
size = [nb[3] - nb[0], nb[4] - nb[1], nb[5] - nb[2]]; big = max(size); boxes = {}
for lab, s, _, _ in new.parts:
    k = g.get(lab); 
    if k not in info: continue
    b = s.bounding_box(); e = info[k]["ex"]; q = [b.min.X + e[0], b.min.Y + e[1], b.min.Z + e[2], b.max.X + e[0], b.max.Y + e[1], b.max.Z + e[2]]
    o = boxes.get(k); boxes[k] = q if o is None else [min(o[i], q[i]) for i in range(3)] + [max(o[i], q[i]) for i in range(3, 6)]
if boxes:
    ext = [max(b[i + 3] for b in boxes.values()) - min(b[i] for b in boxes.values()) for i in range(3)]
    if max(ext) > 3.6 * big: P.append(f"拆得太開：完全拆開後最長 {max(ext):.0f} mm，超過原尺寸 {big:.0f} mm 的 3.6 倍，手機上會看不清楚")
    ks = list(boxes)
    for i, a in enumerate(ks):
        for b in ks[i + 1:]:
            A, B = boxes[a], boxes[b]; d = [min(A[n + 3], B[n + 3]) - max(A[n], B[n]) for n in range(3)]
            if min(d) <= 0: continue
            v = d[0] * d[1] * d[2]; vm = min((A[3]-A[0])*(A[4]-A[1])*(A[5]-A[2]), (B[3]-B[0])*(B[4]-B[1])*(B[5]-B[2]))
            if vm > 0 and v / vm > 0.6: P.append(f"拆開後「{info[a]['zh']}」和「{info[b]['zh']}」的外框仍重疊 {v/vm:.0%}，要再拉開（外框相包的凹形零件可以往不同方向拉）")
BAD = re.compile(r"[A-Za-z]{4,}|AI|視頻|信息|質量|屏幕|默認|支持|通過|激活|软|线|机|电|轴")
for k, i in info.items():
    if not 1 <= len(i["zh"]) <= 10: P.append(f"{k} 的名稱「{i['zh']}」要 1～10 字")
    if not 8 <= len(i["desc"]) <= 45: P.append(f"{k} 的說明 {len(i['desc'])} 字，要 8～45 字")
    if not i["desc"].endswith("。"): P.append(f"{k} 的說明要用句號結尾")
    if BAD.search(i["zh"] + i["desc"]): P.append(f"{k} 有不合用詞：{BAD.search(i['zh'] + i['desc']).group()}")
if info and not any(all(v == 0 for v in i["ex"]) for i in info.values()): P.append("至少要有一個零件 ex=(0,0,0) 留在原位")
if info and sum(any(i["ex"]) for i in info.values()) < 1: P.append("沒有任何零件會拆開")
print("@@" + json.dumps({"ok": not P, "problems": P, "parts": list(info)}, ensure_ascii=False))
