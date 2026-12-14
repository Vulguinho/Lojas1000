// Controles temporários de validação. Não é o menu de contratação D-506.
import { INTERVALO_CAIXA_TESTE_SEG } from './caixas.js';
export function criarControlesCaixasTeste(raiz, gestao, aoMudar) {
  const painel=document.createElement('details');
  painel.id='caixasTeste';
  painel.style.cssText='position:fixed;right:8px;bottom:95px;z-index:700;background:#f5f1e8;padding:7px;border:1px solid #555;max-width:300px;font:12px sans-serif';
  painel.innerHTML='<summary>Caixas · TESTE</summary><div></div>';
  const corpo=painel.querySelector('div');
  function desenhar(){
    const b=gestao.bonus();
    corpo.replaceChildren();
    const texto=document.createElement('p');
    texto.textContent=b.ativos+' ativos · Agilidade '+Math.round(b.agilidade*100)+'% · Organização '+Math.round(b.organizacao*100)+'% · Intervalo '+(INTERVALO_CAIXA_TESTE_SEG*(1-b.organizacao)).toFixed(2)+' s (TESTE)';
    corpo.append(texto);
    for(const p of gestao.resumo()){
      const linha=document.createElement('p'), botao=document.createElement('button');
      linha.textContent=p.id+' · '+(!p.desbloqueado?'Bloqueado':p.ativo?'Ativo':'Desbloqueado/inativo')+' ';
      botao.textContent=p.desbloqueado?(p.ativo?'Desativar · TESTE':'Ativar · TESTE'):'Liberar · TESTE';
      botao.dataset.caixa=p.id;
      botao.disabled=!p.desbloqueado && gestao.resumo().findIndex(o=>o.id===p.id)>0 &&
        !gestao.resumo()[gestao.resumo().findIndex(o=>o.id===p.id)-1].desbloqueado;
      botao.onclick=()=>{if(p.desbloqueado)gestao.definirAtivo(p.id,!p.ativo);else gestao.desbloquearTeste(p.id);aoMudar();desenhar();};
      linha.append(botao);corpo.append(linha);
    }
  }
  for(const ev of ['pointerdown','pointermove','pointerup','touchstart','touchmove','wheel'])
    painel.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  desenhar();raiz.append(painel);
}
