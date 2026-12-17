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
        def tocar_balcao():
            p.touchscreen.tap(*p.evaluate('tGestao.ponto()'))
            assert p.locator('#gestaoCaixas').is_visible()
        tocar_balcao()
        p.get_by_role('button',name='Contratar caixas',exact=True).tap()
        assert 'Caixas desbloqueados: 1/4' in p.locator('#gestaoCaixas').inner_text()
        assert 'R$ 1.000' in p.locator('#gestaoCaixas').inner_text()
        assert 'R$ 600' in p.locator('#gestaoCaixas').inner_text()
        assert p.get_by_role('button',name='Desbloquear próximo caixa').is_enabled()
        assert p.evaluate('__economiaRef.saldo()')==1500000
        p.get_by_role('button',name='Desativar caixa-1',exact=True).tap()
        assert 'Ativos: 0' in p.locator('#gestaoCaixas').inner_text()
        p.get_by_role('button',name='Ativar caixa-1',exact=True).tap()
        p.get_by_role('button',name='Voltar',exact=True).tap()
        p.get_by_role('button',name='Melhorias',exact=True).tap()
        assert 'Agilidade' in p.locator('#gestaoCaixas').inner_text()
        assert 'Organização' in p.locator('#gestaoCaixas').inner_text()
        assert 'anterior' in p.locator('#gestaoCaixas').inner_text()
        p.get_by_role('button',name='Fechar administração').tap()
        assert p.locator('#gestaoCaixas').is_hidden()
        az=p.evaluate('__camEstado.azimute')
        cdp=p.context.new_cdp_session(p)
        for i in range(5):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',touchPoints=[dict(x=20+i*12,y=55,id=1)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        assert p.evaluate('__camEstado.azimute') != az
        assert p.locator('#gestaoCaixas').is_hidden()
        p.evaluate('tGestao.prepararQuatro()')
        tocar_balcao()
        p.get_by_role('button',name='Contratar caixas',exact=True).tap()
        assert 'Caixas desbloqueados: 4/4' in p.locator('#gestaoCaixas').inner_text()
        assert 'Agilidade: 12%' in p.locator('#gestaoCaixas').inner_text()
        assert 'Organização: 9%' in p.locator('#gestaoCaixas').inner_text()
        assert 'R$ 1200' in p.locator('#gestaoCaixas').inner_text()
        p.get_by_role('button',name='Desativar caixa-4',exact=True).tap()
        assert 'Agilidade: 8%' in p.locator('#gestaoCaixas').inner_text()
        assert 'R$ 900' in p.locator('#gestaoCaixas').inner_text()
        p.get_by_role('button',name='Fechar administração').tap()
        p.evaluate('tGestao.selecionarOperadora()')
        assert p.locator('#modoFuncionarioPainel').is_visible()
        assert p.locator('#gestaoCaixas').is_hidden()
        p.locator('#modoFuncionarioFechar').tap()
        p.evaluate('tGestao.terreo()')
        p.touchscreen.tap(w/2,h/2)
        assert p.locator('#gestaoCaixas').is_hidden()

        assert not erros, erros
        p.close()
        print(w,h,'OK',flush=True)
    browser.close()
