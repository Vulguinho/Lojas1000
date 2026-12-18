"""Exemplos animáveis independentes. Blender 4.3; não substituem modelos anteriores."""
import bpy,math,pathlib,json
from mathutils import Matrix
P=pathlib.Path(__file__).resolve().parent
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1);return m
def B(n,p,d,m,b=.01):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=n;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if b:md=o.modifiers.new('Bisel','BEVEL');md.width=b;md.segments=1
 return o
def E(n,p,d,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=p);o=bpy.context.object;o.name=n;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);return o
def rod(n,p,r,h,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=h,location=p);o=bpy.context.object;o.name=n;o.data.materials.append(m);return o
def joint(n,p):
 o=bpy.data.objects.new(n,None);bpy.context.scene.collection.objects.link(o);o.location=p;return o
def parent(o,j):
 bpy.context.view_layer.update();m=o.matrix_world.copy();o.parent=j;o.matrix_parent_inverse=Matrix.Identity(4);o.matrix_world=m
def action(o,n,path,axis,frames,vals):
 for f,v in zip(frames,vals):
  if path=='rotation_euler':o.rotation_euler[axis]=math.radians(v)
  elif path=='scale':o.scale[axis]=v
  else:o.location[axis]=v
  o.keyframe_insert(data_path=path,index=axis,frame=f)
 a=o.animation_data.action;a.name=n
 for fc in a.fcurves:
  for k in fc.keyframe_points:k.interpolation='BEZIER'
 o.animation_data.action=None;t=o.animation_data.nla_tracks.new();t.name=n;st=t.strips.new(n,frames[0],a);st.name=n;st.extrapolation='NOTHING'
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.fps=24;s.frame_start=1;s.frame_end=49
 return s
def export(n):
 bpy.context.scene.frame_set(1);bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=str(P/'modelos'/(n+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS')
s=setup();white=mat('branco',(.86,.85,.80));blue=mat('azul',(.024,.08,.35));gray=mat('inox',(.44,.49,.53));dark=mat('grafite',(.07,.09,.12))
# cabinet with actual open space and hinged door
B('Fundo',(0,.22,.44),(.65,.05,.88),white)
for x in [-.30,.30]:B('Lateral',(x,0,.44),(.05,.44,.88),white)
for z in [.025,.44,.855]:B('Prateleira',(0,0,z),(.60,.43,.05),gray)
j=joint('dobradica',(-.31,-.24,0));parent(B('Porta',(0,-.24,.44),(.61,.04,.85),blue,.016),j);parent(B('Puxador',(.24,-.28,.46),(.035,.04,.23),gray,.005),j)
action(j,'open_close','rotation_euler',2,[1,16,34,49],[0,-100,-100,0]);export('armario_porta_animada')
s=setup();wood=mat('madeira',(.43,.22,.08));gray=mat('inox',(.45,.48,.5));white=mat('branco',(.86,.85,.8))
B('Fundo',(0,.22,.40),(.65,.05,.80),wood)
for x in [-.30,.30]:B('Lateral',(x,0,.4),(.05,.44,.8),wood)
for z in [.025,.775]:B('Tampo',(0,0,z),(.61,.44,.05),wood)
j=joint('gaveta',(0,0,0))
for o in [B('Frente',(0,-.24,.58),(.61,.06,.31),white),B('Puxador',(0,-.285,.58),(.22,.035,.05),gray),B('Fundo gaveta',(0,.12,.45),(.54,.04,.22),wood),B('Base',(0,-.035,.44),(.54,.35,.04),wood)]+[B('Lateral gaveta',(x,-.035,.54),(.045,.35,.20),wood) for x in [-.25,.25]]:parent(o,j)
B('Porta inferior',(0,-.24,.21),(.61,.05,.36),white)
action(j,'open_close','location',1,[1,16,34,49],[0,-.30,-.30,0]);export('gaveteiro_animado')
s=setup();blue=mat('azul',(.02,.10,.40));white=mat('branco',(.86,.85,.80));orange=mat('laranja',(.85,.20,.02));gray=mat('cordao',(.45,.45,.44))
j=joint('amarra',(0,0,0))
for x,y,z,m in [(-.13,0,.61,blue),(.13,0,.66,orange),(0,.10,.78,white)]:
 parent(E('Bexiga',(x,y,z),(.22,.22,.30),m),j);parent(E('No',(x,y,z-.16),(.035,.035,.035),m),j)
 from mathutils import Vector
 a,b=Vector((0,0,0)),Vector((x,y,z-.16));o=rod('Cordao',(a+b)/2,.006,(b-a).length,gray);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();parent(o,j)
action(j,'sway','rotation_euler',1,[1,13,25,37,49],[0,5,0,-5,0]);export('bexigas_trio_animado')
(P/'manifesto.json').write_text(json.dumps([{'arquivo':'modelos/armario_porta_animada.glb','clip':'open_close','loop':False,'nota':'exemplo de dobradiça; não substitui armários de catálogo'}, {'arquivo':'modelos/gaveteiro_animado.glb','clip':'open_close','loop':False,'nota':'exemplo de gaveta; não substitui modelos anteriores'}, {'arquivo':'modelos/bexigas_trio_animado.glb','clip':'sway','loop':True,'nota':'pivot de amarração; os sinais seguem o estado de liquidação'}],ensure_ascii=False,indent=2))
