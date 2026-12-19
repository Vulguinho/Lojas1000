"""Tutorial do Sr. Lima (componente isolado, carregado sobre a HUD real do 3d.html) nas 7 resoluções horizontais. Python + Playwright."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, sys
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

raiz = Path(__file__).resolve().parents[1]
JS = """async () => {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/tutorial3d.css'; document.head.appendChild(l);
  await new Promise(r => { l.onload = r; setTimeout(r, 1500); });
  const { criarTutorialLima } = await import('./js3d/tutorial-lima.js');
  const { PASSOS_LIMA_TEXTOS, montarPassosLima } = await import('./dados/tutorial-lima.js');
  const flags = {}; const exec = [];
  const g = {};
  for (const t of PASSOS_LIMA_TEXTOS) g[t.id] = { concluido: () => !!flags[t.id], executar: () => exec.push(t.id), destaque: t.id === 'equipe' ? '#selo' : undefined };
  g.apresentacao = {}; // manual
  const mem = {}; const arm = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } };
  let fim = null;
  const tut = criarTutorialLima({ raiz: document.getElementById('app'), passos: montarPassosLima(g), aoConcluir: r => { fim = r; }, armazenamento: arm });
  window.__tut = { tut, flags, exec, mem, fim: () => fim };
  return tut.iniciar();
}"""

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(raiz))) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    b = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    falhas = 0
    def checar(c, msg):
        global falhas
        if not c: falhas += 1; print('  FALHA:', msg)
    for w, h in [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]:
        p = b.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
        erros = []; p.on('pageerror', lambda e: erros.append(str(e)))
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_timeout(1500)
        checar(p.evaluate(JS) is True, 'iniciar')
        e = lambda x: p.evaluate(x)
        checar(e('__tut.tut.estado().passoId') == 'apresentacao', 'passo 1')
        checar(p.locator('#tutorialLima:not([hidden]) .tl-texto').inner_text().startswith('Bem-vindo'), 'texto visível')
        # geometria: dentro da tela, sem cobrir HUD essencial
        r = e("(() => { const q = s => { const n = document.querySelector(s); if (!n) return null; const b = n.getBoundingClientRect(); return b.width ? {l:b.left,t:b.top,r:b.right,b:b.bottom} : null; };"
              "return { tut: q('#tutorialLima .tl-balao'), outros: ['#selo','#marca','#hudStatus','#barra'].map(s => [s, q(s)]) }; })()")
        t = r['tut']
        checar(t and t['l'] >= 0 and t['t'] >= 0 and t['r'] <= w and t['b'] <= h, f'{w}x{h}: balão fora da tela {t}')
        for nome, o in r['outros']:
            if o and t:
                inter = not (t['r'] <= o['l'] or o['r'] <= t['l'] or t['b'] <= o['t'] or o['b'] <= t['t'])
                checar(not inter, f'{w}x{h}: balão cobre {nome} {t} {o}')
        # painel lateral: lado direito 1/3 da tela
        checar(t and t['r'] <= w * 0.67 + 1 or w >= 1024, f'{w}x{h}: invade o painel lateral {t}')
        # não bloqueia: ponto fora do balão chega ao canvas
        topo = e(f"(() => {{ const n = document.elementFromPoint({w//2}, {h//2}); return n ? n.closest('#tutorialLima') !== null : false; }})()")
        checar(topo is False, 'contêiner bloqueia toques no jogo')
        # manual: Entendi avança; passo seguinte tem ação e destaque
        p.locator('#tutorialLima [data-tl=ok]').tap()
        checar(e('__tut.tut.estado().passoId') == 'equipe', 'avançou por Entendi')
        checar(e("document.querySelector('#selo').classList.contains('tl-destaque')"), 'destaque aplicado')
        p.locator('#tutorialLima [data-tl=acao]').tap()
        checar(e('__tut.exec') == ['equipe'], 'ação executada')
        checar(e('__tut.tut.estado().passoId') == 'equipe', 'não avança sem concluido()')
        # concluir por condição externa + atualizar()
        e("__tut.flags.equipe = true; __tut.flags['contratar-menu'] = true; __tut.flags.contrato = true; __tut.tut.atualizar(); __tut.tut.avancar(); __tut.tut.atualizar()")
        checar(e('__tut.tut.estado().passoId') == 'estoque', 'cascata por concluido: ' + str(e('__tut.tut.estado().passoId')))
        checar(not e("document.querySelector('#selo').classList.contains('tl-destaque')"), 'destaque removido')
        # progresso salvo e recolher
        checar(e("JSON.parse(__tut.mem['lojas1000-tutorial-lima']).indice") == 5, 'progresso salvo')
        p.locator('#tutorialLima [data-tl=recolher]').tap()
        checar(e("document.querySelector('#tutorialLima .tl-texto').offsetParent === null"), 'recolher')
        p.locator('#tutorialLima [data-tl=recolher]').tap()
        # passo bravo
        e("__tut.flags.estoque = true; __tut.flags['setores-abrir'] = true; __tut.flags['setores-criar'] = true; __tut.flags.expositores = true; __tut.tut.atualizar()")
        checar(e('__tut.tut.estado().passoId') == 'abastecer' and e("!!document.querySelector('#tutorialLima .tl-bravo')"), 'passo bravo')
        # pular
        p.locator('#tutorialLima [data-tl=pular]').tap(); p.locator('#tutorialLima [data-tl=pular]').tap()  # D-657: sair pede confirmação (2 toques)
        checar(e('__tut.fim()?.pulado') is True and e('__tut.tut.estado().ativo') is False, 'pular')
        checar(e("document.querySelector('#tutorialLima').hidden"), 'oculto após pular')
        checar(e('__tut.tut.atualizar()') is None and e('__tut.tut.iniciar()') is False, 'não reinicia após pular')
        checar(e('__tut.tut.reiniciar()') is True and e('__tut.tut.estado().indice') == 0, 'reiniciar')
        # concluir tudo por condições
        e("for (const k of Object.keys(__tut.flags)) {}; ['equipe','contratar-menu','contratar-campanha','contrato','estoque','setores-abrir','setores-criar','expositores','abastecer','sem-prateleira','contratos-pagos','primeiro-expediente'].forEach(k => __tut.flags[k] = true); for (let i = 0; i < 6; i++) { __tut.tut.avancar(); __tut.tut.atualizar(); }")
        checar(e('__tut.fim()?.pulado') is False and e('__tut.tut.estado().finalizado') is True, 'conclui todos os passos')
        checar(not erros, f'erros de página: {erros}')
        print(f'{w}x{h}: ok' if not falhas else f'{w}x{h}: com falhas'); p.close()
    b.close()
print('FALHAS:', falhas); sys.exit(1 if falhas else 0)
