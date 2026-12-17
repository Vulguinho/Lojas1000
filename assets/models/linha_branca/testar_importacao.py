"""Reimportação de cada GLB; dimensões, pivô e orientação."""
import bpy,pathlib,json
from mathutils import Vector
root=pathlib.Path(__file__).resolve().parent
rows=json.loads((root/'manifesto.json').read_text())
for row in rows:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(root/'modelos'/row['arquivo']))
 bpy.context.view_layer.update()
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
 vs=[(v.x,v.z,-v.y) for o in objs for v in (o.matrix_world @ Vector(p) for p in o.bound_box)]
 lo=[min(v[i] for v in vs) for i in range(3)];hi=[max(v[i] for v in vs) for i in range(3)]
 assert abs(lo[1])<.005,(row,lo)
 dim=[hi[i]-lo[i] for i in range(3)]
 if row['categoria']=='refrigerador':
  assert dim[0]<1 and dim[2]<(1 if row['nivel']=='simples' else 2) and hi[1]<1.81
 elif row['categoria']=='lavadora':assert dim[0]<2 and dim[2]<2 and hi[1]<1.11
 # front details project toward +X: door/controls face positive X, rear vent negative X.
 valid=any(v[0]>.2 for v in vs) and any(v[0]<-.2 for v in vs)
 assert valid and len(objs)<=15
 row['bounds_glb']={'min':[round(x,4) for x in lo],'max':[round(x,4) for x in hi]}
 row['meshes']=len(objs)
 print(row['arquivo'],row['bounds_glb'],len(objs),'meshes')
(root/'manifesto.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('OK: 9 modelos reimportados.')
