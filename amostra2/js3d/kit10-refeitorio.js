// Lojas 1000 — 3.12b (ART-D), item 1: Kit 10 (modelos/refeitorio/, 18 GLBs) no refeitório do andar superior.
// Troca só o DESENHO dos móveis fixos que a cena já tinha (caixas coloridas de mundo.js: refeMoveis). Posição, pegada, colisão e
// rotina (rotinas-refeitorio.js) continuam as de mundo.js; nenhum efeito, compra ou nível novo nasce aqui (D-624–D-629 mandam).
//  famílias do kit: conforto (mesa, cadeira), hidratação (bebedouro), alimentação (geladeira, micro-ondas, bancada/pia), cada uma Inicial/Comum/Premium.
//  NÍVEL: o jogo hoje só tem o equipamento base do refeitório (não existe estado de compra/melhoria) => todas as famílias em 'inicial'.
//         `definirNiveis({ conforto, hidratacao, alimentacao })` fica pronto para quando o jogo indicar outro nível.
//  SEM MODELO: 'armario' (2 peças em mundo.js) não existe no kit => continua sendo a caixa atual (fallback), registrado como pendência.
//  micro-ondas: o kit manda instalar sobre bancada; o tile do micro tem a "bancada" do desenho antigo => bancada_pia + micro-ondas no tampo.
import * as THREE from './vendor/three.module.min.js';
import { NIVEIS_KIT10 } from './kits-cena-glb.js';

export const PASTA_KIT10 = 'refeitorio';
export const FAMILIA_DO_MOVEL = Object.freeze({ mesa: 'conforto', cadeira: 'conforto', bebedouro: 'hidratacao', geladeira: 'alimentacao', micro: 'alimentacao', pia: 'alimentacao' });
export const MODELO_DO_MOVEL = Object.freeze({ mesa: 'mesa', cadeira: 'cadeira', bebedouro: 'bebedouro', geladeira: 'geladeira_refeitorio', micro: 'microondas', pia: 'bancada_pia' });
const ESCALA_MAX = 1.5;           // mesmo teto dos kits de objetos de loja
const TAMPO_BANCADA = 0.68;       // altura do tampo da bancada_pia (GLB, escala 1): onde o micro-ondas apoia
const ENCOSTO_CADEIRA = 0.12;     // quanto a cadeira entra sob o tampo da mesa
const FRENTE_COSTAS = { n: [0, 1], s: [0, -1], e: [-1, 0], w: [1, 0] }; // 'costas' = lado do encosto; a frente aponta para o lado oposto

// Frente de móvel de parede: de costas para a parede mais próxima do retângulo do refeitório (empate: parede norte/sul).
function frenteParaDentro(m, R) {
  const d = [m.y - R.y, R.y + R.h - (m.y + m.h), m.x - R.x, R.x + R.w - (m.x + m.w)];
  const i = d.indexOf(Math.min(...d));
  return [[0, 1], [0, -1], [1, 0], [-1, 0]][i];
}
export const nomeKit10 = (tipo, niveis) => `${MODELO_DO_MOVEL[tipo]}_${NIVEIS_KIT10.includes(niveis[FAMILIA_DO_MOVEL[tipo]]) ? niveis[FAMILIA_DO_MOVEL[tipo]] : 'inicial'}`;

