"""Lojas 1000 | Blender 4.3+ | Kit 07: portáteis e eletrônicos."""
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
 rot=Matrix.Rotation(math.pi/2,4,"Z")
 for o in c.objects:o.matrix_world=rot@o.matrix_world
 bpy.context.view_layer.update()
 # merge static geometry by material for mobile, keeping material boundaries.
 for o in list(c.objects):
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 bpy.context.view_layer.update()
 low=min((o.matrix_world @ v.co).z for o in c.objects for v in o.data.vertices)
 for o in c.objects:o.location.z-=low
 bpy.context.view_layer.update()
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
# Upholstered furniture: softly faceted rounded edges, contrast piping, wooden feet.
beige=mat('Tecido areia','B89B79',.95);beigelight=mat('Tecido areia claro','D5BA97',.96);beigeseam=mat('Costura areia','96795E',.9)
olive=mat('Tecido oliva','666943',.95);olivelight=mat('Tecido oliva claro','85875A',.94);oliveseam=mat('Costura oliva','4B4E35',.9)
leather=mat('Couro caramelo','995B38',.55);leatherlight=mat('Couro caramelo claro','B7784F',.52);leatherseam=mat('Costura caramelo','6C3F2A',.7)
oak=mat('Madeira carvalho','C69A6B',.68);walnut=mat('Madeira nogueira','70503B',.63);wooddark=mat('Madeira escura','48332D',.6);woodedge=mat('Madeira borda','95724F',.65);ivory=mat('Laca marfim','E4DDD0',.42);graphite=mat('Laca grafite','343438',.45);brass=mat('Metal dourado','B58C55',.31,.7)
def soft(c,n,loc,dims,m,b=.05,rot=None):
 o=box(c,n,loc,dims,m,b,rot)
 o.modifiers['Bisel'].segments=3
 return o
def piping(c,n,loc,w,dep,h,m,r=.012):
 # thin inset upholstery seam, rectangular with rounded corners, horizontal outline
 x,y,z=loc; rr=min(.06,w/4,dep/4)
 pts=[]
 for cx,cy,a0 in [(x+w/2-rr,y+dep/2-rr,0),(x-w/2+rr,y+dep/2-rr,90),(x-w/2+rr,y-dep/2+rr,180),(x+w/2-rr,y-dep/2+rr,270)]:
  for i in range(5):
   a=math.radians(a0+90*i/4);pts.append((cx+rr*math.cos(a),cy+rr*math.sin(a),z))
 cr=bpy.data.curves.new(n,'CURVE');cr.dimensions='3D';cr.resolution_u=1;cr.bevel_depth=r;cr.bevel_resolution=0
 sp=cr.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,co in zip(sp.points,pts):p.co=(*co,1)
 sp.use_cyclic_u=True
 o=bpy.data.objects.new(n,cr);c.objects.link(o);o.data.materials.append(m)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH')
def cushion(c,n,x,y,z,w,d,h,base,seam):
 soft(c,n,(x,y,z),(w,d,h),base,min(.085,h*.35))
 piping(c,n+'_costura',(x,y,z+h*.17),w-.027,d-.027,h,seam,.009)
white=mat('Branco loja','EFE9DF',.5);orange=mat('L1000 laranja','ED7924',.45);blue=mat('L1000 azul','245BB2',.42);bluebright=mat('Azul tela','4B9AC7',.34);pink=mat('Rosa tela','A45F9C',.38);teal=mat('Turquesa','448A84',.45);red=mat('Vermelho','AE3837',.45);coffee=mat('Cafe','574334',.8);gold=mat('Dourado','C5A165',.38,.35);navy=mat('Tela escura','192F47',.26);cream=mat('Marfim expositor','D7C9B3',.55)
clear=mat('Vidro transparente estilizado','8CC9E1',.18,.02)
clear.diffuse_color=(*rgb('8CC9E1'),.13);clear.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.13
# Trace a tube using an original low-sided mesh. Circular curves converted before export.
def tube(c,n,points,r,m):
 cr=bpy.data.curves.new(n,'CURVE');cr.dimensions='3D';cr.resolution_u=1;cr.bevel_depth=r;cr.bevel_resolution=1
 sp=cr.splines.new('POLY');sp.points.add(len(points)-1)
 for p,co in zip(sp.points,points):p.co=(*co,1)
 o=bpy.data.objects.new(n,cr);c.objects.link(o);o.data.materials.append(m)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH')
 return o
