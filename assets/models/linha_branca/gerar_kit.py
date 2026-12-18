"""Lojas 1000 | Blender 4.3+ | Kit 03: linha branca."""
import bpy, math, pathlib, json
from mathutils import Vector,Matrix
root=pathlib.Path(__file__).resolve().parent
models=root/'modelos';models.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.unit_settings.system='METRIC'
def rgb(h):
 v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def mat(name,h,r=.55,m=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*rgb(h),1);a.use_nodes=True
 p=a.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*rgb(h),1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m;return a
white=mat('Esmalte marfim','E9E5DE',.38);pale=mat('Plastico claro','C9C4BA');steel=mat('Inox acetinado','A8A9A8',.36,.55);dark=mat('Grafite','34373B',.42,.24);black=mat('Preto','171B1E',.48);rubber=mat('Borracha','232628',.85);chrome=mat('Metal polido','D4D2CD',.28,.7);glass=mat('Vidro fumê','25363B',.25,.22);glassblue=mat('Vidro azulado','5C7C89',.28,.1);led=mat('Indicador azul','6CB8DB',.4);red=mat('Conexao quente','AD5244');gray=mat('Chapa traseira','676969',.7,.12)
def collection(n):
 c=bpy.data.collections.new(n);s.collection.children.link(c);return c
def link(o,c,n,m):
 o.name=n
 for co in list(o.users_collection):co.objects.unlink(o)
 c.objects.link(o);o.data.materials.append(m);return o
def bevel(o,b):
 if b:
  mod=o.modifiers.new('Bisel','BEVEL');mod.width=b;mod.segments=1
  o.modifiers.new('Normais','WEIGHTED_NORMAL')
def box(c,n,loc,dim,m,b=.008,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 link(o,c,n,m);bevel(o,b);return o
def cylinder(c,n,loc,r,dep,m,axis='z',verts=16):
 rot=(math.pi/2,0,0) if axis=='y' else (0,0,0)
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=dep,location=loc,rotation=rot)
 return link(bpy.context.object,c,n,m)
def ring(c,n,loc,r,t,m,axis='z',verts=24):
 rot=(math.pi/2,0,0) if axis=='y' else (0,0,0)
 bpy.ops.mesh.primitive_torus_add(major_segments=verts,minor_segments=6,location=loc,rotation=rot,major_radius=r,minor_radius=t)
 return link(bpy.context.object,c,n,m)
def foots(c,w,d):
 for x in [-w*.37,w*.37]:
  for y in [-d*.34,d*.34]:box(c,'Pe',(x,y,.027),(w*.12,d*.13,.054),rubber,.008)
def ventpanel(c,w,d,h,body):
 box(c,'Chapa traseira',(0,d/2+.003,h*.46),(w*.86,.018,h*.73),body,.008)
 for i in range(5):
  box(c,'Ventilacao',(0,d/2+.015,.13+i*.035),(w*.67,.009,.017),black,.002)
 for x in [-w*.3,0,w*.3]:box(c,'Nervura',(x,d/2+.014,h*.54),(.018,.012,h*.40),gray,.002)
def display(c,x,y,z,w,h):
 box(c,'Display',(x,y,z),(w,.016,h),black,.005)
 for k in range(3):box(c,'Indicador',(x-w*.25+k*w*.25,y-.009,z),(.016,.004,h*.32),led,.001)
def handle(c,x,y,z,h,m):
 box(c,'Puxador',(x,y-.041,z),(.034,.035,h),m,.01)
 for zz in (z-h*.39,z+h*.39):box(c,'Fixacao',(x,y-.02,zz),(.034,.046,.035),m,.006)
levels=['simples','comum','premium'];assets=[];src={}
def export(c,slug,cat,lv,footprint):
 bpy.context.view_layer.update()
 rot=Matrix.Rotation(math.pi/2,4,'Z')
 for o in c.objects:o.matrix_world=rot@o.matrix_world
 bpy.context.view_layer.update()
 # merge static geometry by material for mobile, keeping material boundaries.
 for o in list(c.objects):
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 groups={}
 for o in c.objects:groups.setdefault(o.data.materials[0].name,[]).append(o)
 for i,(m,objs) in enumerate(groups.items()):
  bpy.ops.object.select_all(action='DESELECT')
  for o in objs:o.select_set(True)
  bpy.context.view_layer.objects.active=objs[0]
  if len(objs)>1:bpy.ops.object.join()
  o=bpy.context.object;o.name=slug+'_'+str(i)+'_'+m
 bpy.ops.object.select_all(action='DESELECT')
 for o in c.objects:o.select_set(True)
 bpy.context.view_layer.objects.active=next(iter(c.objects))
 bpy.ops.export_scene.gltf(filepath=str(models/(slug+'.glb')),export_format='GLB',use_selection=True,export_yup=True)
 bpy.ops.object.select_all(action='DESELECT')
 assets.append(dict(arquivo=slug+'.glb',categoria=cat,nivel=lv,frente_glb='+X',pivot='centro da base Y=0',area_logica=footprint))
 src[cat,lv]=c
