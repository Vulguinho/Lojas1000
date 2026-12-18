from pathlib import Path
import zipfile,io,json
from PIL import Image,ImageDraw
P=Path('Lojas1000_Arte_Final/cartas_recuperadas');(P/'individuais').mkdir(parents=True,exist_ok=True);(P/'lotes_originais').mkdir(exist_ok=True);(P/'eventos').mkdir(exist_ok=True)
spec=[
 [([0,257,514,765,1021,1281,1536],(0,526),['thaiti','dalnes','sr_rocha','lorenso','alcantera','valval']),([0,287,570,846,1118,1401],(532,1008),['lucao','mt','brocah','wal','sr_batatas'])],
 [([49,407,765,1123,1485],(0,504),['marcao','gordao','sr_lima_historico','denilson']),([49,407,765,1123,1485],(505,1025),['andilson','oster','ismael','flaviao'])],
 [([120,747,1412],(1,768),['sr_cartoes','dedeia']),([120,747,1412],(769,1520),['emirsu','rosinha'])],
 [([31,365,731,1112],(5,498),['evelin','nadia','naraia']),([35,385,738,1112],(505,969),['kelycary','ed_charles','samira']),([39,393,739,1112],(974,1484),['grazy','sisney','debi'])],
 [([25,483,923,1386],(0,755),['ingry','ronald','fran']),([25,483,923,1386],(756,1536),['silva','kelvinho','eneah'])]
]
manifest=[];thumbs=[]
with zipfile.ZipFile(next(Path('recuperar_cartas').rglob('*aprovadas.zip'))) as z:
 for i,n in enumerate(z.namelist()):
  bs=z.read(n);(P/'lotes_originais'/n).write_bytes(bs);im=Image.open(io.BytesIO(bs)).convert('RGBA')
  for xs,(y0,y1),names in spec[i]:
   for j,s in enumerate(names):
    bbox=(xs[j],y0,xs[j+1],y1);cr=im.crop(bbox)
    dest=('historico/' if s=='sr_lima_historico' else 'individuais/')+s+'.png'
    (P/dest).parent.mkdir(exist_ok=True);cr.save(P/dest)
    manifest.append(dict(arquivo=dest,lote=n,bbox=bbox,status='histórico: não recrutável, retrato oficial substitui' if s=='sr_lima_historico' else 'recorte sem alteração de pixels'))
    cr.thumbnail((130,170));thumbs.append((cr.copy(),s))
with zipfile.ZipFile(next(Path('recuperar_cartas').rglob('*eventos.zip'))) as z:
 for n in z.namelist():
  out=P/'eventos'/Path(n).name;(out).write_bytes(z.read(n));Image.open(out).verify();manifest.append(dict(arquivo='eventos/'+out.name,status='arquivo original ZIP versão 1; evento, não recrutável'))
# exact approved portrait, not retouched
import shutil
shutil.copy('ADD_Lojas1000_v1.0/referencias/sr_lima_retrato_oficial.png',P/'sr_lima_oficial.png')
manifest.append(dict(arquivo='sr_lima_oficial.png',status='retrato aprovado; gerente fixo, não recrutável'))
(P/'manifesto.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
out=Image.new('RGB',(7*142,6*195),'#DDD6C7');dr=ImageDraw.Draw(out)
for i,(im,s) in enumerate(thumbs):
 x=i%7*142;y=i//7*195;out.paste(im,(x+(142-im.width)//2,y),im);dr.text((x+3,y+174),s,fill='#102A55')
out.save(P/'previa_recortes.jpg',quality=85)
print(len(manifest),'itens')
