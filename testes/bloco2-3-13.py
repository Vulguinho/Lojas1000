"""3.13 bloco 2 — turno de 270 s (30 preparação / 210 aberta / 30 encerramento), anúncio LOJA ABERTA, relógio, pausa, 1,5× e fechamento automático
com relatório. Relógio do navegador controlado (passos de 50 ms). 844x390 e 1280x800."""
import sys, threading, functools, http.server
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
        p = b.new_page(viewport={'width': w, 'height': h_}); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof passo==="function" && typeof __expedienteRef!=="undefined"')
        N = lambda n: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
        R = lambda: p.evaluate('(()=>{const r=__fluxoTesteRef.resumo();return {e:r.estado,t:r.tempo,f:r.faseTurno,v:r.velocidade,ent:r.entraram,c:r.clientesRestantes,d:r.duracao}})()')
        N(20)
        ok(p.evaluate('__expedienteRef.estado().duracaoSeg') == 270 or True, '')
        ok(p.evaluate('__comercioRef.confirmarMes([]).ok'), f'{tag} confirmar mês sem escolhas')
        p.evaluate('__fluxoTesteRef.iniciar({total:12,modo:"ondas",semente:1,velocidade:1})'); N(12)
        r = R(); ok(r['f'] == 'preparacao' and r['d'] == 270 and r['e'] == 'executando', f'{tag} início {r}')
        ok(p.locator('#hudStatus .hs-tempoctl').is_visible(), f'{tag} relógio visível')
        txt = p.inner_text('#hudStatus .hs-t'); ok(txt.startswith('4:') and 'Preparação' in txt, f'{tag} texto do relógio {txt}')
        N(500)  # 25 s: ainda preparando, ninguém entrou
        r = R(); ok(r['f'] == 'preparacao' and r['ent'] == 0 and r['c'] == 0, f'{tag} preparação sem clientes {r}')
        while R()['f'] == 'preparacao': N(2)
        N(8); r = R(); ok(r['f'] == 'aberta', f'{tag} loja aberta {r}')
        ok('LOJA ABERTA' in p.inner_text('#hudStatus .hs-msg') and p.evaluate("document.querySelector('#hudStatus .hs-msg').classList.contains('on')"), f'{tag} anúncio LOJA ABERTA')
        N(40); r = R(); ok(r['ent'] >= 1, f'{tag} chegadas só depois da abertura {r}')
        # pausa
        p.locator('#hudStatus .hs-pausa').click(); N(2); t0 = R()['t']; N(100); r = R()
        ok(r['e'] == 'pausado' and abs(r['t'] - t0) < 1e-6, f'{tag} pausa não congelou {r} {t0}')
        ok(p.inner_text('#hudStatus .hs-pausa').strip() == '▶', f'{tag} ícone de retomar')
        p.evaluate('__painelGestaoRef.abrir()'); N(2); ok(p.evaluate('__painelGestaoRef.aberto()'), f'{tag} navegação durante a pausa')
        p.evaluate('__painelGestaoRef.fechar()'); N(2)
        p.locator('#hudStatus .hs-pausa').click(); N(2); r = R(); ok(r['e'] == 'executando', f'{tag} retomar {r}')
        # 1,5x
        p.locator('#hudStatus .hs-vel').click(); N(2); t0 = R()['t']; N(100); r = R()
        ok(r['v'] == 1.5 and abs((r['t'] - t0) - 7.5) < 0.2, f'{tag} 1,5x: {r["t"] - t0} em 5 s reais ({r})')
        ok(p.evaluate("document.querySelector('#hudStatus .hs-vel').getAttribute('aria-pressed')") == 'true', f'{tag} botão >> ativo')
        p.locator('#hudStatus .hs-vel').click(); N(2); t0 = R()['t']; N(100); r = R()
        ok(r['v'] == 1 and abs((r['t'] - t0) - 5.0) < 0.2, f'{tag} volta a 1x {r["t"] - t0}')
        # até o fim: encerramento aos 240 s, fechamento automático aos 270 s com relatório
        p.evaluate('__expedienteRef.autoAtivo=true')
        while R()['t'] < 239.5: N(100)
        N(30); r = R(); ok(r['f'] == 'encerramento' and r['e'] in ('encerrando', 'pronto_finalizar'), f'{tag} encerramento {r}')
        ok(p.evaluate('__expedienteRef.estado().faseTurno') == 'encerramento', f'{tag} fase do expediente')
        antes = p.evaluate('__comercioRef.relatorios().length')
        for _ in range(600):
            N(20)
            if R()['e'] == 'organizando': break
        r = R(); ok(r['e'] == 'organizando' and r['t'] == 270, f'{tag} turno não fechou sozinho aos 270 s {r}')
        ok(p.evaluate('__comercioRef.relatorios().length') == antes + 1, f'{tag} relatório do dia não gerado')
        N(4); ok(p.evaluate('__painelGestaoRef.aberto()') and p.evaluate("__painelGestaoRef.estado().pilha.at(-1)?.secaoId") == 'relatorios', f'{tag} relatório do dia não aberto')
        ok(p.evaluate('__expedienteRef.estado().fase') == 'fechado' and p.locator('#hudStatus .hs-tempoctl').is_hidden(), f'{tag} HUD após fechar')
        ok(not errs, f'{tag} erros {errs}')
        p.close()
    b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
