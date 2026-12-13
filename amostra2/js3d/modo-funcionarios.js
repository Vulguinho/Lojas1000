// Lojas 1000 — Etapa Extra 2.2.1 (D-498 a D-502).
// Modo observacional: não cria funcionários nem altera a simulação.
import { montarExibicao } from './cartas-funcionarios.js';

export const categoriaFuncionario = o => o.funcao === 'vendedor' ? 'vendedores' : 'operacional';
export const proximaCategoria = atual => atual === 'vendedores' ? 'operacional' : 'vendedores';
export function atividadeFuncionario(o, rotina) {
  if (o.atendimento) {
    const s = String(o.atendimento).toLowerCase();
    if (s.includes('negoci')) return 'Negociando';
    return 'Atendendo cliente';
  }
  if (o.transito || o.proximo || o.estado === 'andando' || o.estado === 'caminhando' ||
      rotina === 'deslocando' || o.estado === 'deslocando') return 'Caminhando';
  if (o.estado === 'descansando' || rotina === 'descansando') return 'Descansando';
  if (o.estado === 'repondo' || rotina === 'repondo') return 'Repondo mercadorias';
  if (o.estado === 'organizando' || rotina === 'organizando') return 'Organizando produtos';
  if (rotina === 'no_posto' || rotina === 'ocioso' || o.estado === 'parado') return 'Disponível';
  return 'Atividade não disponível';
}

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const legenda = { vendedores:'VENDEDORES', operacional:'OPERACIONAL' };
export function criarModoFuncionarios({ raiz, canvas, cam, cameraEstado, atualizarCamera, zoomMag,
    funcionarios, representacao, recrutamento, rotinas, bloqueado, mudarPiso }) {
  const painel = document.createElement('aside');
  painel.id = 'modoFuncionarioPainel';
  painel.setAttribute('aria-label', 'Funcionário selecionado');
  painel.hidden = true;
  const barra = document.createElement('nav');
  barra.id = 'modoFuncionarioBarra';
  barra.setAttribute('aria-label','Funcionários contratados');
  barra.hidden = true;
  const fechar = document.createElement('button');
  fechar.type = 'button'; fechar.id = 'modoFuncionarioFechar';
  fechar.setAttribute('aria-label', 'Fechar modo funcionários'); fechar.textContent = '×'; fechar.hidden = true;
  raiz.append(painel,barra,fechar);
  let id = null, categoria = 'vendedores', retorno = null, relogio = 0, anterior = '';
  let zoomManual = false;
  const ocupantes = () => funcionarios.ocupantesRef();
  const contratado = cid => recrutamento()?.estado()?.contratados?.find(c => c.contratadoId === cid);
  const vivo = cid => ocupantes().find(o => o.contratadoId === cid);
  const ativo = () => id !== null;
  const estado = () => ({ ativo: ativo(), contratadoId:id, categoria });

  function restaurar() {
    if (retorno) {
      zoomMag.definirZoom(retorno.zoom);
      cameraEstado.zoom = zoomMag.zoom;
      cameraEstado.azimute = retorno.azimute;
      // A pose normal volta a controlar o alvo no próximo quadro.
      retorno = null;
      atualizarCamera(innerWidth / innerHeight);
    }
  }
  function sair() {
    id = null; zoomManual = false; painel.hidden = barra.hidden = fechar.hidden = true;
    anterior = '';
    restaurar();
  }
  fechar.addEventListener('click', sair);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ativo()) sair(); });

  function listar() { return ocupantes().filter(o => categoriaFuncionario(o) === categoria); }
  function dados(o) {
    const h = contratado(o.contratadoId);
    return h?.carta ? montarExibicao(h.carta) : null;
  }
  function retrato(d,o) {
    const r = d?.retrato || o.retrato;
    if (!r) return '<span class="mf-sem-retrato">Sem retrato</span>';
    // Miniatura provisória composta das cores efetivamente cadastradas.
    const pele = /^#[0-9a-f]{3,8}$/i.test(r.pele || '') ? r.pele : '#888';
    const cabelo = /^#[0-9a-f]{3,8}$/i.test(r.cabelo || '') ? r.cabelo : '#555';
    const roupa = /^#[0-9a-f]{3,8}$/i.test(r.roupa || '') ? r.roupa : '#777';
    return '<span class="mf-retrato" style="--pele:'+pele+';--cabelo:'+cabelo+';--roupa:'+roupa+'"><i></i><b></b></span>';
  }
  function desenharPainel(o) {
    const d = dados(o), r = rotinas().find(x => x.contratadoId === o.contratadoId);
    const atividade = atividadeFuncionario(o,r?.estado);
    const stamina = Number.isFinite(o.estamina) ? o.estamina : null;
    const max = Number.isFinite(o.estaminaMax) && o.estaminaMax > 0 ? o.estaminaMax : null;
    const pct = max !== null && stamina !== null ? Math.max(0,Math.min(100,stamina/max*100)) : null;
    const cargo = o.funcao === 'vendedor' ? 'Vendedor' : (o.funcao === 'operadora_caixa' ? 'Operador(a) de caixa' : (o.funcao || 'A definir').replaceAll('_',' '));
    const atributos = d?.atributos?.length ? d.atributos.map(a => '<li><span>'+esc(a.nome)+'</span><b>'+esc(a.valor ?? 'A definir')+'</b></li>').join('') : '<li>Atributos não disponíveis</li>';
    const html = '<div class="mf-identidade">'+retrato(d,o)+'<div><strong>'+esc(d?.nome || o.nome || 'Nome não disponível')+'</strong><small>'+esc(cargo)+'</small><small>'+esc(d?.raridadeRotulo || (o.raridade || 'Raridade não disponível'))+' · '+esc(d?.especialidade || o.especialidade || 'Especialidade não disponível')+'</small></div></div>'+
      '<div class="mf-titulo">ATRIBUTOS</div><ul class="mf-atributos">'+atributos+'</ul>'+
      '<div class="mf-titulo">ESTAMINA</div><div class="mf-estamina" role="progressbar" aria-label="Estamina" aria-valuenow="'+(pct ?? '')+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+(pct ?? 0)+'%"></i></div><small>'+(pct === null ? 'Não disponível' : esc(stamina)+' / '+esc(max))+'</small>'+
      '<div class="mf-titulo">ATIVIDADE</div><div class="mf-atividade">'+esc(atividade)+'</div>'+
      '<small>Desempenho: dados não disponíveis</small>';
    if (html !== anterior) { painel.innerHTML = html; anterior = html; }
  }
  function desenharBarra() {
    const lista = listar();
    barra.innerHTML = '<div class="mf-categoria"><b>'+legenda[categoria]+'</b><span>'+lista.length+' na loja</span></div>'+
      '<div class="mf-lista">'+lista.map(o => { const d = dados(o); return '<button type="button" class="mf-carta'+(o.contratadoId === id?' selecionada':'')+'" data-id="'+esc(o.contratadoId)+'" aria-pressed="'+(o.contratadoId===id)+'">'+retrato(d,o)+'<span>'+esc(d?.nome || o.nome || o.contratadoId)+'</span></button>'; }).join('')+
      '<button type="button" class="mf-proxima" data-proxima="1">Ir para '+legenda[proximaCategoria(categoria)]+' →</button></div>';
  }
  barra.addEventListener('click', e => {
    const btn = e.target.closest('button'); if (!btn) return;
    if (btn.dataset.proxima) { categoria = proximaCategoria(categoria); desenharBarra(); return; }
    if (btn.dataset.id) selecionar(btn.dataset.id);
  });
  function selecionar(cid) {
    if (bloqueado() || !vivo(cid)) return false;
    if (!ativo()) {
      retorno = { zoom: zoomMag.zoom, azimute: cameraEstado.azimute };
    }
    id = cid; zoomManual = false;
    categoria = categoriaFuncionario(vivo(cid));
    painel.hidden = barra.hidden = fechar.hidden = false;
    relogio = 0; anterior = '';
    desenharBarra(); desenharPainel(vivo(cid));
    return true;
  }
  // O toque inicial é registrado antes de gestos2; um movimento não seleciona funcionário.
  const toque = new Map();
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || bloqueado()) return;
    toque.set(e.pointerId,{ x:e.clientX,y:e.clientY });
  });
  canvas.addEventListener('pointercancel',e=>toque.delete(e.pointerId));
  canvas.addEventListener('pointerup', e => {
    const ini=toque.get(e.pointerId); toque.delete(e.pointerId);
    if (!ini || Math.hypot(ini.x-e.clientX,ini.y-e.clientY)>9 || bloqueado()) return;
    const r=canvas.getBoundingClientRect();
    const pt={x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1};
    const cid = representarToque(pt);
    if (cid !== null) selecionar(cid);
  });
  function representarToque(pt) { return selecionarObjeto(pt); }
  // Hook de projeção/raycast: recebe apenas personagens efetivamente presentes.
  function selecionarObjeto(pt) { return representacao.selecionarNoPonto(pt,cam,ocupantes()); }

  // A pinça durante o seguimento usa o mesmo zoom magnético da navegação normal.
  // Uma nova seleção de carta restaura o acompanhamento automático no andar do funcionário.
  function iniciarPinca() {
    if (!ativo()) return;
    if (!zoomManual) zoomMag.definirZoom(cameraEstado.zoom);
    zoomManual = true;
    zoomMag.iniciarGesto();
  }
  function ampliar(fator) {
    if (!ativo()) return;
    if (!zoomManual) iniciarPinca();
    zoomMag.processarPinca(fator);
  }
  function finalizarPinca() { if (ativo() && zoomManual) zoomMag.finalizarGesto(); }
  function ampliarRoda(fator) {
    if (!ativo()) return;
    if (!zoomManual) zoomMag.definirZoom(cameraEstado.zoom);
    zoomManual = true;
    zoomMag.processarRoda(fator);
  }
  function atualizar(dt) {
    if (!ativo()) return false;
    const o=vivo(id);
    if (!o) { sair(); return false; }
    // O modo de construção tem prioridade sobre o acompanhamento.
    if (bloqueado()) { sair(); return false; }
    const obj=representacao.objeto(id);
    if (!obj) return false;
    const pav = representacao.andarDe(id) || o.pavimento;
    if (zoomManual) zoomMag.atualizar(performance.now());
    // No acompanhamento do superior, o enquadramento aprovado chega a 1,85×.
    // Só um zoom adicional ultrapassa esse limite e revela o térreo.
    // O zoom da navegação normal conserva sua própria faixa magnética.
    const limiteSuperiorSeguimento = 1.85;
    const pavVisivel = zoomManual && pav === 'superior' && zoomMag.zoom > limiteSuperiorSeguimento + 0.02
      ? 'terreo' : pav;
    mudarPiso(pavVisivel);
    const pos=obj.getWorldPosition(cameraEstado.alvo.clone());
    // Centraliza na faixa de cena livre do painel lateral sem alterar azimute.
    const offset = Math.min(innerWidth*0.13,90) * (36/Math.max(1,innerHeight));
    pos.x -= Math.cos(cameraEstado.azimute)*offset;
    pos.z += Math.sin(cameraEstado.azimute)*offset;
    const alfa = 1-Math.exp(-Math.max(0,dt)/0.23);
    // Ao ultrapassar o limite superior, conserva a região X/Z observada
    // mas leva a altura de enquadramento para o pavimento inferior.
    if (pavVisivel !== pav) pos.y = 0;
    cameraEstado.alvo.lerp(pos,alfa);
    // O gesto do usuário não pode ser anulado pelo zoom de seguimento.
    const alvoZoom = zoomManual ? zoomMag.zoom :
      Math.max(cameraEstado.zoomMin, Math.min(cameraEstado.zoomMax, pav==='terreo' ? 2.05 : 1.85));
    cameraEstado.zoom += (alvoZoom-cameraEstado.zoom)*alfa;
    atualizarCamera(innerWidth/innerHeight);
    relogio += dt;
    if (relogio > .18) { relogio=0; desenharPainel(o); }
    return true;
  }
  return { selecionar, sair, ativo, estado, atualizar, iniciarPinca, ampliar, finalizarPinca, ampliarRoda, atualizarBarra: () => { if (ativo()) desenharBarra(); } };
}
