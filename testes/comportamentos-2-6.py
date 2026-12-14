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
    for w,h in [(412,860),(360,740),(844,390),(740,360),(768,1024),(1024,768),(820,1180)]:
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("let seed=260514;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?debug')
        print(w,h,p.evaluate(teste),flush=True)
        p.locator('#btnCampanhas').tap()
        assert p.locator('.rc-abordagem').input_value()=='automatico'
        assert p.locator('.rc-abordagem option').count()==4
        for modo in ['produto','aguardar','vendedor','automatico']:
            p.locator('.rc-abordagem').select_option(modo)
            assert p.locator('.rc-abordagem').input_value()==modo
        p.locator('.rc-fechar').tap()
        assert not erros, erros
        p.close()
        print(w,h,'OK',flush=True)
    browser.close()
