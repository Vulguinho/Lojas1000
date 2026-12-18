"""Teste isolado das seções Marcas, Estoque e Relatórios do painel de Gestão (3.11) no Chromium, com o comércio REAL.
Execute com Python + Playwright. Capturas em /tmp/shots-b311/."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import re, shutil
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
saidas = Path('/tmp/shots-b311'); saidas.mkdir(exist_ok=True)
JS_FORA = """() => { const W = innerWidth, H = innerHeight, r = [];
  for (const el of document.querySelectorAll('#painelGestao .pg-janela, #painelGestao button, #painelGestao h2')) {
    const b = el.getBoundingClientRect(); if (!b.width) continue;
    if (b.left < -0.5 || b.right > W + 0.5) r.push('fora-x:' + (el.className || el.tagName));
    if (!el.closest('.pg-corpo') && (b.top < -0.5 || b.bottom > H + 0.5)) r.push('fora-y:' + (el.className || el.tagName));
  }
  const c = document.querySelector('.pg-corpo'); if (c.scrollWidth > c.clientWidth + 1) r.push('rolagem-x');
  return r; }"""
JS_PEQUENOS = """() => [...document.querySelectorAll('#painelGestao button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.height < 40 || r.width < 40); }).map(b => b.className)"""
PROIBIDOS = re.compile(r'TESTE|M[0-9]\.[0-9]|\b3\.1[0-9]\b|semente|laborat', re.I)

def main():
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
        Thread(target=servidor.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{servidor.server_port}/testes/secoes-comercio-3-11.html'
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for w, h in [(844, 390), (640, 360), (932, 430), (740, 360), (1280, 800), (1024, 768), (1180, 820)]:
            tag = f'{w}x{h}'
            p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
            erros = []
            p.on('pageerror', lambda e: erros.append(str(e)))
            p.on('console', lambda m: m.type == 'error' and erros.append(m.text))
            p.goto(base); p.wait_for_function('window.pronto === true')
            def conferir(nome):
                assert p.evaluate(JS_FORA) == [], (tag, nome, p.evaluate(JS_FORA))
                assert p.evaluate(JS_PEQUENOS) == [], (tag, nome, p.evaluate(JS_PEQUENOS))
                t = p.inner_text('#painelGestao')
                assert not PROIBIDOS.search(t), (tag, nome, PROIBIDOS.search(t).group(0))
                p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))
            def tocar(texto, exato=False):
                p.locator('#painelGestao .pg-card, #painelGestao .pg-botao').filter(has_text=texto).first.tap()
            def titulo(): return p.inner_text('#pgTitulo')
            # --- inicial
            p.evaluate("painel.abrir()")
            assert titulo() == 'Gestão da loja'
            t = p.inner_text('.pg-corpo')
            assert 'Estoque' in t and 'Relatórios' in t
            assert p.locator('.pg-card .pg-badge').count() >= 1  # selo (Marcas e Estoque) (contratos pendentes)
            conferir('inicio')
            # --- Marcas: confirmar pendente
            tocar('Marcas')
            assert titulo() == 'Marcas' and 'Confirmar contratos do mês 1' in p.inner_text('.pg-corpo')
            assert p.locator('#painelGestao .pg-card[data-ir=marca]').count() == 3   # [3.13] seleção de marca (3 fabricantes)
            conferir('marcas')
            def aba(nome):
                if titulo() != 'Marcas': p.tap('.pg-voltar')
                p.locator('#painelGestao .pg-card[data-ir=marca]').filter(has_text=nome).first.tap()
            aba('Panaflash')
            assert 'Panaflash' in titulo()
            t = p.inner_text('.pg-corpo')
            assert 'Simples' in t and 'Comum' in t and 'Premium' in t and 'R$ 300,00/mês' in t.replace('\xa0', ' ')
            conferir('marca')
            tocar('Premium')  # escolhe plano
            assert 'escolhido' in p.inner_text('.pg-corpo') and 'Remover escolha' in p.inner_text('.pg-corpo')
            tocar('Premium')  # remove
            assert 'Remover escolha' not in p.inner_text('.pg-corpo')
            tocar('Premium')
            # oferta
            tocar('Linhas de produtos'); tocar('TV Comum')
            assert titulo() == 'Panaflash · TV Comum'
            t = p.inner_text('.pg-corpo').replace('\xa0', ' ')
            assert 'Bloqueada' in t and 'Cota diária' in t and 'R$ 1.400,00' in t and 'Desbloquear' in t
            conferir('oferta')
            tocar('Desbloquear')
            assert 'Desbloqueada' in p.inner_text('.pg-corpo') and 'Desbloquear' not in p.inner_text('.pg-corpo')
            assert 'mudou' in p.evaluate('pista')
            p.tap('.pg-voltar'); assert 'Desbloqueada' in p.inner_text('.pg-corpo')   # [3.13] linhas da marca
            p.tap('.pg-voltar'); assert 'escolhido' in p.inner_text('.pg-corpo')      # [3.13] tela da marca
            aba('TGL'); tocar('Comum')
            # Filcons sem plano
            if titulo() != 'Marcas': p.tap('.pg-voltar')
            tocar('Confirmar contratos do mês 1')
            assert titulo() == 'Confirmar mês 1'
            t = p.inner_text('.pg-corpo').replace('\xa0', ' ')
            assert 'R$ 480,00' in t and 'Sem contrato' in t and 'Total das mensalidades' in t, t   # 300 + 180
            conferir('confirmar')
            saldo0 = p.evaluate('economia.saldo()')
            tocar('Confirmar mês 1')
            assert titulo() == 'Contratos do mês 1', titulo()
            t = p.inner_text('.pg-corpo').replace('\xa0', ' ')
            assert 'Ativo · Premium' in t and 'Ativo · Comum' in t and 'Sem contrato' in t and 'R$ 480,00' in t, t
            assert p.evaluate('economia.saldo()') == saldo0 - 48000
            assert p.evaluate('comercio.precisaConfirmar()') is False
            conferir('resultado')
            p.tap('.pg-voltar'); assert titulo() == 'Marcas'
            assert p.locator('.pg-badge:has-text("!")').count() == 0 and 'Confirmar contratos' not in p.inner_text('.pg-corpo')   # [3.13] os ✓ das marcas escolhidas são selos
            assert 'Ativo · Comum' in p.inner_text('.pg-corpo')   # aba da TGL
            # sem escolha de plano depois de confirmado
            aba('Panaflash'); assert 'Ativo · Premium' in p.inner_text('.pg-corpo') and p.locator('.pg-card:has-text("Premium")').first.is_disabled()
            conferir('marca-confirmada')
            p.tap('.pg-voltar'); p.tap('.pg-voltar'); assert titulo() == 'Gestão da loja'   # [3.13] marca -> seleção -> home
            assert p.locator('.pg-badge').count() == 0
            # --- Estoque
            tocar('Estoque'); assert titulo() == 'Estoque'
            assert 'Depósito' in p.inner_text('.pg-corpo') and 'Prateleiras' in p.inner_text('.pg-corpo')
            conferir('estoque')
            tocar('Depósito')
            assert 'Depósito vazio' in p.inner_text('.pg-corpo') or p.evaluate('comercio.estoqueFisico().totalUnidades') >= 0
            # abrir o dia e construir dois expositores TV (comércio real)
            p.evaluate("() => { for (const m of comercio.propostaMes().marcas) for (const o of m.ofertas) comercio.desbloquear(o.ofertaId); }")
            p.evaluate("""() => { comercio.sincronizarExpositores([{objetoId:'tv1',produtoId:'televisor',versao:'premium'},{objetoId:'tv2',produtoId:'televisor',versao:'comum'}]);
              if (!comercio.abrirDia().ok) throw Error('abrirDia'); }""")
            p.wait_for_timeout(450); p.evaluate('painel.atualizar()')
            fis = p.evaluate('comercio.estoqueFisico()')
            assert fis['totalUnidades'] > 0
            t = p.inner_text('.pg-corpo').replace('\xa0', ' ')
            assert 'Televisores' in t and f"{fis['totalUnidades']:,}".replace(',', '.') in t, t
            conferir('deposito')
            tocar('Televisores'); assert titulo() == 'Televisores'
            assert 'Panaflash' in p.inner_text('.pg-corpo') and 'TGL' in p.inner_text('.pg-corpo')
            conferir('categoria')
            tocar('Panaflash'); assert titulo().startswith('Panaflash')
            esperado = {i['raridade']: i['quantidade'] for c in fis['categorias'] for i in c['itens'] if i['marcaId'] == 'panaflash'}
            t = p.inner_text('.pg-corpo')
            assert 'Comum' in t and 'Premium' in t and str(esperado['premium']) in t, (esperado, t)
            conferir('marca-estoque')
            p.tap('.pg-voltar'); p.tap('.pg-voltar'); p.tap('.pg-voltar'); assert titulo() == 'Estoque'
            tocar('Prateleiras'); assert titulo() == 'Prateleiras'
            assert p.locator('#painelGestao .pg-card').count() == 2
            conferir('prateleiras')
            tocar('TV Premium'); t = p.inner_text('.pg-corpo')
            assert 'Capacidade' in t and 'Vagas' in t and 'POR MARCA' in t.upper() and 'Panaflash' in t, t
            conferir('expositor')
            # reposição real preenche expositores; os números acompanham o comércio
            p.evaluate("() => { let t, n = 0; while ((t = comercio.proximaTarefa()) && n++ < 500) comercio.concluirReposicao(t); }")
            p.wait_for_timeout(450); p.evaluate('painel.atualizar()')
            e = p.evaluate("comercio.resumo().expositores.find(x => x.id === 'tv1')")
            assert e['expostas'] > 0 and f"{e['expostas']}" in p.inner_text('.pg-corpo')
            conferir('expositor-cheio')
            p.tap('.pg-voltar'); assert 'expostas' in p.inner_text('.pg-corpo')
            p.tap('.pg-voltar'); p.tap('.pg-voltar')
            # --- Relatórios
            tocar('Relatórios'); assert 'Ainda não há dia fechado' in p.inner_text('.pg-corpo')
            conferir('relatorios-vazio')
            p.evaluate("""() => { const r = comercio.reservar('c1','tv1'); if (!r.ok) throw Error('reservar'); const q = comercio.pagar('c1','p1'); if (!q.ok) throw Error('pagar');
              if (!comercio.fecharDia().ok) throw Error('fechar'); }""")
            p.wait_for_timeout(450); p.evaluate('painel.atualizar()')
            t = p.inner_text('.pg-corpo').replace('\xa0', ' ')
            assert 'Dia 1' in t and '1 vendas' in t and 'lucro bruto' in t, t
            conferir('relatorios')
            tocar('Dia 1'); assert titulo() == 'Dia 1'
            rel = p.evaluate('comercio.relatorios()[0]')
            t = p.inner_text('.pg-corpo').replace('\xa0', ' ')
            assert 'Faturamento' in t and 'Mensalidades das marcas' in t and 'R$ 480,00' in t and 'Saldo ao fechar' in t, t
            conferir('dia')
            tocar('Vendas por marca'); assert 'lucro' in p.inner_text('.pg-corpo')
            conferir('vendas')
            p.locator('#painelGestao .pg-card').first.tap()
            assert 'Unidades vendidas' in p.inner_text('.pg-corpo') and 'Lucro' in p.inner_text('.pg-corpo')
            conferir('venda-marca')
            p.tap('.pg-voltar'); p.tap('.pg-voltar')
            tocar('Estoque ao fechar'); assert 'Depósito' in p.inner_text('.pg-corpo') and 'prateleiras' in p.inner_text('.pg-corpo')
            conferir('estoque-final')
            # Fechar e Escape
            p.tap('.pg-fechar'); assert not p.evaluate('painel.aberto()')
            p.evaluate("painel.abrir('relatorios')"); assert titulo() == 'Relatórios'
            p.keyboard.press('Escape'); assert not p.evaluate('painel.aberto()')
            assert p.evaluate("pista.filter(x => x === 'painel:true').length") >= 2
            assert not erros, erros
            p.close()
            # --- reputação baixa: planos bloqueados e desbloqueio recusado, com motivo
            p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
            p.on('pageerror', lambda e: erros.append(str(e)))
            p.goto(base + '?rep=0&saldo=100000'); p.wait_for_function('window.pronto === true')
            p.evaluate("painel.abrir('marcas')")
            p.locator('#painelGestao .pg-card[data-ir=marca]:has-text("TGL")').first.tap()
            t = p.inner_text('.pg-corpo'); assert 'Bloqueado: reputação insuficiente' in t or 'Falta: Reputação' in t, t  # D-660: cadeado com o requisito pendente
            c = p.locator('.pg-card:has-text("Premium")').first; assert c.is_disabled() or 'Falta' in c.inner_text()  # bloqueado abre os requisitos (D-660)
            p.locator('.pg-card:has-text("Linhas de produtos")').first.tap()
            p.locator('.pg-card:has-text("TV Premium")').first.tap()
            p.locator('.pg-botao:has-text("Desbloquear")').tap()
            assert 'Não desbloqueou: reputação insuficiente' in p.inner_text('.pg-aviso'), p.inner_text('.pg-aviso')
            assert 'Bloqueada' in p.inner_text('.pg-corpo')
            p.screenshot(path=str(saidas / f'{tag}-bloqueado.png'))
            # saldo insuficiente: confirmar com mensalidade acima do saldo -> contrato suspenso
            p.evaluate("economia.registrar({id:'x',origem:'teste',centavos:99000,tipo:'despesa'})")
            p.evaluate("painel.abrir('marcas')")
            p.locator('#painelGestao .pg-card[data-ir=marca]:has-text("TGL")').first.tap()
            p.locator('.pg-card:has-text("Simples")').first.tap(); p.tap('.pg-voltar')
            p.locator('.pg-card:has-text("Confirmar contratos")').first.tap()
            p.locator('.pg-botao:has-text("Confirmar mês")').tap()
            assert 'Suspenso' in p.inner_text('.pg-corpo'), p.inner_text('.pg-corpo')
            p.screenshot(path=str(saidas / f'{tag}-suspenso.png'))
            assert not erros, erros
            p.close()
            print(w, h, 'OK', flush=True)
        browser.close()

main()
