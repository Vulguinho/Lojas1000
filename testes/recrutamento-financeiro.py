"""Pós-negociação no Chromium com planta e movimento reais. Execute com Python + Playwright."""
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
teste = (arquivo.parent/'gestao-caixas.js').read_text(encoding='utf8')
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w,h in [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]:
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("const real=Math.random;Math.random=()=>window.sorteios?.length ? sorteios.shift() : real()")
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semequipeinicial')
        p.evaluate(teste)
        def tocar_balcao():
            p.touchscreen.tap(*p.evaluate('tGestao.ponto()'))
            assert p.locator('#gestaoCaixas').is_visible()


        p.evaluate('window.__definirFerramentasDev(true)')  # 3.11: o laboratório de Campanhas virou ferramenta de desenvolvimento
        p.locator('#btnCampanhas').tap()
        p.locator('.rc-dados').select_option('teste')  # 3.11: o padrão do jogo passou a cobrar; este teste verifica o modo de laboratório sem cobrança
        assert 'Saldo real:' in p.locator('.rc-financeiro').inner_text()
        p.locator('[data-mod=panfletagem]').tap()
        assert p.evaluate('__economiaRef.saldo()')==1500000
        p.evaluate('__recrUIRef.api().avancarDias(5);__recrUIRef.abrir()')
        assert p.locator('[data-contratar]').count()==3
        p.locator('[data-contratar]').first.tap()
        assert p.evaluate('__recrUIRef.api().estado().contratados.length')==1
        assert p.evaluate('__economiaRef.saldo()')==1500000
        p.locator('[data-escalar]').last.tap()
        equipe=p.evaluate('__recrUIRef.api().estado().equipe')
        p.locator('.rc-dados').select_option('oficial')
        assert p.evaluate('__recrUIRef.api().estado().contratados.length')==1
        assert p.evaluate('__recrUIRef.api().estado().equipe')==equipe
        for m in ['panfletagem','jornal','televisao']:
            assert p.locator('[data-mod='+m+']').is_disabled()
        for b in p.locator('[data-contratar]').all():
            assert b.is_disabled()
        p.locator('[data-a=mes]').tap()
        assert p.evaluate('__economiaRef.saldo()')==1420000 # 800 vendedor; o 1º caixa não paga salário (D-648)
        # Fixture isolada para validar confirmação e débito de valor definido.
        p.evaluate('''async()=>{
          const {CONTRATACAO_OFICIAL}=await import('./dados/contratacao.js');
          const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
          CONTRATACAO_OFICIAL.taxaPorRaridade.comum=100; // SOMENTE fixture da página de teste.
          const r=__recrUIRef.api(),st=r.estado();
          const carta=structuredClone(CARTAS_EXEMPLO.find(c=>c.raridade==='comum'));
          carta.personagemId='fixture-unico';
          st.candidatos=[{candidatoId:'fixture',carta,modalidade:'jornal',reveladoEmDia:st.dia,expiraEmDia:st.dia+10}];
          r.restaurar(JSON.stringify(st));__recrUIRef.abrir();
        }''')
        p.locator('[data-contratar]').tap()
        assert p.evaluate('__economiaRef.saldo()')==1420000
        p.locator('[data-confirmar=contratar]').tap()
        assert p.evaluate('__economiaRef.saldo()')==1410000
        assert p.evaluate('__recrUIRef.api().estado().contratados.length')==2
        assert p.locator('[data-confirmar]').count()==0
        p.evaluate('''()=>{
          __economiaRef.registrar({id:'fixture-debito',origem:'fixture',tipo:'despesa',centavos:1410000});
          const r=__recrUIRef.api(),st=r.estado();
          const carta=structuredClone(st.contratados[1].carta);carta.personagemId='fixture-sem-saldo';
          st.candidatos=[{candidatoId:'sem-saldo',carta,modalidade:'jornal',reveladoEmDia:st.dia,expiraEmDia:st.dia+10}];
          r.restaurar(JSON.stringify(st));__recrUIRef.abrir();
        }''')
        assert p.locator('[data-contratar]').is_disabled()
        assert 'Saldo insuficiente' in p.locator('.rc-cands').inner_text()
        p.locator('.rc-fechar').tap()
        assert p.locator('#recr3d').is_hidden()
        assert not erros,erros
        print(w,h,'OK',flush=True);p.close()
    browser.close()
    servidor.shutdown()
