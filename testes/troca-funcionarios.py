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
teste = (arquivo.parent/'usabilidade.js').read_text(encoding='utf8')
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w,h in [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]:
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("const real=Math.random;Math.random=()=>window.sorteios?.length ? sorteios.shift() : real()")
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
        p.evaluate(teste)

        p.evaluate('''()=>{
          tUI.terreo(2.35);
          const F=__amostra2_3d.funcLoja, b=F.ocupantesRef().find(o=>o.contratadoId===2);
          Object.assign(b,{pavimento:'terreo',tile:{x:7,y:11},posicao:{x:7.5,y:11.5}});
          __amostra2_3d.func3d.aplicar(F.ocupantes());
          __modoFuncionariosRef.selecionar(1);tUI.frames(45);
          __modoFuncionariosRef.zoomPinca(1.1);__modoFuncionariosRef.girar(30);tUI.frames(45);
        }''')
        cdp=p.context.new_cdp_session(p)
        def ponto(cid):
            return p.evaluate('''id=>{
              const obj=__amostra2_3d.func3d.objeto(id);
              const v=obj.localToWorld(obj.position.clone().set(0,.8,0)).project(__amostra2_3d.cam);
              return[(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
            }''',cid)
        z,az=p.evaluate('[__camEstado.zoom,__camEstado.azimute]')
        # Um toque com pequeno movimento deve selecionar o vizinho.
        x,y=ponto(2)
        for fase,dx in [('touchStart',0),('touchMove',1)]:
            cdp.send('Input.dispatchTouchEvent',dict(type=fase,touchPoints=[dict(x=x+dx,y=y,id=1)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        p.evaluate('tUI.frames(45)')
        assert p.evaluate('__modoFuncionariosRef.estado().contratadoId')==2
        assert abs(p.evaluate('__camEstado.zoom')-z)<.005
        assert abs(p.evaluate('__camEstado.azimute')-az)<.02
        assert 'Exemplo Beta' in p.locator('.mf-identidade').inner_text()
        assert p.locator('.mf-carta[aria-pressed=true]').get_attribute('data-id')=='2'
        # Arrastar sobre o outro personagem gira sem mudar a seleção.
        x,y=ponto(1)
        for i in range(5):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',
                touchPoints=[dict(x=x+i*8,y=y,id=1)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        p.evaluate('tUI.frames(45)')
        assert p.evaluate('__modoFuncionariosRef.estado().contratadoId')==2
        assert p.evaluate('__camEstado.azimute')>az+.1
        p.wait_for_timeout(180)
        # Troca por toque enquanto o alvo está caminhando.
        p.evaluate("__amostra2_3d.movLoja.ordenar(1,{x:6,y:12,pav:'terreo'});tUI.frames(4)")
        p.touchscreen.tap(*ponto(1))
        assert p.evaluate('__modoFuncionariosRef.estado().contratadoId')==1
        assert p.evaluate('__amostra2_3d.funcLoja.ocupantesRef().find(o=>o.contratadoId===1).ordem') is not None
        p.evaluate("tUI.frames(30);__modoFuncionariosRef.selecionar('operadora-fixa-1');tUI.frames(45)")
        assert p.evaluate('__construcaoRef.pisoAtivoNome')=='superior'
        # Vendedor visível junto à operadora para troca direta entre cargos.
        p.evaluate('''()=>{
          const F=__amostra2_3d.funcLoja,b=F.ocupantesRef().find(o=>o.contratadoId===2);
          __amostra2_3d.movLoja.parar(2);
          Object.assign(b,{pavimento:'superior',tile:{x:9,y:2},posicao:{x:9.5,y:2.5}});
          __amostra2_3d.func3d.aplicar(F.ocupantes());tUI.frames(2);
        }''')
        p.touchscreen.tap(*ponto(2))
        assert p.evaluate('__modoFuncionariosRef.estado().contratadoId')==2
        p.evaluate('tUI.frames(45)')
        p.touchscreen.tap(*ponto('operadora-fixa-1'))
        assert p.evaluate('__modoFuncionariosRef.estado().contratadoId')=='operadora-fixa-1'
        assert 'BÔNUS COLETIVOS' in p.locator('#modoFuncionarioPainel').inner_text()
        p.locator('#modoFuncionarioFechar').tap();p.evaluate('tUI.frames(45)')
        assert not p.evaluate('__modoFuncionariosRef.ativo()')
        assert p.evaluate('__camEstado.zoom')==2.35
        assert not erros,erros
        print(w,h,'OK',flush=True);p.close()
    browser.close()
    servidor.shutdown()
