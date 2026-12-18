"""3.12a: personagens GLB (kits 08/09/14) — carga, cada tipo, rotinas, LOD no jogo real, fallback com GLB bloqueado, 40 NPCs, 2+ resoluções.
Capturas opcionais: argumento 1 = pasta. RESOLUCOES=844x390,... filtra. Um navegador por vez (máquina de 2 núcleos). CHROME=caminho do executável (padrão: chromium ou google-chrome)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json, os, shutil, sys
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
teste = arquivo.with_suffix('.js').read_text(encoding='utf8')
saidas = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if saidas: saidas.mkdir(parents=True, exist_ok=True)
RES = [(844, 390), (1280, 800)]
if os.environ.get('RESOLUCOES'): RES = [tuple(int(v) for v in r.split('x')) for r in os.environ['RESOLUCOES'].split(',')]
CHROME = os.environ.get('CHROME') or shutil.which('chromium') or shutil.which('google-chrome')

def ok(c, m):
    if not c: raise AssertionError(m)

def abrir(browser, servidor, w, h, bloquear=False):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
    erros = []
    p.on('pageerror', lambda e: erros.append(str(e)))
    if not bloquear: p.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and '404' not in m.text and erros.append('console: ' + m.text))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.add_init_script("let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
    if bloquear: p.route('**/modelos/personagens/*.glb', lambda r: r.abort())
    p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial&inicio=superior')
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
    p.evaluate(teste)
    return p, erros

resultados = {}
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=CHROME, args=['--enable-unsafe-swiftshader', '--no-sandbox'])
    for w, h in RES:
        tag = f'{w}x{h}'; p = None
        try:
            p, erros = abrir(browser, servidor, w, h)
            r = resultados[tag] = {}
            for nome in ('carga', 'rotinas', 'escolha', 'tipos'):
                r[nome] = p.evaluate(f'()=>__T.{nome}()')
            r['jogo'] = p.evaluate('()=>__T.jogo()')
            if saidas: p.screenshot(path=str(saidas / f'{tag}-funcionarios.png'))
            r['clientes'] = p.evaluate('()=>__T.clientes()')
            if saidas: p.screenshot(path=str(saidas / f'{tag}-clientes.png'))
            r['multidao'] = p.evaluate(f'()=>__T.multidao([{w},{h}])')
            if saidas:
                import base64
                url = p.evaluate('()=>window.__multidaoFoto'); (saidas / f'{tag}-multidao14.png').write_bytes(base64.b64decode(url.split(',')[1]))
            ok(not erros, f'{tag}: erros {erros}')
            p.close(); p = None
            p, erros = abrir(browser, servidor, w, h, bloquear=True)
            r['fallback'] = p.evaluate('()=>__T.fallback()')
            if saidas: p.screenshot(path=str(saidas / f'{tag}-fallback.png'))
            ok(not erros, f'{tag}: erros no fallback {erros}')
            print(tag, 'OK', flush=True)
        except Exception as e:
            print(tag, 'FALHA', e, flush=True); resultados[tag] = {'falha': str(e)}
            if p and saidas:
                try: p.screenshot(path=str(saidas / f'{tag}-falha.png'))
                except Exception: pass
        finally:
            if p: p.close()
    browser.close()
print(json.dumps(resultados, ensure_ascii=False, indent=1))
sys.exit(1 if any('falha' in v for v in resultados.values()) else 0)
