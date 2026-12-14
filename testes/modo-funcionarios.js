async () => {
  __rotinasRef.patrulha.definirAtiva(false); // Fixture de pose/câmera: navegação continua disponível.
  const { funcLoja:F, func3d, movLoja:M, cam, renderer, scene } = __amostra2_3d;
  const { CARTAS_EXEMPLO } = await import('./dados/cartas-funcionarios.js');
  const C = __construcaoRef, R = __rotinaCliRef;
  const q = s => document.querySelector(s);
  const dados = CARTAS_EXEMPLO.slice(0,2).map((carta,i) => ({
    contratadoId:i+1, personagemId:carta.personagemId, raridade:carta.raridade, carta
  }));
  F.sincronizar({equipe:[1,2], contratados:dados});
  const a=F.ocupantesRef().find(o=>o.contratadoId===1), b=F.ocupantesRef().find(o=>o.contratadoId===2);
  function posicionar(o,pavimento,x,y) {
    Object.assign(o,{pavimento,tile:{x,y},posicao:{x:x+.5,y:y+.5}});
  }
  posicionar(a,'terreo',6,10);
  posicionar(b,'superior',7,9);
  func3d.aplicar(F.ocupantes());
  // Avança a simulação sem desenhar os quadros intermediários.
  const render = renderer.render.bind(renderer);
  renderer.render = (s,c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); };
  const frames = n => { for(let i=0;i<n;i++) passo(); };
  const conferir = (ok,msg) => { if(!ok) throw Error(msg); };
  const ponto = id => {
    const obj = func3d.objeto(id);
    const p = obj.localToWorld(obj.position.clone().set(0,.55,0)).project(cam);
    return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
  };
  const atividade = () => q('.mf-atividade').textContent;
  const foco = id => {
    if (a.atendimento === 'atendendo') {
      const c = __clientesRef.ocupantesRef().find(o => o.rotina.vendedorId === a.contratadoId);
      const vendedor = func3d.objeto(a.contratadoId), cliente = __clientes3dRef.objeto(c.clienteId);
      for (const [modelo, alvo] of [[vendedor,cliente],[cliente,vendedor]]) {
        const frente = modelo.position.clone().set(0,0,1).applyQuaternion(modelo.quaternion);
        const direcao = alvo.position.clone().sub(modelo.position).normalize();
        conferir(frente.dot(direcao) > .9999,'orientação frente a frente');
      }
    }
    const [x,y] = ponto(id);
    conferir(x>q('#modoFuncionarioPainel').getBoundingClientRect().right && x<innerWidth &&
      y>0 && y<q('#modoFuncionarioBarra').getBoundingClientRect().top,'enquadramento '+[x,y,q('#modoFuncionarioPainel').getBoundingClientRect().right,innerWidth,q('#modoFuncionarioBarra').getBoundingClientRect().top]);
    conferir(C.pisoAtivoNome===func3d.andarDe(id),'piso');
    const alvo = C.pisoAtivoNome==='terreo' ? 2.92125 : 2.63625;
    conferir(Math.abs(__camEstado.zoom-alvo)<.005,'zoom '+__camEstado.zoom);
  };

  __definirZoom(2.35);
  frames(80);
  const inicial = __camEstado.alvo.clone();
  window.testeModo = { ponto, frames, atividade, foco, conferir, desenhar:()=>render(scene,cam),
    conferirSaida(){
      frames(9);
      conferir(q('#modoFuncionarioPainel').hidden && q('#barra').offsetHeight && !cam.view.enabled,'HUD');
      conferir(C.pisoAtivoNome==='terreo' && __camEstado.zoom===2.35 && inicial.distanceTo(__camEstado.alvo)<1e-6,'restauração');
    },
    iniciarCaminhada(){
      conferir(M.ordenar(1,{x:8,y:9,pav:'superior'}).ok,'ordem');
      frames(2);
    },
    escada(destino){
      if (destino==='terreo') conferir(M.ordenar(1,{x:6,y:10,pav:destino}).ok,'volta');
      let viu=false;
      for(let i=0;i<600 && a.ordem;i++) {
        passo();
        if(a.transito) viu=true;
        conferir(C.pisoAtivoNome===func3d.andarDe(1),'foco na escada');
      }
      conferir(viu && a.pavimento===destino && !a.motivoFalha,'chegada');
      frames(40); foco(1);
    },
    operacional(){
      F.revalidar();
      func3d.aplicar(F.ocupantes());
      frames(2);
    },
    segundaChance(){
      // Somente no teste. Força a primeira falha e a aceitação sem mudar atributos.
      window.sorteios = [.99, .01];
      R.tick(19);
      frames(42);
      conferir(!R.resultados().length && atividade()==='Negociando','retomada');
      foco(1);
    },
    async negociar(){

      __definirZoom(1); frames(80);
      const {definicaoParaProduto} = await import('./js3d/construcao-catalogo.js');
      C.iniciar(definicaoParaProduto('sofa','simples').def);
      const g = __amostra2_3d.cenaLoja.grupoSuperior;
      const v = g.localToWorld(g.position.clone().set(7,4,10));
      const ndc = __ndcDeMundo(v.x,v.y,v.z);
      C.mover(ndc.x,ndc.y);
      conferir(C.confirmar(),'construção');
      conferir(R.chamar('produto').ok,'cliente');
      for(let i=0;i<1200 && a.atendimento!=='atendendo';i++) passo();
      conferir(a.atendimento==='atendendo','negociação');
      frames(3);
    }
  };
  return ponto(1);
}
