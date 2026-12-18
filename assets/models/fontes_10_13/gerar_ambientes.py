"""Lojas 1000 — Kits 10–13; modelos originais em GLB, Blender 4.3.
Cada modelo é independente, origem central. Nada modifica o jogo."""
import bpy, math, json, pathlib, struct
from mathutils import Vector,Matrix
P=pathlib.Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.unit_settings.system='METRIC'
def rgb(h):
 a=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in a)
def mat(n,h,r=.55,metal=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*rgb(h),1);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*rgb(h),1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=metal;return m
M={k:mat(k,h,r,met) for k,h,r,met in [
 ('azul','174CB0',.43,0),('marinho','102A55',.5,0),('laranja','F47A16',.45,0),('branco','F8F5EF',.46,0),('cinza','B9C2C7',.5,0),('grafite','303239',.58,0),('preto','1A2228',.58,0),('inox','B9C8CD',.32,.5),('madeira','BB8655',.7,0),('nogueira','75513A',.65,0),('tecido','748DA0',.8,0),('tecido_claro','C8C0A9',.8,0),('vidro','7FA7BA',.28,.2),('tela','244158',.4,0),('agua','5B9DE4',.3,0),('vermelho','D83B36',.45,0),('verde','3D8C57',.75,0),('folha','74B95A',.8,0),('terra','62442D',.9,0),('terracota','BF7651',.72,0),('dourado','C5A25A',.33,.5),('papel','FFF4D7',.8,0),('papelao','C48D56',.75,0),('asfalto','5A6067',.9,0),('concreto','D5D1C5',.9,0),('amarelo','F9C752',.55,0)]}
assets=[]; groups={}; kit=None; c=None
def begin(k,n):
 global kit,c
 kit=k;c=bpy.data.collections.new(n);s.collection.children.link(c)
def link(o,n,m):
 o.name=n
 for co in list(o.users_collection):co.objects.unlink(o)
 c.objects.link(o);o.data.materials.append(M[m]);return o
def B(n,p,d,m,b=.012,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 link(o,n,m)
 if b:
  md=o.modifiers.new('Bisel','BEVEL');md.width=b;md.segments=1
  o.modifiers.new('Normais','WEIGHTED_NORMAL')
 return o
def C(n,p,r,h,m,axis='z',v=16):
 bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=h,location=p,rotation=(math.pi/2,0,0) if axis=='y' else ((0,math.pi/2,0) if axis=='x' else (0,0,0)));return link(bpy.context.object,n,m)
