"""Teste isolado do painel MARCAS (3.10) no Chromium, com comercio falso. Execute com Python + Playwright."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil
import sys
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
saidas = Path('/tmp/ui-shots'); saidas.mkdir(exist_ok=True)
JS_FORA = """() => { const W = innerWidth, H = innerHeight, r = [];
  for (const el of document.querySelectorAll('#marcas3d .mc-janela, #marcas3d button, #marcas3d .mc-aviso, #marcas3d h2')) {
    const b = el.getBoundingClientRect(); if (!b.width) continue;
    if (el.closest('.mc-corpo') && !(b.bottom > 0)) continue;
    if (b.left < -0.5 || b.right > W + 0.5) r.push('fora-x:' + (el.className || el.tagName) + ':' + Math.round(b.left) + '-' + Math.round(b.right));
    if (!el.closest('.mc-corpo') && (b.top < -0.5 || b.bottom > H + 0.5)) r.push('fora-y:' + (el.className || el.tagName));
  }
  const c = document.querySelector('#marcas3d .mc-corpo'); if (c.scrollWidth > c.clientWidth + 1 && !c.querySelector('.mc-tab-rol')) r.push('rolagem-x');
  return r; }"""
JS_PEQUENOS = """() => [...document.querySelectorAll('#marcas3d button:not([disabled])')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.height < 30 || r.width < 30); }).map(b => b.className + ':' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height))"""
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w, h in [(844, 390), (640, 360), (932, 430), (740, 360), (1280, 800), (1024, 768), (1180, 820)]:
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.on('console', lambda m: m.type == 'error' and erros.append(m.text))
        p.goto(f'http://127.0.0.1:{servidor.server_port}/testes/marcas-ui-3-10.html')
        p.wait_for_function('window.pronto === true')
        tag = f'{w}x{h}'
        # botão não cobre os outros e cabe na tela
        caixas = p.evaluate("() => ['btnCartas','btnCampanhas','btnMarcas'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
        for i in range(3):
            for j in range(i + 1, 3):
                a, b = caixas[i], caixas[j]
                assert a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1], ('botões sobrepostos', i, j, caixas)
        assert caixas[2][2] <= w and caixas[2][3] <= h, ('btnMarcas fora', caixas[2])
        assert 'pendente' in p.get_attribute('#btnMarcas', 'class'), 'btnMarcas deveria sinalizar pendência'
        p.tap('#btnMarcas')
        assert p.evaluate('ui.aberto()') and p.is_visible('#marcas3d')
        assert p.get_attribute('#marcas3d .mc-janela', 'role') == 'dialog'
        assert 'Dados TESTE' in p.inner_text('.mc-aviso')
        txt = p.inner_text('.mc-corpo')
        assert 'TGL <b>x</b> <img src=x onerror=window.xss=1>' in txt and p.evaluate("document.querySelectorAll('#marcas3d img, #marcas3d b > b').length") == 0 and not p.evaluate('window.xss'), 'HTML não escapado'
        assert p.evaluate('document.querySelector(\'[data-marca="panaflash"][data-rar="comum"]\').getAttribute("aria-pressed")') == 'true', 'pré-seleção'
        assert p.is_disabled('[data-marca="filcons"][data-rar="premium"]'), 'plano bloqueado deve ser desabilitado'
        assert 'reputação insuficiente' in txt
        for aba_ in ['contratos']:
            assert not p.evaluate(JS_FORA), (tag, p.evaluate(JS_FORA))
            assert not p.evaluate(JS_PEQUENOS), (tag, p.evaluate(JS_PEQUENOS))
        p.screenshot(path=str(saidas / f'{tag}-contratos.png'))
        # máx. 1 plano por marca: trocar seleção
        p.tap('[data-marca="panaflash"][data-rar="premium"]')
        assert p.evaluate("[...document.querySelectorAll('[data-marca=panaflash][data-rar]')].filter(b=>b.getAttribute('aria-pressed')==='true').length") == 1
        p.tap('[data-marca="tgl"][data-rar="simples"]')
        # desbloquear
        p.locator('[data-desbloquear]').first.tap()
        assert p.evaluate("st.chamadas.some(c=>c[0]==='desbloquear')") and 'Linha desbloqueada' in p.inner_text('.mc-msg')
        # rolar até o fim: confirmar visível (duas fases)
        p.evaluate("document.querySelector('.mc-corpo').scrollTop = 1e6")
        assert p.evaluate("document.querySelector('.mc-corpo').scrollTop") > 0 or h > 1000
        p.tap('[data-confirmar]')
        assert p.evaluate('st.confirmado') is False, 'primeiro toque não deve cobrar'
        p.tap('[data-confirmar]')
        assert p.evaluate('st.confirmado') is True
        esc = p.evaluate("st.chamadas.find(c=>c[0]==='confirmar')[1]")
        assert sorted((x['marcaId'], x['raridade']) for x in esc) == [('panaflash', 'premium'), ('tgl', 'simples')], esc
        assert p.evaluate('window.__mudou') >= 2
        txt = p.inner_text('.mc-corpo')
        assert 'Resultado da confirmação' in txt and 'SUSPENSO' in txt and 'Mensalidades cobradas: R$ 400,00' in txt, txt
        assert p.is_disabled('[data-confirmar]')
        p.evaluate("document.querySelector('.mc-corpo').scrollTop = 1e6")
        p.screenshot(path=str(saidas / f'{tag}-confirmado.png'))
        assert not p.evaluate(JS_FORA), (tag, p.evaluate(JS_FORA))
        # estoque
        p.tap('[data-aba="estoque"]')
        txt = p.inner_text('.mc-corpo')
        assert 'Panaflash · Comum' in txt and 'Capacidade: 25' in txt and 'sem estoque' in txt, txt
        assert not p.evaluate(JS_FORA), (tag, p.evaluate(JS_FORA))
        assert not p.evaluate(JS_PEQUENOS), (tag, p.evaluate(JS_PEQUENOS))
        p.screenshot(path=str(saidas / f'{tag}-estoque.png'))
        # relatório: vazio, depois com dados
        p.tap('[data-aba="relatorio"]')
        assert 'ainda não há dia fechado' in p.inner_text('.mc-corpo')
        p.evaluate('ui.mostrarRelatorio(relatorioTeste)')
        txt = p.inner_text('.mc-corpo')
        assert 'R$ 7.000,00' in txt and 'R$ 2.100,00' in txt and 'R$ 12.345,67' in txt and 'R$ 280,00' in txt, txt
        assert not p.evaluate(JS_FORA), (tag, p.evaluate(JS_FORA))
        p.screenshot(path=str(saidas / f'{tag}-relatorio.png'))
        # fechar e alternar
        p.tap('.mc-fechar'); assert not p.evaluate('ui.aberto()') and not p.is_visible('#marcas3d')
        p.evaluate('ui.alternar()'); assert p.evaluate('ui.aberto()'); p.evaluate('ui.fechar()')
        assert not erros, erros
        p.close()
        print(w, h, 'OK', flush=True)
    browser.close()
