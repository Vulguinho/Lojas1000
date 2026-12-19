// Lojas 1000 — M5.1/M5.2: ROTINA dos clientes (lógica pura). Chega pela entrada (térreo) → escolhe um expositor em QUALQUER
// pavimento (subindo a escada se preciso) → vai a um tile livre perto dele → observa circulando devagar (balão "?" + paciência)
// → paciência acaba: ÚLTIMA TENTATIVA curta em outro expositor → sai pela entrada (descendo a escada se estiver em cima).
// Vários clientes por expositor (cada um no seu tile). A reserva não inicia atendimento.
import { iniciarNegociacao, avancarNegociacao } from './negociacao.js';
import { criarAproximacao, distanciaGrade } from './aproximacao.js';
import { CLIENTES } from '../dados/clientes.js';
import { criarCaixas } from './caixas.js';
import { criarPosicoesInteracao, reservasInteracao } from './posicoes-interacao.js';
import { criarEscolhaExposicoes } from './escolha-exposicoes.js';
import { criarAbordagens, esperaAbordagem, emAbordagem } from './abordagens.js';
import { definirComportamentoEntrada, MODOS_ENTRADA_TESTE } from './comportamento-entrada.js';
import { kp } from './tiles-andar.js';

export function criarRotinaClientes({ fatorNegociacao = () => 1, clientes, aoPagar, aoAtendimentoConcluido = () => {}, aoAtendimentoIniciado = () => {}, modificadorVenda = () => 0, aptoAtender = () => true, podeNegociar = () => true, postosCaixa = [], bonusCaixas, intervaloCaixasSeg, movimento, base, postos, tilesVendedores = () => new Set(), vendedores = () => [], distancia, movVendedores, config = CLIENTES, rng = Math.random, rngComportamento = () => Math.random(), sortearVenda = Math.random, comercio = null }) {
  const historico = [];
  let turnoTeste=null,encerramentos=[];
  const caixas = postosCaixa.length ? criarCaixas({clientes, aoPagar, equipe:vendedores, movimento, iniciarSaida, postos:postosCaixa, bonus:bonusCaixas, intervaloBaseSeg:intervaloCaixasSeg}) : null;
  let auto = !!config.chegadaAutomatica.ligadaInicial, acum = 0, saiu = 0;
  const refs = () => clientes.ocupantesRef();
  const posicoes=movVendedores?.planejarRota && (base??clientes.loja)?.andavelEstatico?criarPosicoesInteracao({clientes:refs,vendedores,loja:base??clientes.loja,movimento:movVendedores}):null;
  const aproximar = movVendedores ? criarAproximacao({
    movimento: movVendedores, distancia, vendedores, refs, marcarAtendimento,
    posicaoLivre:posicoes?(c,v,t)=>posicoes.par(c,v,t):null,
    aoSemPosicao:c=>{const m=escolher(c,c.rotina.postoId);if(m&&irPara(c,m))em(c,'indo_ao_setor');},
    alternativo:(c,v)=>abordagens.aproximar(c,v), perderVendedor:c=>abordagens.perder(c),
  }) : () => {}; // testes isolados da seleção 1.1
  const abordagens=criarAbordagens({clientes,movimento,movVendedores,postos,vendedores,tilesVendedores,zonaEntrada,afastarDaEntrada,marcarAtendimento,config,selecionarExposicao:(c)=>escolher(c,null,true),posicoes,podeNegociar});
  const esperando=c=>c.estadoCliente==='aguardando_atendimento'||esperaAbordagem(c);
  const igual = (a, b) => a && b && a.x === b.x && a.y === b.y;
  function em(o, st) {
    if (st !== 'sendo_atendido') {
      delete o.rotina.negociacao;
      delete o.rotina.vendedorId;
      delete o.rotina.falhas;
      delete o.rotina.falaAbordagem;delete o.rotina.guiaTile;delete o.rotina.tileVendedor;
      o.rotina.congelada = false;
    }
    o.rotina.esperaSeg = 0;
    if (comercio && LIBERAM_RESERVA.has(st)) comercio.liberar(o.clienteId); // 3.10: voltar a procurar/sair/trocar de expositor encerra a reserva (D-595)
    o.estadoCliente = st;
  }
  const LIBERAM_RESERVA = new Set(['procurando', 'indo_ao_setor', 'ultima_tentativa', 'saindo']);
  const [cMin, cMax] = config.circulacaoIntervaloSeg;
  const pausa = () => cMin + rng() * (cMax - cMin);
  const ATIVOS = new Set(['procurando', 'indo_ao_setor', 'aguardando_atendimento', 'ultima_tentativa','aguardando_abordagem','procurando_vendedor','acompanhando_produto']);
  // o cliente está no próprio ponto de espera (no pavimento certo, parado)
  const noPonto = c => !!c.rotina.tile && c.pavimento === c.rotina.pav && igual(c.tile, c.rotina.tile) && !c.proximo && !c.transito;
  // origem da rota: se está subindo/descendo, a rota parte da chegada
  const origemDe = c => (c.transito ? { pav: c.transito.para, tile: c.transito.destino } : { pav: c.pavimento, tile: c.proximo || c.tile });
  // zona da entrada (e a linha logo à frente) fica livre, só no térreo
  function zonaEntrada(pav, x, y) {
    if (pav !== 'terreo') return false;
    for (let dx = -1; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) if (clientes.naEntrada(x + dx, y + dy)) return true;
    return false;
  }

  function liberarPosto(c) { delete c.rotina.falaAbordagem;delete c.rotina.guiaTile;delete c.rotina.tileVendedor;delete c.rotina.vendedorId; c.rotina.postoId = null; c.rotina.tile = null; c.rotina.pav = null; c.rotina.tentativas = 0; c.fatorVelocidade = 1; }
  function iniciarSaida(c) { comercio?.liberar(c.clienteId); liberarPosto(c); movimento.parar(c.contratadoId); em(c, 'saindo'); c.rotina.retentar = 0; }
  function evitar(c, postoId) { if (postoId) c.rotina.bloqueios.set(postoId, config.bloqueioPostoSeg); }

  // tiles livres na região de um expositor (qualquer pavimento): andáveis, até `raioCirculacao` dos acessos,
  // fora da zona da entrada, sem postos reservados nem pontos de espera de outros clientes
  function regiao(c, p) {
    const pav = p.pavimento, vend = tilesVendedores(), R = config.raioCirculacao;
    const outros = reservasInteracao(refs(),c);
    const vistos = new Set(), r = [];
    for (const a of p.acessos) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > R) continue;
      const x = a.x + dx, y = a.y + dy, k = kp(pav, x, y);
      if (vistos.has(k)) continue; vistos.add(k);
      if (!clientes.loja.andavelEstatico(pav, x, y) || zonaEntrada(pav, x, y)) continue;
      if (vend.has(k) || outros.has(k)) continue;
      r.push({ x, y, d: Math.abs(dx) + Math.abs(dy) });
    }
    return r;
  }
  const escolher=criarEscolhaExposicoes({postos,clientes:refs,rng,candidato:(c,p,estrito)=>{
    if(comercio && !comercio.podeAtender(p.objetoId))return null; // 3.10: comercial sem unidade livre não é candidato
    const org=origemDe(c);
    if(org.pav==='terreo' && p.pavimento==='superior' && !movimento.podeSubir(c))return null;
    const livres=regiao(c,p),chaves=new Set(livres.map(t=>kp(p.pavimento,t.x,t.y)));
    const cand=(estrito?p.acessos.filter(a=>chaves.has(kp(p.pavimento,a.x,a.y))):livres).sort((a,b)=>(a.d??0)-(b.d??0)||(Math.abs(a.x-org.tile.x)+Math.abs(a.y-org.tile.y))-(Math.abs(b.x-org.tile.x)+Math.abs(b.y-org.tile.y)));
    let melhor=null;
    for(const t of cand){
      const cam=movimento.planejarRota(org.pav,org.tile,p.pavimento,t,c);if(!cam)continue;
      const guia=cam.length>1?cam[cam.length-2]:{...org.tile,pav:org.pav};
      if(estrito && (guia.pav!==p.pavimento || reservasInteracao(refs(),c).has(kp(guia.pav,guia.x,guia.y)) ||
        tilesVendedores().has(kp(guia.pav,guia.x,guia.y))))continue;
      if(posicoes){
        const v=vendedores().find(v=>v.contratadoId===c.rotina.vendedorId)??null;
        const tc={x:t.x,y:t.y,pav:p.pavimento};
        const faces=estrito?[guia]:[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:t.x+dx,y:t.y+dy,pav:p.pavimento}));
        if(!faces.some(tv=>posicoes.par(c,v,tv,tc)))continue;
      }
      const d=t.d??0;
      if(!melhor || d<melhor.distanciaExposicao || (d===melhor.distanciaExposicao&&cam.length<melhor.passos))melhor={tile:{x:t.x,y:t.y},guiaTile:guia,passos:cam.length,distanciaExposicao:d};
      break; // primeiro ponto válido; compara TODAS as exposições, sem recalcular rotas redundantes.
    }
    return melhor;
  }});
  // sem lugar agora: não fica parado na entrada
  function afastarDaEntrada(c) {
    if (c.ordem || c.proximo || c.transito || !zonaEntrada(c.pavimento, c.tile.x, c.tile.y)) return;
    const res = clientes.reservados(c.contratadoId); let melhor = null;
    for (let dy = -5; dy <= 0; dy++) for (let dx = -5; dx <= 5; dx++) {
      const x = c.tile.x + dx, y = c.tile.y + dy, d = Math.abs(dx) + Math.abs(dy);
      if (zonaEntrada(c.pavimento, x, y) || res.has(kp(c.pavimento, x, y)) || !clientes.loja.andavelEstatico(c.pavimento, x, y) || (melhor && d >= melhor.d)) continue;
      if (movimento.planejar(c.pavimento, c.tile, { x, y })) melhor = { x, y, d };
    }
    if (melhor) movimento.ordenar(c.contratadoId, { x: melhor.x, y: melhor.y, pav: c.pavimento });
  }
  function irPara(c, m) {
    c.rotina.postoId = m.postoId; c.rotina.tile = m.tile; c.rotina.pav = m.pav; c.rotina.tentativas = 0; c.fatorVelocidade = 1;
    if (noPonto(c)) return true;
    if (movimento.ordenar(c.contratadoId, { x: m.tile.x, y: m.tile.y, pav: m.pav }).ok) return true;
    evitar(c, m.postoId); liberarPosto(c); return false;
  }
  function procurar(c) {
    if (!postos.lista().length) { iniciarSaida(c); return; } // não há expositor nenhum: sai
    const m = escolher(c);
    if (!m) { afastarDaEntrada(c); return; }   // há expositores, mas nenhum livre/alcançável agora: continua procurando
    if (irPara(c, m)) { em(c, 'indo_ao_setor'); c.rotina.circular = 0.5; }
  }
  // observação: de tempos em tempos anda devagar para outro tile livre da região do mesmo expositor
  function circular(c) {
    const p = postos.obter(c.rotina.postoId); if (!p) return;
    const cand = regiao(c, p).filter(t => !(c.pavimento === p.pavimento && igual(t, c.tile)) && Math.abs(t.x - c.tile.x) + Math.abs(t.y - c.tile.y) <= 3);
    for (let n = 0; n < 4 && cand.length; n++) {
      const t = cand.splice(Math.floor(rng() * cand.length), 1)[0];
      c.fatorVelocidade = config.fatorVelocidadeCirculacao;
      if (movimento.ordenar(c.contratadoId, { x: t.x, y: t.y, pav: p.pavimento }).ok) { c.rotina.tile = { x: t.x, y: t.y }; c.rotina.pav = p.pavimento; return; }
    }
    c.fatorVelocidade = 1;
  }
  function sair(c, dt) {
    if (c.ordem || c.proximo || c.transito) return;
    if (c.pavimento === 'terreo' && clientes.naEntrada(c.tile.x, c.tile.y)) { clientes.remover(c.contratadoId); saiu++; return; }
    if ((c.rotina.retentar -= dt) > 0) return;
    c.rotina.retentar = config.esperaRetentativaSeg;
    let melhor = null;
    for (const t of clientes.tilesEntrada()) {
      const cam = movimento.planejarRota(c.pavimento, c.tile, 'terreo', t, c); if (!cam) continue;
      if (!melhor || cam.length < melhor.d) melhor = { t, d: cam.length };
    }
    if (melhor) movimento.ordenar(c.contratadoId, { x: melhor.t.x, y: melhor.t.y, pav: 'terreo' });
  }
  // D-447. Só reservar ao chegar à abertura. Preencher do balcão para trás.
  function irAoCaixa(c, dt) {
    if (c.ordem || c.proximo || c.transito) return;
    if (noPonto(c)) { em(c, 'aguardando_caixa'); return; }
    const r = c.rotina;
    if ((r.retentar -= dt) > 0) return;
    const { acesso, percurso } = clientes;
    if (c.pavimento !== 'superior' || (!igual(c.tile, acesso) && !r.tile)) {
      if (!movimento.ordenar(c.contratadoId, { ...acesso, pav:'superior' }).ok)
        r.retentar = config.esperaRetentativaSeg;
      return;
    }
    const destino = r.tile || percurso.findLast(t => !refs().some(o =>
      o !== c && o.rotina.pav === 'superior' && igual(o.rotina.tile, t)));
    if (destino && movimento.ordenar(c.contratadoId, { ...destino, pav:'superior' }).ok) {
      r.tile = destino;
      r.pav = 'superior';
    } else r.retentar = config.esperaRetentativaSeg;
  }

  // paciência principal acabou: uma única tentativa curta em OUTRO expositor (qualquer pavimento); a paciência não volta
  function ultimaTentativa(c) {
    const anterior = c.rotina.postoId;
    movimento.parar(c.contratadoId); liberarPosto(c); em(c, 'ultima_tentativa');
    c.rotina.ultima = config.ultimaTentativaSeg; c.rotina.paciencia = 0;
    const m = escolher(c, anterior);
    if (m) irPara(c, m); // se não há outro, fica onde está até o período acabar
  }

  // revalida expositor/ponto depois de construir/mover/remover (chamada pela página)
  function reavaliar() {
    for (const c of refs()) {
      delete c.rotina.falhas;
      if(emAbordagem(c)) {
        if(!abordagens.produto(c) || (c.rotina.pav && c.rotina.tile && !clientes.loja.andavelEstatico(c.rotina.pav,c.rotina.tile.x,c.rotina.tile.y)))
          abordagens.perder(c,vendedores().find(v=>v.contratadoId===c.rotina.vendedorId));
        continue;
      }
      if (!c.rotina.postoId) continue;
      const p = postos.obter(c.rotina.postoId);
      if (p && p.pavimento === c.rotina.pav && c.rotina.tile && clientes.loja.andavelEstatico(c.rotina.pav, c.rotina.tile.x, c.rotina.tile.y)) continue;
      const ultima = c.estadoCliente === 'ultima_tentativa';
      comercio?.liberar(c.clienteId); // expositor removido/invalidado: a reserva não sobrevive
      liberarPosto(c); movimento.parar(c.contratadoId); c.rotina.retentar = 0;
      if (ultima) { const m = escolher(c); if (m) irPara(c, m); } else em(c, 'procurando'); // expositor removido: procura outro (ou sai)
    }
    // Obras e mudanças de equipe podem invalidar uma reserva já feita.
    reservarAtendimentos(true);
    aproximar();
  }

  function tick(dt) {
    if (auto) { acum += dt; if (acum >= config.chegadaAutomatica.intervaloSeg) { acum = 0; chamar(); } }
    for (const c of [...refs()]) {
      for (const [id, v] of c.rotina.bloqueios) { if (v - dt <= 0) c.rotina.bloqueios.delete(id); else c.rotina.bloqueios.set(id, v - dt); }
      const e = c.estadoCliente;
      if (e === 'resultado') {
        if ((c.rotina.exibirSeg -= dt) > 0) continue;
        if (c.rotina.resultado.sucesso) {
          em(c, 'indo_ao_caixa');
          c.rotina.retentar = 0;
        } else iniciarSaida(c);
        continue;
      }
      if (caixas && ['indo_ao_caixa','aguardando_caixa','aguardando_operadora','indo_ao_posto_caixa','no_caixa'].includes(e)) continue;
      if (e === 'aguardando_caixa' && noPonto(c)) continue;
      if (e === 'indo_ao_caixa' || e === 'aguardando_caixa') {
        if (e === 'aguardando_caixa') em(c, 'indo_ao_caixa');
        irAoCaixa(c, dt);
        continue;
      }
      if (e === 'sendo_atendido') {
        const r = c.rotina;
        const v = vendedores().find(o => o.contratadoId === r.vendedorId);
        if (!v || distanciaGrade(v, c) !== 1 || v.proximo || c.proximo) continue;
        const resultado = avancarNegociacao(r.negociacao, dt, sortearVenda);
        // Uma obra ou troca de equipe pode interromper a conversa. A segunda
        // tentativa pertence ao cliente e mantém a chance já calculada.
        r.chanceSegunda = r.negociacao.chanceSegunda;
        if (!resultado) continue;
        r.resultado = { ...resultado, clienteId: c.clienteId, vendedorId: r.vendedorId, postoId: r.postoId, pavimento: c.pavimento };
        historico.push(r.resultado);
        if (comercio) { // 3.10: sucesso mantém a reserva até o pagamento no caixa; falha definitiva libera. Sem baixa aqui.
          const res = comercio.reservaDe(c.clienteId);
          if (!resultado.sucesso) comercio.liberar(c.clienteId);
          else if (res) r.compra = { unidades: 1, comercial: true, objetoId: res.objetoId, ofertaId: res.ofertaId };
        }
        aoAtendimentoConcluido(r.vendedorId, r.resultado.sucesso, (c.grupo?.acompanhantes ?? 0) > 0, c.clienteId);
        if (historico.length > 50) historico.shift();
        liberarPosto(c);
        em(c, 'resultado');
        r.exibirSeg = 4; // TESTE — tempo de inspeção do emoji final
        continue;
      }
      if (e === 'ultima_tentativa') { if ((c.rotina.ultima -= dt) <= 0) { iniciarSaida(c); sair(c, 0); } continue; }
      if (e !== 'saindo' && !c.rotina.congelada) { c.rotina.paciencia -= dt; if (c.rotina.paciencia <= 0) { ultimaTentativa(c); continue; } }
      if(abordagens.tick(c,dt))continue;
      if (e === 'chegando') {
        const modo=definirComportamentoEntrada(c,c.rotina.comportamentoTeste??'automatico',rngComportamento);
        if(abordagens.iniciar(c,modo))continue;
        em(c, 'procurando'); procurar(c);
      }
      else if (e === 'procurando') { if ((c.rotina.retentar -= dt) <= 0) { c.rotina.retentar = config.esperaRetentativaSeg; procurar(c); } }
      else if (e === 'indo_ao_setor') {
        if (c.ordem || c.proximo || c.transito) continue;
        if (noPonto(c)) { em(c, 'aguardando_atendimento'); c.rotina.circular = pausa(); continue; }
        if ((c.rotina.retentar -= dt) > 0) continue; // parou antes (ordem falhou): tenta poucas vezes, depois procura outro
        c.rotina.retentar = config.esperaRetentativaSeg;
        if (++c.rotina.tentativas > config.maxTentativasPorPosto) { evitar(c, c.rotina.postoId); liberarPosto(c); em(c, 'procurando'); continue; }
        const m = escolher(c); if (m) irPara(c, m);
      }
      else if (e === 'aguardando_atendimento') {
        c.rotina.esperaSeg = (c.rotina.esperaSeg ?? 0) + dt;
        if (c.ordem || c.proximo || c.transito) continue;
        if (!noPonto(c)) { // ordem de circulação não concluída: fica perto do produto, senão volta ao ponto de espera
          const p = postos.obter(c.rotina.postoId);
          if (!p) { liberarPosto(c); em(c, 'procurando'); continue; }
          if (c.pavimento === p.pavimento && regiao(c, p).some(t => igual(t, c.tile))) { c.rotina.tile = { ...c.tile }; c.rotina.pav = p.pavimento; }
          else { const r = regiao(c, p).sort((a, b) => a.d - b.d)[0]; if (r) irPara(c, { postoId: p.postoId, tile: { x: r.x, y: r.y }, pav: p.pavimento }); }
          continue;
        }
        c.fatorVelocidade = 1;
        if (movVendedores && c.rotina.vendedorId != null) continue;
        if ((c.rotina.circular -= dt) <= 0) { c.rotina.circular = pausa(); circular(c); }
      }
      else if (e === 'saindo') sair(c, dt);
    }
    caixas?.tick(dt);
    reservarAtendimentos();
    aproximar();
  }

  // fração (0..1) mostrada no indicador: paciência principal, ou o período da última tentativa
  function indicador(c) {
    if (!ATIVOS.has(c.estadoCliente)) return null;
    if (c.estadoCliente === 'ultima_tentativa') return { fracao: Math.max(0, c.rotina.ultima / config.ultimaTentativaSeg), ultima: true };
    return { fracao: Math.max(0, Math.min(1, c.rotina.paciencia / config.pacienciaSeg)), ultima: false };
  }
  // D-481 a D-485. Um único vínculo por cliente, sem emitir ordens de movimento.
  function reservarAtendimentos(revalidar = false) {
    if(turnoTeste && turnoTeste!=='aberto')return;
    if (!refs().some(esperando)) return;
    const livres = new Map(vendedores().filter(v => v.funcao === 'vendedor').map(v => [v.contratadoId, v]));
    const pendentes = [];
    for (const c of refs()) {
      const r = c.rotina;
      if (c.estadoCliente === 'sendo_atendido' || ['conversa_inicial','acompanhando_produto'].includes(c.estadoCliente)) {
        livres.delete(r.vendedorId);
        continue;
      }
      if (!esperando(c)) continue;
      if(esperaAbordagem(c) && r.vendedorId==null && (c.ordem||c.proximo||c.transito))continue;
      const atual = livres.get(r.vendedorId);
      if (atual && (!revalidar || distancia(atual, esperaAbordagem(c)?c:postos.obter(r.postoId), c.tile) != null)) {
        livres.delete(r.vendedorId);
        continue;
      }
      delete r.vendedorId;delete r.tileVendedor;
      pendentes.push(c);
    }
    if (!livres.size || !pendentes.length) return;

    // Calcular cada rota no máximo uma vez nesta rodada. Ignorar pares sem caminho.
    const opcoes = [];
    for (const c of pendentes) {
      const posto = postos.obter(c.rotina.postoId);
      if (!posto || (esperaAbordagem(c) && !abordagens.produto(c))) continue;
      for (const v of livres.values()) {
        if (c.rotina.falhas?.has(v.contratadoId)) continue;
        if (!aptoAtender(v)) continue; // 3.6: cansado/em descanso não recebe NOVO cliente (reservas já iniciadas seguem)
        const especialista = v.especialidade === posto.categoria;
        if (!especialista && c.rotina.paciencia > config.pacienciaSeg / 2) continue;
        const passos = distancia(v, esperaAbordagem(c)?c:posto, c.tile);
        if (passos != null) opcoes.push({ c, v, especialista, passos });
      }
    }

    // A faixa parte do mínimo elegível, evitando encadear 20%, 30% e 40%.
    // Empates exatos mantêm a ordem estável dos clientes e da equipe ativa.
    while (opcoes.length) {
      const minima = Math.min(...opcoes.map(o => o.c.rotina.paciencia));
      const faixa = opcoes.filter(o => o.c.rotina.paciencia <= minima + config.pacienciaSeg / 10 + 1e-9);
      const melhores = new Map();
      for (const o of faixa) {
        const atual = melhores.get(o.c);
        if (!atual || (o.especialista && !atual.especialista) ||
            (o.especialista === atual.especialista && o.passos < atual.passos)) melhores.set(o.c, o);
      }
      const { c, v } = [...melhores.values()].sort((a, b) =>
        b.c.rotina.esperaSeg - a.c.rotina.esperaSeg || a.passos - b.passos)[0];
      c.rotina.vendedorId = v.contratadoId;
      for (let i = opcoes.length - 1; i >= 0; i--)
        if (opcoes[i].c === c || opcoes[i].v === v) opcoes.splice(i, 1);
    }
  }

  // Só o par já reservado e adjacente pode iniciar a conversa.
  function marcarAtendimento(id, vendedorId) {
    const c = refs().find(x => x.clienteId === id);
    if (turnoTeste && turnoTeste!=='aberto')return false;
    if (!c || c.rotina.vendedorId !== vendedorId || !noPonto(c) || c.estadoCliente !== 'aguardando_atendimento') return false;
    const v = vendedores().find(o => o.contratadoId === vendedorId && o.funcao === 'vendedor');
    if (!v || v.proximo || distanciaGrade(v, c) !== 1 || (posicoes&&!posicoes.conversar(c,v))) return false;
    const posto = postos.obter(c.rotina.postoId);
    if (!posto) return false;
    if (comercio && comercio.comercial(posto.objetoId)) { // 3.10: reserva 1 unidade ao iniciar a negociação; sem unidade, não negocia
      const res = comercio.reservar(c.clienteId, posto.objetoId);
      if (!res?.ok) { evitar(c, posto.postoId); liberarPosto(c); em(c, 'procurando'); return false; }
    }
    movimento.parar(c.contratadoId);
    em(c, 'sendo_atendido');
    c.rotina.tileVendedor={...v.tile,pav:v.pavimento};
    c.rotina.negociacao = iniciarNegociacao(c.tipo ?? 'simples', v.atributos, v.especialidade !== posto.categoria, c.rotina.chanceSegunda, c.rotina.chanceSegunda == null ? modificadorVenda(v.contratadoId) : 0, c.rotina.chanceSegunda == null ? (c.grupo?.influencia ?? 0) : 0);
    c.rotina.negociacao.fatorSetorista = fatorNegociacao(v); // [19/12] D-704
    aoAtendimentoIniciado(v.contratadoId);
    return true;
  }

  const chamar = (modo='automatico') => {
    if(turnoTeste && turnoTeste!=='aberto')return {ok:false,motivo:'Turno TESTE encerrado; aguarde o próximo início'};
    if(!MODOS_ENTRADA_TESTE.includes(modo))return {ok:false,motivo:'Comportamento TESTE inválido'};
    const r=clientes.criar();
    if(r.ok)definirComportamentoEntrada(refs().find(c=>c.clienteId===r.clienteId),modo,rngComportamento);
    return r;
  };
  function iniciarTurnoTeste(){turnoTeste='aberto';encerramentos=[];}
  function encerrarTurnoTeste(){
    if(turnoTeste==='encerrando'||turnoTeste==='organizando')return;
    turnoTeste='encerrando';auto=false;acum=0;
    for(const c of refs()){
      if(c.estadoCliente==='saindo')continue;
      const anterior=c.estadoCliente;
      const atendido=['sendo_atendido','conversa_inicial','acompanhando_produto','no_caixa'].includes(anterior);
      const evento={clienteId:c.clienteId,motivo:'fim_expediente',estadoAnterior:anterior,
        reacao:atendido?'triste':'neutra',reputacaoPontos:atendido?-.1:0,
        reputacaoAplicada:false,dependencia:'Sistema de reputação não integrado'};
      encerramentos.push(evento);c.rotina.encerramento={...evento};
      caixas?.retirarCliente(c.clienteId);
      iniciarSaida(c);
    }
    aproximar(); // libera vendedores e fator de aproximação pelo mecanismo existente.
  }
  function organizarTurnoTeste(){turnoTeste='organizando';}
  function liberarTurnoTeste(){turnoTeste=null;}
  const resumo = () => refs().map(c => ({ clienteId: c.clienteId, tipo: c.tipo, estado: c.estadoCliente, comportamento:c.rotina.comportamentoTeste??null,origemComportamento:c.rotina.origemComportamento??null,produtoDesejado:c.rotina.desejo??null, congelada: !!c.rotina.congelada, vendedorId: c.rotina.vendedorId ?? null, pavimento: c.pavimento, postoId: c.rotina.postoId, paciencia: Math.max(0, Math.round(c.rotina.paciencia)) }));
  return { iniciarTurnoTeste,encerrarTurnoTeste,organizarTurnoTeste,liberarTurnoTeste,encerramentos:()=>encerramentos.map(e=>({...e})), caixas, resultados: () => historico.map(r => ({ ...r })), tick, aproximar, chamar, reavaliar, resumo, indicador, marcarAtendimento, automatico: () => auto, definirAutomatico: v => { auto = !!v; acum = 0; }, saidas: () => saiu,
    tilesEsperando: () => new Set(refs().flatMap(c => [c.rotina.tile && c.rotina.pav ? kp(c.rotina.pav,c.rotina.tile.x,c.rotina.tile.y):null,c.rotina.guiaTile?kp(c.rotina.guiaTile.pav,c.rotina.guiaTile.x,c.rotina.guiaTile.y):null,c.rotina.tileVendedor?kp(c.rotina.tileVendedor.pav,c.rotina.tileVendedor.x,c.rotina.tileVendedor.y):null].filter(Boolean))) };
}
