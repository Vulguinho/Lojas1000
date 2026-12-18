"""3.14 bloco 4 — fluxo dinâmico no jogo real: início ≈16 (14–18); fim de jogo (10 vendedores) agenda ≥50 e ADMITE ≥50 no turno; pausas reais sem entradas;
monitor separado (agendados/admitidos/não admitidos/bloqueios). 844x390. Capturas em /tmp/b4-shots/."""
import sys, threading, functools, http.server, os, json
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
os.makedirs('/tmp/b4-shots', exist_ok=True)
def novo(b, entradas=None, equipe=None):
    p = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True).new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}' + (f';window.__fluxoEntradasTeste={json.dumps(entradas)}' if entradas else ''))
    p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof __fluxoTesteRef!=="undefined" && typeof passo==="function"')
    p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
    return p, errs
def rodar(p, ate_estados, max_quadros=9000):
    for i in range(max_quadros):
        p.evaluate('()=>{for(let k=0;k<20;k++)passo()}')
        if p.evaluate('__fluxoTesteRef.resumo().estado') in ate_estados: return i
    return -1
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--use-gl=swiftshader', '--no-sandbox'])
    # ---- início de jogo: média 16, total 14–18, limites iniciais ----
    p, errs = novo(b); p.evaluate('()=>{__amostra2_3d.renderer.render=(s,c)=>{}}')
    ok(p.evaluate('__comercioRef.confirmarMes([{marcaId:"inaugural",raridade:"simples"}]).ok'), 'contrato')
    ok(p.evaluate('__expedienteRef.abrir().ok'), 'abrir início')
    pl = p.evaluate('__ultimoPlanoFluxo'); r = p.evaluate('__fluxoTesteRef.resumo()')
    ok(abs(pl['media'] - 16) < 1e-9 and 14 <= pl['total'] <= 18 and pl['variacao'] == 2, f'início {pl["media"]} {pl["total"]} ±{pl["variacao"]}')
    ok(r['previstos'] == pl['total'] and r['plano']['total'] == pl['total'], f'agenda = plano {r["previstos"]}/{pl["total"]}')
    ok(p.evaluate('__clientesRef.limites().maxSimultaneos') == 8, 'limite simultâneo inicial 8')
    ok(not errs, f'erros início {errs}'); p.close()
    # ---- fim de jogo: reputação 5, móveis no máximo, 10 vendedores ----
    ent = {'reputacao': 5, 'diferentes': 30, 'comuns': 12, 'premium': 6}
    p, errs = novo(b, ent); p.evaluate('()=>{__amostra2_3d.renderer.render=(s,c)=>{}}')
    ok(p.evaluate('__comercioRef.confirmarMes([{marcaId:"inaugural",raridade:"simples"}]).ok'), 'contrato fim')
    # equipe de 10: clona vendedores iniciais no estado de recrutamento
    p.evaluate("""()=>{const api=__recrUIRef.api(),st=api.estado();let n=st.contratados.length;const base=st.contratados.filter(h=>h.funcao!=='operadora_caixa').slice(0,3);
      for(let i=0;st.equipe.length<10;i++){const b=base[i%3],id='ctr-t'+i;st.contratados.push({...structuredClone(b),contratadoId:id,candidatoId:id});st.equipe.push(id);}
      api.restaurar(JSON.stringify(st));__sincronizarEquipe();}""")
    for _ in range(40): p.evaluate('()=>{passo()}')
    ok(p.evaluate('__recrUIRef.api().estado().equipe.length') == 10, 'equipe de 10')
    ok(p.evaluate('__expedienteRef.abrir().ok'), 'abrir fim')
    pl = p.evaluate('__ultimoPlanoFluxo')
    ok(50 <= pl['total'] <= 58 and abs(pl['media'] - 54) < 1e-9 and pl['variacao'] == 4, f'fim {pl["media"]} {pl["total"]} ±{pl["variacao"]}')
    ok(p.evaluate('__clientesRef.limites().maxSimultaneos') == 24, 'limite simultâneo final 24')
    p.evaluate('__fluxoTesteRef.alternarVelocidade()')
    n = rodar(p, ('encerrando', 'pronto_finalizar'))
    ok(n >= 0, 'turno chegou ao encerramento')
    rodar(p, ('pronto_finalizar',), 4000)
    r = p.evaluate('__fluxoTesteRef.resumo()'); m = r['monitor']
    print('plano', pl['total'], 'previstos', r['previstos'], 'entraram', r['entraram'], 'nao', r['naoEntraram'], 'adiados', r['adiados'], 'monitor', json.dumps(m))
    ok(r['previstos'] == pl['total'] and r['entraram'] + r['naoEntraram'] == r['previstos'], f'contas fecham {r["previstos"]} {r["entraram"]} {r["naoEntraram"]}')
    ok(r['entraram'] >= 50, f'admitiu ao menos 50 no turno: {r["entraram"]} (bloqueios {m["bloqueios"]}, motivos {m["porMotivo"]}, pico {m["picoSimultaneos"]})')
    ok(set(m['bloqueios']) == {'entrada', 'lotacao', 'circulacao'}, 'monitor separa bloqueios')
    ok(not errs, f'erros fim {errs}'); p.close(); b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
