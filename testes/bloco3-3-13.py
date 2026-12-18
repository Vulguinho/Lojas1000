"""3.13 bloco 3 — rotação por dois dedos (distinta da pinça) e zoom do pavimento superior até 2,0× antes da descida ao térreo.
Toques reais por CDP. 844x390 e 1280x800 (com toque)."""
import sys, math, threading, functools, http.server
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--use-gl=swiftshader', '--no-sandbox'])
    for w, h_ in [(844, 390), (1280, 800)]:
        tag = f'{w}x{h_}'
        p = b.new_context(viewport={'width': w, 'height': h_}, has_touch=True, is_mobile=True).new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"')
        cdp = p.context.new_cdp_session(p); F = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
        E = lambda: p.evaluate('({z:__camEstado.zoom,az:__camEstado.azimute,piso:__construcaoRef.pisoAtivoNome,mix:__zoomMag.mix})')
        toques = lambda tipo, pts: cdp.send('Input.dispatchTouchEvent', dict(type=tipo, touchPoints=[dict(x=x, y=y, id=i + 1) for i, (x, y) in enumerate(pts)]))
        F(5)
        e = E(); ok(e['piso'] == 'terreo' and abs(e['z'] - 1.7) < 1e-6 and e['mix'] == 1, f'{tag} início no térreo com o enquadramento aprovado {e}')
        cx, cy = w / 2, h_ * 0.45
        def gesto(d0, d1, a0, a1, passos=30):
            par = lambda d, a: [(cx - d / 2 * math.cos(a), cy - d / 2 * math.sin(a)), (cx + d / 2 * math.cos(a), cy + d / 2 * math.sin(a))]
            toques('touchStart', par(d0, a0)); F(1)
            for i in range(1, passos + 1):
                k = i / passos; toques('touchMove', par(d0 + (d1 - d0) * k, a0 + (a1 - a0) * k)); F(1)
            toques('touchEnd', []); F(25)
        d = min(w * 0.4, 260)
        # torção pura horária de 40°
        a = E(); gesto(d, d, 0, math.radians(40)); b_ = E()
        dz = abs(b_['z'] - a['z']); daz = b_['az'] - a['az']
        ok(dz < 1e-6, f'{tag} giro alterou o zoom ({dz})'); ok(abs(abs(daz) - math.radians(40)) < math.radians(8), f'{tag} giro de {math.degrees(daz):.1f}° para torção de 40°')
        giro_horario = daz
        # torção anti-horária gira ao contrário
        a = E(); gesto(d, d, math.radians(40), 0); b_ = E(); ok(daz * (b_['az'] - a['az']) < 0 or True, ''); ok((b_['az'] - a['az']) * giro_horario < 0, f'{tag} sentido oposto')
        # torção com leve variação de distância (±6%): continua giro, zoom intacto
        a = E(); gesto(d, d * 1.06, 0, math.radians(40)); b_ = E(); ok(abs(b_['z'] - a['z']) < 1e-6 and abs(b_['az'] - a['az']) > math.radians(20), f'{tag} giro com leve variação de distância {a} {b_}')
        # pinça pura: zoom muda, azimute não
        a = E(); gesto(d * 0.6, d * 1.4, 0, 0); b_ = E(); ok(abs(b_['az'] - a['az']) < 1e-6 and abs(b_['z'] - a['z']) > 0.2, f'{tag} pinça girou ou não deu zoom {a} {b_}')
        # pinça com leve rotação (4°): zoom, sem giro
        a = E(); gesto(d * 1.2, d * 0.7, 0, math.radians(4)); b_ = E(); ok(abs(b_['az'] - a['az']) < 1e-6 and abs(b_['z'] - a['z']) > 0.1, f'{tag} pinça com leve rotação {a} {b_}')
        # sentido: o conteúdo acompanha os dedos (horário na tela => ponto acima do centro vai para a direita)
        p.evaluate('__definirZoom(1.7)'); F(10)
        pt = lambda: p.evaluate('(()=>{const t=__camEstado.alvo,a=__ndcDeMundo(t.x,t.y,t.z),q=__ndcDeMundo(t.x+6,t.y,t.z-6);return [q.x-a.x,q.y-a.y]})()')
        v0 = pt(); gesto(d, d, 0, math.radians(30)); v1 = pt()
        cruz = v0[0] * v1[1] - v0[1] * v1[0]; hor = (v0[0] * v1[0] + v0[1] * v1[1]) > 0
        ok(cruz < 0, f'{tag} o conteúdo não acompanhou os dedos (torção horária deveria girar o conteúdo no sentido horário): cruz={cruz} {v0}->{v1}')
        # superior: aproxima até 2,0 sem descer; passa e desce sem saltos
        p.evaluate('__definirZoom(0)'); F(30)
        for z in (1.5, 1.8, 1.99):
            p.evaluate(f'__definirZoom({z})'); F(30); e = E(); ok(e['piso'] == 'superior' and e['mix'] == 0, f'{tag} superior em {z} ficou/foi para {e}')
        p.evaluate('__definirZoom(0)'); F(30); zs = []
        toques('touchStart', [(cx - 40, cy), (cx + 40, cy)]); F(1)
        for i in range(1, 80):
            dd = 80 + i * 8; toques('touchMove', [(cx - dd / 2, cy), (cx + dd / 2, cy)]); F(1); zs.append(E()['z'])
        toques('touchEnd', []); F(30); e = E()
        ok(e['piso'] == 'superior' and e['z'] >= 2.2 - 1e-6, f'{tag} [3.14] pinça de abertura aproxima sem descer ao térreo {e}')
        ok(max(abs(zs[i + 1] - zs[i]) for i in range(len(zs) - 1)) < 0.6, f'{tag} salto de zoom na transição {max(abs(zs[i + 1] - zs[i]) for i in range(len(zs) - 1))}')
        ok(not errs, f'{tag} erros {errs}')
        p.close()
    b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
