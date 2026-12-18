"""3.11c (D-656): GLB do kit 3D 02 no jogo — prateleira de TV e TVs nos slots, 4 rotações com a tela para a frente, evolução imediata
Comum/Premium, caixa lógica oculta mas selecionável, faixa de versão, área de exposição direta e fallback ao placeholder quando o GLB falha.
Sete resoluções horizontais. Capturas opcionais: argumento 1 = pasta. RESOLUCOES=844x390,... filtra. Um navegador por vez."""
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

def abrir(browser, servidor, w, h, bloquear_glb=False):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
    erros = []
    p.on('pageerror', lambda e: erros.append(str(e)))
    if not bloquear_glb: p.on('console', lambda m: m.type == 'error' and erros.append('console: ' + m.text))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.add_init_script("let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
    if bloquear_glb: p.route('**/modelos/tvs/*.glb', lambda r: r.abort())
    p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
    if bloquear_glb: p.wait_for_function('Object.keys(__modelosGLBRef.estado().falhas).length===6', timeout=20000, polling=250)
    else: p.wait_for_function('__modelosGLBRef.estado().carregados.length===6', timeout=20000, polling=250)
    p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
    ok(p.evaluate(teste) == 'ok', 'preparação')
    p.evaluate('__q.zoomObra()')
    return p, erros

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w, h in RES:
        tag = f'{w}x{h}'; p = None
        try:
            p, erros = abrir(browser, servidor, w, h)
            foto = lambda nome: (p.evaluate('()=>{for(let i=0;i<2;i++)passo()}'), p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))) if saidas else None
            ids = {}
            for rot in (0, 90, 180, 270):
                ids[rot] = p.evaluate(f'__q.construirDef("televisor","simples",{rot})')
            p.evaluate('__q.expor()'); p.evaluate('__q.exporTudo()')
            for rot, id_ in ids.items():
                v = p.evaluate(f'__q.visual({id_!r})')
                ok(v['modelo'] == 'expositor_tv_simples' and not v['caixaVisivel'], f'rot {rot}: modelo do expositor {v}')
                ok(p.evaluate(f'__q.indicadorFrente({id_!r})') is False, f'rot {rot}: o indicador de frente deve sumir com o GLB')
                tvs = p.evaluate(f'__q.tvsInfo({id_!r})')
                ok(0 < len(tvs) <= 6 and all(t['glb'] and t['modelo'] == 'televisor_simples' for t in tvs), f'rot {rot}: TVs GLB {tvs}')
                f = p.evaluate(f'__q.frenteTV({id_!r})'); esp = p.evaluate(f'__q.dirEsperada({rot})')
                dot = f['dir'][0] * esp[0] + f['dir'][1] * esp[1]
                ok(dot > 0.99, f'rot {rot}: a frente do GLB não aponta para a frente do expositor {f} {esp}')
                ok(f['tela'] and (f['tela'][0] * esp[0] + f['tela'][1] * esp[1]) > 0, f'rot {rot}: a tela fica atrás do corpo da TV {f}')
                pk = p.evaluate(f'__q.picking({id_!r})'); ok(pk['acertou'] and not pk['visivel'], f'rot {rot}: caixa oculta mas selecionável {pk}')
            loc = p.evaluate(f'__q.localTV({ids[0]!r})')
            ok(abs(loc['grupoY'] + loc['altMalha'] / 2) < 1e-3 and loc['rotGrupo'] == 0 and abs(loc['tv0'][1] - 1.22) < 1e-3 and abs(loc['tv0'][0] - 0.225) < 1e-3, f'pivô/slot_00 {loc}')
            foto('rotacoes-simples')
            # evolução: Comum (até 4 TVs) e Premium (1 TV), sempre imediata
            id_ = ids[0]
            p.evaluate(f'__q.evoluir({id_!r},"comum")')
            ok(p.evaluate(f'__q.modeloExpositor({id_!r})') == 'expositor_tv_comum', 'expositor Comum')
            r = p.evaluate(f'__q.tvsFalso({id_!r},25,25)'); tvs = r['tvs']; ok(len(tvs) == 4 and all(t['glb'] and t['modelo'] == 'televisor_comum' for t in tvs), f'TVs Comum {r}')
            r = p.evaluate(f'__q.tvsFalso({id_!r},10,25)'); ok(0 < len(r['tvs']) < 4, f'TVs Comum parcial {r}')
            foto('tv-comum')
            p.evaluate(f'__q.evoluir({id_!r},"premium")')
            ok(p.evaluate(f'__q.modeloExpositor({id_!r})') == 'expositor_tv_premium', 'expositor Premium')
            r = p.evaluate(f'__q.tvsFalso({id_!r},35,35)'); tvs = r['tvs']; ok(len(tvs) == 1 and tvs[0]['glb'] and tvs[0]['modelo'] == 'televisor_premium', f'TV Premium {r}')
            foto('tv-premium')
            # outros expositores/áreas: faixa de versão, marcação da área, peça só com unidade exposta
            idp = p.evaluate('__q.construirDef("cafeteira","simples",0)')
            ok(not p.evaluate(f'__q.visual({idp!r})')['faixa'], 'portáteis Simples sem faixa')
            p.evaluate(f'__q.evoluir({idp!r},"premium")'); ok(p.evaluate(f'__q.visual({idp!r})')['faixa'], 'portáteis Premium com faixa')
            ids_ = p.evaluate('__q.construirDef("sofa","simples",0)')
            v = p.evaluate(f'__q.visual({ids_!r})'); ok(v['area'] and not v['caixaVisivel'] and v['unidades'] == 0, f'área de sofá vazia {v}')
            r0 = p.evaluate('__q.evFalso("sofa",0,1)'); r1 = p.evaluate('__q.evFalso("sofa",1,1)')
            ok(r0['pecas'] == 0 and r1['pecas'] == 1, f'sofá só aparece com unidade exposta {r0} {r1}')
            foto('areas')
            p.close(); p = None
            # fallback: GLB indisponível → placeholder anterior
            p, erros2 = abrir(browser, servidor, w, h, bloquear_glb=True)
            idf = p.evaluate('__q.construirDef("televisor","simples",90)'); p.evaluate('__q.expor()'); p.evaluate('__q.exporTudo()')
            v = p.evaluate(f'__q.visual({idf!r})'); ok(v['modelo'] is None and v['caixaVisivel'], f'fallback: caixa visível sem GLB {v}')
            tvs = p.evaluate(f'__q.tvsInfo({idf!r})'); ok(len(tvs) > 0 and not any(t['glb'] for t in tvs), f'fallback: TVs placeholder {tvs}')
            ok(p.evaluate(f'__q.indicadorFrente({idf!r})') is True, 'fallback: indicador de frente visível')
            foto('fallback')
            erros = erros + erros2
            if erros: falhas.append((tag, 'erros de página: ' + '; '.join(erros[:3]))); print('ERROS', tag, erros[:3], flush=True)
            else: print('ok', tag, flush=True)
        except Exception as ex:
            falhas.append((tag, repr(ex)[:700])); print('FALHA', tag, repr(ex)[:700], flush=True)
        if p: p.close()
    browser.close(); servidor.shutdown()
print('FALHAS:', falhas if falhas else 'nenhuma')
sys.exit(1 if falhas else 0)
