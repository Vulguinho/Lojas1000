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
    for w,h in [(412,860),(360,740),(844,390),(740,360),(768,1024),(1024,768),(820,1180)]:
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html')
        def toque(seletor):
            x,y = p.evaluate("s=>{const el=document.querySelector(s);el.scrollIntoView({inline:'nearest'});const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}",seletor)
            p.touchscreen.tap(x,y)
        def executar(codigo):
            return p.evaluate('()=>{const t=testeModo;'+codigo+'}')
        def capturar(nome):
            if len(sys.argv)>1:
                pasta = Path(sys.argv[1])
                pasta.mkdir(parents=True,exist_ok=True)
                executar('t.desenhar()')
                p.screenshot(path=pasta/f'{nome}-{w}.png')
        p.touchscreen.tap(*p.evaluate(teste))
        executar("t.frames(18);t.foco(1);t.conferir(t.atividade()==='Disponível','parado')")
        assert p.locator('.mf-energia').inner_text().lower().find('indisponível')>=0
        assert p.locator('#modo-funcionarios dd').all_text_contents()==['3','1','2','2']
        toque('.mf-mini:nth-child(2)')
        executar("t.frames(18);t.foco(2)")
        assert p.locator('.mf-mini[aria-pressed=true]').inner_text()=='Exemplo Beta'
        toque('.mf-lista button:last-child')
        assert p.locator('.mf-mini').count()==0
        toque('.mf-lista button:last-child')
        assert p.locator('.mf-mini').count()==2
        toque('.mf-sair')
        executar('t.conferirSaida();t.iniciarCaminhada()')
        p.touchscreen.tap(*executar('return t.ponto(1)'))
        executar("t.frames(1);t.conferir(t.atividade()==='Caminhando','caminhando');t.escada('superior');t.escada('terreo')")
        toque('.mf-sair')
        executar('t.conferirSaida();return t.negociar()')
        p.touchscreen.tap(*executar('return t.ponto(1)'))
        executar("t.frames(18);t.foco(1);t.conferir(t.atividade()==='Negociando','negociando')")
        capturar('negociacao')
        executar("t.frames(810);t.conferir(__rotinaCliRef.resultados().length===1,'desfecho');t.foco(1)")
        assert '1' in p.locator('.mf-desempenho').inner_text()
        toque('.mf-sair')
        executar("t.frames(2);t.operacional()" if w==412 else "t.frames(10);t.operacional()")
        p.touchscreen.tap(*executar('return t.ponto(1)'))
        toque('.mf-lista button:last-child')
        assert p.locator('.mf-mini').count()==1, p.locator('#modo-funcionarios').inner_text()
        toque('.mf-mini')
        executar("t.frames(18);t.foco(3)")
        assert p.locator('.mf-cargo').inner_text()=='Operadora de caixa'
        toque('.mf-sair')
        executar('t.frames(2)')
        assert not erros, erros
        print(w,h,'OK',flush=True)
        p.close()
    browser.close()
    servidor.shutdown()
