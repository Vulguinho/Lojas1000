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
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial&inicio=superior')
        p.evaluate(teste)
        def tocar_funcionario(tipo):
            x,y=p.evaluate('tipo=>tUI.ponto(tipo)',tipo)
            assert 0<x<w and 0<y<h,(tipo,x,y,w,h)
            p.touchscreen.tap(x,y)
            assert p.evaluate('__modoFuncionariosRef.estado().contratadoId')==p.evaluate('tUI.idAtual'),(tipo,x,y,w,h,p.evaluate('__zoomMag.zoom'))
            p.locator('#modoFuncionarioFechar').tap()
            p.evaluate('tUI.frames(45)')
        for zoom in [1.3,1.5,1.9]:
            p.evaluate('z=>tUI.terreo(z)',zoom)
            for parte in ['cabeca','corpo','pes','margem']:
                tocar_funcionario(parte)
        p.evaluate('tUI.mover()')
        tocar_funcionario('cabeca')
        p.evaluate('tUI.sobrepostos()')
        tocar_funcionario('corpo')
        for zoom in [0.8,1.4]:
            p.evaluate('z=>tUI.superior(z)',zoom)
            for parte in ['cabeca','corpo','pes','margem']:
                tocar_funcionario(parte)
        p.evaluate('tUI.superior()')
        p.touchscreen.tap(*p.evaluate('tUI.admin()'))
        assert p.locator('#gestaoCaixas').is_visible()
        assert p.evaluate('__operadorasFixasRef.resumo().length')==4
        p.get_by_role('button',name='Contratar caixas',exact=True).tap()
        p.get_by_role('button',name='Fechar administração').tap()
        p.evaluate('tUI.frames(5)')
        xy=p.evaluate('tUI.admin(true)');p.touchscreen.tap(*xy)
        assert p.locator('#gestaoCaixas').is_visible(), (xy,w,h,p.evaluate('__modoFuncionariosRef.estado()'))
        p.get_by_role('button',name='Melhorias',exact=True).tap()
        p.get_by_role('button',name='Fechar administração').tap()
        p.evaluate('tUI.terreo(2.1);tUI.construir()')
        p.touchscreen.tap(*p.evaluate("tUI.ponto('cabeca')"))
        assert not p.evaluate('__modoFuncionariosRef.ativo()')
        p.evaluate('__construcaoRef.cancelar()')
        p.evaluate('tUI.superior()')
        xy=p.evaluate('tUI.admin()')
        cdp=p.context.new_cdp_session(p)
        for i in range(5):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',touchPoints=[dict(x=xy[0]-i*12,y=xy[1],id=1)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        assert p.locator('#gestaoCaixas').is_hidden()
        assert not p.evaluate('__modoFuncionariosRef.ativo()')
        assert not erros, erros
        p.close()
        print(w,h,'OK',flush=True)
    browser.close()
