async()=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef,Q=__refeitorioRef,S=__estaminaRef,FT=__fluxoTesteRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 function construir(id,x,y,pav){
  __definirZoom(pav==='superior'?1:2.35);frames(45);
  const {def}=definicaoParaProduto(id,'simples');C.iniciar(def);
  const g=cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'];
  const p=g.localToWorld(new T.Vector3(x+def.w/2,pav==='superior'?4:0,y+def.h/2)).project(cam);
  C.mover(p.x,p.y);ck(C.gradeAtual.x===x&&C.gradeAtual.y===y,'grade '+id);ck(C.confirmar(),'construir '+id);
 }
 for(const x of [2,7,12])construir('cama',x,7,'terreo');
 for(const x of [2,7,11])construir('sofa',x,18,'terreo');
 for(const x of [3,7,11])construir('cama',x,9,'superior');
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 const pos=(v,pav,x,y)=>Object.assign(v,{especialidade:'geral',pavimento:pav,tile:{x,y},posicao:{x:x+.5,y:y+.5},direcao:{dx:0,dy:1}});
 const out={};
 R.definirAutomatico(false);
 // 1) Demonstração no jogo real: vendedor do térreo, estamina 30, sobe a escada, descansa até 80 e volta
 pos(vs[0],'terreo',4,19);pos(vs[1],'terreo',9,19);pos(vs[2],'superior',6,12);func3d.aplicar(F.ocupantes());
 vs[0].estamina=30;vs[1].estamina=vs[1].estaminaMax;vs[2].estamina=vs[2].estaminaMax;
 const d={subiu:false,noRefeitorio:false,saiuCom:null,voltou:false,ocupantesMax:0,desceu:false};
 for(let i=0;i<14000&&!d.voltou;i++){
  passo();const v=vs[0];
  if(v.transito?.para==='superior'){d.subiu=true;ck(v.bonusVelocidade===1.2,'bônus na ida');}
  if(d.desceu&&v.bonusVelocidade)d.bonusResidual=true;
  if(v.pavimento==='superior'&&v.tile.x<0)d.noRefeitorio=true;
  if(d.noRefeitorio&&d.saiuCom===null&&!Q.ativo(v))d.saiuCom=v.estamina;
  if(d.noRefeitorio&&v.transito?.para==='terreo')d.desceu=true;
  if(d.desceu&&v.pavimento==='terreo'&&!v.transito)d.voltou=true;
  d.ocupantesMax=Math.max(d.ocupantesMax,vs.filter(x=>Q.ativo(x)).length);
 }
 ck(d.subiu&&d.noRefeitorio&&d.voltou,'viagem completa '+JSON.stringify(d));
 ck(d.saiuCom===vs[0].estaminaMax,'saiu com '+d.saiuCom);ck(!d.bonusResidual,'bônus residual');out.viagem=d;
 // 2) Expedientes de 210 s com estamina real
 const dia=(total,semente)=>{
  pos(vs[0],'terreo',4,19);pos(vs[1],'terreo',9,19);pos(vs[2],'superior',6,12);
  frames(10);FT.iniciar({total,modo:'ondas',semente});
  ck(vs.every(v=>v.estamina===v.estaminaMax),'estamina inicial = capacidade individual');
  const est={min:[100,100,100],descansos:[0,0,0],ausenteQuadros:[0,0,0],max2:0,emAtend:0,violacoes:0};
  const antes=new Map(),aten=new Map();
  for(let i=0;i<9000&&!['pronto_finalizar'].includes(FT.resumo().estado);i++){
   passo();let n=0;
   for(const [k,v] of vs.entries()){
    est.min[k]=Math.min(est.min[k],v.estamina);
    const a=Q.descansando(v.contratadoId);if(a){n++;est.ausenteQuadros[k]++;}
    if(a&&!antes.get(k))est.descansos[k]++;antes.set(k,a);
    if(v.atendimento){est.emAtend++;if(a&&aten.get(k))est.violacoes++;}aten.set(k,!!v.atendimento);
   }
   est.max2=Math.max(est.max2,n);
  }
  ck(est.max2<=2,'mais de 2 descansando');ck(est.violacoes===0,'descanso durante atendimento');
  const fim=FT.resumo();ck(fim.estado==='pronto_finalizar','turno terminou '+fim.estado);
  const fin=FT.finalizar();
  const antesOrg=vs.map(v=>v.estamina);
  const rec=vs.map(v=>Q.ativo(v));
  frames(400);
  vs.forEach((v,k)=>{if(!rec[k]&&!Q.ativo(v)&&!Q.descansando(v.contratadoId))ck(Math.abs(v.estamina-antesOrg[k])<1e-9||v.estamina>antesOrg[k],'gasto passivo fora do expediente');});
  const neg=fin.resultados.negociacoes.length;
  return {total,atendimentos:neg,estaminaMin:est.min.map(x=>+x.toFixed(1)),estaminaFim:antesOrg.map(x=>+x.toFixed(1)),descansos:est.descansos,quadrosDescansando:est.ausenteQuadros,max2:est.max2};
 };
 out.dias=[dia(8,3),dia(12,5),dia(25,7)];
 // humor: emoji muda com o estado, aparece brevemente acima do personagem e some; buff acima de 100 → 🥰; atributo da carta intacto
 {
  const v=vs[1];pos(v,'terreo',9,19);v.estamina=100;v.humorBase=100;v.humorBuffs=[];frames(5);func3d.balao(v.contratadoId,null);
  const humorCarta=v.atributos.humor,emojis=[];
  for(const [h,e] of [[60,'🫩'],[35,'😤'],[10,'😡'],[100,'☺️']]){
   v.humorBase=h;frames(3);ck(v.humorEmoji===e,'emoji '+h+' → '+v.humorEmoji);emojis.push(e);
   if(func3d.falaDe(v.contratadoId)!==e&&h!==100)out.balaoAusente=(out.balaoAusente||[]).concat(h);
   frames(60);ck(func3d.falaDe(v.contratadoId)!==e,'emoji persistiu');
  }
  S.aplicarBuff(v.contratadoId,'t',20);frames(3);ck(v.humorEmoji==='🥰','buff →🥰');S.removerBuff(v.contratadoId,'t');frames(3);ck(v.humorEmoji==='☺️','sem buff →☺️');
  ck(v.atributos.humor===humorCarta,'atributo da carta mudou');
  out.humorEmojis=emojis;
 }
 FT.voltarAoLegado?.();
 return out;
}
