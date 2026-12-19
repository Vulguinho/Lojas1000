// Lojas 1000 — Etapa 3.11: EXPEDIENTE do jogador. Une o turno de 210 s (cenário de fluxo existente), o dia comercial
// (contratos/estoque/relatório) e o calendário da equipe (campanhas/salários) num único "dia". Não cria relógio próprio:
// abrir = iniciar o turno do dia seguinte; encerrar = finalizar o turno depois da saída dos clientes, fechar o dia
// comercial e avançar o calendário do recrutamento. O mês tem 10 dias (D-211); o dia 1 exige os contratos do mês (D-520).
export function criarExpediente({ fluxo, comercio, recrutamento = () => null, clientesPorDia, planejarDia = null, diasPorMes = 10, aoEncerrar = () => {} }) {
  const fase = () => {
    const e = fluxo.resumo().estado;
    if (e === 'executando' || e === 'pausado') return 'aberto';
    if (e === 'encerrando') return 'encerrando';
    if (e === 'pronto_finalizar') return 'pronto_para_encerrar';
    return 'fechado';
  };
  function estado() {
    const f = fase(), r = fluxo.resumo(), aberto = f !== 'fechado';
    const dia = aberto ? Math.max(1, comercio.dia()) : comercio.proximoDia();
    const precisa = !aberto && comercio.precisaConfirmar();
    const podeAbrir = f === 'fechado' && !precisa && fluxo.podeIniciar();
    return {
      fase: f, dia, mes: Math.ceil(dia / diasPorMes), diaDoMes: ((dia - 1) % diasPorMes) + 1, diasPorMes,
      tempoSeg: aberto ? Math.min(r.tempo ?? 0, r.duracao ?? 270) : 0, duracaoSeg: r.duracao ?? 270,
      faseTurno: aberto ? (r.faseTurno ?? 'aberta') : null, pausado: f === 'aberto' && r.estado === 'pausado', velocidade: r.velocidade ?? 1,
      clientesPrevistos: aberto ? (r.config?.total ?? clientesPorDia) : clientesPorDia,
      podeAbrir, motivo: precisa ? 'confirmar_contratos' : null,
      mensagem: precisa ? 'Confirme os contratos do mês ' + Math.ceil(dia / diasPorMes) + ' em Marcas para abrir a loja.'
        : f === 'aberto' ? (r.faseTurno === 'preparacao' ? 'Preparação: organize a loja.' : 'Loja aberta.') : f === 'encerrando' ? 'Fim do expediente: aguardando a saída dos clientes.'
        : f === 'pronto_para_encerrar' ? 'Todos os clientes saíram. Encerre o dia.' : 'Loja fechada.',
    };
  }
  function abrir() {
    const e = estado();
    if (e.fase !== 'fechado') return { ok: false, motivo: 'ja_aberto', mensagem: 'O expediente já está em andamento.' };
    if (e.motivo) return { ok: false, motivo: e.motivo, mensagem: e.mensagem };
    try { const plano = planejarDia?.(e.dia) ?? null; fluxo.iniciar({ total: plano?.total ?? clientesPorDia, modo: 'ondas', semente: e.dia, velocidade: 1, pesos: plano?.perfil.pesos ?? null, plano }); }
    catch (er) { return { ok: false, motivo: 'erro', mensagem: er.message }; }
    return { ok: true, dia: e.dia };
  }
  function encerrar() {
    if (fase() !== 'pronto_para_encerrar') return { ok: false, motivo: 'aguarde', mensagem: estado().mensagem };
    const antes = comercio.relatorios().length;
    let fechamento;
    try { fechamento = fluxo.finalizar(); } catch (er) { return { ok: false, motivo: 'erro', mensagem: er.message }; }
    const rels = comercio.relatorios(), relatorio = rels.length > antes ? rels.at(-1) : null;
    const rec = recrutamento();
    let eventos = [];
    if (rec && relatorio) eventos = rec.avancarDia(); // só quando o dia comercial fechou: os dois calendários avançam juntos
    aoEncerrar({ relatorio, fechamento, eventos });
    return { ok: true, relatorio, eventos };
  }
  // [3.13] controles do relógio do turno (pausa e 2×) e fechamento automático aos 270 s
  const alternarPausa = () => { if (fase() === 'aberto') fluxo.alternarPausa(); return estado().pausado; };
  const alternarVelocidade = () => fluxo.alternarVelocidade ? fluxo.alternarVelocidade() : 1;
  // leitura leve (por quadro) para o relógio analógico: sem montar o estado completo do expediente
  const tempo = () => { const r = fluxo.tempoAtual?.(); return r ? { tempoSeg: r.tempo, duracaoSeg: r.duracao } : null; };
  const api = { tempo, estado, abrir, encerrar, alternarPausa, alternarVelocidade, autoAtivo: true, autoEncerrar: () => api.autoAtivo && fase() === 'pronto_para_encerrar' ? encerrar() : null };
  return api;
}
