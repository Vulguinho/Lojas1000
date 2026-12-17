"""Valida estrutura GLB e geometria (triângulos, bounds e referências)."""
import pathlib,struct,json
R=pathlib.Path(__file__).resolve().parent
rows=json.loads((R/'manifesto.json').read_text())
for r in rows:
 p=R/'modelos'/r['arquivo']; b=p.read_bytes()
 magic,version,total=struct.unpack_from('<4sII',b,0)
 assert magic==b'glTF' and version==2 and total==len(b)
 size,typ=struct.unpack_from('<I4s',b,12);assert typ==b'JSON'
 d=json.loads(b[20:20+size]); pos=20+size; bs,bt=struct.unpack_from('<I4s',b,pos);assert bt==b'BIN\x00' and pos+8+bs==len(b)
 assert d['buffers'][0]['byteLength']<=bs
 assert not any('uri' in x for x in d.get('buffers',[]))
 assert not any('uri' in x for x in d.get('images',[]))
 tri=0
 for mesh in d['meshes']:
  for prim in mesh['primitives']:
   assert prim.get('mode',4)==4
   ix=d['accessors'][prim['indices']]
   assert ix['count']%3==0
   tri+=ix['count']//3
   a=d['accessors'][prim['attributes']['POSITION']]
   assert a['type']=='VEC3' and a['count']>0
   if 'max' in ix:assert ix['max'][0]<a['count']
   assert 'NORMAL' in prim['attributes']
 for v in d.get('bufferViews',[]):
  assert v.get('byteOffset',0)+v['byteLength']<=bs
 assert tri>0
 r.update(triangulos=tri,bytes=len(b),materiais=len(d.get('materials',[])),texturas=len(d.get('images',[])))
 if r['categoria']=='luminaria':r['pivot']='centro do encaixe na parede (X/Y/Z locais=0)'
 print(p.name,tri,'triângulos',len(b),'bytes')
(R/'manifesto.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
print('OK:',len(rows),'GLBs;',sum(r['triangulos'] for r in rows),'triângulos somados;',sum(r['bytes'] for r in rows),'bytes')
