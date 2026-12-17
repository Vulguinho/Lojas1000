// Lojas 1000 — M4.3/M4.4: lógica das campanhas de recrutamento e da contratação (SEM interface).
// Estado simples e serializável. O tempo avança dia a dia, processando cada acontecimento na ordem
// (cobrança de fim de mês → expirações → revelações); nada é pulado.
import { CONFIG_OFICIAL } from '../dados/campanhas-recrutamento.js';
import { criarGeradorCartas } from './gerador-cartas.js';
import { CONTRATACAO_OFICIAL } from '../dados/contratacao.js';
import * as ctr from './contratacao.js';
import * as eq from './equipe-ativa.js';
import { EQUIPE_ATIVA_CONFIG } from '../dados/equipe-ativa.js';
import { EQUIPE_INICIAL_CONFIG, OPERADORA_INICIAL_APRESENTACAO } from '../dados/equipe-inicial.js';
import { ATRIBUTOS_CARTA } from '../dados/cartas-funcionarios.js';

const erro = (msg, extra = {}) => Object.assign(new Error(msg), extra);
export const novoEstado = () => ({ dia: 1, campanhas: [], candidatos: [], livro: [], programadas: [], seqCampanha: 0, contratados: [], seqContratado: 0, equipe: [], equipeInicialConcedida: false });
const completar = e => {
  const st=Object.assign(novoEstado(),e);
  const antigos=new Set(st.contratados.filter(h=>h.funcao==='operadora_caixa').map(h=>h.contratadoId));
  st.contratados=st.contratados.filter(h=>!antigos.has(h.contratadoId));
  st.equipe=st.equipe.filter(id=>!antigos.has(id));
  return st;
}; // aceita estados salvos antes da M4.4

