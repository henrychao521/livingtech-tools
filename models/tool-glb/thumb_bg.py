"""把 thumb_iso.py 算出的透明底縮圖鋪上 #1D1F21（和 OpenSCAD Tomorrow Night 縮圖同底色）。用法：python3 thumb_bg.py <png...>"""
import sys
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert("RGBA")
    bg = Image.new("RGBA", im.size, (29, 31, 33, 255))
    Image.alpha_composite(bg, im).convert("RGB").save(f)
