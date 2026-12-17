"""Kit 09 | animações glTF, biblioteca compartilhada do rig rígido Kit 08.
Executar com Python 3. Sem dependências externas; não altera modelos do Kit 08."""
from pathlib import Path
import json, math, struct, copy
P=Path(__file__).resolve().parent
BASE=P.parent/'Lojas1000_Kit3D_08/modelos'
def glb(p):
 b=p.read_bytes();return json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
source=glb(BASE/'vendedor_01.glb')
nodes=[];mapping={}
for i,n in enumerate(source['nodes']):
 if 'mesh' not in n:
  mapping[i]=len(nodes);nodes.append({k:v for k,v in n.items() if k not in ('children','scale')})
for i,new in mapping.items():
 kids=[mapping[j] for j in source['nodes'][i].get('children',[]) if j in mapping]
 if kids:nodes[new]['children']=kids
idx={n['name']:i for i,n in enumerate(nodes)}
root=idx['character_root']; rotkeys=[n for n in idx if n not in ('character_root','motion_root','hair_socket','accessory_socket')]
def pose(**kwargs):return kwargs
def put(p,**k):return dict(p,**k)
def mirror(p):
 r={}
 for k,v in p.items():
  n=k[:-1]+('R' if k[-1]=='L' else 'L') if k.endswith(('_L','_R')) else k
  r[n]=(v[0],-v[1],-v[2]) if k!='drop' else v
 return r
# angles X/Y/Z in glTF coordinates; front +Z; downward vertical -Y.
neutral={}
listen=pose(head_socket=(3,-5,4),upper_arm_R=(-10,0,7),forearm_R=(-15,0,0))
talk=pose(head_socket=(-2,7,2),upper_arm_R=(-35,-8,8),forearm_R=(-58,0,5),upper_arm_L=(-16,0,-8),forearm_L=(-25,0,0))
point=pose(head_socket=(-4,-10,0),upper_arm_R=(-79,-18,12),forearm_R=(-7,0,0),upper_arm_L=(-10,0,-4),forearm_L=(-10,0,0))
carry=pose(upper_arm_L=(-52,0,-12),upper_arm_R=(-52,0,12),forearm_L=(-39,0,-5),forearm_R=(-39,0,5),hand_L=(8,0,0),hand_R=(8,0,0),head_socket=(3,0,0))
push=pose(upper_arm_L=(-62,0,-4),upper_arm_R=(-62,0,4),forearm_L=(-20,0,0),forearm_R=(-20,0,0),torso=(5,0,0),head_socket=(-4,0,0))
bend=put(carry,torso=(24,0,0),thigh_L=(-30,0,0),thigh_R=(-30,0,0),shin_L=(48,0,0),shin_R=(48,0,0),foot_L=(-18,0,0),foot_R=(-18,0,0),drop=-.066,upper_arm_L=(-23,0,-12),upper_arm_R=(-23,0,12),forearm_L=(-19,0,0),forearm_R=(-19,0,0))
place=put(carry,upper_arm_L=(-83,0,-9),upper_arm_R=(-83,0,9),forearm_L=(-3,0,0),forearm_R=(-3,0,0),head_socket=(-6,0,0))
seated=pose(drop=-.197,thigh_L=(-90,0,0),thigh_R=(-90,0,0),shin_L=(90,0,0),shin_R=(90,0,0),upper_arm_L=(-18,0,-6),upper_arm_R=(-18,0,6),forearm_L=(-42,0,0),forearm_R=(-42,0,0))
half=pose(drop=-.104,thigh_L=(-52,0,0),thigh_R=(-52,0,0),shin_L=(60,0,0),shin_R=(60,0,0),foot_L=(-8,0,0),foot_R=(-8,0,0),torso=(15,0,0),upper_arm_L=(-22,0,-6),upper_arm_R=(-22,0,6))
type_a=pose(head_socket=(12,0,0),upper_arm_L=(-37,0,-10),upper_arm_R=(-37,0,10),forearm_L=(-54,0,0),forearm_R=(-54,0,0),hand_L=(12,0,0),hand_R=(-8,0,0))
type_b=put(type_a,hand_L=(-9,0,0),hand_R=(12,0,0),forearm_L=(-50,0,0),forearm_R=(-58,0,0))
clips={}
def clip(n,role,loop,frames,notes,prop=None):
 clips[n]=dict(role=role,loop=loop,frames=frames,notes=notes,prop=prop)
