"""3.12b: medição de desempenho da cena completa (loja térreo + superior) em 844x390 e 1280x800.
Uso: RAIZ=<raiz do repositório> python3 testes/medir-cena-3-12b.py [saida.json]. Roda igual em qualquer commit (só lê renderer.info e a árvore da cena),
então serve para o A/B antes (aa61078) x depois. Cada vista é desenhada após o mesmo nº de passos determinísticos (semente fixa, relógio simulado)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, sys, os, json, time
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
arquivo = Path(__file__).resolve(); ROOT = os.environ.get('RAIZ') or str(arquivo.parents[1])
saida = Path(sys.argv[1]) if len(sys.argv) > 1 else None
REP = int(os.environ.get('REP', '3'))
JS = """async()=>{
 const A=__amostra2_3d,CL=A.cenaLoja;
 const esp=[CL.refeitorioKit?.pronto,CL.operacaoKit?.pronto].filter(Boolean);await Promise.all(esp);
 const frames=n=>{for(let i=0;i<n;i++)passo();};frames(6);
 const vista=z=>{__definirZoom(z);frames(70);frames(3);const i=A.renderer.info;
  return {calls:i.render.calls,tris:i.render.triangles,geometrias:i.memory.geometries,texturas:i.memory.textures,programas:i.programs.length,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null};};
 const dinamicos=[];A.scene.traverse(o=>{if(o.isSprite||(o.isGroup&&(o.name==='clientes'||o.name==='funcionarios')))dinamicos.push(o);});
 // estática = só a loja (sem clientes, funcionários e balões): comparável entre commits; completa = com os personagens do instante (varia com LOD/tempo)
 const estatica=()=>{const v=dinamicos.map(o=>o.visible);dinamicos.forEach(o=>o.visible=false);A.renderer.render(A.scene,A.cam);const i=A.renderer.info;const e={calls:i.render.calls,tris:i.render.triangles};dinamicos.forEach((o,k)=>o.visible=v[k]);return e;};
 const sup=vista(1);sup.estatica=estatica();const ter=vista(3.4);ter.estatica=estatica();const r={superior:sup,terreo:ter};
 // peças de cena: malhas visíveis/ocultas e triângulos dos desenhos ocultos (substituídos) x grupos de kit
 let kitTris=0,kitMalhas=0,kitPecas=0,ocultasTris=0,ocultasMalhas=0,materiaisKit=new Set();
 A.scene.traverse(o=>{if(o.userData&&o.userData.kitGlb){kitTris+=o.userData.triangulos||0;kitMalhas+=o.userData.malhas||0;kitPecas+=o.userData.pecas||0;o.traverse(m=>m.isMesh&&materiaisKit.add(m.material.uuid));}
  if(o.isMesh&&o.visible===false&&o.geometry&&o.geometry.type==='BoxGeometry'){ocultasTris+=12;ocultasMalhas++;}});
 r.cena={kitTris:Math.round(kitTris),kitMalhas,kitPecas,materiaisKit:materiaisKit.size,boxOcultosTris:ocultasTris,boxOcultos:ocultasMalhas};
 return r;}"""
def medir(browser, servidor, w, h):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.add_init_script("let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
    t0 = time.time()
    p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial')
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=100)
    p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
    r = p.evaluate(JS); r['tempo_ate_pronto_s'] = round(time.time() - t0, 2)
    p.close(); return r
res = {}
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=ROOT)) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w, h in [(844, 390), (1280, 800)]:
        runs = [medir(browser, servidor, w, h) for _ in range(REP)]
        res[f'{w}x{h}'] = {**runs[-1], 'tempo_ate_pronto_s': sorted(r['tempo_ate_pronto_s'] for r in runs)[len(runs) // 2]}
    browser.close()
txt = json.dumps(res, indent=1); print(txt)
if saida: saida.write_text(txt, encoding='utf8')
