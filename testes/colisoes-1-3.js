// Executado no navegador por colisoes-1-3.py. Coordenadas esperadas independem da prévia.
  __rotinasRef.patrulha.definirAtiva(false); // Fixture de pose/câmera: navegação continua disponível.
async piso => {
  const { Box3, Vector3 } = await import('./js3d/vendor/three.module.min.js');
  const { definicaoParaProduto } = await import('./js3d/construcao-catalogo.js');
  const { cenaLoja, funcLoja, func3d, movLoja, scene, cam, renderer } = __amostra2_3d;
  const C = __construcaoRef, G = __grafoRef, K = __clientesRef, N = __movCliRef;
  const superior = piso === 'superior', grupo = superior ? cenaLoja.grupoSuperior : cenaLoja.grupoTerreo;
  const base = superior ? 4 : 0, objetos = __pisosRef[piso].objetos;
  const check = (ok, msg) => { if (!ok) throw Error(piso + ': ' + msg); };
  const mundo = (x,y) => grupo.localToWorld(new Vector3(x,base,y));
  const perto = (a,b) => Math.abs(a-b) < 1e-5;
  const moveis = () => objetos.filter(o => o.objetoId);
  function posicionar(x,y,w,h) {
    const q = mundo(x+w/2,y+h/2).project(cam);
    C.mover(q.x,q.y);
    const g = C.gradeAtual;
    check(g.x===x && g.y===y && g.w===w && g.h===h, 'toque ' + JSON.stringify(g));
    check(C.confirmar(),'confirmar '+[x,y]);
  }
  function construir(id,x,y,giros=0) {
    const {def} = definicaoParaProduto(id,'simples');
    C.iniciar(def);
    const toque = mundo(x+.5,y+.5).project(cam);
    C.mover(toque.x,toque.y);
    for(let i=0;i<giros;i++) C.girar();
    posicionar(x,y,giros%2?def.h:def.w,giros%2?def.w:def.h);
    return objetos.at(-1);
  }
  function verificarGrade() {
    scene.updateMatrixWorld(true);
    for(const {grade:g,mesh} of moveis()){
      const caixa = new Box3().setFromObject(mesh);
      const min = mundo(g.x,g.y), max = mundo(g.x+g.w,g.y+g.h);
      check(perto(caixa.min.x,min.x) && perto(caixa.min.z,min.z) && perto(caixa.min.y,min.y)
        && perto(caixa.max.x,max.x) && perto(caixa.max.z,max.z),'volume '+JSON.stringify(g));
      for(let x=g.x;x<g.x+g.w;x++) for(let y=g.y;y<g.y+g.h;y++)
        check(!G.livre(piso,x,y),'máscara '+[x,y]);
    }
  }
  construir('sofa',2,9);
  construir('sofa',5,9,2);
  construir('cama',superior?12:13,9);
  construir('cama',9,12,1);
  for(let x=2;x<=5;x++) construir('celular',x,12);
  construir('celular',6,13,3);
  verificarGrade();
  funcLoja.sincronizar({equipe:[1],contratados:[{contratadoId:1,carta:{especialidade:'geral'}}]});
  K.criar();
  const v=funcLoja.ocupantesRef()[0], c=K.ocupantesRef()[0];
  function colocar(o,x,y) {
    Object.assign(o,{pavimento:piso,tile:{x,y},posicao:{x:x+.5,y:y+.5},ordem:null,
      caminho:[],proximo:null,progresso:0,transito:null});
  }
  colocar(v,2,11); colocar(c,6,11);
  func3d.aplicar([v]);
  let amostras=0, folga=Infinity;
  function medir() {
    func3d.atualizarPoses(funcLoja.poses());
    __clientes3dRef.aplicar([c],__rotinaCliRef.indicador);
    const atores=[func3d.objeto(1),grupo.getObjectByName('clientes').children[0]];
    grupo.updateMatrixWorld(true);
    for(const ator of atores) {
      const corpo=new Box3();
      // Ignorar apenas os sprites do indicador de paciência.
      for(const parte of ator.children) if(parte.isMesh) corpo.expandByObject(parte);
      check(!corpo.isEmpty(),'corpo vazio');
      for(const {mesh} of moveis()) {
        const m=new Box3().setFromObject(mesh);
        check(!corpo.intersectsBox(m),'interseção em '+ator.position.toArray());
        folga=Math.min(folga,Math.max(m.min.x-corpo.max.x,corpo.min.x-m.max.x,
          m.min.z-corpo.max.z,corpo.min.z-m.max.z)/grupo.scale.x);
      }
      amostras++;
    }
  }
  function avancar(n) {
    while(n--){ movLoja.tick(.025); N.tick(.025); medir(); }
  }
  function cruzar(y,x1,x2) {
    colocar(v,x1,y); colocar(c,x2,y);
    check(movLoja.ordenar(1,{x:x2,y}).ok && N.ordenar(c.contratadoId,{x:x1,y}).ok,'rotas');
  }
  cruzar(11,2,6); avancar(150);
  check(v.tile.x===6 && c.tile.x===2,'corredor');
  // Caminhar rente à lateral da cama contra a parede e parar ao lado da cama girada.
  const lado = superior ? 11 : 12;
  colocar(v,lado,8); colocar(c,lado,11);
  check(movLoja.ordenar(1,{x:lado,y:11}).ok && N.ordenar(c.contratadoId,{x:lado,y:8}).ok,'cama');
  avancar(100);
  check(v.tile.y===11 && c.tile.y===8,'passagem junto à cama');

  // Interromper o passo já interpolado e recuperar a rota sem cruzar a peça.
  cruzar(piso==='superior'?15:18,2,11); avancar(12);
  const barreira = construir('celular',3,piso==='superior'?15:18);
  verificarGrade(); avancar(400);
  check(v.tile.x===11 && c.tile.x===2,'replanejamento durante passo');
  C.editar(barreira,piso,barreira.def); C.removerEditando();
  cruzar(piso==='superior'?15:18,2,11); avancar(12);
  const estante=construir('celular',5,piso==='superior'?15:18);
  verificarGrade(); avancar(16);
  C.editar(estante,piso,estante.def); C.girar(); posicionar(6,piso==='superior'?15:18,2,1);
  verificarGrade(); check(G.livre(piso,5,piso==='superior'?15:18),'origem ocupada');
  avancar(12);
  C.editar(estante,piso,estante.def,90); C.removerEditando();
  check(G.livre(piso,6,piso==='superior'?15:18) && G.livre(piso,7,piso==='superior'?15:18),'remoção');
  avancar(400);
  check(v.tile.x===11 && c.tile.x===2,'desvio');
  colocar(v,6,11); colocar(c,2,11);
  const posto=__postosRef.lista().find(p=>p.pavimento===piso && p.estruturaId==='sofa');
  c.estadoCliente='aguardando_atendimento';
  Object.assign(c.rotina,{postoId:posto.postoId,pav:piso,tile:{...c.tile},circular:10,paciencia:60});
  let congelou=false;
  for(let i=0;i<160 && c.estadoCliente!=='sendo_atendido';i++){
    __rotinasRef.tick(.025); __rotinaCliRef.tick(.025); avancar(1); __rotinaCliRef.aproximar();
    if(Math.abs(v.tile.x-c.tile.x)===2 && c.rotina.congelada) congelou=true;
  }
  check(congelou && c.estadoCliente==='sendo_atendido' && v.tile.x===3 && v.tile.y===11,'D-484');
  window.vista = graus => {
    __girarPara(graus);
    verificarGrade(); medir(); renderer.render(scene,cam);
  };
  return {piso,amostras,folga,moveis:moveis().length};
}
