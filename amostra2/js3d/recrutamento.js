// Lojas 1000 — M4.3/M4.4: lógica das campanhas de recrutamento e da contratação (SEM interface).
// Estado simples e serializável. O tempo avança dia a dia, processando cada acontecimento na ordem
// (cobrança de fim de mês → expirações → revelações); nada é pulado.
import { CONFIG_OFICIAL } from '../dados/campanhas-recrutamento.js';
import { criarGeradorCartas } from './gerador-cartas.js';
import { CONTRATACAO_OFICIAL } from '../dados/contratacao.js';
import * as ctr from './contratacao.js';
import * as eq from './equipe-ativa.js';
import { EQUIPE_ATIVA_CONFIG } from '../dados/equipe-ativa.js';

// D-383/D-385. Carta provisória usando um personagem de teste existente.
// Agilidade 1 é TESTE até a definição do atributo inicial.
export const operadoraInicial = () => ({
  contratadoId:'operadora-inicial', personagemId:'ex-pers-001', funcao:'operadora_caixa',
  raridade:'simples', contratadoEmDia:1, taxa:0, salario:300,
  carta:{cartaId:'caixa-inicial',personagemId:'ex-pers-001',funcao:'operadora_caixa',
    raridade:'simples',especialidade:null,atributos:{agilidade:1},exemploDeTeste:true}
});
const erro = (msg, extra = {}) => Object.assign(new Error(msg), extra);
export const novoEstado = () => ({ dia: 1, campanhas: [], candidatos: [], livro: [], programadas: [], seqCampanha: 0, contratados: [], seqContratado: 0, equipe: [] });
const completar = e => Object.assign(novoEstado(), e); // aceita estados salvos antes da M4.4

export function criarRecrutamento({ config = CONFIG_OFICIAL, pesos = null, rng = Math.random, personagens = undefined, estado = null, contratacao = CONTRATACAO_OFICIAL, equipeConfig = EQUIPE_ATIVA_CONFIG } = {}) {
  let st = estado ? completar(structuredClone(estado)) : novoEstado();
  const dpm = config.diasPorMes;
  const mesDe = d => Math.floor((d - 1) / dpm) + 1;
  const fimDeMes = d => d % dpm === 0;
  const geradorDe = (prefixoId, modalidade) => criarGeradorCartas({ rng, pesos, prefixoId, ...(personagens ? { personagens } : {}) });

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
    const c = { id: ++st.seqCampanha, modalidade, diaInicio: st.dia, diaRevelacao: st.dia + m.diasParaRevelar, estado: 'andamento', custo: m.custo, pagamento: m.pagamento };
    st.campanhas.push(c);
    if (m.pagamento === 'imediato') st.livro.push({ tipo: 'debito', origem: 'imediato', campanhaId: c.id, valor: m.custo, dia: st.dia, mes, descricao: `${m.rotulo} (pago ao iniciar)` });
    else st.programadas.push({ campanhaId: c.id, valor: m.custo, mesCobranca: mes, paga: false, descricao: `${m.rotulo} (cobrada no fechamento do mês ${mes})` });
    return structuredClone(c);
  }

  function avancarDia() {
    const ev = [];
    if (fimDeMes(st.dia)) { // fechamento do mês que acaba de terminar
      const mes = mesDe(st.dia);
      for (const p of st.programadas.filter(x => !x.paga && x.mesCobranca <= mes)) {
        p.paga = true;
        st.livro.push({ tipo: 'debito', origem: 'fechamento', campanhaId: p.campanhaId, valor: p.valor, dia: st.dia, mes, descricao: p.descricao });
        ev.push({ tipo: 'cobranca', dia: st.dia, mes, campanhaId: p.campanhaId, valor: p.valor });
      }
      ev.push(...ctr.lancarFolha(st, mes)); // salários de quem está contratado
    }
    st.dia++;
    for (const c of st.candidatos.filter(x => x.expiraEmDia <= st.dia)) ev.push({ tipo: 'expiracao', dia: st.dia, candidatoId: c.candidatoId, campanhaId: c.campanhaId });
    st.candidatos = st.candidatos.filter(x => x.expiraEmDia > st.dia);
    for (const c of st.campanhas.filter(x => x.estado === 'andamento' && x.diaRevelacao <= st.dia)) {
      const lote = geradorDe(`cand-c${c.id}`, c.modalidade).gerarLote(c.modalidade, config.candidatosPorCampanha);
      for (const carta of lote) st.candidatos.push({ candidatoId: carta.cartaId, campanhaId: c.id, modalidade: c.modalidade, carta, reveladoEmDia: st.dia, expiraEmDia: st.dia + config.validadeOfertaDias });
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
  const contratar = candidatoId => ctr.contratar(st, candidatoId, contratacao, mesDe);
  const dispensar = contratadoId => structuredClone(ctr.dispensar(st, contratadoId));

  // M4.5: Equipe Ativa = referências a contratados (contratar não escala automaticamente)
  const escalar = id => eq.escalar(st, id, equipeConfig, contratacao);
  const retirar = id => eq.retirar(st, id);

  return {
    escalar, retirar, resumoEquipe: () => eq.resumoEquipe(st),
    contratar, dispensar, contratacao: () => contratacao,
    iniciarCampanha, avancarDia, avancarDias, avancarMes, simularRetiradaIsolada,
    estado: () => structuredClone(st), serializar: () => JSON.stringify(st), restaurar: json => { st = completar(JSON.parse(json)); },
    mes: () => mesDe(st.dia), diaDoMes: () => ((st.dia - 1) % dpm) + 1, config: () => config,
  };
}
