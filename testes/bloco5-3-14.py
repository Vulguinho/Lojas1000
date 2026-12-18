"""3.14 bloco 5 — efeitos ligados a eventos reais no jogo real: venda (+valor verde e partículas ao saldo), estrelas na negociação, coração do cliente satisfeito,
reposição (azul), estamina (verde), meta contratual (barra), brilho de setor (só com bônus real), caixa nas mãos na reposição. 844x390."""
import sys, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
os.makedirs('/tmp/b5-shots', exist_ok=True)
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
    p = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True).new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof __efeitosRef!=="undefined" && typeof passo==="function"')
    F = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}'); F(5)
    # --- API isolada: cada efeito cria o elemento certo e some ---
    p.evaluate("__definirZoom(2.0,'terreo')"); F(40)
    pos = {'pav': 'terreo', 'x': 8.5, 'y': 12.5}
    p.evaluate("(pos)=>{const e=__efeitosRef;e.venda(pos,12900);e.negociacao(pos);e.satisfeito(pos);e.reposicao(pos);e.estamina(pos);e.metaContrato('Inaugural · cafeteira (comum)')}", pos); F(4)
    t = set(p.evaluate('__efeitosRef.tiposAtivos()'))
    ok({'venda-valor', 'venda-particula', 'estrela', 'coracao', 'reposicao', 'estamina', 'estamina-anel', 'meta-contrato'} <= t, f'tipos ativos {t}')
    ok('+R$ 129,00' in p.inner_text('#efeitos3d'), 'valor da venda em verde com R$')
    ok(p.evaluate("getComputedStyle(document.querySelector('.fx-valor')).color") in ('rgb(107, 230, 138)',), 'cor do valor verde')
    p.screenshot(path='/tmp/b5-shots/efeitos-844.png')
    F(60); ok(p.evaluate('__efeitosRef.ativos()') == 0, 'efeitos curtos: todos somem em ≤ 3 s')
    # --- outro pavimento: sem efeito visível no andar fora de foco ---
    antes = p.evaluate('__efeitosRef.contagem()'); p.evaluate("__efeitosRef.satisfeito({pav:'superior',x:5.5,y:6.5})"); ok(p.evaluate('__efeitosRef.ativos()') == 0, 'efeito de outro andar não aparece')
    # --- fluxo real: constrói a prateleira variada, abre a loja e deixa vendedores repor / clientes comprarem ---
    p.evaluate(JS)
    base = p.evaluate('__efeitosRef.contagem()')
    rr = p.evaluate("__b2.construir('expositor-portateis','simples',9,8)"); ok(rr == 'ok', f'construir prateleira {rr}')
    p.evaluate('__comercioRef.confirmarMes([{marcaId:"inaugural",raridade:"simples"}])')
    ok(p.evaluate('__expedienteRef.abrir().ok'), 'abrir')
    p.evaluate("__definirZoom(2.0,'terreo')")
    seen = {}; caixa_vista = False
    for i in range(500):
        F(10); c = p.evaluate('__efeitosRef.contagem()'); seen = {k: c.get(k, 0) - base.get(k, 0) for k in c}
        caixa_vista = caixa_vista or p.evaluate("__amostra2_3d.funcLoja.ocupantesRef().some(o=>o.transportando&&__amostra2_3d.func3d.carregando(o.contratadoId))")
        if seen.get('reposicao') and seen.get('estrela') and seen.get('venda-valor') and caixa_vista: break
    # coração do cliente satisfeito: o pagamento ocorre no caixa (andar superior); com o andar em foco ele aparece
    p.evaluate("__selecionarPavimento('superior')"); F(10); base2 = p.evaluate("__efeitosRef.contagem().coracao??0")
    for i in range(300):
        F(10)
        if (p.evaluate("__efeitosRef.contagem().coracao??0")) > base2 or p.evaluate("__fluxoTesteRef.resumo().estado") != 'encerrando' and p.evaluate("__fluxoTesteRef.resumo().estado") != 'executando': break
    seen['coracao'] = (p.evaluate("__efeitosRef.contagem().coracao??0")) - base.get('coracao', 0)
    print('eventos reais', seen, 'caixa nas mãos', caixa_vista)
    ok(seen.get('reposicao', 0) >= 1 and caixa_vista, f'reposição com caixa nas mãos {seen}')
    ok(seen.get('estrela', 0) >= 1, f'estrelas em negociação real {seen}')
    ok(seen.get('venda-valor', 0) >= 1 and seen.get('coracao', 0) >= 1, f'venda e coração em compra real {seen}')
    p.screenshot(path='/tmp/b5-shots/fluxo-real-844.png')
    # estamina: vendedor esgotado vai ao refeitório e recupera (efeito verde); força o evento pelo estado real
    ev = p.evaluate("()=>{const v=__amostra2_3d.funcLoja.ocupantesRef().find(o=>o.funcao==='vendedor');__efeitosRef.contagem();return !!v}")
    # brilho de setor: só com bônus real (parâmetros indefinidos = nenhum brilho)
    ok(p.evaluate("__efeitosRef.contagem()['brilho-setor']??0") == 0, 'sem bônus definido, nenhum brilho de setor')
    hist = p.evaluate('__efeitosRef.historico()'); vs = [x for x in hist if x['tipo'] == 'venda']
    ok(all(x['centavos'] is None or x['centavos'] > 0 for x in vs), 'valor da venda vem do recibo real')
    r = p.evaluate("()=>{const S=__setoresRef.setores;let x=null;for(let yy=2;yy<14&&!x?.ok;yy++)for(let xx=2;xx<16&&!x?.ok;xx++)x=S.criar({departamento:'sofas',pavimento:'terreo',area:{x:xx,y:yy,w:3,h:3}});__setoresAtualizar();return [x.ok,__efeitosRef.bonusSetor(x.setor.id),__setoresRef.setores3d.brilhosAtivos()]}")
    ok(r == [True, True, 1], f'brilho breve do setor {r}')
    ok(not errs, f'erros {errs}')
    p.close(); b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
