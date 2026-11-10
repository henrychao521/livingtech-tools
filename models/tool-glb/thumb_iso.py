# 用法：blender -b -P thumb_iso.py -- <glb> <輸出.png> [<glb> <輸出.png> ...]，之後跑 thumb_bg.py <png...> 鋪底色
# 工具清單用的等角縮圖：底色 #1D1F21（和 OpenSCAD Tomorrow Night 縮圖一致）、Workbench 材質色、480 px 算圖後縮成 240 px。
# 有 glb 的項目一律從 glb 算，縮圖和 3D 檢視器看到的才會是同一個東西。
import bpy, sys, os
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
for g, out in zip(a[0::2], a[1::2]):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=g)
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)])
    ctr = (lo + hi) / 2; size = (hi - lo).length
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sh = sc.display.shading
    has_tex = any(n.type == "TEX_IMAGE" for m in bpy.data.materials if m.use_nodes for n in m.node_tree.nodes)
    sh.light = "STUDIO"; sh.color_type = "TEXTURE" if has_tex else "MATERIAL"
    sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_object_outline = True
    sc.render.film_transparent = True  # 透明底算圖，最後在 Python 端鋪 #1D1F21（Workbench 的背景色設定在算圖時不生效）
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.resolution_x = sc.render.resolution_y = 480
    sc.view_settings.view_transform = "Standard"
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = size * 0.92
    co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
    # glb 匯入後 Y 朝上；等角：右前上方
    d = Vector((1, 0.8, 1)).normalized()
    co.location = ctr + d * size * 3
    co.rotation_euler = (ctr - co.location).to_track_quat("-Z", "Y").to_euler()
    cam.clip_start = size * 0.01; cam.clip_end = size * 10
    tmp = out + ".tmp.png"; sc.render.filepath = tmp
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(tmp); img.scale(240, 240); img.filepath_raw = out; img.file_format = "PNG"; img.save()
    os.remove(tmp); print("THUMB", out)