clip('talk','vendedor, cliente',True,[(0,listen),(.45,talk),(1.05,mirror(talk)),(1.6,listen)],'Gestos alternados discretos; diálogo não dispara resultados.')
clip('listen','vendedor, cliente',True,[(0,listen),(.6,put(listen,head_socket=(10,-3,3))),(1.1,listen),(2,listen)],'Escuta com aceno leve.')
clip('point','vendedor',False,[(0,neutral),(.4,point),(.95,point),(1.35,neutral)],'Apontar para a exposição; orientar root externamente.')
clip('inspect','cliente',True,[(0,neutral),(.65,pose(head_socket=(14,-13,0),torso=(7,0,0))),(1.4,pose(head_socket=(5,13,0))),(2.2,neutral)],'Observar produto sem deslocar.')
clip('think','cliente',True,[(0,listen),(.55,pose(head_socket=(5,-8,6),upper_arm_R=(-93,30,8),forearm_R=(-79,22,-5))),(1.5,pose(head_socket=(2,5,6),upper_arm_R=(-93,30,8),forearm_R=(-79,22,-5))),(2,listen)],'Gesto de reflexão.')
clip('thank','cliente',False,[(0,neutral),(.4,pose(head_socket=(12,0,0),upper_arm_R=(-43,0,8),forearm_R=(-50,0,0))),(.85,pose(head_socket=(0,0,0),upper_arm_R=(-28,0,8),forearm_R=(-35,0,0))),(1.2,neutral)],'Agradecimento sem mudar aprovação.')
happy=pose(head_socket=(-5,0,0),upper_arm_L=(-58,0,23),upper_arm_R=(-58,0,-23),forearm_L=(-45,0,0),forearm_R=(-45,0,0))
clip('happy','cliente, vendedor',False,[(0,neutral),(.35,happy),(.65,put(happy,head_socket=(6,0,0))),(.95,happy),(1.3,neutral)],'Reação corporal de satisfação. Sem salto.')
clip('disappointed','cliente',False,[(0,neutral),(.45,pose(head_socket=(18,-8,0),torso=(6,0,0),upper_arm_R=(-18,0,-14),upper_arm_L=(-18,0,14))),(.9,pose(head_socket=(15,10,0),torso=(6,0,0))),(1.5,neutral)],'Reação discreta, sem choro.')
clip('type','caixa',True,[(0,type_a),(.22,type_b),(.44,type_a),(.66,type_b),(.88,type_a)],'Digitação sobre balcão; ajustar altura visual do teclado.')
clip('payment','caixa',False,[(0,type_a),(.4,pose(head_socket=(2,0,0),upper_arm_R=(-67,0,9),forearm_R=(-17,0,0),upper_arm_L=(-32,0,-6),forearm_L=(-50,0,0))),(.9,pose(upper_arm_R=(-74,0,9),forearm_R=(-12,0,0))),(1.35,type_a)],'Receber/devolver item conforme ação de pagamento vigente; sem criar meios de pagamento.')
clip('pickup','vendedor, auxiliar',False,[(0,neutral),(.35,bend),(.60,bend),(1.2,carry)],'Pegar caixa; acoplar visualmente somente quando estado lógico confirmar.','box')
clip('carry','vendedor, auxiliar',True,[(0,put(carry,thigh_L=(-20,0,0),thigh_R=(20,0,0))),(.25,put(carry,shin_R=(18,0,0),drop=.008)),(.5,put(carry,thigh_L=(20,0,0),thigh_R=(-20,0,0))),(.75,put(carry,shin_L=(18,0,0),drop=.008)),(1,put(carry,thigh_L=(-20,0,0),thigh_R=(20,0,0)))],'Marcha com mãos estáveis; item ancorado externamente.','box')
clip('place','vendedor, auxiliar',False,[(0,carry),(.48,place),(.75,place),(1.25,neutral)],'Depositar produto em altura média; não alterar estoque.','box')
clip('push_cart','vendedor, auxiliar',True,[(0,put(push,thigh_L=(-19,0,0),thigh_R=(19,0,0))),(.5,put(push,thigh_L=(19,0,0),thigh_R=(-19,0,0))),(1,put(push,thigh_L=(-19,0,0),thigh_R=(19,0,0)))],'Empurrar carrinho premium quando previsto pela lógica.','cart')
clip('sit','funcionario',False,[(0,neutral),(.4,half),(1,seated)],'Transição para assento; pivot no centro do quadril em pé.')
clip('sit_idle','funcionario',True,[(0,seated),(1,put(seated,head_socket=(4,4,0))),(2,seated)],'Descanso sentado, sem restaurar estamina por evento visual.')
clip('stand','funcionario',False,[(0,seated),(.6,half),(1,neutral)],'Levantar do assento; reversão da pose sentada.')
drink=put(seated,upper_arm_R=(-75,33,14),forearm_R=(-84,24,-7),hand_R=(-8,0,0),head_socket=(-5,0,0))
clip('drink','funcionario',False,[(0,seated),(.5,drink),(1.2,drink),(1.8,seated)],'Beber sentado; copo ancorado à mão direita.','cup')
eat=put(seated,upper_arm_R=(-75,29,12),forearm_R=(-85,23,-6),head_socket=(6,0,0))
clip('eat','funcionario',True,[(0,seated),(.5,eat),(.8,put(eat,head_socket=(10,0,0))),(1.2,eat),(1.7,seated),(2.2,seated)],'Comer sentado; sem efeitos na simulação.','food')
clip('sit_talk','funcionario',True,[(0,seated),(.6,put(seated,head_socket=(0,12,3),upper_arm_R=(-35,0,9),forearm_R=(-64,0,0))),(1.25,put(seated,head_socket=(0,-9,0))),(2,seated)],'Conversa no intervalo.')
def qmul(a,b):
 x,y,z,w=a;X,Y,Z,W=b
 return (w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z)
