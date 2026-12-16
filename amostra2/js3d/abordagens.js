// D-514. Executa o comportamento de entrada já escolhido; não realiza sorteios.
import {reservasInteracao} from './posicoes-interacao.js';
import {velocidadeAtendimento} from './velocidade-atendimento.js';
import {distanciaGrade} from './aproximacao.js';
import {kp} from './tiles-andar.js';
export const COMPORTAMENTOS_TESTE=['produto','aguardar','vendedor'];
export const CONVERSA_INICIAL_TESTE_SEG=3.6;
export const iconeProduto=id=>({sofa:'🛋️',cama:'🛏️',celular:'📱',lavadora:'🧺',refrigerador:'🧊',televisor:'📺',cafeteira:'☕',aspirador:'...'}[id] ?? '...');
export const esperaAbordagem=c=>['aguardando_abordagem','procurando_vendedor'].includes(c.estadoCliente);
export const emAbordagem=c=>esperaAbordagem(c)||['conversa_inicial','acompanhando_produto'].includes(c.estadoCliente);
const parado=o=>!o.ordem&&!o.proximo&&!o.transito;
const em=(o,t)=>o.pavimento===t.pav && o.tile.x===t.x && o.tile.y===t.y;
export function criarAbordagens({clientes,movimento,movVendedores,postos,vendedores,tilesVendedores,
    zonaEntrada,afastarDaEntrada,marcarAtendimento,config,selecionarExposicao,posicoes,podeNegociar=()=>true}) {
  const reservados=c=>new Set([...tilesVendedores(),...reservasInteracao(clientes.ocupantesRef(),c)]);
  const rota=(mov,o,t)=>mov.planejarRota(o.pavimento,o.tile,t.pav,t,o);
  function produto(c) {
    return postos.lista().find(p=>p.postoId===c.rotina.postoId && p.produtoId===c.rotina.desejo);
  }
  function iniciar(c,modo) {
    if(modo==='produto')return false;
    const escolha=selecionarExposicao?.(c);
    const p=selecionarExposicao ? postos.obter(escolha?.postoId) : postos.lista().find(p=>p.produtoId && p.acessos.length && (!c.rotina.desejo || p.produtoId===c.rotina.desejo));
    c.rotina.comportamentoTeste=modo;
    c.rotina.desejo??=p?.produtoId ?? null;
    c.rotina.postoId=p?.postoId ?? null;
    c.rotina.pav=c.pavimento;c.rotina.tile={...c.tile};
    c.estadoCliente=modo==='vendedor'?'procurando_vendedor':'aguardando_abordagem';
    c.rotina.esperaSeg=0;
    afastarDaEntrada(c);
    return true;
  }
  function perder(c,v) {
    if(!emAbordagem(c))return false;
    movimento.parar(c.contratadoId);
    if(v){velocidadeAtendimento(v,false);movVendedores.parar(v.contratadoId);delete v.atendimento;v.fixo=false;
      (c.rotina.falhas??=new Set()).add(v.contratadoId);}
    delete c.rotina.vendedorId;delete c.rotina.falaAbordagem;delete c.rotina.guiaTile;delete c.rotina.tileVendedor;
    c.rotina.tile={...c.tile};c.rotina.pav=c.pavimento;
    c.rotina.congelada=false;c.rotina.retentar=config.bloqueioPostoSeg;
    c.rotina.conversaSeg=0;
    c.estadoCliente=c.rotina.comportamentoTeste==='vendedor'?'procurando_vendedor':'aguardando_abordagem';
    return true;
  }
  function destinoProduto(c) {
    if(selecionarExposicao){
      const m=selecionarExposicao(c);if(!m)return false;
      c.rotina.postoId=m.postoId;c.rotina.tile=m.tile;c.rotina.pav=m.pav;c.rotina.guiaTile=m.guiaTile;c.rotina.tileVendedor=m.guiaTile;return true;
    }
    const p=produto(c);if(!p)return false;
    const res=reservados(c);
    for(const a of p.acessos) {
      const alvo={...a,pav:p.pavimento},cam=rota(movimento,c,alvo);
      if(!cam || res.has(kp(alvo.pav,alvo.x,alvo.y)))continue;
      const anterior=cam.length>1?cam[cam.length-2]:{...c.tile,pav:c.pavimento};
      if(anterior.pav!==alvo.pav || res.has(kp(anterior.pav,anterior.x,anterior.y)))continue;
      c.rotina.tile={...a};c.rotina.pav=p.pavimento;c.rotina.guiaTile=anterior;
      return true;
    }
    return false;
  }
  function aproximar(c,v) {
    if(!emAbordagem(c))return false;
    const r=c.rotina;
    r.congelada=distanciaGrade(v,c)<=2;
    if(c.estadoCliente==='conversa_inicial' || c.estadoCliente==='acompanhando_produto'){velocidadeAtendimento(v,false);return true;}
    const busca=r.comportamentoTeste==='vendedor';
    const ator=busca?c:v,alvo=busca?v:c,mov=busca?movimento:movVendedores;
    // Congela a rotina ociosa, sem trocar ou teleportar um passo em curso.
    if(!v.atendimento){movVendedores.parar(v.contratadoId);movimento.parar(c.contratadoId);}
    v.atendimento=busca?'Aguardando abordagem':'aproximando';
    velocidadeAtendimento(v,!busca);
    if(!parado(alvo))return true;
    if(distanciaGrade(v,c)===1 && parado(ator) && (!posicoes||posicoes.conversar(c,v))) {
      velocidadeAtendimento(v,false);c.estadoCliente='conversa_inicial';r.conversaSeg=0;
      v.atendimento='Orientando cliente';return true;
    }
    if(!parado(ator))return true;
    const res=reservados(c);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const t={x:alvo.tile.x+dx,y:alvo.tile.y+dy,pav:alvo.pavimento};
      if(res.has(kp(t.pav,t.x,t.y)))continue;
      if(posicoes&&!posicoes.par(c,v,busca?{...v.tile,pav:v.pavimento}:t,busca?t:{...c.tile,pav:c.pavimento}))continue;
      if(mov.ordenar(ator.contratadoId,t).ok){
       c.rotina.tileVendedor=busca?{...v.tile,pav:v.pavimento}:t;
       if(busca){r.tile={x:t.x,y:t.y};r.pav=t.pav;}return true;
      }
    }
    perder(c,v);return true;
  }
  function tick(c,dt) {
    if(!emAbordagem(c))return false;
    const r=c.rotina,v=vendedores().find(v=>v.contratadoId===r.vendedorId);
    if(!produto(c)) {
      const m=selecionarExposicao?.(c);
      const outro=selecionarExposicao ? postos.obter(m?.postoId) : postos.lista().find(p=>p.produtoId && p.produtoId===r.desejo);
      if(outro){if(v)perder(c,v);r.postoId=outro.postoId;return true;}
      else if(v) {perder(c,v);return true;}
    }
    if(esperaAbordagem(c)) {
      r.esperaSeg=(r.esperaSeg??0)+dt;
      if(!v && parado(c)) {r.tile={...c.tile};r.pav=c.pavimento;afastarDaEntrada(c);}
      if(r.retentar>0 && (r.retentar-=dt)<=0)delete r.falhas;
      return true;
    }
    if(!v){perder(c);return true;}
    if(c.estadoCliente==='conversa_inicial') {
      if(distanciaGrade(v,c)!==1 || !parado(v)||!parado(c)){perder(c,v);return true;}
      r.conversaSeg+=dt;
      r.falaAbordagem=r.conversaSeg<1.2?{simbolo:iconeProduto(r.desejo)}:
        r.conversaSeg<1.8?null:r.conversaSeg<3?{simbolo:'...',vendedor:true}:null;
      if(r.conversaSeg>=CONVERSA_INICIAL_TESTE_SEG) {
        delete r.falaAbordagem;
        if(!destinoProduto(c)){perder(c,v);return true;}
        c.estadoCliente='acompanhando_produto';v.atendimento='Acompanhando cliente';
      }
      return true;
    }
    // Uma etapa coordenada por vez. Ambos usam o A* normal e a escada normal.
    if(!parado(c)||!parado(v))return true;
    const p=produto(c);
    if(!p || p.pavimento!==r.pav || !p.acessos.some(t=>t.x===r.tile.x && t.y===r.tile.y)){
      perder(c,v);return true;
    }
    const alvo={...r.tile,pav:r.pav};
    if(em(c,alvo) && distanciaGrade(v,c)===1) {
      if(!podeNegociar(v)){perder(c,v);return true;} // 3.6: estamina 0 não inicia negociação
      delete r.guiaTile;c.estadoCliente='aguardando_atendimento';
      marcarAtendimento(c.clienteId,v.contratadoId);return true;
    }
    const cam=rota(movimento,c,alvo);
    if(!cam?.length){perder(c,v);return true;}
    const seguir={...c.tile,pav:c.pavimento};
    const res=reservados(c);
    if(cam.length===1 && res.has(kp(seguir.pav,seguir.x,seguir.y))){perder(c,v);return true;}
    if(cam.length===1){r.guiaTile={...seguir};r.tileVendedor={...seguir};}
    const caminhoV=rota(movVendedores,v,seguir);
    if(!caminhoV){perder(c,v);return true;}
    if(caminhoV.length && !movVendedores.ordenar(v.contratadoId,caminhoV[0]).ok){perder(c,v);return true;}
    if(!movimento.ordenar(c.contratadoId,cam[0]).ok){perder(c,v);return true;}
    return true;
  }
  return {iniciar,aproximar,tick,perder,produto};
}