def capsule(c,n,loc,dim,m,b=.04):return soft(c,n,loc,dim,m,b)
def product(n):
 return collection('SRC_'+n)
def save(c,n):
 export(c,n,n,'modelo_base','produto visual independente; não define área lógica')
# Filter coffee maker: housing, spout, glass-look glass jug represented by translucent blue-gray and brown coffee.
c=product('cafeteira_filtro')
soft(c,'Base',(0,0,.025),(.36,.34,.05),black,.012)
soft(c,'Coluna',(0,.11,.19),(.30,.12,.35),black,.025)
soft(c,'Topo filtro',(0,-.015,.315),(.33,.31,.10),steel,.022)
cylinder(c,'Jarra',(0,-.05,.12),.104,.16,glassblue,verts=16)
cylinder(c,'Cafe',(0,-.05,.094),.099,.093,coffee,verts=16)
cylinder(c,'Tampa jarra',(0,-.05,.205),.11,.027,black)
tube(c,'Alca jarra',[(.087,-.05,.19),(.145,-.05,.18),(.164,-.05,.11),(.145,-.05,.067),(.087,-.05,.065)],.014,black)
box(c,'Interruptor',(-.12,-.169,.035),(.037,.012,.022),red,.004)
save(c,'cafeteira_filtro')
c=product('cafeteira_capsula')
soft(c,'Casco',(0,.04,.175),(.25,.28,.35),red,.045)
soft(c,'Coluna frontal',(0,-.10,.23),(.20,.065,.20),black,.023)
soft(c,'Bandeja',(0,-.086,.025),(.24,.27,.05),black,.014)
cylinder(c,'Bico',(0,-.149,.205),.023,.038,chrome)
cylinder(c,'Xicara',(0,-.15,.087),.053,.09,white)
cylinder(c,'Cafe xicara',(0,-.15,.135),.047,.007,coffee)
tube(c,'Alca xicara',[(.05,-.15,.117),(.083,-.15,.112),(.086,-.15,.078),(.05,-.15,.069)],.008,white)
box(c,'Botao',(0,-.02,.35),(.06,.043,.018),chrome,.006)
save(c,'cafeteira_capsula')
c=product('liquidificador')
soft(c,'Base',(0,0,.065),(.27,.26,.13),red,.04)
# tapered jar mesh via cone
bpy.ops.mesh.primitive_cone_add(vertices=16,radius1=.092,radius2=.135,depth=.22,location=(0,0,.24));link(bpy.context.object,c,'Copo',glassblue)
cylinder(c,'Tampa',(0,0,.361),.137,.028,black)
cylinder(c,'Centro tampa',(0,0,.379),.045,.018,steel)
tube(c,'Alca copo',[(.125,0,.32),(.179,0,.305),(.183,0,.18),(.101,0,.165)],.014,black)
cylinder(c,'Seletor',(0,-.133,.07),.037,.027,chrome,'y')
save(c,'liquidificador')
c=product('chaleira')
cylinder(c,'Base',(0,0,.021),.142,.042,black)
bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=.132,radius2=.096,depth=.249,location=(0,0,.166));link(bpy.context.object,c,'Corpo inox',steel)
cylinder(c,'Tampa',(0,0,.30),.101,.027,black)
tube(c,'Alca',[(.10,.01,.274),(.17,.01,.28),(.19,.01,.17),(.15,.01,.09),(.11,.01,.08)],.023,black)
tube(c,'Bico',[(0,-.10,.22),(0,-.16,.25),(0,-.19,.285)],.040,steel)
save(c,'chaleira')
c=product('torradeira')
soft(c,'Corpo',(0,0,.112),(.34,.225,.224),steel,.04)
soft(c,'Base',(0,0,.028),(.33,.21,.056),black,.012)
for yy in [-.048,.048]:box(c,'Ranhura',(0,yy,.225),(.24,.033,.007),black,.004)
box(c,'Alavanca',(.177,0,.15),(.026,.045,.035),black,.005)
cylinder(c,'Regulador',(.09,-.117,.067),.025,.013,black,'y')
save(c,'torradeira')
c=product('sanduicheira')
soft(c,'Base',(0,0,.046),(.34,.29,.092),black,.025)
soft(c,'Tampa',(0,0,.106),(.34,.29,.075),dark,.024)
tube(c,'Alca',[(.09,-.12,.109),(.09,-.19,.11),(-.09,-.19,.11),(-.09,-.12,.109)],.019,black)
for x,m in [(-.026,red),(.026,led)]:box(c,'Luz',(x,.065,.147),(.026,.025,.008),m,.003)
save(c,'sanduicheira')
c=product('aspirador')
soft(c,'Corpo',(0,.02,.115),(.35,.27,.23),red,.063)
soft(c,'Tampa',(0,.02,.222),(.22,.15,.052),gray,.020)
for sign in [-1,1]:
 o=cylinder(c,'Roda',(sign*.165,.055,.073),.073,.041,black);o.rotation_euler[1]=math.pi/2
 o=cylinder(c,'Cubo',(sign*.185,.055,.073),.035,.014,steel);o.rotation_euler[1]=math.pi/2
