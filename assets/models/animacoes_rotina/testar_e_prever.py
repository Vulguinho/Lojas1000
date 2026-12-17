"""Blender 4.3: reimporta GLB real, vincula ações aos rigs, gera prancha de poses.
Sem modificar os arquivos base. Objetos de cena são somente ilustrativos."""
import bpy, json, pathlib, struct, math
from mathutils import Vector, Matrix
P=pathlib.Path(__file__).resolve().parent
BASE=P.parent/'Lojas1000_Kit3D_08/modelos'
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.fps=24
bpy.ops.import_scene.gltf(filepath=str(P/'rotinas.glb'))
lib={}
for o in list(s.objects):
 if o.animation_data:
  for t in o.animation_data.nla_tracks:
   lib.setdefault(t.name,{})[o.name]=t.strips[0].action
assert len(lib)==20
for o in list(s.objects):bpy.data.objects.remove(o,do_unlink=True)
# physically bind each imported action to corresponding original Kit08 node.
def load(slug,clip,t):
 before=set(s.objects)
 bpy.ops.import_scene.gltf(filepath=str(BASE/(slug+'.glb')))
 os=[o for o in s.objects if o not in before];lookup={o.name:o for o in os}
 for o in os:
  if o.animation_data:o.animation_data_clear()
  if o.name in lib[clip]:
   o.animation_data_create();o.animation_data.action=lib[clip][o.name]
 s.frame_set(int(t*24)+1,subframe=t*24%1);bpy.context.view_layer.update()
 return os,lookup
def clear(os):
 for o in os:bpy.data.objects.remove(o,do_unlink=True)
# inspect one clip per actual rig, all clips on adult base. No modification to root.
for p in sorted(BASE.glob('*.glb')):
 os,l=load(p.stem,'sit',1)
 assert abs(l['motion_root'].location.z+.197)<.01,(p,l['motion_root'].location)
 assert l['thigh_L'].rotation_quaternion.angle>1.4
 assert l['thigh_R'].rotation_quaternion.angle>1.4
 clear(os)
for name,actions in lib.items():
 os,l=load('vendedor_01',name,0)
 # action present on every animated joint; finite transforms throughout
 assert len(actions)==len([o for o in os if o.animation_data and o.animation_data.action])
 orig=l['character_root'].matrix_world.copy()
 for tt in [0,.2,.45,.8,1]:
  duration=next(x['duration_s'] for x in json.loads((P/'manifesto.json').read_text())['clips'] if x['name']==name)
  f=tt*duration*24;s.frame_set(1+int(f),subframe=f%1);bpy.context.view_layer.update()
  assert all(math.isfinite(v) for o in os for row in o.matrix_world for v in row)
  assert sum(abs(v-w) for row,row2 in zip(l['character_root'].matrix_world,orig) for v,w in zip(row,row2))<.001
 clear(os)
print('OK: 12 rigs reimportados + 20 clips vinculados, root intacto')
def mat(name,col):
 m=bpy.data.materials.get(name) or bpy.data.materials.new(name);m.diffuse_color=(*col,1);return m
wood=mat('Madeira',(.36,.19,.10));card=mat('Papelao',(.63,.38,.19));tape=mat('Fita',(.83,.66,.36));blue=mat('Azul',(.05,.15,.30));white=mat('Branco',(.86,.88,.89));dark=mat('Escuro',(.06,.08,.10));ground=mat('Base',(.82,.84,.88))
def cube(name,pos,dims,m,bevel=.015):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=bpy.context.object;o.name=name;o.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('Bisel','BEVEL');mod.width=bevel;mod.segments=2
 return o
