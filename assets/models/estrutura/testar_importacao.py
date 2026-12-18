import bpy, pathlib, json
from mathutils import Vector
R=pathlib.Path(__file__).resolve().parent
rows=json.loads((R/'manifesto.json').read_text())
for r in rows:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(R/'modelos'/r['arquivo']))
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
 assert objs and not [o for o in bpy.context.scene.objects if o.type in {'LIGHT','CAMERA'}]
 pts=[o.matrix_world @ Vector(v) for o in objs for v in o.bound_box]
 mins=[min(p[i] for p in pts) for i in range(3)]; maxs=[max(p[i] for p in pts) for i in range(3)]
 dims=[b-a for a,b in zip(mins,maxs)]
 if r['categoria']=='piso': assert abs(dims[0]-1)<.001 and abs(dims[1]-1)<.001 and abs(maxs[2])<.001
 if r['categoria']=='parede': assert abs(dims[0]-1)<.001 and abs(dims[2]-2.7)<.001 and abs(mins[2])<.001
 if r['categoria']=='pilar': assert abs(dims[2]-2.72)<.001 and abs(mins[2])<.001
 r['dimensoes_glb_X_Y_Z']=[round(dims[0],4),round(dims[2],4),round(dims[1],4)]
 print('IMPORT_OK',r['arquivo'],r['dimensoes_glb_X_Y_Z'])
(R/'manifesto.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
