"""3.12a: GLBs dos kits 03/04/05/07 nos objetos de loja (sofá, cama, lavadora, refrigerador, prateleira de portáteis).
Carregamento, 4 rotações (frente correta), raridades, encaixe uniforme na pegada, unidades expostas, fallback com os GLBs bloqueados.
Resoluções horizontais (padrão 844x390 e 1280x800; RESOLUCOES=... filtra). Capturas opcionais: argumento 1 = pasta. Um navegador por vez."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, sys, os, json
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
base_js = arquivo.with_name('glb-expositores-3-11c.js').read_text(encoding='utf8')
teste = arquivo.with_suffix('.js').read_text(encoding='utf8')
saidas = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if saidas: saidas.mkdir(parents=True, exist_ok=True)
RES = [(844,390),(1280,800)]
if os.environ.get('RESOLUCOES'): RES = [tuple(int(v) for v in r.split('x')) for r in os.environ['RESOLUCOES'].split(',')]
falhas = []; relatorio = []
NIVEIS = ['simples', 'comum', 'premium']
# estrutura -> (produto do catálogo, prefixo do modelo, frente local esperada [x,z], capacidade para a peça)
ESTR = {'sofa': ('sofa', 'sofa'), 'cama': ('cama', 'cama'), 'lavadora': ('lavadora', 'lavadora'), 'setor_refrigerador': ('refrigerador', 'refrigerador')}
FRENTE_ROT = {0: (1, 0), 90: (0, -1), 180: (-1, 0), 270: (0, 1)}  # +x local depois da rotação (sentido de construcao.js)

def ok(c, m):
    if not c: raise AssertionError(m)

def abrir(browser, servidor, w, h, bloquear=False):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
    erros = []
    p.on('pageerror', lambda e: erros.append(str(e)))
    if not bloquear: p.on('console', lambda m: m.type == 'error' and erros.append('console: ' + m.text))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.add_init_script("let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
    if bloquear: p.route(lambda u: any(f'/modelos/{k}/' in u for k in ('sala', 'quarto', 'linha_branca', 'portateis_eletronicos')) and u.endswith('.glb'), lambda r: r.abort())
    p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
    p.wait_for_function('__modelosGLBRef.estado().carregados.length===6', timeout=20000, polling=250)  # TVs: contrato da 3.11c intacto
    p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
    ok(p.evaluate(base_js) == 'ok', 'preparação 3.11c'); ok(p.evaluate(teste) == 'ok', 'preparação 3.12a')
    p.evaluate('__q.zoomObra()')
    return p, erros

def dentro(m, tol=0.02, elevacao=0.0):
    """caixa do modelo dentro da pegada local, centrada e apoiada no piso, escala uniforme"""
    w, d = m['pegada']
    return (m['min'][0] >= -w/2 - tol and m['max'][0] <= w/2 + tol and m['min'][2] >= -d/2 - tol and m['max'][2] <= d/2 + tol
            and abs(m['piso'] - elevacao) < 0.01 and m['uniforme'])

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w, h in RES:
        tag = f'{w}x{h}'; p = None
        try:
            p, erros = abrir(browser, servidor, w, h)
            foto = lambda nome: (p.evaluate('()=>{for(let i=0;i<2;i++)passo()}'), p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))) if saidas else None
            ok(p.evaluate('__r.estado().todos.carregados.length') == 6, 'kits extras só carregam sob demanda (nada além das TVs no início)')
            p.evaluate('__q.cobranca(true)'); p.evaluate('__q.creditar(100000000)')  # a cobrança não é o assunto deste teste
            # ---- carregamento dos 4 kits (todos os níveis) ----
            nomes = [f'{pre}_{n}' for pre in ('sofa', 'cama', 'lavadora', 'refrigerador', 'expositor_portateis') for n in NIVEIS]
            ok(all(p.evaluate(f'__r.carregar({json.dumps(nomes)})')), 'GLBs dos kits carregam')
            est = p.evaluate('__r.estado()'); ok(not est['todos']['falhas'], f'sem falhas {est["todos"]["falhas"]}')
            # ---- áreas de exposição direta: 4 rotações (Simples) + raridades ----
            for est_id, (prod, pre) in ESTR.items():
                for rot in (0, 90, 180, 270):
                    id_ = p.evaluate(f'__q.construirDef({prod!r},"simples",{rot})')
                    v = p.evaluate(f'__q.visual({id_!r})'); ok(v['area'] and not v['caixaVisivel'], f'{est_id} rot {rot}: área marcada e caixa lógica oculta {v}')
                    pk = p.evaluate(f'__q.picking({id_!r})'); ok(pk['acertou'] and not pk['visivel'], f'{est_id} rot {rot}: picking {pk}')
                    qtd = 2 if est_id == 'setor_refrigerador' else 1
                    pecas = p.evaluate(f'__r.pecas({id_!r},{qtd},{max(qtd,2)})'); ok(len(pecas) == 1 and pecas[0]['glb'], f'{est_id} rot {rot}: peça GLB {pecas}')
                    n_modelos = 2 if est_id == 'setor_refrigerador' else 1
                    for k in range(n_modelos):
                        m = p.evaluate(f'__r.medidas({id_!r},{k})')
                        ok(m['modelo'] == f'{pre}_simples', f'{est_id} modelo {m["modelo"]}')
                        ok(dentro(m, elevacao=0.06), f'{est_id} rot {rot}: encaixe fora da pegada/centro/piso {m}')
                        fesp = FRENTE_ROT[rot] if est_id in ('lavadora', 'setor_refrigerador') else {0: (0, 1), 90: (1, 0), 180: (0, -1), 270: (-1, 0)}[rot]
                        ok(m['dotFrente'] > 0.99, f'{est_id} rot {rot}: frente do GLB {m["dotFrente"]}')
                        ok(abs(m['frenteObj'][0] - fesp[0]) < 1e-3 and abs(m['frenteObj'][1] - fesp[1]) < 1e-3, f'{est_id} rot {rot}: frente do objeto {m["frenteObj"]} esperado {fesp}')
                        if rot == 0: relatorio.append((tag, est_id, 'simples', m))
                    if rot == 0:
                        foto(f'{est_id}-simples')
                        # raridade: evolução imediata Comum/Premium (peça acompanha a raridade do objeto)
                        for niv in ('comum', 'premium'):
                            p.evaluate(f'__r.evoluir({id_!r},{niv!r})')
                            q2 = 2 if est_id == 'setor_refrigerador' else 1
                            pecas = p.evaluate(f'__r.pecas({id_!r},{q2},3)'); ok(len(pecas) == 1 and pecas[0]['glb'], f'{est_id} {niv}: peça {pecas}')
                            m = p.evaluate(f'__r.medidas({id_!r},0)'); ok(m['modelo'] == f'{pre}_{niv}', f'{est_id} raridade {niv}: {m["modelo"]}')
                            ok(dentro(m, elevacao=0.06), f'{est_id} {niv}: encaixe {m}')
                            if est_id == 'setor_refrigerador': ok(m['n'] == 1, f'refrigerador {niv}: evoluído = 1 unidade {m["n"]}')
                            relatorio.append((tag, est_id, niv, m)); foto(f'{est_id}-{niv}')
                        # exposição vazia: só a marcação da área, sem peça (regra de unidade exposta intacta)
                        ok(p.evaluate(f'__r.pecas({id_!r},0,3)') == [], f'{est_id}: sem unidade exposta não há peça')
                    p.evaluate(f'__r.remover({id_!r})')
            # ---- prateleira de portáteis (expositor GLB + unidades GLB) ----
            for rot in (0, 90, 180, 270):
                try: id_ = p.evaluate(f'__q.construirDef("cafeteira","simples",{rot})')
                except Exception as ex: raise AssertionError(f'construir portáteis rot {rot}: ' + p.evaluate('document.querySelector("#aviso")?.textContent+" | "+JSON.stringify(__q.estado())') + str(ex)[:80])
                v = p.evaluate(f'__q.visual({id_!r})'); ok(v['modelo'] == 'expositor_portateis_simples' and not v['caixaVisivel'], f'portáteis rot {rot}: {v}')
                pk = p.evaluate(f'__q.picking({id_!r})'); ok(pk['acertou'] and not pk['visivel'], f'portáteis rot {rot}: picking {pk}')
                m = p.evaluate(f'__r.medidas({id_!r},0)'); ok(dentro(m) and m['dotFrente'] > 0.99, f'portáteis rot {rot}: {m}')
                f = FRENTE_ROT[rot]; ok(abs(m['frenteObj'][0] - f[0]) < 1e-3 and abs(m['frenteObj'][1] - f[1]) < 1e-3, f'portáteis rot {rot}: frente {m["frenteObj"]}')
                if rot == 0:
                    relatorio.append((tag, 'prateleira_portateis', 'simples', m))
                    for niv in ('comum', 'premium'):
                        p.evaluate(f'__r.evoluir({id_!r},{niv!r})'); m = p.evaluate(f'__r.medidas({id_!r},0)')
                        ok(m['modelo'] == f'expositor_portateis_{niv}' and dentro(m), f'portáteis {niv}: {m}'); relatorio.append((tag, 'prateleira_portateis', niv, m))
                        ok(p.evaluate(f'__q.visual({id_!r})')['faixa'] == (niv == 'premium' or niv == 'comum'), 'faixa provisória segue existindo (contrato 3.11c)')
                    u = p.evaluate(f'__r.pecas({id_!r},24,24)'); ok(len(u) == 6 and all(x['glb'] for x in u), f'unidades GLB {u}')
                    ok(set(sum([x['modelos'] for x in u], [])) <= {'cafeteira_filtro', 'aspirador'}, f'unidades {u}')
                    c = p.evaluate(f'__r.custo({id_!r})'); ok(c['materiais'] > 0, f'custo {c}'); relatorio.append((tag, 'custo-portateis', 'premium+6un', c))
                    foto('portateis')
                p.evaluate(f'__r.remover({id_!r})')
            # ---- placeholders mantidos (sem modelo coerente): celulares 1×1 e ar-condicionado ----
            for prod, est_id in (('expositor-celulares', 'expositor_celulares'), ('expositor-ar', 'expositor_ar')):
                id_ = p.evaluate(f'__q.construirDef({prod!r},"simples",0)'); v = p.evaluate(f'__q.visual({id_!r})')
                ok(v['modelo'] is None and v['caixaVisivel'], f'{est_id} segue placeholder {v}'); p.evaluate(f'__r.remover({id_!r})')
            # ---- fade por andar: materiais dos modelos acompanham a opacidade do pavimento ----
            id_ = p.evaluate('__q.construirDef("lavadora","simples",0)'); p.evaluate(f'__r.pecas({id_!r},1,2)')
            p.evaluate('__r.fade(0.4)'); ops = p.evaluate(f'__r.materiaisFade({id_!r})'); ok(ops and all(abs(o - 0.4) < 1e-3 for o in ops), f'fade {ops}')
            p.evaluate('__r.fade(1)'); p.evaluate(f'__r.remover({id_!r})')
            # ---- desempenho ----
            r = p.evaluate('__r.render()'); relatorio.append((tag, 'render', '', r))
            p.close(); p = None
            # ---- fallback: GLBs dos 4 kits bloqueados -> visual anterior, sem erro de página ----
            p, erros2 = abrir(browser, servidor, w, h, bloquear=True)
            idp = p.evaluate('__q.construirDef("cafeteira","simples",90)'); ids = p.evaluate('__q.construirDef("sofa","simples",0)')
            p.evaluate('__r.carregar(["sofa_simples","expositor_portateis_simples","cafeteira_filtro"])')
            p.wait_for_function('Object.keys(__modelosGLBRef.estado().todos.falhas).length>=3', timeout=20000, polling=250)
            for _ in range(3): p.evaluate('()=>{passo();__estoqueVisualRef.atualizar()}')
            v = p.evaluate(f'__q.visual({idp!r})'); ok(v['modelo'] is None and v['caixaVisivel'], f'fallback portáteis: caixa visível {v}')
            pecas = p.evaluate(f'__r.pecas({ids!r},1,2)'); ok(len(pecas) == 1 and not pecas[0]['glb'], f'fallback sofá: caixa provisória {pecas}')
            ok(p.evaluate('__r.estado().carregados.length') == 6, 'TVs seguem carregadas no fallback dos outros kits')
            foto('fallback')
            erros = erros + erros2
            if erros: falhas.append((tag, 'erros de página: ' + '; '.join(erros[:3]))); print('ERROS', tag, erros[:3], flush=True)
            else: print('ok', tag, flush=True)
        except Exception as ex:
            falhas.append((tag, repr(ex)[:900])); print('FALHA', tag, repr(ex)[:900], flush=True)
        if p: p.close()
    browser.close(); servidor.shutdown()
seen = set()
print('--- medidas (resolução, estrutura, raridade, escala aplicada, razão da pegada, original -> final, pegada)')
for tag, e, n, m in relatorio:
    if (e, n) in seen or 'escala' not in m and e != 'render' and e != 'custo-portateis': continue
    seen.add((e, n))
    print(e, n, m if 'escala' not in m else {k: m[k] for k in ('modelo', 'escala', 'razao', 'limitado', 'original', 'final', 'pegada')})
print('FALHAS:', falhas if falhas else 'nenhuma')
sys.exit(1 if falhas else 0)
