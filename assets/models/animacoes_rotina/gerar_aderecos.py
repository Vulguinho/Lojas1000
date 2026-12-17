"""Adereços 3D originais para as rotinas. Origem caixa/copo/lanche = centro; carrinho = chão."""
import bpy,pathlib,math
P=pathlib.Path(__file__).resolve().parent/'aderecos';P.mkdir(exist_ok=True)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1);return m
def cube(n,p,d,m,b=.006):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=n;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 mod=o.modifiers.new('Bisel','BEVEL');mod.width=b;mod.segments=2
 return o
def cyl(n,p,r,h,m,rot=0):
 bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=h,location=p);o=bpy.context.object;o.name=n;o.rotation_euler.y=rot;o.data.materials.append(m);return o
for name in ['caixa_papelao','carrinho','copo','lanche']:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 card=mat('papelao',(.55,.30,.13));tape=mat('fita',(.79,.58,.28));white=mat('branco',(.85,.86,.86));blue=mat('azul',(.03,.15,.35));dark=mat('borracha',(.045,.05,.06));bread=mat('pao',(.74,.46,.23));filling=mat('recheio',(.65,.23,.10));green=mat('folha',(.17,.39,.09))
 if name=='caixa_papelao':
  cube('Volume',(0,0,0),(.33,.24,.25),card)
  cube('Fita_superior',(0,0,.127),(.06,.241,.006),tape,.001)
  for y in [-.121,.121]:cube('Fita_lateral',(0,y,.095),(.06,.006,.065),tape,.001)
  cube('Etiqueta',(-.08,-.123,.028),(.08,.004,.05),white,.001)
 elif name=='carrinho':
  cube('Plataforma',(0,0,.1),(.53,.66,.055),blue)
  for x in [-.21,.21]:
   for y in [-.24,.24]:cyl('Roda',(x,y,.055),.054,.035,dark,math.pi/2)
   cube('Alca',(x,.29,.365),(.035,.035,.61),white)
  cube('Pega',(0,.29,.68),(.46,.035,.035),blue)
 elif name=='copo':
  cyl('Copo',(0,0,0),.043,.095,blue)
  cyl('Borda',(0,0,.048),.044,.01,white)
  cyl('Agua',(0,0,.053),.037,.002,blue)
 else:
  for z in [-.025,.025]:cube('Pao',(0,0,z),(.10,.065,.025),bread,.011)
  cube('Recheio',(0,0,0),(.095,.063,.019),filling,.006)
  cube('Folha',(0,0,.011),(.099,.064,.006),green,.002)
 bpy.ops.object.select_all(action='SELECT')
 bpy.ops.export_scene.gltf(filepath=str(P/(name+'.glb')),export_format='GLB',export_animations=False,export_yup=True,use_selection=True)
