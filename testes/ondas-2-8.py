"""Laboratório de ondas no Chromium com clientes, planta e movimento reais. Python + Playwright."""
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
teste = arquivo.with_suffix('.js').read_text(encoding='utf8')
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w,h in [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]:
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("const real=Math.random;Math.random=()=>window.sorteios?.length ? sorteios.shift() : real()")
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?debug')
        p.evaluate(teste)
        p.locator('#btnCampanhas').tap()
        assert p.locator('.rc-ondas-vel').count()==0
        assert p.locator('.rc-ondas-total option').all_text_contents()==['12 clientes','16 clientes','20 clientes','25 clientes','Variável · D-443']
        resultados=[]
        assert p.locator('.rc-ondas-total').input_value()=='12'
        assert p.evaluate('__caminhadaTesteRef.estado().multiplicador')==1.45475
        cenarios=[(m,n,vel) for vel in ['normal','dinamico','dinamico13225','dinamico145475'] for n in [20,25] for m in (['ondas','regular'] if vel=='dinamico145475' else ['ondas'])]
        variavel='--variavel' in sys.argv
        if variavel:
            cenarios=[('ondas',n,'dinamico145475') for n in [12,56]]
        for dia,(modo,n,vel) in enumerate(cenarios,1):
            p.locator('.rc-caminhada').select_option(vel)
            p.locator('.rc-ondas-total').select_option('variavel' if variavel else str(n))
            if variavel:
                for campo,valor in [('coracoes',3),('comuns',3),('premium',1),('diferentes',5)]:
                    p.locator('.rc-'+campo).fill(str(valor if dia==2 else 0))
                p.locator('.rc-estagio').select_option(str(dia))
                p.locator('.rc-evento').set_checked(dia==2)
            p.locator('.rc-ondas-dia').fill(str(dia))
            p.locator('.rc-ondas-modo').select_option(modo)
            p.locator('[data-a=ondas-iniciar]').tap()
            assert p.evaluate('__fluxoTesteRef.resumo().previstos')==n
            assert p.evaluate('__clientesRef.ocupantesRef()[0].rotina.paciencia')==45
            if variavel:
                assert ('45%' if dia==2 else '0%') in p.locator('.rc-sorteio').inner_text()
            p.evaluate('tOndas28.reiniciarMetricas()')
            assert p.evaluate('__fluxoTesteRef.resumo().estado')=='executando'
            assert p.locator('[data-a=chamarcli]').is_disabled()
            assert p.evaluate('__fluxoTesteRef.resumo().entraram')==1
            assert p.locator('[data-a=ondas-finalizar]').is_disabled()
            assert p.locator('[data-a=ondas-voltar]').is_disabled()
            p.locator('.rc-fechar').tap()
            p.evaluate('tOndas28.frames(1600)')
            p.locator('#btnCampanhas').tap()
            p.locator('[data-a=ondas-pausa]').tap()
            assert p.evaluate('__fluxoTesteRef.pausado()')
            assert p.locator('[data-a=ondas-iniciar]').is_disabled()
            estado=p.evaluate('JSON.stringify([__fluxoTesteRef.resumo(),__rotinaCliRef.resumo(),__amostra2_3d.funcLoja.poses(),__clientesRef.ocupantesRef().map(c=>[c.tile,c.posicao,c.rotina.negociacao])])')
            p.evaluate('tOndas28.frames(1200)')
            assert estado==p.evaluate('JSON.stringify([__fluxoTesteRef.resumo(),__rotinaCliRef.resumo(),__amostra2_3d.funcLoja.poses(),__clientesRef.ocupantesRef().map(c=>[c.tile,c.posicao,c.rotina.negociacao])])')
            p.locator('[data-a=ondas-pausa]').tap()
            assert not p.evaluate('__fluxoTesteRef.pausado()')
            p.locator('.rc-fechar').tap()
            resultado=p.evaluate('tOndas28.rodar()')
            resultados.append(resultado)
            p.locator('#btnCampanhas').tap()
            assert '03:30' in p.locator('.rc-ondas-status').inner_text()
            assert p.locator('.rc-ondas-grafico span').count()==7
            assert p.evaluate('__fluxoTesteRef.resumo().estado')=='pronto_finalizar'
            assert p.locator('[data-a=ondas-finalizar]').is_enabled()
            p.locator('[data-a=ondas-finalizar]').tap()
            assert p.evaluate('__fluxoTesteRef.resumo().estado')=='organizando'
            assert p.evaluate('__fluxoTesteRef.resumo().fechamento.tempo')==210
            antes=p.evaluate('JSON.stringify(__fluxoTesteRef.resumo().fechamento)')
            p.evaluate('tOndas28.frames(2400)')
            assert antes==p.evaluate('JSON.stringify(__fluxoTesteRef.resumo().fechamento)')
            assert p.evaluate('__clientesRef.ocupantesRef().length')==0
            p.locator('[data-a=ondas-voltar]').tap()
            assert not p.evaluate('__fluxoTesteRef.selecionado()')
        assert [r['previstos'] for r in resultados]==[n for _,n,_ in cenarios]
        assert resultados[0]['intervalos']!=resultados[1]['intervalos']
        assert all(r['entraram']<=r['previstos'] and r['maximo']<=8 for r in resultados)
        p.locator('.rc-fechar').tap()
        print(w,h,[{k:r[k] for k in ['config','caminhada','entraram','naoEntraram','adiadosMax','maximo','atendidos','negociacoesConcluidas','sucessos','pagamentos','clientesNaFila','filaMax','pacienciaEsgotada','encerradosFim']} for r in resultados],flush=True)
        assert not erros, erros
        p.close()
        print(w,h,'OK',flush=True)
    browser.close()
