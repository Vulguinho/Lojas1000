import { Vector3 } from './vendor/three.module.min.js';
import { montarExibicao } from './cartas-funcionarios.js';
import { retrato } from './carta-ui.js';
import { RARIDADES_CARTA, PERSONAGENS_EXEMPLO, ESPECIALIDADES_CARTA } from '../dados/cartas-funcionarios.js';

function dados(h) {
  const carta = h.carta ?? h;
  const cargo = h.funcao ?? 'vendedor';
  const vendedor = cargo === 'vendedor';
  const pessoa = PERSONAGENS_EXEMPLO.find(p => p.personagemId === h.personagemId);
  const ficha = vendedor && carta.atributos && RARIDADES_CARTA[carta.raridade] ? montarExibicao(carta) : null;
  return {
    id: h.contratadoId, vendedor,
    cargo: vendedor ? 'Vendedor' : cargo === 'operadora_caixa' ? 'Operadora de caixa' : cargo.replaceAll('_', ' '),
    nome: h.nome ?? pessoa?.nome ?? ficha?.nome ?? 'Nome indisponível',
    foto: pessoa?.retrato ?? ficha?.retrato ?? h.retrato,
    raridade: RARIDADES_CARTA[carta.raridade]?.rotulo,
    especialidade: ESPECIALIDADES_CARTA[carta.especialidade]?.rotulo,
    atributos: ficha?.atributos ?? Object.entries(carta.atributos ?? {}).map(([nome, valor]) => ({ nome, valor })),
  };
}

