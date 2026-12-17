"""Diagnóstico da estamina/humor (Análise early game). Uso: python3 simulacao-estamina-3-3.py cenarios.json saida.json"""
import json, sys, shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
arq=Path(__file__).resolve(); js=arq.with_suffix('.js').read_text(encoding='utf8')
cen=json.loads(Path(sys.argv[1]).read_text())
with ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(arq.parents[1]))) as sv, sync_playwright() as pw:
    Thread(target=sv.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
    errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.add_init_script("let seed=330915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
    p.goto(f'http://127.0.0.1:{sv.server_port}/amostra2/3d.html?debug')
    r=p.evaluate(js,{'cenarios':cen['cenarios'],'nv':cen['nv']}); assert not errs,errs
    Path(sys.argv[2]).write_text(json.dumps(r,ensure_ascii=False,indent=1)); b.close()
print('ok',len(r))