for k,lv in enumerate(levels):
 c=collection('SRC_Refrigerador_'+lv);w=[.78,1.28,1.78][k];d=.78;h=[1.60,1.76,1.79][k];body=[white,steel,dark][k]
 foots(c,w,d)
 box(c,'Gabinete',(0,.025,(h+.052)/2),(w,d-.075,h-.052),body,.035)
 if k==0:
  box(c,'Porta',(0,-d/2+.023,(h+.067)/2),(w-.045,.115,h-.083),white,.028)
  handle(c,-w*.32,-d/2-.035,h*.68,.32,chrome)
 elif k==1:
  for z,hh in [(h*.34,h*.62),(h*.82,h*.30)]:
   box(c,'Porta',(0,-d/2+.023,z),(w-.045,.115,hh),steel,.023)
   handle(c,-w*.38,-d/2-.035,z,.24,black)
  box(c,'Junta',(0,-d/2-.015,h*.655),(w-.07,.02,.025),rubber,.002)
 else:
  for sign in [-1,1]:
   box(c,'Porta',(sign*w*.245,-d/2+.023,(h+.06)/2),(w*.48,.115,h-.083),dark,.026)
   handle(c,sign*.075,-d/2-.035,h*.67,.68,chrome)
  x=w*.255;z=h*.69
  box(c,'Dispenser',(x,-d/2-.042,z),(.29,.034,.39),black,.009)
  display(c,x,-d/2-.064,z+.13,.21,.073)
  box(c,'Nicho',(x,-d/2-.067,z-.06),(.20,.013,.185),glass,.008)
  box(c,'Bandeja',(x,-d/2-.09,z-.15),(.24,.10,.025),chrome,.003)
 ventpanel(c,w,d-.03,h,gray)
 export(c,'refrigerador_'+lv,'refrigerador',lv,'1×2 setor; dois simples ou um evoluído (visual)')
for k,lv in enumerate(levels):
 c=collection('SRC_Lavadora_'+lv);w=[1.00,1.15,1.30][k];d=[.94,1.05,1.13][k];h=[.95,1,1.0][k];body=[white,steel,dark][k]
 foots(c,w,d)
 box(c,'Gabinete',(0,0,(h+.05)/2),(w,d,h-.05),body,.045)
 if k<2:
  box(c,'Moldura superior',(0,-.02,h-.045),(w-.055,d-.06,.084),pale if k==0 else dark,.025)
  box(c,'Tampa',(0,-d*.12,h+.003),(w*.77,d*.59,.045),glassblue if k==0 else glass,.023)
  box(c,'Puxador da tampa',(0,-d*.37,h+.033),(w*.28,.035,.018),chrome,.006)
  box(c,'Painel',(0,d*.324,h+.012),(w*.91,d*.25,.13),body if k==0 else dark,.018)
  cylinder(c,'Seletor',(-w*.23,d*.32,h+.087),.06,.025,chrome)
  for x in [0,.13,.26]:cylinder(c,'Botao',(x,d*.32,h+.085),.024,.019,pale)
  box(c,'Painel indicador',(w*.26,d*.32,h+.088),(.16,.065,.018),glass,.003)
 else:
  box(c,'Painel frontal',(0,-d/2-.003,h*.87),(w*.94,.04,.15),black,.007)
  cylinder(c,'Seletor',(-w*.29,-d/2-.039,h*.87),.066,.045,chrome,'y')
  display(c,w*.19,-d/2-.033,h*.87,.35,.08)
  z=h*.46;r=.29
  cylinder(c,'Tambor',(0,-d/2-.025,z),r+.046,.05,black,'y',32)
  ring(c,'Aro cromado',(0,-d/2-.065,z),r+.015,.027,chrome,'y',32)
  cylinder(c,'Vidro',(0,-d/2-.067,z),r-.018,.025,glass,'y',32)
  ring(c,'Aro interno',(0,-d/2-.084,z),r*.72,.012,gray,'y',24)
  for i in range(3):
   a=i*2*math.pi/3;box(c,'Reflexo tambor',(math.cos(a)*.13,-d/2-.084,z+math.sin(a)*.13),(.09,.005,.02),steel,.002,rot=(0,a,0))
  box(c,'Filtro',(-w*.33,-d/2-.017,.12),(.16,.026,.105),dark,.008)
 ventpanel(c,w,d,h,gray)
 for x,m in [(-w*.18,led),(w*.18,red)]:cylinder(c,'Conexao',(x,d/2+.028,h*.77),.03,.04,m,'y')
 export(c,'lavadora_'+lv,'lavadora',lv,'2×2 peça única; contorno visual não é colisão')