tube(c,'Mangueira',[(0,-.10,.075),(0,-.18,.09),(.07,-.19,.17),(.18,-.15,.23),(.22,.01,.24),(.16,.15,.20)],.023,black)
box(c,'Bocal',(.16,.15,.173),(.11,.065,.033),black,.006)
save(c,'aspirador')
c=product('aspirador_robo')
cylinder(c,'Corpo',(0,0,.061),.19,.122,black,verts=24)
cylinder(c,'Tampa',(0,0,.125),.184,.021,red,verts=24)
cylinder(c,'Sensor',(0,.055,.159),.05,.04,dark,verts=16)
box(c,'Botao',(0,-.06,.140),(.050,.035,.013),steel,.005)
save(c,'aspirador_robo')
# old-style keypad and smartphone standing on foot; product faces +X in GLB.
c=product('celular_basico')
soft(c,'Corpo',(0,0,.154),(.14,.05,.308),dark,.018)
box(c,'Tela',(0,-.027,.204),(.114,.010,.095),navy,.008)
for i in range(4):
 for j in range(3):box(c,'Tecla',((j-1)*.034,-.031,.065+i*.023),(.026,.012,.014),steel,.002)
box(c,'Fone',(0,-.028,.274),(.045,.008,.01),black,.002)
box(c,'Camera traseira',(0,.028,.253),(.025,.01,.025),black,.003)
save(c,'celular_basico')
c=product('smartphone')
soft(c,'Corpo',(0,0,.176),(.165,.035,.352),black,.014)
soft(c,'Tela',(0,-.018,.176),(.146,.008,.327),navy,.007)
for i,m in enumerate([bluebright,pink,teal]):
 box(c,'Grafismo tela',((i-1)*.042,-.023,.152+i*.045),(.04,.005,.185),m,.006)
