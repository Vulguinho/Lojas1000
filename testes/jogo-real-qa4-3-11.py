"""QA4 3.11 + D-646: jogo REAL (amostra2/3d.html SEM ?debug) nas sete resoluções horizontais.
(a) sem TESTE/M4./M5. e sem botões de ferramentas; (b) retrato pede girar e bloqueia toques; (c) fluxo do jogador;
(d) D-357 no jogo real (térreo, superior, edição); (e) layout; (f) sem erros de página/console.
Capturas em /tmp/qa4-shots/. Execute com Python + Playwright (um navegador por vez)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json, re, shutil
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

arquivo = Path(__file__).resolve()
JS = arquivo.with_suffix('.js').read_text(encoding='utf8')
saidas = Path('/tmp/qa4-shots'); saidas.mkdir(exist_ok=True)
RES = [(844,390),(640,360),(932,430),(740,360),(1280,800),(1024,768),(1180,820)]
PROIBIDO = re.compile(r'TESTE|teste|M4\.|M5\.')
INIT_RAF = 'window.fila=[];requestAnimationFrame=f=>fila.push(f);let t=0;performance.now=()=>t;window.passo=()=>{t+=50;fila.splice(0).forEach(f=>f(t))}'
INIT_RND = "let seed=320915;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}"

JS_TEXTO = """() => { const r = []; const t = document.body.innerText; r.push(t);
  for (const e of document.querySelectorAll('[title],[aria-label],[placeholder],[alt]')) { if (!e.offsetParent && e.tagName !== 'svg') continue; for (const a of ['title','aria-label','placeholder','alt']) { const v = e.getAttribute(a); if (v) r.push(v); } }
  return r.join('\\n'); }"""
JS_OCULTO = """(id) => { const e = document.getElementById(id); if (!e) return 'ausente'; const b = e.getBoundingClientRect(); const s = getComputedStyle(e);
  return (s.display === 'none' || s.visibility === 'hidden' || !b.width || !b.height) ? 'oculto' : 'VISIVEL'; }"""
JS_RET = """(sel) => { const e = document.querySelector(sel); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const b = e.getBoundingClientRect(); if (!b.width) return null; return {l: b.left, t: b.top, r: b.right, b: b.bottom}; }"""
JS_BARRA = """() => { const W = innerWidth, H = innerHeight, out = [];
  const R = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return b.width ? {l:b.left,t:b.top,r:b.right,b:b.bottom,e} : null; };
  const hs = R('#hudStatus'), selo = R('#selo'), marca = R('#marca'), barra = R('#barra');
  const inter = (a, b) => a && b && a.l < b.r - 0.5 && a.r > b.l + 0.5 && a.t < b.b - 0.5 && a.b > b.t + 0.5;
  if (!hs) return ['sem #hudStatus'];
  if (hs.l < -0.5 || hs.r > W + 0.5 || hs.t < -0.5 || hs.b > H + 0.5) out.push('hudStatus fora da tela');
  if (hs.b - hs.t > H / 4 + 0.5) out.push('hudStatus > 1/4 da altura: ' + (hs.b - hs.t));
  for (const [n, o] of [['#selo', selo], ['#marca', marca], ['#barra', barra]]) if (inter(hs, o)) out.push('hudStatus sobrepõe ' + n);
  for (const c of hs.e.children) { if (!c.offsetParent || getComputedStyle(c).display === 'none') continue; if (c.scrollWidth > c.clientWidth + 1 && getComputedStyle(c).overflow !== 'visible') out.push('texto cortado: ' + c.className); }
  const cx = (hs.l + hs.r) / 2; if (Math.abs(cx - W / 2) > W * 0.2) out.push('barra não centralizada: ' + cx);
  return out; }"""
JS_PAINEL = """() => { const W = innerWidth, H = innerHeight, out = [], j = document.querySelector('#painelGestao .pg-janela');
  if (!j) return ['sem janela']; const b = j.getBoundingClientRect();
  if (b.left < -0.5 || b.right > W + 0.5 || b.top < -0.5 || b.bottom > H + 0.5) out.push('janela fora da tela ' + [b.left,b.top,b.right,b.bottom].map(Math.round));
  if (b.width > W * 0.6) out.push('painel cobre mais de 60% da largura: ' + Math.round(b.width / W * 100) + '%');
  for (const el of j.querySelectorAll('button')) { const r = el.getBoundingClientRect(); if (!r.width) continue;
    if (!el.closest('.pg-corpo') && (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < -0.5 || r.bottom > H + 0.5)) out.push('botão fora: ' + el.className);
    if (r.height < 40 || r.width < 40) out.push('alvo pequeno: ' + el.className + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
  for (const s of ['.pg-voltar', '.pg-fechar']) { const e = j.querySelector(s); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (!r.width) continue;
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!t || !e.contains(t)) out.push(s + ' coberto'); }
  const c = j.querySelector('.pg-corpo'); if (c.scrollWidth > c.clientWidth + 1) out.push('rolagem horizontal');
  return {erros: out, larguraPct: Math.round(b.width / W * 100)}; }"""
JS_CAT = """() => { const W = innerWidth, H = innerHeight, j = document.querySelector('.cat-janela'); if (!j || !j.offsetParent) return ['catálogo oculto'];
  const b = j.getBoundingClientRect(), out = [];
  if (b.left < -0.5 || b.right > W + 0.5 || b.top < -0.5 || b.bottom > H + 0.5) out.push('catálogo fora da tela ' + [b.left,b.top,b.right,b.bottom].map(Math.round));
  const c = j.querySelector('.cat-corpo'); if (c && c.scrollWidth > c.clientWidth + 1) out.push('catálogo com rolagem horizontal');
  for (const el of j.querySelectorAll('button')) { const r = el.getBoundingClientRect(); if (!r.width) continue; if (r.right > b.right + 1 || r.left < b.left - 1) out.push('botão do catálogo cortado'); }
  return {erros: out, larguraPct: Math.round(b.width / W * 100), alturaPct: Math.round(b.height / H * 100)}; }"""

def abrir_pagina(browser, porta, w, h, erros):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=True)
    p.on('pageerror', lambda e: erros.append('pageerror: ' + str(e)))
    p.on('console', lambda m: m.type == 'error' and erros.append('console: ' + m.text))
    p.add_init_script(INIT_RAF); p.add_init_script(INIT_RND)
    p.goto(f'http://127.0.0.1:{porta}/amostra2/3d.html?semequipeinicial')   # SEM ?debug
    p.wait_for_function('typeof __amostra2_3d!=="undefined" && typeof passo==="function"')
    p.evaluate('()=>{for(let i=0;i<5;i++)passo()}')
    assert p.evaluate('new URLSearchParams(location.search).has("debug")') is False
    assert p.evaluate(JS) == 'ok'
    return p

def fr(p, n=3):
    p.evaluate(f'()=>{{for(let i=0;i<{n};i++)passo()}}')

def foto(p, tag, nome):
    p.evaluate('__q4.foto()'); p.screenshot(path=str(saidas / f'{tag}-{nome}.png')); p.evaluate('__q4.render(false)')

def sem_proibido(p, tag, nome):
    t = p.evaluate(JS_TEXTO); m = PROIBIDO.search(t)
    assert not m, (tag, nome, 'texto proibido', m.group(0), t[max(0, m.start()-40):m.end()+40])

def tocar_card(p, titulo):
    p.locator('#painelGestao .pg-card, #painelGestao .pg-botao').filter(has=p.locator(f'b:text-is("{titulo}")')).first.tap(); fr(p, 4)
def tocar_botao(p, regex):
    p.locator('#painelGestao .pg-botao').filter(has_text=re.compile(regex)).first.tap(); fr(p, 4)
def abrir_gestao(p):
    if p.evaluate('__painelGestaoRef.aberto()'):   # ex.: o relatório abre sozinho ao encerrar o dia
        p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3); p.wait_for_timeout(250)
    p.locator('[data-b="construir"]').tap(); fr(p, 4); p.wait_for_timeout(350)
    assert p.evaluate('__painelGestaoRef.aberto()') and titulo(p) == 'Gestão da loja'
def titulo(p): return p.inner_text('#pgTitulo')
def cards(p): return [t.strip() for t in p.locator('#painelGestao .pg-corpo .pg-card b').all_inner_texts()]
def painel_ok(p, tag, nome):
    r = p.evaluate(JS_PAINEL); assert r['erros'] == [], (tag, nome, r)
    sem_proibido(p, tag, nome); return r['larguraPct']
def saldo(p): return p.evaluate('__economiaRef.saldo()')

def avancar_dia_ui(p, tag):
    """Abrir loja -> turno -> Encerrar dia pela barra superior; devolve o saldo antes de abrir."""
    btn = p.locator('#hudStatus .hs-principal')
    assert btn.inner_text() == 'Abrir loja' and btn.is_enabled(), (tag, btn.inner_text())
    btn.tap(); fr(p, 3)
    assert p.evaluate('__expedienteRef.estado().fase') == 'aberto'
    assert btn.inner_text() == 'Encerrar dia' and btn.is_disabled(), 'durante o expediente o botão fica desabilitado'
    assert p.locator('#hudStatus .hs-tempo').is_visible(), 'barra de tempo visível com a loja aberta'
    p.evaluate('__expedienteRef.autoAtivo=false')   # [3.13] aqui o teste fecha o dia manualmente; o fechamento automático tem teste próprio
    for i in range(20000):
        fr(p, 1)
        if p.evaluate('__expedienteRef.estado().fase') == 'pronto_para_encerrar': break
    assert p.evaluate('__expedienteRef.estado().fase') == 'pronto_para_encerrar', (tag, 'turno não terminou')
    fr(p, 3); assert btn.inner_text() == 'Encerrar dia' and btn.is_enabled()
    btn.tap(); fr(p, 4)

def avancar_dia_api(p, tag):
    assert p.evaluate('__expedienteRef.abrir()')['ok']
    p.evaluate('__expedienteRef.autoAtivo=false')   # [3.13] aqui o teste fecha o dia manualmente; o fechamento automático tem teste próprio
    for i in range(20000):
        fr(p, 1)
        if p.evaluate('__expedienteRef.estado().fase') == 'pronto_para_encerrar': break
    assert p.evaluate('__expedienteRef.estado().fase') == 'pronto_para_encerrar', (tag, 'turno (API) não terminou')
    r = p.evaluate('(()=>{const r=__expedienteRef.encerrar();return {ok:r.ok,rel:!!r.relatorio}})()')
    assert r['ok'] and r['rel'], (tag, r); fr(p, 4)

def parte_a_b_c_e(browser, porta, w, h, erros):
    tag = f'{w}x{h}'
    p = abrir_pagina(browser, porta, w, h, erros)
    # ---- (a) experiência normal: sem TESTE / M4. / M5. e sem botões de ferramentas
    sem_proibido(p, tag, 'inicial')
    for i in ['btnCartas', 'btnCampanhas', 'btnMarcas']:
        assert p.evaluate(JS_OCULTO, i) in ('oculto', 'ausente'), (tag, i, p.evaluate(JS_OCULTO, i))
    assert p.evaluate("document.getElementById('app').classList.contains('ferramentas-dev')") is False
    assert p.evaluate('typeof __laboratorio')  # sem efeito; só garante que o avaliador roda
    # ---- (e) barra superior
    assert p.evaluate(JS_BARRA) == [], (tag, p.evaluate(JS_BARRA))
    st = p.evaluate('__expedienteRef.estado()'); assert st['fase'] == 'fechado' and st['motivo'] == 'confirmar_contratos'
    assert p.locator('#hudStatus .hs-principal').inner_text() == 'Contratos do mês'
    assert p.locator('#hudStatus .hs-dia').inner_text() == 'Dia 1 · Mês 1'
    foto(p, tag, 'a-barra')
    # ---- (b) retrato: aviso, toque não chega ao jogo, volta ao horizontal
    cam0 = p.evaluate('JSON.stringify(__camEstado)')
    p.set_viewport_size({'width': h, 'height': w}); p.wait_for_timeout(250); fr(p, 2)
    assert 'Gire o aparelho' in p.inner_text('#avisoOrientacao') and p.locator('#avisoOrientacao').is_visible(), (tag, 'aviso não apareceu')
    cx, cy = h // 2, w // 2
    topo = p.evaluate(f'(()=>{{const e=document.elementFromPoint({cx},{cy});return !!e&&!!e.closest("#avisoOrientacao")}})()')
    assert topo, (tag, 'o toque no centro não cai no aviso')
    p.touchscreen.tap(cx, cy); p.touchscreen.tap(cx, cy + 40); fr(p, 3)
    assert p.evaluate('JSON.stringify(__camEstado)') == cam0 and not p.evaluate('__painelGestaoRef.aberto()'), (tag, 'toque chegou ao jogo em retrato')
    p.evaluate('__q4.foto()'); p.screenshot(path=str(saidas / f'{tag}-b-retrato.png')); p.evaluate('__q4.render(false)')
    p.set_viewport_size({'width': w, 'height': h}); p.wait_for_timeout(250); fr(p, 3)
    assert not p.locator('#avisoOrientacao').is_visible(), (tag, 'aviso não sumiu ao voltar à horizontal')
    # ---- (c) fluxo do jogador
    s0 = saldo(p)
    abrir_gestao(p)
    assert p.evaluate('__painelGestaoRef.aberto()') and titulo(p) == 'Gestão da loja'
    c8 = cards(p)
    assert c8 == ['Funcionários', 'Estoque', 'Relatórios'], (tag, c8)
    pct = painel_ok(p, tag, 'gestao-inicio'); foto(p, tag, 'c-painel-inicio')
    # Construir -> catálogo (setores/categorias)
    p.evaluate('__painelGestaoRef.fechar()'); p.wait_for_timeout(200); p.locator('#barra button[data-b="estoque"]').tap(); p.wait_for_timeout(450)   # [3.13] botão 'Construir' da HUD abre o catálogo
    assert not p.evaluate('__painelGestaoRef.aberto()') and p.locator('.cat-janela').is_visible(), (tag, 'catálogo não abriu')
    rc = p.evaluate(JS_CAT); assert rc['erros'] == [], (tag, rc); sem_proibido(p, tag, 'catalogo'); foto(p, tag, 'c-catalogo')
    p.locator('.cat-card').first.tap(); fr(p, 3); p.wait_for_timeout(300)
    rc2 = p.evaluate(JS_CAT); assert rc2['erros'] == [], (tag, 'catálogo (produtos)', rc2); foto(p, tag, 'c-catalogo-produtos')
    p.locator('.cat-fechar').tap(); fr(p, 3); p.wait_for_timeout(300)
    assert not p.locator('.cat-janela').is_visible()
    # Marcas: desbloquear linhas e confirmar contratos
    abrir_gestao(p)
    tocar_card(p, 'Estoque'); tocar_card(p, 'Marcas e contratos'); assert titulo(p) == 'Marcas'; painel_ok(p, tag, 'marcas')   # [3.13] Marcas dentro do Estoque
    marcas = [t.replace('🔒', '').replace('✓', '').strip() for t in p.locator('#painelGestao .pg-card[data-ir=marca] b').all_inner_texts()]; assert len(marcas) == 3, (tag, marcas)  # seleção de marca
    desbloq_gasto = 0
    for m in marcas:
        p.locator('#painelGestao .pg-card[data-ir=marca]').filter(has_text=m).first.tap(); fr(p, 4); painel_ok(p, tag, 'marca-' + m)
        tocar_card(p, 'Linhas de produtos'); tocar_card(p, 'TV Simples'); painel_ok(p, tag, 'oferta')
        a = saldo(p); tocar_botao(p, r'^Desbloquear'); desbloq_gasto += a - saldo(p)
        assert p.evaluate('__comercioRef.resumo().ofertas.filter(o=>o.nomeMarca===arguments[0]&&o.raridade==="simples")[0]?.desbloqueada'.replace('arguments[0]', json.dumps(m))), (tag, 'linha não desbloqueou', m)
        p.locator('#painelGestao .pg-voltar').tap(); fr(p, 3); p.locator('#painelGestao .pg-voltar').tap(); fr(p, 3)   # linhas -> marca
        tocar_card(p, 'Simples')
        while titulo(p) != 'Marcas': p.locator('#painelGestao .pg-voltar').tap(); fr(p, 3)
    foto(p, tag, 'c-marcas')
    s1 = saldo(p)
    tocar_card(p, 'Confirmar contratos do mês 1'); painel_ok(p, tag, 'confirmar-contratos'); foto(p, tag, 'c-confirmar-contratos')
    tocar_botao(p, r'^Confirmar mês 1'); painel_ok(p, tag, 'confirmado')
    mens = s1 - saldo(p)
    assert mens == 30000, (tag, 'mensalidades 3x100,00 esperado 30000', mens)
    assert p.evaluate('__comercioRef.precisaConfirmar()') is False
    assert p.evaluate('__comercioRef.resumo().contratos.length') == 3
    assert p.evaluate('__expedienteRef.estado().podeAbrir') is True
    # Campanhas: iniciar (cobrança autorizada)
    p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3); p.wait_for_timeout(300)
    assert not p.evaluate('__painelGestaoRef.aberto()')
    abrir_gestao(p)
    tocar_card(p, 'Funcionários'); tocar_card(p, 'Contratar funcionários'); painel_ok(p, tag, 'campanhas'); foto(p, tag, 'c-campanhas')
    tocar_card(p, 'Jornal'); painel_ok(p, tag, 'campanha-confirmar')
    s2 = saldo(p); custo = p.evaluate('__recrUIRef.api().config().modalidades.jornal.custo')
    tocar_botao(p, r'^Iniciar campanha'); painel_ok(p, tag, 'campanha-iniciada')
    assert s2 - saldo(p) == custo * 100, (tag, 'saldo deve cair pelo custo da campanha', s2 - saldo(p), custo)
    assert any(c['estado'] == 'andamento' for c in p.evaluate('__recrUIRef.api().estado().campanhas'))
    p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3)
    # Abrir loja -> turno -> Encerrar dia -> Relatórios abre no dia
    avancar_dia_ui(p, tag); p.wait_for_timeout(300)
    est = p.evaluate('__painelGestaoRef.estado()')
    assert est['aberto'] and est['pilha'][0]['secaoId'] == 'relatorios' and est['pilha'][-1]['tela'] == 'dia', (tag, est)
    assert 'Dia 1' in titulo(p), titulo(p); painel_ok(p, tag, 'relatorio-dia'); foto(p, tag, 'c-relatorio')
    p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3)
    rec_dia = lambda: p.evaluate('__recrUIRef.api().estado().dia')
    prox = lambda: p.evaluate('__comercioRef.proximoDia()')
    assert rec_dia() == 2 and prox() == 2 and p.locator('#hudStatus .hs-dia').inner_text() == 'Dia 2 · Mês 1', (tag, rec_dia(), prox())
    assert p.evaluate('__comercioRef.relatorios().length') == 1
    # dias seguintes pela API do expediente até a revelação (Jornal: 3 dias)
    for i in range(6):
        if p.evaluate('__recrUIRef.api().estado().candidatos.length'): break
        avancar_dia_api(p, tag)
        assert rec_dia() == prox(), (tag, 'calendário da equipe = dia comercial', rec_dia(), prox())
    assert p.evaluate('__recrUIRef.api().estado().candidatos.length') > 0, (tag, 'campanha não revelou candidatos')
    assert p.evaluate('__comercioRef.relatorios().length') == rec_dia() - 1
    # Contratar (saldo cai pela taxa)
    abrir_gestao(p)
    tocar_card(p, 'Funcionários'); tocar_card(p, 'Contratar funcionários'); tocar_card(p, re.sub(r'\s+', ' ', p.locator('#painelGestao .pg-card:has(.pg-icone:text("🙋")) b').first.inner_text()))
    painel_ok(p, tag, 'candidatos'); foto(p, tag, 'c-candidatos')
    p.locator('#painelGestao .pg-corpo .pg-card').first.tap(); fr(p, 4); painel_ok(p, tag, 'candidato'); foto(p, tag, 'c-candidato')
    cand = p.evaluate('__recrUIRef.api().estado().candidatos[0]'); taxa = p.evaluate('(c)=>__recrUIRef.api().contratacao().taxaPorRaridade[c.carta.raridade]', cand)
    s3 = saldo(p); tocar_botao(p, r'^Contratar')
    assert s3 - saldo(p) == taxa * 100, (tag, 'saldo deve cair pela taxa', s3 - saldo(p), taxa)
    assert len(p.evaluate('__recrUIRef.api().estado().contratados')) == 1
    # Funcionários -> escalar
    p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3)
    abrir_gestao(p)
    tocar_card(p, 'Funcionários'); painel_ok(p, tag, 'funcionarios')
    tocar_card(p, 'Contratados (1/5)'); painel_ok(p, tag, 'contratados')
    p.locator('#painelGestao .pg-corpo .pg-card').first.tap(); fr(p, 4); painel_ok(p, tag, 'pessoa'); foto(p, tag, 'c-funcionario')
    tocar_botao(p, r'^Escalar')
    assert len(p.evaluate('__recrUIRef.api().estado().equipe')) == 1
    fr(p, 6); assert '1' in p.locator('#hudStatus .hs-equipe').inner_text(), 'barra mostra 1 vendedor ativo'
    # Voltar / Fechar padronizados
    d0 = p.evaluate('__painelGestaoRef.estado().pilha.length')
    p.locator('#painelGestao .pg-voltar').tap(); fr(p, 3)
    assert p.evaluate('__painelGestaoRef.estado().pilha.length') == d0 - 1, 'Voltar remove uma tela'
    p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3)
    assert not p.evaluate('__painelGestaoRef.aberto()') and not p.locator('#painelGestao .pg-janela').is_visible(), 'Fechar fecha o painel'
    # Estoque (sala do estoque -> Estoque) e Relatórios na seção
    abrir_gestao(p)
    tocar_card(p, 'Estoque'); painel_ok(p, tag, 'estoque'); tocar_card(p, 'Depósito'); painel_ok(p, tag, 'deposito')
    p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3)
    abrir_gestao(p)
    tocar_card(p, 'Relatórios'); painel_ok(p, tag, 'relatorios'); foto(p, tag, 'c-relatorios')
    p.locator('#painelGestao .pg-fechar').tap(); fr(p, 3)
    sem_proibido(p, tag, 'final'); assert p.evaluate(JS_BARRA) == [], (tag, p.evaluate(JS_BARRA))
    p.close()
    return {'painel%': pct, 'catalogo': rc, 'mensalidades': mens, 'desbloqueio': desbloq_gasto}

def parte_d(browser, porta, w, h, erros):
    tag = f'{w}x{h}'
    p = abrir_pagina(browser, porta, w, h, erros)
    ev = lambda c: p.evaluate(c)
    out = {}
    # térreo: TV normal; frente para a parede bloqueia; mesma posição de frente livre permite
    a = ev("__q4.construir('televisor',5,8,0,'terreo')"); assert a['construiu'], (tag, a)
    par = ev("__q4.previa('televisor',1,8,180,'terreo')")
    assert par['gradeOk'] and par['valido'] is False and par['vermelhos'] > 2 and 'sem acesso' in (par['motivo'] or ''), (tag, 'frente na parede', par)
    foto(p, tag, 'd-tv-frente-parede')
    c = ev('__q4.confirmar()'); assert c['ok'] is False and c['depois'] == c['antes'], (tag, c)
    assert ev('__q4.cancelar()')['vermelhos'] == 0
    livre = ev("__q4.previa('televisor',1,8,0,'terreo')"); assert livre['valido'] and livre['vermelhos'] == 0, (tag, 'frente livre', livre)
    ev('__q4.cancelar()')
    # tapar 1 de 2 acessos de A (5,8): permitido; tapar o último: bloqueado
    b = ev("__q4.construir('televisor',6,9,0,'terreo')"); assert b['construiu'], (tag, 'tapar 1 de 2', b)
    assert ev('__q4.acessos()')[0]['n'] == 1
    t = ev("__q4.previa('televisor',6,7,0,'terreo')")
    assert t['gradeOk'] and t['valido'] is False and t['vermelhos'] == 3 and 'único acesso' in (t['motivo'] or ''), (tag, 'tapar o único acesso', t)
    foto(p, tag, 'd-tapar-unico-acesso')
    c = ev('__q4.confirmar()'); assert c['ok'] is False and c['depois'] == c['antes'], (tag, c)
    assert ev('__q4.cancelar()')['vermelhos'] == 0
    assert ev('__q4.acessos()')[0]['n'] == 1, 'A manteve o acesso'
    # edição: mover uma TV existente (D) para tapar o acesso de A: bloqueado; mover para posição livre: permitido
    d = ev("__q4.construir('televisor',10,15,0,'terreo')"); assert d['construiu'], (tag, d)
    e = ev(f"__q4.editar({json.dumps(d['objetoId'])},6,7,0,'terreo')")
    assert e['gradeOk'] and e['valido'] is False and e['vermelhos'] >= 3 and 'único acesso' in (e['motivo'] or ''), (tag, 'edição tapando', e)
    foto(p, tag, 'd-edicao-tapa')
    c = ev('__q4.confirmar()'); assert c['ok'] is False, (tag, 'edição inválida confirmada', c)
    ev('__q4.cancelar()')
    e2 = ev(f"__q4.editar({json.dumps(d['objetoId'])},10,12,0,'terreo')"); assert e2['gradeOk'] and e2['valido'] and e2['vermelhos'] == 0, (tag, 'edição livre', e2)
    c = ev('__q4.confirmar()'); assert c['ok'] is True, (tag, c)
    assert ev('__q4.acessos()')[0]['n'] == 1
    # edição: girar uma TV existente com a frente contra a parede (bloqueado)
    e3 = ev(f"__q4.editar({json.dumps(d['objetoId'])},1,12,180,'terreo')"); assert e3['gradeOk'] and e3['valido'] is False, (tag, 'girar para a parede na edição', e3)
    ev('__q4.cancelar()')
    # pavimento superior: parede, tapar 1 de 2 (TV), tapar o último (lavadora = não expositor)
    s1 = ev("__q4.construir('televisor',6,9,0,'superior')"); assert s1['construiu'], (tag, s1)
    sp = ev("__q4.previa('televisor',2,9,180,'superior')"); assert sp['gradeOk'] and sp['valido'] is False and sp['vermelhos'] > 2, (tag, 'superior parede', sp)
    foto(p, tag, 'd-superior-parede'); ev('__q4.cancelar()')
    s2 = ev("__q4.construir('televisor',7,10,0,'superior')"); assert s2['construiu'], (tag, 'superior tapar 1 de 2', s2)
    sc = ev("__q4.previa('lavadora',7,8,0,'superior')")
    assert sc['gradeOk'] and sc['valido'] is False and sc['vermelhos'] == 5 and 'único acesso' in (sc['motivo'] or ''), (tag, 'superior lavadora tapando', sc)
    foto(p, tag, 'd-superior-lavadora-tapa')
    c = ev('__q4.confirmar()'); assert c['ok'] is False, (tag, c)
    ev('__q4.cancelar()')
    # objeto que não é expositor em local que não tapa nada: livre
    ok = ev("__q4.previa('cama',3,10,0,'superior')"); assert ok['valido'] and ok['vermelhos'] == 0, (tag, 'cama livre', ok)
    ev('__q4.cancelar()')
    # pavimentos independentes: mesma posição relativa no térreo continua livre
    assert ev("__q4.previa('televisor',6,7,0,'superior')")['gradeOk'] is True
    ev('__q4.cancelar()')
    p.close()

def main():
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(arquivo.parents[1]))) as servidor, sync_playwright() as pw:
        Thread(target=servidor.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
        for w, h in RES:
            erros = []
            r = parte_a_b_c_e(browser, servidor.server_port, w, h, erros)
            parte_d(browser, servidor.server_port, w, h, erros)
            assert not erros, (w, h, erros)
            print(f'{w}x{h} OK', r, flush=True)
        browser.close()
    print('OK jogo-real-qa4-3-11')

main()
