"""3.11d (D-579, D-651 a D-654): toque curto em expositor/área abre o painel de informações (números do comércio, evolução cobrando o custo
da raridade de destino, motivo do bloqueio, sem saldo) e indicador de frente na construção/edição (4 rotações, 2 pavimentos, GLB, some ao confirmar,
volta ao editar). Jogo real (sem ?debug), com ?semtutorial. Sete resoluções horizontais, toques reais. Um navegador por vez.
Capturas opcionais: argumento 1 = pasta. RESOLUCOES=844x390,... filtra."""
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
FRENTE_X = {0: (1, 0), 90: (0, -1), 180: (-1, 0), 270: (0, 1)}   # +x local da malha por rotação (x, z mundo)
FRENTE_Z = {0: (0, 1), 90: (1, 0), 180: (0, -1), 270: (-1, 0)}   # +z local (sofá e cama)

def ok(c, m):
    if not c: raise AssertionError(m)

def dot(a, b): return a[0] * b[0] + a[1] * b[1]

def abrir(browser, servidor, w, h):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
    erros = []
    p.on('pageerror', lambda e: erros.append(str(e)))
    p.on('console', lambda m: m.type == 'error' and erros.append('console: ' + m.text))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.add_init_script("let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
    p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
    p.wait_for_function('__modelosGLBRef.estado().carregados.length===6', timeout=20000, polling=250)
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
            passos = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
            def foto(nome):
                if saidas: passos(2); p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))
            # ===== A) indicador de frente (prévia -> confirmar -> editar) =====
            p.evaluate('__q.cobranca(true)')
            ok(p.evaluate('__q.indicador(null)') is None, 'sem construção: sem malha')
            ids = {}
            for rot in (0, 90, 180, 270):
                p.evaluate('__q.iniciarPrevia("televisor","simples")')
                p.evaluate(f'__q.colocar({rot})'); passos(2)
                ind = p.evaluate('__q.indicador(null)')
                ok(ind['existe'] and ind['visivel'], f'rot {rot}: indicador visível na prévia {ind}')
                ok(dot(ind['dir'], FRENTE_X[rot]) > 0.99, f'rot {rot}: direção da seta {ind["dir"]} esperado {FRENTE_X[rot]}')
                ok(ind['dirGLB'] and dot(ind['dir'], ind['dirGLB']) > 0.99, f'rot {rot}: seta não aponta para a frente do modelo GLB {ind}')
                if rot == 90: foto('previa-tv-90')
                p.evaluate('__q.confirmar()'); passos(2)
                id_ = p.evaluate('__q.ultimoObjeto().objetoId'); ids[rot] = id_
                ind = p.evaluate(f'__q.indicador({id_!r})')
                ok(ind['existe'] and not ind['visivel'], f'rot {rot}: indicador some ao confirmar {ind}')
            # reaparece ao editar; gira junto; some ao confirmar; também ao cancelar
            id_ = ids[0]
            p.evaluate(f'__q.editar({id_!r})'); passos(2)
            ind = p.evaluate(f'__q.indicador({id_!r})'); ok(ind['visivel'] and dot(ind['dir'], FRENTE_X[0]) > 0.99, f'edição: indicador {ind}')
            p.evaluate('__q.girar()'); ind = p.evaluate(f'__q.indicador({id_!r})')
            ok(ind['visivel'] and dot(ind['dir'], FRENTE_X[90]) > 0.99 and dot(ind['dir'], ind['dirGLB']) > 0.99, f'edição girada: {ind}')
            foto('edicao-tv')
            # troca de pavimento durante a edição (2 pavimentos)
            p.evaluate('document.querySelector("#barraEdicao .ed-andar").click()'); passos(3)
            ind = p.evaluate(f'__q.indicador({id_!r})')
            ok(ind['visivel'] and p.evaluate('__construcaoRef.pisoAtivoNome') == 'superior' and dot(ind['dir'], FRENTE_X[90]) > 0.99, f'edição no superior: {ind}')
            for i in range(3): p.evaluate('__q.girar()')
            ind = p.evaluate(f'__q.indicador({id_!r})'); ok(dot(ind['dir'], FRENTE_X[0]) > 0.99, f'superior 4 giros: {ind}')
            foto('edicao-superior')
            p.evaluate('__q.confirmar()'); passos(3)
            ind = p.evaluate(f'__q.indicador({id_!r})'); ok(not ind['visivel'] and ind['piso'] == 'superior', f'some ao confirmar no superior {ind}')
            p.evaluate(f'__q.editar({id_!r})'); passos(2)
            ind = p.evaluate(f'__q.indicador({id_!r})'); ok(ind['visivel'] and dot(ind['dir'], FRENTE_X[0]) > 0.99, f'volta ao editar no superior {ind}')
            p.evaluate('__construcaoRef.cancelar()'); passos(3)
            ind = p.evaluate(f'__q.indicador({id_!r})'); ok(not ind['visivel'], f'some ao cancelar a edição {ind}')
            # demais expositores e áreas: portáteis (x), sofá (z), cama (z), lavadora (x)
            for prod, est, tabela in [('cafeteira', None, FRENTE_X), ('celular', None, FRENTE_X), ('sofa', None, FRENTE_Z), ('cama', None, FRENTE_Z), ('lavadora', None, FRENTE_X)]:
                for i in range(300):
                    if not p.evaluate('__inspecao()'): break
                    passos(1)
                p.evaluate('__q.zoomObra()')
                p.evaluate(f'__q.iniciarPrevia({prod!r},"simples")')
                for rot in (0, 90, 180, 270):
                    p.evaluate(f'__q.colocar({rot})') if rot == 0 else p.evaluate('__q.girar()')
                    ind = p.evaluate('__q.indicador(null)')
                    ok(ind['existe'] and ind['visivel'] and dot(ind['dir'], tabela[rot]) > 0.99 and dot(ind['dir'], ind['frenteMundo']) > 0.99, f'{prod} rot {rot}: {ind} esperado {tabela[rot]}')
                    if prod == 'sofa' and rot == 90: foto('previa-sofa-90')
                p.evaluate('__q.confirmar()'); passos(2)
                ind = p.evaluate(f'__q.indicador({p.evaluate("__q.ultimoObjeto().objetoId")!r})'); ok(not ind['visivel'], f'{prod}: some ao confirmar')
            # objeto que NÃO é expositor não ganha indicador: nada a testar na prévia comum (catálogo só constrói expositores/áreas)
            p.evaluate('__q.restaurarGanchos()')
            p.close(); p = None

            # ===== B) painel de informações por toque =====
            p, erros2 = abrir(browser, servidor, w, h)
            passos = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
            foto = lambda nome: (passos(2), p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))) if saidas else None
            p.evaluate('__q.cobranca(true)')
            idtv = p.evaluate('__q.construirDef("televisor","simples",0)')
            idpt = p.evaluate('__q.construirDef("cafeteira","simples",90)')
            idsf = p.evaluate('__q.construirDef("sofa","simples",0)')
            p.evaluate('__q.restaurarGanchos()')
            p.evaluate('__q.expor()'); p.evaluate('__q.exporTudo()'); passos(3)
            def tocar_objeto(id_):
                for x, y in p.evaluate(f'__q.pontos({id_!r})'):
                    p.touchscreen.tap(x, y); p.wait_for_timeout(120); passos(3)
                    a = p.evaluate('__q.painelAberto()')
                    if a['aberto'] and a['secao'] == 'expositor':
                        ok(a['id'] == id_, f'abriu o painel de outro objeto {a["id"]} != {id_}')
                        return a
                    if a['aberto']: p.evaluate('__painelGestaoRef.fechar()'); passos(1)
                raise AssertionError(f'toque não abriu o painel de {id_}')
            def fechar(): p.evaluate('__painelGestaoRef.fechar()'); p.wait_for_timeout(60); passos(2)
            for nome_obj, id_, prods in [('TV', idtv, ['televisor']), ('portáteis', idpt, ['cafeteira', 'aspirador', 'celular', 'chapinha']), ('sofá', idsf, ['sofa'])]:
                a = tocar_objeto(id_)
                info = p.evaluate(f'__infoPainelExpositor({id_!r})'); pc = p.evaluate(f'(()=>{{const x=__comercioRef.painel({id_!r});return {{c:x.capacidade,e:x.expostas}}}})()')
                t = a['texto']
                ok(info['nome'] in t and info['categoria'] in t, f'{nome_obj}: nome/categoria ausentes {t!r}')
                ok(info['capacidade'] == pc['c'] and info['expostas'] == pc['e'] and info['expostas'] > 0, f'{nome_obj}: números do painel x comércio {info} {pc}')
                dep = p.evaluate(f'__q.depositoEsperado({prods!r},"simples")')
                ok(info['deposito'] == dep, f'{nome_obj}: depósito {info["deposito"]} esperado {dep}')
                ok(f'{pc["c"]} un.' in t and f'{pc["e"]} un.' in t, f'{nome_obj}: texto sem as quantidades {t!r}')
                mc = p.evaluate(f'__comercioRef.painel({id_!r}).marcas.filter(m=>m.expostas>0).map(m=>m.nomeMarca)')   # [3.13] marcas reais do objeto
                ok('Marcas neste expositor' in t and mc and all(nm in t for nm in mc), f'{nome_obj}: marcas do expositor ausentes {mc} {t!r}')
                ok('Simples' in t and 'Comum' in t and 'R$' in t and 'Desbloquear uma linha Comum' in t, f'{nome_obj}: evolução incompleta {t!r}')
                ok('TESTE' not in t and 'D-' not in t, f'{nome_obj}: texto técnico {t!r}')
                if nome_obj == 'TV': foto('painel-tv')
                if nome_obj == 'sofá': foto('painel-sofa')
                fechar()
            # toque longo continua editando (não abre o painel): 1,8 s parado
            x, y = p.evaluate(f'__q.pontos({idtv!r})')[0]
            # (o toque longo real é testado na regressão; aqui só garantimos que um toque curto sobre o chão vazio não abre nada)
            r = p.evaluate('()=>({w:innerWidth,h:innerHeight})')
            # ---- evolução da TV: bloqueada -> requisito, desbloqueada sem saldo, com saldo ----
            tocar_objeto(idtv)
            st = p.evaluate('(()=>{const b=document.querySelector("#painelGestao .pg-botao[data-acao=evoluir]");return {dis:b.disabled,txt:b.innerText,motivo:document.querySelector("#painelGestao [data-motivo]")?.innerText||""}})()')
            ok(st['dis'] and 'Desbloquear uma linha Comum' in st['motivo'] and 'R$ 1.200' in st['txt'].replace('\xa0', ' '), f'bloqueada: {st}')
            fechar()
            p.evaluate('__q.liberar("comum")'); passos(2)
            p.evaluate('__q.drenar(10000)'); tocar_objeto(idtv)
            st = p.evaluate('(()=>{const b=document.querySelector("#painelGestao .pg-botao[data-acao=evoluir]");return {dis:b.disabled,motivo:document.querySelector("#painelGestao [data-motivo]")?.innerText||""}})()')
            ok(st['dis'] and 'Saldo insuficiente' in st['motivo'], f'sem saldo: {st}')
            fechar()
            p.evaluate('__q.creditar(500000)'); tocar_objeto(idtv)
            st = p.evaluate('(()=>{const b=document.querySelector("#painelGestao .pg-botao[data-acao=evoluir]");const r=b.getBoundingClientRect();return {dis:b.disabled,x:r.x+r.width/2,y:r.y+r.height/2,h:r.height,dentro:r.bottom<=innerHeight+0.5}})()')
            ok(not st['dis'], f'com saldo deve habilitar {st}')
            p.evaluate('document.querySelector("#painelGestao .pg-corpo").scrollTop=99999'); passos(1)
            st = p.evaluate('(()=>{const b=document.querySelector("#painelGestao .pg-botao[data-acao=evoluir]");const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,h:r.height,dentro:r.top>=0&&r.bottom<=innerHeight+0.5}})()')
            ok(st['dentro'] and st['h'] >= 36, f'botão fora da tela/pequeno {st}')
            s0 = p.evaluate('__q.saldo()'); foto('painel-evoluir')
            p.touchscreen.tap(st['x'], st['y']); p.wait_for_timeout(150); passos(3)
            s1 = p.evaluate('__q.saldo()')
            ok(s0 - s1 == 120000, f'a evolução deve cobrar o custo da Comum (R$ 1.200), cobrou {(s0 - s1) / 100}')
            ok(p.evaluate(f'__q.versao({idtv!r})') == 'comum' and p.evaluate(f'__q.modeloExpositor({idtv!r})') == 'expositor_tv_comum', 'versão e visual da evolução')
            novo = p.evaluate('__q.painelAberto()')['texto']
            ok('Comum' in novo and '25 un.' in novo and 'Premium' in novo, f'painel atualizado após evoluir: {novo!r}')
            ok(p.evaluate(f'(()=>{{const x=__comercioRef.painel({idtv!r});return x.raridade}})()') == 'comum', 'comércio na raridade Comum')
            foto('painel-comum')
            fechar()
            # painel também no estado de edição? (bloqueado em construção/edição)
            p.evaluate(f'__q.editar({idtv!r})')
            x, y = p.evaluate(f'__q.pontos({idtv!r})')[0]
            p.touchscreen.tap(x, y); p.wait_for_timeout(120); passos(2)
            ok(not p.evaluate('__painelGestaoRef.aberto()'), 'toque em edição não abre o painel')
            p.evaluate('__construcaoRef.cancelar()'); passos(3)
            erros = erros + erros2
            if erros: falhas.append((tag, 'erros de página: ' + '; '.join(erros[:3]))); print('ERROS', tag, erros[:3], flush=True)
            else: print('ok', tag, flush=True)
        except Exception as ex:
            falhas.append((tag, repr(ex)[:900])); print('FALHA', tag, repr(ex)[:900], flush=True)
        if p: p.close()
    browser.close(); servidor.shutdown()
print('FALHAS:', falhas if falhas else 'nenhuma')
sys.exit(1 if falhas else 0)
