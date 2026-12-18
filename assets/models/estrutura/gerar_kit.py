"""Blender 4.3+; execute: blender -b -t 8 -P gerar_kit.py"""
import bpy, math, os, json, pathlib, struct
from mathutils import Vector
from array import array
from random import Random
ROOT=pathlib.Path(__file__).resolve().parent
MODELS=ROOT/'modelos'; MODELS.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1
def rgb(h):
    vals=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in vals)
def mat(name,hex,rough=.65,metal=0,emission=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb(hex),1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb(hex),1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if emission:
        p.inputs['Emission Color'].default_value=(*rgb(hex),1);p.inputs['Emission Strength'].default_value=emission
    return m
def textured(name,base,rough,kind):
    m=mat(name,base,rough)
    n=128; rng=Random(100+kind); basecol=rgb(base)
    tex=bpy.data.images.new(name+'_albedo',width=n,height=n,alpha=False)
    tex.colorspace_settings.name='sRGB'
    # Image.pixels are scene-linear values; pack a small baked albedo texture.
    pix=array('f')
    for y in range(n):
      for x in range(n):
        u=x/n; v=y/n
        broad=.009*math.sin(2*math.pi*(u*2+v*3))+.007*math.sin(2*math.pi*(u*5-v*2))
        grain=rng.uniform(-.014,.014) if kind==0 else rng.uniform(-.006,.006)
        vein=0
        if kind==2:
          a=math.sin(2*math.pi*(u*2+v*1.3)+.95*math.sin(v*12)+.4*math.sin(u*18))
          vein=-.035*math.exp(-((a-.82)/.07)**2)+.018*math.exp(-((a-.95)/.035)**2)
        c=tuple(max(0,min(1,a+broad+grain+vein)) for a in basecol)
        pix.extend((*c,1))
    tex.pixels.foreach_set(pix);tex.update();tex.pack()
    nodes=m.node_tree.nodes; im=nodes.new('ShaderNodeTexImage');im.image=tex;im.interpolation='Linear';im.extension='REPEAT'
    m.node_tree.links.new(im.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
    return m
blue=mat('L1000_Azul','174CB0',.36); orange=mat('L1000_Laranja','F47A16',.42)
ivory=mat('L1000_Marfim','F8F5EF',.68); cap=mat('L1000_Capa','ECE9E4',.5)
grout=mat('L1000_Rejunte','A69E9A',.85); base=mat('L1000_Base','777372',.8)
lamp=mat('L1000_Luz_Difusa','FFF4DB',.28,emission=1.2)
lamp_cool=mat('L1000_Luz_Fria','EFF7FF',.3,emission=1.0)
dark=mat('L1000_Metal_Grafite','535866',.52,metal=.25)
gold=mat('L1000_LED_Quente','FFBB5C',.33,emission=.9)
wallm=[mat('L1000_Parede_Simples','EBE2D9',.82),mat('L1000_Parede_Comum','F4ECE4',.7),mat('L1000_Parede_Premium','F8EEE3',.58)]
floorm=[textured('L1000_Ceramica_Simples','D4CFCD',.67,0),textured('L1000_Ceramica_Comum','DDD3C8',.48,1),textured('L1000_Porcelanato_Premium','E6D8C6',.3,2)]
assets=[]
def coll(name):
  c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
def box(c,name,loc,dim,m,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object;o.name=name;o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    for co in list(o.users_collection):co.objects.unlink(o)
    c.objects.link(o)
    o.data.materials.append(m)
    if bevel:
      mod=o.modifiers.new('Arestas suaves','BEVEL');mod.width=bevel;mod.segments=1
      mod=o.modifiers.new('Normais ponderadas','WEIGHTED_NORMAL')
    return o
def export_asset(c,slug,category,level,footprint,bounds_note):
  bpy.ops.object.select_all(action='DESELECT')
  for o in c.objects:o.select_set(True)
  bpy.context.view_layer.objects.active=next(iter(c.objects))
  p=MODELS/(slug+'.glb')
  bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_materials='EXPORT')
  assets.append(dict(arquivo=p.name,categoria=category,nivel=level,pivot='centro da base no plano do piso (Y=0 no GLB)',ocupacao_referencia=footprint,nota=bounds_note))
  bpy.ops.object.select_all(action='DESELECT')
  return c
levels=['simples','comum','premium']
parts={}
for k,level in enumerate(levels):
  # Floor top at z=0; pivot in the middle of tile surface.
  c=coll('SRC_Piso_'+level)
  box(c,'Base_rejunte',(0,0,-.0825),(1,1,.095),grout)
  box(c,'Placa',(0,0,-.0175),(.988,.988,.035),floorm[k],.003)
  parts[k,'piso']=export_asset(c,'piso_'+level,'piso',level,'1 x 1 tile','Superfície em Y=0; espessura abaixo do piso. Albedo 128 px.')
  # Wall length x, depth y, ground z0, continuous bands both sides.
  c=coll('SRC_Parede_'+level)
  box(c,'Painel',(0,0,1.32),(1,.15,2.64),wallm[k])
  box(c,'Rodape',(0,0,.075),(1,.188,.15),orange)
  box(c,'Faixa_superior',(0,0,2.48),(1,.184,.30),blue)
  box(c,'Capa',(0,0,2.67),(1,.194,.06),cap)
  if k==2:
      box(c,'Friso_LED',(0,0,2.31),(1,.193,.034),gold)
  parts[k,'parede']=export_asset(c,'parede_'+level,'parede',level,'1 tile de comprimento','Altura visual 2,70; espessura 0,15 (guarnições até 0,194). Atravessa o eixo central; girar 90° para mudar direção.')
  # Pillar centered, vertical, base flush.
  c=coll('SRC_Pilar_'+level)
  box(c,'Coluna',(0,0,1.32),(.46,.46,2.64),wallm[k],.006)
  box(c,'Sapata',(0,0,.075),(.51,.51,.15),orange,.007)
  box(c,'Capitel_azul',(0,0,2.48),(.51,.51,.30),blue,.007)
  box(c,'Capa',(0,0,2.68),(.53,.53,.08),cap,.005)
  if k==2:box(c,'LED_coluna',(0,0,2.31),(.5,.5,.034),gold,.003)
  parts[k,'pilar']=export_asset(c,'pilar_'+level,'pilar',level,'Visual: largura 0,53 tile; colisão vem do protótipo','Altura 2,72; pivot no centro do pilar. Não define quantos tiles devem ser bloqueados.')
  # Wall fixture centered at local origin where it contacts wall; protrudes toward negative y.
  c=coll('SRC_Luminaria_'+level)
  if k<2:
      box(c,'Suporte',(0,-.035,0),(.87,.07,.12),dark if k==0 else cap,.008)
      box(c,'Difusor',(0,-.086,0),(.82,.08,.075 if k==0 else .09),lamp_cool if k==0 else lamp,.012)
  else:
      # thin linear fixture (strip, no dynamic lights)
      box(c,'Perfil',(0,-.028,0),(.95,.056,.07),blue,.004)
      box(c,'Difusor',(0,-.061,0),(.92,.025,.027),gold,.003)
  parts[k,'luminaria']=export_asset(c,'luminaria_'+level,'luminaria',level,'fixação de parede','Pivot no centro do ponto de encaixe na parede; instalar na altura desejada (não no chão). Material emissivo; nenhuma fonte de luz real embutida.')
# Assemble real exported components, keeping mesh data linked.
demo=coll('PREVIA_3_AMBIENTES')
def instance(src,where,ang=0):
  from mathutils import Matrix
  M=Matrix.Translation(Vector(where)) @ Matrix.Rotation(ang,4,'Z')
  for o in src.objects:
    d=o.copy(); d.data=o.data;demo.objects.link(d);d.matrix_world=M@o.matrix_world
def area(name,loc,target,power,size,color=(1,1,1)):
  dat=bpy.data.lights.new(name,'AREA');dat.energy=power;dat.shape='DISK';dat.size=size;dat.color=color
  o=bpy.data.objects.new(name,dat);demo.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
# camera right vector approximately (0.87,0.5,0)
centers=[(-6.3,-3.64,0),(0,0,0),(6.3,3.64,0)]
for k,(cx,cy,cz) in enumerate(centers):
  def put(cat,x,y,z=0,a=0):instance(parts[k,cat],(cx+x,cy+y,cz+z),a)
  for ix in range(5):
    for iy in range(4):put('piso',ix-2,iy-1.5)
  for x in range(5):put('parede',x-2,1.93)
  for j in range(4):put('parede',-2.43,j-1.5,0,math.pi/2)
  for x,y in [(-2.43,-1.95),(-2.43,1.93),(2.43,1.93),(1.87,-1.35)]:
    put('pilar',x,y)
  for x in (-1.3,1.2):
    if k<2:put('luminaria',x,1.84,2.23)
    else:put('luminaria',x,1.84,2.22)
  # Rendering-only illumination for a neutral studio product preview.
  if k==2:
    area('PREVIEW_LedWarm_'+str(k),(cx,cy+1.45,2.38),(cx,cy+.5,.1),45,2.5,(1,.72,.42))
# hide the original source modules in the preview; can unhide to edit
for c in parts.values():
  c.hide_render=True;c.hide_viewport=True
studio=mat('Preview_Fundo','F4E5D6',.82)
box(demo,'PREVIEW_Ground',(0,0,-.2),(200,200,.1),studio)
# Camera elevated isometric-like; horizontal row aligned to view.
bpy.ops.object.camera_add(location=(15,-26,22))
cam=bpy.context.object;cam.name='PREVIEW_Camera';cam.rotation_euler=(Vector((0,0,1.05))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=23.9;scene.camera=cam
area('PREVIEW_Key',(-3,-10,16),(0,0,0),2400,14,(1,.92,.82))
area('PREVIEW_Fill',(8,7,13),(0,0,0),1800,15,(.83,.91,1))
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.7,.73,.78,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.65
scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False;scene.cycles.device='CPU'
scene.render.resolution_x=1800;scene.render.resolution_y=680;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'; scene.view_settings.look='AgX - Medium High Contrast';scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(ROOT/'previa_3d.png')
# Save full editable project with images packed, with the preview visible by default.
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Lojas1000_Estrutura.blend'))
(ROOT/'manifesto.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2),encoding='utf-8')
bpy.ops.render.render(write_still=True)
