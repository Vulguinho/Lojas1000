"""Lojas 1000 | Blender 4.3+ | Kit 04: sala."""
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
 rot=Matrix.Identity(4)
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
 assets.append(dict(arquivo=slug+'.glb',categoria=cat,nivel=lv,frente_glb='+Z',pivot='centro da base Y=0',area_logica=footprint))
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
for k,lv in enumerate(levels):
 c=collection('SRC_Sofa_'+lv);w=[2.12,2.70,2.87][k];d=[1.18,1.30,1.87][k];body=[beige,olive,leather][k];pad=[beigelight,olivelight,leatherlight][k];seam=[beigeseam,oliveseam,leatherseam][k]
 # rear aligned within fixed 3x2 footprint: premium is L within footprint, not a larger hitbox.
 rear=.51; front=-.47; depth=rear-front; mid=(rear+front)/2; arm=.22 if k<2 else .24; inner=w-2*arm; n=2 if k==0 else 3; seatw=inner/n; chaise_x=(n-1)*seatw/2
 soft(c,'Base',(0,mid,.22),(w-.08,depth,.28),body,.065)
 soft(c,'Structure arriere',(0,rear-.095,.49),(w-.06,.24,.60),body,.065)
 if k==2:
  soft(c,'Base chaise',(chaise_x,-.625,.22),(seatw+.16,.60,.28),body,.06)
 # legs all visible at base, dark wood
 for x in [-w*.42,w*.42]:
  for y in [front+.10,rear-.10]:soft(c,'Pe madeira',(x,y,.068),(.105,.105,.136),walnut,.018)
 if k==2:
  for x in [chaise_x-seatw*.37,chaise_x+seatw*.37]:soft(c,'Pe chaise',(x,-.88,.068),(.10,.10,.136),walnut,.018)
 # arms with contrasting side inset panels, and rear seam shadow.
 for sign in [-1,1]:
  x=sign*(w-arm)/2
  soft(c,'Braco',(x,mid,.47),(arm,depth-.035,.48),body,.060)
  soft(c,'Faixa braco',(x,front+.035,.48),(arm*.82,.11,.43),pad,.032)
  if k==2:box(c,'Filete lateral',(x+sign*(arm/2-.012),mid,.25),(.025,depth-.12,.034),woodedge,.006)
 for i in range(n):
  x=(i-(n-1)/2)*seatw
  dd=.68 if k<2 or i!=2 else 1.20
  yy=-.035 if dd<1 else -.31
  cushion(c,'Assento',x,yy,.428,seatw-.035,dd,.21,pad,seam)
  soft(c,'Encosto almofada',(x,.326,.684),(seatw-.035,.235,.43),pad,.068,rot=(-.11,0,0))
  # seam on front of back cushion, vertical slender accents on premium.
  if k==2:
   for off in [-seatw*.30,seatw*.30]:box(c,'Pesponto',(x+off,.205,.69),(.010,.008,.27),seam,.002,rot=(-.11,0,0))
 # elegant wood plinth at base premium
 if k==2:box(c,'Rodape',(0,front+.025,.13),(w-.18,.05,.06),walnut,.008)
 export(c,'sofa_'+lv,'sofa',lv,'3×2 (X×Z) em todos os níveis, D-226')
# racks: commercial furniture concepts, independent of the already-approved TV display modules.
for k,lv in enumerate(levels):
 c=collection('SRC_Rack_'+lv);w=[1.72,2.25,2.74][k];d=[.57,.66,.72][k];h=[.55,.61,.56][k];body=[oak,walnut,graphite][k];accent=[ivory,oak,walnut][k]
 if k<2:
  for x in [-w*.40,w*.40]:
   for y in [-d*.30,d*.30]:box(c,'Pe',(x,y,.075),(.12,.12,.15),walnut,.012)
 else:box(c,'Rodape recuado',(0,0,.055),(w-.20,d-.12,.11),black,.012)
 bottom=.15 if k<2 else .11;th=.055
 for z in [bottom+th/2,h-th/2]:box(c,'Tampo ou base',(0,0,z),(w,d,th),body,.014)
 for x in [-w/2+th/2,w/2-th/2]:box(c,'Lateral',(x,0,(bottom+h)/2),(th,d,h-bottom),body,.008)
 box(c,'Fundo',(0,d/2-.021,(bottom+h)/2),(w-.08,.042,h-bottom-.08),body,.004)
 inner=w-.11; bay=inner/3
 for x in [-bay/2,bay/2]:box(c,'Divisoria',(x,0,(bottom+h)/2),(.043,d-.05,h-bottom-.06),body,.005)
 for sign in [-1,1]:
  x=sign*bay
  box(c,'Porta',(x,-d/2+.011,(bottom+h)/2),(bay-.027,.06,h-bottom-.12),accent,.010)
  if k<2:box(c,'Puxador',(x,-d/2-.032,(bottom+h)/2+.09),(bay*.45,.035,.028),walnut if k==0 else black,.005)
  else:box(c,'Friso dourado',(x,-d/2-.025,h-.098),(bay-.055,.014,.015),brass,.002)
 box(c,'Prateleira nicho',(0,0,(bottom+h)/2),(bay-.05,d-.08,.037),body,.005)
 if k==2:
  for i in range(7):
   x=-w*.39+i*w*.025;box(c,'Ripado decorativo',(x,-d/2-.027,(bottom+h)/2),(.022,.027,h-bottom-.14),walnut,.003)
 export(c,'rack_'+lv,'rack',lv,'conceito visual; grade comercial não definida neste pack')