// moveis: [{ t, x, y, w, h, costas?, mesh }] (mesh = caixa antiga, usada como fallback); altMovel: altura de apresentação que o código já usa por tipo.
export function integrarRefeitorio({ kits, pai, baseY, moveis, R, altMovel = {}, piso = 'superior' }) {
  const niveis = { conforto: 'inicial', hidratacao: 'inicial', alimentacao: 'inicial' };
  let grupo = null, ultimo = { pecas: [], fallback: [] };
  const todosNomes = () => [...new Set(moveis.filter(m => MODELO_DO_MOVEL[m.t]).map(m => nomeKit10(m.t, niveis)))];

  function montar() {
    kits.liberar(grupo); grupo = null;
    const itens = [], pecas = [], fallback = [];
    const reg = nome => kits.info(PASTA_KIT10, nome);
    const mesa = moveis.find(m => m.t === 'mesa'), regMesa = mesa && reg(nomeKit10('mesa', niveis));
    let caixaMesa = null;
    const por = (m, opc, nome, extra = {}) => {
      const r = reg(nome); if (!r) return null;
      const e = kits.encaixe(r, { x: m.x, z: m.y, larg: m.w, prof: m.h, y0: baseY, escalaMax: ESCALA_MAX, altMax: altMovel[m.t] || null, ...opc });
      itens.push({ reg: r, matriz: e.matriz }); pecas.push({ tipo: m.t, modelo: nome, escala: e.escala, rotGraus: e.rotGraus, altura: e.alturaFinal, razaoPegada: e.razaoPegada, caixa: e.caixaFinal, pegada: [m.w, m.h], ...extra });
      return e;
    };
    if (mesa && regMesa) { const e = por(mesa, {}, nomeKit10('mesa', niveis)); caixaMesa = e.caixaFinal; mesa.mesh.visible = false; }
    for (const m of moveis) {
      if (!MODELO_DO_MOVEL[m.t] || m.t === 'mesa') continue;
      const nome = nomeKit10(m.t, niveis);
      let ok = false;
      if (m.t === 'cadeira') {
        const f = FRENTE_COSTAS[m.costas] || [0, 1], r = reg(nome);
        if (r) {
          let desl = [0, 0];
          if (caixaMesa) {   // encosta a cadeira sob o tampo, no eixo da frente
            const e0 = kits.encaixe(r, { x: m.x, z: m.y, larg: m.w, prof: m.h, frente: f, escalaMax: ESCALA_MAX, altMax: altMovel.cadeira || null });
            const c = e0.caixaFinal;
            if (f[1] > 0) desl[1] = caixaMesa.z0 + ENCOSTO_CADEIRA - c.z1; else if (f[1] < 0) desl[1] = caixaMesa.z1 - ENCOSTO_CADEIRA - c.z0;
            else if (f[0] > 0) desl[0] = caixaMesa.x0 + ENCOSTO_CADEIRA - c.x1; else desl[0] = caixaMesa.x1 - ENCOSTO_CADEIRA - c.x0;
            desl = desl.map(v => Math.max(-0.5, Math.min(0.5, v)));
          }
          ok = !!por(m, { frente: f, deslocar: desl }, nome, { costas: m.costas });
        }
      } else if (m.t === 'micro') {
        const rb = reg(nomeKit10('pia', niveis)), rm = reg(nome);
        if (rb && rm) {
          const frente = frenteParaDentro(m, R), eb = kits.encaixe(rb, { x: m.x, z: m.y, larg: m.w, prof: m.h, y0: baseY, frente, escalaMax: ESCALA_MAX, altMax: altMovel.pia || null, encostar: true });
          itens.push({ reg: rb, matriz: eb.matriz }); pecas.push({ tipo: 'micro-bancada', modelo: nomeKit10('pia', niveis), escala: eb.escala, rotGraus: eb.rotGraus, altura: eb.alturaFinal, caixa: eb.caixaFinal, pegada: [m.w, m.h] });
          const cx = (eb.caixaFinal.x0 + eb.caixaFinal.x1) / 2 - m.x - m.w / 2, cz = (eb.caixaFinal.z0 + eb.caixaFinal.z1) / 2 - m.y - m.h / 2;
          ok = !!por(m, { frente, y0: baseY, ancoraY: TAMPO_BANCADA * eb.escala, escalaMax: 1, altMax: null, deslocar: [cx, cz] }, nome, { sobre: 'bancada' });
        }
      } else ok = !!por(m, { frente: frenteParaDentro(m, R), encostar: true }, nome);
      if (m.mesh) m.mesh.visible = !ok;
      if (!ok) fallback.push(m.t);
    }
    if (mesa && !regMesa) fallback.push('mesa');
    if (mesa && !regMesa) mesa.mesh.visible = true;
    for (const m of moveis) if (!MODELO_DO_MOVEL[m.t]) fallback.push(m.t); // armário: sem modelo no kit
    if (itens.length) grupo = kits.instanciar(pai, piso, itens, { nome: 'refeitorio-kit10' });
    ultimo = { pecas, fallback };
    return ultimo;
  }
  const pronto = kits.carregarVarios(todosNomes().map(n => [PASTA_KIT10, n])).then(montar);
  async function definirNiveis(novos) {
    for (const k of Object.keys(niveis)) if (NIVEIS_KIT10.includes(novos?.[k])) niveis[k] = novos[k];
    await kits.carregarVarios(todosNomes().map(n => [PASTA_KIT10, n])); return montar();
  }
  return { pronto, definirNiveis, niveis: () => ({ ...niveis }), estado: () => ({ ...ultimo, niveis: { ...niveis }, grupo }), grupo: () => grupo };
}
