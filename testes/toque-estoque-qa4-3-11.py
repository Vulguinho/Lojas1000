"""QA4 3.11: toque na sala do estoque (pavimento superior) no jogo REAL (sem ?debug) deve abrir o painel de Gestão em Estoque/Depósito
e MANTÊ-LO aberto. Reprodução do defeito do clique fantasma: o painel abre no pointerup, mas o 'click' sintetizado atinge o fundo do painel e o fecha.
Execute com Python + Playwright."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
RES = [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]
PONTOS = """async () => { const T = await import('./js3d/vendor/three.module.min.js'); const {cenaLoja, cam, renderer} = __amostra2_3d;
  __definirZoom(0); for (let i = 0; i < 60; i++) passo(); cam.updateMatrixWorld();
  const a = __amostra2_3d.dados.superior.estoque, g = cenaLoja.grupoSuperior, rect = renderer.domElement.getBoundingClientRect(), r = [];
  for (const fx of [0.5, 0.3, 0.7]) for (const fz of [0.5, 0.3, 0.7]) for (const hy of [4, 4.5, 5.5]) {
    const p = g.localToWorld(new T.Vector3(a.x + a.w * fx, hy, a.y + a.h * fz)).project(cam);
    const cx = rect.left + (p.x + 1) / 2 * rect.width, cy = rect.top + (1 - p.y) / 2 * rect.height;
    if (cx > 0 && cx < rect.width && cy > 0 && cy < rect.height) r.push([cx, cy]); }
  return r; }"""
falhas = []
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w, h in RES:
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial&inicio=superior')
        p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"')
        p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
        pts = p.evaluate(PONTOS); assert pts
        abriu = 0
        for cx, cy in pts:
            p.touchscreen.tap(cx, cy); p.wait_for_timeout(120); p.evaluate('()=>{for(let i=0;i<3;i++)passo()}')
            est = p.evaluate('__painelGestaoRef.estado()')
            if est['aberto'] and est['pilha'][-1]['tela'] == 'deposito': abriu += 1; p.evaluate('__painelGestaoRef.fechar()')
        print(f'{w}x{h}', {'pontos': len(pts), 'abriu_e_manteve': abriu}, flush=True)
        if not abriu: falhas.append((f'{w}x{h}', len(pts)))
        assert not erros, erros
        p.close()
    browser.close()
assert not falhas, ('toque na sala do estoque não mantém o painel aberto', falhas)
print('OK toque-estoque-qa4-3-11')
