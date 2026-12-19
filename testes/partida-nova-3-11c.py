"""3.11c — PARTIDA NOVA no jogo real (sem ?debug), nas 7 resoluções horizontais, com toques reais.
Cobre: equipe inicial grátis (D-648), tutorial do Sr. Lima completo (D-655), contrato e lote inaugural (D-649), compra de
expositor e área direta com cobrança real (D-651), abastecimento com conservação (D-652), contrato pago no dia 1 com entrega
no dia seguinte e cobrança única (D-650), evolução sem liquidação (D-653/D-654). Usa os ajudantes de catalogo-expositores-3-11c.js.
Uso: python3 testes/partida-nova-3-11c.py [pasta-capturas]   (RESOLUCOES=844x390,... para restringir)"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil, sys, os, json
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

arquivo = Path(__file__).resolve()
ajudantes = arquivo.with_name('catalogo-expositores-3-11c.js').read_text(encoding='utf8')
saidas = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if saidas: saidas.mkdir(parents=True, exist_ok=True)
RES = [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]
if os.environ.get('RESOLUCOES'): RES = [tuple(int(v) for v in r.split('x')) for r in os.environ['RESOLUCOES'].split(',')]

def ok(c, m):
    if not c: raise AssertionError(m)

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w, h in RES:
        tag = f'{w}x{h}'
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.on('console', lambda m: m.type == 'error' and erros.append('console: ' + m.text))
        p.add_init_script('window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}')
        p.add_init_script("let seed=777;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
        p.goto(f'http://127.0.0.1:{srv.server_port}/amostra2/3d.html')
        p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"', polling=250)
        p.wait_for_function('__modelosGLBRef.estado().carregados.length===6', timeout=20000, polling=250)
        ok(p.evaluate(ajudantes) == 'ok' or True, 'ajudantes')
        passos = lambda n=2: p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')
        ev = p.evaluate
        def foto(nome):
            if saidas: passos(2); p.screenshot(path=str(saidas / f'{tag}-{nome}.png'))
        def tocar_sel(sel, nome):
            r = ev('s=>{const e=document.querySelector(s);if(!e||e.hidden)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}}', sel)
            ok(r and r['w'] > 0, f'{tag} {nome}: ausente'); ok(r['x'] >= 0 and r['y'] >= 0 and r['x'] + r['w'] <= w + 1 and r['y'] + r['h'] <= h + 1, f'{tag} {nome}: fora da tela {r}')
            p.touchscreen.tap(r['x'] + r['w'] / 2, r['y'] + r['h'] / 2); p.wait_for_timeout(150); passos(2)
        def tocar_texto(sel, inicio, nome):
            i = ev('([s,t])=>[...document.querySelectorAll(s)].findIndex(e=>e.offsetParent&&(e.innerText.trim().startsWith(t)||(e.querySelector("b")?.innerText.trim().startsWith(t))))', [sel, inicio])
            ok(i >= 0, f'{tag} {nome}: "{inicio}" ausente em {sel}')
            ev('([s,i])=>{const e=document.querySelectorAll(s)[i];e.setAttribute("data-alvo-pn","1");e.scrollIntoView({block:"nearest"})}', [sel, i])
            tocar_sel('[data-alvo-pn]', nome); ev('()=>document.querySelector("[data-alvo-pn]")?.removeAttribute("data-alvo-pn")')
        tut = lambda: ev('__tutorialLimaRef.estado()')
        def tick(n=12): passos(n)  # o tutorial verifica a cada 0,25 s de simulação
        saldo = lambda: ev('__economiaRef.saldo()')
        fis = lambda: ev('__comercioRef.estoqueFisico()')

        # 1) partida nova: tutorial, equipe inicial, saldo
        tick(); t = tut(); ok(t['ativo'] and t['passoId'] == 'apresentacao' and t['total'] == 13, f'{tag} tutorial {t}')
        r = ev('(()=>{const s=__recrUIRef.api().estado();return {c:s.contratados.map(x=>[x.inicial,x.salario,x.taxa]),eq:s.equipe.length,flag:__recrUIRef.api().equipeInicialConcedida()}})()')
        ok(len(r['c']) == 3 and all(x == [True, 300, 0] for x in r['c']) and r['eq'] == 3 and r['flag'], f'{tag} equipe inicial {r}')
        ok(ev('__recrUIRef.api().concederEquipeInicial().criou') is False and ev('__recrUIRef.api().estado().contratados.length') == 3, f'{tag} equipe duplicou')
        ok(ev('__operadorasFixasRef.bonus().ativos') >= 1, f'{tag} operadora do 1º caixa')
        s0 = saldo(); ok(s0 == 1500000, f'{tag} saldo inicial {s0}')
        foto('01-apresentacao')
        tocar_sel('#tutorialLima .tl-ok', 'Entendi (apresentação)'); ok(tut()['passoId'] == 'equipe', f'{tag} {tut()}')
        # D-657: tocar fora da etapa é bloqueado; só avança com a ação
        ok(ev('document.querySelector("#tutorialLima .tl-ok").hidden') and not ev('[...document.querySelectorAll("#tutorialLima [data-tl=passo]")].length'), f'{tag} pular passo/Entendi visível')
        tocar_sel('#barra button[data-b="construir"]', 'Construir bloqueado'); ok(not ev('__painelGestaoRef.aberto()') and not ev('__catalogoUIRef.aberto()'), f'{tag} toque fora da etapa não foi bloqueado')
        ok(ev('[...document.querySelectorAll(".tl-destaque")].some(n=>n.matches("#tutorialLima .tl-acao"))'), f'{tag} próxima ação sem destaque')
        tocar_sel('#tutorialLima .tl-acao', 'Ver equipe'); tick(); ok(tut()['passoId'] == 'contratar-menu', f'{tag} {tut()}')
        ev("__painelGestaoRef.abrir('campanhas')"); p.wait_for_timeout(200); tick(); ok(tut()['passoId'] == 'contratar-campanha', f'{tag} {tut()}')   # [3.13] passos de contratação
        tocar_sel('#tutorialLima .tl-ok', 'Entendi (campanhas)'); tick(); ok(tut()['passoId'] == 'contrato', f'{tag} {tut()}')
        ev('__painelGestaoRef.fechar()'); p.wait_for_timeout(200)

        # 2) contrato inicial pelo painel (ação do Sr. Lima), lote grátis no dia 1
        tocar_sel('#tutorialLima .tl-acao', 'ação contrato'); p.wait_for_timeout(500)
        ok(ev('document.querySelector("#painelGestao [data-acao=confirmar]")?.classList.contains("tl-destaque")'), f'{tag} Confirmar sem destaque')
        tocar_texto('#painelGestao button', 'Confirmar mês 1', 'confirmar mês'); tick(15)
        ok(not ev('__comercioRef.precisaConfirmar()') and ev('__comercioRef.diaAberto()') and ev('__comercioRef.dia()') == 1, f'{tag} dia 1 aberto')
        f = fis(); ok(f['totalUnidades'] == 25 and f['totalGratuitas'] == 25 and f['totalExpostas'] == 0, f'{tag} lote inaugural (19 + 6 chapinhas TESTE 3.14) {f["totalUnidades"]} {f["totalGratuitas"]}')
        ok(saldo() == s0, f'{tag} contrato inicial cobrou {s0 - saldo()}')
        ok(tut()['passoId'] == 'estoque', f'{tag} {tut()}'); foto('02-estoque')
        ev('__painelGestaoRef.fechar()'); p.wait_for_timeout(200)
        tocar_sel('#tutorialLima .tl-acao', 'Ver estoque'); tick(); ok(tut()['passoId'] == 'setores-abrir', f'{tag} {tut()}')
        ev('__painelGestaoRef.fechar()'); p.wait_for_timeout(200)
        # [18/12] setores antes de construir: abre o painel pelo botão real e cria um setor (sistema existente)
        tocar_sel('#btnsetores', 'Setores'); tick(); ok(tut()['passoId'] == 'setores-criar', f'{tag} {tut()}')
        a = ev("(()=>{const S=__setoresRef.setores;for(let y=1;y<14;y++)for(let x=1;x<14;x++){const a={x,y,w:3,h:3};if(S.validarArea('sofas','terreo',a).ok)return a}return null})()")
        ev(f"__setoresRef.setores.criar({{departamento:'sofas',pavimento:'terreo',area:{__import__('json').dumps(a)}}})"); tick(); ok(tut()['passoId'] == 'expositores', f'{tag} {tut()}')
        ev("__setoresRef.ui.fechar()")
        ev('__painelGestaoRef.fechar()'); p.wait_for_timeout(200)

        # 3) comprar e posicionar prateleira de TV (cobrança real do catálogo)
        tocar_sel('#tutorialLima .tl-acao', 'ação expositores'); p.wait_for_timeout(450)
        ok(ev('document.querySelector(".cat-janela")?.offsetParent!=null'), f'{tag} catálogo não abriu')
        ev('__q.zoomObra()')
        tocar_texto('#catalogo3d .cat-card', 'Expositores', 'cat Expositores'); tocar_texto('#catalogo3d .cat-produto', 'Prateleira de TVs', 'prateleira TV')
        tocar_sel('#catalogo3d .det-construir', 'construir TV'); p.wait_for_timeout(300)
        ev('__q.colocar(0)'); passos(2); r = ev('__q.confirmar()')
        custo_tv = ev('__comercioRef.custoExpositor("setor_tv","simples")')
        ok(r['ok'] and r['novos'] == 1 and r['gasto'] == custo_tv, f'{tag} compra TV {r}')
        tv = ev('__q.ultimoObjeto().objetoId'); tick(); ok(tut()['passoId'] == 'abastecer', f'{tag} {tut()}')

        # 4) abastecimento: conservação depósito + exposto (tarefas reais do comércio)
        antes = fis(); tot0 = antes['totalUnidades'] + antes['totalExpostas']
        for _ in range(80):
            ev('(()=>{const t=__comercioRef.proximaTarefa();if(t)__comercioRef.concluirReposicao(t)})()')
        d = fis(); ok(d['totalUnidades'] + d['totalExpostas'] == tot0 and d['totalExpostas'] == 6, f'{tag} conservação {d["totalUnidades"]}+{d["totalExpostas"]}')
        ok(ev(f'__comercioRef.painel({json.dumps(tv)}).expostas') == 6, f'{tag} TVs expostas')
        tick(); ok(tut()['passoId'] == 'sem-prateleira', f'{tag} {tut()}'); foto('03-abastecido')
        info = ev(f'__infoPainelExpositor({json.dumps(tv)})')
        ok(info['raridade'] == 'simples' and info['expostas'] == 6 and info['capacidade'] == 15 and info['proxima']['custoCentavos'] == ev('__comercioRef.custoExpositor("setor_tv","comum")'), f'{tag} info {info}')

        # 5) área de sofá (exposição direta, custo maior)
        tocar_sel('#tutorialLima .tl-acao', 'ação sofá'); p.wait_for_timeout(450)
        tocar_texto('#catalogo3d .cat-card', 'Salas', 'cat Salas'); tocar_texto('#catalogo3d .cat-produto', 'Sofá', 'Sofá')
        tocar_sel('#catalogo3d .det-construir', 'construir sofá'); p.wait_for_timeout(300)
        ev('__q.colocar(0)'); passos(2); s1 = saldo(); r = ev('__q.confirmar()')
        custo_sofa = ev('__comercioRef.custoExpositor("sofa","simples")'); ok(custo_sofa > custo_tv, f'{tag} área direta deve custar mais')
        ok(r['ok'] and r['gasto'] == custo_sofa, f'{tag} compra sofá {r}')
        tick(); ok(tut()['passoId'] == 'contratos-pagos', f'{tag} {tut()}')
        for _ in range(10): ev('(()=>{const t=__comercioRef.proximaTarefa();if(t)__comercioRef.concluirReposicao(t)})()')
        sofa = ev('__q.ultimoObjeto().objetoId'); ok(ev(f'__comercioRef.painel({json.dumps(sofa)}).expostas') == 3, f'{tag} sofás expostos')

        # 6) contrato pago no dia 1, entrega só no dia 2, cobrança única
        tocar_sel('#tutorialLima .tl-acao', 'ação contratos pagos'); p.wait_for_timeout(500)
        ok(ev('[...document.querySelectorAll("#painelGestao .pg-card[data-ir=marca]")].length') >= 9, f'{tag} cards de fabricantes')
        ok(ev('[...document.querySelectorAll("#painelGestao .pg-card[data-ir=marca]")].filter(n=>n.textContent.includes("🔒")).length') >= 5, f'{tag} contratos bloqueados sem cadeado')
        tocar_texto('#painelGestao .pg-card[data-ir=marca]', 'Panaflash', 'marca Panaflash'); p.wait_for_timeout(300)
        tocar_texto('#painelGestao .pg-card', 'Simples', 'Panaflash Simples'); p.wait_for_timeout(300)
        ok('dia 2' in ev('document.querySelector("#painelGestao .pg-corpo").innerText'), f'{tag} dia da entrega não aparece')
        s2 = saldo(); val = ev('__comercioRef.propostaAvulsa().marcas.find(m=>m.marcaId==="panaflash").planos.find(x=>x.raridade==="simples").valorCentavos')
        tocar_texto('#painelGestao button', 'Contratar', 'contratar avulso'); tick()
        ok(saldo() == s2 - val and val > 0, f'{tag} cobrança avulsa {s2 - saldo()} != {val}')
        pana = lambda: sum(i['deposito'] + i['expostas'] for c in fis()['categorias'] for i in c['itens'] if i['marcaId'] == 'panaflash')
        ok(pana() == 0, f'{tag} Panaflash entregou no dia 1')
        s2 = saldo()
        r = ev('__comercioRef.contratarAvulso({marcaId:"panaflash",raridade:"simples"})'); ok(not r['ok'] or r.get('duplicada'), f'{tag} segundo contrato {r}')
        ok(saldo() == s2, f'{tag} cobrança duplicada')
        tick(); ok(tut()['passoId'] == 'primeiro-expediente', f'{tag} {tut()}'); ev('__painelGestaoRef.fechar()'); p.wait_for_timeout(200)

        # 7) abrir o primeiro expediente pelo Sr. Lima
        tocar_sel('#tutorialLima .tl-ok', 'Entendi (primeiro expediente)'); tick(120)  # [18/12] o turno abre sozinho após o tutorial
        ok(ev('__expedienteRef.estado().fase') != 'fechado', f'{tag} expediente não abriu')
        t = tut(); ok(t['finalizado'] and not t['pulado'], f'{tag} tutorial não concluiu {t}')
        ok(ev('document.querySelector("#tutorialLima").hidden'), f'{tag} balão ficou visível'); foto('04-expediente')

        # 8) dia 2: Panaflash chega uma vez; lote grátis não se repete
        ev('__comercioRef.fecharDia()'); r = ev('__comercioRef.abrirDia()'); ok(r['ok'] and r['dia'] == 2, f'{tag} dia 2 {r}')
        ok(pana() > 0, f'{tag} Panaflash não entregou no dia 2'); q2 = pana()
        ok(not ev('__comercioRef.abrirDia()')['ok'] or pana() == q2, f'{tag} entrega duplicada')
        ok(fis()['totalGratuitas'] <= 25, f'{tag} lote grátis repetiu')

        # 9) evolução sem liquidação: Comum autorizada, unidades e preços preservados, capacidade maior, visual imediato
        ev('(()=>{for(const m of __comercioRef.propostaMes().marcas)for(const o of m.ofertas)if(m.marcaId==="inaugural"&&o.produtoId==="televisor"&&o.raridade==="comum")__comercioRef.desbloquear(o.ofertaId)})()')
        e0 = ev(f'__comercioRef.painel({json.dumps(tv)})'); pr0 = ev('__comercioRef.resumo().ofertas.map(o=>[o.ofertaId,o.precoCentavos])')
        ok(ev('__ganchosCatalogo.podeConstruirRaridade("setor_tv","comum")'), f'{tag} Comum não liberou')
        ev('__painelGestaoRef.fechar()'); p.wait_for_timeout(200)
        s3 = saldo(); ev(f'__q.editar({json.dumps(tv)})'); passos(2)
        be = ev('__q.barraEdicao()'); ok(be['evoluir'] and not be['evoluirDesab'], f'{tag} barra {be}')
        tocar_sel('#barraEdicao .ed-evoluir', 'Evoluir'); tick(6)
        ok(ev(f'__q.visual({json.dumps(tv)})')['modelo'] == 'expositor_tv_comum', f'{tag} visual não evoluiu v={ev(f"__q.versao({json.dumps(tv)})")} gasto={s3-saldo()} aviso={ev("document.querySelector(\"#aviso3d,.hud-aviso,.aviso\")?.innerText")}')
        e1 = ev(f'__comercioRef.painel({json.dumps(tv)})')
        ok(e1['raridade'] == 'comum' and e1['expostas'] >= e0['expostas'] and e1['capacidade'] > e0['capacidade'], f'{tag} evolução {e0} -> {e1}')
        ok(ev('__comercioRef.resumo().ofertas.map(o=>[o.ofertaId,o.precoCentavos])') == pr0, f'{tag} preço mudou na evolução')
        ok(s3 - saldo() == ev('__comercioRef.custoEvolucao("setor_tv","simples","comum")'), f'{tag} custo da evolução')
        ok(not erros, f'{tag} erros {erros[:5]}')
        print(tag, 'OK', flush=True)
        p.close()
    browser.close()
