// Lojas 1000 — Kit 17 (ART): piso branco nas áreas comuns, piso cinza nos setores e condensadoras decorativas nas paredes externas.
// Só representação: não altera planta, colisão, altura do piso, marcações do HUD/construção, setores nem economia.
//  - pisos: 1 tile = 1 GLB instanciado (topo em Y=0 do pavimento). Células de setor usam o cinza; o branco NÃO cobre essas células (sem z-fighting);
//  - as caixas de piso antigas ficam como fallback: só são ocultadas quando os GLBs carregam (falha => desenho anterior intacto);
//  - o fade por pavimento vem de kits.vincularFade (materiais por pavimento), igual aos demais kits;
//  - condensadoras: estáticas, sem colisão/tile; pivô na face EXTERNA da parede, frente +Z girada para a normal exterior; herdam a opacidade da parede.
import * as THREE from './vendor/three.module.min.js';
import { ALTURA_PAV } from './dados-loja-3d.js';

export const PASTA_KIT17 = 'estrutura_visual';
const ESP_PAREDE = 0.15;       // mesma espessura que a cena usa nas paredes
const ALTURA_FIXACAO = 1.15;   // pivô da condensadora (parede visual tem 2): peça ocupa ~0,68..1,49
const MARGEM = 0.9;            // folga até as pontas do segmento de parede
const baseDe = pav => pav === 'superior' ? ALTURA_PAV : 0;

// n condensadoras por segmento de parede externa, em posições distribuídas (nunca nas pontas, onde ficam vãos/portas/vitrines).
export function posicoesNoSegmento(comprimento) {
  if (comprimento < 3) return [];
  const n = comprimento < 9 ? 1 : 2;
  const util = comprimento - 2 * MARGEM;
  return Array.from({ length: n }, (_, i) => MARGEM + util * (i + 0.5) / n);
}

