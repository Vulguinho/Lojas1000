import test from 'node:test';
import assert from 'node:assert/strict';
import {criarExpediente} from '../amostra2/js3d/expediente.js';
import {criarComercio} from '../amostra2/js3d/comercio.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {MARCAS_TESTE} from '../amostra2/dados/contratos-teste.js';
import {criarRecrutamento} from '../amostra2/js3d/recrutamento.js';
import {configComValoresTeste} from '../amostra2/dados/campanhas-testes.js';
import {contratacaoComValoresTeste} from '../amostra2/dados/contratacao-testes.js';

// fluxo falso fiel ao cenário de fluxo: iniciar → executando → (tempo) → pronto_finalizar → finalizar → organizando
function fluxoFalso(comercio) {
  let estado = 'inativo', config = null, tempo = 0;
  return {
    resumo: () => ({estado, tempo, config}),
    podeIniciar: () => estado === 'inativo' || estado === 'organizando',
    iniciar(cfg) { if (!this.podeIniciar()) throw Error('turno em andamento'); config = cfg; estado = 'executando'; tempo = 0; if (!comercio.precisaConfirmar()) comercio.abrirDia(); },
    terminar() { estado = 'pronto_finalizar'; tempo = 210; },
    finalizar() { if (estado !== 'pronto_finalizar') throw Error('ainda não'); if (comercio.diaAberto()) comercio.fecharDia(); estado = 'organizando'; return {ok: true}; },
  };
}
function cena({saldo = 5000000} = {}) {
  const economia = criarEconomia({saldoInicial: saldo});
  const comercio = criarComercio({marcas: MARCAS_TESTE, economia, config: {ativo: true, reputacaoTeste: 2}});
  const rec = criarRecrutamento({economia, config: configComValoresTeste(), contratacao: contratacaoComValoresTeste(), rng: () => 0.5});
  const fluxo = fluxoFalso(comercio);
  const encerrados = [];
  const exp = criarExpediente({fluxo, comercio, recrutamento: () => rec, clientesPorDia: 12, aoEncerrar: e => encerrados.push(e)});
  return {economia, comercio, rec, fluxo, exp, encerrados};
}

test('3.11 expediente: dia 1 exige contratos do mês (D-520); depois abre com 12 compradores', () => {
  const {exp, comercio} = cena();
  const e0 = exp.estado();
  assert.equal(e0.fase, 'fechado'); assert.equal(e0.dia, 1); assert.equal(e0.motivo, 'confirmar_contratos'); assert.equal(e0.podeAbrir, false);
  assert.equal(exp.abrir().ok, false);
  comercio.confirmarMes([]);
  const a = exp.abrir(); assert.equal(a.ok, true); assert.equal(a.dia, 1);
  assert.equal(exp.estado().fase, 'aberto'); assert.equal(exp.estado().clientesPrevistos, 12);
});
test('3.11 expediente: não abre duas vezes nem encerra antes da saída dos clientes', () => {
  const {exp, comercio, fluxo, rec} = cena();
  comercio.confirmarMes([]); exp.abrir();
  assert.equal(exp.abrir().ok, false);
  const r = exp.encerrar(); assert.equal(r.ok, false); assert.equal(r.motivo, 'aguarde');
  assert.equal(rec.estado().dia, 1, 'recrutamento não avança antes do encerramento');
  fluxo.terminar(); assert.equal(exp.estado().fase, 'pronto_para_encerrar');
  const f = exp.encerrar(); assert.equal(f.ok, true); assert.equal(f.relatorio.dia, 1);
  assert.equal(exp.encerrar().ok, false, 'encerrar de novo não faz nada');
});
test('3.11 expediente: dia comercial e calendário da equipe andam juntos por 2 meses; dia 11 exige nova confirmação', () => {
  const {exp, comercio, fluxo, rec} = cena();
  for (let d = 1; d <= 20; d++) {
    if (exp.estado().motivo === 'confirmar_contratos') { assert.ok(d === 1 || d === 11, 'confirmação só no início do mês: dia ' + d); comercio.confirmarMes([]); }
    assert.equal(exp.estado().dia, d);
    assert.equal(exp.abrir().ok, true, 'abre dia ' + d);
    fluxo.terminar(); const f = exp.encerrar();
    assert.equal(f.ok, true); assert.equal(f.relatorio.dia, d);
    assert.equal(comercio.dia(), d); assert.equal(rec.estado().dia, d + 1, 'recrutamento no dia seguinte');
  }
  assert.equal(comercio.relatorios().length, 20);
});
test('3.11 expediente: sem fechamento comercial o calendário da equipe não avança (não se separam)', () => {
  const {comercio, rec} = cena();
  comercio.confirmarMes([]);
  // dia comercial não abre (falha simulada): o turno roda, mas não há relatório
  const f2 = fluxoFalso({precisaConfirmar: () => false, abrirDia: () => ({ok: false}), diaAberto: () => false, fecharDia: () => ({ok: false})});
  const exp2 = criarExpediente({fluxo: f2, comercio, recrutamento: () => rec, clientesPorDia: 12});
  assert.equal(exp2.abrir().ok, true); f2.terminar();
  const r = exp2.encerrar(); assert.equal(r.ok, true); assert.equal(r.relatorio, null);
  assert.equal(rec.estado().dia, 1, 'recrutamento parado junto com o comércio');
});
