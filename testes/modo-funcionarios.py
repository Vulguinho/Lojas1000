"""Execute com Python + Playwright e Chromium. Uma pasta opcional recebe as capturas."""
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
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semequipeinicial')
        def toque(seletor):
            p.locator(seletor).tap()
        def executar(codigo):
            return p.evaluate('()=>{const t=testeModo;'+codigo+'}')
        def capturar(nome):
            if len(sys.argv)>1:
                pasta = Path(sys.argv[1])
                pasta.mkdir(parents=True,exist_ok=True)
                executar('t.desenhar()')
                p.screenshot(path=pasta/f'{nome}-{w}.png')
        p.touchscreen.tap(*p.evaluate(teste))
        executar("t.frames(40);t.foco(1);t.conferir(t.atividade()==='Disponível','parado')")
        assert p.locator('#modoFuncionarioPainel .mf-estamina').get_attribute('aria-valuenow')!=''  # 3.2: estamina agora disponível
        # 3.8: sem número de estamina; barra = fração da capacidade individual (Humor 2 → máximo 80)
        assert p.evaluate("__amostra2_3d.funcLoja.ocupantesRef().find(o=>o.contratadoId===1).estaminaMax")==80
        for est,pct in ((80,100),(40,50),(20,25)):
            p.evaluate(f"__amostra2_3d.funcLoja.ocupantesRef().find(o=>o.contratadoId===1).estamina={est}")
            executar("t.frames(6)")
            assert p.locator('#modoFuncionarioPainel .mf-estamina').get_attribute('aria-valuenow')==str(pct), (est,pct)
            assert p.locator('#modoFuncionarioPainel .mf-estamina').get_attribute('aria-valuetext')==f'{pct}% da capacidade'
            assert p.locator('#modoFuncionarioPainel .mf-estamina i').evaluate('e=>e.style.width')==f'{pct}%'
            assert p.locator('#modoFuncionarioPainel .mf-estamina + small').count()==0
            assert f'{est} / 80' not in p.locator('#modoFuncionarioPainel').inner_text() and f'{est}/80' not in p.locator('#modoFuncionarioPainel').inner_text()
        p.evaluate("__amostra2_3d.funcLoja.ocupantesRef().find(o=>o.contratadoId===1).estamina=80")
        assert p.locator('.mf-atributos li:not(.mf-hum) b').all_text_contents()==['3','1','2']
        assert p.locator('.mf-atributos .mf-hum .mf-humor i').inner_text()=='☺️' and p.locator('.mf-atributos .mf-hum em').inner_text()=='2/10'
        cdp=p.context.new_cdp_session(p)
        for i in range(6):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                touchPoints=[dict(x=w*.64+j*(27+9*i),y=h*.45,id=j+1) for j in [-1,1]]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        p.mouse.move(w*.65,h*.45)
        p.mouse.wheel(0,800)
        executar("t.frames(50);t.conferir(__camEstado.zoom>2.92125,'pinça aproxima');t.conferir(__zoomMag.zoom===2.35,'pinça não muda piso normal');__modoFuncionariosRef.zoomPinca(100);t.frames(50);t.conferir(Math.abs(__camEstado.zoom-2.92125*1.6)<.005,'limite próximo');__modoFuncionariosRef.zoomPinca(.0001);t.frames(50);t.conferir(Math.abs(__camEstado.zoom-2.92125*.65)<.005,'limite distante');__modoFuncionariosRef.zoomPinca(Math.pow(1/.65,1/1.4));const az=__camEstado.azimute;__modoFuncionariosRef.girar(80);t.frames(50);t.conferir(__camEstado.azimute>az+.4,'giro positivo');__modoFuncionariosRef.girar(-160);t.frames(50);t.conferir(__camEstado.azimute<az-.4,'giro negativo');t.foco(1)")
        az=p.evaluate('__camEstado.azimute')
        for direcao in [1,-1]:
            for i in range(5):
                cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',
                    touchPoints=[dict(x=w*.72+direcao*i*8,y=h*.45,id=1)]))
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            executar('t.frames(50);t.foco(1)')
            novo=p.evaluate('__camEstado.azimute')
            assert (novo-az)*direcao>.1
            az=novo
        # Assentar o gesto CDP antes do próximo toque nativo; não avança a simulação.
        p.wait_for_timeout(500)
        toque('.mf-carta:nth-child(2)')
        p.wait_for_function('__modoFuncionariosRef.estado().contratadoId===2',polling=20,timeout=3000)
        executar("t.frames(40);t.foco(2)")
        assert p.locator('.mf-carta[aria-pressed=true]').inner_text()=='Exemplo Beta'
        toque('.mf-lista button:last-child')
        assert p.locator('.mf-carta').count()==1
        toque('.mf-lista button:last-child')
        assert p.locator('.mf-carta').count()==2
        toque('#modoFuncionarioFechar')
        executar('t.conferirSaida();t.iniciarCaminhada()')
        p.touchscreen.tap(*executar('return t.ponto(1)'))
        executar("t.frames(1);t.conferir(t.atividade()==='Caminhando','caminhando');t.escada('superior');t.escada('terreo')")
        toque('#modoFuncionarioFechar')
        executar('t.conferirSaida();return t.negociar()')
        p.touchscreen.tap(*executar('return t.ponto(1)'))
        executar("t.frames(40);t.foco(1);t.conferir(t.atividade()==='Negociando','negociando')")
        executar('t.segundaChance()')
        capturar('negociacao')
        executar("t.frames(420);t.conferir(__rotinaCliRef.resultados().length===1 && __rotinaCliRef.resultados()[0].tentativas===2,'desfecho');t.foco(1)")
        assert '1' in p.locator('#modoFuncionarioPainel > small:last-child').inner_text()
        toque('#modoFuncionarioFechar')
        executar("t.frames(2);t.operacional()" if w==844 else "t.frames(10);t.operacional()")
        p.touchscreen.tap(*executar('return t.ponto(1)'))
        toque('.mf-lista button:last-child')
        assert p.locator('.mf-carta').count()==1, p.locator('#modoFuncionarioPainel').inner_text()
        toque('.mf-carta')
        executar("t.frames(40);t.foco('operadora-fixa-1')")
        assert p.locator('.mf-identidade small:first-of-type').inner_text()=='Operador(a) de caixa'
        toque('#modoFuncionarioFechar')
        executar('t.frames(10)')
        # Após X, os mesmos eventos voltam a controlar a câmera normal.
        for inicio,fim,piso,z in [(30,100,'superior',2.6),(100,30,'superior',1)]  # [3.14] sem troca de andar pelo zoom:
            for i in range(11):
                d = inicio+(fim-inicio)*i/10
                cdp.send('Input.dispatchTouchEvent', dict(type='touchMove' if i else 'touchStart',
                    touchPoints=[dict(x=w/2+j*d,y=h/2,id=j+1) for j in [-1,1]]))
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            # [3.11c, D-647] o zoom máximo passou de 2,6 para 5,2: a pinça de abertura agora vai além de 2,6 (antes ficava preso nele)
            r = executar('t.frames(45);return [__construcaoRef.pisoAtivoNome,__camEstado.zoom]')
            assert (r[0] == piso and abs(r[1] - 1 / 1.4) < 1e-6) if z == 1 else (r[0] == piso and 2.6 < r[1] <= p.evaluate('__zoomMax3D')), r
        az=p.evaluate('__camEstado.azimute')
        for i in range(5):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                touchPoints=[dict(x=20+i*16,y=55,id=1)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        assert p.evaluate('__camEstado.azimute') != az
        assert not erros, erros
        print(w,h,'OK',flush=True)
        p.close()
    browser.close()
    servidor.shutdown()
