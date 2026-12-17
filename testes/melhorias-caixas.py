"""Pós-negociação no Chromium com planta e movimento reais. Execute com Python + Playwright."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil
import sys
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
teste = arquivo.with_suffix('.js').read_text(encoding='utf8')
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w,h in [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]:
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("const real=Math.random;Math.random=()=>window.sorteios?.length ? sorteios.shift() : real()")
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
        p.evaluate(teste)
        p.touchscreen.tap(*p.evaluate('tGestao.ponto()'))
        p.get_by_role('button',name='Melhorias',exact=True).tap()
        assert p.locator('#gestaoCaixas [data-estado=bloqueada]').count()==2
        assert 'Melhorias adquiridas: 0' in p.locator('#gestaoCaixas').inner_text()
        assert 'definição oficial' in p.locator('#gestaoCaixas').inner_text()
        antes=p.evaluate('__operadorasFixasRef.bonus()')
        p.evaluate('tGestao.fixture()')
        assert p.locator('#gestaoCaixas [data-estado=adquirida]').count()==1
        assert p.locator('#gestaoCaixas [data-estado=disponivel]').count()==1
        assert p.locator('#gestaoCaixas [data-estado=bloqueada]').count()==2
        assert all(b.is_disabled() for b in p.get_by_role('button',name='Comprar melhoria',exact=True).all())
        assert p.evaluate('__operadorasFixasRef.bonus()')==antes
        p.reload()
        p.wait_for_function('!!window.__operadorasFixasRef')
        assert p.evaluate('__operadorasFixasRef.melhorias.estado().adquiridas')==['fixture-1']
        assert p.evaluate('__operadorasFixasRef.bonus()')==antes
        assert p.evaluate('__operadorasFixasRef.melhorias.resumo().every(c=>!c.niveis.length)')
        assert not erros, erros
        p.close()
        print(w,h,'OK',flush=True)
    browser.close()
