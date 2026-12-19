"""Correções 18/12 (rodada pós-3.14): turno automático + relógio analógico, saída dos clientes, setorista pela UI real,
câmera (sem giro por 1 dedo; giro de 2 dedos; ímã só no limite do superior), balão do Sr. Lima sem cobrir os botões.
Uso: python3 testes/correcoes-18-12.py"""
import shutil, math, json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RAIZ = str(Path(__file__).resolve().parents[1])
def ok(c, m):
    if not c: raise AssertionError(m)
    print('  ok', m)
INIT = 'window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}'
with ThreadingHTTPServer(('127.0.0.1', 0), partial(H, directory=RAIZ)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    br = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    def abrir(q, w=844, h=390):
        p = br.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True); erros = []
        p.on('pageerror', lambda e: erros.append(str(e))); p.add_init_script(INIT)
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html{q}')
        p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
        p.wait_for_function('__modelosGLBRef.estado().carregados.length===6', timeout=30000, polling=250)
        return p, erros
    N = lambda p, n: p.evaluate(f'()=>{{for(let k=0;k<{n};k++)passo()}}')
    # ---------- turno automático + relógio ----------
    p, erros = abrir('?semtutorial&autoabrir'); N(p, 5)
    p.evaluate('__amostra2_3d.renderer.render=(s,c)=>{}')
    p.evaluate('__comercioRef.confirmarMes([{marcaId:"inaugural",raridade:"simples"}])')
    ok(p.evaluate('__expedienteRef.estado().fase') == 'fechado', 'turno começa fechado')
    N(p, 80)  # ~4 s: auto-abre sozinho (sem toque)
    ok(p.evaluate('__expedienteRef.estado().fase') != 'fechado', 'turno abriu sozinho, sem confirmação manual')
    grau = lambda: float(p.evaluate("document.querySelector('#hudStatus .hs-tempo').style.getPropertyValue('--grau')").replace('deg', '') or 0)
    ok(p.locator('#hudStatus .hs-tempo').is_visible() and p.locator('#hudStatus .hs-pausa').is_visible(), 'relógio analógico e pausa visíveis')
    bt = p.locator('#hudStatus .hs-tempo').bounding_box(); bp = p.locator('#hudStatus .hs-pausa').bounding_box(); bv = p.locator('#hudStatus .hs-vel').bounding_box()
    ok(bp['y'] >= bt['y'] + bt['height'] - 1 and bv['x'] > bp['x'] + bp['width'] - 1 and abs(bv['y'] - bp['y']) < 3, 'pausa abaixo do relógio; >> à direita da pausa')
    t0 = p.evaluate('__fluxoTesteRef.resumo().tempo'); g0 = grau(); N(p, 20); t1 = p.evaluate('__fluxoTesteRef.resumo().tempo'); g1 = grau()
    ok(abs((g1 - g0) - (t1 - t0) / 270 * 360) < 1.0, f'ponteiro acompanha a simulação ({g0}->{g1}° em {t1 - t0:.1f}s)')
    p.locator('#hudStatus .hs-pausa').click(); N(p, 3); ga = grau(); N(p, 40); ok(grau() == ga, 'pausa congela o ponteiro')
    p.locator('#hudStatus .hs-pausa').click(); N(p, 3)
    p.locator('#hudStatus .hs-vel').click(); N(p, 3); ta = p.evaluate('__fluxoTesteRef.resumo().tempo'); ga = grau(); N(p, 20)
    tb = p.evaluate('__fluxoTesteRef.resumo().tempo'); ok(abs((tb - ta) - 2.0) < .3 and abs((grau() - ga) - 2.0 / 270 * 360) < 1.0, f'2× mantém o ponteiro sincronizado ({tb - ta:.2f}s)')
    vistoAberta = vistoEnc = False; relat = False; vazio = None
    for i in range(3000):
        N(p, 10); r = p.evaluate('(()=>{const r=__fluxoTesteRef.resumo();return [r.estado,r.tempo,r.clientesRestantes,r.faseTurno]})()')
        if r[3] == 'aberta': vistoAberta = True
        if r[0] == 'encerrando' and not vistoEnc: vistoEnc = True; ok(abs(r[1] - 240) < 3, f'encerramento aos {r[1]:.0f}s (restam 30)')
        if r[0] in ('pronto_finalizar', 'organizando') or r[1] >= 270: break
    ok(vistoAberta and vistoEnc, 'fases aberta → encerramento')
    N(p, 60)
    ok(p.evaluate('__fluxoTesteRef.resumo().clientesRestantes') == 0, 'loja vazia aos 270 s')
    ok(abs(grau() - 360) < 1 or p.evaluate('__expedienteRef.estado().fase') == 'fechado', 'volta completa do ponteiro encerra o turno')
    ok(p.evaluate("!!document.querySelector('#painelGestao:not([hidden])') || document.body.innerText.includes('Relat')"), 'relatório do dia abre automaticamente')
    ok(not erros, f'sem erros JS {erros[:2]}'); p.close()
    # ---------- câmera ----------
    p, erros = abrir('?semtutorial'); N(p, 5)
    cdp = p.context.new_cdp_session(p)
    az = lambda: p.evaluate('(()=>{const d=new (__amostra2_3d.cam.position.constructor)();__amostra2_3d.cam.getWorldDirection(d);return Math.atan2(d.x,d.z)})()')
    def toque(pts_ini, pts_fim, passos=8):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(pts_ini)]})
        for k in range(1, passos + 1):
            f = k / passos; cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': a[0] + (b[0] - a[0]) * f, 'y': a[1] + (b[1] - a[1]) * f, 'id': i} for i, (a, b) in enumerate(zip(pts_ini, pts_fim))]}); N(p, 1)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); N(p, 2)
    a0 = az(); toque([(60, 60)], [(300, 90)]); ok(abs(az() - a0) < 1e-4, 'arraste de 1 dedo fora do mapa NÃO gira a câmera')
    a0 = az(); toque([(420, 200), (520, 200)], [(420, 170), (520, 230)]); ok(abs(az() - a0) > 0.05, f'torção de 2 dedos gira a câmera ({az() - a0:.2f} rad)')
    # ímã: superior usa toda a faixa até 2,2×; só ao atingir o limite, aproximando, desce ao térreo
    p.evaluate('__selecionarPavimento("superior")'); p.evaluate('__definirZoom(1.4,"superior")'); N(p, 3)
    ok(p.evaluate('__selecionarPavimento && document.querySelector("#pavsel button.on").dataset.pav') == 'superior', 'botão Superior ativo')
    for z in (1.6, 2.5, 3.5):
        p.evaluate(f'__definirZoom({z},"superior")'); N(p, 3)
        ok(p.evaluate('document.querySelector("#pavsel button.on").dataset.pav') == 'superior', f'sem troca antecipada em {z}×')
    p.evaluate('__definirZoom(3.5,"superior")'); N(p, 2)
    for _ in range(12):  # o gesto continua aproximando (eventos a cada ~100 ms): só a 1ª transição vale, nada reentra
        cdp.send('Input.dispatchMouseEvent', {'type': 'mouseWheel', 'x': 420, 'y': 200, 'deltaX': 0, 'deltaY': -300}); p.wait_for_timeout(60); N(p, 2)
    N(p, 20)
    ok(p.evaluate('document.querySelector("#pavsel button.on").dataset.pav') == 'terreo', 'ao atingir o limite aproximando → térreo')
    zmin = p.evaluate('__camEstado.zoomMin'); ok(abs(p.evaluate('__camEstado.zoom') - zmin) < 0.02, 'térreo chega em zoom-out máximo (ímã)')
    N(p, 10); cdp.send('Input.dispatchMouseEvent', {'type': 'mouseWheel', 'x': 420, 'y': 200, 'deltaX': 0, 'deltaY': 300}); p.wait_for_timeout(150); N(p, 30)
    ok(p.evaluate('document.querySelector("#pavsel button.on").dataset.pav') == 'superior' and abs(p.evaluate('__camEstado.zoom') - 3.59) < 0.03, 'zoom-out máximo no térreo → superior em zoom-in máximo')
    p.evaluate('__selecionarPavimento("terreo")'); N(p, 3); p.evaluate('__selecionarPavimento("superior")'); N(p, 3)
    ok(p.evaluate('document.querySelector("#pavsel button.on").dataset.pav') == 'superior', 'botão manual volta ao superior')
    ok(not erros, f'sem erros JS {erros[:2]}'); p.close()
    # ---------- tutorial: balão não cobre botões; passo de setores antes de construir ----------
    p, erros = abrir(''); N(p, 10)
    ids = p.evaluate('__tutorialLimaRef.estado().total'); ok(ids == 13, '13 passos')
    seq = []
    for i in range(14):
        N(p, 4); seq.append(p.evaluate('__tutorialLimaRef.estado().passoId'))
        cob = p.evaluate("""(()=>{const b=document.querySelector('#tutorialLima .tl-balao').getBoundingClientRect();return ['#btnsetores','#pavsel'].some(s=>{const x=document.querySelector(s).getBoundingClientRect();return !(x.right<=b.left||x.left>=b.right||x.bottom<=b.top||x.top>=b.bottom)})})()""")
        ok(not cob, f'balão não cobre Setores/Pavimentos ({seq[-1]})')
        if not p.evaluate('__tutorialLimaRef.avancar()'): break
    ok(seq.index('setores-criar') < seq.index('expositores'), 'criar setor ensinado antes de construir móveis')
    ok(not erros, f'sem erros JS {erros[:2]}'); p.close()
    # ---------- setorista pela UI real ----------
    p, erros = abrir('?semtutorial'); N(p, 5); p.evaluate('__amostra2_3d.renderer.render=(s,c)=>{}')
    area = p.evaluate("""(()=>{const S=__setoresRef.setores;for(let y=1;y<14;y++)for(let x=1;x<14;x++){const a={x,y,w:3,h:3};if(S.validarArea('sofas','terreo',a).ok)return a}return null})()""")
    ok(area, f'área válida para setor {area}')
    p.evaluate(f"__setoresRef.setores.criar({{departamento:'sofas',pavimento:'terreo',area:{json.dumps(area)}}})")
    p.locator('#btnsetores').click(); N(p, 4)
    sel = p.locator('select[data-a=setorista]').first; ok(sel.is_visible(), 'seletor de setorista visível')
    opcoes = sel.locator('option').all_text_contents(); ok(len(opcoes) > 1, f'vendedores listados {opcoes}')
    N(p, 20)  # vários ciclos da HUD (0,25 s) com o seletor aberto: não pode ser redesenhado
    sel.select_option(index=1); N(p, 6)
    sid = p.evaluate('__setoresRef.setores.lista()[0].id'); ok(len(p.evaluate(f"__setoresRef.setores.setoristasDe('{sid}')")) == 1, 'vendedor designado pela UI real')
    ok(p.evaluate("document.querySelector('select[data-a=setorista]').selectedIndex") == 1, 'seleção permanece após redesenho')
    ok(not erros, f'sem erros JS {erros[:2]}'); p.close()
    # ---------- reposição física: entra no estoque, fica 4 s e sai com a caixa ----------
    CONSTRUIR = Path(__file__).with_name('ajudante-construir-18-12.js').read_text(encoding='utf8').split("const out={}")[0]
    p, erros = abrir('?semtutorial'); N(p, 5); p.evaluate('__amostra2_3d.renderer.render=(s,c)=>{}')
    res = p.evaluate(CONSTRUIR + """
 construir('televisor',8,8,'terreo');for(let i=0;i<5;i++)passo();
 M.confirmarMes([{marcaId:'inaugural',raridade:'simples'}]);
 const ab=__expedienteRef.abrir(); return {ab,exp:M.resumo().expositores.length};}""")
    ok(res['ab']['ok'], 'turno aberto para a reposição')
    dentro = 0.0; vistos = []; saiu_carregando = False; repostos = 0
    for i in range(1200):
        N(p, 2)
        s_ = p.evaluate("""(()=>{const RP=__reposicaoRef,F=__amostra2_3d.funcLoja;return F.ocupantesRef().filter(o=>o.funcao==='vendedor').map(o=>({f:RP.estado(o.contratadoId),pav:o.pavimento,x:o.tile.x,y:o.tile.y,tr:o.transportando||null}))})()""")
        for v in s_:
            if v['f'] == 'pegando_caixa':
                dentro += 0.1; ok_ = v['pav'] == 'superior' and v['x'] == 1 and 0 <= v['y'] <= 2
                if not ok_: vistos.append(v)
            if v['f'] == 'indo_repor' and v['tr'] == 'reposicao': saiu_carregando = True
        if dentro > 0 and not any(v['f'] == 'pegando_caixa' for v in s_) and saiu_carregando: break
    ok(not vistos, f'vendedor pega a caixa DENTRO do estoque (coluna da porta) {vistos[:1]}')
    ok(3.5 <= dentro <= 5.5, f'permanece ~4 s de simulação dentro do estoque ({dentro:.1f}s)')
    ok(saiu_carregando, 'sai do estoque carregando os produtos até o móvel')
    ok(not erros, f'sem erros JS {erros[:2]}'); p.close()
print('OK')
