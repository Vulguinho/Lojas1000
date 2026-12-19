# Bônus visuais e funcionais dos setores (D-704..D-709): ativação, partículas, indicador, painel de informações, raridade
import shutil,sys,json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
falhas=[]
def ok(c,m):
    print(('OK  ' if c else 'FALHA ')+m)
    if not c: falhas.append(m)
INIT='window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}'
with ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory='/tmp/ondas')) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    br=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=br.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True); p.add_init_script(INIT)
    errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
    p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof passo==="function" && typeof __setoresRef!=="undefined"',polling=250)
    N=lambda n:p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
    N(40)
    v=p.evaluate("(()=>{const o=__amostra2_3d.funcLoja.ocupantesRef().filter(o=>o.funcao==='vendedor'&&o.tile);return o.map(x=>({id:x.contratadoId,pav:x.pavimento,x:x.tile.x,y:x.tile.y}))})()")
    print(v); ok(len(v)>0,'há vendedor com tile')
    v=v[0]
    # setor 1 cobrindo o vendedor; setor 2 em outro lugar
    r=p.evaluate(f"(()=>{{const S=__setoresRef.setores;const a=S.criar({{departamento:'sofas',pavimento:'{v['pav']}',area:{{x:{v['x']},y:{v['y']},w:1,h:1}}}});return a.ok?a.setor.id:a}})()")
    print(r); ok(isinstance(r,str),'setor criado sobre o vendedor')
    sid=r
    p.evaluate(f"__setoresRef.setores.designar('{v['id']}','{sid}'); __setoresAtualizar()"); N(2)
    ok(p.evaluate('__setoresRef.indBonus.ativos().length')==1,'bônus ativo com setorista dentro')
    ok(p.evaluate(f"__setoresRef.setores3d.estadoVisual('{sid}').ativo"),'setor 3D ativo')
    N(10)
    ev=p.evaluate(f"__setoresRef.setores3d.estadoVisual('{sid}')"); ok(ev['k']>0.5 and ev['brilhoVisivel'],f'brilho ligado {ev}')
    ok(ev['corContorno']==0xdfe6ee,'contorno simples = branco prateado')
    ok(p.evaluate('__setoresRef.setores3d.particulasAtivas()')>0,'partículas na ativação')
    ok(p.evaluate("document.querySelectorAll('#bonusSetor3d .st-bonus:not([hidden])').length")==1,'indicador visível acima do vendedor')
    p.screenshot(path='/tmp/b_ativo.png')
    # raridades
    for nv,cor in (('comum',0x4aa3ff),('premium',0xffc83d)):
        p.evaluate(f"__setoresRef.setores.definirNivel('{sid}','{nv}'); __setoresAtualizar()"); N(4)
        ok(p.evaluate(f"__setoresRef.setores3d.estadoVisual('{sid}').corContorno")==cor,f'contorno {nv}')
        ok(p.evaluate(f"__setoresRef.setores.bonusSetorista('{v['id']}','{v['pav']}',{v['x']},{v['y']}).nivel")==nv,f'bônus usa raridade {nv}')
    # painel de informações (toque na placa/piso → abrirInfo; também via API)
    p.evaluate(f"__setoresRef.ui.abrirInfo('{sid}')"); N(2)
    txt=p.inner_text('#setorInfo'); print(txt.replace('\n',' | '))
    ok('Sofás' in txt and 'Premium' in txt and '+20%' in txt and '−25%' in txt and 'Bônus ativo' in txt,'painel: departamento, raridade, bônus, ativo')
    p.screenshot(path='/tmp/b_info.png')
    # atribuição pelo painel
    p.locator('#setorInfo [data-i=atribuir]').tap(); N(3)
    ok(p.evaluate('__setoresRef.ui.aberto()') and p.evaluate('__setoresRef.ui.infoAberta()') is None,'botão leva à atribuição de setoristas')
    # setorista sai da área: designado a outro setor distante → inativo, efeito desliga
    r2=p.evaluate(f"(()=>{{const S=__setoresRef.setores;const a=S.criar({{departamento:'refrigeradores',pavimento:'{v['pav']}',area:{{x:{v['x']+6},y:{v['y']},w:2,h:2}}}});return a.ok?a.setor.id:a}})()")
    p.evaluate(f"__setoresRef.setores.designar('{v['id']}','{r2}'); __setoresAtualizar()"); N(20)
    ok(p.evaluate('__setoresRef.indBonus.ativos().length')==0,'setorista fora do próprio setor: bônus inativo')
    ok(p.evaluate(f"__setoresRef.setores3d.estadoVisual('{sid}').k")<0.05,'brilho apagado')
    ok(p.evaluate("document.querySelectorAll('#bonusSetor3d .st-bonus').length")==0,'indicador removido')
    ok(p.evaluate(f"__setoresRef.setores.bonusSetorista('{v['id']}','{v['pav']}',{v['x']},{v['y']}).negociacao")==1,'bônus neutro fora do setor')
    # toque real no piso livre do setor abre o painel
    p.evaluate('__setoresRef.ui.fecharInfo(); __setoresRef.ui.fechar()'); N(2)
    r3=p.evaluate("__setoresRef.setores.criar({departamento:'sofas',pavimento:'terreo',area:{x:8,y:14,w:4,h:3}})"); print(r3); r3=r3['setor']['id']; p.evaluate('__setoresAtualizar()'); N(3)
    pt=p.evaluate("""(()=>{const {scene,cam}=__amostra2_3d;const g=scene.getObjectByName('setor-setor-2');const v=new g.position.constructor(10,0.06,15.5);g.parent.localToWorld(v);v.project(cam);const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}})()""")
    p.touchscreen.tap(pt['x'],pt['y']); N(3)
    ok(p.evaluate('__setoresRef.ui.infoAberta()')==r3,'toque no piso livre do setor abre o painel')
    p.evaluate('__setoresRef.ui.fecharInfo()'); N(2)
    pl=p.evaluate("""(()=>{const ID="""+json.dumps(r3)+""";const {scene,cam}=__amostra2_3d;const g=scene.getObjectByName('setor-'+ID);let m;g.traverse(o=>{if(o.name==='placa')m=o});const v=m.getWorldPosition(new m.position.constructor());v.project(cam);const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}})()""")
    p.touchscreen.tap(pl['x'],pl['y']); N(3)
    ok(p.evaluate('__setoresRef.ui.infoAberta()')==r3,'toque na placa abre o painel')
    ok(not errs,f'sem erros de página {errs[:2]}')
    br.close()
print('FALHAS:',falhas); sys.exit(1 if falhas else 0)
