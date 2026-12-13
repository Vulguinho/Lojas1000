async () => {
  const { funcLoja: loja, dados } = __amostra2_3d;
  const clientes = __clientesRef, rotina = __rotinaCliRef, mov = __movCliRef;
  const { iniciarNegociacao } = await import('./js3d/negociacao.js');
  const validar = (ok,msg) => { if (!ok) throw Error(msg); };
  const equipe = loja.ocupantesRef(), presentes = clientes.ocupantesRef();
  equipe.length=0; // Cenário sem operadoras: preserva a espera da etapa 2.3.
  const colocar = (o,pavimento,x,y) => Object.assign(o,{
    pavimento, tile:{x,y}, posicao:{x:x+.5,y:y+.5}
  });
  // Quatro conversas no último quadro, duas por piso. O sorteio é controlado
  // pelo teste e o jogo calcula os resultados e todos os deslocamentos.
  for (let i=0;i<4;i++) {
    validar(clientes.criar().ok,'criação');
    const c=presentes[i], pav=i<2?'terreo':'superior', x=i%2?11:4;
    colocar(c,pav,x,10);
    const v=colocar({contratadoId:i+1,funcao:'vendedor',atendimento:'atendendo',
      fixo:true,caminho:[],direcao:{dx:0,dy:1}},pav,x,9);
    equipe.push(v);
    c.estadoCliente='sendo_atendido';
    const n=iniciarNegociacao(c.tipo,{objecoes:10},false);
    n.tempo=n.duracao-.05;
    Object.assign(c.rotina,{vendedorId:v.contratadoId,negociacao:n});
  }
  const todos=[...presentes];
  window.sorteios=[.99,.99,0,.99,.99,0];
  rotina.tick(.05);
  validar(equipe.every(v=>!v.atendimento && !v.fixo),'vendedor preso');
  validar(presentes.length===4 && presentes.every(c=>c.estadoCliente==='resultado'),'emoji final');
  const resultados=rotina.resultados();
  validar(resultados.length===4 && resultados.every((r,i)=>r.sucesso===!!(i%2)),'resultados');
  validar(resultados.every(r=>!('pago' in r || 'receita' in r || 'valor' in r)),'pagamento');
  const escada=new Set();
  function quadro(){
    rotina.tick(.05);
    const antes=presentes.map(c=>[c,c.tile,c.pavimento]);
    mov.tick(.05);
    for (const [c,t,p] of antes) {
      if(c.transito) escada.add(c);
      validar(clientes.loja.andavelEstatico(c.pavimento,c.tile.x,c.tile.y,c),'obstáculo');
      if(p===c.pavimento) validar(Math.abs(t.x-c.tile.x)+Math.abs(t.y-c.tile.y)<=1,'salto');
      else validar(escada.has(c),'mudança sem escada');
    }
    for(const c of todos) if(!presentes.includes(c)) {
      validar(!c.rotina.resultado.sucesso && c.pavimento==='terreo' &&
        clientes.naEntrada(c.tile.x,c.tile.y) && !c.proximo && !c.transito,'remoção indevida');
    }
  }
  for(let i=0;i<85;i++) quadro();
  validar(presentes.length===4 && presentes.every(c=>c.ordem),'partida física');
  // Obra em uma célula futura da rota de saída. Atualizar o mesmo registro
  // de ocupação lido pelo A*, como na confirmação da construção.
  const bloqueado=todos[0].caminho[3];
  const objetos=__pisosRef.terreo.objetos;
  objetos.push({grade:{x:bloqueado.x,y:bloqueado.y,w:1,h:1}});
  clientes.revalidar(); mov.replanejarTodos();
  for(let i=0;i<1100;i++) quadro();
  validar(escada.size===2 && escada.has(todos[1]) && escada.has(todos[2]),'escada');
  validar(rotina.saidas()===2 && presentes.length===2,'saídas');
  const final=dados.superior.fila[2];
  for(const c of presentes) validar(c.estadoCliente==='aguardando_caixa' &&
    c.pavimento==='superior' && c.tile.x===final.x && [final.y,final.y+1].includes(c.tile.y) &&
    !c.ordem && !c.proximo && c.rotina.resultado.sucesso,'espera no acesso');
  validar(presentes[0].tile.y!==presentes[1].tile.y,'sobreposição');
  // Completar as oito posições com compradores já no acesso.
  for (let i=2;i<8;i++) {
    validar(clientes.criar().ok,'novo comprador');
    const c=presentes.at(-1);
    colocar(c,'superior',1,14);
    c.estadoCliente='indo_ao_caixa';
    c.rotina.resultado={sucesso:true};
    quadro();
    validar(c.caminho[0].x===1 && c.caminho[0].y===13,'entrada pela fita');
    for(let j=0;j<300;j++) quadro();
  }
  clientes.revalidar();
  const lugares = new Set(presentes.map(c=>[c.tile.x,c.tile.y].join(',')));
  for(const t of clientes.percurso.slice(-8)) validar(lugares.has(t.x+','+t.y),'centro da fila');
  validar(presentes.every(c=>c.estadoCliente==='aguardando_caixa'),'espera');
  validar(!clientes.loja.andavelEstatico('superior',1,13),'acesso comum');
  validar(JSON.stringify(rotina.resultados())===JSON.stringify(resultados),'resultado duplicado');
}