def E(n,p,d,m,rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=p);o=bpy.context.object;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 link(o,n,m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def rod(n,a,b,r,m):
 a,b=Vector(a),Vector(b);o=C(n,(a+b)/2,r,(a-b).length,m);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def T(n,txt,p,size,m,align='CENTER'):
 cu=bpy.data.curves.new(n,'FONT');cu.body=txt;cu.size=size;cu.align_x=align;cu.align_y='CENTER';cu.extrude=.001;cu.space_character=1.05
 o=bpy.data.objects.new(n,cu);c.objects.link(o);o.location=p;o.rotation_euler=(math.pi/2,0,0);o.data.materials.append(M[m])
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');return o
def finish(n,cat,lv=None,pivot='chao',note='',preview=True):
 bpy.context.view_layer.update()
 for o in list(c.objects):
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  for md in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=md.name)
 bpy.context.view_layer.update()
 if pivot=='chao':
  z=min((o.matrix_world@v.co).z for o in c.objects for v in o.data.vertices)
  for o in c.objects:o.location.z-=z
 bpy.context.view_layer.update()
 gr={}
 for o in c.objects:gr.setdefault(o.data.materials[0].name,[]).append(o)
 for i,obs in enumerate(gr.values()):
  bpy.ops.object.select_all(action='DESELECT')
  for o in obs:o.select_set(True)
  bpy.context.view_layer.objects.active=obs[0]
  if len(obs)>1:bpy.ops.object.join()
  bpy.context.object.name=n+'_'+str(i)
 bpy.ops.object.select_all(action='DESELECT')
 for o in c.objects:o.select_set(True)
 bpy.context.view_layer.objects.active=next(iter(c.objects))
 d=P/kit/'modelos';d.mkdir(parents=True,exist_ok=True);p=d/(n+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',use_selection=True,export_yup=True,export_animations=False)
 bpy.context.view_layer.update()
 vs=[o.matrix_world@v.co for o in c.objects for v in o.data.vertices];lo=[min(v[i] for v in vs) for i in range(3)];hi=[max(v[i] for v in vs) for i in range(3)]
 b=p.read_bytes();doc=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
 tris=sum(doc['accessors'][pr['indices']]['count']//3 for mesh in doc['meshes'] for pr in mesh['primitives'])
 assert tris>0 and all(math.isfinite(x) for x in lo+hi)
 if pivot=='chao':assert abs(lo[2])<.001
 assets.append(dict(kit=kit,arquivo='modelos/'+p.name,categoria=cat,nivel=lv,pivot=pivot,frente_glb='+Z',dimensoes_XYZ=[round(hi[i]-lo[i],3) for i in (0,2,1)],triangulos=tris,bytes=len(b),nota=note))
 groups.setdefault(kit,[]).append((n,c,preview,lo,hi))
 bpy.ops.object.select_all(action='DESELECT')
# Kit 10, levels are aesthetic candidates, changes only via mapped existing state
K='refeitorio'
for i,lv in enumerate(['inicial','comum','premium']):
 body=['branco','cinza','nogueira'][i];surface=['madeira','branco','madeira'][i];metal=['grafite','inox','dourado'][i]
 begin(K,'mesa_'+lv)
 B('Tampo',(0,0,.56),(.93,.73,.07),surface,.025)
 for x in [-.39,.39]:
  for y in [-.28,.28]:B('Pe',(x,y,.27),(.065,.065,.54),metal,.008)
 if i: B('Saia',(0,0,.49),(.76,.55,.06),body,.009)
 finish('mesa_'+lv,'conforto_descanso',lv,note='Tampo a 0,60 tile; posição e ocupação pela planta.')
 begin(K,'cadeira_'+lv)
 B('Assento',(0,0,.23),(.38,.36,.055),['madeira','tecido','tecido_claro'][i],.025)
 for x in [-.15,.15]:
  for y in [-.14,.14]:B('Pe',(x,y,.105),(.04,.04,.21),metal,.005)
 for x in [-.15,.15]:rod('Encosto suporte',(x,.15,.22),(x,.17,.57),.023,metal)
 B('Encosto',(0,.17,.49),(.35,.06,.22),['madeira','tecido','tecido_claro'][i],.022)
 if i==2:
  for x in [-.20,.20]:B('Apoio',(x,.02,.37),(.045,.27,.05),'nogueira',.01)
 finish('cadeira_'+lv,'conforto_descanso',lv,note='Altura visual do assento 0,23; compatível com pose sentada aproximada.')
 begin(K,'bebedouro_'+lv)
 B('Corpo',(0,0,.43),(.41,.36,.86),body,.025)
 B('Rebaixo',(0,-.185,.62),(.30,.025,.29),'grafite',.008)
 B('Bandeja',(0,-.20,.48),(.32,.12,.04),'inox',.007)
 for x,m in [(-.08,'agua'),(.08,'vermelho')]:
  C('Saida',(x,-.218,.66),.024,.06,'inox');B('Botao',(x,-.207,.72),(.065,.025,.045),m,.007)
 if i==0:
  E('Galao',(0,0,1.03),(.33,.33,.36),'agua');C('Gargalo',(0,0,.87),.07,.08,'branco')
 else:
  B('Painel',(0,-.19,.82),(.29,.02,.08),'marinho',.008)
  for x in [-.08,.08]:B('Indicador',(x,-.204,.82),(.027,.006,.025),'agua',.003)
  if i==2:B('Porta inferior',(0,-.19,.23),(.34,.03,.35),'inox',.012)
 finish('bebedouro_'+lv,'hidratacao',lv)
 begin(K,'microondas_'+lv)
 B('Gabinete',(0,0,.17),(.55,.38,.34),['branco','cinza','inox'][i],.022)
 B('Porta',(-.075,-.20,.17),(.365,.03,.275),'grafite',.012)
 B('Visor',(-.075,-.217,.17),(.29,.012,.19),'tela',.009)
 B('Puxador',(.093,-.238,.17),(.024,.03,.22),'inox',.006)
 if i==0:
  for z in [.11,.23]:C('Botao',(.195,-.215,z),.041,.03,'branco','y')
 else:
  B('Display',(.195,-.217,.25),(.11,.012,.055),'marinho',.005)
  for x in [.165,.225]:
   for z in [.10,.15,.20]:B('Tecla',(x,-.22,z),(.038,.014,.033),'cinza',.005)
 for x in [-.20,.20]:
  for y in [-.13,.13]:B('Pe',(x,y,.018),(.07,.06,.036),'grafite',.005)
 finish('microondas_'+lv,'alimentacao',lv,note='Instalar sobre bancada; altura do pivot no apoio.')
 begin(K,'geladeira_refeitorio_'+lv)
 B('Gabinete',(0,0,.67),(.55,.49,1.34),['branco','cinza','inox'][i],.025)
 for z,h in [(.47,.91),(1.12,.38)]:B('Porta',(0,-.26,z),(.51,.045,h),['branco','cinza','inox'][i],.012);B('Puxador',(.21,-.295,z),(.035,.035,min(.27,h*.67)),'grafite',.007)
 if i==2:B('Painel',(-.05,-.29,1.12),(.17,.015,.09),'tela',.008)
 finish('geladeira_refeitorio_'+lv,'alimentacao',lv,preview=i!=1)
 begin(K,'bancada_pia_'+lv)
 B('Armario',(0,0,.32),(.95,.48,.64),body,.012)
 for x in [-.23,.23]:
  B('Porta',(x,-.248,.33),(.44,.029,.53),surface,.008);B('Puxador',(x+.12,-.27,.43),(.09,.025,.027),metal,.005)
 B('Tampo',(0,0,.65),(1,.52,.06),'inox' if i else 'cinza',.012)
 B('Cuba',(0,-.01,.685),(.42,.31,.025),'grafite',.012);B('Fundo',(0,-.01,.693),(.34,.23,.018),'inox',.009)
 rod('Torneira',(0,.15,.68),(0,.15,.84),.018,'inox');rod('Bica',(0,.15,.84),(0,.035,.84),.018,'inox');rod('Saida',(0,.035,.84),(0,.035,.80),.018,'inox')
 finish('bancada_pia_'+lv,'alimentacao',lv,preview=i!=1)
# Kit 11 operations and infrastructure
K='operacao_loja'
for i,lv in enumerate(['simples','comum','premium']):
 begin(K,'posto_caixa_'+lv)
 B('Base',(0,0,.30),(.95,.53,.60),'branco',.018)
 B('Rodape',(0,0,.045),(.96,.54,.09),'laranja',.006)
 B('Tampo',(0,0,.64),(1,.61,.08),'azul',.016)
 for x in [-.31,.31]:B('Porta',(x,.279,.32),(.25,.025,.43),'cinza' if i else 'branco',.006)
 B('Suporte monitor',(-.18,-.02,.74),(.08,.09,.17),'grafite',.008)
 B('Monitor',(-.18,-.025,.91),(.33,.055,.25),'grafite',.015)
 B('Tela',(-.18,.008,.91),(.29,.01,.21),'tela',.008)
 B('Teclado',(-.19,.18,.69),(.29,.13,.023),'grafite',.005)
 for x in [-.29,-.24,-.19,-.14,-.09]:B('Tecla',(x,.18,.704),(.033,.08,.005),'cinza',.001)
 B('Terminal',(.27,.07,.73),(.12,.17,.09),'grafite',.009,rot=(.16,0,0))
 B('Display',(.27,.04,.78),(.09,.07,.012),'agua',.005)
 if i:B('Impressora',(.29,-.17,.74),(.19,.17,.10),'branco',.009);B('Saida',(.29,-.17,.796),(.13,.035,.008),'grafite',.001)
 if i==2:B('Friso',(0,-.315,.61),(.91,.016,.04),'inox',.003)
 finish('posto_caixa_'+lv,'caixa',lv,note='Módulo visual; manter quantidade/posição dos postos vigentes.')
begin(K,'porta_estoque')
B('Batente',(0,0,1.05),(1.10,.16,2.1),'azul',.01)
B('Folha',(0,-.095,1.02),(.90,.09,2.04),'cinza',.01)
for z in [.43,1.25,1.60]:B('Reforco',(0,-.15,z),(.88,.025,.035),'inox',.005)
B('Puxador',(.32,-.18,.96),(.08,.08,.035),'grafite',.006)
B('Placa',(0,-.17,1.62),(.52,.035,.19),'marinho',.007);T('Texto','ESTOQUE',(0,-.19,1.62),.082,'branco')
finish('porta_estoque','estoque',note='Porta fechada visual; estoque sem interior exposto.')
begin(K,'escada_modular')
for j in range(12):
 B('Degrau',(0,-.75+j*.125,.065+j*.13),(.88,.15,.13),'concreto',.004)
for x in [-.47,.47]:
 for j in [0,4,8,11]:rod('Poste',(x,-.75+j*.125,.13+j*.13),(x,-.75+j*.125,.66+j*.13),.018,'inox')
 rod('Corrimao',(x,-.75,.66),(x,.625,2.09),.032,'marinho')
finish('escada_modular','circulacao',note='Amostra geométrica, ajustar escala ao desnível e footprint reais sem mudar navegação.')
begin(K,'parapeito_vidro')
for x in [-.48,.48]:B('Coluna',(x,0,.52),(.035,.065,1.04),'inox',.005)
B('Painel',(0,0,.48),(.92,.038,.88),'vidro',.006)
B('Corrimao',(0,0,1.015),(1,.08,.05),'marinho',.008)
B('Trilho',(0,0,.04),(1,.08,.08),'inox',.003)
finish('parapeito_vidro','circulacao',note='Vidro estilizado opaco azulado; ajustar transparência no motor.')
begin(K,'organizador_fila')
for x in [-.40,.40]:
 C('Base',(x,0,.03),.13,.06,'grafite');C('Poste',(x,0,.39),.026,.73,'inox');C('Topo',(x,0,.77),.05,.06,'marinho')
B('Fita',(0,0,.74),(.79,.028,.055),'azul',.005)
finish('organizador_fila','circulacao',note='Não cria área de fila além da existente.')
begin(K,'mesa_escritorio')
B('Tampo',(0,0,.64),(1.12,.60,.075),'madeira',.025)
for x in [-.49,.49]:B('Painel',(x,0,.30),(.08,.52,.60),'nogueira',.008)
B('Modestia',(0,.25,.36),(.96,.06,.39),'madeira',.008)
for z in [.13,.29,.45]:
 B('Gaveta',(.37,-.24,z),(.22,.39,.15),'nogueira',.008);B('Puxador',(.37,-.45,z),(.11,.028,.026),'inox',.006)
finish('mesa_escritorio','escritorio')
begin(K,'cadeira_gerente')
C('Pistao',(0,0,.13),.035,.20,'inox')
for j in range(5):
 a=j*math.tau/5;x=.19*math.cos(a);y=.19*math.sin(a);rod('Raio',(0,0,.07),(x,y,.07),.022,'grafite');E('Rodizio',(x,y,.036),(.065,.065,.07),'preto')
B('Assento',(0,0,.27),(.42,.4,.10),'grafite',.045)
B('Encosto',(0,.18,.56),(.45,.10,.54),'grafite',.04)
for x in [-.245,.245]:rod('Apoio',(x,.04,.23),(x,.04,.41),.022,'inox');B('Braco',(x,0,.42),(.075,.25,.055),'grafite',.02)
finish('cadeira_gerente','escritorio')
begin(K,'arquivo_escritorio')
B('Gabinete',(0,0,.60),(.47,.42,1.2),'grafite',.014)
for z in [.18,.47,.76,1.05]:
 B('Frente',(0,-.219,z),(.43,.03,.26),'cinza',.007);B('Puxador',(0,-.245,z+.035),(.14,.035,.035),'inox',.008);B('Etiqueta',(0,-.242,z-.05),(.10,.012,.04),'papel',.002)
finish('arquivo_escritorio','escritorio')
begin(K,'papelaria_escritorio')
B('Folhas',(0,0,.025),(.28,.37,.05),'papel',.003)
for j in range(3):B('Linha',(-.03,-.11+j*.06,.052),(.15,.01,.003),'cinza',.001)
rod('Caneta',(.14,-.15,.022),(.14,.10,.022),.012,'marinho')
finish('papelaria_escritorio','escritorio',note='Sobre mesa; não substitui GIF oficial.')
# Kit 12 exterior modular
K='fachada_exterior'
for i,lv in enumerate(['simples','comum','premium']):
 begin(K,'fachada_vitrine_'+lv)
 B('Rodape',(0,0,.11),(1,.15,.22),'concreto',.008)
 B('Janela',(0,0,1.08),(.85,.05,1.73),'vidro',.006)
 for x in [-.47,.47]:B('Pilar',(x,0,1.18),(.06,.17,2.36),'branco',.007)
 B('Faixa azul',(0,0,2.21),(1,.20,.28),'azul',.008)
 B('Faixa laranja',(0,-.015,2.04),(1,.22,.075),'laranja',.005)
 B('Travessa',(0,0,.26),(.93,.09,.09),'marinho',.005)
 if i:
  B('Divisoria',(0,0,1.13),(.042,.10,1.68),'inox',.004)
 if i==2:B('Marquise',(0,-.30,2.23),(1,.65,.085),'azul',.012)
 finish('fachada_vitrine_'+lv,'fachada',lv,note='Módulo de fechamento de 1 tile; não altera planta, janelas somente visuais.')
begin(K,'fachada_entrada')
for x in [-.54,.54]:B('Coluna',(x,0,1.17),(.11,.20,2.34),'branco',.01)
B('Verga',(0,0,2.23),(1.20,.20,.22),'azul',.012)
B('Faixa',(0,0,2.09),(1.20,.22,.065),'laranja',.006)
# no slab blocking doorway
finish('fachada_entrada','fachada',note='Vão aberto; colisão segue abertura existente.')
begin(K,'letreiro_lojas1000')
B('Painel',(0,0,0),(1.85,.095,.50),'branco',.042)
B('Borda',(0,.035,0),(1.94,.07,.58),'azul',.04)
T('Lojas','LOJAS',(-.36,-.052,.01),.22,'azul')
T('1000','1000',(.44,-.052,.01),.26,'laranja')
finish('letreiro_lojas1000','fachada',pivot='ancora',note='Proposta de letreiro original; fixar no centro do painel.')
begin(K,'calcada')
B('Placa',(0,0,-.06),(1,1,.12),'concreto',.005)
for x in [-.25,.25]:
 for y in [-.25,.25]:B('Ladrilho',(x,y,.002),(.492,.492,.012),'branco',.002)
finish('calcada','exterior',pivot='ancora',note='Superfície de caminhada Y≈0; decoração, não altera rotas.')
begin(K,'vaga_estacionamento')
B('Asfalto',(0,0,-.04),(1,1.85,.08),'asfalto',.003)
for x in [-.47,.47]:B('Faixa',(x,0,.003),(.035,1.83,.006),'branco',.001)
B('Batente',(0,.82,.03),(.62,.08,.06),'amarelo',.004)
finish('vaga_estacionamento','exterior',pivot='ancora',note='Módulo visual, sem sistema de veículos.')
begin(K,'carro_exterior')
B('Carroceria',(0,0,.22),(.68,1.15,.30),'azul',.065)
B('Cabine',(0,.08,.46),(.56,.61,.25),'vidro',.045)
B('Teto',(0,.10,.595),(.49,.48,.045),'azul',.02)
for x in [-.32,.32]:
 for y in [-.36,.36]:
  C('Pneu',(x,y,.12),.12,.08,'grafite','x');C('Calota',(x*1.12,y,.12),.065,.02,'inox','x')
for x in [-.24,.24]:
 B('Farol',(x,-.58,.27),(.15,.035,.08),'branco',.014);B('Lanterna',(x,.58,.27),(.15,.03,.07),'vermelho',.01)
finish('carro_exterior','exterior',note='Prop estático; variar material sem criar tráfego.')
begin(K,'jardineira_externa')
B('Vaso',(0,0,.18),(1,.40,.36),'concreto',.025);B('Terra',(0,0,.37),(.91,.32,.02),'terra',.01)
for j in range(5):
 x=(j-2)*.18;E('Folhagem',(x,0,.55),(.25,.31,.40),'verde');E('Broto',(x,-.06,.66),(.16,.16,.25),'folha')
finish('jardineira_externa','exterior')
# Kit 13 — decoração permanente e promoção temporária (separadas no manifesto)
K='decoracao_promocoes'
for i,lv in enumerate(['simples','comum','premium']):
 begin(K,'planta_'+lv)
 C('Vaso',(0,0,.17),.15+i*.025,.34,['terracota','branco','nogueira'][i]);C('Borda',(0,0,.33),.168+i*.025,.045,['terracota','cinza','dourado'][i]);C('Terra',(0,0,.354),.13+i*.025,.009,'terra')
 for j in range(7+i*3):
  a=j*2.399;h=.35+i*.08+(j%3)*.045;r=.12+i*.025
  rod('Caule',(0,0,.34),(r*math.cos(a),r*math.sin(a),h+.28),.012,'verde')
  E('Folha',(r*math.cos(a),r*math.sin(a),h+.25),(.14,.08,.31),'folha' if j%2 else 'verde',rot=(.5*math.sin(a),.5*math.cos(a),a))
 finish('planta_'+lv,'planta',lv,note='Categoria visual candidata; não ativa pontuação automaticamente.')
 begin(K,'tapete_decorativo_'+lv)
 B('Tecido',(0,0,.016),(.85,.58,.032),['marinho','azul','nogueira'][i],.012)
 for x in [-.38,.38]:B('Friso',(x,0,.035),(.022,.52,.006),['cinza','laranja','dourado'][i],.002)
 for y in [-.25,.25]:B('Friso',(0,y,.035),(.77,.022,.006),['cinza','laranja','dourado'][i],.002)
 finish('tapete_decorativo_'+lv,'tapete',lv,note='Não substitui tapete vermelho fixo.')
 begin(K,'quadro_'+lv)
 B('Moldura',(0,0,0),(.65,.05,.44),['madeira','grafite','dourado'][i],.016);B('Tela',(0,-.036,0),(.56,.025,.35),'branco',.004)
 for j in range(3):B('Forma',(-.15+j*.15,-.053,.02),(.11,.01,.19-j*.035),['azul','laranja','verde'][j],.006,rot=(0,.24*j,0))
 finish('quadro_'+lv,'quadro',lv,pivot='ancora',note='Ancoragem na parede.')
 begin(K,'luz_decorativa_'+lv)
 B('Base',(0,0,.035),(.28,.28,.07),['grafite','inox','dourado'][i],.025);C('Coluna',(0,0,.43),.023,.80,['grafite','inox','dourado'][i])
 E('Cupula',(0,0,.87),(.36,.36,.26),['branco','tecido_claro','cinza'][i]);C('Difusor',(0,0,.76),.12,.02,'papel')
 finish('luz_decorativa_'+lv,'luz_decorativa',lv,note='Sem fonte de luz dinâmica embutida.')
 begin(K,'adorno_'+lv)
 B('Base',(0,0,.055),(.31,.27,.11),['madeira','grafite','nogueira'][i],.02)
 for j in range(3):E('Forma',((j-1)*.07,0,.13+j*.085),(.14,.10,.20),['azul','laranja','dourado'][j],rot=(0,-.4+j*.4,0))
 finish('adorno_'+lv,'adorno',lv,note='Objeto decorativo candidato; não cria elegibilidade.')
begin(K,'lixeira_reciclavel')
for x,col in [(-.15,'azul'),(.15,'laranja')]:
 B('Coletor',(x,0,.30),(.26,.3,.60),col,.025);B('Tampa',(x,0,.61),(.275,.315,.075),'grafite',.015);B('Boca',(x,-.08,.65),(.16,.12,.015),'preto',.008)
finish('lixeira_reciclavel','ambientacao',note='Item de cenário, elegibilidade a definir.')
begin(K,'relogio_parede')
C('Moldura',(0,0,0),.25,.05,'azul','y',32);C('Mostrador',(0,-.032,0),.221,.024,'branco','y',32)
for i in range(12):
 a=i*math.tau/12;rod('Marca',(.185*math.sin(a),-.05,.185*math.cos(a)),(.204*math.sin(a),-.05,.204*math.cos(a)),.006,'grafite')
rod('Ponteiro',(0,-.06,0),(-.095,-.06,.085),.010,'marinho');rod('Ponteiro',(0,-.063,0),(.03,-.063,.16),.007,'laranja')
finish('relogio_parede','ambientacao',pivot='ancora',note='Relógio decorativo: ponteiros estáticos; não indica hora de jogo.')
begin(K,'ventilador_mesa')
B('Base',(0,0,.035),(.31,.28,.07),'marinho',.023);rod('Coluna',(0,0,.06),(0,0,.31),.028,'inox')
C('Aro',(0,-.01,.42),.24,.055,'cinza','y',32)
C('Fundo',(0,-.041,.42),.219,.025,'marinho','y',32)
for j in range(5):
 a=j*math.tau/5;E('Pa',(.09*math.sin(a),-.067,.42+.09*math.cos(a)),(.095,.034,.20),'cinza',rot=(0,a,0))
for j in range(12):
 a=j*math.tau/12;rod('Grade',(0,-.094,.42),(.222*math.sin(a),-.094,.42+.222*math.cos(a)),.004,'inox')
C('Centro',(0,-.105,.42),.04,.03,'azul','y')
finish('ventilador_mesa','ambientacao')
begin(K,'ar_condicionado_parede')
B('Carcaca',(0,0,0),(.85,.18,.29),'branco',.035)
B('Saida',(0,-.10,-.078),(.76,.025,.075),'grafite',.007)
for z in [-.105,-.084,-.063]:B('Aleta',(0,-.116,z),(.73,.015,.009),'cinza',.002)
B('Indicador',(.30,-.101,.045),(.045,.012,.018),'agua',.002)
finish('ar_condicionado_parede','ambientacao',pivot='ancora',note='Sem bônus funcional implícito.')
begin(K,'extintor')
C('Cilindro',(0,0,.26),.11,.48,'vermelho');E('Topo',(0,0,.49),(.22,.22,.10),'vermelho')
B('Alavanca',(0,0,.57),(.14,.06,.035),'grafite',.006);rod('Mangueira',(.03,0,.52),(.16,-.02,.39),.022,'preto');rod('Mangueira',(.16,-.02,.39),(.14,-.03,.18),.022,'preto')
B('Rotulo',(0,-.112,.28),(.13,.025,.15),'branco',.006)
finish('extintor','ambientacao')
begin(K,'carrinho_limpeza')
B('Base',(0,0,.10),(.43,.69,.07),'azul',.018)
for x in [-.17,.17]:
 for y in [-.25,.25]:C('Roda',(x,y,.045),.045,.035,'grafite','x')
for x in [-.19,.19]:rod('Poste',(x,.27,.13),(x,.27,.70),.021,'inox')
rod('Pega',(-.19,.27,.70),(.19,.27,.70),.028,'marinho')
B('Balde',(0,-.17,.25),(.34,.27,.24),'laranja',.026)
B('Borda balde',(0,-.17,.38),(.36,.29,.045),'grafite',.009)
B('Cesto',(0,.17,.47),(.35,.22,.20),'azul',.01)
rod('Cabo mop',(.11,-.15,.25),(.15,-.02,1.02),.014,'inox')
finish('carrinho_limpeza','limpeza',note='Adereço cosmético sem mecânica de sujeira.')
begin(K,'mop')
rod('Cabo',(0,0,.07),(0,0,.84),.018,'inox');B('Pega',(0,0,.78),(.055,.055,.15),'azul',.011);B('Base',(0,0,.025),(.25,.09,.05),'cinza',.01)
finish('mop','limpeza',note='Pivot no chão para posicionar via mão; adereço cosmético.')
def balloon(x,y,z,col,anchor=(0,0,0)):
 rod('Cordao',anchor,(x,y,z-.15),.006,'cinza');E('Bexiga',(x,y,z),(.22,.22,.30),col);E('No',(x,y,z-.155),(.035,.035,.035),col)
for color in ['azul','laranja','branco']:
 begin(K,'bexiga_'+color);balloon(0,0,.63,color)
 finish('bexiga_'+color,'liquidacao',pivot='ancora',note='Pivot na amarração no produto; não ocupa chão.')
begin(K,'bexigas_trio')
for x,y,z,col in [(-.13,0,.61,'azul'),(.13,0,.66,'laranja'),(0,.10,.78,'branco')]:balloon(x,y,z,col)
finish('bexigas_trio','liquidacao',pivot='ancora',note='Pivot amarração; retirar ao encerrar lote.')
begin(K,'arco_baloes')
for j in range(17):
 a=math.pi*j/16;x=.73*math.cos(a);z=.28+.85*math.sin(a)
 E('Bexiga',(x,0,z),(.27,.27,.31),['azul','laranja','branco'][j%3])
for x in [-.73,.73]:B('Base',(x,0,.07),(.30,.30,.14),'marinho',.012);rod('Suporte',(x,0,.14),(x,0,.32),.018,'inox')
finish('arco_baloes','evento',note='Temporário; não pontua decoração.')
begin(K,'placa_promocao')
B('Placa',(0,0,0),(.63,.045,.29),'laranja',.018);B('Miolo',(0,-.03,0),(.58,.015,.24),'branco',.008)
T('Texto','OFERTA',(0,-.04,0),.105,'marinho')
finish('placa_promocao','evento',pivot='ancora',note='Sem preço fixo.')
for slug,txt in [('sala','SALA'),('quarto','QUARTO'),('cozinha','COZINHA'),('tv_audio','TV E ÁUDIO'),('linha_branca','LINHA BRANCA'),('portateis','PORTÁTEIS'),('guarda_roupas','GUARDA-ROUPAS'),('mesas_cadeiras','MESAS E CADEIRAS'),('caixas','CAIXAS'),('refeitorio','REFEITÓRIO'),('estoque','ESTOQUE')]:
 begin(K,'placa_'+slug)
 B('Borda',(0,0,0),(1.05,.09,.27),'laranja',.02);B('Painel',(0,-.035,0),(1,.045,.23),'azul',.016)
 T('Texto',txt,(0,-.061,0),min(.115,1.32/len(txt)),'branco')
 finish('placa_'+slug,'sinalizacao',pivot='ancora',note='Fixar em altura/parede definida; texto não cria departamento.',preview=slug in ['sala','tv_audio','caixas'])
# preview sheets: choose representative assets, separate rows, no overlays on model
for it in groups.values():
 for _,co,_,_,_ in it:co.hide_render=True;co.hide_viewport=True
for k,items in groups.items():
 d=P/k;rs=[a for a in assets if a['kit']==k];(d/'manifesto.json').write_text(json.dumps(rs,ensure_ascii=False,indent=2))
 for _,co,_,_,_ in items:co.hide_render=True;co.hide_viewport=True
 demo=bpy.data.collections.new('PREVIA_'+k);s.collection.children.link(demo)
 selected=[x for x in items if x[2]]
 if k=='decoracao_promocoes':selected=[x for x in selected if 'comum' not in x[0] and x[0] not in ('ventilador_mesa','relogio_parede','extintor','mop','bexiga_branco','bexiga_laranja')][:24]
 if k=='refeitorio':selected=[x for x in selected if x[0] in ('mesa_inicial','mesa_comum','mesa_premium','cadeira_inicial','cadeira_comum','cadeira_premium','bebedouro_inicial','bebedouro_comum','bebedouro_premium','microondas_inicial','microondas_comum','microondas_premium','geladeira_refeitorio_inicial','geladeira_refeitorio_premium','bancada_pia_premium')]
 cols=5 if len(selected)>12 else 4;rows=math.ceil(len(selected)/cols);step=1.75
 for i,(name,co,_,lo,hi) in enumerate(selected):
  pos=Vector(((i%cols-(cols-1)/2)*step,(i//cols-(rows-1)/2)*step,0))
  # normalize display anchor to ground, but retain true scale except tall architecture for framing
  for o in co.objects:
   cp=o.copy();cp.data=o.data;demo.objects.link(cp);cp.matrix_world=Matrix.Translation(pos+Vector((0,0,-lo[2])))@o.matrix_world
  # source collections hidden; copy objects are renderable
 c=demo;B('Fundo',(0,0,-.055),(40,40,.1),'concreto',0)
 cd=bpy.data.cameras.new('CAM_'+k);cam=bpy.data.objects.new('CAM_'+k,cd);demo.objects.link(cam);cam.location=(2,-12,12);cam.rotation_euler=(Vector((0,0,.4))-cam.location).to_track_quat('-Z','Y').to_euler();cd.type='ORTHO';cd.ortho_scale=max(cols*step+1,rows*step*1.2);s.camera=cam
 s.render.engine='BLENDER_WORKBENCH';sh=s.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_shadows=False;sh.show_cavity=True;sh.cavity_type='BOTH';sh.background_type='WORLD'
 if not s.world:s.world=bpy.data.worlds.new('Fundo')
 s.world.color=(.78,.78,.78);s.view_settings.view_transform='Standard';s.render.resolution_x=1400;s.render.resolution_y=1100;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.filepath=str(d/'previa.png')
 bpy.ops.render.render(write_still=True)
 demo.hide_render=True;demo.hide_viewport=True
bpy.ops.wm.save_as_mainfile(filepath=str(P/'Kits_10_a_13.blend'))
print('MODELOS:',len(assets),'|',[(k,len(v)) for k,v in groups.items()])
