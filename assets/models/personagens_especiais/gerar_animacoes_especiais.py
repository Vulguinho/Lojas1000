"""Kit 09 | animações glTF, biblioteca compartilhada do rig rígido Kit 08.
Executar com Python 3. Sem dependências externas; não altera modelos do Kit 08."""
from pathlib import Path
import json, math, struct, copy
P=Path(__file__).resolve().parent
BASE=P/'modelos'
def glb(p):
 b=p.read_bytes();return json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
source=glb(BASE/'sr_lima_3d.glb')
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
wave=pose(upper_arm_R=(-55,0,-32),forearm_R=(-85,0,0),hand_R=(0,0,10),head_socket=(2,0,0))
clip('manager_greet','gerente',False,[(0,neutral),(.35,wave),(.55,put(wave,hand_R=(0,0,-18))),(.75,wave),(1.1,neutral)],'Cumprimento visual breve.')
clip('manager_inspect','gerente',True,[(0,neutral),(.65,pose(head_socket=(15,-12,0),torso=(5,0,0))),(1.4,pose(head_socket=(4,10,0))),(2,neutral)],'Inspeciona exposição; reclamação é balão existente.')
writing=put(seated,head_socket=(13,0,0),upper_arm_R=(-45,0,15),forearm_R=(-60,0,-5),upper_arm_L=(-30,0,-5),forearm_L=(-47,0,0))
clip('manager_write','gerente',True,[(0,writing),(.3,put(writing,hand_R=(8,0,-10))),(.6,put(writing,hand_R=(-5,0,10))),(.9,writing)],'Gesto 3D suplementar, não substitui GIF aprovado.','pen')
papers=put(seated,upper_arm_R=(-58,0,13),upper_arm_L=(-58,0,-13),forearm_R=(-39,0,5),forearm_L=(-39,0,-5),head_socket=(5,0,0))
papers_down=put(papers,upper_arm_R=(-51,0,13),upper_arm_L=(-51,0,-13),forearm_R=(-38,0,5),forearm_L=(-38,0,-5))
clip('manager_align_papers','gerente',False,[(0,writing),(.45,papers),(.75,papers_down),(.95,papers),(1.15,papers_down),(1.4,papers),(1.9,writing)],'Duas batidinhas; animar papel externamente, gesto 3D suplementar.','papers')
mop_a=pose(upper_arm_R=(-49,0,15),forearm_R=(-42,0,8),upper_arm_L=(-33,0,-8),forearm_L=(-46,0,-8),torso=(6,-8,0),head_socket=(12,0,0))
mop_b=put(mop_a,torso=(6,8,0),upper_arm_R=(-42,0,25),upper_arm_L=(-44,0,-18))
clip('clean_mop','limpeza',True,[(0,mop_a),(.6,mop_b),(1.2,mop_a)],'Limpeza cosmética: nenhum efeito operacional.','mop')
clip('clean_push_cart','limpeza',True,[(0,put(push,thigh_L=(-19,0,0),thigh_R=(19,0,0))),(.5,put(push,thigh_L=(19,0,0),thigh_R=(-19,0,0))),(1,put(push,thigh_L=(-19,0,0),thigh_R=(19,0,0)))],'Carrinho de limpeza, sem alteração de rota.','cleaning_cart')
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
(P/'rotinas_especiais.glb').write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(binary))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
(P/'manifesto_animacoes.json').write_text(json.dumps(dict(rig='Kit08',front='+Z',fps=24,clips=manifest),ensure_ascii=False,indent=2))
(P/'poses_especiais.json').write_text(json.dumps({k:v['frames'] for k,v in clips.items()},indent=2))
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
print(len(anims),'clips; compatibilidade dos 2 modelos; loops fechados; root externo preservado')
