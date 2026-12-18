// 3.12a: personagens GLB (kits 08/09/14). Definições em window.__T; o .py chama cada uma. Um navegador por vez.
(() => {
const ck = (b, m) => { if (!b) throw new Error(m); };
const frames = n => { for (let i = 0; i < n; i++) passo(); };
const MANIFESTO = {
  vendedor_01: [6336, 1.1939], vendedor_02: [6504, 1.2237], vendedor_03: [6972, 1.1588], caixa_01: [5880, 1.1583], caixa_02: [6852, 1.1705],
  auxiliar_01: [6024, 1.1705], cliente_01: [5340, 1.1934], cliente_02: [6180, 1.1471], cliente_idoso: [5400, 1.1069], crianca_01: [5700, 0.8193],
  crianca_02: [5868, 0.8477], cliente_vip: [5808, 1.17],
};
const M = () => import('/amostra2/js3d/personagens-glb.js');
const THREE_ = () => import('/amostra2/js3d/vendor/three.module.min.js');
const ocFunc = (id, funcao, x, y, retrato = null, pers = null) => ({ contratadoId: id, funcao, personagemId: pers, especialidade: 'geral', retrato, pavimento: 'terreo', transito: null, posicao: { x, y }, direcao: { dx: 0, dy: 1 } });
const ocCli = (id, tipo, x, y, crianca = false) => ({ clienteId: id, tipo, crianca, pavimento: 'terreo', transito: null, posicao: { x, y }, direcao: { dx: 0, dy: 1 }, estadoCliente: 'procurando', rotina: {}, proximo: null });

window.__T = {
  // 1) carga: 14 GLBs + rotinas (kit 09 e especiais), clips, materiais unificados, triângulos e altura conforme o manifesto
  async carga() {
    const { criarPersonagensGLB, MODELOS } = await M(); const T = await THREE_();
    const lib = criarPersonagensGLB(); const t0 = Date.now();
    await lib.precarregar(); const msCarga = Date.now() - t0;
    const e = lib.estado(); ck(e.carregados.length === 14 && !Object.keys(e.falhas).length, 'carga ' + JSON.stringify(e));
    const r1 = await lib.carregarRotinas('rotinas'), r2 = await lib.carregarRotinas('especiais');
    ck(r1.length === 20 && r2.length === 6, 'rotinas ' + r1.length + '/' + r2.length);
    const out = { msCarga, modelos: {} };
    for (const [n, [tris, alt]] of Object.entries(MANIFESTO)) {
      const i = lib.instanciar(n); ck(i, 'instanciar ' + n);
      ck(i.triangulos === tris, `${n} triângulos ${i.triangulos}≠${tris}`);
      const cx = new T.Box3().setFromObject(i.raiz);
      ck(Math.abs(cx.max.y - alt) < 0.01 && Math.abs(cx.min.y) < 0.01, `${n} altura/pivô ${cx.max.y} ${cx.min.y}`);
      ck(i.clipAtual === 'idle' && i.tocar('walk') && i.clipAtual === 'walk', n + ' clips idle/walk');
      // geometria e material compartilhados entre instâncias
      const j = lib.instanciar(n); let a, b; i.raiz.traverse(o => o.isMesh && !a && (a = o)); j.raiz.traverse(o => o.isMesh && !b && (b = o));
      ck(a.geometry === b.geometry && a.material === b.material, n + ' compartilhamento');
      out.modelos[n] = { tris, malhas: i.malhas, altura: +cx.max.y.toFixed(3) };
      i.dispose(); j.dispose();
    }
    for (const n of ['sr_lima_3d', 'funcionaria_limpeza']) { const i = lib.instanciar(n); ck(i && i.clipAtual === 'idle', n); out.modelos[n] = { tris: i.triangulos, malhas: i.malhas }; }
    out.materiaisUnicos = lib.resumo().materiaisUnicos; out.materiaisSemUnificar = 14 * 10;
    return out;
  },
  // 2) rotinas (kit 09) e especiais (kit 14): ligam por nome de junta e movem o corpo; nada no jogo as dispara
  async rotinas() {
    const { criarPersonagensGLB, criarSrLima3D, criarFuncionariaLimpeza3D } = await M(); const T = await THREE_();
    const lib = criarPersonagensGLB(); await lib.precarregar(['vendedor_01', 'caixa_01', 'crianca_01']); await lib.carregarRotinas('rotinas');
    const out = {};
    for (const [n, clips] of [['vendedor_01', ['talk', 'point', 'carry', 'pickup']], ['caixa_01', ['type', 'payment']], ['crianca_01', ['inspect', 'thank']]]) {
      for (const c of clips) {
        const i = lib.instanciar(n); ck(i.tocarRotina(c), 'rotina ' + c);
        const braco = i.raiz.getObjectByName('upper_arm_R'), q0 = braco.quaternion.clone(); i.atualizar(0.4); i.atualizar(0.3);
        const quadro = ['x', 'y', 'z', 'w'].every(k => Number.isFinite(braco.quaternion[k]));
        ck(quadro, 'NaN ' + c); out[n + ':' + c] = +(q0.angleTo(braco.quaternion)).toFixed(3); i.dispose();
      }
    }
    ck(Object.values(out).some(v => v > 0.01), 'nenhuma rotina moveu o braço ' + JSON.stringify(out));
    const lima = await criarSrLima3D(lib), limp = await criarFuncionariaLimpeza3D(lib);
    ck(lima && limp && lima.nome === 'sr_lima_3d' && limp.nome === 'funcionaria_limpeza', 'especiais');
    ck(lima.tocarRotina('manager_greet') && limp.tocarRotina('clean_mop'), 'rotinas especiais'); lima.atualizar(.5); limp.atualizar(.5);
    return out;
  },
  // 3) escolha do modelo por tipo/aparência, determinística e sem consumir Math.random
  async escolha() {
    const { modeloFuncionario: F, modeloCliente: C, MODELOS } = await M();
    const real = Math.random; Math.random = () => { throw new Error('consumiu Math.random'); };
    try {
      ck(F({ funcao: 'operadora_caixa', contratadoId: 'operadora-fixa-1' }).startsWith('caixa_'), 'caixa');
      ck(F({ funcao: 'vendedor', contratadoId: 5 }).startsWith('vendedor_'), 'vendedor');
      ck(F({ funcao: 'auxiliar', contratadoId: 5 }) === 'auxiliar_01', 'auxiliar');
      ck(F({ funcao: 'vendedor', retrato: { pele: '#e8b38b', cabelo: '#533628', roupa: '#ed927e' } }) === 'vendedor_03', 'retrato→paleta');
      ck(F({ funcao: 'vendedor', retrato: { pele: '#945a3e', cabelo: '#28201f', roupa: '#ed927e' } }) === 'vendedor_02', 'retrato→paleta 2');
      ck(C({ tipo: 'vip', id: 1 }) === 'cliente_vip', 'vip');
      const kids = new Set(), adultos = new Set();
      for (let i = 0; i < 200; i++) { kids.add(C({ crianca: true, id: 'ac-' + i })); adultos.add(C({ tipo: 'simples', id: i })); }
      ck([...kids].sort().join() === 'crianca_01,crianca_02', 'crianças ' + [...kids]);
      ck([...adultos].sort().join() === 'cliente_01,cliente_02,cliente_idoso', 'adultos ' + [...adultos]);
      ck(C({ tipo: 'simples', id: 77 }) === C({ tipo: 'simples', id: 77 }) && C({ crianca: true, id: 'ac-3' }) === C({ crianca: true, id: 'ac-3' }), 'determinismo');
      for (const n of [F({ funcao: 'vendedor', contratadoId: 1 }), C({ id: 9 })]) ck(MODELOS[n], 'existe ' + n);
    } finally { Math.random = real; }
    return 'ok';
  },
  // 4) no jogo real: funcionários carregam o GLB, LOD por zoom, bloco vira fallback/hitbox, seleção, marcador, rotação +Z
  async jogo(zoom = 2.3) {
    const A = __amostra2_3d, f = A.func3d; const T = await THREE_();
    await f.personagens.precarregar(); frames(5);
    const info = () => f.ids().map(id => { const o = f.objeto(id), h = o.userData.glb; return { id, modelo: o.userData.modeloGLB, modo: h.modo, px: Math.round(h.px), andar: f.andarDe(id) }; });
    __definirZoom(0); frames(30); const longe = info();
    const pxMin = f.personagens.configuracao.pxMin;
    ck(longe.every(x => x.modo === 'bloco' || x.px >= pxMin * 0.8), 'zoom afastado: GLB só se ≥ pxMin ' + JSON.stringify(longe));
    __definirZoom(zoom); frames(30); const perto = info();
    const vis = id => { for (let p = f.objeto(id); p; p = p.parent) if (!p.visible) return false; return true; };
    const visiveis = perto.filter(x => vis(x.id));
    ck(perto.filter(x => x.modo === 'glb').length >= longe.filter(x => x.modo === 'glb').length, 'mais GLB com mais zoom');
    ck(visiveis.length && visiveis.every(x => x.modo === 'glb'), 'zoom perto → GLB ' + JSON.stringify(perto));
    for (const x of visiveis) {
      const o = f.objeto(x.id); const meshes = o.children.filter(c => c.isMesh);
      ck(meshes.length === 5 && meshes.filter(m => m.material.visible === false && m.visible === true).length === 4, 'bloco (4 peças) só como hitbox');
      const marc = meshes.filter(m => m.material.visible); ck(marc.length === 1 && marc[0].position.y > o.userData.glb.altura, 'marcador de especialidade visível acima da cabeça do GLB');
      const raiz = o.children.find(c => c.userData.personagemGLB); ck(raiz && raiz.visible && raiz.userData.personagemGLB === x.modelo, 'raiz GLB');
      ck(o.scale.x === 1 && raiz.position.length() === 0 && raiz.rotation.y === 0, 'escala/pivô/rotação do GLB neutros');
    }
    const cam = A.cam; cam.updateMatrixWorld(); const { retanguloProjetado } = await import('/amostra2/js3d/selecao-tela.js');
    const cand = visiveis.map(x => ({ x, r: retanguloProjetado(f.objeto(x.id), cam, innerWidth, innerHeight, true) })).filter(v => v.r);
    ck(cand.length, 'algum funcionário na tela para o toque ' + JSON.stringify(perto)); const { x: alvo, r } = cand[0];
    const ndc = { x: (r.cx / innerWidth) * 2 - 1, y: 1 - (r.cy / innerHeight) * 2 };
    ck(f.selecionarNoPonto(ndc, cam, A.funcLoja.ocupantesRef(), { largura: innerWidth, altura: innerHeight }) === alvo.id, 'seleção por toque com o GLB ativo');
    return { longe, perto, retPx: [Math.round(r.x1 - r.x0), Math.round(r.y1 - r.y0)] };
  },
  // 5) clientes no jogo real (tipos simples, vip, criança e acompanhantes) com GLB; paciência/anel/balão intactos
  async clientes() {
    const A = __amostra2_3d, C = __clientesRef, c3 = __clientes3dRef; await c3.personagens.precarregar(); frames(3);
    for (let i = 0; i < 4; i++) { const r = C.criar(); ck(r.ok, 'criar ' + JSON.stringify(r)); frames(25); }
    __definirZoom(3.2); frames(60);
    const lista = C.ocupantesRef().map(o => { const b = c3.objeto(o.clienteId); return { id: o.clienteId, modelo: b?.userData.modeloGLB, modo: b?.userData.glb?.modo, balao: c3.balaoVisivel(o.clienteId), anel: b?.userData.cor }; });
    ck(lista.length >= 1 && lista.every(x => /^cliente_|^crianca_/.test(x.modelo)), 'modelos ' + JSON.stringify(lista));
    return { lista, acompanhantes: c3.quantidadeAcompanhantes() };
  },
  // 6) cada tipo (fábrica isolada, fora do jogo): caixa, vendedor, auxiliar, vip, idoso, criança, acompanhante
  async tipos() {
    const { criarFuncionarios3D } = await import('/amostra2/js3d/funcionarios-3d.js'); const { criarClientes3D } = await import('/amostra2/js3d/clientes-3d.js');
    const { criarPersonagensGLB } = await M(); const T = await THREE_();
    const lib = criarPersonagensGLB({ agora: (() => { let t = 0; return () => (t += 50); })() }); await lib.precarregar(); lib.definirCamera(null);
    const gr = { terreo: new T.Group(), superior: new T.Group() }; const sc = new T.Scene(); sc.add(gr.terreo, gr.superior);
    const f = criarFuncionarios3D({ grupos: gr, personagens: lib }), c = criarClientes3D({ grupos: gr, personagens: lib });
    f.aplicar([ocFunc(1, 'operadora_caixa', 1, 1), ocFunc(2, 'vendedor', 2, 1), ocFunc(3, 'auxiliar', 3, 1)]);
    c.aplicar([ocCli(10, 'vip', 1, 3), ocCli(11, 'simples', 2, 3), ocCli(12, 'simples', 3, 3, true)], () => ({ fracao: 0.2, ultima: false }), 1, false, [{ clienteId: 'ac-1', liderId: 10, crianca: true, cor: '#f0a', pavimento: 'terreo', transito: null, posicao: { x: 4, y: 3 }, direcao: { dx: 0, dy: 1 } }]);
    for (let i = 0; i < 8; i++) { f.atualizarPoses([1, 2, 3].map(id => ({ contratadoId: id, pavimento: 'terreo', x: id, y: 1, dx: 0, dy: 1 }))); c.aplicar([ocCli(10, 'vip', 1, 3), ocCli(11, 'simples', 2, 3), ocCli(12, 'simples', 3, 3, true)], () => ({ fracao: 0.2, ultima: false }), 1 + i, false, []); }
    const out = {};
    for (const id of [1, 2, 3]) { const o = f.objeto(id); out['func' + id] = [o.userData.modeloGLB, o.userData.glb.modo]; }
    for (const id of [10, 11, 12]) { const o = c.objeto(id); out['cli' + id] = [o.userData.modeloGLB, o.userData.glb.modo, o.scale.x]; }
    ck(/^caixa_/.test(out.func1[0]) && /^vendedor_/.test(out.func2[0]) && out.func3[0] === 'auxiliar_01' && out.cli10[0] === 'cliente_vip' && /^crianca_/.test(out.cli12[0]), JSON.stringify(out));
    ck(Object.values(out).every(v => v[1] === 'glb'), 'todos em GLB ' + JSON.stringify(out));
    const crianca = c.objeto(12).children.find(x => x.userData.personagemGLB);
    ck(Math.abs(crianca.scale.x * c.objeto(12).scale.x - 1) < 1e-9, 'criança: escala líquida 1');
    // anel de paciência e balão continuam sprites do jogo
    ck(c.balaoVisivel(10) && c.info(10).cor === '#e74c3c', 'anel/balão preservados ' + JSON.stringify(c.info(10)));
    // sem personagens (null): comportamento anterior, 5 meshes de bloco visíveis e nenhum GLB
    const g2 = { terreo: new T.Group(), superior: new T.Group() }, f2 = criarFuncionarios3D({ grupos: g2, personagens: null }); f2.aplicar([ocFunc(1, 'vendedor', 1, 1)]);
    ck(f2.objeto(1).children.filter(m => m.isMesh && m.material.visible).length === 5 && !f2.objeto(1).userData.glb, 'sem GLB');
    return { out };
  },
  // 7) fallback: GLB bloqueado → bloco, nada quebra
  async fallback() {
    const A = __amostra2_3d, f = A.func3d; frames(5); __definirZoom(3.2); frames(40);
    const e = f.personagens.estado(); const ids = f.ids();
    ck(!e.carregados.length && Object.keys(e.falhas).length >= 1, 'falhas esperadas ' + JSON.stringify(e));
    for (const id of ids) { const o = f.objeto(id); ck(o.userData.glb.modo === 'bloco' && o.children.filter(m => m.isMesh && m.material.visible).length === 5, 'bloco visível ' + id); }
    const C = __clientesRef; for (let i = 0; i < 3; i++) C.criar(); frames(40);
    for (const o of C.ocupantesRef()) { const b = __clientes3dRef.objeto(o.clienteId); ck(b.userData.glb.modo === 'bloco' && b.children.filter(m => m.isMesh && m.material.visible).length === 3, 'cliente bloco'); }
    return { falhas: e.falhas, funcionarios: ids.length, clientes: C.ocupantesRef().length };
  },
  // 8) 40 personagens (20 funcionários + 20 clientes) em cena isolada: triângulos, draw calls, materiais e custo do mixer por orçamento
  async multidao(res) {
    const { criarPersonagensGLB } = await M(); const T = await THREE_();
    const { criarFuncionarios3D } = await import('/amostra2/js3d/funcionarios-3d.js'); const { criarClientes3D } = await import('/amostra2/js3d/clientes-3d.js');
    const out = {};
    for (const [rotulo, maxGLB] of [['blocos', 0], ['orcamento14', 14], ['todos40', 99]]) {
      let t = 0; const lib = criarPersonagensGLB({ orcamento: { maxGLB }, agora: () => (t += 16) }); await lib.precarregar();
      const canvas = document.createElement('canvas'); canvas.width = res[0]; canvas.height = res[1];
      const rd = new T.WebGLRenderer({ canvas, antialias: false }); rd.setSize(res[0], res[1], false);
      const sc = new T.Scene(); sc.background = new T.Color('#d9d2c3'); sc.add(new T.HemisphereLight('#fff', '#887', 1.1)); const d = new T.DirectionalLight('#fff', 1.4); d.position.set(5, 10, 4); sc.add(d);
      const gr = { terreo: new T.Group(), superior: new T.Group() }; sc.add(gr.terreo, gr.superior);
      const asp = res[0] / res[1], S = 5.2, cam = new T.OrthographicCamera(-S * asp, S * asp, S, -S, 0.1, 100); cam.position.set(9, 8, 9); cam.lookAt(4.5, 0, 2.5); cam.updateMatrixWorld();
      lib.definirCamera(cam, res[1]);
      const f = criarFuncionarios3D({ grupos: gr, personagens: lib }), c = criarClientes3D({ grupos: gr, personagens: lib });
      const ocF = [], ocC = []; const funcoes = ['vendedor', 'vendedor', 'operadora_caixa', 'auxiliar'];
      for (let i = 0; i < 20; i++) ocF.push(ocFunc(i + 1, funcoes[i % 4], (i % 5) * 2 + 0.5, Math.floor(i / 5) * 1.4 + 0.2));
      for (let i = 0; i < 20; i++) ocC.push(ocCli(100 + i, i === 3 ? 'vip' : 'simples', (i % 5) * 2 + 1.5, Math.floor(i / 5) * 1.4 + 0.9, i % 7 === 0));
      const quadro = k => { // todos andam em movimento suave
        f.atualizarPoses(ocF.map((o, i) => ({ contratadoId: o.contratadoId, pavimento: 'terreo', x: o.posicao.x + Math.sin(k * 0.05 + i) * 0.3, y: o.posicao.y, dx: 1, dy: 0 })));
        for (const [i, o] of ocC.entries()) o.posicao.y += Math.cos(k * 0.05 + i) * 0.02;
        c.aplicar(ocC, () => null, k / 60);
      };
      f.aplicar(ocF); for (let k = 0; k < 30; k++) quadro(k);
      rd.render(sc, cam); const info = { ...rd.info.render }; const modos = lib.resumo();
      // custo do mixer + LOD por quadro (400 quadros; Date.now por falta de performance.now real nesta página)
      const t0 = Date.now(); for (let k = 30; k < 430; k++) quadro(k); const msQuadro = (Date.now() - t0) / 400;
      const t1 = Date.now(); for (let k = 0; k < 5; k++) rd.render(sc, cam); const msRender = (Date.now() - t1) / 5;
      out[rotulo] = { draws: info.calls, triangulos: info.triangles, glb: modos.glb, blocos: modos.handles - modos.glb, materiais: modos.materiaisUnicos, msQuadroLogica: +msQuadro.toFixed(3), msRenderSwiftshader: +msRender.toFixed(1) };
      if (maxGLB === 14) { ck(modos.glb === 14, 'orçamento 14 ' + modos.glb); window.__multidaoFoto = rd.domElement.toDataURL(); }
      if (maxGLB === 0) ck(modos.glb === 0, 'bloco');
      rd.dispose();
    }
    ck(out.orcamento14.triangulos < out.todos40.triangulos, 'orçamento reduz triângulos');
    return out;
  },
};
})();