box(c,'Barra inferior',(0,-.023,.035),(.060,.006,.01),white,.003)
box(c,'Camera traseira',(-.047,.023,.286),(.065,.015,.068),gray,.006)
for i in range(2):cylinder(c,'Lente',(-.047,.034,.270+i*.029),.013,.009,black,'y')
save(c,'smartphone')
c=product('chapinha')
soft(c,'Braco inferior',(0,0,.035),(.075,.33,.07),black,.018)
soft(c,'Braco superior',(0,0,.092),(.075,.33,.058),pink,.016,rot=(-.12,0,0))
box(c,'Placa ceramica',(0,-.050,.068),(.048,.176,.019),gold,.004)
cylinder(c,'Pivo',(0,.135,.059),.031,.06,black,'y')
tube(c,'Cabo',[(0,.167,.037),(0,.22,.028),(.07,.24,.023)],.010,black)
save(c,'chapinha')
c=product('caixa_som')
soft(c,'Corpo',(0,0,.096),(.32,.163,.192),blue,.049)
soft(c,'Tela alto falante',(0,-.083,.095),(.277,.039,.147),black,.032)
for x in [-.136,.136]:
 box(c,'Borda lateral',(x,0,.097),(.025,.15,.169),dark,.009)
for x in [-.05,0,.05]:box(c,'Botao',(x,0,.193),(.027,.024,.010),chrome,.004)
save(c,'caixa_som')
# three open portable racks. Top + two raised shelves, 1x2 logical, front +X.
for k,lv in enumerate(levels):
 c=collection('SRC_Expositor_'+lv);body=[cream,steel,dark][k];face=[white,steel,gray][k];trim=[woodedge,dark,chrome][k];w=1.94;d=.88
 box(c,'Base',(0,0,.065),(w,d,.13),body,.012)
 box(c,'Fundo',(0,.389,.68),(w-.10,.060,1.10),face,.006)
 for x in [-.91,.91]:box(c,'Lateral',(x,0,.68),(.10,d,1.22),body,.012)
 for y in [.17,.66,1.27]:
  box(c,'Prateleira',(0,-.003,y-.023),(1.72,.80,.046),face,.009)
  box(c,'Friso',(0,-.412,y-.023),(1.72,.024,.031),trim,.004)
 export(c,'expositor_portateis_'+lv,'expositor_portateis',lv,'1×2 (X×Z), D-356/D-358; topo e 2 prateleiras')
 assets[-1]['slots_glb']=[{'name':f'n{j}_p{i}','position':[.08,y,z]} for j,y in enumerate([.17,.66,1.27]) for i,z in enumerate([.55,0,-.55])]
# Glass electronics showcase. Independent display model, not a new mechanic.
c=collection('SRC_Vitrine');w=1.94;d=.88
box(c,'Base',(0,0,.05),(w,d,.10),dark,.012)
box(c,'Rodape laranja',(0,0,.12),(w,d,.04),orange,.008)
box(c,'Gabinete',(0,0,.40),(w-.035,d-.035,.56),white,.015)
box(c,'Friso azul',(0,0,.70),(w,d,.07),blue,.008)
for sign in [-1,1]:
 box(c,'Porta traseira',(sign*.46,d/2-.003,.40),(.89,.035,.49),white,.005)
 box(c,'Puxador traseiro',(sign*.78,d/2+.022,.40),(.034,.035,.15),dark,.006)
for x in [-.94,.94]:
 for y in [-.415,.415]:box(c,'Perfil vertical',(x,y,.96),(.035,.035,.46),dark,.004)
for y in [-.415,.415]:box(c,'Moldura superior',(0,y,1.19),(w,.035,.035),chrome,.003)
for x in [-.94,.94]:box(c,'Moldura superior',(x,0,1.19),(.035,d,.035),chrome,.003)
for y in [-.411,.411]:box(c,'Vidro vitrine',(0,y,.96),(w-.055,.012,.435),clear,0)
for x in [-.936,.936]:box(c,'Vidro lateral',(x,0,.96),(.012,d-.06,.435),clear,0)
box(c,'Tampo vidro',(0,0,1.195),(w-.055,d-.055,.012),clear,0)
box(c,'Bandeja',(0,0,.747),(w-.09,d-.10,.028),white,.008)
# low display platform; goods independent
for x in [-.58,0,.58]:box(c,'Suporte exposicao',(x,.0,.781),(.50,.42,.04),ivory,.008)
export(c,'vitrine_eletronicos','vitrine_eletronicos','modelo_base','proposta visual dedicada; footprint 1×2 apenas envoltória do modelo')
assets[-1]['slots_glb']=[{'name':f'vitrine_{i}','position':[.05,.801,z]} for i,z in enumerate([.77,.56,.35,.12,-.11,-.40,-.76])]
# Real preview assembly, with standalone products also visible in front.
demo=collection('PREVIA')
def inst(cat,lv,where):
 M=Matrix.Translation(Vector(where))
 for o in src[cat,lv].objects:
  cp=o.copy();cp.data=o.data;demo.objects.link(cp);cp.matrix_world=M@o.matrix_world
