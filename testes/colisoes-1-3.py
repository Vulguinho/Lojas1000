"""Execute com Python + Playwright e Chromium. Uma pasta opcional recebe as capturas."""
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
    for piso in ('terreo', 'superior'):
        page = browser.new_page(viewport={'width': 950, 'height': 840}, has_touch=True, is_mobile=True)
        erros = []
        page.on('pageerror', lambda e: erros.append(str(e)))
        page.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        page.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html')
        page.evaluate('p=>__zoomMag.definirPavimento(p)', piso)
        page.evaluate('z=>{__definirZoom(z); for(let i=0;i<9;i++) passo()}', 2 if piso=='terreo' else 1)
        print(page.evaluate(teste, piso), flush=True)
        for angulo in (35, 125, 215, 305):
            page.evaluate('a=>vista(a)', angulo)
            if len(sys.argv)>1:
                pasta = Path(sys.argv[1])
                pasta.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=pasta / f'{piso}-{angulo}.png')
        assert not erros, erros
        page.close()
    browser.close()
    servidor.shutdown()