export function criarPisosKit17({ kits, grupos, retangulos, caixasAntigas = { terreo: [], superior: [] }, paredes = [], ocupados = [], aoPronto = null }) {
  const est = { pronto: false, falha: null, setores: { terreo: new Set(), superior: new Set() }, grupoPiso: {}, condensadoras: [] };
  let regs = null;

  const chave = (x, y) => x + ',' + y;
  const celulasDoPiso = pav => { const out = []; for (const r of retangulos[pav]) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) out.push([x, y]); return out; };

  function reconstruir(pav) {
    if (!regs) return;
    if (est.grupoPiso[pav]) kits.liberar(est.grupoPiso[pav]);
    const b = baseDe(pav), itens = [];
    let brancos = 0, cinzas = 0;
    for (const [x, y] of celulasDoPiso(pav)) {
      const cinza = est.setores[pav].has(chave(x, y));
      itens.push({ reg: cinza ? regs.cinza : regs.branco, matriz: new THREE.Matrix4().makeTranslation(x + 0.5, b, y + 0.5) });
      if (cinza) cinzas++; else brancos++;
    }
    const g = kits.instanciar(grupos[pav], pav, itens, { nome: 'piso-kit17-' + pav });
    g.userData.brancos = brancos; g.userData.cinzas = cinzas;
    kits.definirOpacidade(pav, kits.opacidadeDe(pav));   // material novo já nasce com a opacidade atual do pavimento
    est.grupoPiso[pav] = g;
  }

  // lista de setores do jogo (setores.lista()): cada um {pavimento, area:{x,y,w,h}}
  function definirSetores(lista) {
    for (const pav of ['terreo', 'superior']) est.setores[pav] = new Set();
    for (const s of lista || []) for (let y = s.area.y; y < s.area.y + s.area.h; y++) for (let x = s.area.x; x < s.area.x + s.area.w; x++) est.setores[s.pavimento]?.add(chave(x, y));
    if (est.pronto) { reconstruir('terreo'); reconstruir('superior'); }
  }

  function instalarCondensadoras() {
    const reg = regs.condensadora; let n = 0;
    for (const { mesh, pav } of paredes) {
      const p = mesh.userData.parede; if (!p) continue;
      if (!/^(t|s|refe)-\d+$/.test(p.id)) continue;                       // só o perímetro (divisórias internas do estoque ficam de fora)
      const nx = p.eixo === 'x' ? 0 : p.normalForaX, nz = p.eixo === 'x' ? p.normalForaZ : 0;
      if (pav === 'terreo' && nz > 0) continue;                           // fachada frontal (entrada/vitrines/letreiro)
      const a = p.eixo === 'x' ? p.x0 : p.y0, comp = p.eixo === 'x' ? p.x1 - p.x0 : p.y1 - p.y0;
      const mats = new Map(); let grupo = null;
      for (const d of posicoesNoSegmento(comp)) {
        const px = p.eixo === 'x' ? a + d : p.x + nx * ESP_PAREDE / 2, pz = p.eixo === 'x' ? p.y + nz * ESP_PAREDE / 2 : a + d;
        // exterior: não pode cair dentro de outro ambiente (ex.: face oeste do superior encostada no refeitório)
        const fx = px + nx * 0.5, fz = pz + nz * 0.5;
        if (ocupados[pav]?.some(r => fx > r.x && fx < r.x + r.w && fz > r.y && fz < r.y + r.h)) continue;
        if (!grupo) { grupo = new THREE.Group(); grupo.name = 'condensadoras-' + p.id; mesh.parent.add(grupo); }
        const g = new THREE.Group(); g.position.set(px, baseDe(pav) + ALTURA_FIXACAO, pz); g.rotation.y = Math.atan2(nx, nz);
        for (const parte of reg.partes) {
          if (!mats.has(parte.mat)) mats.set(parte.mat, parte.mat.clone());
          const m = new THREE.Mesh(parte.geo, mats.get(parte.mat));
          m.matrixAutoUpdate = false; m.matrix.copy(parte.matriz); m.userData.condensadora = true; m.raycast = () => {}; // decoração: não captura toque
          g.add(m);
        }
        grupo.add(g); n++;
      }
      if (grupo) est.condensadoras.push({ parede: mesh, grupo, materiais: [...mats.values()] });
    }
    // herda a opacidade da parede (fade por ângulo da câmera e por pavimento) sem tocar no 3d.html
    return n;
  }
  const sincronizarParedes = () => {
    for (const c of est.condensadoras) {
      const op = c.parede.material.opacity, t = op < 0.999;
      for (const m of c.materiais) { if (m.opacity !== op) m.opacity = op; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } }
    }
  };
  function ligarFade(scene) {
    const anterior = scene.onBeforeRender;
    scene.onBeforeRender = function (...a) { sincronizarParedes(); return anterior?.apply(this, a); };
  }

  async function iniciar() {
    const [branco, cinza, condensadora] = await kits.carregarVarios([[PASTA_KIT17, 'piso_branco'], [PASTA_KIT17, 'piso_cinza_setor'], [PASTA_KIT17, 'condensadora_externa']]);
    if (!branco || !cinza) { est.falha = 'pisos não carregaram'; return est; }          // fallback: caixas antigas seguem visíveis
    // [19/12] D-707: piso cinza dos setores levemente mais claro (cor do material misturada 18% ao branco)
    for (const pt of cinza.partes) { if (pt.mat?.color && !pt.mat.userData.clareado) { pt.mat = pt.mat.clone(); pt.mat.color.lerp(new THREE.Color(0xffffff), 0.18); pt.mat.userData.clareado = true; } }
    regs = { branco, cinza, condensadora };
    est.pronto = true;
    reconstruir('terreo'); reconstruir('superior');
    for (const pav of ['terreo', 'superior']) for (const m of caixasAntigas[pav]) m.visible = false;
    if (condensadora) instalarCondensadoras(); else est.falha = 'condensadora não carregou';
    aoPronto?.(est);
    return est;
  }
  return { iniciar, definirSetores, ligarFade, sincronizarParedes, pronto: () => est.pronto, estado: () => ({ pronto: est.pronto, falha: est.falha,
    pisos: Object.fromEntries(Object.entries(est.grupoPiso).map(([k, g]) => [k, { brancos: g.userData.brancos, cinzas: g.userData.cinzas, malhas: g.userData.malhas }])),
    condensadoras: est.condensadoras.reduce((s, c) => s + c.grupo.children.length, 0) }), condensadoras: () => est.condensadoras };
}
