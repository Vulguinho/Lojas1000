"""Lojas 1000 | Blender 4.3+ | Kit 05: quarto."""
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
linen=mat('Lencol marfim','EFE7D7',.95);sand=mat('Colcha areia','BCA181',.94);taupe=mat('Colcha taupe','B89B7A',.94);cream=mat('Colcha premium','D4B995',.9);border=mat('Viés de tecido','A18056',.95);pillow=mat('Travesseiro','F0E3CB',.95);mattress=mat('Colchao tecido','DAD0BD',.99)
mirror=mat('Espelho estilizado','9AA9AB',.17,.65);warmwhite=mat('Laca branca','F3EFE7',.5)
for k,lv in enumerate(levels):
 c=collection('SRC_Cama_'+lv);w=[1.05,1.53,1.90][k];d=[2.26,2.50,2.84][k];head=[.80,.88,1.06][k];wood=[oak,oak,walnut][k];fabric=[sand,taupe,cream][k]
 # X width and Z depth after conversion, headboard at native +Y, foot at -Y.
 for x in [-w*.41,w*.41]:
  for y in [-d*.40,d*.40]:soft(c,'Pe madeira',(x,y,.077),(.115,.115,.154),wood,.018)
 soft(c,'Estrado',(0,0,.21),(w,d-.12,.19),wood,.035)
 soft(c,'Cabeceira',(0,d/2-.075,head/2),(w,.145,head),wood,.035)
 if k>=1:
  soft(c,'Cabeceira estofada',(0,d/2-.162,head*.57),(w-.095,.13,head*.75),beigelight if k==1 else cream,.045)
 if k==2:
  # stitched broad upholstered sections on front and rear, no extra collision
  for i in range(4):
   x=(i-1.5)*(w-.14)/4
   for zz in [.36,.71]:
    soft(c,'Gomos estofados',(x,d/2-.231,zz),((w-.15)/4-.014,.067,.32),cream,.027)
    soft(c,'Gomos traseiros',(x,d/2-.002,zz),((w-.17)/4-.014,.043,.31),beigelight,.020)
  for sign in [-1,1]:box(c,'Filete cabeceira',(sign*(w/2-.038),d/2-.155,head/2),(.035,.046,head-.08),brass,.004)
 soft(c,'Colchao',(0,-.026,.392),(w-.085,d-.31,.22),mattress,.060)
 piping(c,'Costura colchao',(0,-.026,.389),w-.112,d-.35,.22,border,.008)
 # sheets and draped quilt with softened corners; separate fold at pillow end
 soft(c,'Lencol',(0,-.026,.512),(w-.085,d-.34,.04),linen,.018)
 qd=d*.71;qy=-d*.11
 soft(c,'Cobertor principal',(0,qy,.547),(w-.045,qd,.092),fabric,.040)
 for sign in [-1,1]:
  soft(c,'Caimento lateral',(sign*(w/2-.055),qy,.449),(.10,qd-.08,.19),fabric,.030)
 soft(c,'Caimento pe',(0,qy-qd/2+.055,.449),(w-.055,.13,.19),fabric,.035)
 soft(c,'Dobra do lencol',(0,qy+qd/2-.04,.603),(w-.073,.215,.062),linen,.026)
 if k==2:
  piping(c,'Borda da colcha',(0,qy-.04,.598),w-.21,qd-.24,.08,border,.014)
  # small embroidered stripe across the foot
  box(c,'Faixa decorativa',(0,qy-qd*.35,.60),(w-.23,.075,.012),beige,.003)
 n=1 if k==0 else 2
 for i in range(n):
  px=(i-(n-1)/2)*(w-.17)/n;pw=(w-.18)/n-.035
  soft(c,'Travesseiro',(px,d*.27,.635),(pw,.43,.17),pillow,.074,rot=(.14,0,0))
  if k==2:soft(c,'Almofada decorativa',(px,d*.15,.635),(pw*.62,.25,.14),beige,.052,rot=(.13,0,0))
 export(c,'cama_'+lv,'cama',lv,'2×3 (X×Z) em todos níveis, D-112/D-174')
