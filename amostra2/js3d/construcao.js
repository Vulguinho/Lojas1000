// Lojas 1000 — Estudo experimental de câmera 3D
// [ESTUDO EXPERIMENTAL] Teste de construção por grade (complemento obrigatório pedido pelo Ítalo
// em 09/12/2026 à aprovação do estudo): posicionar móvel direto na tela, prévia semitransparente,
// tiles válidos em verde e inválidos em vermelho, bloqueio de sobreposição e de áreas proibidas,
// confirmar/cancelar — tudo testável em qualquer ângulo de câmera, porque a conversão de tela para
// grade usa um raio (raycast) contra o plano do piso, não nenhuma posição fixa de câmera.
//
// Ajuste de 09/12/2026 (1), pedido pelo Ítalo após o teste no aparelho: o botão Confirmar em HTML
// ficava sobre a área de arraste, e o toque nele também reposicionava o móvel (o mesmo toque
// chegava ao canvas por baixo). Troca: 3 botões flutuantes DENTRO da cena 3D (sprites — sempre
// viram de frente pra câmera sozinhos, sem cálculo manual de orientação), abaixo da prévia,
// acompanhando móvel/câmera/zoom a cada quadro. O toque num botão é resolvido ANTES do arraste
// (raio contra os sprites primeiro); se acertar um botão, aquele gesto de 1 dedo fica "consumido"
// e não move mais a prévia nem o botão nem a câmera até soltar o dedo.
//
// Ajuste de 09/12/2026 (2), pedido pelo Ítalo após nova rodada de teste:
//  a) Disposição triangular dos botões (pra evitar toque acidental entre eles): Confirmar à
//     esquerda, Cancelar à direita (como já estava), Girar no centro e um pouco mais baixo.
//  b) Correção do eixo de rotação: o móvel girava em torno do canto da grade (gx,gy), não do seu
//     centro — rotações consecutivas faziam a peça "andar". Causa: o centro era recalculado a
//     cada giro a partir da grade JÁ arredondada do passo anterior, então o arredondamento se
//     acumulava (erro de até 0,5 tile por giro, em cadeia). Correção: agora existe um único
//     "centro" contínuo por construção (`ativo.centro`), atualizado só pelo arraste (mover()); o
//     giro NUNCA recalcula esse centro a partir da grade — só muda a orientação e arredonda de
//     nenhum outro valor mais se não o centro, que fica fixo. Isso garante: nenhum acúmulo de erro
//     entre giros sucessivos, e depois de 4 giros (360°) a grade volta a ser EXATAMENTE a mesma
//     (mesma função pura aplicada aos mesmos w/h/rotação/centro de antes). Para peças retangulares
//     (w≠h), uma pequena diferença de até meio tile entre a posição exibida em orientações
//     diferentes é matematicamente inevitável mantendo os dois cantos sempre em interseções
//     inteiras da grade (não existe centro contínuo que sirva ao mesmo tempo pra uma pegada 1×2 E
//     para a pegada girada 2×1, ambas com cantos inteiros) — mas essa diferença NUNCA se acumula:
//     ela só aparece comparando 0°↔90°/270°, nunca 0°↔180°/360°, e a peça nunca "caminha".
//
// Estudo 2 (09/12/2026) — suporte a múltiplos pavimentos: `criarConstrucao` agora aceita um
// parâmetro opcional `pisos` (lista de { nome, y, piso, areasProibidas, objetos }). Quando
// presente, a construção passa a mirar sempre o pavimento ATIVO (`definirPisoAtivo(nome)`), com o
// plano de raio na altura Y daquele pavimento. Quando `pisos` é omitido (chamada do Estudo 1,
// index.html, sem alterações), o comportamento é EXATAMENTE o mesmo de antes: um único pavimento
// implícito em y=0, usando os parâmetros `piso`/`areasProibidas`/`objetos` recebidos diretamente —
// nenhum teste ou funcionalidade aprovada do Estudo 1 muda de comportamento.
// Também aceita `aoConfirmar(nomePiso, grade)`, chamado só quando uma construção é confirmada com
// sucesso — usado pelo Estudo 2 para atualizar a grade de navegação dos personagens.

import * as THREE from './vendor/three.module.min.js';

