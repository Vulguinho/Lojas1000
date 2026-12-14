import { distanciaGrade } from './aproximacao.js';

// Nos dois modelos a frente é +Z. A grade usa Y para esse mesmo eixo.
function virar(obj, pessoa, alvo, dt) {
  if (!obj) return;
  const { dx, dy } = pessoa.direcao;
  const andando = pessoa.proximo && (dx || dy);
  let angulo = dx || dy ? Math.atan2(dx, dy) : obj.rotation.y;
  if (alvo) {
    const x = alvo.posicao.x - pessoa.posicao.x;
    const z = alvo.posicao.y - pessoa.posicao.y;
    if (x || z) {
      const olhar = Math.atan2(x, z);
      // Durante a passada, priorizar a caminhada mesmo em um desvio.
      angulo = andando ? angulo + arco(olhar - angulo) * 0.25 : olhar;
    }
  }
  const delta = arco(angulo - obj.rotation.y);
  if (Math.abs(delta) > 1e-6) obj.rotation.y += delta * (1 - Math.exp(-12 * dt));
}

const arco = a => Math.atan2(Math.sin(a), Math.cos(a));

export function orientarPersonagens(equipe, clientes, func3d, cli3d, dt, atendimentosCaixa = []) {
  for (const v of equipe) {
    const vinculo=v.postoFixo && atendimentosCaixa.find(a=>a.operadoraId===v.contratadoId);
    const c = vinculo ? clientes.find(o=>o.clienteId===vinculo.clienteId &&
      o.estadoCliente==='no_caixa' && !o.proximo && !o.transito) :
      v.atendimento && clientes.find(o => o.rotina.vendedorId === v.contratadoId);
    const perto = c && (v.postoFixo ? c.pavimento===v.pavimento : distanciaGrade(v, c) <= 2);
    virar(func3d.objeto(v.contratadoId), v, perto && c, dt);
    if (perto && ['sendo_atendido','conversa_inicial'].includes(c.estadoCliente)) {
      virar(cli3d.objeto(c.clienteId), c, v, dt);
    }
  }
  for (const c of clientes) {
    if(['sendo_atendido','conversa_inicial'].includes(c.estadoCliente)) continue;
    const vinculo=c.estadoCliente === 'no_caixa' && !c.proximo && !c.transito &&
      atendimentosCaixa.find(a=>a.clienteId===c.clienteId);
    const operadora=vinculo && equipe.find(o=>o.contratadoId===vinculo.operadoraId && o.pavimento===c.pavimento);
    virar(cli3d.objeto(c.clienteId), c, operadora || null, dt);
  }
}
