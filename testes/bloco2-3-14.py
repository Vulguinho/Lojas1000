"""3.14 bloco 2 — pilastra removida, balcão em U de portáteis (3 vendedores dentro), novos expositores construíveis e abastecidos no jogo real.
844x390 e 1280x800. Captura: /tmp/b2-shots/."""
import sys, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
os.makedirs('/tmp/b2-shots', exist_ok=True)
JS = """async()=>{
 const {funcLoja:F,cenaLoja,cam,renderer}=__amostra2_3d; const C=__construcaoRef,M=__comercioRef,RP=__reposicaoRef;
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js'); const T=await import('./js3d/vendor/three.module.min.js');
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 window.__b2={ frames,
  construir(prod,versao,x,y){ __definirZoom(2.35,'terreo');frames(45);
   const r=definicaoParaProduto(prod,versao,undefined,undefined,()=>true); if(!r.ok) return 'recusado:'+r.motivo;
   const def=r.def; C.iniciar(def); const g=cenaLoja.grupoTerreo; const p=g.localToWorld(new T.Vector3(x+def.w/2,0,y+def.h/2)).project(cam);
   C.mover(p.x,p.y); if(C.gradeAtual?.x!==x||C.gradeAtual?.y!==y) return 'grade:'+JSON.stringify(C.gradeAtual); return C.confirmar()?'ok':'nao_confirmou';
  }};
 return 'ok';}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--use-gl=swiftshader', '--no-sandbox'])
    for w, h_ in [(844, 390), (1280, 800)]:
        tag = f'{w}x{h_}'
        p = b.new_context(viewport={'width': w, 'height': h_}, has_touch=True, is_mobile=True).new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function" && typeof __expedienteRef!=="undefined"')
        F = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}'); F(5)
        p.evaluate(JS)
        # pilastra
        r = p.evaluate("""(()=>{const f=__amostra2_3d.funcLoja,d=__amostra2_3d.dados.terreo;return {pilar:d.pilar,livre:[[7,11],[8,12],[7,12],[8,11]].map(t=>f.andavelEstatico('terreo',t[0],t[1]))}})()""")
        ok(r['pilar'] is None and all(r['livre']), f'{tag} pilastra removida {r}')
        # balcão de portáteis removido a pedido (18/12): nada no meio da loja, área livre
        r = p.evaluate("""(()=>{const f=__amostra2_3d.funcLoja,d=__amostra2_3d.dados.terreo;const a=(x,y)=>f.andavelEstatico('terreo',x,y);return {balcao:d.balcaoPortateis,livre:[5,6,7,8,9].flatMap(x=>[15,16,17].map(y=>a(x,y)))}})()""")
        ok(r['balcao'] is None and all(r['livre']), f'{tag} sem balcão no meio da loja {r}')
        # catálogo: 7 expositores, notebooks sem Simples, caixas só Premium
        p.evaluate('__catalogoUIRef.abrir()'); F(10); p.locator('.cat-card[data-cat="expositores"]').click(); F(20)
        nomes = p.evaluate("[...document.querySelectorAll('.cat-produto .cat-nome')].map(e=>e.textContent)")
        ok(len(nomes) == 7 and 'Expositor de notebooks' in nomes and 'Expositor de caixas de som premium' in nomes and 'Expositor de chapinhas' in nomes, f'{tag} catálogo de expositores {nomes}')
        p.evaluate('__catalogoUIRef.fechar()'); F(10)
        # construir e abastecer: chapinhas (Simples), notebooks (Comum), caixas (Premium); recusas da progressão
        ok(p.evaluate("__b2.construir('expositor-notebooks','simples',3,3)").startswith('recusado'), f'{tag} notebook Simples deve ser recusado')
        ok(p.evaluate("__b2.construir('expositor-caixas-som','comum',3,3)").startswith('recusado'), f'{tag} caixas Comum deve ser recusado')
        for prod, ver, x, y in [('expositor-chapinhas', 'simples', 2, 8), ('expositor-notebooks', 'comum', 4, 8), ('expositor-caixas-som', 'premium', 12, 8), ('expositor-portateis', 'simples', 9, 8), ('expositor-celulares', 'simples', 11, 5)]:
            rr = p.evaluate(f"__b2.construir('{prod}','{ver}',{x},{y})"); ok(rr == 'ok', f'{tag} construir {prod}/{ver}: {rr}')
        F(5)
        exps = p.evaluate("__comercioRef.resumo().expositores.map(e=>e.estruturaId+':'+e.raridade+':'+e.capacidade)")
        ok(len(exps) == 5, f'{tag} expositores registrados {exps}')
        ok(p.evaluate('__comercioRef.confirmarMes([{marcaId:"inaugural",raridade:"simples"}]).ok'), f'{tag} contrato')
        ok(p.evaluate('__expedienteRef.abrir().ok'), f'{tag} abrir')
        mx = 0
        for i in range(120):
            F(25); mx = max(mx, p.evaluate('__reposicaoRef.quantidade()'))
            ex = p.evaluate("Object.fromEntries(__comercioRef.resumo().expositores.map(e=>[e.estruturaId,e.expostas]))")
            if ex.get('expositor_chapinhas', 0) >= 2 and ex.get('prateleira_portateis', 0) >= 4: break
        ok(ex.get('expositor_chapinhas', 0) >= 2 and ex.get('prateleira_portateis', 0) >= 4, f'{tag} reposição física nos portáteis {ex}')
        pv = p.evaluate("(()=>{const e=__comercioRef.resumo().expositores.find(e=>e.estruturaId==='prateleira_portateis');return __comercioRef.painel(e.id).marcas.filter(m=>m.expostas>0).map(m=>m.produtoId)})()")
        ok(len(set(pv)) >= 2, f'{tag} prateleira variada com vários tipos simultâneos {pv}')
        ok(not errs, f'{tag} erros {errs}')
        p.close()
    b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
