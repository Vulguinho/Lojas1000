"""Blender 4.3+: blender -b -t 8 -P gerar_kit.py"""
import bpy, math, pathlib, json, sys
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from normalizar_nomes import normalize
from array import array
from mathutils import Vector, Matrix
root=pathlib.Path(__file__).resolve().parent; models=root/'modelos';models.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.unit_settings.system='METRIC'
def rgb(h):
 v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def mat(name,h,rough=.6,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb(h),1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb(h),1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
cream=mat('L1000_Creme','DDD1BE',.58);inner=mat('L1000_Interior_marfim','EFE9DD',.64);edge=mat('L1000_Aresta_creme','BCAC98',.62)
silver=mat('L1000_Metal_cinza','92979C',.35,.43);silverlight=mat('L1000_Metal_claro','C3C4C2',.43,.3)
gray=mat('L1000_Grafite','35393E',.37,.12);black=mat('L1000_Preto','1B2026',.44,.08);vent=mat('L1000_Ventilacao','101316',.8);silverrim=mat('L1000_Fino_metal','C6C8CC',.3,.52)
blue=mat('L1000_Azul','174CB0',.5);orange=mat('L1000_Laranja','F47A16',.46)
led=mat('L1000_LED','6FADE2',.42);glass=mat('L1000_Display_vidro','203A45',.28,.06)
# Bake an original neutral, dark blue reflective screen; no commercial logo or media.
im=bpy.data.images.new('L1000_display_neutro',width=256,height=144,alpha=False)
im.colorspace_settings.name='sRGB'; pix=array('f')
for yy in range(144):
 for xx in range(256):
  u=xx/255;v=yy/143; t=.25+.55*v+.20*u
  # broad diagonal reflection; soft blue-gray sweep, not a logo
  stripe=1 if u+v>1.10 and u+v<1.50 else 0
  smooth=max(0,1-abs(u+v-1.3)/.38)*.035
  c=(.014+.024*t+smooth,.042+.055*t+smooth,.069+.075*t+smooth)
  pix.extend((*c,1))
im.pixels.foreach_set(pix);im.update();im.pack()
n=glass.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;glass.node_tree.links.new(n.outputs['Color'],glass.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def coll(name):
 c=bpy.data.collections.new(name);s.collection.children.link(c);return c
def box(c,name,loc,dim,material,bevel=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 for co in list(o.users_collection):co.objects.unlink(o)
 c.objects.link(o);o.data.materials.append(material)
 if bevel:
  b=o.modifiers.new('Arestas','BEVEL');b.width=bevel;b.segments=1
  b=o.modifiers.new('Normais','WEIGHTED_NORMAL')
 return o
def screen(c,w,h,z,y):
 vs=[(-w/2,y,z-h/2),(w/2,y,z-h/2),(w/2,y,z+h/2),(-w/2,y,z+h/2)]
 me=bpy.data.meshes.new('TelaUV');me.from_pydata(vs,[],[(0,1,2,3)]);me.update()
 uv=me.uv_layers.new(name='UVMap')
 for i,p in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=p
 o=bpy.data.objects.new('screen_surface',me);c.objects.link(o);o.data.materials.append(glass)
 return o
def empty(c,name,loc):
 o=bpy.data.objects.new(name,None);c.objects.link(o);o.location=loc;o.empty_display_type='PLAIN_AXES';o.empty_display_size=.035;return o
# Model in canonical front -Y (Blender); rotate to +X before export, which remains +X in glTF.
R=Matrix.Rotation(math.pi/2,4,'Z')
def rotate(c):
 bpy.context.view_layer.update()
 for o in c.objects:o.matrix_world=R@o.matrix_world
assets=[]; parts={}
def exp(c,slug,category,level,slots=None):
 rotate(c)
 bpy.ops.object.select_all(action='DESELECT')
 for o in c.objects:o.select_set(True)
 bpy.context.view_layer.objects.active=next(o for o in c.objects if o.type=='MESH')
 bpy.ops.export_scene.gltf(filepath=str(models/(slug+'.glb')),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_materials='EXPORT')
 normalize(models/(slug+'.glb'))
 bpy.ops.object.select_all(action='DESELECT')
 assets.append({'arquivo':slug+'.glb','categoria':category,'nivel':level,'frente_glb':'+X','pivot':'centro da base Y=0','slots_glb':slots or []})
 return c
levels=['simples','comum','premium']
# Shelves 1×2; visual footprint 0.90 x 1.94; preserve 3 story construction on common as requested.
for k,lv in enumerate(levels):
 c=coll('SRC_Expositor_'+lv); slots=[]
 if k<2:
  body=cream if k==0 else silver;face=inner if k==0 else silverlight;trim=edge if k==0 else gray
  box(c,'Base',(0,0,.065),(1.94,.9,.13),body,.012)
  # rear panel, separate sides; clean visible rear in 360°
  box(c,'Painel_traseiro',(0,.401,.93),(1.82,.075,1.60),face,.004)
  for sign in (-1,1):
   box(c,'Lateral_'+str(sign),(sign*.915,0,.955),(.11,.9,1.69),body,.012)
   box(c,'Borda_frontal_'+str(sign),(sign*.915,-.458,.95),(.025,.028,1.66),trim,.004)
  box(c,'Tampo',(0,0,1.758),(1.94,.9,.084),body,.01)
  if k==1:
   box(c,'Acabamento_grafite_topo',(0,-.458,1.755),(1.81,.025,.036),gray,.004)
  for i,z in enumerate([.14,.68,1.22]):
   box(c,'Prateleira_'+str(i),(0,-.003,z-.0225),(1.72,.83,.045),face,.008)
   box(c,'Friso_'+str(i),(0,-.427,z-.0225),(1.72,.025,.035),trim,.003)
   xs=[-.43,.43] if k==0 or i==1 else [0]
   for x in xs:
    loc=(x,-.095,z); name='slot_%02d'%len(slots)
    empty(c,name,loc);slots.append({'name':name,'position':[round(-loc[1],4),z,round(-loc[0],4)]})
  for x in [-.78,.78]:
   for y in [-.31,.31]:box(c,'Pe',(x,y,.025),(.17,.15,.05),black,.007)
 else:
  box(c,'Base_premium',(0,0,.145),(1.94,.9,.29),gray,.035)
  box(c,'Friso_metal',(0,0,.269),(1.948,.908,.028),silverrim,.009)
  box(c,'Tampo_premium',(0,0,.29),(1.914,.874,.036),gray,.01)
  for x in [-.78,.78]:
   for y in [-.31,.31]:box(c,'Pe',(x,y,.025),(.16,.13,.05),black,.009)
  empty(c,'slot_00',(0,-.095,.308));slots=[{'name':'slot_00','position':[.095,.308,0]}]
 parts[k,'rack']=exp(c,'expositor_tv_'+lv,'expositor',lv,slots)
 # TVs: independent product meshes, pivot on feet, screen forward +X.
 c=coll('SRC_TV_'+lv)
 w=[.70,.80,1.71][k]; panelh=[.402,.430,.965][k]; b=[.042,.028,.025][k];dep=[.095,.064,.058][k];foot=[.04,.035,.095][k];z=foot+panelh/2
 frame=cream if k==0 else black
 # body and layered bezel, subtle bezels front
 box(c,'Carcaca',(0,0,z),(w,dep,panelh),frame,.015 if k==0 else .007)
 box(c,'Rebaixo_vidro',(0,-dep/2-.008,z),(w-2*b,.018,panelh-2*b),black,.005)
 screen(c,w-2*b-.014,panelh-2*b-.012,z,-dep/2-.018)
 # rear raised center electronics pack and vent (no protruding cables).
 box(c,'Painel_eletronico',(0,dep/2+.018,z-.035),(w*.73,.038,panelh*.63),black,.008)
 for i in range(6 if k<2 else 9):
  x=(i-(5 if k<2 else 8)/2)*w*.055
  box(c,'Vent_'+str(i),(x,dep/2+.038,z+panelh*.12),(w*.035,.005,.014 if k<2 else .021),vent)
 box(c,'Portas_conexao',(w*.21,dep/2+.039,z-panelh*.16),(w*.13,.006,.032 if k<2 else .046),vent,.002)
 # two feet with slender supports, stable and visible from the front and back.
 for sign in [-1,1]:
  x=w*.32*sign
  box(c,'Pe_'+str(sign),(x,0,.011),(w*.125,dep*2.4,.022),black,.004)
  box(c,'Suporte_'+str(sign),(x,dep*.04,foot*.6),(w*.045,dep*.55,foot*.86),silverrim if k==2 else black,.003)
 box(c,'LED_estado',(w*.39,-dep/2-.011,z-panelh/2+b*.45),(.015,.006,.007),led,.001)
 parts[k,'tv']=exp(c,'televisor_'+lv,'produto',lv)
# Render real models in complete showroom combinations. Meshes linked, not combined with game assets.
demo=coll('PREVIA_MONTAGENS')
def inst(src,where):
 M=Matrix.Translation(Vector(where))
 for o in src.objects:
  if o.type!='MESH':continue
  d=o.copy();d.data=o.data;demo.objects.link(d);d.matrix_world=M@o.matrix_world
# View front (+X in Blender) from slightly off axis; image-right vector along +Y-ish.
centers=[(-1.05,-2.95,0),(0,0,0),(1.05,2.95,0)]
for k,where in enumerate(centers):
 inst(parts[k,'rack'],where)
 data=next(a for a in assets if a['arquivo']=='expositor_tv_'+levels[k]+'.glb')
 for sl in data['slots_glb']:
  x,y,z=sl['position'];inst(parts[k,'tv'],(where[0]+x,where[1]-z,y))
for c in parts.values():c.hide_render=True;c.hide_viewport=True
studio=mat('Fundo','F3E7D8',.83);box(demo,'Piso_preview',(0,0,-.08),(100,100,.15),studio)
def light(n,loc,energy,size,color):
 d=bpy.data.lights.new(n,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(n,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.7))-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(6,-5,9),1400,7,(1,.91,.79));light('Fill',(-4,4,8),1200,8,(.83,.91,1))
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.75,.78,.8,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def camera(name,loc,target):
 d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=10.6;o=bpy.data.objects.new(name,d);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o
front=camera('PREVIEW_Frente',(10,-3.55,5.7),(0,0,.86))
back=camera('PREVIEW_Traseira',(-10,3.55,5.7),(0,0,.86))
# front direction +X; behind view demonstrates rear panels and independent TV geometry in same scene.
s.camera=front;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False;s.cycles.device='CPU'
s.render.resolution_x=1600;s.render.resolution_y=650;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.render.filepath=str(root/'previa_frente.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Lojas1000_TVs.blend'))
(root/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
bpy.ops.render.render(write_still=True)
s.camera=back;s.render.filepath=str(root/'previa_traseira.png');bpy.ops.render.render(write_still=True)
