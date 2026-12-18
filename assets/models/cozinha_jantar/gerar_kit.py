"""Lojas 1000 | Blender 4.3+ | Kit 06: cozinha e jantar."""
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
warmwhite=mat('Laca branca','EFEDE7',.48);warmoak=mat('Carvalho mel','B98145',.66);honey=mat('Madeira mel clara','CE9A5D',.62);stoneblack=mat('Pedra grafite','363638',.32);smoked=mat('Vidro ambar fumê','604332',.28,.14);amber=mat('Reflexo interno ambar','B38448',.42);seat=mat('Estofado cru','D6C6AE',.92)
# Packed original low-res stone texture, deterministic. No external resources.
import array
marble=mat('Pedra bege veios','E8DDC9',.42,.04)
im=bpy.data.images.new('L1000_pedra_original',width=128,height=128,alpha=True)
px=array.array('f')
for yy in range(128):
 for xx in range(128):
  x=xx/127;y=yy/127
  q=math.sin(19*x+16*y+1.4*math.sin(13*y)+.65*math.sin(21*x-11*y))
  vein=max(0,1-abs(q)*5)**3
  noise=.012*math.sin(xx*1.35+yy*.79)+.018*math.sin(9*x+18*y)
  col=[.80+noise-vein*.15,.72+noise-vein*.16,.59+noise-vein*.12]
  px.extend([max(0,min(1,v)) for v in col]+[1.])
