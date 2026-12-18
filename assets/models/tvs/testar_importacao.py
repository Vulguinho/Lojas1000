"""Teste de reimportação e encaixe real, Blender 4.3+."""
import bpy, pathlib, json
from mathutils import Vector
root=pathlib.Path(__file__).resolve().parent
rows=json.loads((root/'manifesto.json').read_text())
bounds={}
for row in rows:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(root/'modelos'/row['arquivo']))
 bpy.context.view_layer.update()
 # Blender -> glTF world axes
 vertices=[(v.x,v.z,-v.y) for o in bpy.context.scene.objects if o.type=='MESH' for v in (o.matrix_world @ Vector(p) for p in o.bound_box)]
 lo=[min(v[i] for v in vertices) for i in range(3)]
 hi=[max(v[i] for v in vertices) for i in range(3)]
 assert abs(lo[1])<.005, (row['arquivo'],lo)
 bounds[row['arquivo']]=(lo,hi)
 if row['categoria']=='expositor':
  assert hi[0]-lo[0]<1 and hi[2]-lo[2]<2 and hi[1]<1.81
  for slot in row['slots_glb']:
   o=bpy.data.objects[slot['name']]
   p=o.matrix_world.translation
   assert max(abs(a-b) for a,b in zip((p.x,p.z,-p.y),slot['position']))<.001,(slot,p)
 else:
  o=bpy.data.objects['screen_surface']
  assert (o.matrix_world.to_3x3() @ o.data.polygons[0].normal).x>.99
 print(row['arquivo'], 'bounds', [round(i,3) for i in lo], [round(i,3) for i in hi])
for row in rows:
 if row['categoria']!='expositor':continue
 lo,hi=bounds['televisor_'+row['nivel']+'.glb']
 slots=row['slots_glb']
 for sl in slots:
  p=sl['position']
  assert p[0]+lo[0]>-.36 and p[0]+hi[0]<.45
  assert p[2]+lo[2]>-.86 and p[2]+hi[2]<.86
  if row['nivel']!='premium':
   next_shelf=min([s['position'][1]-.045 for s in slots if s['position'][1]>p[1]]+[1.716])
   assert p[1]+hi[1]<next_shelf,(row['arquivo'],p,hi)
 for i,sl in enumerate(slots):
  for other in slots[i+1:]:
   a,b=sl['position'],other['position']
   assert any(abs(a[k]-b[k])>=hi[k]-lo[k] for k in (1,2)), (sl,other)
print('OK: seis GLBs reimportados; orientação, dimensões, slots e encaixes validados.')
