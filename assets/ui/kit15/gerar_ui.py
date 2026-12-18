"""Assets PNG originais, não implementação de UI. Pillow."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json, math
P=Path(__file__).resolve().parent
for n in ['icones','emocoes','cartas','estados','promocao']: (P/n).mkdir(exist_ok=True)
navy='#102A55';blue='#174CB0';orange='#F47A16';white='#F8F5EF';dark='#263444';gray='#A5B5C5';green='#46BA48';red='#D83B36';gold='#D9A846';yellow='#F8C74E'
S=4
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(sz):return ImageFont.truetype(fontpath,int(sz*S))
def prepare(w=96,h=96):return Image.new('RGBA',(w*S,h*S),(0,0,0,0))
def draw(im):return ImageDraw.Draw(im)
def xy(v):return tuple(round(x*S) for x in v)
def rect(d,b,fill,stroke=None,r=5,w=2):d.rounded_rectangle(xy(b),radius=r*S,fill=fill,outline=stroke,width=w*S)
def line(d,p,c=navy,w=4):d.line([xy(v) for v in p],fill=c,width=w*S,joint='curve')
def ell(d,b,fill,stroke=None,w=2):d.ellipse(xy(b),fill=fill,outline=stroke,width=w*S)
def poly(d,pts,fill,stroke=None,w=2):
 d.polygon([xy(v) for v in pts],fill=fill)
 if stroke:line(d,pts+[pts[0]],stroke,w)
def txt(d,p,t,sz,c=white):d.text(xy(p),t,font=font(sz),fill=c,anchor='mm',stroke_width=0)
def save(im,path,w=96,h=96):im.resize((w,h),Image.Resampling.LANCZOS).save(P/path)
manifest=[]
def icon(n,func,cat='icones'):
 im=prepare();d=draw(im)
 # consistent backed rounded tile; icon alone inside, neutral no mechanic
 rect(d,(4,4,92,92),navy,blue,18,2);rect(d,(8,8,88,88),blue,None,14)
 rect(d,(8,76,88,88),orange,None,5)
 func(d);save(im,f'{cat}/{n}.png');manifest.append(dict(arquivo=f'{cat}/{n}.png',categoria=cat,nota='96×96 RGBA'))
def bed(d):
 rect(d,(20,30,76,65),white,navy,5);rect(d,(20,42,76,65),'#8CB9DD',navy,4);rect(d,(25,32,44,43),white,navy,3);rect(d,(47,32,69,43),white,navy,3);line(d,[(20,28),(20,72)],white,5);line(d,[(76,42),(76,72)],white,5)
def wardrobe(d):
 rect(d,(23,19,73,72),white,navy,3);line(d,[(48,21),(48,69)],navy,3);line(d,[(42,38),(42,49)],orange,4);line(d,[(54,38),(54,49)],orange,4)
def kitchen(d):
 rect(d,(18,26,78,49),white,navy,3);rect(d,(18,51,78,71),white,navy,3);line(d,[(48,28),(48,47)],navy,2);line(d,[(48,54),(48,69)],navy,2);rect(d,(17,47,79,53),orange,navy,2)
def sofa(d):
 rect(d,(24,29,72,52),white,navy,8);rect(d,(18,45,78,68),white,navy,6);rect(d,(15,42,28,66),'#E1E5E7',navy,5);rect(d,(68,42,81,66),'#E1E5E7',navy,5);line(d,[(48,46),(48,63)],navy,2);line(d,[(23,68),(23,73)],white,4);line(d,[(73,68),(73,73)],white,4)
def table(d):
 poly(d,[(15,38),(48,26),(82,38),(48,51)],white,navy,2);line(d,[(20,41),(20,72)],white,5);line(d,[(76,41),(76,72)],white,5);line(d,[(48,50),(48,73)],white,5)
def fridge(d):
 rect(d,(28,18,68,73),white,navy,4);line(d,[(29,40),(67,40)],navy,3);line(d,[(35,26),(35,35)],orange,4);line(d,[(35,46),(35,58)],orange,4)
def tv(d):
 rect(d,(17,24,79,62),white,navy,5);rect(d,(22,29,74,56),'#6CABE1',navy,3);line(d,[(28,49),(40,37),(52,44),(67,33)],white,3);line(d,[(48,62),(48,69)],white,5);line(d,[(33,70),(63,70)],white,4)
def kettle(d):
 rect(d,(29,31,64,70),white,navy,10);line(d,[(62,37),(75,40),(76,54),(63,61)],white,5);poly(d,[(30,39),(16,29),(19,49),(29,52)],white,navy);rect(d,(37,23,56,32),orange,navy,4)
def catalogue(d):
 for x in [21,50]:
  for y in [23,50]:rect(d,(x,y,x+24,y+23),white,navy,4)
def employee(d):
 ell(d,(34,19,62,48),white,navy);rect(d,(24,49,72,73),white,navy,10);poly(d,[(44,51),(52,51),(56,67),(48,72),(40,67)],orange,navy,2)
def cash(d):
 rect(d,(16,27,80,66),white,navy,4);rect(d,(20,31,76,62),'#78BB8C',navy,3);ell(d,(37,34,59,59),white,navy);txt(d,(48,46),'R$',12,navy)
def stock(d):
 poly(d,[(20,34),(48,19),(77,34),(48,50)],'#E5B579',navy);poly(d,[(20,34),(48,50),(48,74),(20,59)],'#B97D44',navy);poly(d,[(48,50),(77,34),(77,59),(48,74)],'#DCA369',navy);line(d,[(34,27),(62,42)],white,3)
def cog(d):
 for i in range(8):
  a=i*math.tau/8;x=48+28*math.cos(a);y=47+28*math.sin(a);ell(d,(x-8,y-8,x+8,y+8),white,navy)
 ell(d,(22,21,74,73),white,navy);ell(d,(37,36,59,58),blue,navy)
def clock(d):
 ell(d,(19,18,77,76),white,navy,3);line(d,[(48,30),(48,48),(62,57)],navy,5);ell(d,(44,44,52,52),orange)
def chart(d):
 line(d,[(21,20),(21,72),(78,72)],white,4)
 for x,h in [(28,16),(44,29),(60,42)]:rect(d,(x,71-h,x+11,70),orange if x==60 else white,navy,2)
def shop(d):
 rect(d,(19,39,77,71),white,navy,4);poly(d,[(14,39),(22,22),(74,22),(82,39)],orange,navy);rect(d,(29,49,46,71),blue,navy,3);rect(d,(52,49,67,61),blue,navy,2)
def contract(d):
 rect(d,(25,19,71,74),white,navy,5)
 for y in [31,41,51]:line(d,[(33,y),(63,y)],navy,3)
 line(d,[(34,63),(42,67),(51,60),(59,65)],orange,3)
def calendar(d):
 rect(d,(19,25,77,74),white,navy,6);rect(d,(19,25,77,38),orange,navy,5);line(d,[(32,19),(32,31)],white,4);line(d,[(64,19),(64,31)],white,4)
 for x in [30,46,62]:
  for y in [48,62]:ell(d,(x-3,y-3,x+3,y+3),blue)
def stairs(d):poly(d,[(16,72),(16,59),(31,59),(31,44),(46,44),(46,29),(61,29),(61,17),(78,17),(78,72)],white,navy,2);line(d,[(20,55),(72,15)],orange,4)
def rotate(d):
 d.arc(xy((21,20,75,74)),start=35,end=318,fill=white,width=6*S);poly(d,[(70,20),(77,39),(57,34)],orange,navy,2)
def move(d):
 line(d,[(48,20),(48,74)],white,5);line(d,[(21,47),(75,47)],white,5)
 for pts in [[(48,14),(39,27),(57,27)],[(48,80),(39,67),(57,67)],[(15,47),(28,38),(28,56)],[(81,47),(68,38),(68,56)]]:poly(d,pts,orange,navy)
def trash(d):
 rect(d,(28,33,68,73),white,navy,5);line(d,[(22,29),(74,29)],white,5);line(d,[(40,22),(56,22)],white,4)
 for x in [40,48,56]:line(d,[(x,39),(x,64)],navy,3)
def check(d):line(d,[(25,48),(41,65),(73,28)],white,8)
def close(d):line(d,[(27,26),(69,68)],white,8);line(d,[(69,26),(27,68)],white,8)
for n,f in [('camas_colchoes',bed),('guarda_roupas',wardrobe),('cozinhas',kitchen),('salas',sofa),('mesas_cadeiras',table),('linha_branca',fridge),('tv_audio',tv),('portateis',kettle),('catalogo',catalogue),('funcionarios',employee),('caixa',cash),('estoque',stock),('configuracoes',cog),('relogio',clock),('relatorio',chart),('loja',shop),('contratos',contract),('calendario',calendar),('pavimento',stairs),('girar',rotate),('mover',move),('remover',trash),('confirmar',check),('fechar',close)]:icon(n,f)
# Standalone feedback, transparent outside; shape and facial expression.
for n in ['bravo','triste','insatisfeito','neutro','satisfeito','feliz','gargalhada']:
 im=prepare();d=draw(im);ell(d,(9,9,87,87),yellow if n!='bravo' else '#F18D63',navy,3)
 for x in [33,63]:
  if n=='gargalhada':line(d,[(x-7,41),(x,33),(x+7,41)],navy,4)
  else:ell(d,(x-4,34,x+4,47),navy)
 if n=='bravo':
  line(d,[(24,29),(42,36)],navy,4);line(d,[(54,36),(72,29)],navy,4)
 if n=='triste':
  line(d,[(26,33),(40,26)],navy,3);line(d,[(56,26),(70,33)],navy,3)
 if n in ['triste','bravo']:
  d.arc(xy((30,49,66,77)),start=190,end=350,fill=navy,width=5*S)
 elif n=='insatisfeito':line(d,[(32,62),(62,56)],navy,4)
 elif n=='neutro':line(d,[(34,59),(62,59)],navy,4)
 elif n=='satisfeito':d.arc(xy((29,44,67,68)),start=15,end=165,fill=navy,width=5*S)
 else:
  d.pieslice(xy((26,39,70,72)),start=0,end=180,fill=navy);rect(d,(32,51,64,58),white,None,2)
 save(im,f'emocoes/{n}.png');manifest.append(dict(arquivo=f'emocoes/{n}.png',categoria='emocoes',nota='Sem atribuição de resultado; usar evento final existente.'))
# states, distinct symbols rather than color alone
for n in ['reposicao_suspensa','compra_bloqueada','reposicao_progresso','tile_permitido','tile_bloqueado','desbloqueado','bloqueado','coracao_vazio','coracao_meio','coracao_cheio','liquidacao','brilho_evolucao']:
 im=prepare();d=draw(im)
 if n.startswith('coracao'):
  pts=[(48,79),(13,45),(12,30),(22,18),(38,17),(48,27),(58,17),(74,18),(84,30),(83,45)]
  poly(d,pts, '#C7CBD0' if n!='coracao_cheio' else red,navy,3)
  if n=='coracao_meio':
   poly(d,[(48,79),(13,45),(12,30),(22,18),(38,17),(48,27)],red,navy,2)
 elif n=='reposicao_suspensa':
  rect(d,(9,9,87,87),gold,navy,16,3);stock(d);ell(d,(53,53,89,89),navy,white);line(d,[(65,63),(65,79)],white,4);line(d,[(77,63),(77,79)],white,4)
 elif n=='compra_bloqueada':
  ell(d,(11,11,85,85),red,navy,3);rect(d,(28,39,68,72),white,navy,5);d.arc(xy((34,23,62,56)),start=180,end=360,fill=white,width=5*S);line(d,[(20,76),(77,19)],navy,5)
 elif n=='reposicao_progresso':
  ell(d,(10,10,86,86),navy,white,2)
  d.arc(xy((17,17,79,79)),start=-90,end=150,fill=orange,width=7*S)
  for x in [34,48,62]:ell(d,(x-3,45,x+3,51),white)
 elif n in ['tile_permitido','tile_bloqueado']:
  color=green if n=='tile_permitido' else red
  poly(d,[(48,10),(88,47),(48,84),(8,47)],color,navy,3)
  check(d) if n=='tile_permitido' else close(d)
 elif n in ['desbloqueado','bloqueado']:
  a=green if n=='desbloqueado' else gray
  rect(d,(24,40,72,75),a,navy,8)
  d.arc(xy((31,17,65,59)),start=180,end=315 if n=='desbloqueado' else 360,fill=navy,width=6*S)
  ell(d,(44,49,52,60),navy)
 elif n=='brilho_evolucao':
  for x,y,r in [(48,48,32),(17,17,11),(80,18,12),(78,77,14)]:poly(d,[(x,y-r),(x+r*.2,y-r*.2),(x+r,y),(x+r*.2,y+r*.2),(x,y+r),(x-r*.2,y+r*.2),(x-r,y),(x-r*.2,y-r*.2)],gold,orange,1)
 else:
  ell(d,(23,10,73,68),orange,navy,3);poly(d,[(48,66),(42,75),(54,75)],orange,navy);line(d,[(48,75),(45,86)],navy,2);txt(d,(48,39),'%',26,white)
 save(im,f'estados/{n}.png');manifest.append(dict(arquivo=f'estados/{n}.png',categoria='estados',nota='Estado visual; motor fornece valor/ocorrência real.'))
# frames only, central cutout transparent; labels exact GDD, no stats or portraits generated.
for n,c,border in [('simples','#E9DDC1','#A89C83'),('comum','#5D9DDB','#C4D8EE'),('epica','#C99132','#F5D887'),('lendaria','#F47A16','#FFD18B')]:
 im=prepare(256,360);d=draw(im);rect(d,(5,5,251,355),navy,c,20,5);rect(d,(12,12,244,348),c,border,16,3);rect(d,(20,20,236,340),navy,None,13)
 # actual alpha opening portrait area
 d.rounded_rectangle(xy((29,42,227,244)),radius=9*S,fill=(0,0,0,0))
 rect(d,(28,21,228,40),c,None,7);txt(d,(128,30),n.upper().replace('EPICA','ÉPICA').replace('LENDARIA','LENDÁRIA'),13,navy if n=='simples' else white)
 rect(d,(29,249,227,279),white,c,6);rect(d,(29,284,227,335),navy,border,6,2)
 # data slots only; render labels/names/actual attributes from UI
 save(im,f'cartas/moldura_{n}.png',256,360);manifest.append(dict(arquivo=f'cartas/moldura_{n}.png',categoria='cartas',nota='Moldura transparente; preservar o retrato oficial e dados vigentes.'))
for n,label,c in [('oferta','OFERTA',orange),('liquidacao','LIQUIDAÇÃO',red),('evolucao','EVOLUÇÃO',blue)]:
 im=prepare(256,96);d=draw(im);rect(d,(4,4,252,92),navy,c,14,4);rect(d,(10,10,246,86),c,None,10);txt(d,(128,47),label,26,white);save(im,f'promocao/{n}.png',256,96);manifest.append(dict(arquivo=f'promocao/{n}.png',categoria='promocao',nota='Sem preço ou desconto inventado.'))
(P/'manifesto.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
# Preview sheet, labels below assets (not baked into icons).
rows=[x for x in manifest if x['categoria']!='cartas'];cols=8;w=112;h=116;out=Image.new('RGB',(cols*w,math.ceil(len(rows)/cols)*h+250),'#F4F1EB');dd=ImageDraw.Draw(out)
for i,x in enumerate(rows):
 im=Image.open(P/x['arquivo']);im.thumbnail((80,80));xx=(i%cols)*w+(w-im.width)//2;yy=(i//cols)*h+5;out.paste(im,(xx,yy),im)
 label=Path(x['arquivo']).stem.replace('_',' ');dd.text(((i%cols)*w+w/2,yy+84),label[:21],font=ImageFont.truetype(fontpath,9),fill=navy,anchor='mm')
yy=math.ceil(len(rows)/cols)*h
for i,n in enumerate(['simples','comum','epica','lendaria']):
 im=Image.open(P/'cartas'/('moldura_'+n+'.png'));im.thumbnail((168,218));out.paste(im,(i*224+(224-im.width)//2,yy+12),im)
out.save(P/'previa.png')
print(len(manifest),'arquivos PNG')
