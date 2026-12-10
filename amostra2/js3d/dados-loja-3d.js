// Lojas 1000 — Migração Three.js, Etapa 1: adaptação dos dados reais da Amostra 2
// [MIGRAÇÃO ETAPA 1] Este arquivo NÃO contém nenhuma coordenada própria. Ele lê, em tempo de
// execução, os objetos globais já carregados por amostra2/js/config.js e amostra2/js/mundo.js
// (window.L2.CFG e window.L2.MUNDO) e só os reorganiza no formato que a cena 3D precisa. Isso
// evita duplicar valores à mão (como o Estudo 3D experimental fez, por estar isolado da Amostra 2)
// e garante que qualquer futura alteração em mundo.js/config.js já atualize a visão 3D
// automaticamente, sem exigir uma segunda edição aqui.
//
// Pré-requisito: este módulo deve ser importado DEPOIS que config.js e mundo.js (scripts
// clássicos, não-módulo) já rodaram e preencheram window.L2 — ver amostra2/3d.html.
//
// Divergência conhecida (reportada na entrega da Etapa 1): mundo.js/config.js descrevem a loja em
// 2D (grade de tiles + pixels de tela isométrica) e não têm nenhuma noção de altura de pé-direito
// ou de paredes com extremidades definidas (GDD D-462: "posições exatas a definir"). Para existir
// uma cena 3D visitável, foi necessário inventar duas constantes puramente de apresentação,
// reaproveitando exatamente os valores já avaliados e aprovados no Estudo 3D experimental
// (planos/estudo-camera-3d/mapa-loja.js), sem copiar nenhum arquivo de lá:
//   - ALTURA_PAV: altura (pé-direito) de cada pavimento, em unidades de mundo.
//   - ALT_PAREDE: altura visual das paredes (reduzida a ~50% do pé-direito, ajuste já aprovado).
// O desenho das paredes em si (onde começam/terminam, onde ficam os vãos) também não existe em
// mundo.js — é uma reconstrução plausível (perímetro de cada pavimento, com vãos nos pontos onde
// mundo.js já documenta uma abertura: entrada do térreo, vão da escada, porta do estoque, porta do
// refeitório), igual em espírito à reconstrução já usada e aprovada no Estudo 3D. Nenhuma dessas
// posições de parede é uma decisão de design final.
export const ALTURA_PAV = 4;
export const ALT_PAREDE = 2;

function construirParedesPerimetro(piso, vaos, prefixo) {
  // vaos: lista de { eixo:'x'|'y', lado: valor da coordenada fixa, de, ate } a recortar do perímetro
  const paredes = [];
  function faixaX(y, normalZ, buracos) {
    let cursor = piso.x;
    const cortes = buracos.filter(b => b.eixo === 'x' && b.lado === y).sort((a, b) => a.de - b.de);
    for (const c of cortes) {
      if (c.de > cursor) paredes.push({ x0: cursor, x1: c.de, y, eixo: 'x', normalForaZ: normalZ });
      cursor = Math.max(cursor, c.ate);
    }
    if (cursor < piso.x + piso.w) paredes.push({ x0: cursor, x1: piso.x + piso.w, y, eixo: 'x', normalForaZ: normalZ });
  }
  function faixaY(x, normalX, buracos) {
    let cursor = piso.y;
    const cortes = buracos.filter(b => b.eixo === 'y' && b.lado === x).sort((a, b) => a.de - b.de);
    for (const c of cortes) {
      if (c.de > cursor) paredes.push({ y0: cursor, y1: c.de, x, eixo: 'y', normalForaX: normalX });
      cursor = Math.max(cursor, c.ate);
    }
    if (cursor < piso.y + piso.h) paredes.push({ y0: cursor, y1: piso.y + piso.h, x, eixo: 'y', normalForaX: normalX });
  }
  faixaX(piso.y, -1, vaos);                 // norte (fundo)
  faixaX(piso.y + piso.h, 1, vaos);         // sul (frente)
  faixaY(piso.x, -1, vaos);                  // oeste
  faixaY(piso.x + piso.w, 1, vaos);          // leste
  return paredes.map((p, i) => ({ id: `${prefixo}-${i}`, alt: ALT_PAREDE, ...p }));
}

