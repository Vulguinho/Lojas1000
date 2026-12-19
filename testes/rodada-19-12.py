# Rodada 19/12: bloco1 (saldo/TV no departamento), bloco2 (skins no zoom-out), bloco3 (pulso Gestão), bloco4 (tutorial Setores por toque)
import shutil,sys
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
    def abrir(q=''):
        p=br.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True); p.add_init_script(INIT)
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html{q}'); p.wait_for_function('typeof passo==="function" && typeof __tutorialLimaRef!=="undefined"',polling=250)
        p.wait_for_function('__amostra2_3d.func3d!==undefined',polling=250); return p
    N=lambda p,n:p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
    # ---- bloco 1 + 3 + 2 (sem tutorial)
    p=abrir('?semtutorial'); N(p,20)
    txt=p.inner_text('body'); ok('6.000,00' in txt,'saldo inicial R$ 6.000 no HUD')
    ok(p.evaluate("import('/amostra2/dados/setores.js').then(m=>Object.keys(m.DEPARTAMENTOS).find(k=>m.DEPARTAMENTOS[k].estruturas.includes('setor_tv')))")=='portateis','setor_tv pertence ao departamento portateis (Eletrônicos e Portáteis)')
    ok(p.evaluate("import('/amostra2/dados/setores.js').then(m=>m.DEPARTAMENTOS.portateis.nome)")=='Eletrônicos e Portáteis','nome do departamento')
    # bloco 3
    ok(p.evaluate('__campanhaDisponivel()')==True,'campanha disponível no início (saldo 6.000)')
    ok(p.evaluate("document.querySelector('#barra [data-b=\"construir\"]').classList.contains('rec-disponivel')"),'botão Gestão pulsa')
    p.screenshot(path='/tmp/r_pulso.png')
    p.evaluate("__recrUIRef?.api?.().iniciarCampanha('panfletagem')") if False else None
    p.evaluate("(()=>{const r=document.querySelector('#barra');})()")
    p.close()
    # ---- bloco 2: zoom-out máximo mantém GLB
    p=abrir('?semtutorial&autoabrir'); N(p,30)
    p.wait_for_function('__amostra2_3d.func3d!==undefined')
    res={}
    for z in (2.2,1.6,1.0,0.6):
        p.evaluate(f'__definirZoom({z})'); N(p,12)
        res[z]=p.evaluate("""(()=>{const {scene,cam}=__amostra2_3d;let vis=0,glb=0,tot=0;const v=new cam.position.constructor();
          scene.traverse(o=>{const g=o.userData&&o.userData.glb;if(!g||!g.pai)return;tot++;let ok=true;for(let q=o;q;q=q.parent)if(!q.visible){ok=false;break}
            if(!ok)return;o.updateWorldMatrix(true,false);v.setFromMatrixPosition(o.matrixWorld).project(cam);if(Math.abs(v.x)>1||v.y<-1||v.y>1)return;vis++;if(g.modo==='glb')glb++});
          return {tot,visiveis:vis,glb}})()""")
    print(res)
    for z,r in res.items(): ok(r['visiveis']>0 and r['glb']==r['visiveis'],f'zoom {z}: todos os personagens com GLB {r}')
    p.close()
    # ---- bloco 4: tutorial por toque
    p=abrir(); N(p,10)
    while p.evaluate('__tutorialLimaRef.estado().passoId')!='setores-abrir': p.evaluate('__tutorialLimaRef.avancar()'); N(p,4)
    N(p,6)
    r=p.evaluate("(()=>{const b=document.querySelector('#btnsetores').getBoundingClientRect();const t=document.querySelector('#tutorialLima .tl-balao').getBoundingClientRect();const cx=b.x+b.width/2,cy=b.y+b.height/2;return {sobre:!(t.right<b.left||t.left>b.right||t.bottom<b.top||t.top>b.bottom),topo:document.elementFromPoint(cx,cy).closest('#btnsetores')!==null}})()")
    ok(not r['sobre'] and r['topo'],f'abrir: balão não cobre o botão e o toque chega nele {r}')
    p.locator('#btnsetores').tap(); N(p,8)
    ok(p.evaluate('__tutorialLimaRef.estado().passoId')=='setores-criar','toque em Setores avança o tutorial')
    r=p.evaluate("(()=>{const t=document.querySelector('#tutorialLima .tl-balao').getBoundingClientRect();const pn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('+ Sofás')).getBoundingClientRect();const cx=pn.x+pn.width/2,cy=pn.y+pn.height/2;return {cobre:!(t.right<pn.left||t.left>pn.right||t.bottom<pn.top||t.top>pn.bottom),topo:document.elementFromPoint(cx,cy).closest('button')?.textContent}})()")
    ok(not r['cobre'] and '+ Sofás' in (r['topo'] or ''),f'criar: balão não cobre "+ Sofás" {r}')
    p.get_by_text('+ Sofás').tap(); N(p,8)
    p.screenshot(path='/tmp/r_tut.png')
    br.close()
print('FALHAS:',falhas); sys.exit(1 if falhas else 0)