im.pixels.foreach_set(px);im.update();im.pack()
node=marble.node_tree.nodes.new('ShaderNodeTexImage');node.image=im;marble.node_tree.links.new(node.outputs['Color'],marble.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
# Armário de cozinha integrated upper cabinets, open countertop, lower cupboards.
for k,lv in enumerate(levels):
 c=collection('SRC_Cozinha_'+lv);w=[1.65,2.10,2.61][k];d=[.67,.76,.82][k];h=[1.70,1.89,1.99][k]
 body=[warmwhite,warmoak,walnut][k];door=[warmwhite,ivory,graphite][k];counter=[ivory,stoneblack,marble][k]
 base=.10;work=[.78,.82,.86][k];upper=[1.14,1.23,1.28][k];ud=d*.63
 for x in [-w*.40,w*.40]:
  for y in [-d*.36,d*.36]:box(c,'Pe',(x,y,.05),(.10,.10,.10),wooddark,.008)
 # Full back panel provides a clean rear and supports upper cabinet.
 box(c,'Painel posterior',(0,d/2-.034,(h+base)/2),(w,.068,h-base),body,.014)
 box(c,'Gabinete inferior',(0,0,(work+base)/2),(w,d-.08,work-base),body,.012)
 box(c,'Bancada',(0,-.018,work+.018),(w+.035,d+.04,.064),counter,.012)
 low_n=2 if k==0 else 3;dw=(w-.08)/low_n
 for i in range(low_n):
  x=(i-(low_n-1)/2)*dw
  if i==low_n-1 and k>0:
   for j in range(3):
    z=base+.04+(j+.5)*(work-base-.13)/3
    box(c,'Gaveta inferior',(x,-d/2+.009,z),(dw-.025,.059,(work-base-.13)/3-.018),door,.006)
    box(c,'Puxador',(x,-d/2-.033,z),(.22,.034,.024),brass if k==2 else black,.004)
  else:
   box(c,'Porta inferior',(x,-d/2+.009,(work+base)/2),(dw-.025,.059,work-base-.105),door,.008)
   box(c,'Puxador',(x,-d/2-.033,work-.17),(.23,.034,.024),brass if k==2 else black,.004)
 # upper three doors, smoked amber inset instead of expensive real-time glass
 uy=d/2-ud/2;uh=h-upper
 box(c,'Gabinete superior',(0,uy-.01,(h+upper)/2),(w,ud-.02,uh),body,.012)
 for i in range(3):
  dw=(w-.08)/3;x=(i-1)*dw
  box(c,'Porta superior',(x,uy-ud/2-.012,(h+upper)/2),(dw-.024,.052,uh-.08),door if k<2 else wooddark,.008)
  if k==2:
   box(c,'Vidro fumê',(x,uy-ud/2-.041,(h+upper)/2),(dw-.12,.016,uh-.19),smoked,.004)
   for zz in [upper+.22,upper+.43]:box(c,'Reflexo prateleira',(x,uy-ud/2-.051,zz),(dw-.17,.010,.028),amber,.003)
  box(c,'Puxador superior',(x,uy-ud/2-.048,upper+.12),(.18,.032,.025),brass if k==2 else black,.005)
 if k==2:box(c,'Perfil sob aereo',(0,uy-ud/2+.06,upper-.015),(w-.11,.038,.024),amber,.003)
 export(c,'cozinha_'+lv,'cozinha',lv,'proposta visual; footprint comercial não definido')
# Three tables, with original form evolution from approved AR-009.
for k,lv in enumerate(levels):
 c=collection('SRC_Mesa_'+lv);w=[1.24,2.20,2.48][k];d=[1.24,1.10,1.23][k];h=[.78,.80,.82][k];wood=[warmoak,walnut,walnut][k];top=[honey,walnut,marble][k]
 if k<2:
  for x in [-w*.40,w*.40]:
   for y in [-d*.39,d*.39]:soft(c,'Pe',(x,y,(h-.08)/2),(.10 if k==0 else .13,.105 if k==0 else .13,h-.08),wood,.012)
  for sign in [-1,1]:
   box(c,'Travessa longa',(0,sign*d*.40,h-.135),(w*.80,.07,.13),wood,.008)
   box(c,'Travessa lateral',(sign*w*.40,0,h-.135),(.07,d*.80,.13),wood,.008)
 else:
  for sign in [-1,1]:
   x=sign*w*.28;soft(c,'Pedestal',(x,0,(h-.10)/2),(.47,d*.73,h-.10),wood,.055)
   box(c,'Piso pedestal',(x,0,.035),(.52,d*.77,.07),wooddark,.010)
   for side in [-1,1]:
    for j in range(8):
     yy=(j-3.5)*d*.077
     box(c,'Ripado pedestal',(x+side*.239,yy,(h-.10)/2),(.025,.035,h-.14),woodedge,.003)
 soft(c,'Tampo',(0,0,h-.055),(w,d,.11),top,.046 if k<2 else .052)
 export(c,'mesa_jantar_'+lv,'mesa_jantar',lv,'proposta visual; footprint comercial não definido')
for k,lv in enumerate(levels):
 c=collection('SRC_Cadeira_'+lv);w=[.45,.46,.51][k];d=[.49,.51,.54][k];z=.45;h=[.88,.94,.91][k];wood=[warmoak,walnut,walnut][k]
 for x in [-w*.37,w*.37]:
  for y in [-d*.37,d*.37]:
   if k==2:
    # slightly splayed legs from base to upholstered seat
    soft(c,'Pe inclinado',(x,y,.20),(.063,.065,.415),wood,.010,rot=(.10 if y<0 else -.10,.10 if x>0 else -.10,0))
   else:box(c,'Pe',(x,y,.205),(.06,.066,.41),wood,.006)
 if k<2:
  soft(c,'Estrutura do assento',(0,0,.407),(w,d,.085),wood,.018)
  soft(c,'Assento estofado',(0,0,.463),(w-.045,d-.05,.075),seat,.027)
  for x in [-w*.39,w*.39]:box(c,'Montante',(x,d*.41,(h+.43)/2),(.06,.065,h-.43),wood,.006)
  if k==0:soft(c,'Encosto horizontal',(0,d*.41,h-.10),(w-.04,.076,.18),wood,.023)
  else:
   for zz in [.56,h-.035]:box(c,'Travessa encosto',(0,d*.41,zz),(w-.04,.065,.065),wood,.007)
   for j in range(4):box(c,'Ripa encosto',((j-1.5)*w*.16,d*.41,(h+.56)/2),(.026,.05,h-.60),wood,.004)
 else:
  soft(c,'Assento estofado',(0,0,.468),(w,d,.14),seat,.052)
  soft(c,'Encosto estofado',(0,d*.35,.704),(w-.035,.135,.39),seat,.060,rot=(-.13,0,0))
  for x in [-w*.34,w*.34]:box(c,'Suportes',(x,d*.38,.53),(.055,.06,.26),wood,.004)
 export(c,'cadeira_'+lv,'cadeira',lv,'proposta visual; footprint comercial não definido')
# Optional ready-to-display 4/6 chair arrangements. Components still available independently.
for k,lv in enumerate(levels):
 c=collection('SRC_ConjuntoJantar_'+lv)
 for o in src['mesa_jantar',lv].objects:
  cp=o.copy();cp.data=o.data.copy();c.objects.link(cp);cp.matrix_world=o.matrix_world.copy()
 positions=[]
 if k==0:
  for sign in [-1,1]:
   positions.extend([(0,sign*.84,0,0 if sign>0 else math.pi),(sign*.84,0,0,-math.pi/2 if sign>0 else math.pi/2)])
 else:
  for sign in [-1,1]:
   for x in [-.76,0,.76]:positions.append((x,sign*(.79 if k==1 else .87),0,0 if sign>0 else math.pi))
 for x,y,z,angle in positions:
  M=Matrix.Translation(Vector((x,y,z)))@Matrix.Rotation(angle,4,'Z')
  for o in src['cadeira',lv].objects:
   cp=o.copy();cp.data=o.data.copy();c.objects.link(cp);cp.matrix_world=M@o.matrix_world
 export(c,'conjunto_jantar_'+lv,'conjunto_jantar',lv,'arranjo de vitrine; sem footprint comercial definido')
# Preview: kitchens back row, full dining sets mid row, individual chairs front row
demo=collection('PREVIA');cats=['cadeira','conjunto_jantar','cozinha']
for i,cat in enumerate(cats):
 for k,lv in enumerate(levels):
  c=src[cat,lv];where=Vector(((k-1)*3.60,[-3.00,-.15,3.05][i],0))
  for o in c.objects:
   cp=o.copy();cp.data=o.data;demo.objects.link(cp);cp.matrix_world=Matrix.Translation(where)@o.matrix_world
for c in src.values():c.hide_render=True;c.hide_viewport=True
floor=mat('Fundo studio','E4D7C9',.85);box(demo,'Piso',(0,0,-.08),(100,100,.15),floor,0)
def light(name,loc,power,size,col):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(5,-6,10),2400,8,(1,.91,.81));light('Fill',(-5,5,9),1900,8,(.87,.94,1))
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.73,.75,.78,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def cam(name,loc):
 d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=13.2;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.65))-o.location).to_track_quat('-Z','Y').to_euler();return o
front=cam('Frente',(5,-15,13));back=cam('Traseira',(-5,15,13))
s.camera=front;s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=False;s.render.resolution_x=1600;s.render.resolution_y=1200;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.render.filepath=str(root/'previa_frente.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Lojas1000_Cozinha.blend'))
(root/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
bpy.ops.render.render(write_still=True)
s.camera=back;s.render.filepath=str(root/'previa_traseira.png');bpy.ops.render.render(write_still=True)
