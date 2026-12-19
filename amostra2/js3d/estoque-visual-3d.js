// Etapa 3.10 — esvaziamento/preenchimento visual simples dos expositores comerciais (D-571/D-575/D-576, versão TESTE).
// Só representação: o número de TVs desenhadas é um ESTÁGIO (0–6) da fração exposta/capacidade, sem correspondência 1:1.
// Fonte de verdade = comercio.painel(objetoId). Nunca altera estoque.
//
// CONVENÇÃO DE FRENTE (setor_tv, pegada 1×2): a FRENTE é a face longa em +x LOCAL da malha (a caixa tem
// largura def.w=1 em x e profundidade def.h=2 em z). Com rotacaoGraus=0 a frente aponta para LESTE na grade; a malha gira com
// mesh.rotation.y = degToRad(rotacaoGraus) (construcao.js), então a frente gira junto: 0° leste (+x), 90° norte (-y),
// 180° oeste (-x), 270° sul (+y). Painel de frente, TVs e telas são FILHOS da malha (espaço local): acompanham mover,
// girar e trocar de andar sem recalcular nada, e nunca ficam dentro do móvel. Os acessos de clientes/vendedores usam a
// mesma convenção (postos-trabalho.js).
//
// 3.11d — INDICADOR DE FRENTE na construção/edição (todos os expositores e áreas de exposição): seta (chevron) no piso, clara com
// contorno escuro, filha da malha (gira, move e troca de andar junto). Aparece só enquanto o objeto está em prévia/edição
// (`indicarFrente(malha, def)` chamado a cada quadro) e some ao confirmar/cancelar. Independe do GLB. Não toca em validação/colisão/acesso.
// FRENTE por estrutura (espaço local da malha): expositores = +x local (como setor_tv e o +X do kit GLB); áreas de exposição direta =
// lado de acesso principal definido aqui: sofá e cama +z local (frente do sofá; pés da cama), lavadora e refrigerador +x local.
//
// 3.11c (D-651/D-653/D-654/D-656) — acrescenta, sem mudar o que já existia:
//  * GLB do kit 3D 02: a prateleira de TV usa expositor_tv_<versão>.glb e as TVs usam televisor_<raridade>.glb nos slots do modelo
//    (frente +X do GLB = frente +x da malha, então as 4 rotações funcionam sem conta extra). Sem o GLB: placeholder anterior.
//  * Evolução visual imediata: a versão do registro (`reg.def.versao`) escolhe o modelo/tom a cada atualização.
//  * Áreas de exposição direta (sofá, cama, lavadora, refrigerador): marcação da área vazia; a peça aparece quando há unidade exposta.
//  * Demais expositores (portáteis, celulares, ar): volume provisório + unidades pequenas sobre ele, conforme as expostas.
//
// 3.12a — GLBs dos kits 03 (linha branca), 04 (sala), 05 (quarto) e 07 (portáteis): sofá, cama, lavadora, refrigerador e prateleira de portáteis usam o
// modelo da raridade do objeto (`modelos.encaixar`: escala uniforme à pegada local w×h, centralizado, frente do GLB girada para a frente do objeto — +z sofá/cama,
// +x demais). Os kits carregam sob demanda na 1ª vez que o objeto aparece (sem mexer no pré-carregamento das TVs). A caixa lógica segue existindo (picking/colisão)
// e fica invisível com o GLB. Unidades da prateleira de portáteis usam cafeteira/aspirador/celular quando carregados. Sem o GLB (falha/carregando): visual anterior.
// Sem modelo no kit (fica placeholder): expositor de celulares (1×1, a vitrine 1×2 ficaria a ~0,5×) e expositor de ar-condicionado (sem modelo coerente).
import * as THREE from './vendor/three.module.min.js';
import { nomeExpositorTV, nomeTelevisor, nomeModeloEstrutura, MODELO_DE_PRODUTO } from './modelos-glb.js';

