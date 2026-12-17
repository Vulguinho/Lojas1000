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
teste = (arquivo.parent/'gestao-caixas.js').read_text(encoding='utf8')
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w,h in [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]:
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("const real=Math.random;Math.random=()=>window.sorteios?.length ? sorteios.shift() : real()")
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semequipeinicial')
        p.evaluate(teste)
        def tocar_balcao():
            p.touchscreen.tap(*p.evaluate('tGestao.ponto()'))
            assert p.locator('#gestaoCaixas').is_visible()

        tocar_balcao()
        p.get_by_role('button',name='Contratar caixas',exact=True).tap()
        for nivel,saldo in [(2,1400000),(3,1150000),(4,650000)]:
            p.get_by_role('button',name='Desbloquear próximo caixa',exact=True).tap()
            assert p.evaluate('__economiaRef.saldo()')>saldo
            p.get_by_role('button',name='Confirmar compra por',exact=False).tap()
            assert p.evaluate('__economiaRef.saldo()')==saldo
            assert p.evaluate('__operadorasFixasRef.bonus().ativos')==nivel
            assert 'Transação concluída' in p.locator('#gestaoCaixas').inner_text()
        p.get_by_role('button',name='Desativar caixa-4',exact=True).tap()
        p.get_by_role('button',name='Fechar administração').tap()
        p.evaluate('__recrUIRef.api().avancarMes()') # calendário real da sessão
        assert p.evaluate('__economiaRef.saldo()')==560000 # D-661: todos os caixas pagam salário
        assert p.evaluate('__economiaRef.estado().folhas[0].ativos')==3
        p.evaluate("__economiaRef.registrar({id:'fixture-debito',origem:'fixture-teste',tipo:'despesa',centavos:560000})")
        assert p.evaluate('__economiaRef.saldo()')==0
        assert not erros,erros
        p.close()
        print(w,h,'OK',flush=True)
    browser.close()
    servidor.shutdown()
