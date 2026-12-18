// Lojas 1000 — 3.12b (ART-D), item 2: Kit 11 (modelos/operacao_loja/) na operação da loja.
// Troca só o DESENHO do que a cena já tinha; posição, fila, portas, escada e colisão continuam as do jogo (nada aqui as lê nem muda).
//  - postos de caixa (4 tiles x=8..11, y=3): posto_caixa_simples/comum/premium. O jogo não tem nível/melhoria aplicada ao caixa (CATALOGO_MELHORIAS_CAIXAS
//    está vazio, D-507) => 'simples' em todos; `definirNiveisPostos(['simples','comum',...])` fica pronto para a fiação.
//  - escada modular (térreo: lance de 2×6 com 4 de desnível; andar superior: os 3 últimos metros vistos pelo vão): o GLB é uma AMOSTRA GEOMÉTRICA
//    (manifesto) — degraus por escala não uniforme em Y/Z e corrimãos por cisalhamento (altura acima do degrau preservada); o vão recorta o lance em Z=3.
//  - parapeito de vidro: vidro-frontal do andar superior (12 módulos); o vidro do GLB chega opaco e o motor aplica a transparência do guarda-corpo atual.
//  - organizador de fila: já existe o conceito visual equivalente (poste + fita nas bordas da fila) => módulos sobre as MESMAS bordas, sem criar fila.
//  - porta de estoque: existe a porta cenográfica do estoque (e.porta) => GLB no mesmo ponto, sem interior.
//  Sem ponto no cenário (pendência): porta de escritório/gerente, mesa/cadeira do gerente, arquivo e papelaria (não há escritório no jogo).
import * as THREE from './vendor/three.module.min.js';
import { NIVEIS_KIT11 } from './kits-cena-glb.js';

export const PASTA_KIT11 = 'operacao_loja';
export const nomePosto = nivel => 'posto_caixa_' + (NIVEIS_KIT11.includes(nivel) ? nivel : 'simples');   // nível ausente/inválido => simples
const NOMES_FIXOS = ['escada_modular', 'parapeito_vidro', 'organizador_fila', 'porta_estoque'];
const PASSO_FILA = 0.8;     // distância entre os dois postos do módulo organizador_fila (GLB): postos de módulos vizinhos coincidem

// corta uma geometria (já em coordenadas finais) mantendo Z <= zMax; interpola todos os atributos (Sutherland–Hodgman por triângulo)
function recortarZ(geo, zMax) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const nomes = Object.keys(g.attributes), pos = g.attributes.position, saida = Object.fromEntries(nomes.map(n => [n, []]));
  const vert = i => nomes.map(n => { const a = g.attributes[n]; return Array.from({ length: a.itemSize }, (_, k) => a.array[i * a.itemSize + k]); });
  const mix = (A, B, t) => A.map((a, n) => a.map((v, k) => v + (B[n][k] - v) * t));
  for (let t = 0; t < pos.count; t += 3) {
    const poly = [vert(t), vert(t + 1), vert(t + 2)], r = [];
    for (let j = 0; j < 3; j++) {
      const a = poly[j], b = poly[(j + 1) % 3], da = a[0][2] - zMax, db = b[0][2] - zMax;
      if (da <= 0) r.push(a);
      if ((da <= 0) !== (db <= 0)) r.push(mix(a, b, da / (da - db)));
    }
    for (let j = 1; j + 1 < r.length; j++) for (const v of [r[0], r[j], r[j + 1]]) nomes.forEach((n, k) => saida[n].push(...v[k]));
  }
  const novo = new THREE.BufferGeometry();
  nomes.forEach(n => { const a = g.attributes[n]; novo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(saida[n]), a.itemSize, a.normalized)); });
  novo.computeBoundingBox(); novo.computeBoundingSphere();
  return novo;
}

