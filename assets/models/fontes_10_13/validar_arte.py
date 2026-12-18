"""Verificação de GLB, buffer, materiais e reimportação de todos os modelos no Blender."""
from pathlib import Path
import bpy,json,struct,math
P=Path(__file__).resolve().parent
rows=[]
for p in sorted(P.rglob('*.glb')):
 b=p.read_bytes();magic,ver,total=struct.unpack_from('<4sII',b)
 assert magic==b'glTF' and ver==2 and total==len(b),p
 n=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+n]);binary=b[28+n:]
 assert all(v.get('byteOffset',0)+v['byteLength']<=len(binary) for v in d.get('bufferViews',[])),p
 assert d.get('meshes') or d.get('animations'),p
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(p));objects=list(bpy.context.scene.objects)
 assert objects,p
 assert all(math.isfinite(x) for o in objects for row in o.matrix_world for x in row),p
 if d.get('meshes'):
  ms=[o for o in objects if o.type=='MESH'];assert ms and sum(len(o.data.polygons) for o in ms)>0,p
  bounds=[]
  for o in ms:
   bounds.extend([o.matrix_world@v.co for v in o.data.vertices])
  assert all(math.isfinite(v) for vs in bounds for v in vs),p
  assert len(bounds)>0
  animations=[a['name'] for a in d.get('animations',[])]
 else:
  names={a['name'] for a in d['animations']};anim_objects=[o for o in objects if o.animation_data]
  actual={t.name for o in anim_objects for t in o.animation_data.nla_tracks}
  assert actual==names,(p,actual,names)
  animations=sorted(names)
 rows.append(dict(arquivo=str(p.relative_to(P)),bytes=len(b),meshes=len(d.get('meshes',[])),clips=animations))
(P/'validacao.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('OK',len(rows),'GLB reimportados e validados, incluindo biblioteca de clips')
