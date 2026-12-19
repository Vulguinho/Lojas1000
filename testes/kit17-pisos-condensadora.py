"""Kit 17 — piso branco/cinza em GLB, condensadoras nas paredes externas, fade por pavimento. 844x390 e 1280x800. Capturas: /tmp/k17-shots/."""
import sys, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.'); h.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    if not c: falhas.append(m)
os.makedirs('/tmp/k17-shots', exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--use-gl=swiftshader', '--no-sandbox'])
    for w, h_ in [(844, 390), (1280, 800)]:
        tag = f'{w}x{h_}'
        p = b.new_context(viewport={'width': w, 'height': h_}, has_touch=True, is_mobile=True).new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html?semtutorial')
        p.wait_for_function('typeof __pisosKit17Ref!=="undefined" && typeof passo==="function"')
        F = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
        for _ in range(40):
            F(3)
            if p.evaluate('__pisosKit17Ref.pronto()'): break
            p.wait_for_timeout(250)
        st = p.evaluate('__pisosKit17Ref.estado()'); ok(st['pronto'] and not st['falha'], f'{tag} kit pronto {st}')
        ok(st['pisos']['terreo']['brancos'] == 360 and st['pisos']['terreo']['cinzas'] == 0, f'{tag} térreo 360 brancos {st}')
        sup = st['pisos']['superior']; ok(sup['brancos'] > 200 and sup['cinzas'] == 0, f'{tag} superior só branco {st}')
        ok(st['pisos']['terreo']['malhas'] <= 4, f'{tag} instâncias compartilhadas (malhas={st["pisos"]["terreo"]["malhas"]})')
        ok(st['condensadoras'] >= 3, f'{tag} condensadoras instaladas {st["condensadoras"]}')
        # condensadoras: só na face externa, nunca na fachada frontal do térreo, sem tile/colisão
        r = p.evaluate("""()=>{const out=[];for(const c of __pisosKit17Ref.condensadoras()){const p=c.parede.userData.parede;for(const g of c.grupo.children){
          const nx=p.eixo==='x'?0:p.normalForaX,nz=p.eixo==='x'?p.normalForaZ:0;const front=[Math.sin(g.rotation.y),Math.cos(g.rotation.y)];
          out.push({id:p.id,nz,nx,okRot:Math.abs(front[0]-nx)<1e-6&&Math.abs(front[1]-nz)<1e-6,y:g.position.y,x:g.position.x,z:g.position.z,pai:c.grupo.parent===(p.id[0]==='t'?__amostra2_3d.cenaLoja.grupoTerreo:__amostra2_3d.cenaLoja.grupoSuperior)||c.grupo.parent!==null})}}return out}""")
        ok(all(c['okRot'] for c in r), f'{tag} frente +Z = normal exterior {r}')
        ok(not any(c['id'].startswith('t-') and c['nz'] > 0 for c in r), f'{tag} nenhuma na fachada frontal')
        ok(all(0 <= c['y'] % 4 <= 2 for c in r), f'{tag} altura sob a parede')
        # exterior: ponto 0.5 à frente da peça fica fora do piso (térreo 15x24)
        ok(all(not (0 < c['x'] + c['nx'] * 0.5 < 15 and 0 < c['z'] + c['nz'] * 0.5 < 24) for c in r if c['id'].startswith('t-')), f'{tag} térreo só no lado de fora')
        # fade da parede propaga: força opacidade
        f = p.evaluate("""()=>{const c=__pisosKit17Ref.condensadoras()[0];c.parede.material.opacity=0.2;__pisosKit17Ref.sincronizarParedes();return [c.materiais[0].opacity,c.materiais[0].transparent]}""")
        ok(abs(f[0] - 0.2) < 1e-6 and f[1], f'{tag} herda opacidade da parede {f}')
        # setor cinza: cria setor e confere troca de branco→cinza sem z-fighting (branco+cinza = total)
        p.evaluate("__definirZoom(2.35,'terreo')"); F(40)
        ids = p.evaluate("""()=>{const S=__setoresRef.setores;const l=S.criar?S.criar({departamento:'sofas',pavimento:'terreo',area:{x:10,y:6,w:4,h:3},origem:'manual'}):null;__setoresAtualizar();return l}""")
        F(5); st = p.evaluate('__pisosKit17Ref.estado()')
        ok(st['pisos']['terreo']['cinzas'] == 12 and st['pisos']['terreo']['brancos'] == 348, f'{tag} 12 cinza + 348 branco {st["pisos"]["terreo"]} (criar={ids})')
        pl = p.evaluate("""()=>{const g=__setoresRef.setores3d.grupoDe('setor-1')||__setoresRef.setores3d.grupoDe(__setoresRef.setores.lista()[0].id);let alto=0;g.traverse(o=>{if(o.isMesh&&o.geometry.parameters&&o.geometry.parameters.height===0.06)alto++});return alto}""")
        ok(pl == 0, f'{tag} plataforma elevada substituída pelo piso cinza ({pl})')
        p.screenshot(path=f'/tmp/k17-shots/terreo-{tag}.png')
        # remover setor volta ao branco
        p.evaluate("""()=>{const S=__setoresRef.setores;const id=S.lista()[0].id;(S.remover||S.excluir)?.(id);__setoresAtualizar()}""")
        F(3); st = p.evaluate('__pisosKit17Ref.estado()'); ok(st['pisos']['terreo']['cinzas'] == 0 and st['pisos']['terreo']['brancos'] == 360, f'{tag} sem setor: tudo branco {st["pisos"]["terreo"]}')
        # troca de pavimento: câmera/botões
        p.evaluate("__selecionarPavimento('superior')"); F(60); p.screenshot(path=f'/tmp/k17-shots/superior-{tag}.png')
        vis = p.evaluate("""()=>({sup:__amostra2_3d.cenaLoja.grupoSuperior.visible,ter:__amostra2_3d.cenaLoja.grupoTerreo.visible,antigas:__amostra2_3d.cenaLoja.caixasPisoAntigas.superior.every(m=>!m.visible)})""")
        ok(vis['sup'] and not vis['ter'] and vis['antigas'], f'{tag} pavimento superior {vis}')
        p.evaluate("__selecionarPavimento('terreo')"); F(60)
        # fallback visual: caixas antigas ocultas, mas ainda presentes
        ok(p.evaluate("__amostra2_3d.cenaLoja.pisoTerreoMesh.visible===false"), f'{tag} caixa antiga do térreo oculta')
        ok(not errs, f'{tag} erros de página {errs[:3]}')
        print(tag, 'ok' if not falhas else falhas)
    b.close()
print('FALHAS' if falhas else 'OK', falhas); sys.exit(1 if falhas else 0)
