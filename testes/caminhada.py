"""Comparação Normal/Dinâmico no Chromium com planta, personagens e pagamentos reais. Execute com Python + Playwright."""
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
        for modo in ['normal','dinamico','dinamico13225','dinamico145475']:
            p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
            erros = []
            p.on('pageerror', lambda e: erros.append(str(e)))
            p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
            p.add_init_script("let seed=260514;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
            p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?debug')
            p.locator('#btnCampanhas').tap()
            p.locator('.rc-caminhada').select_option(modo)
            assert p.evaluate('__caminhadaTesteRef.estado().modo')==modo
            p.locator('.rc-fechar').tap()
            print(w,h,modo,p.evaluate(teste),flush=True)
            assert not erros, erros
            p.close()
            print(w,h,modo,'OK',flush=True)
    browser.close()
