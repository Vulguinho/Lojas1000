"""QA2 3.10: rotação/frente das TVs, acessos junto à parede, turno completo e painel do estoque físico no jogo real, sete resoluções.
Capturas em /tmp/qa4-shots/rot/. Execute com Python + Playwright (um navegador por vez)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, os
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
teste = arquivo.with_suffix('.js').read_text(encoding='utf8')
saidas = Path('/tmp/qa4-shots/rot'); saidas.mkdir(parents=True, exist_ok=True)
RES = [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]

def captura(p, tag, nome):
    p.evaluate('__qa.render(true)')
    p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))
    p.evaluate('__qa.render(false)')

falhas = []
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
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?debug')
        p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"')
        p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
        assert p.evaluate(teste) == 'ok'
        r1 = p.evaluate('__qa.fase1()')
        p.evaluate('__qa.camTerreoNaParede()'); captura(p, tag, 'parede')
        p.evaluate('__qa.camRotacoes()'); captura(p, tag, 'rotacoes')
        prep = p.evaluate('__qa.preparar()')
        assert prep['vazio'], ('painel sem estoque deveria mostrar depósito vazio', prep)
        # painel com depósito vazio (capturas só na resolução alvo)
        total = p.evaluate('__qa.iniciarTurno(20, 7)')
        assert total > 0, 'depósito deve ter unidades após abrir o dia'
        pb = p.evaluate('__qa.painelBotao()')
        assert pb['total'] == total, (pb, total)
        # captura do painel aberto (no pavimento superior, vista normal)
        p.evaluate('__qa.camSuperior()')
        p.evaluate('__qa.abrirPainel()'); captura(p, tag, 'painel')
        rol = p.evaluate('__qa.rolagem()')
        p.evaluate('__qa.fecharPainel()')
        pts = p.evaluate('__qa.pontosSala()')
        assert pts, 'sala do estoque deve estar na tela no pavimento superior'
        abriu = []
        for cx, cy in pts:
            assert not p.evaluate('__qa.aberto()')
            p.touchscreen.tap(cx, cy); p.evaluate('()=>{for(let i=0;i<2;i++)passo()}')
            if p.evaluate('__qa.aberto()'):
                abriu.append((cx, cy)); p.evaluate('__qa.fecharPainel()')
        # a falha do toque (painel fecha sozinho por clique fantasma) é registrada e verificada no FIM, para não esconder o resto
        if not abriu: falhas.append((tag, 'toque na sala do estoque deveria abrir o painel de Gestão (e mantê-lo aberto)', len(pts)))
        toque = {'ok': bool(abriu), 'pontos': len(pts), 'abriu': len(abriu)}
        if abriu:
            p.touchscreen.tap(*abriu[0]); p.evaluate('()=>{for(let i=0;i<2;i++)passo()}')
            assert p.evaluate('__qa.aberto()')
            p.evaluate('__qa.conferirAberto()')
            captura(p, tag, 'painel-toque')
            p.evaluate('__qa.fecharPainel()')
        fx, fy = p.evaluate('__qa.pontoFora()')
        p.touchscreen.tap(fx, fy); p.evaluate('()=>{for(let i=0;i<2;i++)passo()}')
        assert p.evaluate('__qa.aberto()') is False, 'toque fora da sala não deve abrir'
        # turno completo
        p.evaluate('__qa.camRotacoes()')
        t = p.evaluate('__qa.rodarTurno(14000)')
        av = p.evaluate('__qa.avaliarTurno()')
        captura(p, tag, 'turno')
        assert av['cr'] == 0, ('frente contra a parede não deve receber clientes', av)
        assert av['cb'] > 0, ('prateleira encostada com a frente livre deve receber clientes', av)
        assert av['expB'] > 0, ('prateleira encostada com a frente livre deve receber reposição', av)
        assert av['expR'] == 0, ('prateleira inacessível não deve ser reposta', av)
        # painel pós-turno confere com o estoque
        p.evaluate('__qa.abrirPainel()'); p.evaluate('__qa.fecharPainel()')
        fim = p.evaluate('__qa.finalizarTurno()')
        assert fim['vendidas'] > 0, fim
        p.evaluate('__qa.abrirPainel()'); p.evaluate('__qa.fecharPainel()')
        assert not erros, erros
        print(tag, {'fase1': {k: r1[k] for k in ('tentativas', 'candidatasParede', 'bom', 'tentativasRuim')}, 'depositoDia1': total, 'painelBotao': pb,
                    'rolagem': rol, 'toque': toque, 'turno': {k: t[k] for k in ('passos', 'tvsVerificadas', 'rotsVerificadas')},
                    'aval': {k: av[k] for k in ('cb', 'cr', 'expB', 'expR')}, 'fim': fim}, flush=True)
        p.close()
    browser.close()
assert not falhas, falhas
print('OK rotacao-estoque-qa4-3-11')
