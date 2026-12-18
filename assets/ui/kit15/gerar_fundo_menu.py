"""Fundo de menu conceitual original (não é planta ou gameplay). Usa GLBs Kit12/07."""
import bpy, math, pathlib
from mathutils import Vector, Matrix
P=pathlib.Path(__file__).resolve().parent; root=P.parent if (P.parent/'fachada_exterior').exists() else P.parents[1]/'models'
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1);return m
white=mat('Reboco',(.72,.74,.76));blue=mat('Azul',(.02,.10,.38));orange=mat('Laranja',(.85,.19,.015));floor=mat('Calcada',(.61,.60,.56));road=mat('Rua',(.16,.17,.20));green=mat('Grama',(.20,.35,.12));dark=mat('Vidro',(.17,.28,.35));roof=mat('Telhado',(.19,.23,.28))
def B(n,p,d,m,b=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=n;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if b:md=o.modifiers.new('Bisel','BEVEL');md.width=b;md.segments=2
 return o
def imp(n,p,rot=0,scale=1,folder='fachada_exterior'):
 before=set(s.objects);bpy.ops.import_scene.gltf(filepath=str(root/folder/'modelos'/(n+'.glb')));new=set(s.objects)-before;M=Matrix.Translation(Vector(p))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(scale,4)
 for o in new:
  if o.parent not in new:o.matrix_world=M@o.matrix_world
 return new
# Store conceptual massing, with actual modular facade
B('Fundacao',(0,0,-.16),(8.8,5.2,.32),floor)
B('Volume traseiro',(0,1.3,2.28),(8.1,2.1,4.56),white)
for x in [-4.03,4.03]:B('Parede lateral',(x,-.40,2.28),(.16,3.6,4.56),white)
B('Cobertura',(0,0,4.64),(8.35,4.9,.22),roof)
for x in range(-3,4):
 if x==0:imp('fachada_entrada',(0,-2.38,0))
 else:imp('fachada_vitrine_comum',(x*1.10,-2.38,0))
 imp('fachada_vitrine_simples',(x*1.10,-2.38,2.34))
# side bays and longitudinal band
for x in [-4.1,4.1]:
 B('Faixa lateral',(x,0,2.25),(.18,4.9,.30),blue)
 B('Linha laranja',(x,0,2.04),(.195,4.9,.08),orange)
B('Faixa frontal',(0,-2.48,2.30),(8.4,.30,.44),blue)
B('Linha laranja',(0,-2.66,2.045),(8.4,.16,.085),orange)
imp('letreiro_lojas1000',(0,-2.70,2.37),scale=1.6)
B('Interior visivel',(0,-1.45,.05),(7.75,1.8,.10),floor)
B('Capacho',(0,-2.75,.035),(1.08,.60,.07),orange)
B('Praca',(0,-4.1,-.075),(11.3,3.2,.15),floor)
for x in [-3.7,-2.5,2.5,3.7]:imp('jardineira_externa',(x,-3.17,0),scale=.85)
B('Rua',(0,-7.1,-.14),(15,3.9,.2),road)
for x in [-4.25,-2.85,-1.45,1.45,2.85,4.25]:imp('vaga_estacionamento',(x,-5.47,.035))
imp('carro_exterior',(-4.25,-5.47,.05),scale=1.25)
ob=imp('carro_exterior',(2.85,-5.47,.05),scale=1.25)
for o in ob:
 if o.type=='MESH':
  for i,m in enumerate(o.data.materials):
   if m and m.name.split('.')[0]=='azul':o.data.materials[i]=orange
B('Terreno',(0,0,-.27),(60,60,.22),green)
# subdued left side for menu placement, no buttons or fake screenshot.
def light(n,p,e,size,c):
 d=bpy.data.lights.new(n,'AREA');d.energy=e;d.shape='DISK';d.size=size;d.color=c;o=bpy.data.objects.new(n,d);s.collection.objects.link(o);o.location=p;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(4,-7,12),2400,9,(1,.91,.80));light('Fill',(-6,-3,8),1600,8,(.80,.91,1));light('Rim',(0,5,9),1100,8,(1,.92,.79))
s.world=bpy.data.worlds.new('Mundo');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.62,.72,.86,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.6
cd=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',cd);s.collection.objects.link(cam);cam.location=(10,-17,13);cam.rotation_euler=(Vector((-1.6,-1.40,1.5))-cam.location).to_track_quat('-Z','Y').to_euler();cd.type='ORTHO';cd.ortho_scale=19.4;s.camera=cam
s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False;s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.filepath=str(P/'fundo_menu.png')
bpy.ops.render.render(write_still=True)
