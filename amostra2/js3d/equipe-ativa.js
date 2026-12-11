// Lojas 1000 — M4.5: regras PURAS da Equipe Ativa (sem interface, sem atendimento/venda/estamina).
// Opera sobre o estado de recrutamento.js: `st.equipe` = lista de contratadoId (referências).
import { EQUIPE_ATIVA_CONFIG } from '../dados/equipe-ativa.js';
import { CONTRATACAO_OFICIAL } from '../dados/contratacao.js';
import { repetidoPermitido } from './contratacao.js';

const erro = msg => new Error(msg);

export function escalar(st, contratadoId, cfg = EQUIPE_ATIVA_CONFIG, cfgContr = CONTRATACAO_OFICIAL) {
  const h = st.contratados.find(c => c.contratadoId === contratadoId);
  if (!h) throw erro('Contratado inexistente: ' + contratadoId);
  if (st.equipe.includes(contratadoId)) throw erro('Já está na Equipe Ativa: ' + contratadoId);
  if (cfg.limiteProprio != null && st.equipe.length >= cfg.limiteProprio) throw erro(`Sem vaga na Equipe Ativa (limite ${cfg.limiteProprio})`);
  for (const id of st.equipe) {
    const o = st.contratados.find(c => c.contratadoId === id);
    if (o && o.personagemId === h.personagemId && !repetidoPermitido(o.raridade, h.raridade, cfgContr.excecaoRepetido))
      throw erro('Personagem repetido na Equipe Ativa (só Épica + Lendária podem coexistir)');
  }
  st.equipe.push(contratadoId);
}

export function retirar(st, contratadoId) {
  const i = st.equipe.indexOf(contratadoId);
  if (i < 0) throw erro('Não está na Equipe Ativa: ' + contratadoId);
  st.equipe.splice(i, 1);
}

// Composição por especialidade (só exibição; sem cotas nem efeitos).
export function resumoEquipe(st) {
  const r = { total: st.equipe.length, geral: 0, portatil: 0 };
  for (const id of st.equipe) { const h = st.contratados.find(c => c.contratadoId === id); if (h) r[h.carta.especialidade]++; }
  return r;
}
