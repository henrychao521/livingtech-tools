# 用法：blender -b -P ortho_tslot.py -- <輸出.glb>
# 三視圖「T 槽塊」：與物件庫 models/orthographic/library/tslot.scad（測驗投影用的同一件）尺寸一致——
# 長方塊 寬 60（X）× 深 40（Y，由前到後貫穿）× 高 40（Z）；頂面槽口寬 10、深 12；下方寬槽寬 30、高 12。
# 外觀比照同組 cube／lblock／step 的 glb：單一網格、材質名 solid（線性色 0.32/0.50/0.78、非金屬、粗糙 0.5）、
# 以 1 單位＝1 mm 的數值寫入（同組慣例）、外框中心在原點、不壓縮。
import bpy, bmesh, sys
out = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
# 正面輪廓（X, Z），外框中心在原點：z 由 -20 到 20
prof = [(-30, -20), (30, -20), (30, 20), (5, 20), (5, 8), (15, 8), (15, -4),
        (-15, -4), (-15, 8), (-5, 8), (-5, 20), (-30, 20)]
D = 40.0
bm = bmesh.new()
front = [bm.verts.new((x, -D / 2, z)) for x, z in prof]
back = [bm.verts.new((x, D / 2, z)) for x, z in prof]
bm.faces.new(front)
bm.faces.new(list(reversed(back)))
n = len(prof)
for i in range(n):
    j = (i + 1) % n
    bm.faces.new((front[i], front[j], back[j], back[i]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bmesh.ops.triangulate(bm, faces=bm.faces, quad_method="BEAUTY", ngon_method="EAR_CLIP")
me = bpy.data.meshes.new("tslot"); bm.to_mesh(me); bm.free()
ob = bpy.data.objects.new("tslot", me); bpy.context.scene.collection.objects.link(ob)
mat = bpy.data.materials.new("solid"); mat.use_nodes = True
b = mat.node_tree.nodes.get("Principled BSDF")
b.inputs["Base Color"].default_value = (0.32, 0.5, 0.78, 1); b.inputs["Metallic"].default_value = 0.0
b.inputs["Roughness"].default_value = 0.5
me.materials.append(mat)
for p in me.polygons:
    p.use_smooth = False
print("FACES", len(me.polygons), "VERTS", len(me.vertices))
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_materials="EXPORT",
                          export_texcoords=False, export_normals=True)
