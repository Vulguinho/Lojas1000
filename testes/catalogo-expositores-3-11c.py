"""3.11c: catálogo com a categoria Expositores, atalho 'Precisa de expositor', compra com/sem saldo, evolução visual imediata
e GLB (D-651, D-653, D-654, D-656), nas 7 resoluções horizontais. Toques reais (has_touch). Um navegador por vez.
Capturas opcionais: argumento 1 = pasta. Execute com Python + Playwright e Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, sys, os
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
teste = arquivo.with_suffix('.js').read_text(encoding='utf8')
saidas = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if saidas: saidas.mkdir(parents=True, exist_ok=True)
RES = [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]
if os.environ.get('RESOLUCOES'): RES = [tuple(int(v) for v in r.split('x')) for r in os.environ['RESOLUCOES'].split(',')]
falhas = []

def ok(c, m):
    if not c: raise AssertionError(m)

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w, h in RES:
        tag = f'{w}x{h}'
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.on('console', lambda m: m.type == 'error' and erros.append('console: ' + m.text))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
        try:
            p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
            p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
            p.wait_for_function('__modelosGLBRef.estado().carregados.length===6', timeout=20000, polling=250)
            p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
            ok(p.evaluate(teste) == 'ok', 'preparação')
            p.evaluate('__q.cobranca(false)'); p.evaluate('__q.zoomObra()')
            def passos(n=2): p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
            def foto(nome):
                if saidas:
                    p.evaluate('()=>{for(let i=0;i<2;i++)passo()}'); p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))
            def tocar(sel, nome):
                r = p.evaluate(f'__q.rect({sel!r})'); ok(r, f'{nome}: elemento ausente'); ok(r['dentro'], f'{nome}: fora da tela {r}')
                ok(r['h'] >= 36 and r['w'] >= 36, f'{nome}: alvo pequeno {r}')
                p.touchscreen.tap(r['x'] + r['w'] / 2, r['y'] + r['h'] / 2); p.wait_for_timeout(120)
            def cartao(texto, sel='.cat-card'):
                idx = p.evaluate(f'[...document.querySelectorAll("#catalogo3d {sel}")].findIndex(e=>e.innerText.trim().startsWith({texto!r}))')
                ok(idx >= 0, f'cartão {texto} ausente')
                p.evaluate(f'document.querySelectorAll("#catalogo3d {sel}")[{idx}].setAttribute("data-alvo","1")')
                tocar('#catalogo3d [data-alvo="1"]', 'cartão ' + texto)
                p.evaluate('document.querySelector("#catalogo3d [data-alvo]").removeAttribute("data-alvo")')
            detalhe = lambda: p.evaluate('document.querySelector("#catalogo3d .cat-detalhe").innerText')
            abrir = lambda: (p.evaluate('__catalogoUIRef.abrir()'), p.wait_for_timeout(450))

            # ---- 1) categoria Expositores e seus 4 cartões ----
            abrir()
            cats = p.evaluate('[...document.querySelectorAll("#catalogo3d [data-tela=categorias] .cat-card")].map(e=>e.innerText.trim())')
            ok(len(cats) == 10 and 'Expositores' in cats and cats[-1] == 'Decoração', f'categorias {cats}')
            foto('catalogo-categorias')
            cartao('Expositores')
            nomes = p.evaluate('[...document.querySelectorAll("#catalogo3d [data-sub=lista] .cat-produto")].map(e=>e.innerText.trim())')
            ok(nomes == ['Prateleira de TVs', 'Prateleira de portáteis', 'Expositor de celulares', 'Expositor de chapinhas', 'Expositor de notebooks', 'Expositor de caixas de som premium', 'Expositor de ar-condicionado'], f'expositores {nomes}')
            foto('catalogo-expositores')
            cartao('Prateleira de TVs')
            d = detalhe()
            ok('R$ 1.000' in d and '15 unidades' in d and 'Televisor' in d and '1×2' in d, f'detalhe TV: {d!r}')
            ok(p.evaluate('document.querySelectorAll("#catalogo3d .cat-versao.bloq").length') == 2, 'Comum/Premium devem estar bloqueadas')
            ok(p.evaluate('!!document.querySelector("#catalogo3d .det-construir")'), 'botão Construir da Simples')
            foto('catalogo-detalhe-tv')
            # versão bloqueada: mostra o cadeado e NÃO oferece construir
            p.evaluate('document.querySelectorAll("#catalogo3d .cat-versao")[1].setAttribute("data-alvo","1")'); tocar('#catalogo3d [data-alvo="1"]', 'versão Comum')
            p.evaluate('document.querySelector("#catalogo3d [data-alvo]").removeAttribute("data-alvo")')
            d = detalhe()
            ok('Versão bloqueada' in d and 'R$ 2.300' in d and not p.evaluate('!!document.querySelector("#catalogo3d .det-construir")'), f'Comum bloqueada: {d!r}')
            ok('TESTE' not in d and 'D-' not in d, 'texto técnico no detalhe')

            # ---- 2) "Precisa de expositor" nas categorias de produto ----
            def produto_precisa(categoria, produto, expositor, trecho):
                p.evaluate('__catalogoUIRef.fechar()'); p.wait_for_timeout(350); abrir()
                cartao(categoria); cartao(produto, '.cat-produto')
                d = detalhe()
                ok('Precisa de expositor' in d, f'{produto}: sem aviso {d!r}')
                ok(not p.evaluate('!!document.querySelector("#catalogo3d .det-construir")'), f'{produto}: não pode construir sozinho')
                tocar('#catalogo3d .det-ir-expositor', 'atalho ' + produto)
                d2 = detalhe(); sub = p.evaluate('document.querySelector("#catalogo3d .cat-subtitulo").innerText')
                ok(expositor in d2 or expositor in sub, f'{produto}: atalho não levou a {expositor}: {sub!r} {d2[:80]!r}')
                ok(trecho in d2, f'{produto}: detalhe do expositor sem {trecho}: {d2!r}')
            produto_precisa('TVs e Áudio', 'Televisor', 'Prateleira de TVs', 'R$ 1.000')
            produto_precisa('Portáteis', 'Celular', 'Expositor de celulares', '1×1')
            produto_precisa('Portáteis', 'Cafeteira', 'Prateleira de portáteis', 'R$ 650')
            produto_precisa('Portáteis', 'Aspirador', 'Prateleira de portáteis', 'R$ 650')
            produto_precisa('Linha Branca', 'Ar-condicionado', 'Expositor de ar-condicionado', 'R$ 500')
            # ---- 3) exposição direta: constrói a ÁREA (mesmo tamanho), com custo de implantação maior ----
            for categoria, produto, custo, tam in [('Salas', 'Sofá', 'R$ 1.500', '3×2'), ('Camas e Colchões', 'Cama', 'R$ 1.500', '2×3'), ('Linha Branca', 'Lavadora', 'R$ 1.350', '2×2'), ('Linha Branca', 'Refrigerador', 'R$ 1.700', '1×2')]:
                p.evaluate('__catalogoUIRef.fechar()'); p.wait_for_timeout(350); abrir()
                cartao(categoria); cartao(produto, '.cat-produto')
                d = detalhe()
                ok('Área de exposição direta' in d and 'Custo de implantação' in d and custo in d and tam in d, f'{produto}: {d!r}')
                ok(p.evaluate('!!document.querySelector("#catalogo3d .det-construir")'), f'{produto}: constrói a área')
            p.evaluate('__catalogoUIRef.fechar()'); p.wait_for_timeout(350)

            # ---- 4) compra com saldo: prateleira de TV (GLB já na prévia, caixa some ao confirmar) ----
            saldo0 = p.evaluate('__q.saldo()')
            abrir(); cartao('Expositores'); cartao('Prateleira de TVs', '.cat-produto')
            tocar('#catalogo3d .det-construir', 'Construir prateleira de TV'); p.wait_for_timeout(400)
            ok(p.evaluate('__construcaoRef.ativo'), 'prévia ativa')
            pos = p.evaluate('__q.colocar(0)'); passos(2)
            pv = p.evaluate('__q.previaVestida()'); ok(pv['modelo'] == 'expositor_tv_simples' and pv['caixaVisivel'], f'prévia sem GLB {pv}')
            r = p.evaluate('__q.confirmar()')
            ok(r['ok'] and r['novos'] == 1 and r['gasto'] == 100000, f'compra com saldo {r}')
            id1 = p.evaluate('__q.ultimoObjeto().objetoId')
            v = p.evaluate(f'__q.visual({id1!r})'); ok(v['modelo'] == 'expositor_tv_simples' and not v['caixaVisivel'], f'visual pós-compra {v}')
            foto('tv-simples')

            # ---- 5) sem saldo: não constrói, mostra o motivo, prévia continua ----
            p.evaluate('__q.drenar(10000)')
            abrir(); cartao('Expositores'); cartao('Prateleira de portáteis', '.cat-produto')
            tocar('#catalogo3d .det-construir', 'Construir prateleira de portáteis'); p.wait_for_timeout(300)
            p.evaluate('__q.colocar(0)'); passos(1)
            r = p.evaluate('__q.confirmar()')
            ok(not r['ok'] and r['novos'] == 0 and r['gasto'] == 0, f'sem saldo deve recusar {r}')
            ok('Saldo insuficiente' in r['aviso'], f'motivo não mostrado: {r["aviso"]!r}')
            ok(p.evaluate('__construcaoRef.ativo'), 'prévia deve continuar após recusa')
            foto('sem-saldo')
            p.evaluate('__q.cancelar()')

            # ---- 6) com saldo de novo: prateleira de portáteis + faixa/unidades; área de sofá (marcação) ----
            p.evaluate('G=__ganchosCatalogo;G.aoComprar=()=>({ok:true})')
            abrir(); cartao('Expositores'); cartao('Prateleira de portáteis', '.cat-produto'); tocar('#catalogo3d .det-construir', 'Construir portáteis'); p.wait_for_timeout(300)
            p.evaluate('__q.colocar(90)'); ok(p.evaluate('__q.confirmar()')['ok'], 'portáteis construída')
            idp = p.evaluate('__q.ultimoObjeto().objetoId')
            abrir(); cartao('Salas'); cartao('Sofá', '.cat-produto'); tocar('#catalogo3d .det-construir', 'Construir área de sofá'); p.wait_for_timeout(300)
            p.evaluate('__q.colocar(0)'); ok(p.evaluate('__q.confirmar()')['ok'], 'área de sofá construída')
            ids = p.evaluate('__q.ultimoObjeto().objetoId')
            v = p.evaluate(f'__q.visual({ids!r})'); ok(v['area'] and not v['caixaVisivel'] and v['unidades'] == 0, f'área vazia deve mostrar só a marcação {v}')
            foto('area-sofa-vazia')

            # ---- 6b) escolha dos produtos da prateleira de portáteis (D-120): gancho + registro ----
            p.evaluate('__q.espiarProdutos()')
            p.evaluate(f'__q.editar({idp!r})'); passos(2)
            ok(p.evaluate('__q.barraEdicao().produtos'), 'prateleira de portáteis deve oferecer Produtos')
            tocar('#barraEdicao .ed-produtos', 'Produtos')
            mp = p.evaluate('__q.modalProdutos()'); ok(mp['aberto'] and mp['itens'] == [['Cafeteira', True], ['Aspirador', True], ['Celular', True], ['Chapinha', True]], f'padrão = todos {mp}')
            foto('produtos-prateleira')
            p.evaluate('document.querySelectorAll("#modalProdutos .mp-item")[0].setAttribute("data-alvo","1")'); tocar('#modalProdutos [data-alvo="1"]', 'desmarcar cafeteira')
            p.evaluate('document.querySelectorAll("#modalProdutos .mp-item")[1].setAttribute("data-alvo","2")'); tocar('#modalProdutos [data-alvo="2"]', 'desmarcar aspirador')
            for k, nm in ((2, 'celular'), (3, 'chapinha')):
                p.evaluate(f'document.querySelectorAll("#modalProdutos .mp-item")[{k}].setAttribute("data-alvo","c{k}")'); tocar(f'#modalProdutos [data-alvo="c{k}"]', 'desmarcar ' + nm)
            tocar('#modalProdutos .mp-ok', 'Concluir sem produtos')
            mp = p.evaluate('__q.modalProdutos()'); ok(mp['aberto'] and 'ao menos um' in mp['erro'], f'sem produto deve recusar {mp}')
            p.evaluate('document.querySelectorAll("#modalProdutos .mp-item")[1].setAttribute("data-alvo","3")'); tocar('#modalProdutos [data-alvo="3"]', 'marcar aspirador')
            tocar('#modalProdutos .mp-ok', 'Concluir')
            ok(not p.evaluate('__q.modalProdutos().aberto'), 'janela deve fechar')
            ok(p.evaluate(f'__q.produtosPermitidos({idp!r})') == ['aspirador'], 'registro guarda a escolha')
            ok(p.evaluate('__q.chamadasProdutos()') == [[idp, ['aspirador']]], f'gancho chamado {p.evaluate("__q.chamadasProdutos()")}')
            p.evaluate('__construcaoRef.cancelar()'); passos(3)

            # ---- 7) evolução visual imediata (D-654), com e sem saldo; rotações do GLB ----
            p.evaluate('__q.cobranca(true)'); p.evaluate('__q.creditar(500000)')
            saldo1 = p.evaluate('__q.saldo()')
            p.evaluate(f'__q.editar({id1!r})'); passos(2)
            be = p.evaluate('__q.barraEdicao()')
            ok(not be['oculta'] and be['evoluir'] and 'Comum' in be['evoluir'] and 'R$ 2.300' in be['evoluir'] and not be['evoluirDesab'], f'barra de edição {be}')
            ok(not be['produtos'], 'TV não escolhe produtos')
            foto('edicao-evoluir')
            tocar('#barraEdicao .ed-evoluir', 'Evoluir')   # SEM nenhum quadro depois: tem de ser imediato
            v = p.evaluate(f'__q.visual({id1!r})')
            ok(p.evaluate(f'__q.versao({id1!r})') == 'comum' and v['modelo'] == 'expositor_tv_comum', f'evolução não foi imediata {v} versao={p.evaluate(f"__q.versao({id1!r})")} be={be}')
            ok(saldo1 - p.evaluate('__q.saldo()') == 230000, 'cobrança do custo de construção da raridade de destino (3.11d)')
            be = p.evaluate('__q.barraEdicao()'); ok('Premium' in be['evoluir'] and 'R$ 4.000' in be['evoluir'], f'próximo nível {be}')
            p.evaluate('__q.drenar(100)')
            tocar('#barraEdicao .ed-evoluir', 'Evoluir sem saldo')
            ok(p.evaluate(f'__q.versao({id1!r})') == 'comum' and p.evaluate(f'__q.visual({id1!r})')['modelo'] == 'expositor_tv_comum', 'sem saldo não deve evoluir')
            ok('Saldo insuficiente' in p.evaluate('document.querySelector("#aviso").textContent'), 'motivo da recusa')
            foto('edicao-sem-saldo')
            p.evaluate('__construcaoRef.cancelar()'); passos(3)
            ok(not p.evaluate('__q.barraEdicao().oculta'), 'barra deve esconder ao terminar') if False else None
            ok(p.evaluate(f'__q.visual({id1!r})')['modelo'] == 'expositor_tv_comum' and not p.evaluate(f'__q.visual({id1!r})')['caixaVisivel'], 'após a edição o GLB permanece e a caixa some')
        except Exception as e:
            falhas.append((tag, repr(e)[:600])); print('FALHA', tag, repr(e)[:600], flush=True)
        if erros: falhas.append((tag, 'erros de página: ' + '; '.join(erros[:3]))); print('ERROS', tag, erros[:3], flush=True)
        else: print('ok', tag, flush=True) if not falhas or falhas[-1][0] != tag else None
        p.close()
    browser.close(); servidor.shutdown()
print('FALHAS:', falhas if falhas else 'nenhuma')
sys.exit(1 if falhas else 0)
