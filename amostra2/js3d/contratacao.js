// Lojas 1000 — M4.4: regras PURAS da contratação de vendedores (sem interface, sem relógio).
// Operam sobre o estado de recrutamento.js. A lista `contratados` é SEPARADA da futura Equipe Ativa.
// O controlador recrutamento.js valida e debita o saldo antes da contratação oficial.
// Este módulo puro mantém os registros legados, também usados nas simulações TESTE.
import { CONTRATACAO_OFICIAL } from '../dados/contratacao.js';

const erro = (msg, extra = {}) => Object.assign(new Error(msg), extra);

// Par permitido do mesmo personagem: exatamente {Épica, Lendária}. Qualquer outra combinação é recusada.
export function repetidoPermitido(raridadeA, raridadeB, excecao = CONTRATACAO_OFICIAL.excecaoRepetido) {
  return raridadeA !== raridadeB && excecao.includes(raridadeA) && excecao.includes(raridadeB);
}

// Valida a contratação do candidato. Devolve { cand, taxa, salario } ou lança erro (ordem: oferta → vaga → repetido → valores).
export function validarContratacao(st, candidatoId, cfg = CONTRATACAO_OFICIAL) {
  const cand = st.candidatos.find(c => c.candidatoId === candidatoId);
  if (!cand) throw erro('Oferta indisponível (inexistente ou expirada): ' + candidatoId);
  const carta = cand.carta;
  if (st.contratados.filter(h=>h.funcao!=='operadora_caixa').length >= cfg.limiteVendedores) throw erro(`Sem vaga: limite de ${cfg.limiteVendedores} vendedores contratados`);
  for (const h of st.contratados) {
    if (h.personagemId === carta.personagemId && !repetidoPermitido(h.raridade, carta.raridade, cfg.excecaoRepetido))
      throw erro(`Personagem repetido: já há ${h.raridade} deste personagem (só Épica + Lendária podem coexistir)`);
  }
  const taxa = cfg.taxaPorRaridade[carta.raridade], salario = cfg.salarioPorRaridade[carta.raridade];
  const faltam = [taxa == null && 'taxa de contratação', salario == null && 'salário'].filter(Boolean);
  if (faltam.length) throw erro(`Contratação ${carta.raridade}: A definir (${faltam.join(', ')})`);
  return { cand, taxa, salario };
}

// Contrata: taxa debitada na hora, candidato sai das ofertas (os demais ficam), vendedor entra em `contratados`.
export function contratar(st, candidatoId, cfg, mesDe) {
  const { cand, taxa, salario } = validarContratacao(st, candidatoId, cfg);
  const c = { contratadoId: `ctr-${++st.seqContratado}`, candidatoId, personagemId: cand.carta.personagemId, raridade: cand.carta.raridade,
    carta: structuredClone(cand.carta), taxa, salario, contratadoEmDia: st.dia };
  st.candidatos = st.candidatos.filter(x => x.candidatoId !== candidatoId);
  st.contratados.push(c);
  st.livro.push({ tipo: 'debito', origem: 'contratacao', contratadoId: c.contratadoId, valor: taxa, dia: st.dia, mes: mesDe(st.dia), descricao: `Taxa de contratação (${cand.carta.cartaId})` });
  return structuredClone(c);
}

// Dispensa de TESTE: libera a vaga, sem multa e sem reembolso. (Demissão automática D-384 fica para depois.)
export function dispensar(st, contratadoId) {
  const i = st.contratados.findIndex(c => c.contratadoId === contratadoId);
  if (i < 0) throw erro('Contratado inexistente: ' + contratadoId);
  const [h] = st.contratados.splice(i, 1);
  st.equipe = st.equipe.filter(id => id !== contratadoId); // dispensado sai da Equipe Ativa
  return h;
}

// D-648/D-661: equipe inicial com contratação gratuita: registra a carta SEM taxa e SEM lançamento na contratação; salário mensal normal.
export function registrarInicial(st, carta, id = `ctr-${++st.seqContratado}`, salario = 300) {
  const c = { contratadoId: id, candidatoId: carta.cartaId, personagemId: carta.personagemId, raridade: carta.raridade,
    carta: structuredClone(carta), taxa: 0, salario, contratadoEmDia: st.dia, inicial: true, financeiroTeste: false };
  st.contratados.push(c);
  return structuredClone(c);
}

// Folha: um lançamento de salário por contratado, integral, no fechamento do mês (1º fechamento após a contratação).
export function lancarFolha(st, mes) {
  return st.contratados.map(c => { // D-661: a equipe inicial também paga salário
    st.livro.push({ tipo: 'debito', origem: 'salario', contratadoId: c.contratadoId, valor: c.salario, dia: st.dia, mes, descricao: `Salário mensal (${c.carta.cartaId})` });
    return { tipo: 'salario', dia: st.dia, mes, contratadoId: c.contratadoId, valor: c.salario };
  });
}
