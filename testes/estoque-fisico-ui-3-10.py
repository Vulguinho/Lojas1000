"""Teste isolado do painel Estoque físico (3.10) no Chromium, com comercio falso. Execute com Python + Playwright."""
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
saidas = Path('/tmp/estoque-shots'); saidas.mkdir(exist_ok=True)
JS_FORA = """() => { const W = innerWidth, H = innerHeight, r = [];
  for (const el of document.querySelectorAll('#estoque-fisico3d .ef-janela, #estoque-fisico3d button, #estoque-fisico3d .ef-aviso, #estoque-fisico3d h2')) {
    const b = el.getBoundingClientRect(); if (!b.width) continue;
    if (b.left < -0.5 || b.right > W + 0.5) r.push('fora-x:' + (el.className || el.tagName));
    if (b.top < -0.5 || b.bottom > H + 0.5) r.push('fora-y:' + (el.className || el.tagName));
  }
  const c = document.querySelector('.ef-corpo'); if (c.scrollWidth > c.clientWidth + 1) r.push('rolagem-x');
  const barra = document.querySelector('.ef-barra').getBoundingClientRect(), f = document.querySelector('.ef-fechar').getBoundingClientRect();
  if (f.right > barra.right + 0.5 || f.bottom > barra.bottom + 0.5) r.push('fechar-fora-da-barra');
  return r; }"""
JS_PEQUENOS = """() => [...document.querySelectorAll('#estoque-fisico3d button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.height < 30 || r.width < 30); }).map(b => b.className)"""
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{servidor.server_port}/testes/estoque-fisico-ui-3-10.html'
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w, h in [(412, 860), (360, 740), (844, 390), (740, 360), (768, 1024), (1024, 768), (820, 1180)]:
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.on('console', lambda m: m.type == 'error' and erros.append(m.text))
        p.goto(base); p.wait_for_function('window.pronto === true')
        tag = f'{w}x{h}'
        # botão Estoque habilitado
        assert 'off' not in (p.get_attribute('[data-b="estoque"]', 'class') or ''), 'Estoque deveria estar habilitado'
        assert p.get_attribute('[data-b="estoque"]', 'aria-disabled') is None
        assert not p.is_visible('#estoque-fisico3d')
        p.tap('[data-b="estoque"]')
        assert p.evaluate('ui.aberto()') and p.is_visible('#estoque-fisico3d')
        assert 'on' not in (p.get_attribute('#aviso', 'class') or '').split(), 'não deve mostrar "próximas etapas"'
        assert p.get_attribute('.ef-janela', 'role') == 'dialog'
        assert 'on' in (p.get_attribute('[data-b="estoque"]', 'class') or '').split()
        assert 'Dados TESTE' in p.inner_text('.ef-aviso')
        txt = p.inner_text('.ef-corpo')
        assert 'Televisores' in txt and 'Total armazenado' in txt and 'Dia 3' in txt and 'Dia aberto' in txt, txt
        assert 'Panaflash' in txt and 'Premium' in txt and '1.000' in txt, txt
        assert 'TGL <b>x</b> <img src=x onerror=window.xss=1>' in txt and not p.evaluate("document.querySelectorAll('#estoque-fisico3d img, #estoque-fisico3d b > b').length") and not p.evaluate('window.xss'), 'HTML não escapado'
        # total da categoria = 12+4+7+3+1000 = 1026; ordem simples/comum/premium
        assert '1.026' in txt, txt
        ords = p.evaluate("[...document.querySelectorAll('.ef-marca')][0].querySelectorAll('li').length")
        assert ords == 3
        assert p.evaluate("[...document.querySelectorAll('.ef-marca')[0].querySelectorAll('li')].map(l=>l.dataset.rar).join()") == 'simples,comum,premium'
        assert p.evaluate("document.querySelectorAll('.ef-marca')[0].querySelector('li.ef-zero')") is not None and 'sem estoque' in txt
        assert not p.evaluate(JS_FORA), (tag, p.evaluate(JS_FORA))
        assert not p.evaluate(JS_PEQUENOS), (tag, p.evaluate(JS_PEQUENOS))
        p.screenshot(path=str(saidas / f'{tag}-cheio.png'))
        # rolagem interna até o fim
        p.evaluate("document.querySelector('.ef-corpo').scrollTop = 1e6")
        p.screenshot(path=str(saidas / f'{tag}-fim.png'))
        assert not p.evaluate(JS_FORA), (tag, p.evaluate(JS_FORA))
        # atualizar preserva rolagem e reflete mudança
        rol = p.evaluate("document.querySelector('.ef-corpo').scrollTop")
        p.evaluate('st.dia = 4; ui.atualizar()')
        assert 'Dia 4' in p.inner_text('.ef-corpo')
        assert p.evaluate("document.querySelector('.ef-corpo').scrollTop") == rol
        # leitura somente: nunca chama método de escrita (comercio falso só tem leitura)
        # vazio
        p.evaluate('st.vazio = true; st.diaAberto = false; ui.atualizar()')
        txt = p.inner_text('.ef-corpo')
        assert 'Depósito vazio — as entregas chegam no início do dia' in txt and 'Dia fechado' in txt, txt
        assert not p.evaluate(JS_FORA), (tag, p.evaluate(JS_FORA))
        p.screenshot(path=str(saidas / f'{tag}-vazio.png'))
        # falha do comercio: não quebra
        p.evaluate('st.lancar = true; ui.atualizar()')
        assert 'indisponível' in p.inner_text('.ef-corpo')
        p.evaluate('st.lancar = false; st.vazio = false; ui.atualizar()')
        # fechar (botão), fundo, alternar; botão do HUD alterna
        p.tap('.ef-fechar'); assert not p.evaluate('ui.aberto()') and not p.is_visible('#estoque-fisico3d')
        assert 'on' not in (p.get_attribute('[data-b="estoque"]', 'class') or '').split()
        p.tap('[data-b="estoque"]'); assert p.evaluate('ui.aberto()')
        p.mouse.click(2, h // 2) if w > 600 + 20 else p.keyboard.press('Escape')
        assert not p.evaluate('ui.aberto()')
        p.evaluate('ui.alternar()'); assert p.evaluate('ui.aberto()'); p.evaluate('ui.fechar()')
        assert p.evaluate('pista.join()') .count('true') >= 3
        assert not erros, erros
        p.close()
        # sem aoEstoque: nada muda (botão segue desativado, clique mostra o aviso original)
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
        p.goto(base + '?sem=1'); p.wait_for_function('window.pronto === true')
        assert 'off' in (p.get_attribute('[data-b="estoque"]', 'class') or '').split()
        assert p.get_attribute('[data-b="estoque"]', 'aria-disabled') == 'true'
        p.tap('[data-b="estoque"]', force=True)
        assert not p.evaluate('ui.aberto()') and 'Disponível nas próximas etapas' in p.inner_text('#aviso')
        p.close()
        print(w, h, 'OK', flush=True)
    browser.close()