export function criarRecrutamento({ economia = null, aoFecharMes = () => {}, config = CONFIG_OFICIAL, pesos = null, rng = Math.random, personagens = undefined, estado = null, contratacao = CONTRATACAO_OFICIAL, equipeConfig = EQUIPE_ATIVA_CONFIG, equipeInicialConfig = EQUIPE_INICIAL_CONFIG } = {}) {
  let humorAleatorio = false; // 3.4 (TESTE, opt-in): Humor individual 1–10 nas cartas geradas
  let st = estado ? completar(structuredClone(estado)) : novoEstado();
  if(economia)st.financeiroId=economia.novoContexto(st.financeiroId);
  const chave = id => 'recr-'+st.financeiroId+'-'+id;
  const centavos = valor => {
    if(!Number.isFinite(valor) || valor<0 || !Number.isSafeInteger(Math.round(valor*100)) ||
       Math.abs(valor*100-Math.round(valor*100))>1e-6)throw erro('Valor financeiro inválido');
    return Math.round(valor*100);
  };
  const pagar = (id, origem, valor) => {
    const r=economia.registrar({id:chave(id),origem,centavos:centavos(valor),tipo:'despesa'});
    if(!r.ok)throw erro(r.motivo);
  };
  const dpm = config.diasPorMes;
  const mesDe = d => Math.floor((d - 1) / dpm) + 1;
  const fimDeMes = d => d % dpm === 0;
  const geradorDe = (prefixoId, modalidade, pesosCampanha=pesos, humor=humorAleatorio) => criarGeradorCartas({ rng, pesos:pesosCampanha, prefixoId, humorAleatorio: humor, ...(personagens ? { personagens } : {}) });

  function iniciarCampanha(modalidade) {
    const m = config.modalidades[modalidade];
    if (!m) throw erro('modalidade desconhecida: ' + modalidade);
    const faltam = [m.custo == null && 'custo', m.diasParaRevelar == null && 'prazo para revelar', config.validadeOfertaDias == null && 'validade das ofertas'].filter(Boolean);
    if (faltam.length) throw erro(`${m.rotulo}: A definir (${faltam.join(', ')})`);
    if (!Number.isInteger(m.diasParaRevelar) || m.diasParaRevelar < 1) throw erro(`${m.rotulo}: prazo inválido`);
    const ativas = st.campanhas.filter(c => c.estado === 'andamento');
    if (ativas.length >= config.maxEmAndamento) throw erro(`Já há uma campanha em andamento (${config.modalidades[ativas[0].modalidade].rotulo}, revela no dia ${ativas[0].diaRevelacao})`);
    const mes = mesDe(st.dia);
    if (m.limitePorMes != null && st.campanhas.filter(c => c.modalidade === modalidade && mesDe(c.diaInicio) === mes).length >= m.limitePorMes)
      throw erro(`${m.rotulo}: limite de ${m.limitePorMes} por mês já atingido no mês ${mes}`);
    geradorDe('x', modalidade).validarModalidade(modalidade); // recusa se alguma probabilidade for "A definir"
    // Todas as validações de campanha e geração antecedem qualquer cobrança.
    const financeiroTeste=!!config.teste;
    const idCampanha=st.seqCampanha+1;
    if(economia && !financeiroTeste) {
      if(m.pagamento==='imediato')pagar('campanha-'+idCampanha,'campanha-'+modalidade,m.custo);
      else economia.programarDespesa({id:chave('campanha-'+idCampanha),origem:'campanha-'+modalidade,centavos:centavos(m.custo),mes});
    }
    const c = { regrasGeracao:{humorAleatorio,pesos:structuredClone(pesos),validadeOfertaDias:config.validadeOfertaDias}, financeiroTeste, id: ++st.seqCampanha, modalidade, diaInicio: st.dia, diaRevelacao: st.dia + m.diasParaRevelar, estado: 'andamento', custo: m.custo, pagamento: m.pagamento };
    st.campanhas.push(c);
    if (m.pagamento === 'imediato') st.livro.push({ tipo: 'debito', origem: 'imediato', campanhaId: c.id, valor: m.custo, dia: st.dia, mes, descricao: `${m.rotulo} (pago ao iniciar)` });
    else st.programadas.push({ campanhaId: c.id, valor: m.custo, mesCobranca: mes, paga: false, financeiroTeste, financeiroId:chave('campanha-'+c.id), descricao: `${m.rotulo} (cobrada no fechamento do mês ${mes})` });
    return structuredClone(c);
  }

  function avancarDia() {
    const ev = [];
    if (fimDeMes(st.dia)) { // fechamento do mês que acaba de terminar
      const mes = mesDe(st.dia);
      for (const p of st.programadas.filter(x => !x.paga && x.mesCobranca <= mes)) {
        if(economia && p.financeiroTeste!==true) {
          // Dados antigos sem origem oficial comprovada não geram cobrança.
          const origem=st.campanhas.find(c=>c.id===p.campanhaId);
          if(origem?.financeiroTeste===false) {
            economia.cobrarObrigacoes(mes);
            const o=economia.estado().obrigacoes.find(o=>o.id===p.financeiroId);
            if(o?.estado!=='paga') {p.pendenteSaldo=true;continue;}
          } else {p.pendenteDefinicao=true;continue;}
        }
        p.paga = true;
        st.livro.push({ tipo: 'debito', origem: 'fechamento', campanhaId: p.campanhaId, valor: p.valor, dia: st.dia, mes, descricao: p.descricao });
        ev.push({ tipo: 'cobranca', dia: st.dia, mes, campanhaId: p.campanhaId, valor: p.valor });
      }
      aoFecharMes(mes);
      if(economia) {
        for(const h of st.contratados.filter(h=>h.funcao!=='operadora_caixa')) {
          // Salário cadastrado aprovado; não converte salário fictício da Lendária.
          const oficial=CONTRATACAO_OFICIAL.salarioPorRaridade[h.raridade];
          // D-661: a equipe inicial paga o salário de D-382 (R$ 300), cadastrado na contratação gratuita
          if(h.salario==null || (!h.inicial && (oficial==null || h.salario!==oficial)))continue;
          economia.programarDespesa({id:chave('salario-'+h.contratadoId+'-mes-'+mes),
            origem:'salario-vendedor',centavos:centavos(h.salario),mes});
        }
        economia.cobrarObrigacoes(mes);
      }
      ev.push(...ctr.lancarFolha(st, mes)); // salários de quem está contratado
    }
    st.dia++;
    for (const c of st.candidatos.filter(x => x.expiraEmDia <= st.dia)) ev.push({ tipo: 'expiracao', dia: st.dia, candidatoId: c.candidatoId, campanhaId: c.campanhaId });
    st.candidatos = st.candidatos.filter(x => x.expiraEmDia > st.dia);
    for (const c of st.campanhas.filter(x => x.estado === 'andamento' && x.diaRevelacao <= st.dia)) {
      const lote = geradorDe(`cand-c${c.id}`, c.modalidade,c.regrasGeracao ? c.regrasGeracao.pesos : pesos, !!c.regrasGeracao?.humorAleatorio).gerarLote(c.modalidade, config.candidatosPorCampanha);
      for (const carta of lote) st.candidatos.push({ candidatoId: carta.cartaId, campanhaId: c.id, modalidade: c.modalidade, carta, reveladoEmDia: st.dia, expiraEmDia: st.dia + (c.regrasGeracao?.validadeOfertaDias ?? config.validadeOfertaDias) });
      c.estado = 'concluida'; c.diaConcluida = st.dia;
      ev.push({ tipo: 'revelacao', dia: st.dia, campanhaId: c.id, modalidade: c.modalidade, candidatos: lote.map(x => x.cartaId) });
    }
    return ev;
  }
  function avancarDias(n) { const ev = []; for (let i = 0; i < n; i++) ev.push(...avancarDia()); return ev; }
  const avancarMes = () => avancarDias(dpm - ((st.dia - 1) % dpm)); // até o 1º dia do mês seguinte

  // Só simulação: devolve a carta e uma CÓPIA do estado sem o candidato. Não altera o estado real (sem contratação).
  function simularRetiradaIsolada(candidatoId) {
    const cand = st.candidatos.find(c => c.candidatoId === candidatoId);
    if (!cand) throw erro('candidato inexistente: ' + candidatoId);
    const copia = structuredClone(st); copia.candidatos = copia.candidatos.filter(c => c.candidatoId !== candidatoId);
    return { carta: structuredClone(cand.carta), estadoSimulado: copia };
  }

  // M4.4: contratação (a lista de contratados é separada da futura Equipe Ativa)
  const contratar = candidatoId => {
    const {taxa}=ctr.validarContratacao(st,candidatoId,contratacao);
    if(economia && !contratacao.teste)pagar('contratacao-'+candidatoId,'contratacao-vendedor',taxa);
    const h=ctr.contratar(st,candidatoId,contratacao,mesDe);
    const registro=st.contratados.find(c=>c.contratadoId===h.contratadoId);
    registro.financeiroTeste=!!contratacao.teste;
    return structuredClone(registro);
  };
  const dispensar = contratadoId => structuredClone(ctr.dispensar(st, contratadoId));

  // M4.5: Equipe Ativa = referências a contratados (contratar não escala automaticamente)
  const escalar = id => eq.escalar(st, id, equipeConfig, contratacao);
  const retirar = id => eq.retirar(st, id);

  // D-648/D-661: equipe inicial com contratação gratuita (sem taxa), uma única vez por partida (flag serializada); salário normal de R$ 300/mês (D-382).
  // Idempotente: chamadas seguintes (inclusive após restaurar/serializar) não criam nada. Devolve {criou, contratados}.
  function concederEquipeInicial() {
    const iniciais = () => st.contratados.filter(h => h.inicial).map(h => structuredClone(h));
    if (st.equipeInicialConcedida || st.contratados.some(h => h.inicial)) { st.equipeInicialConcedida = true; return { criou: false, contratados: iniciais() }; }
    const cfgI = equipeInicialConfig;
    const gerador = criarGeradorCartas({ rng, prefixoId: 'ini', modalidades: { inicial: { rotulo: 'Equipe inicial', pesos: { [cfgI.raridade]: 1 } } }, ...(personagens ? { personagens } : {}) });
    const usados = new Set(st.contratados.map(h => h.personagemId));
    const novos = [];
    for (let i = 0; i < cfgI.vendedores; i++) {
      let carta = gerador.gerarCandidato('inicial');
      for (let t = 0; t < 60 && usados.has(carta.personagemId); t++) carta = gerador.gerarCandidato('inicial'); // personagens diferentes (regra de repetidos)
      const ids = ATRIBUTOS_CARTA.map(a => a.id), maior = ids[Math.floor(rng() * ids.length)];
      carta.atributos = Object.fromEntries(ids.map(id => [id, id === maior ? 2 : 1])); // 2-1-1-1 (D-251)
      carta.origem = 'equipe-inicial'; delete carta.modalidade;
      usados.add(carta.personagemId);
      novos.push(ctr.registrarInicial(st, carta, undefined, cfgI.salario));
    }
    for (const h of novos) { try { eq.escalar(st, h.contratadoId, equipeConfig, contratacao); } catch { /* fica contratado, sem escala */ } }
    st.equipeInicialConcedida = true;
    return { criou: true, contratados: iniciais() };
  }
  // Exibição (sem efeito): as 4 cartas prontas — 3 vendedores iniciais + operadora do 1º caixa (D-503).
  const apresentacaoEquipeInicial = () => [
    ...st.contratados.filter(h => h.inicial).map(h => ({ tipo: 'vendedor', contratadoId: h.contratadoId, carta: structuredClone(h.carta), taxa: 0, salario: h.salario })),
    { tipo: 'operadora', ...structuredClone(OPERADORA_INICIAL_APRESENTACAO), taxa: 0, salario: equipeInicialConfig.operadoraSalario },
  ];

  return {
    concederEquipeInicial, apresentacaoEquipeInicial, equipeInicialConcedida: () => st.equipeInicialConcedida === true,
    escalar, retirar, resumoEquipe: () => eq.resumoEquipe(st),
    contratar, dispensar, contratacao: () => contratacao,
    definirHumorAleatorio: v => { humorAleatorio = !!v; }, humorAleatorio: () => humorAleatorio,
    iniciarCampanha, avancarDia, avancarDias, avancarMes, simularRetiradaIsolada,
    estado: () => structuredClone(st), serializar: () => JSON.stringify(st), restaurar: json => { st = completar(JSON.parse(json));if(economia)st.financeiroId=economia.novoContexto(st.financeiroId); },
    mes: () => mesDe(st.dia), diaDoMes: () => ((st.dia - 1) % dpm) + 1, config: () => config,
  };
}