const ESTAGIOS = 6; // TESTE: quantidade máxima de TVs desenhadas por prateleira (placeholder; com GLB vale o nº de slots do modelo)
const COR_UNIDADE = { cafeteira: 0x2a2f3a, aspirador: 0x3f82cc, celular: 0x7c6be0, 'ar-condicionado': 0xf4f6f8, chapinha: 0xd2477a, notebook: 0x8d98a8, 'caixa-som': 0x111318 }; // [3.14] chapinha/notebook/caixa-som: unidades provisórias

// [3.14 correção] chapinha sem GLB no kit: forma procedural (duas placas escuras com cabo rosa), do tamanho de uma abertura de prateleira
function criarChapinha(escala = 1) {
  const g = new THREE.Group(), esc = new THREE.MeshLambertMaterial({ color: 0x2b2f38 }), rosa = new THREE.MeshLambertMaterial({ color: 0xd2477a });
  for (const y of [0.025, 0.075]) { const placa = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.07), esc); placa.position.set(0.04, y, 0); g.add(placa); }
  const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.075), rosa); cabo.position.set(-0.19, 0.05, 0); g.add(cabo);
  g.scale.setScalar(escala); g.userData.chapinha = true; return g;
}
const COR_FAIXA = { comum: 0xc0c7d0, premium: 0xe3b23c }; // faixa de versão (visual provisório)
const FRENTE_LOCAL = { sofa: [0, 1], cama: [0, 1] }; // [x, z] no espaço local da malha; padrão [1, 0]
export const frenteLocalDe = estruturaId => FRENTE_LOCAL[estruturaId] ?? [1, 0];
// Adultos GLB têm ~1,2 unidade de altura; limites exclusivamente visuais, sem alterar o grid lógico.
const PROPORCAO_PECA = {
  sofa: { fatorEscala: 0.70, alturaMax: 0.80 },
  cama: { fatorEscala: 1, alturaMax: 0.63, profundidadeMax: 1.65 },
  lavadora: { fatorEscala: 1, alturaMax: 0.76 },
  setor_refrigerador: { fatorEscala: 1, alturaMax: 1.45 },
};
const COR_AREA = { simples: 0xe9dfc0, comum: 0xd3d9df, premium: 0xe3c46b };

// peças de exposição direta (provisório, mesma linguagem de caixas simples da arte atual); (w,h) = pegada sem rotação
function criarPecaDireta(estruturaId, versao, w, h, qtd = 1) {
  const g = new THREE.Group(); g.name = 'peca-direta';
  const caixa = (x, y, z, lx, ly, lz, cor) => { const m = new THREE.Mesh(new THREE.BoxGeometry(lx, ly, lz), new THREE.MeshLambertMaterial({ color: cor })); m.position.set(x, y + ly / 2, z); g.add(m); return m; };
  const prem = versao === 'premium', com = versao === 'comum';
  if (estruturaId === 'sofa') {
    const cor = prem ? 0x8a5a44 : com ? 0xc98a3d : 0xd8c7a1;
    caixa(0, 0, 0.12 * h, w * 0.9, 0.4, h * 0.6, cor);                    // assento
    caixa(0, 0.4, -0.34 * h, w * 0.9, 0.5, h * 0.2, cor);                 // encosto (costas em -z; frente do sofá = +z)
    caixa(-w * 0.45 + 0.1, 0.4, 0.12 * h, 0.2, 0.25, h * 0.6, cor);       // braços
    caixa(w * 0.45 - 0.1, 0.4, 0.12 * h, 0.2, 0.25, h * 0.6, cor);
    if (prem) caixa(w * 0.45 - 0.35, 0, 0.12 * h + h * 0.6 / 2 + 0.2, 0.7, 0.4, 0.4, cor); // premium em "L" (D-226)
  } else if (estruturaId === 'cama') {
    caixa(0, 0, 0, w * 0.9, 0.35, h * 0.92, 0x8a6b4a);
    caixa(0, 0.35, 0.04 * h, w * 0.84, 0.25, h * 0.8, prem ? 0x5a74b8 : com ? 0x7fa0d8 : 0xb7c7e6);
    caixa(0, 0.35, -h * 0.45, w * 0.9, 0.7, 0.1, 0x6e5238);
  } else if (estruturaId === 'lavadora') {
    caixa(0, 0, 0, w * 0.7, 0.9, h * 0.7, prem ? 0x2b2f36 : com ? 0x9aa3ad : 0xe6e9ec);
  } else { // setor_refrigerador: 1×2 com 1 ou 2 refrigeradores (D-225/D-315)
    const cor = prem ? 0x30343a : com ? 0x9aa3ad : 0xf0f2f4;
    if (qtd >= 2) { caixa(0, 0, -h * 0.25, w * 0.7, 1.5, h * 0.4, cor); caixa(0, 0, h * 0.25, w * 0.7, 1.5, h * 0.4, cor); }
    else caixa(0, 0, 0, w * 0.7, 1.5, h * 0.45, cor);
  }
  // O fallback também respeita os limites de proporção; mantém o pivô no piso.
  const p = PROPORCAO_PECA[estruturaId];
  if (p) {
    const b = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
    g.scale.setScalar(Math.min(p.fatorEscala, (p.alturaMax ?? Infinity) / b.y, (p.profundidadeMax ?? Infinity) / b.z));
  }
  return g;
}