for k,lv in enumerate(levels):
 c=collection('SRC_Fogao_'+lv);w=[.84,1.12,1.48][k];d=[.78,.88,.94][k];h=.91;body=[white,steel,dark][k]
 foots(c,w,d)
 box(c,'Gabinete',(0,0,(h+.05)/2),(w,d,h-.05),body,.024)
 box(c,'Mesa',(0,0,h),(w-.025,d-.025,.046),black,.01)
 burners=[(-w*.25,-d*.24),(w*.25,-d*.24),(-w*.25,d*.22),(w*.25,d*.22)]
 if k==2:burners=[(-w*.32,-d*.25),(-w*.32,d*.24),(w*.32,-d*.25),(w*.32,d*.24),(0,0)]
 for x,y in burners:
  rr=.095 if k<2 else .12
  cylinder(c,'Base queimador',(x,y,h+.031),rr,.027,gray)
  cylinder(c,'Queimador',(x,y,h+.05),rr*.68,.028,black)
  for angle in [0,math.pi/2]:
   box(c,'Grade',(x,y,h+.078),(rr*2.3,.027,.035),rubber,.003,rot=(0,0,angle))
 box(c,'Painel',(0,-d/2-.018,h-.092),(w-.055,.063,.135),body if k==0 else black,.009)
 for i in range(5 if k<2 else 6):
  n=5 if k<2 else 6; x=(i-(n-1)/2)*w*.79/n
  cylinder(c,'Comando',(x,-d/2-.06,h-.09),.038,.035,chrome if k else pale,'y')
 box(c,'Porta forno',(0,-d/2-.018,.39),(w-.075,.06,.46),body if k==0 else black,.012)
 box(c,'Janela',(0,-d/2-.053,.38),(w*.74,.02,.30),glass,.012)
 for zz in [.32,.40]:box(c,'Reflexo forno',(0,-d/2-.065,zz),(w*.65,.005,.012),gray,.002)
 box(c,'Puxador',(0,-d/2-.09,.59),(w*.70,.045,.038),chrome,.008)
 for x in [-w*.31,w*.31]:box(c,'Suporte',(x,-d/2-.065,.59),(.04,.07,.035),chrome,.003)
 ventpanel(c,w,d,h,gray)
 export(c,'fogao_'+lv,'fogao',lv,'conceito visual; área lógica ainda não definida aqui')
# Scene preview with 3 columns and 3 rows. All display copies share mesh data.
demo=collection('PREVIA');cats=['refrigerador','lavadora','fogao']
for i,cat in enumerate(cats):
 for k,lv in enumerate(levels):
  c=src[cat,lv];where=Vector(((i-1)*2.65,(k-1)*2.9,0))
  for o in c.objects:
   cp=o.copy();cp.data=o.data;demo.objects.link(cp);cp.matrix_world=Matrix.Translation(where)@o.matrix_world
for c in src.values():c.hide_render=True;c.hide_viewport=True
floor=mat('Fundo studio','E4D7C9',.85)
box(demo,'Piso',(0,0,-.08),(100,100,.15),floor,0)
def light(name,loc,power,size,col):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(5,-5,10),2200,7,(1,.92,.84));light('Fill',(-5,5,9),1800,8,(.86,.92,1))
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.73,.75,.78,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def cam(name,loc):
 d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=11.6;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.65))-o.location).to_track_quat('-Z','Y').to_euler();return o
front=cam('Frente',(13,-5,12));back=cam('Traseira',(-13,5,12))
s.camera=front;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False;s.render.resolution_x=1500;s.render.resolution_y=1100;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX'
s.render.filepath=str(root/'previa_frente.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Lojas1000_LinhaBranca.blend'))
(root/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
bpy.ops.render.render(write_still=True)
s.camera=back;s.render.filepath=str(root/'previa_traseira.png');bpy.ops.render.render(write_still=True)
