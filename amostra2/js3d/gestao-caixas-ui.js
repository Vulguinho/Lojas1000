import { retanguloProjetado, avaliarToque } from './selecao-tela.js';
import * as THREE from './vendor/three.module.min.js';

export function dadosGestaoCaixas(gestao){
  const postos=gestao.resumo(), desbloqueados=postos.filter(p=>p.desbloqueado).length;
  const ativos=postos.filter(p=>p.desbloqueado && p.ativo).length;
  const proximo=desbloqueados<4 ? desbloqueados+1 : null;
  return {postos,desbloqueados,ativos,proximo,custo:proximo ? [0,1000,2500,5000][proximo-1] : null,
    mensal:ativos*300,mensalApos:proximo ? (ativos+1)*300 : null,bonus:gestao.bonus()};
}

export function criarGestaoCaixasUI({raiz,canvas,cam,grupo,gestao,economia=null,bloqueado,aoMudar,funcionarioNoPonto=()=>null}){
  const fundo=document.createElement('div');
  fundo.id='gestaoCaixas';fundo.hidden=true;
  fundo.style.cssText='position:fixed;inset:0;z-index:1600;background:#0006;display:grid;place-items:center;padding:12px';
  // hidden precisa prevalecer sobre display inline.
  const painel=document.createElement('section');
  painel.setAttribute('role','dialog');painel.setAttribute('aria-modal','true');painel.setAttribute('aria-label','Administração dos caixas');
  painel.style.cssText='background:#f5f1e8;color:#172339;max-height:85dvh;overflow:auto;width:min(420px,100%);padding:16px;border-radius:10px;box-sizing:border-box;font:14px sans-serif';
  fundo.append(painel);raiz.append(fundo);
  let confirmacao=null, mensagem='';
  const moeda=v=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  let pagina='inicio', toque=null, aberto=false, gestoDeAbertura=false;
  const fechar=()=>{confirmacao=null;mensagem='';gestoDeAbertura=false;aberto=false;toque=null;fundo.hidden=true;fundo.style.display='none';};
  function desenhar(){
    const d=dadosGestaoCaixas(gestao);
    painel.innerHTML='<button type="button" data-acao="fechar" style="float:right;min-width:40px;min-height:36px" aria-label="Fechar administração">×</button><h2>Lojas 1000 · Caixas</h2>';
    const botao=(texto,acao,disabled=false)=>{
      const b=document.createElement('button');b.type='button';b.textContent=texto;b.dataset.acao=acao;b.disabled=disabled;
      b.style.cssText='min-height:40px;margin:4px;padding:6px 10px';
      painel.append(b);return b;
    };
    const paragrafo=texto=>{const p=document.createElement('p');p.textContent=texto;painel.append(p);};
    if(economia){paragrafo('Saldo disponível: '+moeda(economia.saldo()));
      paragrafo('Sessão de testes: saldo e caixas reiniciam ao recarregar. Pagamentos sem produto e preço reais não geram receita.');
      paragrafo('Salários no fechamento do mês de 10 dias. Calendário atual: controles de dias das campanhas.');
      if(economia.estado().folhas.some(f=>f.estado==='pendente_saldo'))paragrafo('Salário pendente: saldo insuficiente.');}
    if(mensagem)paragrafo(mensagem);
    if(pagina==='inicio'){botao('Contratar caixas','contratar');botao('Melhorias','melhorias');return;}
    botao('Voltar','inicio');
    if(pagina==='melhorias'){
      paragrafo('Árvore de melhorias · estrutura provisória');
      paragrafo('Bloqueada: faltam definições ou a melhoria anterior. Disponível: requisitos atendidos. Adquirida: aquisição já registrada.');
      for(const caminho of gestao.melhorias.resumo()){
        const h=document.createElement('h3');h.textContent=caminho.nome;painel.append(h);
        paragrafo('Cada nível exigirá a aquisição do anterior neste caminho.');
        if(!caminho.niveis.length){
          const aviso=document.createElement('p');aviso.dataset.estado='bloqueada';
          aviso.textContent='Bloqueada · níveis, preços e efeitos aguardam definição oficial.';painel.append(aviso);
          botao('Compra indisponível','indisponivel',true);
        }
        for(const n of caminho.niveis){
          const item=document.createElement('p');item.dataset.estado=n.estado;
          const nomes={bloqueada:'Bloqueada',disponivel:'Disponível',adquirida:'Adquirida'};
          item.textContent=n.nome+' · '+nomes[n.estado]+'. '+n.motivo; painel.append(item);
          botao(n.estado==='adquirida'?'Adquirida':'Comprar melhoria','indisponivel',true);
        }
      }
      paragrafo('Compras definitivas indisponíveis até a definição dos valores e a integração da economia.');
      paragrafo('Melhorias adquiridas: '+gestao.melhorias.resumo().reduce((n,c)=>n+c.niveis.filter(m=>m.estado==='adquirida').length,0));
      paragrafo('Os bônus coletivos dos caixas ativos continuam separados dos futuros efeitos de equipamentos.');
      return;
    }
    paragrafo('Caixas desbloqueados: '+d.desbloqueados+'/4 · Ativos: '+d.ativos);
    paragrafo('Agilidade: '+Math.round(d.bonus.agilidade*100)+'% · Organização: '+Math.round(d.bonus.organizacao*100)+'%');
    paragrafo('Despesa mensal atual projetada: R$ '+d.mensal);
    if(d.proximo){
      paragrafo('Próximo nível: '+d.proximo+' · Custo único: R$ '+d.custo.toLocaleString('pt-BR'));
      paragrafo('Despesa mensal após contratar e ativar: R$ '+d.mensalApos);
      botao('Desbloquear próximo caixa','comprar',!economia || economia.saldo()<d.custo*100);
      if(confirmacao===d.proximo)botao('Confirmar compra por '+moeda(d.custo*100),'confirmar-'+d.proximo);
      if(economia && economia.saldo()<d.custo*100)paragrafo('Saldo insuficiente.');
      paragrafo(economia?'Custos provisórios oficiais. A compra desconta o saldo e ativa o próximo caixa.':'Compra indisponível: depende do saldo financeiro real.');
    }else paragrafo('Todos os quatro caixas já estão desbloqueados.');
    for(const p of d.postos){
      paragrafo(p.id+' · '+(!p.desbloqueado?'Bloqueado':p.ativo?'Ativo':'Desbloqueado e inativo'));
      if(p.desbloqueado)botao(p.ativo?'Desativar '+p.id:'Ativar '+p.id,p.id);
    }
  }
  // O click de compatibilidade do toque que abriu o modal não aciona seus botões.
  fundo.addEventListener('pointerdown',()=>{gestoDeAbertura=false;},true);
  fundo.addEventListener('click',e=>{
    if(gestoDeAbertura){gestoDeAbertura=false;e.preventDefault();e.stopImmediatePropagation();}
  },true);
  painel.addEventListener('click',e=>{
    const acao=e.target.closest('[data-acao]')?.dataset.acao;if(!acao)return;
    if(acao==='fechar'){fechar();return;}
    if(acao==='comprar'){confirmacao=dadosGestaoCaixas(gestao).proximo;desenhar();return;}
    if(acao.startsWith('confirmar-') && economia){
      const nivel=Number(acao.slice('confirmar-'.length));
      if(confirmacao!==nivel)return;
      confirmacao=null;
      const r=economia.comprarCaixa(gestao,nivel);
      mensagem=r.ok?'Transação concluída: caixa '+nivel+' desbloqueado.':r.motivo;
      if(r.ok)aoMudar();desenhar();return;
    }
    if(['inicio','contratar','melhorias'].includes(acao)){confirmacao=null;mensagem='';pagina=acao;desenhar();return;}
    const p=gestao.resumo().find(p=>p.id===acao);
    if(p?.desbloqueado){gestao.definirAtivo(p.id,!p.ativo);aoMudar();desenhar();}
  });
  fundo.addEventListener('click',e=>{if(e.target===fundo)fechar();});
  for(const ev of ['pointerdown','pointermove','pointerup','touchstart','touchmove','wheel'])
    fundo.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  document.addEventListener('keydown',e=>{gestoDeAbertura=false;if(aberto && e.key==='Escape')fechar();});
  const ray=new THREE.Raycaster();
  function atingiu(e){
    if(!grupo.visible)return false;
    cam.updateMatrixWorld();grupo.updateWorldMatrix(true,true);
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
    const visivel=obj=>{for(let o=obj;o;o=o.parent)if(!o.visible)return false;return true;};
    const ndc={x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2};
    const hit=ray.intersectObjects(grupo.children,true).find(h=>visivel(h.object) && !h.object.isSprite);
    if(hit?.object.userData.registradoraAdministrativa)return true;
    // O corpo do funcionário tem prioridade sobre a margem administrativa.
    if(funcionarioNoPonto(ndc,{largura:r.width,altura:r.height})!=null)return false;
    if(hit?.object.userData.caixaFisico)return true;
    const admin=grupo.getObjectByName('registradora-administrativa');
    const area=admin && retanguloProjetado(admin,cam,r.width,r.height);
    return !!avaliarToque(area,e.clientX-r.left,e.clientY-r.top,10,48);
  }
  canvas.addEventListener('pointerdown',e=>{
    toque=null;
    if(!e.isPrimary || e.button!==0 || bloqueado() || aberto)return;
    if(atingiu(e))toque={id:e.pointerId,x:e.clientX,y:e.clientY,inicio:e.timeStamp};
  },true);
  canvas.addEventListener('pointermove',e=>{if(toque && Math.hypot(e.clientX-toque.x,e.clientY-toque.y)>8)toque=null;},true);
  canvas.addEventListener('pointercancel',()=>{toque=null;},true);
  canvas.addEventListener('pointerup',e=>{
    const t=toque;toque=null;
    if(!t || t.id!==e.pointerId || e.timeStamp-t.inicio>450 || bloqueado())return;
    gestoDeAbertura=true;aberto=true;pagina='inicio';desenhar();fundo.hidden=false;fundo.style.display='grid';
  },true);
  fechar();
  // Atualiza o painel caso os controles temporários de TESTE mudem a operação.
  let assinatura='';
  const atualizar=()=>{
    if(!aberto)return;
    const proxima=JSON.stringify([gestao.resumo(),gestao.melhorias.estado(),economia?.estado()]);
    if(proxima!==assinatura){assinatura=proxima;desenhar();}
  };
  // 3.11: abertura direta pelo botão "+ Caixa" do HUD (mesmo efeito do toque na registradora)
  const abrir=()=>{if(aberto||bloqueado())return false;aberto=true;pagina='inicio';desenhar();fundo.hidden=false;fundo.style.display='grid';return true;};
  return {aberto:()=>aberto,pendente:()=>!!toque,atualizar,fechar,abrir};
}