export function integrarOperacao({ kits, grupoTerreo, grupoSuperior, baseSup, dados, esc, S, ALTURA_PAV, lance, abertura, frente, origem }) {
  const niveisPostos = Array.from({ length: 4 }, () => 'simples');
  const res = { postos: false, escada: false, escadaVao: false, parapeito: false, fila: false, portaEstoque: false, pendencias: ['porta de escritório/gerente', 'mesa/cadeira do gerente', 'arquivo e papelaria de escritório'] };
  const grupos = {};
  const meshesDe = g => { const l = []; g.traverse(o => o.isMesh && l.push(o)); return l; };
  const info = n => kits.info(PASTA_KIT11, n);
  const marca = { medidas: {} };

  // ---------- postos de caixa ----------
  function montarPostos() {
    kits.liberar(grupos.postos); grupos.postos = null;
    const b = S.balcao, itens = [], regs = niveisPostos.map(n => info(nomePosto(n)));
    if (regs.some(r => !r)) { origem.postos.forEach(m => { m.visible = true; }); origem.balcao12.forEach(m => { m.visible = false; }); res.postos = false; return; }
    regs.forEach((r, i) => { const e = kits.encaixe(r, { x: b.x + i, z: b.y, larg: 1, prof: 1, y0: baseSup, frente: [0, 1], escalaMax: 1.5 }); itens.push({ reg: r, matriz: e.matriz }); marca.medidas['posto' + i] = { escala: e.escala, altura: e.alturaFinal, caixa: e.caixaFinal, modelo: r.nome }; });
    // caixaFisico: o toque do caixa (gestao-caixas-ui) continua acertando a peça VISÍVEL
    grupos.postos = kits.instanciar(grupoSuperior, 'superior', itens, { nome: 'postos-caixa-kit11', marcar: { caixaFisico: true } });
    origem.postos.forEach(m => { m.visible = false; }); origem.balcao12.forEach(m => { m.visible = true; });
    res.postos = true;
  }

  // ---------- escada modular ----------
  // matriz do lance no referencial do GLB: Z = sz (z - zmin); degraus: Y = sy y; corrimãos: Y = y + (H - topo) + k (z - zmin) (cisalhamento)
  function geometriasEscada(reg, { largura, comprimento, desnivel, recorteZ = null }) {
    const caixa = reg.caixa, topo = Math.max(...reg.partes.filter(p => /concreto/i.test(p.mat.name)).map(p => new THREE.Box3().setFromBufferAttribute(p.geo.attributes.position).applyMatrix4(p.matriz).max.y));
    const prof = caixa.max.z - caixa.min.z, sx = largura / (caixa.max.x - caixa.min.x), sz = comprimento / prof, sy = desnivel / topo;
    const m0 = topo / prof, m1 = desnivel / comprimento, k = m0 - m1 * sz;
    const degrau = new THREE.Matrix4().set(sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, -caixa.min.z * sz, 0, 0, 0, 1);
    const corrimao = new THREE.Matrix4().set(sx, 0, 0, 0, 0, 1, k, (desnivel - topo) - caixa.min.z * k, 0, 0, sz, -caixa.min.z * sz, 0, 0, 0, 1);
    marca.medidas.escada = { sx, sy, sz, k, topo, razaoEstiramento: [sx, sy, sz] };
    return reg.partes.map(p => {
      const M = (/concreto/i.test(p.mat.name) ? degrau : corrimao).clone().multiply(p.matriz);
      let g = p.geo.clone().applyMatrix4(M.clone().premultiply(new THREE.Matrix4().makeTranslation(-(caixa.min.x + caixa.max.x) / 2 * sx, 0, 0)));
      if (recorteZ != null) g = recortarZ(g, recorteZ);
      return { geo: g, mat: p.mat };
    });
  }
  function montarEscada(piso, pai, x, z, opc, nome) {
    const reg = info('escada_modular'); if (!reg) return null;
    const g = new THREE.Group(); g.name = nome; g.userData.kitGlb = true; let tris = 0;
    for (const p of geometriasEscada(reg, opc)) {
      const m = new THREE.Mesh(p.geo, kits.materialDoPiso(p.mat, piso)); m.position.set(x, 0, z);
      g.add(m); tris += (p.geo.index ? p.geo.index.count : p.geo.attributes.position.count) / 3;
    }
    g.userData.triangulos = tris; g.userData.malhas = g.children.length; g.userData.pecas = 1;
    pai.add(g); return g;
  }
  function montarEscadas() {
    for (const k of ['escada', 'escadaVao']) { grupos[k]?.removeFromParent(); grupos[k]?.traverse(o => o.isMesh && o.geometry.dispose()); grupos[k] = null; }
    grupos.escada = montarEscada('terreo', grupoTerreo, esc.x + esc.w / 2, esc.topoY, { largura: esc.w, comprimento: esc.degraus, desnivel: ALTURA_PAV }, 'escada-kit11');
    res.escada = !!grupos.escada; meshesDe(lance).forEach(m => { m.visible = !res.escada; });
    const vao = S.vao;
    grupos.escadaVao = montarEscada('superior', grupoSuperior, vao.x + vao.w / 2, vao.y, { largura: vao.w, comprimento: esc.degraus, desnivel: ALTURA_PAV, recorteZ: vao.h }, 'vao-escada-kit11');
    res.escadaVao = !!grupos.escadaVao; meshesDe(abertura).forEach(m => { m.visible = !res.escadaVao; });
  }

  // ---------- parapeito de vidro (vidro-frontal) ----------
  function montarParapeito() {
    kits.liberar(grupos.parapeito); grupos.parapeito = null;
    const reg = info('parapeito_vidro'), vao = S.vao;
    if (!reg) { meshesDe(frente).forEach(m => { m.visible = true; }); res.parapeito = false; return; }
    const n = Math.round(S.piso.w - vao.w), zFace = S.piso.h - 0.05, itens = [];
    for (let i = 0; i < n; i++) { const e = kits.encaixe(reg, { x: vao.x + vao.w + i, z: zFace - 0.1, larg: 1, prof: 0.2, y0: baseSup, frente: [0, 1], escalaMax: 1 }); itens.push({ reg, matriz: e.matriz }); if (!i) marca.medidas.parapeito = { escala: e.escala, altura: e.alturaFinal, caixa: e.caixaFinal }; }
    grupos.parapeito = kits.instanciar(grupoSuperior, 'superior', itens, { nome: 'vidro-frontal-kit11' });
    meshesDe(frente).forEach(m => { m.visible = false; }); res.parapeito = true;
  }

  // ---------- organizador de fila ----------
  function montarFila() {
    kits.liberar(grupos.fila); grupos.fila = null;
    const reg = info('organizador_fila');
    if (!reg) { origem.fila.forEach(m => { m.visible = true; }); res.fila = false; return; }
    const itens = [], m = new THREE.Matrix4(), cada = [];
    for (const r of origem.filaRuns) {
      const L = Math.hypot(r.dx, r.dy), n = Math.max(1, Math.round(L / PASSO_FILA)), p = L / n, s = p / PASSO_FILA;
      const rot = r.dx ? 0 : -Math.PI / 2, ux = r.dx / L, uz = r.dy / L;
      for (let i = 0; i < n; i++) {
        const c = p * (i + 0.5);
        itens.push({ reg, matriz: new THREE.Matrix4().makeTranslation(r.x + ux * c, baseSup, r.y + uz * c).multiply(new THREE.Matrix4().makeRotationY(rot)).multiply(m.makeScale(s, s, s).clone()) });
      }
      cada.push({ n, escala: +s.toFixed(3) });
    }
    marca.medidas.fila = cada;
    grupos.fila = kits.instanciar(grupoSuperior, 'superior', itens, { nome: 'fila-kit11' });
    origem.fila.forEach(o => { o.visible = false; }); res.fila = true;
  }

  // ---------- porta do estoque ----------
  function montarPorta() {
    kits.liberar(grupos.porta); grupos.porta = null;
    const reg = info('porta_estoque'), e = S.estoque;
    if (!reg) { origem.portaEstoque.forEach(m => { m.visible = true; }); res.portaEstoque = false; return; }
    // pivô do GLB = plano central da moldura (moldura ±0,08; folha até +0,14; maçaneta +0,22): moldura quase rente à face sul do estoque (z = e.y+e.h-0,08)
    const esc1 = Math.min(1 / reg.tamanho.x, 1), zPlano = e.porta.y + 0.95;
    const matriz = new THREE.Matrix4().makeTranslation(e.porta.x + 0.5, baseSup, zPlano).multiply(new THREE.Matrix4().makeScale(esc1, esc1, esc1));
    marca.medidas.portaEstoque = { escala: esc1, altura: reg.tamanho.y * esc1, zFrenteMoldura: zPlano + 0.08 * esc1, zMaconeta: zPlano + 0.22 * esc1 };
    grupos.porta = kits.instanciar(grupoSuperior, 'superior', [{ reg, matriz }], { nome: 'porta-estoque-kit11' });
    origem.portaEstoque.forEach(m => { m.visible = false; }); res.portaEstoque = true;
  }

  const montarTudo = () => { montarPostos(); montarEscadas(); montarParapeito(); montarFila(); montarPorta(); return estado(); };
  const nomesAtuais = () => [...new Set([...niveisPostos.map(nomePosto), ...NOMES_FIXOS])];
  const pronto = kits.carregarVarios(nomesAtuais().map(n => [PASTA_KIT11, n])).then(montarTudo);
  async function definirNiveisPostos(lista) {
    lista.forEach((n, i) => { if (i < niveisPostos.length) niveisPostos[i] = NIVEIS_KIT11.includes(n) ? n : 'simples'; });
    await kits.carregarVarios(nomesAtuais().map(n => [PASTA_KIT11, n])); montarPostos(); return estado();
  }
  const estado = () => ({ ...res, niveisPostos: [...niveisPostos], medidas: marca.medidas, grupos: Object.fromEntries(Object.entries(grupos).map(([k, g]) => [k, !!g])) });
  return { pronto, definirNiveisPostos, estado, grupo: k => grupos[k] || null };
}