export function criarModoFuncionarios({ app, canvas, cam, estado, zoom, loja, figuras, contratos, clientes, rotina, bloqueado, aoAbrir }) {
  const ui = document.createElement('section');
  ui.id = 'modo-funcionarios';
  ui.hidden = true;
  ui.innerHTML = `
    <button class="mf-sair" aria-label="Fechar modo funcionários">×</button>
    <aside>
      <div class="mf-foto"></div><strong></strong><div class="mf-cargo"></div>
      <div class="mf-atividade" role="status"></div>
      <div class="mf-tipo"></div><dl></dl>
      <div class="mf-energia">Estamina <small>Indisponível</small></div>
      <div class="mf-desempenho"></div>
    </aside>
    <nav aria-label="Funcionários contratados">
      <header><button>Vendedores</button><button>Operacional</button></header>
      <div class="mf-lista"></div>
    </nav>`;
  app.append(ui);
  const q = s => ui.querySelector(s);
  const painel = q('aside'), barra = q('nav'), lista = q('.mf-lista');
  const abas = [...ui.querySelectorAll('header button')];
  const alvo = new Vector3(), ponto = new Vector3();
  const ativos = () => loja.ocupantesRef();
  let anterior, selecionado, fichas, aproximando, toque, ultimaAtividade;
  let retorno = null;
  function cancelarRetorno() {
    if (!retorno) return;
    retorno = null;
    cam.clearViewOffset();
  }
  function restaurar(normal,dt) {
    if (!retorno) return normal;
    retorno.tempo += dt;
    const t = Math.min(1, retorno.tempo / 0.35);
    const f = 1 - t*t*(3-2*t);
    const { x, z, escala, dx, dy } = retorno;
    normal.x += (x-normal.x)*f;
    normal.z += (z-normal.z)*f;
    estado.zoom = zoom.zoom + (escala-zoom.zoom)*f;
    if (t === 1) cancelarRetorno();
    else cam.setViewOffset(canvas.clientWidth, canvas.clientHeight, dx*f, dy*f, canvas.clientWidth, canvas.clientHeight);
    return normal;
  }
  const ativo = () => !!anterior;
  const pessoa = () => ativos().find(o => o.contratadoId === selecionado.id);

  function fechar() {
    if (!ativo()) return;
    ui.hidden = true;
    app.classList.remove('seguindo');
    zoom.definirPavimento(anterior.piso);
    zoom.definirZoom(anterior.zoom);
    estado.azimute = anterior.azimute;
    retorno = { tempo:0, x:estado.alvo.x, z:estado.alvo.z, escala:estado.zoom,
      dx:cam.view?.offsetX ?? 0, dy:cam.view?.offsetY ?? 0 };
    anterior = null;
    selecionado = null;
  }
  q('.mf-sair').onclick = fechar;
  function foto(el, d) {
    if (d.foto) el.innerHTML = retrato(d.foto);
    else el.textContent = d.nome.charAt(0);
  }
  function categoria(vendas) {
    abas.forEach((b,i) => b.setAttribute('aria-pressed', String(vendas === (i === 0))));
    lista.replaceChildren();
    const todos = fichas.filter(d => d.vendedor === vendas);
    if (!todos.length) lista.textContent = 'Sem funcionários nesta categoria';
    for (const d of todos) {
      const b = document.createElement('button');
      b.className = 'mf-mini';
      foto(b,d);
      b.append(document.createTextNode(d.nome));
      b.title = d.nome;
      b.setAttribute('aria-pressed', String(d.id === selecionado.id));
      b.onclick = () => selecionar(d);
      lista.append(b);
    }
    const proxima = document.createElement('button');
    proxima.textContent = (vendas ? 'Operacional' : 'Vendedores') + ' →';
    proxima.onclick = () => categoria(!vendas);
    lista.append(proxima);
    lista.scrollLeft = 0;
    lista.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  abas.forEach((b,i) => b.onclick = () => categoria(i === 0));

  function selecionar(d) {
    selecionado = d;
    ultimaAtividade = null;
    aproximando = !!pessoa();
    foto(q('.mf-foto'),d);
    q('strong').textContent = d.nome;
    q('.mf-cargo').textContent = d.cargo;
    q('.mf-tipo').textContent = [d.raridade,d.especialidade].filter(Boolean).join(' · ');
    const dl = q('dl');
    dl.replaceChildren();
    for (const a of d.atributos) {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = a.nome;
      dd.textContent = a.valor ?? '—';
      dl.append(dt,dd);
    }
    if (!dl.childElementCount) dl.textContent = 'Atributos indisponíveis';
    categoria(d.vendedor);
    atualizarPainel(pessoa());
  }
  function atualizarPainel(o) {
    let atividade = 'Fora da loja';
    if (o) {
      if (o.atendimento === 'atendendo') atividade = 'Negociando';
      else if (o.transito) atividade = (o.transito.voltando ? o.pavimento : o.transito.para) === 'superior' ? 'Subindo escada' : 'Descendo escada';
      else if (o.atendimento === 'aproximando') atividade = 'Indo atender';
      else if (o.proximo) atividade = 'Caminhando';
      else atividade = 'Disponível';
    }
    if (atividade === ultimaAtividade) return;
    ultimaAtividade = atividade;
    q('.mf-atividade').textContent = atividade;
    const registros = rotina.resultados().filter(r => r.vendedorId === selecionado.id);
    q('.mf-desempenho').textContent = registros.length ?
      'Êxitos recentes · ' + registros.filter(r => r.sucesso).length + '/' + registros.length : '';
  }

  // Escolhe o boneco visível mais próximo do toque inicial, antes que ele caminhe.
  canvas.addEventListener('pointerdown', e => {
    toque = null;
    if (!e.isPrimary || e.button !== 0 || bloqueado()) return;
    const r = canvas.getBoundingClientRect();
    let menor = 22;
    for (const o of ativos()) {
      const id = o.contratadoId, obj = figuras.objeto(id);
      if (!obj || figuras.andarDe(id) !== (zoom.mix ? 'terreo' : 'superior')) continue;
      // Região projetada dos pés à cabeça, incluindo o toque com zoom máximo.
      obj.localToWorld(ponto.set(0,0,0)).project(cam);
      const x = r.left + (1+ponto.x)*r.width/2;
      const base = r.top + (1-ponto.y)*r.height/2;
      obj.localToWorld(ponto.set(0,1.12,0)).project(cam);
      const topo = r.top + (1-ponto.y)*r.height/2;
      if (x < r.left || x > r.right || topo > r.bottom || base < r.top) continue;
      const dist = Math.hypot(x-e.clientX, Math.max(0, topo-e.clientY, e.clientY-base));
      if (dist >= menor) continue;
      menor = dist;
      toque = { id, pointer:e.pointerId, x:e.clientX, y:e.clientY, inicio:e.timeStamp };
    }
    // A projeção do toque usa o enquadramento ainda visível durante o retorno.
    cancelarRetorno();
  });
  canvas.addEventListener('pointermove', e => {
    if (toque && Math.hypot(e.clientX-toque.x,e.clientY-toque.y)>8) toque = null;
  });
  canvas.addEventListener('pointercancel', () => { toque = null; });
  canvas.addEventListener('pointerup', e => {
    const t = toque;
    toque = null;
    if (!t || t.pointer !== e.pointerId || e.timeStamp-t.inicio>500 || bloqueado()) return;
    const mapa = new Map(contratos().map(h => [h.contratadoId,h]));
    for (const o of ativos()) if (!mapa.has(o.contratadoId)) mapa.set(o.contratadoId,o);
    fichas = Array.from(mapa.values(), dados);
    const d = fichas.find(x => x.id === t.id);
    if (!d) return;
    if (!ativo()) {
      anterior = { zoom:zoom.zoom, piso:zoom.mix ? 'terreo' : 'superior', azimute:estado.azimute };
      aoAbrir();
      ui.hidden = false;
      app.classList.add('seguindo');
    }
    selecionar(d);
  });

  // A pose 3D já incorpora a elevação, a escala e a troca de grupo no meio da escada.
  function preparar(dt) {
    if (!ativo() && !retorno) return;
    if (bloqueado()) {
      fechar();
      cancelarRetorno();
      return;
    }
    if (!ativo()) return;
    const o = pessoa();
    atualizarPainel(o);
    if (!o) return;
    const piso = figuras.andarDe(selecionado.id);
    if (piso && piso !== (zoom.mix ? 'terreo' : 'superior')) zoom.definirPavimento(piso);
    if (aproximando) {
      const z = Math.max(1.95,anterior.zoom);
      zoom.definirZoom(zoom.zoom + (z-zoom.zoom)*(1-Math.exp(-dt*8)));
      if (Math.abs(zoom.zoom-z)<0.002) aproximando = false;
    }
  }
  function seguir(dt) {
    const obj = figuras.objeto(selecionado.id);
    if (!obj) return;
    obj.localToWorld(alvo.set(0,0.85,0));
    const c = clientes.ocupantesRef().find(c => c.rotina.vendedorId === selecionado.id && c.estadoCliente === 'sendo_atendido');
    if (c) {
      ponto.set(c.posicao.x,obj.position.y+0.85,c.posicao.y);
      alvo.lerp(obj.parent.localToWorld(ponto),0.5);
    }
    if (Math.abs(estado.alvo.y-alvo.y)>4) estado.alvo.y = alvo.y;
    estado.alvo.lerp(alvo,1-Math.exp(-dt*10));
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!cam.view?.enabled || cam.view.fullWidth !== w || cam.view.fullHeight !== h) {
      // Centraliza na parte livre da tela, sem mudar o azimute nem o pan normal.
      cam.setViewOffset(w,h,-painel.getBoundingClientRect().right/2, (h-barra.getBoundingClientRect().top)/2,w,h);
    }
  }
  return { ativo, preparar, seguir, restaurar, cancelarRetorno, zoomManual: () => { cancelarRetorno(); aproximando = false; } };
}
