#!/usr/bin/env python3
"""把拆解模型接到三個網站的頁面（可重跑，已放過的會更新內容）。
1. 有 <model-viewer> 的頁面加 ltb-3d/auto.js；拆解版 glb 覆蓋舊檔並換 ?v=。
2. BLOCKS：新的程式模型放進指定段落的最後面。
3. 把 ltb-3d/ 複製到另外兩個網站（只帶用到的模型）。
用法：python3 tools/ltb3d/place.py [--glb 建好的 glb 資料夾]"""
import re, sys, shutil, html
from pathlib import Path
W = Path(__file__).resolve().parents[2]; SRC = W.parent; R = {"livingtech": W, "pc13110": SRC / "wt-pc13110", "livingtech-b": SRC / "livingtech-b"}
AUTO = "3"; GLBV = "7"
GLB = {  # 模型名 → 各網站的檔案
 **{k: [f"livingtech/energy/assets/models/{k}.glb"] for k in ("fossil", "nuclear", "solar", "wind", "hydro")},
 **{k: [f"livingtech/powertrain/assets/models/{k}.glb"] for k in ("ice", "motor", "fuelcell", "hydraulic")},
 **{k: [f"livingtech/hand-tools/assets/models/{k}.glb"] for k in ("hammer", "knife", "wrench", "pliers", "screwdriver")},
 **{"sm_" + a: [f"livingtech/simple-machines/assets/models/{b}.glb"] for a, b in dict(lever="lever", pulley="pulley", wheel_axle="wheel-axle", inclined_plane="inclined-plane", wedge="wedge", screw="screw").items()},
 "drill": ["livingtech/drill/assets/models/drill.glb"], "drillpress": ["livingtech/drill-press/assets/models/drillpress.glb"], "sander": ["livingtech/sander/assets/models/sander.glb"], "scrollsaw": ["livingtech/scrollsaw/assets/models/scrollsaw.glb"],
 "printer3d": ["livingtech/printer3d/assets/models/printer3d.glb", "pc13110/assets/models/printer3d.glb"], "breadboard": ["livingtech/breadboard/assets/models/breadboard.glb", "pc13110/assets/models/breadboard.glb"],
 "iron": ["livingtech/solder/assets/3d/iron.glb"], "bridge": ["livingtech/structure/assets/models/bridge.glb"], "microcontroller": ["livingtech/microcontroller/assets/models/microcontroller.glb", "pc13110/assets/models/arduino.glb"],
 "microbit": ["pc13110/assets/models/microbit.glb"], "esp32": ["pc13110/assets/models/esp32.glb"]}
