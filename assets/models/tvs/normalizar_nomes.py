"""Remove apenas sufixos do Blender em nomes de pontos de encaixe e tela."""
import pathlib, struct, json
def normalize(p):
 b=p.read_bytes();size=struct.unpack_from('<I',b,12)[0];doc=json.loads(b[20:20+size]);tail=b[20+size:]
 for n in doc['nodes']:
  name=n.get('name','')
  if name.startswith(('slot_','screen_surface')):n['name']=name.split('.')[0]
 j=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
 j+=b' '*((-len(j))%4)
 p.write_bytes(struct.pack('<4sIII4s',b'glTF',2,20+len(j)+len(tail),len(j),b'JSON')+j+tail)
if __name__=='__main__':
 for p in (pathlib.Path(__file__).resolve().parent/'modelos').glob('*.glb'):normalize(p)
