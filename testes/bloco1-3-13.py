"""3.13 bloco 1 — Gestão com 3 categorias, Marcas por seleção de marca sem rolagem, contratação dentro de Funcionários/Estoque, rótulos da HUD
e passos novos do tutorial de contratação. Jogo real com ?semtutorial (e uma checagem do tutorial). 844x390 e 1280x800."""
import sys, threading, functools, http.server
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
CH = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CH, args=['--use-gl=swiftshader', '--no-sandbox'])
    for w, h_ in [(844, 390), (1280, 800)]:
        p = b.new_page(viewport={'width': w, 'height': h_}); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_timeout(3500)
        tag = f'{w}x{h_}'
        rot = lambda: p.evaluate("[...document.querySelectorAll('#painelGestao .pg-card b')].map(n=>n.textContent)")
        titulo = lambda: p.evaluate("document.querySelector('#pgTitulo').textContent")
        sel = lambda s: p.evaluate(f"(()=>{{const e=document.querySelector({s!r});if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
        clicar = lambda s: p.mouse.click(*sel(s))
        def card(txt):
            return p.evaluate("t=>{const e=[...document.querySelectorAll('#painelGestao .pg-card')].find(n=>n.querySelector('b').textContent.startsWith(t));if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", txt)
        ok(p.evaluate("document.querySelector('#barra [data-b=construir]').textContent.startsWith('Gestão') && document.querySelector('#barra [data-b=estoque]').textContent.startsWith('Construir')"), f'{tag} rótulos HUD')
        clicar('#barra [data-b=construir]'); p.wait_for_timeout(500)
        ok(rot() == ['Funcionários', 'Estoque', 'Relatórios'], f'{tag} home da Gestão {rot()}')
        # Estoque -> Marcas e contratos -> marca -> voltar -> voltar -> Estoque
        p.mouse.click(*card('Estoque')); p.wait_for_timeout(300)
        ok('Marcas e contratos' in rot(), f'{tag} Estoque sem Marcas e contratos {rot()}')
        p.mouse.click(*card('Marcas e contratos')); p.wait_for_timeout(300)
        ok(titulo() == 'Marcas' and p.evaluate("!document.querySelector('#painelGestao .pg-aba')"), f'{tag} seleção de marcas {titulo()}')
        ms = [t for t in rot() if not t.startswith('Confirmar')]
        ok(len(ms) >= 1, f'{tag} sem marcas {ms}')
        p.mouse.click(*card(ms[0])); p.wait_for_timeout(300)
        ok(titulo().startswith(ms[0]) or titulo() == 'Marca', f'{tag} aba da marca {titulo()}')
        sc = p.evaluate("(()=>{const c=document.querySelector('#painelGestao .pg-corpo');return [c.scrollHeight,c.clientHeight]})()")
        ok(sc[0] <= sc[1] + 2, f'{tag} aba da marca exige rolagem {sc} {rot()}')
        ok(any(t in ('Simples', 'Comum', 'Premium') for t in rot()), f'{tag} planos ausentes {rot()}')
        clicar('#painelGestao .pg-voltar'); p.wait_for_timeout(300)
        ok(titulo() == 'Marcas', f'{tag} voltar à seleção {titulo()}')
        clicar('#painelGestao .pg-voltar'); p.wait_for_timeout(300)
        ok(titulo() == 'Estoque', f'{tag} voltar ao Estoque {titulo()}')
        clicar('#painelGestao .pg-voltar'); p.wait_for_timeout(300)
        # Funcionários -> Contratar funcionários -> Campanhas
        p.mouse.click(*card('Funcion')); p.wait_for_timeout(300)
        ok('Contratar funcionários' in rot(), f'{tag} Funcionários sem Contratar {rot()}')
        p.mouse.click(*card('Contratar')); p.wait_for_timeout(300)
        ok(titulo() == 'Campanhas', f'{tag} campanhas {titulo()}')
        clicar('#painelGestao .pg-fechar'); p.wait_for_timeout(300)
        # HUD 'Construir' abre o catálogo
        clicar('#barra [data-b=estoque]'); p.wait_for_timeout(500)
        ok(p.evaluate('__catalogoUIRef.aberto()'), f'{tag} Construir não abriu o catálogo')
        ok(not errs, f'{tag} erros {errs}')
        p.close()
    # tutorial: passos novos
    p = b.new_page(viewport={'width': 844, 'height': 390}); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html'); p.wait_for_timeout(3500)
    ids = p.evaluate("(()=>{const t=__tutorialLimaRef.estado();return t.total})()")
    ok(ids == 11, f'tutorial com {ids} passos (esperado 11)')
    ok(not errs, f'tutorial erros {errs}')
    b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
