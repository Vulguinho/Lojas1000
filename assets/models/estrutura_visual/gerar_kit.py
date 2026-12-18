"""Kit 17 – módulos visuais. Blender 4.3+, 1 unidade/tile, GLB Y-up."""
import bpy, math, json, struct, pathlib
from mathutils import Vector
ROOT=pathlib.Path(__file__).resolve().parent
MODELS=ROOT/'modelos';MODELS.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene
def color(h):
 v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(a/12.92 if a<=.04045 else ((a+.055)/1.055)**2.4 for a in v)
def mat(name,hex,rough=.6,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color(hex),1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=m.diffuse_color;p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
white=mat('Ceramica branca acetinada','F2F3F1',.5)
gray=mat('Ceramica cinza de setor','929BA3',.53)
grout=mat('Rejunte neutro','9EA5A8',.8)
cab=mat('Chapa branca','DCDDD8',.47,.12)
edge=mat('Metal cinza claro','A5A9AA',.48,.35)
dark=mat('Abertura escura','242D34',.75)
fan=mat('Helice grafite','59656B',.53,.12)
grid=mat('Grade metalica','A9AFB1',.48,.45)
rubber=mat('Suporte grafite','626B70',.7)
blue=mat('Indicador azul','245BB2',.45)
wallmat=mat('Parede clara','EBE2D9',.75);stripe=mat('Faixa azul','174CB0',.55);orange=mat('Rodape laranja','F47A16',.58)
def collection(name):
 c=bpy.data.collections.new(name);s.collection.children.link(c);return c
def move(o,c):
 for co in list(o.users_collection):co.objects.unlink(o)
 c.objects.link(o);return o
def box(c,name,p,dim,material,bevel=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=name;o.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);move(o,c);o.data.materials.append(material)
 if bevel:
  b=o.modifiers.new('Bordas suaves','BEVEL');b.width=bevel;b.segments=1
  o.modifiers.new('Normais','WEIGHTED_NORMAL')
 return o
def cylinder(c,name,p,r,depth,material,verts=32):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=p,rotation=(math.pi/2,0,0));o=bpy.context.object;o.name=name;move(o,c);o.data.materials.append(material);return o
def bar(c,name,a,b,width,depth,material):
 a,b=Vector(a),Vector(b);v=b-a
 o=box(c,name,(a+b)/2,(width,depth,v.length),material);o.rotation_mode='QUATERNION';o.rotation_quaternion=v.to_track_quat('Z','Y');return o
def ring(c,name,p,r,t,material):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=6,major_radius=r,minor_radius=t,location=p,rotation=(math.pi/2,0,0));o=bpy.context.object;o.name=name;move(o,c);o.data.materials.append(material);return o
def blade(c,angle):
 # Perfil em leque curvado; estático, sem animação.
 pts=[(.055,-.018),(.105,-.052),(.185,-.065),(.213,-.025),(.19,.025),(.11,.067),(.055,.04)]
 co,si=math.cos(angle),math.sin(angle)
 verts=[(-.18+x*co-z*si,y,x*si+z*co) for y in (-.371,-.359) for x,z in pts]
 n=len(pts);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 me=bpy.data.meshes.new('Helice');me.from_pydata(verts,[],faces);me.update()
 o=bpy.data.objects.new('Pa',me);c.objects.link(o);me.materials.append(fan)
def export(c,name):
 bpy.ops.object.select_all(action='DESELECT')
 for o in c.objects:o.select_set(True)
 bpy.context.view_layer.objects.active=next(iter(c.objects))
 p=MODELS/(name+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_materials='EXPORT')
 bpy.ops.object.select_all(action='DESELECT')
 return p
parts={}
for name,material in [('piso_branco',white),('piso_cinza_setor',gray)]:
 c=collection('SRC_'+name)
 box(c,'Base_rejunte',(0,0,-.083),(1,1,.094),grout)
 box(c,'Placa_ceramica',(0,0,-.019),(.986,.986,.038),material,.0015)
 parts[name]=c;export(c,name)
