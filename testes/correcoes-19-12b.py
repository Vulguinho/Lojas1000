import shutil,sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
f=[]
def ok(c,m):
    print(('OK  ' if c else 'FALHA ')+m)
    if not c: f.append(m)
INIT='window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}'
with ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory='/tmp/ondas')) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    br=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=br.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True); p.add_init_script(INIT)
    p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof passo==="function" && typeof __recrUIRef!=="undefined"',polling=250)
    N=lambda n:p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
    N(30)
    pul=p.evaluate("[...document.querySelectorAll('#barra button.rec-disponivel')].map(b=>b.textContent.trim())"); print(pul)
    ok(len(pul)==1 and pul[0].startswith('Gestão'),'pulso só no botão Gestão')
    p.evaluate("__recrUIRef.api().iniciarCampanha('panfletagem')"); N(10)
    ok(p.evaluate("document.querySelectorAll('#barra button.rec-disponivel').length")==0,'pulso some com campanha em andamento')
    p.evaluate("__recrUIRef.api().avancarDias(30)"); N(10)
    t=p.inner_text('#anuncioRecrutamento'); print(t.replace('\n',' | '))
    ok('Campanha concluída' in t and 'candidato' in t and p.is_visible('#anuncioRecrutamento'),'anúncio de campanha concluída')
    p.locator('#anuncioRecrutamento [data-a=ver]').tap(); N(5)
    ok(p.evaluate('__painelGestaoRef.aberto()') and not p.is_visible('#anuncioRecrutamento'),'Ver candidatos abre Gestão e fecha o anúncio')
    br.close()
print('FALHAS:',f); sys.exit(1 if f else 0)