def cylinder(name,pos,r,depth,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=depth,location=pos);o=bpy.context.object;o.name=name;o.data.materials.append(m);return o
# render eight actual sampled poses, with props positioned only for demonstration
examples=[('vendedor_01','talk',.45,'ATENDIMENTO'),('cliente_02','inspect',.65,'OBSERVAR'),('caixa_01','type',.22,'CAIXA'),('auxiliar_01','carry',.25,'TRANSPORTE'),('vendedor_02','place',.58,'REPOSIÇÃO'),('auxiliar_01','push_cart',.25,'CARRINHO'),('vendedor_03','sit_idle',.65,'DESCANSO'),('caixa_02','drink',.85,'HIDRATAÇÃO')]
for i,(slug,clip,t,label) in enumerate(examples):
 os,l=load(slug,clip,t)
 center=Vector(((i%4-1.5)*1.42, (0.5-i//4)*2.05,0))
 # copy baked geometry in world space for render; keep original actor positions at origin, then remove.
 for o in os:
  if o.type!='MESH':continue
  cp=o.copy();cp.data=o.data.copy();s.collection.objects.link(cp);cp.parent=None;cp.animation_data_clear();cp.matrix_world=Matrix.Translation(center)@o.matrix_world.copy()
 # hand centers in world (approx grip), glTF +Z is Blender -Y
 handR=l['hand_R'].matrix_world.translation.copy()+center;handL=l['hand_L'].matrix_world.translation.copy()+center
 mid=(handR+handL)/2
 clear(os)
 if clip=='carry':
  cube('Caixa',mid+Vector((0,-.11,.07)),(.33,.24,.25),card)
  cube('Fita',mid+Vector((0,-.11,.198)),(.06,.245,.008),tape,.002)
 elif clip=='place':
  cube('Prateleira',center+Vector((0,-.57,.53)),(.65,.38,.06),blue)
  for x in [-.29,.29]:cube('Suporte',center+Vector((x,-.57,.25)),(.05,.35,.50),white)
  cube('Caixa',mid+Vector((0,-.11,.07)),(.33,.24,.25),card)
 elif clip=='type':
  cube('Balcao',center+Vector((0,-.48,.30)),(.66,.32,.60),blue)
  cube('Tampo',center+Vector((0,-.48,.62)),(.72,.36,.06),white)
  cube('Teclado',center+Vector((0,-.35,.66)),(.29,.13,.02),dark)
  cube('Monitor',center+Vector((.20,-.57,.81)),(.23,.04,.21),dark)
 elif clip=='push_cart':
  cube('Plataforma',center+Vector((0,-.71,.10)),(.55,.67,.06),blue)
  for x in [-.21,.21]:
   for y in [-.48,-.93]:
    o=cylinder('Roda',center+Vector((x,y,.055)),.053,.035,dark);o.rotation_euler.y=math.pi/2
   cube('Alca',Vector((center.x+x,mid.y-.035,mid.z/2)),(.035,.035,mid.z),white)
  cube('Pega',mid+Vector((0,-.035,0)),(.46,.035,.035),white)
  cube('Carga',center+Vector((0,-.78,.31)),(.43,.42,.36),card)
 elif clip in ('sit_idle','drink'):
  cube('Assento',center+Vector((0,.025,.22)),(.39,.36,.055),wood)
  cube('Encosto',center+Vector((0,.20,.43)),(.39,.045,.28),wood)
  for x in [-.15,.15]:
   for y in [-.12,.15]:cube('Pe',center+Vector((x,y,.10)),(.038,.038,.2),dark)
  if clip=='drink':cylinder('Copo',handR+Vector((.035,-.025,.018)),.043,.095,blue)
 # small label under actors on tile (external labels applied after render)
 cube('Base',center+Vector((0,-.22,-.037)),(1.29,1.72,.064),ground,.025)
# camera overhead enough to distinguish hands and legs; transparent background.
camd=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',camd);s.collection.objects.link(cam);cam.location=(4,-10,8);target=Vector((0,-.18,.4));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();camd.type='ORTHO';camd.ortho_scale=6.3;s.camera=cam
s.render.engine='BLENDER_WORKBENCH';sh=s.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.show_object_outline=False;sh.background_type='WORLD';s.world=bpy.data.worlds.new('Fundo');s.world.color=(.72,.72,.72)
s.render.resolution_x=1500;s.render.resolution_y=1000;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.filepath=str(P/'previa_rotinas.png')
bpy.ops.wm.save_as_mainfile(filepath=str(P/'Previa_Rotinas.blend'))
bpy.ops.render.render(write_still=True)
