"""Reimportação e verificação das dimensões de 16 GLBs."""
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
 if row['categoria'] in ['expositor_portateis','vitrine_eletronicos']:
  assert hi[0]-lo[0]<1 and hi[2]-lo[2]<2 and hi[1]<1.8
  for sl in row['slots_glb']:
   assert lo[0]<sl['position'][0]<hi[0] and lo[2]<sl['position'][2]<hi[2] and 0<sl['position'][1]<hi[1]
 else:
  assert hi[1]<.44 and hi[2]-lo[2]<.51 and hi[0]-lo[0]<.50,(row,lo,hi)
 assert 0<len(objs)<=12
 row['bounds_glb']={'min':[round(x,4) for x in lo],'max':[round(x,4) for x in hi]};row['meshes']=len(objs)
 print(row['arquivo'],row['bounds_glb'],len(objs),'meshes')
by={r['arquivo']:r for r in rows}
for name in ['cafeteira_filtro','celular_basico','liquidificador','aspirador','smartphone','chaleira','aspirador_robo','cafeteira_capsula']:
 p=by[name+'.glb']['bounds_glb']
 assert p['max'][1]<.44 and p['max'][2]-p['min'][2]<.55
for name in ['smartphone','chapinha','caixa_som']:
 p=by[name+'.glb']['bounds_glb']
 assert .801+p['max'][1]<1.185
(root/'manifesto.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('OK: 16 modelos reimportados, dimensões e posições ilustrativas verificadas.')