# (網站, 頁面, 段落標題包含的字, 模型, 分頁名稱, 標題, 引導文字)
BLOCKS = [
 ("livingtech", "lasercut/pages/module1.html", "機器裡面有什麼", "laser-cutter", "", "拆開看：雷射切割機", "移動雷射頭和橫梁，跟著紅色光路走一遍：雷射從後方的雷射管射出，經過哪三面反射鏡，才從噴嘴往下打到材料？"),
 ("livingtech", "mechatronics/pages/module3.html", "對應到真實的車", "tt-motor", "", "拆開看：TT 減速馬達與輪子", "拆開後找找看，馬達的動力經過哪些齒輪才傳到輪子？為什麼循跡車不把輪子直接裝在馬達軸上？"),
 ("livingtech", "hydraulic-arm/pages/module3.html", "電動延伸", "syringe-hydraulic", "", "動手試：兩支不同粗細的針筒", "把小活塞往下壓，比較兩支活塞移動的距離。水的體積沒有變，粗針筒上升得比較少，換來的是比較大的推力。"),
 ("livingtech", "emerging-tech/pages/module5.html", "怎麼量心跳", "smart-band", "", "拆開看：智慧手環", "拆開後找到心率感測器，它的綠光要穿過底殼的透明窗照到皮膚。它為什麼一定要裝在手環背面？"),
 ("pc13110", "ch2-fabrication/pages/laser.html", "雷射切割的原理", "laser-cutter", "", "拆開看：雷射切割機的光路", "移動雷射頭和橫梁，觀察紅色光路怎麼跟著改變。三面反射鏡中，哪幾面固定、哪幾面會移動？圖中的紅色只是為了看清楚路徑。真正的 CO₂ 雷射是波長約 10.6 µm 的紅外光，肉眼看不見；實機雷射頭上的紅點是另一道指示光，沒看到紅光也可能正在出光。"),
 ("pc13110", "ch2-fabrication/pages/cnc.html", "CNC 是什麼", "cnc-router", "", "拆開看：三軸 CNC 雕銑機", "分別移動 X、Y、Z 三軸，看是機台的哪一部分在動。再拆開找出每一軸的步進馬達和導螺桿。"),
 ("pc13110", "ch3-mechanism/pages/mechanism.html", "機構：運動的轉換器", "crank-slider,cam-follower,gear-pair", "曲柄滑塊,凸輪,齒輪組", "拆開看：三種機構的零件", "拉動轉角滑桿，觀察輸入的旋轉變成什麼運動；再拆開看每個零件怎麼接在一起。"),
 ("pc13110", "ch4-electricity/pages/components.html", "電子元件圖鑑", "led-5mm", "", "拆開看：LED 裡面有什麼", "真正發光的只有中間那一小片晶片。找出正極和負極的支架，它們的大小有什麼不同？"),
 ("livingtech-b", "ch3-mechanism/pages/machine-parts.html", "機件的五種分類", "ball-bearing,gear-pair", "滾珠軸承,齒輪組", "拆開看：滾珠軸承與齒輪組", "轉動軸承的內環，看保持架和鋼珠轉得比內環快還是慢？切換到齒輪組，主動輪轉一圈，從動輪轉多少？"),
 ("livingtech-b", "ch3-mechanism/pages/mechanisms.html", "凸輪機構", "cam-follower,crank-slider", "凸輪與從動件,曲柄滑塊", "拆開看：引擎裡的兩種機構", "凸輪轉一圈，從動桿升起、停住、下降各占多少角度？再切換到曲柄滑塊，活塞就是靠它來回運動。"),
 ("livingtech-b", "ch4-mechatronics/pages/actuators.html", "四種馬達", "dc-motor,tt-motor", "直流馬達,減速馬達", "拆開看：直流馬達與減速馬達", "拆開直流馬達，找出電流從電刷到線圈的路徑。再看減速馬達多了什麼零件，讓轉速變慢、力量變大。"),
 ("livingtech-b", "ch4-mechatronics/pages/components.html", "繼電器", "relay", "", "拆開看：繼電器", "切換線圈通電，看銜鐵和可動接點往哪邊動。哪一個接點在沒通電時是接通的？"),
 ("livingtech-b", "ch4-mechatronics/pages/components.html", "方向接反了會怎樣", "led-5mm", "", "拆開看：LED 的正極和負極", "比較兩支接腳和裡面的支架，找出三種分辨正負極的方法。"),
 ("livingtech-b", "ch2-structure/pages/seismic.html", "隔震：把地震跟建築斷開", "lead-rubber-bearing", "", "拆開看：鉛心橡膠支承墊", "拉動滑桿讓地面左右移動，看橡膠層怎麼一層一層錯開。圖中把上面的建築物畫成不動，方便比較；真正地震時它還是會慢慢晃，只是比地面和緩很多。"),
 ("livingtech-b", "ch5-perspectives/pages/careers.html", "晶片生產線上的工程師", "chip-package", "", "拆開看：一顆晶片裡面有什麼", "真正的晶片只有中間那一小片。找出它的訊號怎麼經過金線接到外面的接腳。"),
]
def main():
    ok = {p.stem for p in (W / "ltb-3d/models").glob("*.js")}
    if "--glb" in sys.argv:
        G = Path(sys.argv[sys.argv.index("--glb") + 1]); n = 0
        for k, dst in GLB.items():
            f = G / f"{k}.glb"
            if not f.exists(): print("缺", f); continue
            for d in dst: b, _, rel = d.partition("/"); shutil.copyfile(f, R[b] / rel); n += 1
        print("換掉 glb", n)
    names = {Path(d).name for v in GLB.values() for d in v}
    for b in ("livingtech", "pc13110"):
        for p in list(R[b].rglob("*.html")) + [W / "solder/js/module1.js"] * (b == "livingtech"):
            if "/ltb-3d/" in str(p) or "/orthographic/" in str(p): continue      # 三視圖的 wedge.glb 同名但不是器材
            s = o = p.read_text(encoding="utf-8")
            s = re.sub(r"([\w-]+\.glb)\?v=\d+", lambda m: f"{m[1]}?v={GLBV}" if m[1] in names else m[0], s)
            if p.suffix == ".html" and ("<model-viewer" in s or p.match("solder/pages/module1.html")) and any(n in s for n in names) | p.match("solder/pages/module1.html"): s = auto(s, p, R[b])
            if s != o: p.write_text(s, encoding="utf-8")
    use = {b: set() for b in R}
    for b, page, head, ids, tabs, title, lead in BLOCKS:
        have = [i for i in ids.split(",") if i in ok]; 
        if not have: print("模型還沒好，略過", page, ids); continue
        tb = [t for i, t in zip(ids.split(","), tabs.split(",") if tabs else [""] * 9) if i in ok]; use[b] |= set(have)
        p = R[b] / page; s = p.read_text(encoding="utf-8"); key = ids.split(",")[0]; A, Z = f"<!-- ltb3d:{key} -->", f"<!-- /ltb3d:{key} -->"
        blk = f"""{A}
    <div class="ltb3d-block" style="margin:24px 0">
      <h3>{html.escape(title)}</h3>
      <p>{html.escape(lead)}</p>
      <div data-ltb3d-model="{','.join(have)}"{f' data-names="{",".join(tb)}"' if len(have) > 1 else ''}></div>
    </div>
    {Z}"""
        if A in s: s = re.sub(re.escape(A) + r".*?" + re.escape(Z), lambda m: blk, s, flags=re.S)
        else:
            m = [m for m in re.finditer(r"<(h2|h3)\b[^>]*>(.*?)</\1>", s, re.S) if head in re.sub(r"<[^>]+>", "", m[2])]
            assert m, (page, head); e = s.index("</section>", m[0].end()); assert "<section" not in s[m[0].end():e], (page, head, "巢狀 section"); s = s[:e].rstrip() + "\n    " + blk + "\n  " + s[e:]
        s = auto(s, p, R[b]); p.write_text(s, encoding="utf-8")
    use["pc13110"].add("sg90")
    for b in ("pc13110", "livingtech-b"):
        d = R[b] / "ltb-3d"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(W / "ltb-3d", d, ignore=shutil.ignore_patterns("models", "SPEC.md", *(["GLTFLoader.js", "DRACOLoader.js", "BufferGeometryUtils.js", "draco"] if b == "livingtech-b" else [])))
        (d / "models").mkdir(); [shutil.copyfile(W / f"ltb-3d/models/{k}.js", d / f"models/{k}.js") for k in sorted(use[b])]; print(b, sorted(use[b]))
def auto(s, p, root):
    if "ltb-3d/auto.js" in s: return s      # 版號交給 bump_asset_versions.py／stamp.py
    rel = "../" * (len(p.relative_to(root).parts) - 1); tag = f'<script type="module" src="{rel}ltb-3d/auto.js?v={AUTO}"></script>'
    s = re.sub(r'<script type="module" src="[^"]*ltb-3d/auto\.js[^"]*"></script>\n?', "", s); return s.replace("</body>", tag + "\n</body>", 1)
main()
