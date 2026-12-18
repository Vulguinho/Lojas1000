"""3.12a — Kit 15 (interface), cartas aprovadas e Sr. Lima oficial/GIFs originais no jogo real (3d.html), nas 7 resoluções horizontais.
Confere: imagens sem 404; GIFs servidos idênticos ao manifesto (SHA-256); retrato e GIF por passo do tutorial; categorias do catálogo, ícones do painel e da HUD;
cartas (hoje sem vínculo no cadastro => desenho por código; com vínculo injetado => carta original inteira; imagem quebrada => desenho); fallback com imagens bloqueadas;
peso carregado por fase (lazy). Capturas opcionais: argumento 1 = pasta. RESOLUCOES=844x390,... filtra. Um navegador por vez."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json, shutil, sys, os
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

arq = Path(__file__).resolve(); raiz = arq.parents[1]
JS = arq.with_suffix('.js').read_text(encoding='utf8')
saidas = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if saidas: saidas.mkdir(parents=True, exist_ok=True)
RES = [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]
if os.environ.get('RESOLUCOES'): RES = [tuple(int(v) for v in r.split('x')) for r in os.environ['RESOLUCOES'].split(',')]
falhas = []
def ok(c, m):
    if not c: raise AssertionError(m)

man_lima = {m['arquivo']: m for m in json.loads((raiz / 'amostra2/assets-ui/sr_lima/manifesto.json').read_text(encoding='utf8'))}
ESPERADO = {'apresentacao': 'retrato', 'equipe': 'escrevendo1', 'contratar-menu': 'escrevendo1', 'contratar-campanha': 'escrevendo1', 'contrato': 'papeis', 'estoque': 'escrevendo2', 'expositores': 'retomando',
            'abastecer': 'retrato', 'sem-prateleira': 'retomando', 'contratos-pagos': 'papeis', 'primeiro-expediente': 'retrato'}
GIF = {'escrevendo1': '01_escrevendo.gif', 'escrevendo2': '02_escrevendo.gif', 'papeis': '03_alinhando_papeis.gif', 'retomando': '04_retomando_escrita.gif'}
peso = {}   # fase -> {url: bytes}
def abrir(browser, srv, w, h, query, fase, bloquear=False, reduzir=False):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True, reduced_motion='reduce' if reduzir else 'no-preference')
    erros, ruins = [], []
    p.on('pageerror', lambda e: erros.append(str(e)))
    if not bloquear: p.on('console', lambda m: m.type == 'error' and 'favicon' not in (m.location.get('url') or '') and erros.append('console: ' + m.text + ' @' + (m.location.get('url') or '')))
    def resp(r):
        if r.status >= 400 and not r.url.endswith('/favicon.ico'): ruins.append((r.status, r.url))   # qualquer 404 do jogo (favicon é do navegador)
        if '/assets-ui/' not in r.url: return
        try: n = len(r.body())
        except Exception: n = 0
        peso.setdefault(fase, {})[r.url.split('/assets-ui/')[1]] = n
    p.on('response', resp)
    if bloquear: p.route('**/assets-ui/**', lambda r: r.abort())
    p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html{query}')
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof __painelGestaoRef!=="undefined"', timeout=30000, polling=250)
    p.wait_for_timeout(600)
    p.evaluate(JS)
    return p, erros, ruins

def foto(p, nome, tag):
    if saidas: p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(raiz))) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'), args=['--enable-unsafe-swiftshader'])
    for w, h in RES:
        tag = f'{w}x{h}'; p = None; peso.clear()
        try:
            # ---- 1) tutorial real: retrato no início, GIF original por passo (lazy), geometria e SHA dos GIFs
            p, erros, ruins = abrir(browser, srv, w, h, '', 'tutorial')
            p.wait_for_function('document.querySelector("#tutorialLima .tl-rosto")?.dataset.fonte==="retrato"', timeout=10000)
            av = p.evaluate('__k15.avatar()')
            ok(av['ok'] and av['w'] == 360 and av['css'] == 'none', f'retrato oficial {av}')
            ok(not any(u.endswith('.gif') for u in peso.get('tutorial', {})), 'nenhum GIF pedido antes do passo que o usa (lazy)')
            foto(p, 'tutorial-retrato', tag)
            vistos = {}
            for i in range(11):
                st = p.evaluate('__k15.passo()'); pid = st['passoId']; alvo = ESPERADO[pid]
                p.wait_for_function(f'document.querySelector("#tutorialLima .tl-rosto")?.dataset.fonte=={alvo!r}', timeout=10000)
                av = p.evaluate('__k15.avatar()')
                ok(av['ok'] and av['fonte'] == alvo, f'passo {pid}: avatar {av}')
                if alvo != 'retrato':
                    ok(av['src'].endswith('/' + GIF[alvo]), f'passo {pid}: GIF errado {av["src"]}')
                    m = man_lima[GIF[alvo]]; ok(av['w'] == m['dimensoes'][0], f'passo {pid}: dimensões do GIF {av["w"]} != {m["dimensoes"]}')
                    if alvo not in vistos: ok(p.evaluate(f'__k15.gifIntacto({av["src"]!r}, {m["sha256"]!r})'), f'{GIF[alvo]} servido diferente do original'); vistos[alvo] = 1
                    ok(av['rosto']['w'] >= 48 and av['rosto']['t'] >= 0 and av['rosto']['b'] <= h, f'avatar fora da tela/pequeno {av["rosto"]}')
                bal = p.evaluate('__k15.retang(document.querySelector("#tutorialLima .tl-balao"))')
                ok(bal['l'] >= 0 and bal['t'] >= 0 and bal['r'] <= w and bal['b'] <= h, f'{pid}: balão fora da tela {bal}')
                for s in ('#selo', '#marca', '#hudStatus', '#barra'):
                    o = p.evaluate(f'__k15.retang(document.querySelector({s!r}))')
                    if o: ok(bal['r'] <= o['l'] or o['r'] <= bal['l'] or bal['b'] <= o['t'] or o['b'] <= bal['t'], f'{pid}: balão cobre {s} {bal} {o}')
                if pid in ('equipe', 'abastecer'): foto(p, f'tutorial-{pid}', tag)
                p.evaluate('__tutorialLimaRef.avancar()')
            ok(set(vistos) == set(GIF), 'os 4 GIFs foram usados')
            ok(not ruins and not erros, f'404/erros {ruins} {erros}'); p.close()
            # ---- 1b) movimento reduzido: só o retrato
            p, erros, ruins = abrir(browser, srv, w, h, '', 'tutorial-movimento-reduzido', reduzir=True)
            p.evaluate('__tutorialLimaRef.avancar()')
            p.wait_for_timeout(800)
            av = p.evaluate('__k15.avatar()'); ok(av['fonte'] == 'retrato' and not any(u.endswith('.gif') for u in peso.get('tutorial-movimento-reduzido', {})), f'movimento reduzido deve usar o retrato {av}'); p.close()

            # ---- 2) catálogo, painel de Gestão e HUD (sem tutorial)
            p, erros, ruins = abrir(browser, srv, w, h, '?semtutorial', 'catalogo+painel+hud')
            hud = p.evaluate('__k15.hud()')
            ok(hud['img'] and hud['ok'] and 14 <= hud['w'] <= 28 and not hud['falha'], f'ícone de funcionários na HUD {hud}')
            ok(hud['caixa']['l'] >= 0 and hud['caixa']['r'] <= w, f'HUD fora da tela {hud["caixa"]}')
            for nome, o in hud['outros']:
                if o: ok(hud['caixa']['r'] <= o['l'] or o['r'] <= hud['caixa']['l'] or hud['caixa']['b'] <= o['t'] or o['b'] <= hud['caixa']['t'], f'HUD cobre {nome}')
            p.evaluate('__catalogoUIRef.abrir()'); p.wait_for_timeout(500)
            p.wait_for_function('[...document.querySelectorAll("#catalogo3d .cat-card img.k15-ico")].every(i=>i.complete)', timeout=10000)
            cats = p.evaluate('__k15.categorias()')
            ok(len(cats) == 10, f'10 categorias {len(cats)}')
            for c in cats:
                if c['cat'] in ('expositores', 'decoracao'): ok(not c['img'] and c['svgVisivel'], f'Expositores e Decoração mantêm o SVG (sem ícone no kit) {c}')
                else: ok(c['img'] and c['imgOk'] and not c['falha'], f'categoria {c["cat"]}: {c}')
                ok(c['w'] >= 44 and c['h'] >= 40, f'alvo de toque pequeno {c}')
            foto(p, 'catalogo', tag)
            p.evaluate('__catalogoUIRef.fechar()')
            p.evaluate('__painelGestaoRef.abrir()'); p.wait_for_timeout(500)
            p.wait_for_function('[...document.querySelectorAll("#painelGestao img.k15-ico")].every(i=>i.complete)', timeout=10000)
            ic = p.evaluate('__k15.icones("#painelGestao img.k15-ico")')
            ok(len(ic) >= 3 and all(i['ok'] and not i['falha'] and i['w'] >= 20 for i in ic), f'ícones do painel {ic}')
            ok(all(c['h'] >= 40 for c in p.evaluate('__k15.cards("#painelGestao .pg-card")')), 'cards do painel com alvo de toque >= 40px')
            foto(p, 'painel-gestao', tag)
            p.evaluate('__painelGestaoRef.fechar()')
            ok(not ruins and not erros, f'404/erros {ruins} {erros}'); p.close()

            # ---- 3) cartas: hoje sem vínculo => desenho por código; vínculo injetado => original inteira; imagem quebrada => desenho
            p, erros, ruins = abrir(browser, srv, w, h, '?semtutorial', 'cartas')
            p.evaluate('document.querySelector("#btnCartas").click()'); p.wait_for_timeout(500)
            c = p.evaluate('__k15.carta()'); ok(c['carta'] and not c['original'] and c['pixelVisivel'], f'sem vínculo a carta é desenhada por código {c}')
            foto(p, 'carta-desenhada', tag)
            ok(p.evaluate('__k15.cartaVinculo("thaiti")') == 1, 'injeção de vínculo de teste')
            p.evaluate('document.querySelector("#carta3d .ca-abas button").click()'); p.wait_for_timeout(300)
            p.wait_for_function('document.querySelector("#carta3d img.ca-original")?.complete', timeout=8000)
            c = p.evaluate('__k15.carta()')
            ok(c['original'] and c['ok'] and c['nat'] == [257, 526] and not c['pixelVisivel'], f'carta original carregada {c}')
            r, f = c['imgR'], c['retrato']; ok(r['l'] >= f['l'] - 1 and r['r'] <= f['r'] + 1 and r['t'] >= f['t'] - 1 and r['b'] <= f['b'] + 1, f'original dentro da área do retrato {r} {f}')
            ok(abs(r['w'] / r['h'] - 257 / 526) < 0.02, f'proporção da carta original preservada {r}')
            foto(p, 'carta-original', tag)
            p.evaluate('__k15.cartaVinculo("nao-existe")'); p.evaluate('document.querySelector("#carta3d .ca-abas button").click()'); p.wait_for_timeout(1200)
            c = p.evaluate('__k15.carta()'); ok(c['falha'] and c['pixelVisivel'], f'imagem quebrada volta ao desenho {c}')
            p.close()

            # ---- 4) imagens bloqueadas: tudo cai no visual anterior, sem erro de página
            p, erros, ruins = abrir(browser, srv, w, h, '', 'bloqueado', bloquear=True)
            p.wait_for_timeout(1500)
            av = p.evaluate('__k15.avatar()'); ok(av['fonte'] in (None, 'falha') and av['css'] != 'none', f'sem retrato: rosto desenhado por CSS {av}')
            p.evaluate('__tutorialLimaRef.avancar()'); p.wait_for_timeout(800)
            av = p.evaluate('__k15.avatar()'); ok(av['css'] != 'none' and not av['ok'], f'GIF e retrato bloqueados: rosto CSS {av}')
            p.evaluate('__tutorialLimaRef.pular()')
            hud = p.evaluate('__k15.hud()'); ok(hud['falha'] and '👤' in hud['txt'], f'HUD volta ao emoji {hud}')
            p.evaluate('__catalogoUIRef.abrir()'); p.wait_for_timeout(600)
            cats = p.evaluate('__k15.categorias()')
            ok(all(c['svgVisivel'] and (c['falha'] or not c['img']) for c in cats), f'catálogo volta aos SVG {cats}')
            foto(p, 'bloqueado-catalogo', tag)
            p.evaluate('__catalogoUIRef.fechar()'); p.evaluate('__painelGestaoRef.abrir()'); p.wait_for_timeout(600)
            ic = p.evaluate('__k15.icones("#painelGestao img.k15-ico")'); ok(all(i['falha'] for i in ic), f'painel volta aos emojis {ic}')
            ok(not erros, f'erros de página {erros}'); p.close()
            if tag == '844x390': print('PESO por fase (KB):', {k: round(sum(v.values()) / 1024, 1) for k, v in peso.items()})
            print(f'{tag}: ok')
        except Exception as e:
            falhas.append(tag); print(f'{tag}: FALHA {type(e).__name__}: {str(e)[:700]}')
            try: p and p.close()
            except Exception: pass
    browser.close()
print('FALHAS:', falhas); sys.exit(1 if falhas else 0)
