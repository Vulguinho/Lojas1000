// Lojas 1000 — Etapa Extra 2.2.1 (D-498 a D-502).
// Modo observacional: não cria funcionários nem altera a simulação.
import { montarExibicao } from './cartas-funcionarios.js';

export const categoriaFuncionario = o => o.funcao === 'vendedor' ? 'vendedores' : 'operacional';
export const proximaCategoria = atual => atual === 'vendedores' ? 'operacional' : 'vendedores';
export function atividadeFuncionario(o, rotina) {
  if (o.caixaAtividade) return o.caixaAtividade;
  if (o.atendimento) {
    const s = String(o.atendimento).toLowerCase();
    if(['Orientando cliente','Acompanhando cliente','Aguardando abordagem'].includes(o.atendimento))return o.atendimento;
    if (s === 'aproximando') return 'Indo atender';
    if (s.includes('negoci')) return 'Negociando';
    return 'Atendendo cliente';
  }
  if (o.transito || o.proximo || o.estado === 'andando' || o.estado === 'caminhando' ||
      rotina === 'deslocando' || o.estado === 'deslocando') return 'Caminhando';
  if (o.estado === 'descansando' || rotina === 'descansando') return 'Descansando';
  if (o.estado === 'repondo' || rotina === 'repondo') return 'Repondo mercadorias';
  if (o.estado === 'organizando' || rotina === 'organizando') return 'Organizando produtos';
  if(rotina==='patrulhando')return 'Patrulhando';
  if(rotina==='pausa_patrulha')return 'Pausa na patrulha';
  if(rotina==='indo_refeitorio')return 'Indo ao refeitório';
  if(rotina==='bebendo_agua')return 'Bebendo água';
  if(rotina==='usando_micro')return 'Usando o micro-ondas';
  if(rotina==='pausa_refeitorio')return 'Pausa no refeitório';
  if(rotina==='observando_produto')return 'Observando produtos';
  if(rotina==='pausa_natural')return 'Pausa natural';
  if(rotina==='conversando_colega')return 'Conversando com colega';
  if (rotina === 'no_posto' || rotina === 'ocioso' || o.estado === 'parado') return 'Disponível';
  return 'Atividade não disponível';
}

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const legenda = { vendedores:'VENDEDORES', operacional:'OPERACIONAL' };
export function criarModoFuncionarios({ bonusCaixas = () => null, raiz, canvas, cam, cameraEstado, atualizarCamera, zoomMag,
    funcionarios, representacao, recrutamento, rotinas, bloqueado, mudarPiso, clientes, resultados, aoSelecionar }) {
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
  let fatorZoom = 1, azimuteAlvo = 0;
  let id = null, categoria = 'vendedores', retorno = null, relogio = 0, anterior = '';
  const ocupantes = () => funcionarios.ocupantesRef();
  let contratos = new Map(), saida = null;
  const atualizarContratos = () => {
    contratos = new Map((recrutamento()?.estado().contratados ?? []).map(h => [h.contratadoId,h]));
  };
  const interlocutor = cid => clientes().find(c => c.rotina.vendedorId === cid && c.estadoCliente === 'sendo_atendido');
  const vivo = cid => ocupantes().find(o => o.contratadoId === cid);
  const ativo = () => id !== null;
  const estado = () => ({ ativo: ativo(), contratadoId:id, categoria });

  function cancelarSaida() {
    if (!saida) return;
    cam.clearViewOffset();
    saida = null;
  }
  function restaurarPose(normal, dt) {
    if (!saida) return normal;
    saida.t += dt;
    const t = Math.min(1,saida.t / 0.35);
    const f = 1 - t*t*(3-2*t);
    normal.x += (saida.x-normal.x)*f;
    normal.z += (saida.z-normal.z)*f;
    cameraEstado.zoom = zoomMag.zoom + (saida.zm-zoomMag.zoom)*f;
    if (t === 1) cancelarSaida();
    else cam.setViewOffset(innerWidth,innerHeight,saida.dx*f,saida.dy*f,innerWidth,innerHeight);
    return normal;
  }
  function restaurar() {
    if (retorno) {
      saida = { t:0, x:cameraEstado.alvo.x, z:cameraEstado.alvo.z, zm:cameraEstado.zoom,
        dx:cam.view?.offsetX ?? 0, dy:cam.view?.offsetY ?? 0 };
      zoomMag.definirZoom(retorno.zoom);
      mudarPiso(zoomMag.mix >= 0.5 ? 'terreo' : 'superior');
      cameraEstado.zoom = zoomMag.zoom;
      cameraEstado.azimute = retorno.azimute;
      // A pose normal volta a controlar o alvo no próximo quadro.
      retorno = null;
      atualizarCamera(innerWidth / innerHeight);
    }
  }
  function sair() {
    raiz.classList.remove('mf-ativo');
    id = null; painel.hidden = barra.hidden = fechar.hidden = true;
    anterior = '';
    restaurar();
  }
  fechar.addEventListener('click', sair);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ativo()) sair(); });

  function listar() { return ocupantes().filter(o => categoriaFuncionario(o) === categoria); }
  function dados(o) {
    if(o.postoFixo) return {nome:o.nome,retrato:o.retrato,atributos:[]};
    const carta = contratos.get(o.contratadoId)?.carta ?? o;
    if (o.funcao === 'vendedor' && carta.raridade && carta.atributos) return montarExibicao(carta);
    return { atributos: Object.entries(carta.atributos ?? {}).map(([nome,valor]) => ({nome,valor})) };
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
    const atividade = interlocutor(o.contratadoId) ? 'Negociando' : atividadeFuncionario(o,r?.estado);
    const historico = resultados().filter(v => v.vendedorId === o.contratadoId);
    const desempenho = historico.length ? 'Êxitos recentes · '+historico.filter(v => v.sucesso).length+'/'+historico.length : 'Desempenho indisponível';
    const stamina = Number.isFinite(o.estamina) ? o.estamina : null;
    const max = Number.isFinite(o.estaminaMax) && o.estaminaMax > 0 ? o.estaminaMax : null;
    const pct = max !== null && stamina !== null ? Math.max(0,Math.min(100,stamina/max*100)) : null;
    const cargo = o.funcao === 'vendedor' ? 'Vendedor' : (o.funcao === 'operadora_caixa' ? 'Operador(a) de caixa' : (o.funcao || 'A definir').replaceAll('_',' '));
    const atributos = d?.atributos?.length ? d.atributos.map(a => (a.id === 'humor' || String(a.nome).toLowerCase() === 'humor') && a.valor != null ? '<li class="mf-hum"><span>'+esc(a.nome)+'</span><b class="mf-humor"><i aria-hidden="true">'+esc(o.humorEmoji || '☺️')+'</i><em>'+esc(a.valor)+'/10</em></b></li>' : '<li><span>'+esc(a.nome)+'</span><b>'+esc(a.valor ?? 'A definir')+'</b></li>').join('') : '<li>Atributos não disponíveis</li>';
    const bonus=o.postoFixo ? bonusCaixas() : null;
    const coletivos=bonus ? '<div class="mf-titulo">BÔNUS COLETIVOS ATIVOS</div><ul class="mf-bonus"><li>Agilidade <b>'+Math.round(bonus.agilidade*100)+'%</b></li><li>Organização <b>'+Math.round(bonus.organizacao*100)+'%</b></li></ul>' : '';
    const html = '<div class="mf-identidade">'+retrato(d,o)+'<div><strong>'+esc(d?.nome || o.nome || 'Nome não disponível')+'</strong><small>'+esc(cargo)+'</small><small>'+esc(d?.raridadeRotulo || (o.raridade || 'Raridade não disponível'))+' · '+esc(d?.especialidade || o.especialidade || 'Especialidade não disponível')+'</small></div></div>'+
      (o.postoFixo ? coletivos : '<div class="mf-titulo">ATRIBUTOS</div><ul class="mf-atributos">'+atributos+'</ul>')+
      '<div class="mf-titulo">ESTAMINA</div><div class="mf-estamina" role="progressbar" aria-label="Estamina" aria-valuenow="'+(pct === null ? '' : Math.round(pct))+'" aria-valuetext="'+(pct === null ? 'Não disponível' : Math.round(pct)+'% da capacidade')+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+(pct ?? 0)+'%"></i></div>'+(pct === null ? '<small>Não disponível</small>' : '')+
      '<div class="mf-titulo">ATIVIDADE</div><div class="mf-atividade">'+esc(atividade)+'</div>'+
      '<small>'+desempenho+'</small>';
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
    const alvo = listar().find(o => String(o.contratadoId) === btn.dataset.id);
    if (alvo) selecionar(alvo.contratadoId);
  });
  function selecionar(cid) {
    if (bloqueado() || !vivo(cid)) return false;
    if (!ativo()) {
      retorno = { zoom: zoomMag.zoom, azimute: cameraEstado.azimute };
      fatorZoom = 1; azimuteAlvo = cameraEstado.azimute;
    }
    cancelarSaida();
    aoSelecionar();
    atualizarContratos();
    raiz.classList.add('mf-ativo');
    id = cid;
    categoria = categoriaFuncionario(vivo(cid));
    painel.hidden = barra.hidden = fechar.hidden = false;
    relogio = 0; anterior = '';
    desenharBarra(); desenharPainel(vivo(cid));
    barra.querySelector('.selecionada')?.scrollIntoView({block:'nearest', inline:'nearest'});
    return true;
  }
  // Testa no início, antes que um funcionário caminhando saia debaixo do dedo.
  let toque = null;
  canvas.addEventListener('pointerdown', e => {
    toque = null;
    if (!e.isPrimary || e.button !== 0 || bloqueado()) return;
    const r = canvas.getBoundingClientRect();
    const pt = {x:2*(e.clientX-r.left)/r.width-1, y:1-2*(e.clientY-r.top)/r.height};
    const cid = representacao.selecionarNoPonto(pt,cam,ocupantes(),{largura:r.width,altura:r.height});
    cancelarSaida();
    if (cid != null) toque = { cid, dedo:e.pointerId, x:e.clientX, y:e.clientY, inicio:e.timeStamp };
  });
  canvas.addEventListener('pointermove', e => {
    if (toque && Math.hypot(toque.x-e.clientX,toque.y-e.clientY)>9) toque = null;
  });
  canvas.addEventListener('pointercancel', () => { toque = null; });
  canvas.addEventListener('pointerup', e => {
    const t = toque;
    toque = null;
    if (t && t.dedo === e.pointerId && Math.hypot(t.x-e.clientX,t.y-e.clientY)<=9 && e.timeStamp-t.inicio<500) selecionar(t.cid);
  });

  function atualizar(dt) {
    if (!ativo()) return false;
    const o=vivo(id);
    if (!o) { sair(); return false; }
    // O modo de construção tem prioridade sobre o acompanhamento.
    if (bloqueado()) { sair(); return false; }
    const obj=representacao.objeto(id);
    if (!obj) return false;
    const pav = representacao.andarDe(id) || o.pavimento;
    // A câmera segue o pavimento real do funcionário; pinça não muda o foco neste modo.
    mudarPiso(pav);
    const pos=obj.getWorldPosition(cameraEstado.alvo.clone());
    const cliente = interlocutor(id);
    if (cliente) {
      const p = pos.clone().set(cliente.posicao.x,obj.position.y,cliente.posicao.y);
      pos.lerp(obj.parent.localToWorld(p),0.5);
    }
    pos.y += 0.95;
    // A separação gráfica entre andares não faz parte do percurso da escada.
    if (Math.abs(pos.y-cameraEstado.alvo.y)>4) cameraEstado.alvo.y = pos.y;
    if (!cam.view?.enabled || cam.view.fullWidth!==innerWidth || cam.view.fullHeight!==innerHeight) {
      cam.setViewOffset(innerWidth,innerHeight,-painel.getBoundingClientRect().right/2,
        (innerHeight-barra.getBoundingClientRect().top)/2,innerWidth,innerHeight);
    }
    const alfa = 1-Math.exp(-Math.max(0,dt)/0.23);
    cameraEstado.alvo.lerp(pos,alfa);
    // O acompanhamento tem enquadramento próprio, independente do limite manual.
    const alvoZoom = (pav === "terreo" ? 2.5625 : 2.3125) * 1.14 * fatorZoom;
    cameraEstado.zoom += (alvoZoom-cameraEstado.zoom)*alfa;
    const delta = Math.atan2(Math.sin(azimuteAlvo-cameraEstado.azimute), Math.cos(azimuteAlvo-cameraEstado.azimute));
    cameraEstado.azimute += delta*alfa;
    atualizarCamera(innerWidth/innerHeight);
    relogio += dt;
    if (relogio > .18) { relogio=0; desenharPainel(o); }
    return true;
  }
  function zoomPinca(f) {
    if (!ativo() || !Number.isFinite(f) || f <= 0) return;
    toque = null;
    fatorZoom = Math.max(.65, Math.min(1.6, fatorZoom*Math.pow(f,1.4)));
  }
  function girar(dx) {
    if (!ativo() || !Number.isFinite(dx)) return;
    azimuteAlvo += dx*.006;
  }
  return { zoomPinca, girar, iniciarGestoCamera: () => { toque = null; }, selecionar, sair, ativo, estado, atualizar, restaurarPose, cancelarSaida, atualizarBarra: () => { if (ativo()) { atualizarContratos(); desenharBarra(); } } };
}