export function lerDadosLoja() {
  if (!window.L2 || !window.L2.MUNDO || !window.L2.CFG) {
    throw new Error('L2.MUNDO/L2.CFG não carregados — inclua config.js e mundo.js antes deste módulo.');
  }
  const M = window.L2.MUNDO;
  const CFG = window.L2.CFG;

  const pisoTerreo = { x: 0, y: 0, w: CFG.TERREO.w, h: CFG.TERREO.d };
  const pisoSuperior = { x: CFG.SUPERIOR.x, y: CFG.SUPERIOR.y, w: CFG.SUPERIOR.w, h: CFG.SUPERIOR.d };

  // vãos conhecidos do térreo (abertura da entrada na parede sul; a escada ocupa a própria
  // largura da parede oeste, então também conta como vão ali)
  const vaosTerreo = [
    { eixo: 'x', lado: pisoTerreo.y + pisoTerreo.h, de: M.entrada.x, ate: M.entrada.x + M.entrada.w },
    { eixo: 'y', lado: pisoTerreo.x, de: M.escada.y, ate: M.escada.y + (M.escada.degraus - 1) },
  ];
  const paredesTerreo = construirParedesPerimetro(pisoTerreo, vaosTerreo, 't');

  // vãos do andar superior: o vão da escada (mesmo intervalo do "vao" calculado a partir de
  // chegada/escada) e a porta do refeitório
  const alturaVao = M.vao.h;
  const vaosSuperior = [
    { eixo: 'y', lado: pisoSuperior.x, de: M.vao.y, ate: M.vao.y + alturaVao },
    { eixo: 'x', lado: M.refeitorio.y, de: M.refeitorio.porta.x, ate: M.refeitorio.porta.x + 1 },
  ];
  const paredesSuperior = construirParedesPerimetro(pisoSuperior, vaosSuperior, 's');
  // divisórias internas do estoque (3×3), com a porta documentada em mundo.js
  paredesSuperior.push(
    { id: 's-estoque-norte', x0: M.estoque.x, x1: M.estoque.x + M.estoque.w, y: M.estoque.y, alt: ALT_PAREDE, eixo: 'x', normalForaZ: -1 },
    { id: 's-estoque-leste', y0: M.estoque.y, y1: M.estoque.y + M.estoque.h, x: M.estoque.x + M.estoque.w, alt: ALT_PAREDE, eixo: 'y', normalForaX: 1 },
    { id: 's-estoque-sul-a', x0: M.estoque.x, x1: M.estoque.porta.x, y: M.estoque.y + M.estoque.h, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
    { id: 's-estoque-sul-b', x0: M.estoque.porta.x + 1, x1: M.estoque.x + M.estoque.w, y: M.estoque.y + M.estoque.h, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
  );
  // divisórias do refeitório (8×8, canto inferior direito), restauradas como no Estudo 3D (mapa-loja.js):
  // parede norte até a porta (1 tile em porta.x, sem parede) e parede oeste. Leste e sul já são o perímetro.
  const R = M.refeitorio;
  paredesSuperior.push(
    { id: 's-refe-norte', x0: R.x, x1: R.porta.x, y: R.y, alt: ALT_PAREDE, eixo: 'x', normalForaZ: -1 },
    { id: 's-refe-oeste', y0: R.y, y1: R.y + R.h, x: R.x, alt: ALT_PAREDE, eixo: 'y', normalForaX: -1 },
  );

  // [MIGRAÇÃO ETAPA 4] escada com topoY/baseY (derivados de x/y/degraus já existentes em mundo.js,
  // não um dado novo) — formato que navegacao.js precisa para calcular a altura da rampa.
  const escadaComTopoBase = { ...M.escada, topoY: M.escada.y, baseY: M.escada.y + M.escada.degraus - 1 };

  // [MIGRAÇÃO ETAPA 4] áreas onde a construção (grade) não pode colocar móvel — mesmos retângulos
  // já documentados em mundo.js (entrada livre, interior do estoque — sem interior definido,
  // GDD D-317 —, faixa pendente do caixa, interior do refeitório), só reorganizados aqui.
  const areasProibidasTerreo = [
    { id: 'frente-entrada', x: M.entrada.x, y: M.entrada.y, w: M.entrada.w, h: M.entrada.h },
  ];
  const areasProibidasSuperior = [
    { id: 'estoque-interior', x: M.estoque.x, y: M.estoque.y, w: M.estoque.w, h: M.estoque.h },
    { id: 'caixa-pendente', x: M.caixaPendente.x, y: M.caixaPendente.y, w: M.caixaPendente.w, h: M.caixaPendente.h },
    { id: 'refeitorio-interior', x: M.refeitorio.x, y: M.refeitorio.y, w: M.refeitorio.w, h: M.refeitorio.h },
  ];
  // [MIGRAÇÃO ETAPA 4] bloqueios de NAVEGAÇÃO (mais restrito que os de construção): só o estoque,
  // sem interior nenhum — o refeitório e a faixa do caixa continuam andáveis.
  const bloqueiosNavegacaoSuperior = [
    { id: 'estoque-interior', x: M.estoque.x, y: M.estoque.y, w: M.estoque.w, h: M.estoque.h },
  ];

  return {
    terreo: {
      piso: pisoTerreo,
      escada: escadaComTopoBase,
      pilar: M.pilar,
      entrada: M.entrada,
      tapete: M.tapete,
      paredes: paredesTerreo,
      areasProibidas: areasProibidasTerreo,
    },
    superior: {
      piso: pisoSuperior,
      chegada: M.chegada,
      vao: M.vao,
      estoque: M.estoque,
      caixaPendente: M.caixaPendente,
      refeitorio: M.refeitorio,
      refeitorioMoveis: M.refeMoveis,
      paredes: paredesSuperior,
      areasProibidas: areasProibidasSuperior,
      bloqueiosNavegacao: bloqueiosNavegacaoSuperior,
    },
  };
}
