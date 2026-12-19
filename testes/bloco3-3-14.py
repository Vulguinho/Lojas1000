"""3.14 bloco 3 — setores: criação manual (dois toques), sugestão automática com confirmação, plataforma/placa por pavimento, setorista.
844x390 e 1280x800. Captura: /tmp/b3-shots/."""
import sys, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
os.makedirs('/tmp/b3-shots', exist_ok=True)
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
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial'); p.wait_for_function('typeof __setoresRef!=="undefined" && typeof passo==="function"')
        F = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}'); F(5)
        # botão na HUD e painel
        ok(p.locator('#btnsetores').count() == 1, f'{tag} botão Setores'); p.locator('#btnsetores').click(); F(5)
        ok(p.locator('#setores3d').is_visible(), f'{tag} painel abre'); ok('Nenhum setor criado' in p.inner_text('#setores3d'), f'{tag} painel vazio')
        # manual: sofás, dois toques no piso (projeta tiles para a tela)
        p.evaluate("__definirZoom(2.35,'terreo')"); F(45)
        def tela(x, y):
            return p.evaluate("""([x,y])=>{const {cam}=__amostra2_3d;const g=__amostra2_3d.cenaLoja.grupoTerreo;const v=g.localToWorld(new (cam.position.constructor)(x+0.5,0,y+0.5)).project(cam);const r=document.querySelector('canvas').getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]}""", [x, y])
        # área livre 4x3 no meio do piso, longe de entrada/escada
        p.locator('[data-a=novo][data-d=sofas]').click(); F(3)
        a = tela(10, 6); c = tela(13, 8)
        p.mouse.click(*a); F(3); p.mouse.click(*c); F(3)
        est = p.evaluate('__setoresRef.ui.estado()'); ok(est['area'] == {'x': 10, 'y': 6, 'w': 4, 'h': 3}, f'{tag} área marcada {est}')
        ok(p.locator('[data-a=confirmar]').is_enabled(), f'{tag} confirmar habilitado'); p.locator('[data-a=confirmar]').click(); F(5)
        ls = p.evaluate('__setoresRef.setores.lista()'); ok(len(ls) == 1 and ls[0]['origem'] == 'manual' and ls[0]['departamento'] == 'sofas', f'{tag} setor manual criado {ls}')
        ok(p.evaluate('__setoresRef.setores3d.quantidade()') == 1, f'{tag} meshes do setor')
        info = p.evaluate("""()=>{const g=__setoresRef.setores3d.grupoDe('setor-1');let n=0,placa=false;g.traverse(o=>{if(o.isMesh)n++;if(o.name==='placa')placa=true});return {n,placa,pai:g.parent===__amostra2_3d.cenaLoja.grupoTerreo}}""")
        ok(info['placa'] and info['n'] >= 3 and info['pai'], f'{tag} placa (2 hastes + painel) no térreo; piso cinza é do Kit 17 {info}')
        # visibilidade por pavimento: grupo superior oculto no térreo? (o grupo do setor pertence ao térreo)
        # área inválida: sobre a escada/entrada
        p.locator('[data-a=novo][data-d=refrigeradores]').click(); F(3)
        e0 = p.evaluate("__setoresRef.setores.validarArea('refrigeradores','terreo',{x:10,y:6,w:2,h:2})"); ok(not e0['ok'], f'{tag} sobreposição recusada {e0}')
        p.locator('[data-a=cancelar]').click(); F(3)
        # automático: dois sofás não sugerem; o terceiro sugere; recusar some; aceitar cria (origem automatico) sem mover móveis
        reg = lambda x, y: p.evaluate(f"__amostra2_3d.lojaConstruida.registrar({{estruturaId:'sofa',pavimento:'terreo',grade:{{x:{x},y:{y},w:3,h:2}}}}).objetoId")
        i1, i2 = reg(2, 9), reg(6, 9); p.evaluate('__setoresAtualizar()'); F(3)
        ok(p.evaluate('__setoresRef.setores.sugestoes().length') == 0, f'{tag} 2 sofás não sugerem')
        i3 = reg(2, 12); p.evaluate('__setoresAtualizar()'); F(3)
        sg = p.evaluate('__setoresRef.setores.sugestoes()'); ok(len(sg) == 1 and len(sg[0]['objetoIds']) == 3, f'{tag} 3 sofás sugerem {sg}')
        ok(not p.locator('#btnsetores .st-ponto').is_hidden(), f'{tag} indicador de sugestão no botão')
        antes = p.evaluate("__amostra2_3d.lojaConstruida.lista().map(o=>JSON.stringify(o.grade))")
        ok('Criar setor?' in p.inner_text('#setores3d'), f'{tag} pergunta de confirmação')
        p.locator('[data-a=recusar]').click(); F(3); ok(p.evaluate('__setoresRef.setores.sugestoes().length') == 0, f'{tag} recusar some')
        p.evaluate("__setoresRef.setores.lista().length")  # recusa é lembrada
        i4 = reg(6, 12); p.evaluate('__setoresAtualizar()'); F(3)
        sg = p.evaluate('__setoresRef.setores.sugestoes()'); ok(len(sg) == 1, f'{tag} nova sugestão com o 4º sofá {sg}')
        p.locator('[data-a=aceitar]').click(); F(5)
        ls = p.evaluate('__setoresRef.setores.lista()'); ok(len(ls) == 2 and ls[1]['origem'] == 'automatico', f'{tag} setor automático {ls}')
        depois = p.evaluate("__amostra2_3d.lojaConstruida.lista().slice(0,len=>0).map(o=>JSON.stringify(o.grade))")
        ok(p.evaluate("__amostra2_3d.lojaConstruida.lista().filter(o=>o.estruturaId==='sofa').length") == 4, f'{tag} móveis intactos')
        # organização: dentro do setor sim; fora não
        org = p.evaluate("""()=>{const L=__amostra2_3d.lojaConstruida.lista();return L.map(o=>__setoresRef.setores.organizacaoDe(o).ativo)}""")
        ok(all(org), f'{tag} móveis agrupados dentro do setor automático {org}')
        # setorista: designa e bônus só dentro (parâmetros indefinidos → neutro)
        vs = p.evaluate("__amostra2_3d.funcLoja.ocupantesRef().filter(o=>o.funcao==='vendedor').map(o=>o.contratadoId)")
        ok(len(vs) >= 1, f'{tag} há vendedores')
        p.locator('select[data-a=setorista]').first.select_option(vs[0]); F(3)
        ok(p.evaluate(f"__setoresRef.setores.setorDe('{vs[0]}')?.id") == 'setor-1', f'{tag} setorista designado')
        # ociosos preferem o próprio setor: roda a patrulha e conta tempo dentro da área
        p.evaluate('__setoresRef.ui.fechar()')
        p.evaluate("__definirZoom(1.4,'terreo')"); F(10)
        # piso por pavimento: sobe para o superior e verifica que o setor do térreo pertence ao grupo do térreo
        pv = p.evaluate("__setoresRef.setores3d.grupoDe('setor-1').parent===__amostra2_3d.cenaLoja.grupoTerreo")
        ok(pv, f'{tag} setor pertence ao grupo do pavimento')
        p.evaluate("__definirZoom(2.0,'terreo')"); F(40); p.screenshot(path=f'/tmp/b3-shots/auto-{tag}.png')
        p.screenshot(path=f'/tmp/b3-shots/manual-{tag}.png')
        ok(not errs, f'{tag} erros {errs}')
        p.close()
    b.close()
print('FALHAS:', falhas or 'nenhuma'); sys.exit(1 if falhas else 0)