c=collection('SRC_Condensadora_externa')
# Origem no centro do encaixe da parede. Frente Blender -Y = GLB +Z.
# Corpo só avança para fora da parede; nenhum ponto ocupa o lado interno.
box(c,'Gabinete',(0,-.205,0),(1.06,.30,.63),cab,.024)
box(c,'Tampa_superior',(0,-.205,.322),(1.092,.316,.032),cab,.009)
box(c,'Painel_servico',(.373,-.359,.005),(.252,.022,.532),edge,.008)
box(c,'Painel_servico_claro',(.373,-.372,.005),(.222,.018,.505),cab,.005)
cylinder(c,'Fundo_ventilador',(-.18,-.360,0),.268,.014,dark,40)
for k in range(5):blade(c,k*2*math.pi/5)
cylinder(c,'Cubo_ventilador',(-.18,-.381,0),.051,.026,fan,24)
ring(c,'Moldura_do_ventilador',(-.18,-.392,0),.268,.011,edge)
for r in (.075,.118,.16,.203,.245):ring(c,'Grade_circular',(-.18,-.402,0),r,.0032,grid)
for i in range(8):
 a=i*math.pi/4
 bar(c,'Raio_grade',(-.18,-.405,0),(-.18+.26*math.cos(a),-.405,.26*math.sin(a)),.007,.007,grid)
cylinder(c,'Miolo_grade',(-.18,-.410,0),.032,.013,edge,24)
for i in range(7):
 box(c,'Friso_respiracao',(.373,-.386,.160-i*.041),(.15,.009,.012),dark,.002)
box(c,'Etiqueta_azul',(.37,-.386,-.205),(.112,.01,.032),blue,.003)
# Painéis de ventilação lateral, sem texto ou marca real.
for i in range(6):
 box(c,'Ventilacao_lateral',(.536,-.17,-.18+i*.062),(.008,.105,.026),dark,.001)
# Suportes de parede em L, acima da parte inferior do gabinete.
for x in (-.36,.36):
 box(c,'Placa_fixacao',(x,-.016,-.27),(.075,.032,.39),rubber,.004)
 box(c,'Apoio_horizontal',(x,-.185,-.343),(.077,.36,.058),rubber,.004)
 bar(c,'Diagonal_suporte',(x,-.032,-.448),(x,-.31,-.348),.040,.044,rubber)
for x in (-.40,.40):
 for z in (-.241,.245):cylinder(c,'Parafuso',(x,-.368,z),.012,.012,edge,12)
parts['condensadora_externa']=c;export(c,'condensadora_externa')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Lojas1000_EstruturaVisual.blend'))
# Separate renders using the actual source collections as linked instances.
for c in parts.values():s.collection.children.unlink(c)
def inst(name,pos,rot=0):
 o=bpy.data.objects.new('Inst_'+name,None);s.collection.objects.link(o);o.instance_type='COLLECTION';o.instance_collection=parts[name];o.location=pos;o.rotation_euler.z=rot;return o
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(p,energy,size,target):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;aim(o,target)
def setup(w,h,ortho,loc,target):
 s.render.engine='CYCLES';s.cycles.samples=42;s.cycles.use_denoising=False;s.cycles.device='CPU';s.world.color=(.38,.38,.38)
 light((-3,-5,7),1150,5,target);light((4,-1,5),750,4,target);light((1,5,6),850,4,target)
 bpy.ops.object.camera_add(location=loc);o=bpy.context.object;aim(o,target);o.data.type='ORTHO';o.data.ortho_scale=ortho;s.camera=o
 s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX'
def render(name):
 s.render.filepath=str(ROOT/(name+'.png'));bpy.ops.render.render(write_still=True)
def clear_preview():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# Floor swatch – level floor with adjoining sector patch.
stage=collection('PREVIEW_PISO')
for x in range(6):
 for y in range(4):
  inst('piso_cinza_setor' if 2<=x<=4 and 1<=y<=3 else 'piso_branco',(x-2.5,y-1.5,0))
box(stage,'Base_estudio',(0,0,-.17),(6.02,4.02,.068),rubber,.01)
setup(1400,760,8.9,(5,-7,7),(0,0,0))
render('piso')
clear_preview()
# Wall: examples of placement on exterior face only.
demo=collection('PREVIEW_PAREDE')
box(demo,'Parede_externa',(0,.105,1.2),(4.4,.21,2.4),wallmat,.012)
box(demo,'Faixa_institucional',(0,-.012,2.25),(4.4,.045,.22),stripe)
box(demo,'Rodape',(0,-.013,.09),(4.4,.045,.18),orange)
box(demo,'Calcada',(0,-.65,-.075),(4.6,1.45,.15),gray)
inst('condensadora_externa',(-1.05,-.041,1.47))
inst('condensadora_externa',(1.05,-.041,1.47))
setup(1400,760,5.8,(3.1,-7,4),(0,-.05,1.22))
render('condensadora')
