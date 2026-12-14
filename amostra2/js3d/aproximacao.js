import {velocidadeAtendimento} from './velocidade-atendimento.js';
// D-484. A reserva pertence ao cliente. O vendedor só guarda a fase da rotina.
export function distanciaGrade(v, c) {
  if (v.transito || c.transito || v.pavimento !== c.pavimento) return Infinity;
  return Math.abs(v.tile.x - c.tile.x) + Math.abs(v.tile.y - c.tile.y);
}

export function criarAproximacao({ movimento, distancia, vendedores, refs, marcarAtendimento, alternativo, perderVendedor, posicaoLivre, aoSemPosicao }) {
  // Tentar as quatro faces pelo A* normal, inclusive a ligação entre pisos.
  function ordenar(v, c) {
    let melhor = null;
    for (const [dx, dy] of [[1,0], [-1,0], [0,1], [0,-1]]) {
      const destino = { x: c.tile.x + dx, y: c.tile.y + dy, pav: c.pavimento };
      if(posicaoLivre&&!posicaoLivre(c,v,destino))continue;
      const passos = distancia(v, c, destino);
      if (passos != null && (!melhor || passos < melhor.passos)) melhor = { destino, passos };
    }
    if(!melhor || !movimento.ordenar(v.contratadoId,melhor.destino).ok)return false;
    c.rotina.tileVendedor={...melhor.destino};return true;
  }

  function liberar(v) {
    velocidadeAtendimento(v,false);
    movimento.parar(v.contratadoId);
    delete v.atendimento;
    v.fixo = false;
  }

  return function aproximar() {
    const equipe = vendedores();
    const ocupados = new Set();
    for (const c of refs()) {
      const r = c.rotina;
      r.congelada = false;
      if (r.vendedorId == null) continue;
      const v = equipe.find(o => o.contratadoId === r.vendedorId && o.funcao === 'vendedor');
      if (!v) {
        delete r.vendedorId;delete r.tileVendedor;
        delete r.negociacao;
        if(!perderVendedor?.(c))c.estadoCliente = 'aguardando_atendimento';
        continue;
      }
      ocupados.add(v);
      v.fixo = true;
      if(alternativo?.(c,v))continue;
      const d = distanciaGrade(v, c);
      if (d === 1 && !v.proximo && !c.proximo && !c.ordem) {
        if (c.estadoCliente === 'sendo_atendido' || marcarAtendimento(c.clienteId, v.contratadoId)) {
          if (v.ordem) movimento.parar(v.contratadoId);
          v.atendimento = 'atendendo';
          velocidadeAtendimento(v,false);
          r.congelada = true;
          continue;
        }
      }
      // Uma obra pode realocar um dos participantes.
      if (c.estadoCliente === 'sendo_atendido') {
        delete r.negociacao;
        c.estadoCliente = 'aguardando_atendimento';
      }
      const alvo = v.ordem?.destino;
      const emRota = v.atendimento === 'aproximando' && alvo && alvo.pav === c.pavimento &&
        Math.abs(alvo.x - c.tile.x) + Math.abs(alvo.y - c.tile.y) === 1;
      if (!emRota) {
        // O movimento já tenta recalcular o caminho bloqueado. Se perdeu
        // a ordem, testar também as demais faces antes de liberar a dupla.
        if (!ordenar(v, c)) {
          liberar(v);
          delete r.vendedorId;delete r.tileVendedor;
          (r.falhas ??= new Set()).add(v.contratadoId);
          aoSemPosicao?.(c);continue;
        }
        v.atendimento = 'aproximando';
      }
      velocidadeAtendimento(v,true);
      r.congelada = d <= 2;
    }
    for (const v of equipe) if (v.atendimento && !ocupados.has(v)) liberar(v);
  };
}
