#!/usr/bin/env python3
"""程式模型（ltb-3d/models/*.js）驗收截圖：組合、拆開、控制項拉到其他位置。用法：python3 shot_models.py 輸出資料夾 id…"""
import sys, threading, functools, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
SITE = Path(__file__).resolve().parents[2]; out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(SITE))); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.webkit.launch()
    for k in sys.argv[2:]:
        pg = b.new_page(viewport={"width": 402, "height": 1000}, device_scale_factor=2); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
        pg.route("**/__t", lambda r: r.fulfill(content_type="text/html; charset=utf-8", body="<!doctype html><meta name=viewport content='width=device-width'><body style='margin:8px;font-family:system-ui'><div id=x></div>")); pg.goto(f"http://127.0.0.1:{s.server_address[1]}/__t")
        try: ok = pg.evaluate("async k=>{const V=await import('/ltb-3d/viewer.js');window.v=await V.mount(document.getElementById('x'),k,{height:360});return {n:v.meta.parts.length,ex:v.canExplode,c:v.meta.controls.map(c=>c.key)}}", k)
        except Exception as e: print(k, str(e)[:300]); continue
        ims = []
        for js in ("0", "v.explode(1)", "(v.explode(0),v.meta.controls.forEach((c,i)=>v.set(c.key,i==0?c.min+(c.max-c.min)*0.8:c.min+(c.max-c.min)*0.25)))"):
            pg.evaluate(js); pg.wait_for_timeout(450); f = out / "_t.png"; pg.locator("#x").screenshot(path=str(f)); ims.append(Image.open(f).convert("RGB").copy())
        im = Image.new("RGB", (sum(i.width for i in ims), max(i.height for i in ims)), "white"); x = 0
        for i in ims: im.paste(i, (x, 0)); x += i.width
        im.save(out / f"m_{k}.jpg", quality=80); print(k, ok, errs[:3]); pg.close()
    b.close()
(out / "_t.png").unlink(missing_ok=True)