// peça GLB da exposição direta (null enquanto não carregou/falhou -> o chamador usa a caixa provisória)
function criarPecaGLB(modelos, estruturaId, versao, w, h, qtd, piso, frente) {
  const nome = nomeModeloEstrutura(estruturaId, versao); if (!nome || !modelos?.pronto(nome)) return null;
  const g = new THREE.Group(); g.name = 'peca-direta'; g.userData.glb = true;
  const opc = { frente, piso, escalaMax: ESCALA_MAX_PECA, ...PROPORCAO_PECA[estruturaId] };
  if (estruturaId === 'setor_refrigerador' && qtd >= 2 && versao === 'simples') { // dois simples no setor 1×2; evoluído = um só
    for (const dz of [-1, 1]) { const m = modelos.encaixar(nome, w, h / 2, opc); if (!m) return null; m.position.z = dz * h / 4; g.add(m); }
  } else { const m = modelos.encaixar(nome, w, h, opc); if (!m) return null; g.add(m); }
  return g;
}

// modelos: instância de criarModelosGLB (opcional). emEdicao(objetoId) → true enquanto o objeto está em edição.
// infoExpositor(estruturaId) → { exposicaoDireta, capacidade, ... } ou null (de dados/balanceamento-teste.js).
const ESCALA_MAX_PECA = 1.5; // teto da ampliação à pegada (modelos muito menores que a área não são esticados além disso)
export function criarEstoqueVisual3D({ pisos, comercio, modelos = null, emEdicao = () => false, infoExpositor = () => null }) {
  const pedidos = new Set();
  // pede o carregamento sob demanda (uma vez) e reatualiza quando chegar; devolve true se o modelo já está pronto
  function garantir(nome) {
    if (!nome || !modelos?.pronto) return false;
    if (modelos.pronto(nome)) return true;
    if (!pedidos.has(nome) && modelos.carregar) { pedidos.add(nome); Promise.resolve(modelos.carregar(nome)).then(() => atualizar(), () => {}); }
    return false;
  }
  const marcadores = new Map(); // objetoId -> { grupo, estagio, mesh, chave }  (TVs da prateleira)
  const unidades = new Map();   // objetoId -> { grupo, chave, mesh }           (unidades dos demais expositores/áreas)
  const vestidos = new WeakMap(); // mesh -> { modelo, nomeModelo, piso, faixa, versaoFaixa, area }
  const geo = new THREE.BoxGeometry(0.55, 0.36, 0.06);
  const mat = new THREE.MeshLambertMaterial({ color: 0x1b1f27 });
  const tela = new THREE.MeshBasicMaterial({ color: 0x5f8fb8 });
  const geoTela = new THREE.PlaneGeometry(0.47, 0.28);
  const geoFrente = new THREE.BoxGeometry(1, 1, 1);
  const matFrente = new THREE.MeshLambertMaterial({ color: 0x14181f });
  const matFaixa = new THREE.MeshBasicMaterial({ color: 0x5f8fb8 });
  const geoUnidade = new THREE.BoxGeometry(0.3, 0.26, 0.3);
  const dimensoes = mesh => { const g = mesh.geometry?.parameters; return { larg: g?.width ?? 1, alt: g?.height ?? 1.8, prof: g?.depth ?? 2 }; };
  const estruturaDe = reg => reg.def?.estruturaId || reg.def?.tipo || null;
  const versaoDe = reg => reg.def?.versao || 'simples';
  // indicador discreto da frente: painel escuro fino na face +x local, com faixa clara no topo (visível com 0 TVs)
  function marcarFrente(mesh, rotacaoGraus) {
    if (!mesh) return null;
    if (Number.isFinite(rotacaoGraus)) mesh.userData.frenteGraus = rotacaoGraus; // informativo; a rotação real vem de mesh.rotation.y
    let g = mesh.getObjectByName('frente-tv'); if (g) return g;
    const { larg, alt, prof } = dimensoes(mesh);
    g = new THREE.Group(); g.name = 'frente-tv';
    const painel = new THREE.Mesh(geoFrente, matFrente); painel.scale.set(0.04, alt * 0.8, prof * 0.92); painel.position.set(larg / 2 + 0.02, -alt * 0.04, 0);
    const faixa = new THREE.Mesh(geoFrente, matFaixa); faixa.scale.set(0.05, 0.05, prof * 0.92); faixa.position.set(larg / 2 + 0.02, alt * 0.36 + 0.04, 0);
    g.add(painel, faixa); mesh.add(g); return g;
  }
  // ---- indicador de frente (seta no piso) ----
  const indicadores = new Set();
  const forma = (pts, k = 1) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x * k, y * k) : sh.moveTo(x * k, y * k)); const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); return g; };
  const PONTA = [[-0.3, -0.5], [0, -0.5], [0.4, 0], [0, 0.5], [-0.3, 0.5], [0.1, 0]]; // chevron ">" apontando para +x
  const geoSeta = forma(PONTA), geoContorno = forma(PONTA, 1.28);
  const matSeta = new THREE.MeshBasicMaterial({ color: 0xfff1a8, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true });
  const matContorno = new THREE.MeshBasicMaterial({ color: 0x1c2430, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true });
  function criarIndicador(mesh, estruturaId) {
    const { larg, alt, prof } = dimensoes(mesh), f = frenteLocalDe(estruturaId), ehZ = f[1] === 1;
    const face = ehZ ? larg : prof, escala = Math.max(0.75, Math.min(1.15, face * 0.8)), recuo = (ehZ ? prof : larg) / 2 + 0.5 * escala;
    const g = new THREE.Group(); g.name = 'indicador-frente'; g.visible = false;
    const contorno = new THREE.Mesh(geoContorno, matContorno), seta = new THREE.Mesh(geoSeta, matSeta);
    contorno.position.x = -0.04; contorno.renderOrder = 1000; seta.renderOrder = 1001;
    g.add(contorno, seta);
    g.scale.setScalar(escala);
    g.position.set(ehZ ? 0 : recuo, -alt / 2 + 0.06, ehZ ? recuo : 0);
    g.rotation.y = ehZ ? -Math.PI / 2 : 0; // +x do chevron -> +z local
    mesh.userData.frenteLocal = f;
    mesh.add(g); indicadores.add(g);
    return g;
  }
  // mostra o indicador SÓ da malha informada (prévia/edição); malha nula esconde todos. Cria sob demanda para expositores/áreas.
  function indicarFrente(mesh, def) {
    for (const g of [...indicadores]) { if (!g.parent) indicadores.delete(g); else if (g.parent !== mesh) g.visible = false; }
    if (!mesh) return null;
    const id = def?.estruturaId || def?.tipo;
    if (!id || !infoExpositor(id)) return null;
    let g = mesh.getObjectByName('indicador-frente'); if (!g) g = criarIndicador(mesh, id);
    g.visible = true; return g;
  }
  // direção MUNDIAL (x, z) da frente do objeto, a partir do espaço local da malha (para testes e conferência)
  function frenteMundo(mesh) {
    const f = mesh?.userData.frenteLocal ?? [1, 0]; mesh.updateWorldMatrix(true, false);
    const v = new THREE.Vector3(f[0], 0, f[1]).transformDirection(mesh.matrixWorld); return [v.x, v.z];
  }
  const estagioDe = (p, maximo = ESTAGIOS) => !p || !p.capacidade || p.expostas <= 0 ? 0 : Math.max(1, Math.min(maximo, Math.ceil(maximo * p.expostas / p.capacidade)));
  function remover(id) {
    const m = marcadores.get(id); if (!m) return;
    m.grupo.parent?.remove(m.grupo); marcadores.delete(id);
  }
  function removerUnidades(id) {
    const u = unidades.get(id); if (!u) return;
    u.grupo.parent?.remove(u.grupo); unidades.delete(id);
  }
  // ---- TVs: GLB nos slots do expositor (nivel = versão do expositor) ou placeholder anterior ----
  // Distribui em alturas antes de preencher a segunda coluna. Mantém o ID real do slot.
  function ordemPorAndar(slots) {
    const andares = new Map();
    slots.forEach((s, i) => { const y = Math.round(s.posicao.y * 1000); if (!andares.has(y)) andares.set(y, []); andares.get(y).push({ ...s, indice: i }); });
    const linhas = [...andares.keys()].sort((a, b) => b - a).map(y => {
      const fila = andares.get(y).sort((a, b) => b.posicao.z - a.posicao.z);
      // Primeiro os extremos, depois o centro, quando há três apoios.
      return fila.length === 3 ? [fila[0], fila[2], fila[1]] : fila;
    });
    const ordem = [];
    for (let col = 0; col < Math.max(0, ...linhas.map(l => l.length)); col++) for (const l of linhas) if (l[col]) ordem.push(l[col]);
    return ordem;
  }
  const slotsGLB = nivel => modelos?.pronto(nomeTelevisor(nivel)) && modelos.pronto(nomeExpositorTV(nivel)) ? modelos.slotsDe(nomeExpositorTV(nivel)) : [];
  function montar(m, n, nivel, piso) {
    m.grupo.clear();
    const slots = ordemPorAndar(slotsGLB(nivel));
    m.glb = slots.length > 0;
    for (let i = 0; i < n; i++) {
      if (m.glb) {
        const tv = modelos.instanciar(nomeTelevisor(nivel), piso); if (!tv) continue;
        const apoio = slots[i];
        // As TVs continuam dentro do nicho: aumento limitado pela altura/ largura livre.
        const medida = modelos.info(nomeTelevisor(nivel))?.tamanho;
        const escala = medida ? Math.min(1.16, (nivel === 'premium' ? 1.20 : 0.485) / medida.y, (nivel === 'premium' ? 1.82 : 0.81) / medida.z) : 1;
        tv.scale.setScalar(escala);
        tv.position.copy(apoio.posicao); tv.position.x += nivel === 'premium' ? 0.04 : 0.13;
        tv.userData.slot = apoio.indice; tv.userData.glb = true; m.grupo.add(tv);
      } else {
        const tv = new THREE.Mesh(geo, mat), t = new THREE.Mesh(geoTela, tela);
        t.position.z = 0.031; tv.add(t); // tela na face +z da TV
        tv.userData.slot = i; m.grupo.add(tv);
      }
    }
    m.estagio = n;
  }
  // GLB: sem rotação (frente +X do modelo = +x local) e com pivô na base (compensa -altura/2 da malha, centrada na caixa lógica).
  // Placeholder: espaço local da malha, grupo girado de +90° em y leva o +z da TV (tela) para +x local = frente do expositor
  function posicionar(m) {
    const mesh = m.mesh; if (!mesh) return;
    if (m.grupo.parent !== mesh) mesh.add(m.grupo);
    marcarFrente(mesh);
    const { larg, alt, prof } = dimensoes(mesh);
    m.grupo.scale.set(1, 1, 1);
    if (m.glb) { m.grupo.position.set(0, -alt / 2, 0); m.grupo.rotation.set(0, 0, 0); return; }
    m.grupo.position.set(0, 0, 0); m.grupo.rotation.set(0, Math.PI / 2, 0);
    const passo = Math.min(0.9, prof / 2.2);
    for (const tv of m.grupo.children) {
      const i = tv.userData.slot, col = Math.floor(i / 3), nivel = 2 - (i % 3);
      // coluna ao longo do comprimento (z local da malha = x do grupo, invertido pela rotação: simétrico)
      tv.position.set((col - 0.5) * passo, -alt / 2 + 0.45 + nivel * 0.5, larg / 2 + 0.08);
    }
  }
  // ---- visual da própria estrutura: modelo GLB do expositor, faixa de versão, marcação de área ----
  // A caixa lógica (colisão, seleção por toque, prévia verde/vermelha) continua sempre existindo; ela só fica invisível
  // quando há um visual próprio no lugar e o objeto não está em prévia nem em edição.
  function vestir(reg, piso, previa = false) {
    const mesh = reg.mesh, id = estruturaDe(reg); if (!mesh || !id) return;
    let v = vestidos.get(mesh); if (!v) { v = {}; vestidos.set(mesh, v); }
    const versao = versaoDe(reg), { larg, alt, prof } = dimensoes(mesh);
    if (id === 'setor_tv') {
      const nome = nomeExpositorTV(versao);
      if (modelos?.pronto(nome) && (v.nomeModelo !== nome || v.piso !== piso || !v.modelo?.parent)) {
        if (v.modelo) mesh.remove(v.modelo);
        const inst = modelos.instanciar(nome, piso);
        if (inst) { inst.name = 'modelo-expositor'; inst.position.set(0, -alt / 2, 0); mesh.add(inst); v.modelo = inst; v.nomeModelo = nome; v.piso = piso; }
      }
      const f = mesh.getObjectByName('frente-tv'); if (f) f.visible = !v.modelo; // o próprio modelo mostra a frente
    }
    const info = infoExpositor(id), direta = !!info?.exposicaoDireta;
    if (id === 'prateleira_portateis') { // 3.12a: modelo GLB da prateleira (raridade = versão)
      const nome = nomeModeloEstrutura(id, versao);
      if (garantir(nome) && (v.nomeModelo !== nome || v.piso !== piso || !v.modelo?.parent)) {
        if (v.modelo) mesh.remove(v.modelo);
        const inst = modelos.encaixar(nome, larg, prof, { frente: frenteLocalDe(id), piso, escalaMax: ESCALA_MAX_PECA });
        if (inst) { inst.name = 'modelo-expositor'; inst.position.set(0, -alt / 2, 0); mesh.add(inst); v.modelo = inst; v.nomeModelo = nome; v.piso = piso; }
      }
    }
    if (id !== 'setor_tv' && !direta && v.versaoFaixa !== versao) { // faixa de versão nos demais expositores
      if (v.faixa) { mesh.remove(v.faixa); v.faixa = null; }
      if (COR_FAIXA[versao]) {
        const f = new THREE.Mesh(new THREE.BoxGeometry(larg * 1.04, 0.1, prof * 1.04), new THREE.MeshLambertMaterial({ color: COR_FAIXA[versao] }));
        f.name = 'faixa-versao'; f.position.set(0, alt / 2 - 0.2, 0); mesh.add(f); v.faixa = f;
      }
      v.versaoFaixa = versao;
    }
    if (direta && !v.area) { // marcação da área no chão
      const g = new THREE.Group(); g.name = 'area-exposicao';
      const geoA = new THREE.BoxGeometry(larg * 0.96, 0.05, prof * 0.96);
      g.add(new THREE.Mesh(geoA, new THREE.MeshLambertMaterial({ color: COR_AREA.simples })), new THREE.LineSegments(new THREE.EdgesGeometry(geoA), new THREE.LineBasicMaterial({ color: 0x5b4630 })));
      g.position.set(0, -alt / 2 + 0.04, 0); mesh.add(g); v.area = g;
    }
    if (v.faixa) v.faixa.visible = !v.modelo; // com o GLB, a faixa provisória sai (o modelo já carrega a raridade)
    if (v.area) v.area.children[0].material.color.set(COR_AREA[versao] ?? COR_AREA.simples);
    mesh.material.visible = previa || emEdicao(reg.objetoId) || !(v.modelo || v.area);
  }
  // unidades dos demais expositores e das áreas de exposição direta
  function atualizarUnidades(reg, p, piso = 'terreo') {
    const id = estruturaDe(reg), info = infoExpositor(id), direta = !!info.exposicaoDireta, versao = versaoDe(reg);
    const n = direta ? Math.min(p?.expostas ?? 0, p?.capacidade ?? info.capacidade?.[versao] ?? 1) : estagioDe(p, 6);
    const produtos = (p?.porProduto && Object.keys(p.porProduto).filter(k => p.porProduto[k] > 0)) || [];
    if (!produtos.length) produtos.push(p?.produtoId || reg.def?.aceitaProdutos?.[0] || reg.def?.origemCatalogo);
    const prontoGLB = direta ? !!modelos?.pronto(nomeModeloEstrutura(id, versao) || '') : produtos.map(k => MODELO_DE_PRODUTO[k] && modelos?.pronto(MODELO_DE_PRODUTO[k]) ? 1 : 0).join('');
    if (n > 0) { if (direta) garantir(nomeModeloEstrutura(id, versao)); else for (const k of produtos) garantir(MODELO_DE_PRODUTO[k]); }
    const chave = `${n}|${versao}|${produtos.join(',')}|${piso}|${prontoGLB}|${!!reg.mesh.getObjectByName('modelo-expositor')}`;
    let u = unidades.get(reg.objetoId);
    if (u && u.mesh !== reg.mesh) { removerUnidades(reg.objetoId); u = null; }
    if (u && u.chave === chave) return;
    if (!u) { u = { grupo: new THREE.Group(), chave: '', mesh: reg.mesh }; u.grupo.name = 'unidades-expostas'; unidades.set(reg.objetoId, u); reg.mesh.add(u.grupo); }
    u.grupo.clear(); u.chave = chave;
    const { larg, alt, prof } = dimensoes(reg.mesh);
    if (direta) {
      if (n > 0) { const peca = criarPecaGLB(modelos, id, versao, larg, prof, n, piso, frenteLocalDe(id)) || criarPecaDireta(id, versao, larg, prof, n); peca.position.set(0, -alt / 2 + 0.06, 0); u.grupo.add(peca); }
      return;
    }
    const expositor = reg.mesh.getObjectByName('modelo-expositor');
    if (id === 'prateleira_portateis' && expositor?.userData.encaixe) {
      const apoios = ordemPorAndar(modelos.slotsDe(nomeModeloEstrutura(id, versao)));
      if (apoios.length) {
        const raiz = expositor.children[0]; raiz.updateMatrix();
        const escala = expositor.userData.encaixe.escala;
        for (let i = 0; i < Math.min(n, apoios.length); i++) {
          const prod = produtos[i % produtos.length], cor = COR_UNIDADE[prod] ?? 0x4d5a6a, apoio = apoios[i];
          const pos = apoio.posicao.clone().applyMatrix4(raiz.matrix).add(expositor.position);
          // Aberturas de 0,49 e 0,61 unidades; folga evita interseções com a prateleira de cima.
          const glb = MODELO_DE_PRODUTO[prod] && modelos?.pronto(MODELO_DE_PRODUTO[prod]) ? modelos.encaixar(MODELO_DE_PRODUTO[prod], 0.54 * escala, 0.49 * escala, { frente: [1, 0], piso, escalaMax: 1, alturaMax: 0.43 * escala }) : null;
          if (glb) { glb.userData.glb = true; glb.userData.slot = apoio.nome; glb.position.copy(pos); u.grupo.add(glb); }
          else if (prod === 'chapinha') { const m = criarChapinha(Math.min(1, escala)); m.position.copy(pos); m.userData.slot = apoio.nome; u.grupo.add(m); }
          else { const m = new THREE.Mesh(geoUnidade, new THREE.MeshLambertMaterial({ color: cor })); m.scale.setScalar(Math.min(1, escala)); m.position.copy(pos); m.position.y += 0.13 * Math.min(1, escala); m.userData.slot = apoio.nome; u.grupo.add(m); }
        }
        return;
      }
    }
    const colunas = Math.max(1, Math.round(larg * 2)), linhas = Math.max(1, Math.round(prof * 2));
    for (let i = 0; i < n; i++) {
      const prod = produtos[i % produtos.length], cor = COR_UNIDADE[prod] ?? 0x4d5a6a;
      const c = i % colunas, l = Math.floor(i / colunas) % linhas;
      const px = (c + 0.5) / colunas * larg - larg / 2, pz = (l + 0.5) / linhas * prof - prof / 2;
      const topo = reg.mesh.getObjectByName('modelo-expositor')?.userData.encaixe?.final[1]; // com o GLB do expositor, as unidades pousam no topo dele
      const glbUn = MODELO_DE_PRODUTO[prod] && modelos?.pronto(MODELO_DE_PRODUTO[prod]) ? modelos.encaixar(MODELO_DE_PRODUTO[prod], Math.min(1, larg / colunas * 0.85), Math.min(1, prof / linhas * 0.85), { frente: [1, 0], piso, escalaMax: 1 }) : null;
      if (glbUn) { glbUn.userData.glb = true; glbUn.position.set(px, -alt / 2 + (topo ?? alt), pz); u.grupo.add(glbUn); continue; }
      if (prod === 'chapinha') { const ch = criarChapinha(Math.min(1, larg / colunas * 1.4)); ch.position.set(px, topo != null ? -alt / 2 + topo : alt / 2, pz); u.grupo.add(ch); continue; }
      const m = new THREE.Mesh(geoUnidade, new THREE.MeshLambertMaterial({ color: cor }));
      m.position.set(px, topo != null ? -alt / 2 + topo + 0.13 : alt / 2 + 0.13, pz);
      u.grupo.add(m);
    }
  }
  function atualizar() {
    const vistos = new Set(), vistosU = new Set();
    for (const nome of Object.keys(pisos)) for (const reg of pisos[nome].objetos ?? []) {
      const comercial = !!reg.objetoId && comercio.comercial(reg.objetoId);
      const est = estruturaDe(reg) || (comercial ? 'setor_tv' : null); // registro sem definição (legado) e comercial = prateleira de TV
      if (reg.mesh && est === 'setor_tv') marcarFrente(reg.mesh); // frente visível em toda prateleira de TV (comercial ou não)
      if (reg.mesh && estruturaDe(reg)) vestir(reg, nome);
      if (!reg.objetoId || !reg.mesh) continue;
      if (est !== 'setor_tv') {
        if (!est || !infoExpositor(est)) continue;
        vistosU.add(reg.objetoId); atualizarUnidades(reg, comercial ? comercio.painel(reg.objetoId) : null, nome);
        continue;
      }
      if (!comercial) continue;
      vistos.add(reg.objetoId);
      let m = marcadores.get(reg.objetoId);
      if (!m || m.mesh !== reg.mesh) { remover(reg.objetoId); m = { grupo: new THREE.Group(), estagio: -1, mesh: reg.mesh, chave: '' }; m.grupo.name = 'estoque-visual'; marcadores.set(reg.objetoId, m); }
      const painel = comercio.painel(reg.objetoId), nivel = versaoDe(reg);
      const slots = slotsGLB(nivel).length, n = estagioDe(painel, slots || ESTAGIOS);
      const chave = `${n}|${nivel}|${nome}|${slots > 0}`;
      if (chave !== m.chave) { montar(m, n, nivel, nome); m.chave = chave; }
      posicionar(m);
    }
    for (const id of [...marcadores.keys()]) if (!vistos.has(id)) remover(id);
    for (const id of [...unidades.keys()]) if (!vistosU.has(id)) removerUnidades(id);
  }
  // prévia de construção (a malha ainda não está em pisos.*.objetos): veste o modelo e mantém a caixa verde/vermelha visível
  const vestirPrevia = (mesh, def, piso = 'terreo') => { if (mesh && def) vestir({ mesh, def, objetoId: null }, piso, true); };
  return { atualizar, marcarFrente, vestirPrevia, indicarFrente, frenteMundo, estagio: id => marcadores.get(id)?.estagio ?? null, quantidade: () => marcadores.size,
    unidades: id => unidades.get(id)?.grupo.children.length ?? 0, usaModeloGLB: id => !!marcadores.get(id)?.glb };
}
