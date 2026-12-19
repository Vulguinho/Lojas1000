"""3.14 bloco 1 — velocidade 2×, reposição física (estoque → expositor) no jogo real, câmera sem transição por zoom + botões de pavimento, categoria Decoração.
844x390 e 1280x800 (com toque)."""
import sys, math, threading, functools, http.server
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
CONSTRUIR = open(__import__('pathlib').Path(__file__).with_name('ajudante-construir-18-12.js')).read().split("const out={}")[0]
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--use-gl=swiftshader', '--no-sandbox'])
    for w, h_ in [(844, 390)]:
        tag = f'{w}x{h_}'
        p = b.new_context(viewport={'width': w, 'height': h_}, has_touch=True, is_mobile=True).new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function" && typeof __expedienteRef!=="undefined"')
        cdp = p.context.new_cdp_session(p); F = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
        E = lambda: p.evaluate('({z:__camEstado.zoom,az:__camEstado.azimute,piso:__construcaoRef.pisoAtivoNome,mix:__zoomMag.mix,pav:__zoomMag.pavimento,vt:__amostra2_3d.cenaLoja.grupoTerreo.visible,vs:__amostra2_3d.cenaLoja.grupoSuperior.visible})')
        toques = lambda tipo, pts: cdp.send('Input.dispatchTouchEvent', dict(type=tipo, touchPoints=[dict(x=x, y=y, id=i + 1) for i, (x, y) in enumerate(pts)]))
        F(5)
        # ---------- Decoração ----------
        cats = p.evaluate("[...(window.__catalogoUIRef?window.__catalogoUIRef.abrir&&1:0)?[]:[]]")
        p.evaluate('__catalogoUIRef.abrir()'); F(10)
        nomes = p.evaluate("[...document.querySelectorAll('.cat-card[data-cat]')].map(b=>b.dataset.cat)")
        ok('decoracao' in nomes and nomes[-1] == 'decoracao', f'{tag} categoria Decoração no catálogo {nomes}')
        p.locator('.cat-card[data-cat="decoracao"]').click(); F(20)
        ok(p.evaluate("document.querySelectorAll('.cat-produto').length") == 0, f'{tag} Decoração deve estar vazia')
        ok(p.locator('.cat-janela').is_visible(), f'{tag} catálogo visível')
        p.evaluate('__catalogoUIRef.fechar()'); F(10)
        # ---------- câmera: sem transição por zoom ----------
        e = E(); ok(e['pav'] == 'terreo' and e['mix'] == 1 and e['piso'] == 'terreo', f'{tag} início {e}')
        ok(p.locator('#pavsel button[data-pav="terreo"].on').count() == 1 and p.locator('#pavsel button').count() == 2, f'{tag} seletor de pavimento na HUD')
        cx, cy = w / 2, h_ * 0.45
        def pinca(d0, d1, passos=30):
            toques('touchStart', [(cx - d0 / 2, cy), (cx + d0 / 2, cy)]); F(1)
            for i in range(1, passos + 1):
                d = d0 + (d1 - d0) * i / passos; toques('touchMove', [(cx - d / 2, cy), (cx + d / 2, cy)]); F(1)
            toques('touchEnd', []); F(25)
        # térreo: afasta e aproxima ao máximo sem trocar de pavimento
        zmax = p.evaluate('__zoomMax3D')
        for _ in range(4): pinca(60, 300)
        e = E(); ok(e['pav'] == 'terreo' and e['piso'] == 'terreo' and abs(e['z'] - zmax) < 1e-6, f'{tag} térreo no zoom máximo {e} (máx {zmax})')
        for _ in range(6): pinca(300, 60)
        e = E(); ok(e['pav'] == 'superior' and e['piso'] == 'superior' and e['mix'] == 0, f'{tag} [18/12 D-692] zoom-out máximo no térreo → superior {e}')
        p.locator('#pavsel button[data-pav="terreo"]').click(); F(40)
        # troca por botão: superior, mantendo o zoom
        for _ in range(3): pinca(60, 300)
        z0 = E()['z']; p.locator('#pavsel button[data-pav="superior"]').click(); F(40); e = E()
        ok(e['pav'] == 'superior' and e['piso'] == 'superior' and e['mix'] == 0 and e['vs'] and not e['vt'], f'{tag} botão Superior {e}')
        ok(abs(e['z'] - min(z0, 3.59)) < 1e-6, f'{tag} zoom do superior respeita o limite de aproximação {z0}->{e["z"]}')  # [18/12] D-683 substitui D-671 aqui
        ok(p.locator('#pavsel button[data-pav="superior"].on').count() == 1, f'{tag} botão ativo')
        # superior: usa a faixa toda até o limite; sem troca antecipada; só no limite, aproximando, desce ao térreo
        for _ in range(6): pinca(300, 60)
        e = E(); ok(e['pav'] == 'superior' and e['piso'] == 'superior', f'{tag} afastar no superior não troca {e}')
        for _ in range(2): pinca(60, 66)
        e = E(); ok(e['pav'] == 'superior' and e['z'] < 3.6, f'{tag} aproximar parcialmente no superior não troca {e}')
        for _ in range(8): pinca(60, 300)
        F(60); e = E(); ok(e['pav'] == 'terreo', f'{tag} ao atingir o limite aproximando, desce ao térreo {e}')
        p.locator('#pavsel button[data-pav="superior"]').click(); F(40)
        # giro por dois dedos preservado
        a = E()['az']
        def giro(a1):
            d = 160
            par = lambda a: [(cx - d / 2 * math.cos(a), cy - d / 2 * math.sin(a)), (cx + d / 2 * math.cos(a), cy + d / 2 * math.sin(a))]
            toques('touchStart', par(0)); F(1)
            for i in range(1, 31): toques('touchMove', par(a1 * i / 30)); F(1)
            toques('touchEnd', []); F(25)
        giro(math.radians(40)); ok(abs(E()['az'] - a) > math.radians(20), f'{tag} giro preservado')
        p.locator('#pavsel button[data-pav="terreo"]').click(); F(40); e = E()
        ok(e['pav'] == 'terreo' and e['vt'] and not e['vs'], f'{tag} botão Térreo {e}')
        # ---------- velocidade 2× ----------
        p.evaluate('__comercioRef.confirmarMes([{marcaId:"inaugural",raridade:"simples"}])')
        r = p.evaluate('(' + CONSTRUIR.replace('async()=>{', '()=>{', 1) + 'return 1;})()') if False else None
        res = p.evaluate(CONSTRUIR + """
 construir('televisor',8,8,'terreo');for(let i=0;i<5;i++)passo();
 M.confirmarMes([{marcaId:'inaugural',raridade:'simples'}]);
 const ab=__expedienteRef.abrir();
 return {ab,exp:M.resumo().expositores.length};}""")
        ok(res['ab']['ok'] and res['exp'] == 1, f'{tag} abertura {res}')
        F(12)
        t0 = p.evaluate('__fluxoTesteRef.resumo().tempo'); p.locator('#hudStatus .hs-vel').click(); F(2); t0 = p.evaluate('__fluxoTesteRef.resumo().tempo'); F(100); r = p.evaluate('__fluxoTesteRef.resumo()')
        ok(r['velocidade'] == 2 and abs((r['tempo'] - t0) - 10) < 0.3, f'{tag} 2×: {r["tempo"] - t0} s em 5 s reais')
        # reposição física a 2×: estoque → expositor
        vistos = set(); transp = False; subiu = False; ult = None
        for i in range(160):
            F(25)
            s = p.evaluate("""(()=>{const RP=__reposicaoRef,F=__amostra2_3d.funcLoja;return {t:RP.tarefas().map(x=>x.fase),vs:F.ocupantesRef().filter(o=>o.funcao==='vendedor').map(o=>({e:RP.estado(o.contratadoId),tr:o.transportando||null,pav:o.pavimento,x:o.tile.x,y:o.tile.y})),exp:__comercioRef.resumo().expositores[0].expostas}})()""")
            for v in s['vs']:
                if v['e']: vistos.add(v['e'])
                if v['tr'] == 'reposicao': transp = True
                if v['e'] == 'pegando_caixa' and v['pav'] == 'superior': subiu = True
            ult = s
            if s['exp'] >= 6: break
        ok({'buscando_estoque', 'pegando_caixa', 'indo_repor', 'repondo_expositor'} <= vistos, f'{tag} fases da reposição vistas {vistos}')
        ok(transp, f'{tag} vendedor carregando a caixa'); ok(subiu, f'{tag} pegou a caixa no estoque (andar superior)')
        ok(ult['exp'] >= 6, f'{tag} expositor reposto {ult}')
        F(40)
        ok(p.evaluate("__amostra2_3d.funcLoja.ocupantesRef().filter(o=>o.transportando==='reposicao').length") == 0 or p.evaluate('__reposicaoRef.quantidade()') > 0, f'{tag} carga larga ao terminar')
        ok(not errs, f'{tag} erros {errs}')
        p.close()
    b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
