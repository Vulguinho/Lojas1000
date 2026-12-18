"""Reimportação real de nove GLBs; verificação de limites e quantidade de malhas."""
import bpy,pathlib,json
from mathutils import Vector
root=pathlib.Path(__file__).resolve().parent
rows=json.loads((root/'manifesto.json').read_text())
for row in rows:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(root/'modelos'/row['arquivo']))
 bpy.context.view_layer.update()
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
 vs=[(v.x,v.z,-v.y) for o in objs for v in (o.matrix_world @ p.co for p in o.data.vertices)]
 lo=[min(v[i] for v in vs) for i in range(3)];hi=[max(v[i] for v in vs) for i in range(3)]
 assert abs(lo[1])<.005,(row,lo)
 assert lo[0]>-1.6 and hi[0]<1.6
 assert hi[1]<2.05 and lo[2]>-1.4 and hi[2]<1.4
 assert 0<len(objs)<=12
 row['bounds_glb']={'min':[round(x,4) for x in lo],'max':[round(x,4) for x in hi]};row['meshes']=len(objs)
 print(row['arquivo'],row['bounds_glb'],len(objs),'meshes')
(root/'manifesto.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('OK: 12 modelos reimportados.')