# all GLBs face +X; arrange widths along native Y
racks=[(-1.85,-3.30,0),(-1.85,-1.08,0),(-1.85,1.14,0),(-1.85,3.36,0)]
layout=[['cafeteira_filtro','celular_basico','liquidificador'],['aspirador','smartphone','chaleira'],['aspirador_robo','smartphone','cafeteira_capsula']]
for k,lv in enumerate(levels):
 pos=racks[k];inst('expositor_portateis',lv,pos)
 for j,cat in enumerate(layout[k]):
  for y in [-.55,0,.55]:inst(cat,'modelo_base',(pos[0]+.08,pos[1]+y,pos[2]+[.17,.66,1.27][j]))
pos=racks[3];inst('vitrine_eletronicos','modelo_base',pos)
# Show phones, hair straightener, speakers in separate display sections, no products baked in vitrine.
for y in [-.77,-.56,-.35]:inst('smartphone','modelo_base',(pos[0]+.05,pos[1]+y,.801))
for y in [-.12,.11]:inst('chapinha','modelo_base',(pos[0]+.05,pos[1]+y,.801))
for y in [.40,.76]:inst('caixa_som','modelo_base',(pos[0]+.05,pos[1]+y,.801))
products=['cafeteira_filtro','cafeteira_capsula','liquidificador','chaleira','torradeira','sanduicheira','aspirador','aspirador_robo','celular_basico','smartphone','chapinha','caixa_som']
for i,n in enumerate(products):
 inst(n,'modelo_base',(.50+(i//6)*1.08,(i%6-2.5)*1.36,0))
for coll in src.values():coll.hide_render=True;coll.hide_viewport=True
floor=mat('Fundo studio','E4D7C9',.85);box(demo,'Piso',(0,0,-.08),(100,100,.15),floor,0)
def light(name,loc,power,size,col):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(6,-5,9),2300,8,(1,.91,.81));light('Fill',(-5,5,9),1900,8,(.87,.94,1))
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.73,.75,.78,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def cam(name,loc):
 d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=11.35;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector((-.3,0,.55))-o.location).to_track_quat('-Z','Y').to_euler();return o
front=cam('Frente',(14,-3,10));back=cam('Traseira',(-14,3,10))
s.camera=front;s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=False;s.render.resolution_x=1700;s.render.resolution_y=1000;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.render.filepath=str(root/'previa_frente.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Lojas1000_Portateis.blend'))
(root/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
bpy.ops.render.render(write_still=True)
s.camera=back;s.render.filepath=str(root/'previa_traseira.png');bpy.ops.render.render(write_still=True)

# Product-only close-up for inspection; source file retains original showcase preview.
for o in list(demo.objects):
 if o.type=='MESH' and o.name!='Piso':o.hide_render=True
for i,n in enumerate(products):
 old=set(demo.objects)
 inst(n,'modelo_base',((i//4-1)*.80,(i%4-1.5)*.86,0))
 for o in demo.objects:
  if o not in old:o.hide_render=False
close=cam('Produtos',(9,-2,7));close.data.ortho_scale=4.35
close.rotation_euler=(Vector((0,0,.12))-close.location).to_track_quat('-Z','Y').to_euler()
s.camera=close;s.render.resolution_x=1550;s.render.resolution_y=1100;s.render.filepath=str(root/'previa_produtos.png')
bpy.ops.render.render(write_still=True)
