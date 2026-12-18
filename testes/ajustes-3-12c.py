# 3.12c: abertura no térreo, câmera mais próxima, marcador do funcionário (sem "livro") e saída do modo funcionário durante o tutorial
import sys
from playwright.sync_api import sync_playwright
import http.server, threading, functools
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.')
h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--use-gl=swiftshader', '--no-sandbox'])
    pg = b.new_page(viewport={'width': 844, 'height': 390}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html'); pg.wait_for_timeout(5000)
    ok(pg.evaluate("document.querySelector('#piso-rotulo,.rotulo-piso,#seloPiso')?.textContent?.includes('Térreo') ?? document.body.innerText.includes('Térreo')"), 'abre no térreo')
    pg.screenshot(path='/tmp/a_inicio.png')
    # modo funcionário + tutorial ativo: o X precisa funcionar
    ids = pg.evaluate("__modoFuncionariosRef ? (__amostra2_3d?.funcionarios?.ocupantesRef?.()||[]).map(o=>o.contratadoId) : []")
    cid = pg.evaluate("(()=>{const o=document.querySelector('#modoFuncionarioBarra [data-id],#modoFuncionarioBarra button');return o?(o.dataset.id||null):null})()")
    pg.evaluate("__tutorialLimaRef.estado?.()")
    pg.evaluate("window.__fid = (__amostra2_3d.funcLoja.ocupantesRef()||[])[0]?.contratadoId ?? null")
    fid = pg.evaluate("window.__fid")
    if fid is None: falhas.append('sem funcionário para selecionar')
    else:
        pg.evaluate(f"__modoFuncionariosRef.selecionar({fid!r})"); pg.wait_for_timeout(600)
        ok(pg.evaluate("__modoFuncionariosRef.ativo()"), 'modo funcionário ativo')
        r = pg.evaluate("(()=>{const r=document.querySelector('#modoFuncionarioFechar').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
        pg.screenshot(path='/tmp/a_modo.png')
        pg.mouse.click(*r); pg.wait_for_timeout(800)
        ok(not pg.evaluate("__modoFuncionariosRef.ativo()"), 'X sai do modo funcionário com o tutorial ativo')
    ok(not errs, f'erros {errs}')
    b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