function criarTextura(simbolo, corFundo) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = corFundo;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffffb0';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(simbolo, 64, 70);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function criarConstrucao({ scene, camera, camEstado, objetos, piso, areasProibidas, pisos, aoConfirmar, aoEditar, aoRemover, limiteInferiorNDC, tamanhoBotaoPx, alturaTelaPx, grupos = null, validarExtra = null, antesDeConfirmar = null }) {
  // [3.11 D-357] validarExtra(ctx) → {ok, tiles?, motivo?}; opcional. Sem ela o comportamento é idêntico ao anterior.
  let motivoInvalido = null;
  const tilesExtra = new THREE.Group(); // tiles vermelhos extras (acessos tapados); reaproveitado
  tilesExtra.visible = false; scene.add(tilesExtra);
  function ocultarTilesExtra() { tilesExtra.visible = false; motivoInvalido = null; }
  function pintarTilesExtra(tiles, mundo, baseY) {
    while (tilesExtra.children.length < tiles.length) tilesExtra.add(criarTileMesh());
    tilesExtra.scale.setScalar(mundo.escala);
    tilesExtra.position.set(mundo.x - ativo.gradeAtual.x * mundo.escala, baseY, mundo.y - ativo.gradeAtual.y * mundo.escala);
    tilesExtra.children.forEach((t, k) => {
      t.visible = k < tiles.length;
      if (k < tiles.length) { t.position.set(tiles[k].x + 0.5, 0.03, tiles[k].y + 0.5); t.material.color.set(0xe74c3c); }
    });
    tilesExtra.visible = tiles.length > 0;
  }

  // [M5.2] o móvel construído vive no grupo do seu pavimento: herda a transformação e a ocultação do andar.
  // A grade é local ao piso, como a navegação. Só a prévia e os controles usam o mundo.
  const grupoDo = nome => (grupos && grupos[nome]) || null;
  function anexar(mesh, nome) {
    mesh.userData.construido = true;
    mesh.material.transparent = true; // acompanha o esmaecimento do andar na troca de câmera
    const g = grupoDo(nome);
    if (!g) return;
    const { x, y, w, h } = ativo.gradeAtual;
    const baseLocal = (pisoAtivo().y - g.position.y) / g.scale.y;
    g.add(mesh);
    mesh.scale.setScalar(1);
    mesh.position.set(x + w / 2, baseLocal + ativo.def.alt / 2, y + h / 2);
  }
  const raycaster = new THREE.Raycaster();

  // normaliza para a representação multi-pavimento internamente, mesmo quando chamado do jeito
  // antigo (Estudo 1) — assim só existe UM caminho de código para raciocinar/testar
  const listaPisos = pisos && pisos.length ? pisos : [{ nome: '_unico', y: 0, piso, areasProibidas, objetos }];
  let pisoAtivoNome = listaPisos[0].nome;
  function pisoAtivo() { return listaPisos.find(p => p.nome === pisoAtivoNome); }
  function planoAtivo() { return new THREE.Plane(new THREE.Vector3(0, 1, 0), -pisoAtivo().y); }

  // Os grupos dos pavimentos têm translação e escala uniforme. A rotação
  // da vista pertence à câmera. Nunca gravar essas dimensões na ocupação.
  function gradeMundo() {
    if (!ativo?.gradeAtual) return null;
    const { x, y, w, h } = ativo.gradeAtual;
    const g = grupoDo(pisoAtivoNome);
    const escala = g?.scale.x ?? 1;
    return {
      x: (g?.position.x ?? 0) + x * escala,
      y: (g?.position.z ?? 0) + y * escala,
      w: w * escala, h: h * escala, alt: ativo.def.alt * escala, escala,
    };
  }

  function definirPisoAtivo(nome) {
    if (!listaPisos.some(p => p.nome === nome)) return;
    if (ativo && ativo.edicao) return; // [M4.9] em edição o pavimento só muda por mudarPisoEdicao()
    pisoAtivoNome = nome;
    cancelar(); // troca de pavimento cancela qualquer construção em andamento (evita ambiguidade)
  }

  // sprites dos 3 botões flutuantes — criados uma vez, reaproveitados em toda construção
  function criarBotao(simbolo, cor) {
    const mat = new THREE.SpriteMaterial({ map: criarTextura(simbolo, cor), transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.renderOrder = 1000;
    sp.visible = false;
    scene.add(sp);
    return sp;
  }
  const btnRotacionar = criarBotao('↻', '#2563eb');
  const btnConfirmar = criarBotao('✓', '#1f9d55');
  const btnCancelar = criarBotao('✕', '#c0392b');
  const btnRemover = criarBotao('🗑', '#7f1d1d'); // [M4.9] só aparece na edição de um objeto já construído
  const botoes = [btnRotacionar, btnConfirmar, btnCancelar];
  const botoesAtivos = () => (ativo && ativo.edicao ? [...botoes, btnRemover] : botoes);
  const ocultarBotoes = () => { for (const b of [...botoes, btnRemover]) b.visible = false; };

  let ativo = null; // { def, mesh, tilesGrupo, gradeAtual: {x,y}, valido, rotacaoGraus }

  function sobrepoe(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function validar(gradeCand) {
    const p = pisoAtivo();
    const dentroDoChao = gradeCand.x >= p.piso.x && gradeCand.y >= p.piso.y &&
      gradeCand.x + gradeCand.w <= p.piso.x + p.piso.w && gradeCand.y + gradeCand.h <= p.piso.y + p.piso.h;
    if (!dentroDoChao) return false;
    // Os patamares são caminháveis, mas precisam continuar livres de móveis.
    if (p.reservasConstrucao?.some(area => sobrepoe(gradeCand, area))) return false;
    const proprio = ativo && ativo.edicao ? ativo.edicao.entrada : null; // [M4.9] a prévia ignora o próprio objeto (a navegação NÃO)
    for (const o of p.objetos) if (o !== proprio && sobrepoe(gradeCand, o.grade)) return false;
    for (const a of (p.areasProibidas || [])) if (sobrepoe(gradeCand, a)) return false;
    return true;
  }

  // pegada efetiva (largura/altura de grade) considerando a rotação de 90° em 90° — a 90°/270°
  // a pegada gira: o que era largura vira profundidade e vice-versa (grade continua alinhada aos
  // eixos, só troca de orientação — D-461: "preservar coordenadas e construção por grade")
  function pegadaEfetiva(def, rotacaoGraus) {
    const girado = rotacaoGraus === 90 || rotacaoGraus === 270;
    return girado ? { w: def.h, h: def.w } : { w: def.w, h: def.h };
  }

  function criarTileMesh() {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0x2ecc71, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 999; // sempre visível por cima da prévia semitransparente
    return mesh;
  }

  function iniciar(def) {
    cancelar(); // garante que não há prévia anterior pendurada
    const geo = new THREE.BoxGeometry(def.w, def.alt, def.h);
    const mat = new THREE.MeshLambertMaterial({ color: def.cor, transparent: true, opacity: 0.55, depthTest: true });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    const tilesGrupo = new THREE.Group();
    for (let i = 0; i < def.w * def.h; i++) tilesGrupo.add(criarTileMesh());
    scene.add(tilesGrupo);
    ativo = { def, mesh, tilesGrupo, gradeAtual: null, valido: false, rotacaoGraus: 0, centro: null };
    for (const b of botoes) b.visible = true;
  }

  // reaplica a grade (mesmo centro aproximado) com a pegada atual — usado tanto no arraste quanto
  // logo depois de girar, pra não precisar duplicar a lógica de validação/pintura dos tiles
  function aplicarGrade(gx, gy) {
    const { def, rotacaoGraus } = ativo;
    const { w, h } = pegadaEfetiva(def, rotacaoGraus);
    const gradeCand = { x: gx, y: gy, w, h };
    let valido = validar(gradeCand), extra = null;
    if (valido && validarExtra) {
      extra = validarExtra({ def, pavimento: pisoAtivoNome, grade: gradeCand, rotacaoGraus, objetoId: ativo.edicao ? ativo.edicao.entrada.objetoId : undefined });
      if (extra && extra.ok === false) valido = false; else extra = null;
    }
    motivoInvalido = extra ? (extra.motivo || null) : null;
    const baseY = pisoAtivo().y;
    ativo.gradeAtual = gradeCand;
    ativo.valido = valido;
    const mundo = gradeMundo();
    ativo.mesh.scale.setScalar(mundo.escala);
    ativo.mesh.position.set(mundo.x + mundo.w / 2, baseY + mundo.alt / 2, mundo.y + mundo.h / 2);
    ativo.tilesGrupo.scale.setScalar(mundo.escala);
    ativo.tilesGrupo.position.set(mundo.x, baseY, mundo.y);
    ativo.mesh.rotation.y = THREE.MathUtils.degToRad(rotacaoGraus);
    ativo.mesh.material.color.set(valido ? 0x2ecc71 : 0xe74c3c);
    let i = 0;
    for (let ix = 0; ix < w; ix++) for (let iy = 0; iy < h; iy++) {
      const t = ativo.tilesGrupo.children[i++];
      t.visible = true;
      t.position.set(ix + 0.5, 0.02, iy + 0.5);
      t.material.color.set(valido ? 0x2ecc71 : 0xe74c3c);
    }
    // sobra de tiles (quando a pegada girada usa menos células que o total alocado — não acontece
    // aqui pois w*h não muda com a rotação de 90°, mas fica defensivo caso catálogo mude no futuro)
    for (; i < ativo.tilesGrupo.children.length; i++) ativo.tilesGrupo.children[i].visible = false;
    if (extra && extra.tiles && extra.tiles.length) pintarTilesExtra(extra.tiles, mundo, baseY); else tilesExtra.visible = false;
    posicionarBotoes();
  }

  // deriva o canto (gx,gy) a partir do ÚNICO centro contínuo armazenado + da pegada efetiva atual,
  // e pinta/valida nessa posição — chamado tanto pelo arraste quanto pelo giro, sempre a partir do
  // mesmo `ativo.centro`, nunca de uma grade já arredondada (é isso que elimina o acúmulo de erro)
  function aplicarCentro() {
    const { def, rotacaoGraus, centro } = ativo;
    const { w, h } = pegadaEfetiva(def, rotacaoGraus);
    aplicarGrade(Math.round(centro.x - w / 2), Math.round(centro.z - h / 2));
  }

  function mover(ndcX, ndcY) {
    if (!ativo) return;
    raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);
    const alvo = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(planoAtivo(), alvo)) return;
    // o arraste É a única ação que atualiza o centro contínuo (independente do ângulo de câmera,
    // pois vem de um raio contra o plano do piso, não de coordenada de tela)
    grupoDo(pisoAtivoNome)?.worldToLocal(alvo);
    ativo.centro = { x: alvo.x, z: alvo.z };
    aplicarCentro();
  }

  function girar() {
    if (!ativo) return;
    // só muda a orientação — o centro (ativo.centro) fica intocado, de propósito (ver nota no
    // topo do arquivo: é isso que impede a peça de "andar" em giros consecutivos)
    ativo.rotacaoGraus = (ativo.rotacaoGraus + 90) % 360;
    aplicarCentro();
  }

  // posiciona os 3 botões em TRIÂNGULO (pedido do Ítalo, pra evitar toque acidental entre eles):
  // Confirmar à esquerda e Cancelar à direita, na mesma altura; Girar no centro, mais baixo — por
  // serem sprites, cada um já vira de frente pro jogador sozinho, em qualquer azimute/inclinação.
  // "Mais baixo" usa só o eixo Y (pra cima do mundo): como a inclinação da câmera é sempre fixa e
  // só o azimute gira (em torno do próprio eixo Y), um deslocamento em Y projeta pra baixo na tela
  // de forma consistente, em qualquer ângulo de rotação da câmera.
  function posicionarBotoes() {
    // antes do primeiro mover() (1º quadro logo após escolher o móvel na paleta, dedo ainda não
    // tocou a tela), ainda não há gradeAtual — fica esperando o primeiro mover() posicionar
    if (!ativo || !ativo.gradeAtual) return;
    const gradeAtual = gradeMundo();
    const { w, h, alt } = gradeAtual;
    const cx = gradeAtual.x + w / 2, cz = gradeAtual.y + h / 2;
    const direita = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    // escala e espaçamento compensam o zoom, pra ficarem com tamanho de toque confortável e
    // constante na tela, mesmo a câmera ortográfica mudando de escala (mesma ideia da "escala
    // inversa das etiquetas" já usada na câmera da Amostra 2)
    // [MIGRAÇÃO ETAPA 4] botões ~40% maiores (pedido após o teste no celular): 0,62→0,87,
    // 0,95→1,33, 0,6→0,84 (espaçamento e queda crescem junto, para continuarem separados)
    // [MIGRAÇÃO ETAPA 4] tamanho DINÂMICO: se `tamanhoBotaoPx(zoom)` for fornecido, o botão (que é a
    // própria área clicável — o sprite) tem esse tamanho em pixels de tela, convertido para unidades
    // de mundo pela câmera; espaçamento e queda crescem na mesma proporção (0,95/0,62 e 0,6/0,62 do
    // tamanho, as mesmas razões de antes), então os três continuam separados em qualquer tamanho.
    // Sem a função, mantém o tamanho fixo de antes (0,87/zoom).
    const FATOR_BOTOES = 1.4;
    let escala;
    if (tamanhoBotaoPx) {
      const alturaTela = alturaTelaPx ? alturaTelaPx() : window.innerHeight;
      escala = tamanhoBotaoPx(camEstado.zoom) * (camera.top - camera.bottom) / alturaTela;
    } else escala = 0.62 * FATOR_BOTOES / camEstado.zoom;
    const esp = escala * (0.95 / 0.62);
    const queda = escala * (0.6 / 0.62);
    // Estudo 2, correção da rodada de 09/12/2026 (7): a altura dos botões era um valor fixo do
    // mundo (0,12), que no Estudo 1 (piso único em y=0) fica logo acima do chão. Com múltiplos
    // pavimentos, e sobretudo com o pavimento superior agora acompanhando a elevação visual ao
    // vivo (pisoAtivo().y pode chegar a dezenas de unidades), um valor fixo deixava os botões bem
    // abaixo da prévia real — perto do chão do térreo, na prática — e em certos ângulos de câmera
    // essa posição baixa demais projetava na tela sob a barra de botões fixa (HTML) do rodapé,
    // "engolindo" o toque antes de chegar aos botões 3D. Corrigido: a altura parte da altura REAL
    // do pavimento ativo (mesma base usada na prévia/tiles), não de um valor fixo do mundo.
    const alturaTopo = pisoAtivo().y + 0.12;
    // [MIGRAÇÃO ETAPA 4] o grupo de botões fica ABAIXO do móvel na tela (nunca sobre o centro dele):
    // desce do centro, ao longo do "para cima" da câmera, até passar a borda inferior da caixa do
    // móvel (pegada + altura) mais meio botão e uma folga — vale em qualquer ângulo/zoom/tamanho.
    const cima = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
    const yBase = pisoAtivo().y;
    const c0 = new THREE.Vector3(cx, yBase, cz);
    let minDot = 0;
    for (const x of [gradeAtual.x, gradeAtual.x + w]) for (const z of [gradeAtual.y, gradeAtual.y + h])
      for (const y of [yBase, yBase + alt]) minDot = Math.min(minDot, new THREE.Vector3(x, y, z).sub(c0).dot(cima));
    const descida = -minDot + escala * 0.5 + escala * 0.3;
    const base = new THREE.Vector3(cx, alturaTopo, cz).addScaledVector(cima, -descida);
    btnConfirmar.position.copy(base).addScaledVector(direita, -esp);
    btnCancelar.position.copy(base).addScaledVector(direita, esp);
    btnRotacionar.position.copy(base); btnRotacionar.position.y -= queda; // centro, mais baixo — forma o triângulo
    if (ativo.edicao) { // [M4.9] na edição, girar e remover dividem a linha de baixo (lado a lado, separados)
      btnRotacionar.position.addScaledVector(direita, -esp * 0.5);
      btnRemover.position.copy(base); btnRemover.position.y -= queda; btnRemover.position.addScaledVector(direita, esp * 0.5);
    }
    for (const b of botoesAtivos()) b.scale.set(escala, escala, 1);
    btnConfirmar.material.opacity = ativo.valido ? 1 : 0.35;

    // Estudo 2, correção da rodada de 09/12/2026 (8), pedido do Ítalo ("solução que ELIMINE, não
    // apenas reduza"): em vez de só aproximar a altura dos botões da altura real do pavimento (o
    // que reduzia a chance de sobreposição com a barra fixa (HTML) do rodapé, mas não garantia
    // nada para todo ângulo/zoom/posição de grade possível), agora limitamos a posição dos botões
    // diretamente em ESPAÇO DE TELA, todo quadro: cada botão é projetado pra NDC e, se qualquer uma
    // de suas bordas (não só o centro — por isso somamos aqui a meia-largura/meia-altura do
    // próprio sprite) ultrapassar a área seguramente visível/tocável da tela, a posição é
    // "empurrada" de volta pra dentro em espaço de tela — e só então convertida de volta pra
    // espaço 3D (projetar/desprojetar numa câmera ortográfica é uma transformação exata, sem a
    // distorção que teria numa câmera em perspectiva), preservando o visual do botão (ele só
    // desliza na tela, nunca muda de tamanho/orientação). Dois limites independentes, achados por
    // dois motivos diferentes nos testes desta rodada:
    //  - de BAIXO: pra nunca cair atrás da barra de botões fixa (HTML) do rodapé — depende da
    //    altura REAL dessa barra (varia com o tamanho da tela), por isso vem de fora
    //    (`limiteInferiorNDC`, fornecido pelo Estudo 2, recalculado a cada chamada).
    //  - dos LADOS (esquerda/direita): o deslocamento horizontal dos botões confirmar/cancelar
    //    (`esp`, acima) é um valor fixo em unidades de MUNDO; numa tela estreita/retrato, o
    //    frustum ortográfico horizontal é proporcionalmente mais estreito (escala com o aspect
    //    ratio), então o MESMO deslocamento em mundo pode jogar um dos dois botões pra fora da
    //    tela — achado testando ângulos/zooms variados no térreo num celular estreito. Esse limite
    //    não depende de nenhum elemento HTML, só do próprio frustum da câmera (sempre -1..1 em
    //    NDC), com uma margem de segurança fixa.
    // Isso vale pros 3 botões e pra qualquer um dos dois pavimentos, sem exceção — é uma garantia
    // por construção, não uma redução estatística da chance de o botão ficar inacessível.
    {
      // meia-altura/meia-largura do sprite em NDC: o frustum ortográfico tem altura
      // (camera.top-camera.bottom) e largura (camera.right-camera.left) em unidades de mundo,
      // mapeadas pro intervalo NDC [-1,1] (2 unidades) em cada eixo — então a meia-altura/
      // meia-largura do sprite (escala/2) em mundo vira (escala/2)*2/extensão = escala/extensão.
      const metadeAlturaNdc = escala / (camera.top - camera.bottom);
      const metadeLarguraNdc = escala / (camera.right - camera.left);
      const MARGEM_LADO_NDC = 0.04; // margem de segurança extra nas bordas esquerda/direita
      const ndcMinimoYCentro = limiteInferiorNDC ? limiteInferiorNDC() + metadeAlturaNdc : -Infinity;
      const ndcMinimoXCentro = -1 + MARGEM_LADO_NDC + metadeLarguraNdc;
      const ndcMaximoXCentro = 1 - MARGEM_LADO_NDC - metadeLarguraNdc;
      for (const b of botoesAtivos()) {
        const ndc = b.position.clone().project(camera);
        let mudou = false;
        if (ndc.y < ndcMinimoYCentro) { ndc.y = ndcMinimoYCentro; mudou = true; }
        if (ndc.x < ndcMinimoXCentro) { ndc.x = ndcMinimoXCentro; mudou = true; }
        else if (ndc.x > ndcMaximoXCentro) { ndc.x = ndcMaximoXCentro; mudou = true; }
        if (mudou) b.position.copy(ndc.unproject(camera));
      }
    }
  }

  // testa se o toque (NDC) acertou algum botão flutuante — chamado ANTES de mover a prévia
  function testarBotao(ndcX, ndcY) {
    if (!ativo || !ativo.gradeAtual) return null; // botões só valem depois do 1º mover() posicioná-los
    raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);
    const hits = raycaster.intersectObjects(botoesAtivos(), false);
    if (!hits.length) return null;
    const alvo = hits[0].object;
    if (alvo === btnRotacionar) { girar(); return 'rotacionar'; }
    if (alvo === btnConfirmar) { confirmar(); return 'confirmar'; }
    if (alvo === btnCancelar) { cancelar(); return 'cancelar'; }
    if (alvo === btnRemover) { return 'remover'; } // [M4.9] só sinaliza: a página pede a 2ª confirmação e chama removerEditando()
    return null;
  }

  function confirmar() {
    if (!ativo || !ativo.valido) return false;
    if (ativo.edicao) return confirmarEdicao();
    // [3.11c] gancho de compra: antesDeConfirmar({def, grade, rotacaoGraus}) → {ok, motivo}. Se recusar (ex.: sem saldo), nada é construído
    // e a prévia continua ativa para o jogador cancelar ou tentar de novo. Sem o gancho, o comportamento é idêntico ao anterior.
    if (antesDeConfirmar) {
      const r = antesDeConfirmar({ def: ativo.def, grade: ativo.gradeAtual, rotacaoGraus: ativo.rotacaoGraus });
      if (r && r.ok === false) return false;
    }
    ocultarTilesExtra();
    const { def, gradeAtual, mesh, rotacaoGraus } = ativo;
    mesh.material.transparent = false;
    mesh.material.opacity = 1;
    mesh.material.color.set(def.cor);
    const nomeAnterior = pisoAtivoNome;
    pisoAtivo().objetos.push({ mesh, grade: gradeAtual });
    anexar(mesh, nomeAnterior);
    scene.remove(ativo.tilesGrupo);
    for (const b of botoes) b.visible = false;
    ativo = null;
    if (aoConfirmar) aoConfirmar(nomeAnterior, gradeAtual, { def, rotacaoGraus, mesh }); // 3º argumento opcional (M4.8); chamadas antigas ignoram
    return true;
  }

  function cancelar() {
    ocultarTilesExtra();
    if (!ativo) { ocultarBotoes(); return; }
    if (ativo.edicao) { // [M4.9] restaura EXATAMENTE posição, rotação e aparência originais; não toca registro nem navegação
      const { entrada, original } = ativo.edicao, m = entrada.mesh;
      const gO = grupoDo(original.nomePiso); if (gO) gO.add(m); else scene.add(m); // volta ao grupo do andar original
      m.position.copy(original.posicao); m.scale.copy(original.escala); m.rotation.y = original.rotY;
      m.material.transparent = original.transparent; m.material.opacity = original.opacity; m.material.color.setHex(original.cor);
      scene.remove(ativo.tilesGrupo); ocultarBotoes(); ativo = null; return;
    }
    scene.remove(ativo.mesh);
    scene.remove(ativo.tilesGrupo);
    for (const b of botoes) b.visible = false;
    ativo = null;
  }

  // ---------- [M4.9] edição de um objeto JÁ CONSTRUÍDO ----------
  // `entrada` = item de pisos.<pav>.objetos ({mesh, grade, objetoId, def}). Durante a edição a entrada continua na lista
  // (a posição original segue ocupada para funcionários/navegação); só a validação da prévia ignora o próprio objeto.
  function editar(entrada, nomePiso, def, rotacaoGraus = 0) {
    cancelar();
    if (!listaPisos.some(p => p.nome === nomePiso) || !entrada || !entrada.mesh) return false;
    pisoAtivoNome = nomePiso;
    const m = entrada.mesh;
    const original = { posicao: m.position.clone(), escala: m.scale.clone(), rotY: m.rotation.y, transparent: m.material.transparent, opacity: m.material.opacity,
      cor: m.material.color.getHex(), grade: { ...entrada.grade }, rotacaoGraus, nomePiso };
    m.visible = true;
    scene.attach(m); // [M5.2] durante a edição a prévia fica no mundo (coordenadas de tela), como antes
    const tilesGrupo = new THREE.Group();
    for (let i = 0; i < def.w * def.h; i++) tilesGrupo.add(criarTileMesh());
    scene.add(tilesGrupo);
    m.material.transparent = true; m.material.opacity = 0.55;
    const g = entrada.grade;
    ativo = { def, mesh: m, tilesGrupo, gradeAtual: null, valido: true, rotacaoGraus, centro: { x: g.x + g.w / 2, z: g.y + g.h / 2 },
      edicao: { entrada, original } };
    for (const b of botoesAtivos()) b.visible = true;
    aplicarCentro();
    return true;
  }

  // troca o pavimento da prévia em edição (o centro continua o mesmo; só a validade pode mudar)
  function mudarPisoEdicao(nome) {
    if (!ativo || !ativo.edicao || !listaPisos.some(p => p.nome === nome)) return false;
    pisoAtivoNome = nome;
    aplicarCentro();
    return true;
  }
  // reaplica a prévia (usado a cada quadro porque a altura do pavimento superior acompanha a elevação visual)
  function reaplicarEdicao() { if (ativo && ativo.edicao && ativo.gradeAtual) aplicarCentro(); }

  function confirmarEdicao() {
    ocultarTilesExtra();
    const { def, gradeAtual, mesh, rotacaoGraus, edicao } = ativo;
    const { entrada, original } = edicao;
    const nomeDestino = pisoAtivoNome, nomeOrigem = original.nomePiso;
    mesh.material.transparent = original.transparent; mesh.material.opacity = original.opacity; mesh.material.color.setHex(original.cor);
    if (nomeDestino !== nomeOrigem) { // muda de andar: a MESMA entrada (mesmo objeto/objetoId) passa de uma lista para a outra
      const lo = listaPisos.find(p => p.nome === nomeOrigem).objetos, i = lo.indexOf(entrada);
      if (i >= 0) lo.splice(i, 1);
      listaPisos.find(p => p.nome === nomeDestino).objetos.push(entrada);
    }
    entrada.grade = { ...gradeAtual };
    anexar(mesh, nomeDestino); // o móvel passa a viver no grupo do andar de destino
    scene.remove(ativo.tilesGrupo); ocultarBotoes(); ativo = null;
    if (aoEditar) aoEditar({ entrada, nomeOrigem, gradeOrigem: original.grade, nomeDestino, gradeNova: entrada.grade, rotacaoGraus, rotacaoOrigem: original.rotacaoGraus, def, mesh });
    return true;
  }

  // remoção definitiva (a página já pediu a 2ª confirmação ao jogador)
  function removerEditando() {
    if (!ativo || !ativo.edicao) return false;
    ocultarTilesExtra();
    const { entrada, original } = ativo.edicao;
    const lista = listaPisos.find(p => p.nome === original.nomePiso).objetos, i = lista.indexOf(entrada);
    if (i >= 0) lista.splice(i, 1);
    entrada.mesh.removeFromParent();
    if (entrada.mesh.geometry) entrada.mesh.geometry.dispose();
    if (entrada.mesh.material) entrada.mesh.material.dispose();
    scene.remove(ativo.tilesGrupo); ocultarBotoes(); ativo = null;
    if (aoRemover) aoRemover({ entrada, nomePiso: original.nomePiso, grade: original.grade });
    return true;
  }

  return {
    editar, mudarPisoEdicao, reaplicarEdicao, removerEditando,
    get editando() { return ativo && ativo.edicao ? (ativo.edicao.entrada.objetoId || true) : null; },
    iniciar, mover, girar, confirmar, cancelar, testarBotao, definirPisoAtivo,
    get pisoAtivoNome() { return pisoAtivoNome; },
    // chamado a cada quadro pelo laço principal (não só ao mover/girar) — os botões têm que
    // continuar alinhados ao eixo "direita" da câmera mesmo girando só a câmera (2 dedos), sem
    // tocar na prévia
    atualizarBotoes: () => posicionarBotoes(),
    // só para o teste automatizado mirar o toque exatamente onde o botão está, sem adivinhar
    // coordenadas de tela — o mesmo princípio do gancho __ndcDeMundo já usado no estudo
    posicoesBotoes: () => ({
      girar: btnRotacionar.position.clone(),
      confirmar: btnConfirmar.position.clone(),
      cancelar: btnCancelar.position.clone(),
      remover: btnRemover.position.clone(),
    }),
    get rotacaoGraus() { return ativo ? ativo.rotacaoGraus : null; },
    get gradeMundo() { return gradeMundo(); },
    get gradeAtual() { return ativo ? { ...ativo.gradeAtual } : null; },
    get malha() { return ativo ? ativo.mesh : null; }, // [3.10] leitura da malha da prévia (indicador de frente da prateleira de TV)
    get ativo() { return !!ativo; },
    get motivoInvalido() { return ativo && !ativo.valido ? motivoInvalido : null; },
    get valido() { return !!ativo && ativo.valido; },
  };
}
