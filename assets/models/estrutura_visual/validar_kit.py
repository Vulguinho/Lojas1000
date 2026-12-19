import bpy,pathlib,json,struct,math
from mathutils import Vector
p=pathlib.Path(__file__).resolve().parent
results=[]
for f in sorted((p/'modelos').glob('*.glb')):
 b=f.read_bytes(); magic,version,sz=struct.unpack_from('<4sII',b)
 assert magic==b'glTF' and version==2 and sz==len(b)
 n,t=struct.unpack_from('<II',b,12);assert t==0x4e4f534a
 g=json.loads(b[20:20+n]); assert not g.get('animations')
 tris=0
 for mesh in g['meshes']:
  for prim in mesh['primitives']:
   assert prim.get('mode',4)==4
   count=g['accessors'][prim.get('indices',prim['attributes']['POSITION'])]['count']
   assert count%3==0
   tris+=count//3
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 bpy.ops.import_scene.gltf(filepath=str(f))
 pts=[o.matrix_world@Vector(c) for o in bpy.context.scene.objects if o.type=='MESH' for c in o.bound_box]
 xyz=[(v.x,v.z,-v.y) for v in pts]; assert xyz and all(math.isfinite(v) for q in xyz for v in q)
 lo=[min(x[i] for x in xyz) for i in range(3)]; hi=[max(x[i] for x in xyz) for i in range(3)]
 dim=[hi[i]-lo[i] for i in range(3)]
 if f.stem.startswith('piso'):
  assert abs(dim[0]-1)<1e-4 and abs(dim[2]-1)<1e-4 and abs(hi[1])<1e-5
  assert lo[1]>=-.131
  cat='piso';pivot='centro superior, Y=0';front=None
 else:
  assert lo[2]>=-1e-4 and hi[2]<.45 and dim[0]<1.12 and dim[1]<.85
  cat='decoracao_exterior';pivot='centro do encaixe na parede, Z=0';front='+Z'
 result={'arquivo':'modelos/'+f.name,'categoria':cat,'pivot':pivot,'frente_glb':front,'dimensoes_glb_X_Y_Z':[round(x,4) for x in dim],'bounds_glb':{'min':[round(x,4) for x in lo],'max':[round(x,4) for x in hi]},'triangulos':tris,'bytes':len(b),'materiais':len(g.get('materials',[])),'animacoes':0,'cosmetico':True}
 results.append(result); print('OK:',f.name, result)
assert len(results)==3
(p/'manifesto.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
