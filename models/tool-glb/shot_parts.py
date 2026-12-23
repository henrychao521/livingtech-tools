#!/usr/bin/env python3
"""拆解圖驗收截圖：用網站同一支檢視器（ltb-3d/viewer.js）開 glb，拍組合、拆開、點零件三張拼一起。
用法：python3 shot_parts.py 輸出資料夾 a.glb [b.glb …]   需要 playwright（webkit）"""
import sys, threading, functools, http.server, json
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
SITE = Path(__file__).resolve().parents[2]; out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); glbs = [Path(g).resolve() for g in sys.argv[2:]]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".wasm": "application/wasm"}
    def log_message(self, *a): pass
    def translate_path(self, p):
        return str(next(g for g in glbs if g.name == p.split("/")[-1])) if p.startswith("/__glb/") else super().translate_path(p)
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(SITE))); threading.Thread(target=s.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{s.server_address[1]}"
with sync_playwright() as p:
    b = p.webkit.launch()
    for g in glbs:
        pg = b.new_page(viewport={"width": 402, "height": 900}, device_scale_factor=2); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("console", lambda m: errs.append(m.text[:200]) if m.type in ("error", "warning") else None)
        pg.route("**/__t", lambda r: r.fulfill(content_type="text/html; charset=utf-8", body="<!doctype html><meta name=viewport content='width=device-width'><body style='margin:8px;font-family:system-ui'><div id=x></div>"))
        pg.goto(B + "/__t")
        try: ok = pg.evaluate("async u=>{const V=await import('/ltb-3d/viewer.js');window.v=await V.mountGLB(document.getElementById('x'),u,{height:360});return v&&{n:v.meta.parts.length,ex:v.canExplode}}", f"/__glb/{g.name}")
        except Exception as e: ok = str(e)[:300]
        ims = []
        if isinstance(ok, dict):
            for js in ("0", "v.explode(1)", "v.highlight(v.meta.parts[Math.min(1,v.meta.parts.length-1)].key)"):
                pg.evaluate(js); pg.wait_for_timeout(450); f = out / "_t.png"; pg.locator("#x").screenshot(path=str(f)); ims.append(Image.open(f).convert("RGB").copy())
            w = sum(i.width for i in ims); im = Image.new("RGB", (w, max(i.height for i in ims)), "white"); x = 0
            for i in ims: im.paste(i, (x, 0)); x += i.width
            im.save(out / f"{g.stem}.jpg", quality=80)
        print(g.stem, ok, errs[:4]); pg.close()
    b.close()
(out / "_t.png").unlink(missing_ok=True)