# Wardrobes are original proposals informed by bedroom material palette, not kitchen cabinet geometry.
for k,lv in enumerate(levels):
 c=collection('SRC_GuardaRoupa_'+lv);w=[1.34,1.81,2.42][k];d=[.60,.71,.79][k];h=[1.67,1.86,1.99][k];body=[warmwhite,oak,walnut][k];door=[warmwhite,ivory,graphite][k]
 if k<2:
  for x in [-w*.40,w*.40]:
   for y in [-d*.34,d*.34]:box(c,'Pe',(x,y,.055),(.085,.095,.11),wooddark,.006)
 else:box(c,'Rodape',(0,0,.055),(w-.12,d-.08,.11),wooddark,.011)
 box(c,'Gabinete',(0,.018,(h+.11)/2),(w,d-.06,h-.11),body,.016)
 # recessed front with door panels, only static geometry
 n=[2,3,3][k];dw=(w-.085)/n;lo=.13 if k!=1 else .38
 for i in range(n):
  x=(i-(n-1)/2)*dw;m=mirror if k==2 and i==1 else door
  box(c,'Porta',(x,-d/2+.002,(h+lo)/2),(dw-.024,.056,h-lo-.075),m,.008)
  if k==2:
   for sign in [-1,1]:box(c,'Moldura porta',(x+sign*(dw/2-.028),-d/2-.033,(h+lo)/2),(.025,.024,h-lo-.085),walnut,.003)
  if m!=mirror:handle(c,x+dw*.32,-d/2-.03,(h+lo)/2,.26,black if k==0 else brass if k==2 else walnut)
 if k==1:
  for i in range(2):
   x=(i-.5)*(w-.08)/2
   box(c,'Gaveta',(x,-d/2+.005,.252),((w-.08)/2-.018,.057,.19),ivory,.006)
   box(c,'Puxador',(x,-d/2-.046,.252),(.19,.029,.026),walnut,.005)
 if k==2:
  # mirror is a stylized material, no real-time reflections
  for x in [-w*.42,w*.42]:box(c,'Friso lateral',(x,-d/2-.032,h*.52),(.016,.016,h-.29),brass,.002)
 export(c,'guarda_roupa_'+lv,'guarda_roupa',lv,'proposta visual; footprint comercial não definido')
for k,lv in enumerate(levels):
 c=collection('SRC_Comoda_'+lv);w=[1.06,1.43,1.90][k];d=[.54,.63,.73][k];h=[.89,1.02,1.06][k];body=[warmwhite,oak,walnut][k];door=[warmwhite,ivory,graphite][k]
 bottom=.12
 if k<2:
  for x in [-w*.37,w*.37]:
   for y in [-d*.31,d*.31]:soft(c,'Pe',(x,y,.06),(.095,.095,.12),wooddark,.012)
 else:box(c,'Base recuada',(0,0,.06),(w-.12,d-.10,.12),wooddark,.010)
 box(c,'Gabinete',(0,.015,(h+bottom)/2),(w,d-.04,h-bottom),body,.017)
 box(c,'Tampo',(0,0,h-.032),(w+.036,d+.035,.063),body if k==0 else oak if k==1 else walnut,.013)
 rows=[3,4,4][k];dh=(h-bottom-.085)/rows
 for i in range(rows):
  z=bottom+.025+(i+.5)*dh
  n=2 if i==rows-1 and k>0 else 1
  for j in range(n):
   dw=(w-.085)/n;x=(j-(n-1)/2)*dw
   box(c,'Gaveta',(x,-d/2+.01,z),(dw-.017,.057,dh-.020),door,.006)
   box(c,'Puxador',(x,-d/2-.036,z),(.15 if k==0 else .22,.033,.025),black if k==0 else walnut if k==1 else brass,.005)
 export(c,'comoda_'+lv,'comoda',lv,'proposta visual; footprint comercial não definido')
# Preserve one standalone object file per variation. Scene uses real geometry copies.
demo=collection('PREVIA');cats=['cama','comoda','guarda_roupa']
for i,cat in enumerate(cats):
 for k,lv in enumerate(levels):
  c=src[cat,lv];where=Vector(((k-1)*3.25,[-3.30,.10,2.75][i],0))
  for o in c.objects:
   cp=o.copy();cp.data=o.data;demo.objects.link(cp);cp.matrix_world=Matrix.Translation(where)@o.matrix_world
for c in src.values():c.hide_render=True;c.hide_viewport=True
floor=mat('Fundo studio','E4D7C9',.85);box(demo,'Piso',(0,0,-.08),(100,100,.15),floor,0)
def light(name,loc,power,size,col):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(5,-6,10),2500,8,(1,.91,.81));light('Fill',(-5,5,9),1900,8,(.87,.94,1))
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.73,.75,.78,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def cam(name,loc):
 d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=12.6;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,-.2,.65))-o.location).to_track_quat('-Z','Y').to_euler();return o
front=cam('Frente',(5,-15,15));back=cam('Traseira',(-5,15,15))
s.camera=front;s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=False;s.render.resolution_x=1600;s.render.resolution_y=1200;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.render.filepath=str(root/'previa_frente.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Lojas1000_Quarto.blend'))
(root/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
bpy.ops.render.render(write_still=True)
s.camera=back;s.render.filepath=str(root/'previa_traseira.png');bpy.ops.render.render(write_still=True)
