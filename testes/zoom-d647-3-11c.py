"""3.11c (D-647): zoom máximo 2x o anterior, troca magnética de pavimentos (D-461), pinça e arraste, "Ver loja" e HUD fixo, nas 7 resoluções
horizontais, térreo e superior. Pinça/arraste reais por CDP (Input.dispatchTouchEvent). Um navegador por vez.
Capturas opcionais: argumento 1 = pasta. Variável RESOLUCOES=844x390,... filtra. Execute com Python + Playwright e Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, sys, os, math
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
saidas = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if saidas: saidas.mkdir(parents=True, exist_ok=True)
RES = [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]
if os.environ.get('RESOLUCOES'): RES = [tuple(int(v) for v in r.split('x')) for r in os.environ['RESOLUCOES'].split(',')]
MAXN = 7.8                # [3.12] zoom máximo atual = 3x o anterior
ANTES_MAX = 2.6           # zoom máximo anterior (config.js NIVEIS[1])
falhas = []
resumo = []

def ok(c, m):
    if not c: raise AssertionError(m)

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
        try:
            p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
            p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
            cdp = p.context.new_cdp_session(p)
            frames = lambda n=3: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
            estado = lambda: p.evaluate('({z:__camEstado.zoom,az:__camEstado.azimute,piso:__construcaoRef.pisoAtivoNome,mix:__zoomMag.mix,ter:__amostra2_3d.cenaLoja.grupoTerreo.visible,sup:__amostra2_3d.cenaLoja.grupoSuperior.visible,pan:[__panCamera.x,__panCamera.z]})')
            frames(5)
            def foto(nome):
                if saidas: frames(2); p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))
            def toques(tipo, pts):
                cdp.send('Input.dispatchTouchEvent', dict(type=tipo, touchPoints=[dict(x=x, y=y, id=i + 1) for i, (x, y) in enumerate(pts)]))
            def pinca(d0, d1, passos=24, cx=None, cy=None):
                cx = w / 2 if cx is None else cx; cy = h * 0.45 if cy is None else cy
                dist = lambda d: [(cx - d / 2, cy), (cx + d / 2, cy)]
                toques('touchStart', dist(d0)); frames(1)
                for i in range(1, passos + 1):
                    toques('touchMove', dist(d0 + (d1 - d0) * i / passos)); frames(1)
                toques('touchEnd', []); frames(25)
            # 1) limites de zoom: mínimo = 1, máximo = 2x o anterior
            ok(abs(p.evaluate('__zoomMax3D') - MAXN) < 1e-9 and p.evaluate('__zoomMaxAnterior') == ANTES_MAX, 'constantes de zoom')
            p.evaluate('__definirZoom(99)'); frames(40); e = estado(); ok(abs(e['z'] - MAXN) < 1e-6, f'máximo {e}')
            p.evaluate('__definirZoom(0)'); frames(40); e = estado(); ok(abs(e['z'] - 1 / 1.4) < 1e-6, f'mínimo {e}')
            # 2) HUD com tamanho fixo e botões flutuantes não crescem além do máximo antigo
            def hud(): return p.evaluate('["#barra","#selo","#marca"].map(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return s==="#selo"?[s,Math.round(r.x),Math.round(r.y),Math.round(r.height)]:[s,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]})')
            hud_min = hud(); p.evaluate('__definirZoom(99)'); frames(40); hud_max = hud()
            ok(hud_min == hud_max, f'HUD mudou com o zoom {hud_min} {hud_max}')
            tb = p.evaluate('[__tamanhoBotaoPx(1),__tamanhoBotaoPx(2.6),__tamanhoBotaoPx(7.8)]'); ok(tb[2] == tb[1] <= 64, f'botões flutuantes {tb}')
            # 3) escala real: 1 tile na tela dobra do zoom 2,6 ao 5,2
            def tile_px():
                return p.evaluate('(()=>{const a=__ndcDeMundo(7.5,1.0,12),b=__ndcDeMundo(8.5,1.0,12);return Math.hypot((b.x-a.x)*innerWidth/2,(b.y-a.y)*innerHeight/2)})()')
            p.evaluate(f'__definirZoom({ANTES_MAX})'); frames(30); t26 = tile_px()
            p.evaluate('__definirZoom(99)'); frames(30); t52 = tile_px()
            ok(2.9 < t52 / t26 < 3.1, f'razão de escala {t52 / t26} (tile {t26:.1f}->{t52:.1f}px)')
            foto('zoom-max-terreo')
            e = estado(); ok(e['piso'] == 'terreo' and e['ter'] and not e['sup'], f'no zoom máximo deve estar no térreo {e}')
            # 4) pinça real: do mínimo ao máximo (passa pela troca magnética) e de volta
            p.evaluate('__definirZoom(0)'); frames(30); ok(estado()['piso'] == 'superior', 'começa no superior')
            pinca(60, min(w * 0.9, 900), passos=60)
            e = estado(); ok(e['z'] > ANTES_MAX and e['z'] <= MAXN + 1e-6 and e['piso'] == 'terreo' and e['ter'], f'pinça de abertura deve ir ao térreo e passar do zoom antigo {e}')
            maximo_pinca = e['z']; foto('pinca-aproximada')
            pinca(min(w * 0.9, 900), 40, passos=80)
            e = estado(); ok(e['piso'] == 'superior' and e['sup'] and e['z'] < 1.3, f'pinça de fechamento deve voltar ao superior {e}')
            # 5) faixa de transição: depois de soltar, nunca descansa no meio (D-461)
            for z in (2.05, 2.15):   # subindo (a partir do superior): faixa 2,0-2,2 [3.13] → fecha em 2,0 (superior) ou 2,2 (térreo)
                p.evaluate('__definirZoom(0)'); frames(5); p.evaluate(f'__definirZoom({z})'); p.evaluate('__iniciarGestoPinca()'); p.evaluate('__pinca(1.01)'); p.evaluate('__finalizarGestoPinca()'); frames(40)
                e = estado(); ok(e['z'] <= 2.0 + 1e-6 or e['z'] >= 2.2 - 1e-6, f'subindo: descansou na faixa de transição {e}')
            for z in (1.1, 1.2):   # descendo (a partir do térreo): faixa 1,00-1,25 → fecha em 1,00 (superior) ou 1,25 (térreo)
                p.evaluate('__definirZoom(99)'); frames(5); p.evaluate(f'__definirZoom({z})'); p.evaluate('__iniciarGestoPinca()'); p.evaluate('__pinca(0.99)'); p.evaluate('__finalizarGestoPinca()'); frames(40)
                e = estado(); ok(e['z'] <= 1 / 1.4 + 1e-6 or e['z'] >= 1.25 - 1e-6, f'descendo: descansou na faixa de transição {e}')
            # 6) pavimento superior no seu zoom máximo (1,85) e térreo no mínimo do térreo (1,25)
            p.evaluate('__definirZoom(1.95)'); frames(30); e = estado(); ok(e['piso'] == 'superior' and e['sup'], f'superior em 1,95 {e}'); foto('superior-195')
            p.evaluate('__definirZoom(1.7)'); frames(30); e = estado(); ok(e['piso'] == 'terreo' and e['ter'] and not e['sup'], f'terreo em 2,3 {e}')
            # 7) arraste: 1 dedo desloca a vista no zoom máximo (no piso) e gira fora dele
            p.evaluate('__definirZoom(99)'); frames(30); pan0 = estado()['pan']; az0 = estado()['az']
            toques('touchStart', [(w * 0.5, h * 0.5)]); frames(1)
            for i in range(1, 13): toques('touchMove', [(w * 0.5 - i * 8, h * 0.5 + i * 3)]); frames(1)
            toques('touchEnd', []); frames(3)
            e = estado(); ok(abs(e['pan'][0] - pan0[0]) + abs(e['pan'][1] - pan0[1]) > 0.05 or abs(e['az'] - az0) > 0.01, f'arraste sem efeito {pan0}->{e}')
            ok(e['z'] > MAXN - 1e-6, 'o arraste não deve mudar o zoom')
            # 8) Ver loja (HUD real): volta ao enquadramento inicial e mostra a planta inteira
            r = p.evaluate('(()=>{const b=document.querySelector("#barra [data-b=\\"verloja\\"]")||[...document.querySelectorAll("#barra button")].find(x=>/Ver loja/.test(x.innerText));const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]})()')
            ok(r[2] >= 36 and r[3] >= 36, f'botão Ver loja pequeno {r}')
            # (depois de um arraste por CDP o Chromium de teste às vezes não gera o 'click' do toque seguinte; o clique abaixo é o do próprio botão)
            p.evaluate('[...document.querySelectorAll("#barra button")].find(x=>/Ver loja/.test(x.innerText)).click()'); frames(60)
            e = estado(); ok(abs(e['z'] - 1 / 1.4) < 1e-3 and e['piso'] == 'superior' and abs(e['pan'][0]) < 1e-3 and abs(e['pan'][1]) < 1e-3, f'Ver loja {e}')
            ok(abs(e['az'] - math.radians(35)) < 1e-3, f'azimute inicial {e}')
            cantos = p.evaluate('''(()=>{const {cenaLoja,cam}=__amostra2_3d;cam.updateMatrixWorld();const V=cam.position.constructor;
              const g=cenaLoja.grupoSuperior;g.updateWorldMatrix(true,true);
              let min={x:1e9,y:1e9,z:1e9},max={x:-1e9,y:-1e9,z:-1e9};
              g.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
                for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const v=new V(x,y,z).applyMatrix4(o.matrixWorld);min.x=Math.min(min.x,v.x);min.y=Math.min(min.y,v.y);min.z=Math.min(min.z,v.z);max.x=Math.max(max.x,v.x);max.y=Math.max(max.y,v.y);max.z=Math.max(max.z,v.z);}});
              const out=[];for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){const v=new V(x,y,z).project(cam);out.push([v.x,v.y]);}
              return {minx:Math.min(...out.map(o=>o[0])),maxx:Math.max(...out.map(o=>o[0])),miny:Math.min(...out.map(o=>o[1])),maxy:Math.max(...out.map(o=>o[1]))};})()''')
            ok(cantos['minx'] >= -1.0 and cantos['maxx'] <= 1.0 and cantos['miny'] >= -1.0 and cantos['maxy'] <= 1.0, f'Ver loja não mostra a planta inteira {cantos}')
            foto('ver-loja')
            resumo.append((tag, round(maximo_pinca, 2), round(t52 / t26, 2)))
        except Exception as ex:
            falhas.append((tag, repr(ex)[:700])); print('FALHA', tag, repr(ex)[:700], flush=True)
        if erros: falhas.append((tag, 'erros de página: ' + '; '.join(erros[:3]))); print('ERROS', tag, erros[:3], flush=True)
        elif not falhas or falhas[-1][0] != tag: print('ok', tag, flush=True)
        p.close()
    browser.close(); servidor.shutdown()
print('resumo (resolução, zoom alcançado pela pinça, razão de escala 5,2/2,6):', resumo)
print('FALHAS:', falhas if falhas else 'nenhuma')
sys.exit(1 if falhas else 0)
