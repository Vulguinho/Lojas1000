"""3.12b (ART-D): cena estática da loja com GLBs — kit 10 refeitório, kit 11 operação, kit 01 estrutura.
Carga, fallback com GLBs bloqueados, pavimentos (fade/visibilidade), encaixe uniforme e 2+ resoluções horizontais (844x390, 1280x800; RESOLUCOES=... filtra).
Medições de desempenho em JSON: argumento 1 = arquivo de saída opcional. Um navegador por vez."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, sys, os, json
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
teste = arquivo.with_suffix('.js').read_text(encoding='utf8')
saida = Path(sys.argv[1]) if len(sys.argv) > 1 else None
RES = [(844, 390), (1280, 800)]
if os.environ.get('RESOLUCOES'): RES = [tuple(int(v) for v in r.split('x')) for r in os.environ['RESOLUCOES'].split(',')]
ROOT = os.environ.get('RAIZ') or str(arquivo.parents[1])
falhas = []; medidas = {}

def ok(c, m):
    if not c: raise AssertionError(m)

def abrir(browser, servidor, w, h, bloquear=()):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
    erros = []
    p.on('pageerror', lambda e: erros.append(str(e)))
    if not bloquear: p.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and '404' not in m.text and erros.append('console: ' + m.text))
    p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
    p.add_init_script("let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
    if bloquear: p.route(lambda u: any(f'/modelos/{k}/' in u for k in bloquear) and u.endswith('.glb'), lambda r: r.abort())
    p.goto(f'http://127.0.0.1:{servidor.server_port}/amostra2/3d.html?semtutorial&inicio=superior')
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
    p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
    ok(p.evaluate(teste) == 'ok', 'preparação')
    p.evaluate('__c.esperar()')
    return p, erros

def tem_kit(p, nome):
    return p.evaluate(f'!!__amostra2_3d.cenaLoja.{nome}')

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=ROOT)) as servidor, sync_playwright() as pw:
    Thread(target=servidor.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w, h in RES:
        tag = f'{w}x{h}'; p = None
        try:
            p, erros = abrir(browser, servidor, w, h)
            est = p.evaluate('__c.kits()'); ok(not est['falhas'], f'GLBs sem falha {est["falhas"]}')
            medidas[tag] = {'terreo': None, 'superior': None}
            # ---------------- KIT 10: refeitório ----------------
            r = p.evaluate('__c.refe()')
            tipos = sorted(x['tipo'] for x in r['pecas'])
            ok(tipos == sorted(['mesa', 'cadeira', 'cadeira', 'cadeira', 'cadeira', 'pia', 'bebedouro', 'micro-bancada', 'micro', 'geladeira']), f'peças do refeitório {tipos}')
            ok(r['fallback'] == ['armario', 'armario'], f'sem modelo no kit => caixa atual: {r["fallback"]}')
            ok(all(v == 'inicial' for v in r['niveis'].values()), f'estado do jogo só tem o nível base: {r["niveis"]}')
            for x in r['pecas']:
                c = x['caixa']; px, pz = x['pegada']
                ok(x['modelo'].endswith('_inicial'), f'nível {x}')
                ok(x['escala'] <= 1.5 + 1e-9, f'escala acima do teto {x}')
            # dentro da pegada (a cadeira entra sob a mesa; o micro fica sobre a bancada, dentro do tile)
            por = {}
            for x in r['pecas']: por.setdefault(x['tipo'], []).append(x)
            for t in ('pia', 'bebedouro', 'geladeira', 'micro', 'micro-bancada'):
                x = por[t][0]; c = x['caixa']
                ok(c['x1'] - c['x0'] <= 1.0001 and c['z1'] - c['z0'] <= 1.0001, f'{t} fora do tile 1x1 {c}')
            m = por['mesa'][0]['caixa']; ok(m['x1'] - m['x0'] <= 2.0001 and m['z1'] - m['z0'] <= 2.0001, 'mesa dentro de 2x2')
            # frentes: pia/bebedouro/micro de costas p/ parede (norte: +Z=0°; sul: 180°); cadeiras olham para a mesa (costas n->0°, e->-90°, s->180°, w->90°)
            ok(por['pia'][0]['rotGraus'] == 0 and por['bebedouro'][0]['rotGraus'] == 0, 'pia/bebedouro olham para +Z (parede norte atrás)')
            ok(por['geladeira'][0]['rotGraus'] in (180, -180) and por['micro'][0]['rotGraus'] in (180, -180), 'geladeira/micro olham para -Z (parede sul atrás)')
            esperado = {'n': 0, 'e': -90, 's': 180, 'w': 90}
            ok(sorted(x['rotGraus'] for x in por['cadeira']) == sorted(v if v != 180 else 180 for v in esperado.values()) or sorted(abs(x['rotGraus']) for x in por['cadeira']) == sorted(abs(v) for v in esperado.values()), f'cadeiras {[x["rotGraus"] for x in por["cadeira"]]}')
            ok(all(x['costas'] and esperado[x['costas']] in (x['rotGraus'], -x['rotGraus']) for x in por['cadeira']), 'frente da cadeira oposta ao encosto')
            # micro sobre a bancada (altura do apoio) e escala uniforme em todas as instâncias
            inst = p.evaluate('__c.instancias("refeitorio-kit10")'); ok(inst, 'grupo refeitorio-kit10')
            ok(all(abs(i['s'][0] - i['s'][1]) < 1e-4 and abs(i['s'][1] - i['s'][2]) < 1e-4 for i in inst), 'escala não uniforme')
            # caixas antigas: ocultas só onde o GLB entrou (armários seguem visíveis)
            cx = p.evaluate('__c.caixasRefe()'); ocultas = sum(1 for c in cx if not c['visivel']); ok(ocultas == len(cx) - 2, f'caixas ocultas {ocultas}/{len(cx)}')
            ok(p.evaluate('__c.visivel(__c.grupoKit("refeitorio-kit10"))'), 'kit visível no andar superior')
            # níveis comum/premium (por família) continuam dentro da pegada
            for nv in ('comum', 'premium'):
                mods = p.evaluate(f'__c.refeNiveis({{conforto:"{nv}",hidratacao:"{nv}",alimentacao:"{nv}"}})')
                ok(all(x.endswith('_' + nv) for x in mods), f'nível {nv}: {mods}')
                rr = p.evaluate('__c.refe()')
                for x in rr['pecas']:
                    if x['tipo'] in ('mesa',): continue
                    c = x['caixa']; ok(c['x1'] - c['x0'] <= 1.0001 and c['z1'] - c['z0'] <= 1.0001, f'{nv}: {x["tipo"]} fora do tile {c}')
            p.evaluate('__c.refeNiveis({conforto:"inicial",hidratacao:"inicial",alimentacao:"inicial"})')
            # fade por pavimento: a laje superior define a opacidade; os GLBs acompanham e o térreo não é afetado
            p.evaluate('()=>{const L=__amostra2_3d.cenaLoja;L.grupoSuperior.children.find(o=>o.isMesh&&!o.userData.isParede).material.opacity=0.4;__c.renderizar()}')
            ops = p.evaluate('__c.opacidades("superior")'); ok(ops and all(abs(o['op'] - 0.4 * o['base']) < 1e-3 and o['t'] for o in ops), f'fade superior {ops}')
            p.evaluate('()=>{__c.frames(1)}')
            p.evaluate('()=>{const L=__amostra2_3d.cenaLoja;L.grupoSuperior.children.find(o=>o.isMesh&&!o.userData.isParede).material.opacity=1;__c.renderizar()}')
            ops = p.evaluate('__c.opacidades("superior")'); ok(all(abs(o['op'] - o['base']) < 1e-3 and o['t'] == (o['base'] < 1) for o in ops), f'volta a opaco {ops}')
            # andares: com o térreo em foco o grupo superior (e o refeitório) some; ao voltar, reaparece
            z = p.evaluate('__c.zoomPiso("terreo")'); ok(z['terreoVis'] and not z['supVis'], f'térreo em foco {z}')
            ok(not p.evaluate('__c.visivel(__c.grupoKit("refeitorio-kit10"))'), 'refeitório oculto com o térreo em foco')
            z = p.evaluate('__c.zoomPiso("superior")'); ok(z['supVis'] and p.evaluate('__c.visivel(__c.grupoKit("refeitorio-kit10"))'), f'superior em foco {z}')
            # ---------------- KIT 11: operação ----------------
            op = p.evaluate('__c.op()')
            for k in ('postos', 'escada', 'escadaVao', 'parapeito', 'fila', 'portaEstoque'): ok(op[k], f'kit 11 {k} não entrou {op}')
            ok(op['niveisPostos'] == ['simples'] * 4, f'sem nível no jogo => simples {op["niveisPostos"]}')
            ok('porta de escritório/gerente' in op['pendencias'], 'pendências registradas')
            ant = p.evaluate('__c.antigos()')
            ok(all(not v for v in ant['lance']) and all(not v for v in ant['vao']) and all(not v for v in ant['frente']), 'desenho antigo da escada/vidro oculto')
            adm = [c for c in ant['caixas']]; ok(sum(1 for c in adm if c['v']) == 2, f'só o trecho do 5º espaço do balcão antigo fica visível {adm}')
            # postos: 4 tiles, mesmo lugar do balcão, escala uniforme, frente +Z
            for i in range(4):
                m = op['medidas'][f'posto{i}']; c = m['caixa']
                ok(abs(c['x0'] - (8 + i)) < 1e-3 and abs(c['x1'] - (9 + i)) < 1e-3 and 3 <= c['z0'] and c['z1'] <= 4 and m['modelo'] == 'posto_caixa_simples', f'posto {i} {m}')
            ok(p.evaluate('__c.modelosGrupo("postos-caixa-kit11")') == ['posto_caixa_simples'], 'um único modelo instanciado nos 4 postos')
            ok(all(abs(i['s'][0] - i['s'][1]) < 1e-4 and abs(i['s'][1] - i['s'][2]) < 1e-4 for i in p.evaluate('__c.instancias("postos-caixa-kit11")')), 'postos: escala uniforme')
            for i in range(4):
                t = p.evaluate(f'__c.toquePosto({i})'); ok(t and t['caixaFisico'] and t['modelo'] == 'posto_caixa_simples', f'toque do caixa {i} acerta o posto visível {t}')
            niv = p.evaluate('__c.opNiveis(["comum","premium","simples","ouro"])'); ok(niv == ['comum', 'premium', 'simples', 'simples'], f'níveis {niv}')
            ok(sorted(p.evaluate('__c.modelosGrupo("postos-caixa-kit11")')) == ['posto_caixa_comum', 'posto_caixa_premium', 'posto_caixa_simples'], 'níveis misturados')
            p.evaluate('__c.opNiveis(["simples","simples","simples","simples"])')
            # escada: térreo ocupa x 0..2, z 0..6 e sobe 4; vão recorta o lance em 3 tiles; encaixe sem esticar além da pegada
            e1 = p.evaluate('__c.caixaLocal("escada-kit11")'); e2 = p.evaluate('__c.caixaLocal("vao-escada-kit11")')
            ok(abs(e1['min'][0]) < 0.02 and abs(e1['max'][0] - 2) < 0.02 and abs(e1['min'][2]) < 0.02 and abs(e1['max'][2] - 6) < 0.02 and e1['min'][1] >= -0.01 and 3.9 < e1['max'][1] < 6.2, f'escada térreo {e1}')
            ok(abs(e2['min'][0]) < 0.02 and abs(e2['max'][0] - 2) < 0.02 and abs(e2['min'][2] - 15) < 0.02 and abs(e2['max'][2] - 18) < 0.02 and e2['max'][1] >= 4, f'vão da escada {e2}')
            ok(p.evaluate('__c.opacidades("terreo")'), 'materiais do térreo (escada) existem')
            # parapeito: 12 módulos na borda do vidro-frontal, vidro translúcido sem gravar profundidade
            pb = p.evaluate('__c.caixaLocal("vidro-frontal-kit11")'); ok(abs(pb['min'][0] - 2) < 0.02 and abs(pb['max'][0] - 14) < 0.02 and abs(pb['min'][1] - 4) < 0.02 and 5.03 < pb['max'][1] < 5.05, f'parapeito {pb}')
            ok(p.evaluate('()=>{const g=__c.grupoKit("vidro-frontal-kit11");return g.userData.pecas}') == 12, '12 módulos de vidro')
            ok(p.evaluate('()=>{let r=[];__c.grupoKit("vidro-frontal-kit11").traverse(o=>{if(o.isInstancedMesh&&/vidro/i.test(o.material.name))r.push([o.material.transparent,o.material.depthWrite,o.material.userData.opBase])});return r}') == [[True, False, 0.38]], 'vidro estilizado: transparência no motor')
            # fila: mesmas bordas (limites dos 6 trechos), módulos com escala próxima de 1 (sem esticar)
            ok(all(0.85 <= f['escala'] <= 1.1 for f in op['medidas']['fila']), f'fila escala {op["medidas"]["fila"]}')
            fb = p.evaluate('__c.caixaLocal("fila-kit11")'); ok(0.9 <= fb['min'][0] <= 1.0 and 11.0 <= fb['max'][0] <= 11.2 and 4.85 <= fb['min'][2] <= 5.0 and 14.0 <= fb['max'][2] <= 14.2, f'fila nas bordas existentes {fb}')
            # porta do estoque: no tile da porta, moldura rente à face sul do estoque (não invade o corredor y=3 além da maçaneta)
            pt = p.evaluate('__c.caixaLocal("porta-estoque-kit11")'); ok(1.0 <= pt['min'][0] and pt['max'][0] <= 2.0 and pt['max'][2] <= 3.2 and abs(pt['min'][1] - 4) < 0.02, f'porta do estoque {pt}')
            # fade do térreo acompanha o piso do térreo e não toca o superior
            ops = p.evaluate('__c.fadeTerreo(0.5)'); ok(ops and all(abs(o['op'] - 0.5 * o['base']) < 1e-3 for o in ops), f'fade térreo {ops}')
            ok(all(abs(o['op'] - o['base']) < 1e-3 for o in p.evaluate('__c.opacidades("superior")')), 'superior intacto')
            p.evaluate('__c.fadeTerreo(1)')
            # ---------------- KIT 01: estrutura (NÃO integrado; o desenho atual segue intacto) ----------------
            es = p.evaluate('__c.estrutura()')
            ok(not es['kitEstrutura'] and not es['glbEstrutura'], f'kit 01 não integrado {es}')
            ok(es['paredes'] == 16 and es['todasComFlags'] and es['altParede'] == 2, f'paredes (isParede, normalFora, depthWrite) intactas {es}')
            ok(es['pilar'] == [0.01, 0.01, 0.01] and es['pilarTransp'] and es['pisoTransp'] and es['pisoAzulejo'], f'pilastra removida [3.14] (sem volume), piso azulejo e destaque alternado intactos {es}')
            medidas[tag]['superior'] = p.evaluate('__c.medir()')
            p.evaluate('__c.zoomPiso("terreo")'); medidas[tag]['terreo'] = p.evaluate('__c.medir()'); p.evaluate('__c.zoomPiso("superior")')
            ok(not erros, f'erros de página: {erros[:3]}')
            print(f'[{tag}] kit 10 ok', json.dumps(medidas[tag]))
            p.close(); p = None
            # ---------------- fallback: GLBs do kit 10 bloqueados ----------------
            p, erros = abrir(browser, servidor, w, h, bloquear=('refeitorio',))
            r = p.evaluate('__c.refe()')
            ok(not r['pecas'] and len(r['fallback']) == 11, f'sem GLBs: tudo no desenho atual {r["fallback"]}')
            ok(not r['grupo'] and p.evaluate('__c.grupoKit("refeitorio-kit10")') is None, 'sem grupo de GLB')
            cx = p.evaluate('__c.caixasRefe()'); ok(all(c['visivel'] for c in cx), 'todas as caixas antigas visíveis')
            ok(not [e for e in erros if 'pageerror' in e], f'sem exceções {erros}')
            print(f'[{tag}] fallback kit 10 ok')
            # fallback do kit 11
            p, erros = abrir(browser, servidor, w, h, bloquear=('operacao_loja',))
            op = p.evaluate('__c.op()'); ok(not any(op[k] for k in ('postos', 'escada', 'escadaVao', 'parapeito', 'fila', 'portaEstoque')), f'sem GLBs: nada integrado {op}')
            ant = p.evaluate('__c.antigos()')
            ok(all(ant['lance']) and all(ant['vao']) and all(ant['frente']), 'escada e vidro antigos visíveis')
            ok(sum(1 for c in ant['caixas'] if c['v']) == len(ant['caixas']) - 2, f'balcão antigo visível, trecho extra oculto {ant["caixas"]}')
            ok(not [e for e in erros if 'pageerror' in e], f'sem exceções {erros}')
            print(f'[{tag}] fallback kit 11 ok')
        except Exception as e:
            falhas.append(f'{tag}: {e}'); print(f'[{tag}] FALHOU: {e}')
        finally:
            if p: p.close()
    browser.close()
if saida: saida.write_text(json.dumps(medidas, indent=1), encoding='utf8')
if falhas:
    print('FALHAS:'); [print(' -', f) for f in falhas]; sys.exit(1)
print('cena-glb-3-12b: tudo ok')
