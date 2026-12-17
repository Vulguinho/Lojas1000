import { retanguloProjetado, avaliarToque } from './selecao-tela.js';
import * as THREE from './vendor/three.module.min.js';

export function dadosGestaoCaixas(gestao){
  const postos=gestao.resumo(), desbloqueados=postos.filter(p=>p.desbloqueado).length;
  const ativos=postos.filter(p=>p.desbloqueado && p.ativo).length;
  const proximo=desbloqueados<4 ? desbloqueados+1 : null;
  return {postos,desbloqueados,ativos,proximo,custo:proximo ? [0,1000,2500,5000][proximo-1] : null,
    mensal:ativos*300,mensalApos:proximo ? (ativos+1)*300 : null,bonus:gestao.bonus()};
}


const ESTILO_CAIXAS=`
#gestaoCaixas{position:fixed;inset:0;z-index:1600;display:flex;justify-content:flex-end;align-items:stretch;box-sizing:border-box;background:rgba(14,26,48,.35);
  padding:max(8px,env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));touch-action:none}
#gestaoCaixas .gc-janela{display:flex;flex-direction:column;box-sizing:border-box;width:min(100%,max(34vw,360px));height:100%;border:4px solid #1f4f9c;border-radius:18px;overflow:hidden;
  background:#f6e9cb;box-shadow:0 6px 0 #163b78,0 12px 24px rgba(0,0,0,.35);font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#2d2316}
#gestaoCaixas .gc-topo{flex:0 0 auto;display:flex;align-items:center;gap:8px;min-height:54px;padding:5px 8px;background:linear-gradient(#58b2f2,#3b97e2);
  border-bottom:3px solid #1f4f9c;box-shadow:inset 0 3px 0 rgba(255,255,255,.35)}
#gestaoCaixas .gc-titulo{flex:1;min-width:0;margin:0;font:900 clamp(16px,2.6vw,22px)/1.1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;
  -webkit-text-stroke:3px #1a4c92;paint-order:stroke fill;text-shadow:0 2px 0 #1a4c92;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#gestaoCaixas .gc-voltar,#gestaoCaixas .gc-fechar{flex:0 0 auto;width:44px;height:44px;padding:0;border:3px solid #1f4f9c;border-radius:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;touch-action:manipulation}
#gestaoCaixas .gc-voltar{background:linear-gradient(#7cc1f5,#4b9fe4);box-shadow:0 3px 0 #1a4c92}
#gestaoCaixas .gc-fechar{background:linear-gradient(#ffa03a,#ee7d12);box-shadow:0 3px 0 #a8530a,inset 0 2px 0 rgba(255,255,255,.4)}
#gestaoCaixas .gc-voltar svg,#gestaoCaixas .gc-fechar svg{width:60%;height:60%}
#gestaoCaixas .gc-corpo{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:10px;
  background:radial-gradient(120% 90% at 50% 0,#fbf0d6,#f4e4c2)}
#gestaoCaixas .gc-corpo p{margin:0 0 6px}
#gestaoCaixas .gc-corpo h3{margin:10px 0 4px;font-size:14px;color:#1f4f9c}
#gestaoCaixas .gc-saldo{padding:6px 10px;background:#fffaf0;border:2px solid #d8c39a;border-radius:12px;font-weight:900}
#gestaoCaixas .gc-msg{padding:6px 10px;background:#e3f6e8;border:2px solid #3f9d6b;border-radius:12px;font-weight:800}
#gestaoCaixas .gc-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-top:6px}
#gestaoCaixas .gc-btn{min-height:44px;margin:2px 0 6px;padding:6px 12px;font:900 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#2d2316;background:#fffaf0;
  border:3px solid #1f4f9c;border-radius:14px;box-shadow:0 3px 0 #163b78;cursor:pointer;touch-action:manipulation}
#gestaoCaixas .gc-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #163b78}
#gestaoCaixas .gc-btn:disabled{opacity:.55;cursor:default;filter:grayscale(.4)}
#gestaoCaixas .gc-card{min-height:72px;font-size:16px}
#gestaoCaixas .gc-postos{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:8px}
#gestaoCaixas .gc-posto{display:flex;flex-direction:column;justify-content:space-between;gap:4px;padding:8px;background:#fffaf0;border:2px solid #d8c39a;border-radius:12px}
#gestaoCaixas .gc-posto p{margin:0}#gestaoCaixas .gc-posto .gc-btn{margin:0}
#gestaoCaixas [data-estado]{padding:6px 10px;background:#fffaf0;border:2px solid #d8c39a;border-radius:12px}
@media (max-height:440px){#gestaoCaixas{padding:4px max(4px,env(safe-area-inset-right,0px)) 4px max(4px,env(safe-area-inset-left,0px))}
  #gestaoCaixas .gc-janela{font-size:13px;border-width:3px;border-radius:14px}#gestaoCaixas .gc-topo{min-height:48px;padding:3px 6px}
  #gestaoCaixas .gc-corpo{padding:8px}#gestaoCaixas .gc-card{min-height:60px}}
`;