# Panels are furnishings designs, not modified TV exhibitors. Floor reference anchor, no TV included.
for k,lv in enumerate(levels):
 c=collection('SRC_Painel_'+lv);w=[1.72,2.30,2.78][k];h=[1.48,1.64,1.80][k];d=[.39,.43,.50][k]
 base=[oak,walnut,graphite][k];accent=[ivory,oak,walnut][k]
 box(c,'Painel principal',(0,.12,h/2),(w,.12,h),base,.018)
 if k==1:
  for x in [-w*.44,w*.44]:box(c,'Moldura',(x,.043,h/2),(.11,.055,h-.04),oak,.008)
 elif k==2:
  # slatted walnut sides frame a clean central television-mount zone
  for sign in [-1,1]:
   for i in range(7):
    x=sign*(w*.33+i*.055);box(c,'Ripa',(x,.035,h/2),(.036,.067,h-.05),walnut,.004)
  box(c,'Placa central',(0,.024,h*.61),(w*.68,.045,h*.62),graphite,.006)
  for sign in [-1,1]:box(c,'Friso brass',(sign*w*.353,.005,h*.52),(.013,.015,h*.84),brass,.002)
 # shelf and cabinet with believable support as a single furniture asset
 box(c,'Corpo nicho',(0,-d*.27,.27),(w-.12,d,.36),base,.013)
 box(c,'Tampo nicho',(0,-d*.27,.46),(w-.06,d+.035,.045),accent,.009)
 for sign in [-1,1]:
  x=sign*(w-.17)/4
  box(c,'Porta',(x,-d*.77,.265),((w-.22)/2,.044,.29),accent,.009)
  box(c,'Puxador',(x,-d*.77-.035,.30),(.18,.028,.027),walnut if k==0 else brass if k==2 else black,.004)
 if k==0:box(c,'Prateleira superior',(0,-.037,h-.12),(w-.12,.26,.048),oak,.008)
 export(c,'painel_tv_'+lv,'painel_tv',lv,'conceito visual; grade e montagem comercial não definidas')
# Render actual models. Camera approach from +Z glTF = -Y in Blender.
demo=collection('PREVIA');cats=['sofa','rack','painel_tv']
for i,cat in enumerate(cats):
 for k,lv in enumerate(levels):
  c=src[cat,lv];where=Vector(((k-1)*3.75,(i-1)*2.8,0))
  for o in c.objects:
   cp=o.copy();cp.data=o.data;demo.objects.link(cp);cp.matrix_world=Matrix.Translation(where)@o.matrix_world
for c in src.values():c.hide_render=True;c.hide_viewport=True
floor=mat('Fundo studio','E4D7C9',.85)
box(demo,'Piso',(0,0,-.08),(100,100,.15),floor,0)
def light(name,loc,power,size,col):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(5,-6,10),2400,8,(1,.91,.81));light('Fill',(-5,5,9),1900,8,(.87,.94,1))
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.73,.75,.78,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def cam(name,loc):
 d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=13.5;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.65))-o.location).to_track_quat('-Z','Y').to_euler();return o
front=cam('Frente',(5,-15,13));back=cam('Traseira',(-5,15,13))
s.camera=front;s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=False;s.render.resolution_x=1600;s.render.resolution_y=1100;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.render.filepath=str(root/'previa_frente.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Lojas1000_Sala.blend'))
(root/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
bpy.ops.render.render(write_still=True)
s.camera=back;s.render.filepath=str(root/'previa_traseira.png');bpy.ops.render.render(write_still=True)