def quat(ang):
 a,b,c=[math.radians(i)/2 for i in ang]
 return qmul((0,0,math.sin(c),math.cos(c)),qmul((0,math.sin(b),0,math.cos(b)),(math.sin(a),0,0,math.cos(a))))
def sample(frames,t):
 for (a,p),(b,q) in zip(frames,frames[1:]):
  if t<=b+1e-8:
   z=max(0,min(1,(t-a)/(b-a)));z=z*z*(3-2*z)
   out={}
   for k in rotkeys:
    x=p.get(k,(0,0,0));y=q.get(k,(0,0,0));out[k]=tuple(i+(j-i)*z for i,j in zip(x,y))
   out['drop']=p.get('drop',0)+(q.get('drop',0)-p.get('drop',0))*z
   return out
 raise ValueError(t)
binary=bytearray();views=[];access=[]
def accessor(values,typ):
 arity={'SCALAR':1,'VEC3':3,'VEC4':4}[typ];offset=len(binary)
 for v in values:binary.extend(struct.pack('<'+'f'*arity,*((v,) if arity==1 else v)))
 views.append(dict(buffer=0,byteOffset=offset,byteLength=len(binary)-offset))
 d=dict(bufferView=len(views)-1,componentType=5126,count=len(values),type=typ)
 if typ=='SCALAR':d.update(min=[values[0]],max=[values[-1]])
 access.append(d);return len(access)-1
anims=[];manifest=[]
for name,c in clips.items():
 frames=c['frames'];duration=frames[-1][0];count=math.ceil(duration*24);times=[duration*i/count for i in range(count+1)];poses=[sample(frames,t) for t in times]
 a=dict(name=name,samplers=[],channels=[]);ti=accessor(times,'SCALAR')
 for n in rotkeys+['motion_root']:
  vals=[(0,p['drop'],0) if n=='motion_root' else quat(p[n]) for p in poses]
  ai=accessor(vals,'VEC3' if n=='motion_root' else 'VEC4')
  a['samplers'].append(dict(input=ti,output=ai,interpolation='LINEAR'))
  a['channels'].append(dict(sampler=len(a['samplers'])-1,target=dict(node=idx[n],path='translation' if n=='motion_root' else 'rotation')))
 anims.append(a)
 manifest.append(dict(name=name,duration_s=duration,loop=c['loop'],actors=c['role'],notes=c['notes'],visual_prop=c['prop']))
d=dict(asset=dict(version='2.0',generator='Lojas1000 Kit09'),scene=0,scenes=[dict(nodes=[root])],nodes=nodes,animations=anims,buffers=[dict(byteLength=len(binary))],bufferViews=views,accessors=access)
j=json.dumps(d,separators=(',',':')).encode();j+=b' '*((-len(j))%4);binary.extend(b'\0'*((-len(binary))%4))
(P/'rotinas.glb').write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(binary))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
(P/'manifesto.json').write_text(json.dumps(dict(rig='Kit08',front='+Z',fps=24,clips=manifest),ensure_ascii=False,indent=2))
(P/'poses.json').write_text(json.dumps({k:v['frames'] for k,v in clips.items()},indent=2))
# Verify all original models have the exact compatible named hierarchy and same local pivots.
for path in BASE.glob('*.glb'):
 old=glb(path);lookup={n['name']:n for n in old['nodes']}
 for n in nodes:
  match=lookup[n['name']]
  assert all(abs(a-b)<1e-5 for a,b in zip(n.get('translation',[0,0,0]),match.get('translation',[0,0,0])))
 for a in anims:assert all(nodes[ch['target']['node']]['name'] in lookup for ch in a['channels'])
for a,c in zip(anims,clips.values()):
 if c['loop']:assert sample(c['frames'],0)==sample(c['frames'],c['frames'][-1][0])
assert all('character_root'!=nodes[ch['target']['node']]['name'] for a in anims for ch in a['channels'])
print(len(anims),'clips; compatibilidade de pivôs dos 12 modelos; loops fechados; root externo preservado')