export function criarGestaoCaixasUI({raiz,canvas,cam,grupo,gestao,economia=null,bloqueado,aoMudar,funcionarioNoPonto=()=>null}){
  // D-646: painel LATERAL direito (mesmo padrão do painel de Gestão: cabeçalho azul, corpo bege, Voltar/Fechar), loja visível ao lado.
  if(!document.getElementById('gestaoCaixasEstilo')){
    const st=document.createElement('style');st.id='gestaoCaixasEstilo';
    st.textContent=ESTILO_CAIXAS;document.head.append(st);
  }
  const fundo=document.createElement('div');
  fundo.id='gestaoCaixas';fundo.hidden=true;
  // hidden precisa prevalecer sobre display inline.
  const painel=document.createElement('section');
  painel.className='gc-janela';
  painel.setAttribute('role','dialog');painel.setAttribute('aria-modal','true');painel.setAttribute('aria-label','Administração dos caixas');
  fundo.append(painel);raiz.append(fundo);
  let confirmacao=null, mensagem='';
  const moeda=v=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  let pagina='inicio', toque=null, aberto=false, gestoDeAbertura=false;
  const fechar=()=>{confirmacao=null;mensagem='';gestoDeAbertura=false;aberto=false;toque=null;fundo.hidden=true;fundo.style.display='none';};
  function desenhar(){
    const d=dadosGestaoCaixas(gestao);
    const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round" fill="none"/></svg>';
    const V='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
    painel.innerHTML=(pagina!=='inicio'?'<button type="button" class="gc-voltar" data-acao="inicio" aria-label="Voltar">'+V+'</button>':'')+
      '<h2 class="gc-titulo">Lojas 1000 · Caixas</h2>'+
      '<button type="button" class="gc-fechar" data-acao="fechar" aria-label="Fechar administração">'+X+'</button>';
    const topo=document.createElement('header');topo.className='gc-topo';
    while(painel.firstChild)topo.append(painel.firstChild);
    const corpo=document.createElement('div');corpo.className='gc-corpo';
    painel.append(topo,corpo);
    const botao=(texto,acao,disabled=false,alvo=corpo)=>{
      const b=document.createElement('button');b.type='button';b.textContent=texto;b.dataset.acao=acao;b.disabled=disabled;
      b.className='gc-btn'+(acao==='contratar'||acao==='melhorias'?' gc-card':'');
      alvo.append(b);return b;
    };
    const paragrafo=(texto,alvo=corpo)=>{const p=document.createElement('p');p.textContent=texto;alvo.append(p);return p;};
    if(economia){paragrafo('Saldo disponível: '+moeda(economia.saldo())).className='gc-saldo';
      paragrafo('Salários pagos no fechamento de cada mês (10 dias).');
      if(economia.estado().folhas.some(f=>f.estado==='pendente_saldo'))paragrafo('Salário pendente: saldo insuficiente.');}
    if(mensagem)paragrafo(mensagem).className='gc-msg';
    if(pagina==='inicio'){const g=document.createElement('div');g.className='gc-grade';corpo.append(g);botao('Contratar caixas','contratar',false,g);botao('Melhorias','melhorias',false,g);return;}
    if(pagina==='melhorias'){
      paragrafo('Árvore de melhorias');
      paragrafo('Bloqueada: faltam definições ou a melhoria anterior. Disponível: requisitos atendidos. Adquirida: aquisição já registrada.');
      for(const caminho of gestao.melhorias.resumo()){
        const h=document.createElement('h3');h.textContent=caminho.nome;corpo.append(h);
        paragrafo('Cada nível exigirá a aquisição do anterior neste caminho.');
        if(!caminho.niveis.length){
          const aviso=document.createElement('p');aviso.dataset.estado='bloqueada';
          aviso.textContent='Bloqueada · níveis, preços e efeitos aguardam definição oficial.';corpo.append(aviso);
          botao('Compra indisponível','indisponivel',true);
        }
        for(const n of caminho.niveis){
          const item=document.createElement('p');item.dataset.estado=n.estado;
          const nomes={bloqueada:'Bloqueada',disponivel:'Disponível',adquirida:'Adquirida'};
          item.textContent=n.nome+' · '+nomes[n.estado]+'. '+n.motivo; corpo.append(item);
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
    const postos=document.createElement('div');postos.className='gc-postos';corpo.append(postos);
    for(const p of d.postos){
      const linha=document.createElement('div');linha.className='gc-posto';postos.append(linha);
      paragrafo(p.id+' · '+(!p.desbloqueado?'Bloqueado':p.ativo?'Ativo':'Desbloqueado e inativo'),linha);
      if(p.desbloqueado)botao(p.ativo?'Desativar '+p.id:'Ativar '+p.id,p.id,false,linha);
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
    gestoDeAbertura=true;aberto=true;pagina='inicio';desenhar();fundo.hidden=false;fundo.style.display='flex';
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
  const abrir=()=>{if(aberto||bloqueado())return false;aberto=true;pagina='inicio';desenhar();fundo.hidden=false;fundo.style.display='flex';return true;};
  return {aberto:()=>aberto,pendente:()=>!!toque,atualizar,fechar,abrir};
}
