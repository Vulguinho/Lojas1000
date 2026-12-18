"""Lojas 1000 | Blender 4.3 | Kit 08, rigs rígidos modulares com clips GLB."""
import bpy,math,pathlib,json,struct
from mathutils import Vector,Matrix
root=pathlib.Path(__file__).resolve().parent;models=root/'modelos';models.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.unit_settings.system='METRIC';s.render.fps=24
def rgb(h):
 v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def mat(n,h,r=.75):
 m=bpy.data.materials.new(n);m.diffuse_color=(*rgb(h),1);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*rgb(h),1);p.inputs['Roughness'].default_value=r;return m
def collection(n):
 c=bpy.data.collections.new(n);s.collection.children.link(c);return c
def link(o,c,n,m):
 o.name=n
 for co in list(o.users_collection):co.objects.unlink(o)
 c.objects.link(o);o.data.materials.append(m);return o
def box(c,n,loc,dim,m,b=.012,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 link(o,c,n,m)
 if b:
  md=o.modifiers.new('Bisel','BEVEL');md.width=b;md.segments=2
  o.modifiers.new('Normais','WEIGHTED_NORMAL')
 return o
def ell(c,n,loc,dim,m,seg=12,rings=8,rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc);o=bpy.context.object;o.scale=[v/2 for v in dim];bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 link(o,c,n,m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def tube(c,n,points,r,m):
 cr=bpy.data.curves.new(n,'CURVE');cr.dimensions='3D';cr.resolution_u=1;cr.bevel_depth=r;cr.bevel_resolution=1
 sp=cr.splines.new('POLY');sp.points.add(len(points)-1)
 for p,co in zip(sp.points,points):p.co=(*co,1)
 o=bpy.data.objects.new(n,cr);c.objects.link(o);o.data.materials.append(m)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH')
 return o
def empty(c,n,loc,parent=None):
 o=bpy.data.objects.new(n,None);c.objects.link(o);o.empty_display_type='PLAIN_AXES';o.empty_display_size=.025;o.location=loc
 bpy.context.view_layer.update()
 if parent:attach(o,parent)
 return o
def attach(o,p):
 bpy.context.view_layer.update();M=o.matrix_world.copy();o.parent=p;o.matrix_parent_inverse=Matrix.Identity(4);o.matrix_world=M
def merge_parts(c,p,objs,prefix):
 # combine geometry by material *per joint*, not across joint boundaries
 groups={}
 for o in objs:
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  for md in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=md.name)
  groups.setdefault(o.data.materials[0].name,[]).append(o)
 for i,(m,os) in enumerate(groups.items()):
  bpy.ops.object.select_all(action='DESELECT')
  for o in os:o.select_set(True)
  bpy.context.view_layer.objects.active=os[0]
  if len(os)>1:bpy.ops.object.join()
  o=bpy.context.object;o.name=prefix+'_'+str(i);attach(o,p)
def normalize(p,prefix):
 b=p.read_bytes();l=struct.unpack_from('<I',b,12)[0];doc=json.loads(b[20:20+l]);tail=b[20+l:]
 for arr in ['nodes','materials','animations']:
  for n in doc.get(arr,[]):
   name=n.get('name','')
   if name.startswith(prefix+'__'):n['name']=name[len(prefix)+2:]
 j=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*((-len(j))%4);p.write_bytes(struct.pack('<4sIII4s',b'glTF',2,20+len(j)+len(tail),len(j),b'JSON')+j+tail)
# +Z glTF front = -Y Blender. Palette + hair style independent of role.
presets=[
 ('sr_lima_3d','gerente','B8753F','252222','lima','85BAEF','303239',False,False,False,True),
 ('funcionaria_limpeza','limpeza','956449','262223','coque','2863A0','353945',False,False,False,False),
]
assets=[];sources=[]
# role palette names remain identical inside each GLB; clone material per actor if recoloring.
for slug,role,skincol,haircol,style,shirtcol,pantscol,glasses,beard,child,old in presets:
 c=collection('SRC_'+slug);pre=slug+'__';scale=.70 if child else 1.0
 ms={n:mat(pre+n,h) for n,h in dict(skin=skincol,hair=haircol,shirt=shirtcol,pants=pantscol,shoe='29272A',accent='ED927E' if role=='caixa' else '263F66',eye_white='F7EBDD',iris='382A27',outline='3A2523',metal='B8ADA0',accessory='26252B',stubble='78513C',lid=skincol).items()}
 # draw in common proportions, scale entire exported root for children (actual child rig proportions below).
 nodes={}
 def E(n,p,loc):
  o=empty(c,pre+n,loc,p);nodes[n]=o;return o
 rt=E('character_root',None,(0,0,0));motion=E('motion_root',rt,(0,0,0))
 hips=E('hips',motion,(0,0,.40));tr=E('torso',hips,(0,0,.48));head=E('head_socket',tr,(0,0,.795))
 hair=E('hair_socket',head,(0,0,.795));acc=E('accessory_socket',head,(0,0,.795))
 # slightly exaggerated cartoon silhouette.
 def B(name,loc,dim,m,b=.012,rot=None):return box(c,name,loc,dim,ms[m],b,rot)
 def S(name,loc,dim,m,seg=12,rings=8,rot=None):return ell(c,name,loc,dim,ms[m],seg,rings,rot)
 def T(name,points,r,m):return tube(c,name,points,r,ms[m])
 def group(node,name,fn):
  before=set(c.objects);fn();parts=[o for o in c.objects if o not in before and o.type=='MESH'];merge_parts(c,node,parts,pre+name)
 def torso():
  B('Shirt',(0,0,.615),(.285,.205,.31),'shirt',.048)
  B('Hip',(0,0,.43),(.263,.187,.13),'pants',.025)
  if role in ['vendedor','caixa','auxiliar','gerente','limpeza']:
   B('Cinto',(0,0,.475),(.278,.21,.037),'shoe',.007)
   B('Fivela',(0,-.111,.475),(.060,.020,.030),'metal',.004)
   for sign in [-1,1]:
    B('Gola',(sign*.046,-.095,.747),(.070,.035,.063),'accent' if role=='caixa' else 'shirt',.008,rot=(0,sign*.35,0))
   if role=='vendedor':
    B('No gravata',(0,-.124,.720),(.050,.021,.048),'accent',.004,rot=(0,.39,0))
    B('Gravata',(0,-.124,.626),(.046,.024,.150),'accent',.006)
    B('Ponta gravata',(0,-.123,.553),(.043,.022,.043),'accent',.004,rot=(0,.785,0))
   elif role=='gerente':
    B('Carcela',(0,-.115,.67),(.023,.02,.13),'shirt',.003)
    for z in (.62,.67,.72):B('Botao',(0,-.129,z),(.012,.012,.012),'metal',.003)
    B('Bolso',(.087,-.118,.66),(.072,.022,.074),'shirt',.004)
   else:
    B('Carcela',(0,-.115,.692),(.023,.02,.085),'accent',.003)
   if role!='gerente':B('Cracha',(.082,-.116,.696),(.054,.018,.027),'metal',.004)
  else:
   B('Gola casual',(0,-.099,.742),(.112,.025,.025),'shirt',.006)
  S('Pescoco',(0,0,.789),(.11,.12,.10),'skin',12,8)
 group(tr,'outfit_torso',torso)
 for sign,side in [(-1,'R'),(1,'L')]:
  x=sign*.094
  thigh=E('thigh_'+side,hips,(x,0,.432));shin=E('shin_'+side,thigh,(x,0,.235));foot=E('foot_'+side,shin,(x,0,.075))
  group(thigh,'pants_thigh_'+side,lambda:B('Coxa',(x,0,.338),(.124,.143,.214),'pants',.028))
  group(shin,'pants_shin_'+side,lambda:B('Canela',(x,0,.155),(.113,.132,.186),'pants',.024))
  def shoe():
   B('Sapato',(x,-.025,.048),(.142,.208,.096),'shoe',.030)
   if role in ['cliente','crianca']:B('Sola',(x,-.025,.018),(.144,.204,.036),'metal',.008)
  group(foot,'shoe_'+side,shoe)
  sx=sign*.187;shoulder=E('upper_arm_'+side,tr,(sx,0,.729));elbow=E('forearm_'+side,shoulder,(sign*.207,0,.556));hand=E('hand_'+side,elbow,(sign*.218,0,.413))
  group(shoulder,'sleeve_upper_'+side,lambda:B('Manga',(sign*.193,0,.643),(.105,.126,.184),'shirt',.037,rot=(0,sign*.10,0)))
  def fore():
   if role in ('vendedor','gerente'):
    B('Manga longa',(sign*.213,0,.485),(.091,.109,.162),'shirt',.026,rot=(0,sign*.07,0))
    B('Punho',(sign*.218,0,.419),(.096,.113,.031),'shirt',.008)
   else:
    if role=='caixa':B('Friso manga',(sign*.203,0,.561),(.104,.127,.031),'accent',.009)
    S('Antebraco',(sign*.214,0,.484),(.084,.092,.164),'skin',12,8)
  group(elbow,'forearm_mesh_'+side,fore)
  def hands():
   S('Mao',(sign*.218,-.006,.399),(.095,.089,.119),'skin')
   S('Polegar',(sign*.181,-.037,.416),(.038,.047,.064),'skin',8,6)
  group(hand,'hand_mesh_'+side,hands)
 # head proportions slightly broader for child; all children use own scaled root, not additional runtime scale.
 hw=.355 if role=='gerente' else .326;hh=.354 if role=='gerente' else .333;hc=.962
 def face():
  S('Cabeca',(0,0,hc),(hw,.276,hh),'skin',16,12)
  for sign in [-1,1]:
   S('Orelha',(sign*hw*.49,-.001,hc-.012),(.077,.073,.101),'skin',12,8)
   S('Olho',(sign*.073 if role=='gerente' else sign*.064,-.117,hc+.018),(.09,.055,.066) if role=='gerente' else (.085,.053,.092),'eye_white',12,8)
   S('Iris',(sign*.071 if role=='gerente' else sign*.059,-.143,hc+.016),(.033,.019,.037) if role=='gerente' else (.039,.019,.053),'iris',12,8)
   if role=='gerente':
    S('Palpebra',(sign*.073,-.139,hc+.044),(.101,.046,.045),'skin',12,8)
    T('Prega inferior',[(sign*.025,-.137,hc-.014),(sign*.073,-.151,hc-.022),(sign*.121,-.132,hc-.011)],.005,'outline')
   else:S('Brilho',(sign*.059-.009,-.154,hc+.028),(.014,.007,.016),'eye_white',8,6)
   T('Sobrancelha',[(sign*.021,-.131,hc+.077),(sign*.052,-.142,hc+.092),(sign*.088,-.132,hc+.088),(sign*.108,-.119,hc+.076)],.010,'hair')
  S('Nariz',(0,-.145,hc-.026),(.105,.095,.076) if role=='gerente' else (.058,.071,.060),'skin',12,8)
  if role=='gerente':
   # shallow stubble on lower cheeks/chin and philtrum, not a full beard
   S('Queixo barba rala',(0,-.049,hc-.105),(.276,.195,.145),'skin',16,12)
   for i in range(100):
    x=((i*37)%101/100-.5)*.245;z=hc-.139+((i*61)%103)/103*.083
    rr=(x/.145)**2+((z-(hc-.095))/.09)**2
    if rr<.88 and not (abs(x)<.067 and abs(z-(hc-.089))<.015):
     y=-.049-.097*math.sqrt(max(.05,1-rr))-.002
     S('Ponto barba',(x,y,z),(.007,.006,.007),'stubble',6,4)
   T('Boca',[(-.073,-.133,hc-.100),(-.032,-.154,hc-.084),(0,-.157,hc-.082),(.035,-.151,hc-.084),(.073,-.133,hc-.100)],.008,'outline')
   for sign in [-1,1]:
    T('Sulco da bochecha',[(sign*.07,-.145,hc-.04),(sign*.104,-.142,hc-.064),(sign*.129,-.118,hc-.10)],.006,'outline')
  else:T('Sorriso',[(-.049,-.116,hc-.074),(-.028,-.132,hc-.083),(0,-.137,hc-.089),(.027,-.132,hc-.083),(.05,-.116,hc-.072)],.006,'outline')
  if old:
   for i in range(2):T('Expressao',[(-.064,-.108,hc+.105+i*.022),(0,-.123,hc+.111+i*.022),(.064,-.108,hc+.105+i*.022)],.004,'outline')
 group(head,'face',face)
 def coiffure():
  if style=='lima':
   # low dark receding curls; broad forehead and no white hair
   for j in range(4):
    for i in range(7):
     x=(i-3)*.043;y=-.029+j*.047;z=hc+.151-.014*abs(i-3)-.003*j
     if j>0 or abs(i-3)>1:S('Cacho curto',(x,y,z),(.065,.066,.055),'hair',8,6)
   for sign in [-1,1]:
    for j in range(4):S('Lateral curta',(sign*.151,.032,hc+.115-j*.042),(.064,.145,.064),'hair',8,6)
   S('Parte traseira',(0,.091,hc+.069),(.29,.127,.22),'hair',12,8)
  elif style=='recuado':
   for sign in [-1,1]:S('Lateral cabelo',(sign*.117,.035,hc+.070),(.106,.24,.19),'hair',12,8)
   S('Cabelo atras',(0,.077,hc+.096),(.28,.15,.19),'hair',12,8)
  else:
   S('Massa cabelo',(0,.027,hc+.102),(.337,.270,.212),'hair',16,10)
   if style in ['curto','crespo','coque']:
    # controlled cluster count, rounded silhouette recognizable at camera distance
    for j in range(3):
     for i in range(5):
      x=(i-2)*.056;y=-.069+j*.052
      z=hc+.167-.020*abs(i-2)-.004*j
      S('Cacho',(x,y,z),(.082,.084,.083),'hair',8,6)
    if style=='crespo':
     for sign in [-1,1]:
      for j in range(3):S('Volumes laterais',(sign*(.154-.01*j),.02,hc+.02+j*.061),(.095,.15,.108),'hair',8,6)
    if style=='coque':S('Coque',(0,.113,hc+.198),(.215,.20,.203),'hair',12,8)
   elif style=='longo':
    for sign in [-1,1]:
     S('Mecha',(sign*.142,.043,hc-.011),(.112,.20,.31),'hair',12,8,rot=(0,sign*.09,0))
     S('Mecha baixa',(sign*.13,.083,hc-.126),(.12,.16,.145),'hair',12,8)
    S('Franja',(-.065,-.092,hc+.135),(.205,.105,.119),'hair',12,8,rot=(0,-.28,0))
 group(hair,'hair',coiffure)
 def accessories():
  if beard:
   # subtle lower face beard patch, avoid covering mouth
   for sign in [-1,1]:S('Barba lateral',(sign*.095,-.066,hc-.072),(.104,.109,.121),'hair',12,8)
   S('Barba queixo',(0,-.062,hc-.129),(.182,.125,.075),'hair',12,8)
  if glasses:
   for sign in [-1,1]:
    xx=sign*.064;y=-.158;zz=hc+.020
    if slug=='cliente_vip':S('Lente escura',(xx,y-.012,zz),(.097,.021,.087),'accessory',12,8)
    T('Armacao',[(xx-.049,y,zz-.046),(xx+.049,y,zz-.046),(xx+.052,y,zz+.046),(xx-.052,y,zz+.046),(xx-.049,y,zz-.046)],.007,'accessory')
    T('Haste',[(xx+sign*.05,y,zz+.022),(sign*.154,-.015,zz+.022)],.006,'accessory')
   T('Ponte',[(-.014,-.16,hc+.032),(.014,-.16,hc+.032)],.007,'accessory')
 group(acc,'accessories',accessories)
 # actual child scale is applied at root; head slightly more generous to read as child.
 widthscale={'vendedor_02':.94,'vendedor_03':1.10,'caixa_01':.95,'caixa_02':1.06,'cliente_01':.94,'cliente_02':1.06,'cliente_idoso':1.02,'cliente_vip':.97,'crianca_02':.95}.get(slug,1.0)
 heightscale={'vendedor_01':1.02,'vendedor_02':.97,'vendedor_03':.99,'caixa_01':.99,'cliente_01':1.02,'cliente_02':.98,'cliente_idoso':.96,'crianca_02':.96}.get(slug,1.0)
 rt.scale=(scale*widthscale,scale,scale*heightscale)
 # clips are joint rotations, no root translation beyond small vertical bob; runtime controls navigation.
 def add_clip(name,clip_frames,channels):
  for node_name,axis,vals in channels:
   o=nodes[node_name]
   o.animation_data_create()
   for f,v in zip(clip_frames,vals):
    if axis=='zloc':o.location.z=v;o.keyframe_insert(data_path='location',index=2,frame=f,group=name)
    else:o.rotation_euler[axis]=math.radians(v);o.keyframe_insert(data_path='rotation_euler',index=axis,frame=f,group=name)
   action=o.animation_data.action;action.name=pre+name+'_'+node_name
   for fc in action.fcurves:
    for kp in fc.keyframe_points:kp.interpolation='LINEAR'
   o.animation_data.action=None
   trk=o.animation_data.nla_tracks.new();trk.name=name
   st=trk.strips.new(name,int(clip_frames[0]),action);st.name=name;st.blend_type='REPLACE';st.extrapolation='NOTHING'
   if axis=='zloc':o.location.z=0
   else:o.rotation_euler[axis]=0
 add_clip('idle',[1,13,25],[('motion_root','zloc',[0,.012,0]),('head_socket',1,[0,3,0])])
 ch=[('motion_root','zloc',[0,.017,0,.017,0])]
 for side,sign in [('L',1),('R',-1)]:
  ch.extend([('thigh_'+side,0,[sign*25,0,-sign*25,0,sign*25]),('shin_'+side,0,[0,-15,0,-15,0]),('upper_arm_'+side,0,[-sign*22,0,sign*22,0,-sign*22]),('forearm_'+side,0,[-6,-10,-6,-10,-6])])
 add_clip('walk',[1,7,13,19,25],ch)
 s.frame_start=1;s.frame_end=25;s.frame_set(1)
 # Export each hierarchy with same canonical joint names; animations are packed via NLA tracks.
 bpy.ops.object.select_all(action='DESELECT')
 for o in c.objects:o.select_set(True)
 bpy.context.view_layer.objects.active=rt
 p=models/(slug+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_optimize_animation_size=True)
 normalize(p,slug)
 bpy.ops.object.select_all(action='DESELECT')
 for o in nodes.values():
  if o.animation_data:
   for track in o.animation_data.nla_tracks:track.mute=True
   o.rotation_euler=(0,0,0)
 motion.location.z=0
 bpy.context.view_layer.update()
 assets.append(dict(arquivo=slug+'.glb',categoria=role,frente_glb='+Z',pivot='centro base Y=0',rig='rígido hierárquico',escala_raiz=scale,crianca=child,escala_corpo=[widthscale,1.0,heightscale],cabelo=style,paleta=dict(skin=skincol,hair=haircol,shirt=shirtcol,pants=pantscol)))
 sources.append(c)
# render copies of rest pose with no joint transforms carried over unexpectedly
demo=collection('PREVIA')
for i,c in enumerate(sources):
 where=Vector(((i-.5)*.95,0,0))
 for o in c.objects:
  if o.type!='MESH':continue
  cp=o.copy();cp.data=o.data;cp.parent=None;cp.animation_data_clear();demo.objects.link(cp);cp.matrix_world=Matrix.Translation(where)@o.matrix_world
for c in sources:c.hide_render=True;c.hide_viewport=True
floor=mat('Fundo','E4D7C9',.85);box(demo,'Piso',(0,0,-.055),(100,100,.10),floor,0)
def light(name,loc,power,size,col):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(3,-5,8),1300,6,(1,.92,.84));light('Fill',(-4,4,7),1050,6,(.88,.94,1))
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.74,.76,.79,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.75
def cam(name,loc):
 d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=2.55;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.56))-o.location).to_track_quat('-Z','Y').to_euler();return o
front=cam('Frente',(1.3,-10,4.0));back=cam('Traseira',(-1.3,10,4.0))
s.camera=front;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.render.resolution_x=1000;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.render.filepath=str(root/'previa_frente.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Lojas1000_Personagens.blend'))
(root/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
bpy.ops.render.render(write_still=True)
s.camera=back;s.render.filepath=str(root/'previa_traseira.png');bpy.ops.render.render(write_still=True)
