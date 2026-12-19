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

// [3.14] D-673: balcão do departamento de portáteis, em U, já construído no térreo (peça fixa da planta, como a escada).
// Aproximadamente 4 tiles acima da frente da entrada (entrada y 22–23; U em y 15–17; corredor livre em y 18–21).
// Abertura voltada para a entrada; interior 3×2 com três postos para vendedores de portáteis. Valores de posição = TESTE.
export const BALCAO_PORTATEIS = Object.freeze({
  id: 'balcao-portateis', departamento: 'portateis', nome: 'Balcão de portáteis', provisorio: true,
  caixa: Object.freeze({ x: 5, y: 15, w: 5, h: 3 }),
  partes: Object.freeze([
    Object.freeze({ id: 'balcao-portateis-esq', x: 5, y: 15, w: 1, h: 3 }),
    Object.freeze({ id: 'balcao-portateis-fundo', x: 6, y: 15, w: 3, h: 1 }),
    Object.freeze({ id: 'balcao-portateis-dir', x: 9, y: 15, w: 1, h: 3 }),
  ]),
  interior: Object.freeze({ x: 6, y: 16, w: 3, h: 2 }),
  postos: Object.freeze([{ x: 6, y: 17 }, { x: 7, y: 17 }, { x: 8, y: 17 }].map(t => Object.freeze(t))),
});

export function lerDadosLoja() {
  if (!window.L2 || !window.L2.MUNDO || !window.L2.CFG) {
    throw new Error('L2.MUNDO/L2.CFG não carregados — inclua config.js e mundo.js antes deste módulo.');
  }
  // Planta exclusiva da versão 3D. As duas vistas têm origens independentes.
  const escada = { x: 0, y: 0, w: 2, degraus: 6, topoY: 0, baseY: 6 };
  const chegada = { x: 0, y: 14, w: escada.w, h: 1 };
  const vao = { x: chegada.x, y: chegada.y + 1, w: chegada.w, h: 3 };
  const M = window.L2.MUNDO;
  const CFG = window.L2.CFG;

  const pisoTerreo = { x: 0, y: 0, w: CFG.TERREO.w, h: CFG.TERREO.d };
  const pisoSuperior = { x: CFG.SUPERIOR.x, y: CFG.SUPERIOR.y, w: CFG.SUPERIOR.w, h: CFG.SUPERIOR.d };

  // vãos conhecidos do térreo (abertura da entrada na parede sul; a escada ocupa a própria
  // largura da parede oeste, então também conta como vão ali)
  const vaosTerreo = [
    { eixo: 'x', lado: pisoTerreo.y + pisoTerreo.h, de: M.entrada.x, ate: M.entrada.x + M.entrada.w },
    { eixo: 'y', lado: pisoTerreo.x, de: escada.topoY, ate: escada.baseY },
  ];
  const paredesTerreo = construirParedesPerimetro(pisoTerreo, vaosTerreo, 't');

  // Extensão no mesmo nível. A parede compartilhada pertence ao piso principal.
  const R = { x: -8, y: 0, w: 8, h: 8, porta: { x: -1, y: 4 } };
  const refeitorioMoveis = M.refeMoveis.map(m => ({
    ...m, x: m.x - M.refeitorio.x + R.x, y: m.y - M.refeitorio.y + R.y,
  }));
  const vaosSuperior = [
    { eixo: 'y', lado: 0, de: R.porta.y, ate: R.porta.y + 1 },
    { eixo: 'y', lado: 0, de: vao.y, ate: vao.y + vao.h },
    { eixo: 'x', lado: pisoSuperior.h, de: 0, ate: pisoSuperior.w },
  ];
  const paredesSuperior = construirParedesPerimetro(pisoSuperior, vaosSuperior, 's');
  paredesSuperior.push(...construirParedesPerimetro(R,
    [{ eixo: 'y', lado: 0, de: R.y, ate: R.y + R.h }], 'refe'));
  // divisórias internas do estoque (3×3), com a porta documentada em mundo.js
  paredesSuperior.push(
    { id: 's-estoque-norte', x0: M.estoque.x, x1: M.estoque.x + M.estoque.w, y: M.estoque.y, alt: ALT_PAREDE, eixo: 'x', normalForaZ: -1 },
    { id: 's-estoque-leste', y0: M.estoque.y, y1: M.estoque.y + M.estoque.h, x: M.estoque.x + M.estoque.w, alt: ALT_PAREDE, eixo: 'y', normalForaX: 1 },
    { id: 's-estoque-sul-a', x0: M.estoque.x, x1: M.estoque.porta.x, y: M.estoque.y + M.estoque.h, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
    { id: 's-estoque-sul-b', x0: M.estoque.porta.x + 1, x1: M.estoque.x + M.estoque.w, y: M.estoque.y + M.estoque.h, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
  );
  const comercial = { x: 2, y: 8, w: 12, h: 10 };
  const caixa = { x: 7, y: 0, w: 7, h: 4 };
  const balcao = { x: 8, y: 3, w: 5, h: 1 };
  // A fila é apenas cenográfica. O caminho público passa por x=0 e pelo patamar y=14.
  // O fim da fila em (10,4) é aberto para cruzar diante do balcão.
  const fila = [
    { x: 1, y: 7, w: 1, h: 7 },
    { x: 2, y: 7, w: 9, h: 1 },
    { x: 10, y: 5, w: 1, h: 2 },
  ];
  const reservasConstrucao = [
    { x: 0, y: 0, w: pisoSuperior.w, h: comercial.y },
    { x: 0, y: comercial.y, w: comercial.x, h: comercial.h },
  ];
  const areasProibidasTerreo = [
    { id: 'frente-entrada', x: M.entrada.x, y: M.entrada.y, w: M.entrada.w, h: M.entrada.h },
  ];
  // [correção 18/12] coluna da porta do estoque: proibida para construir/ficar parado, mas VENDEDORES podem entrar para pegar caixas (reposição física)
  const areasLiberadasVendedorSuperior = [{ id: 'estoque-porta', x: M.estoque.porta.x, y: M.estoque.y, w: 1, h: M.estoque.h }];
  const areasProibidasSuperior = [
    { id: 'estoque-interior', x: M.estoque.x, y: M.estoque.y, w: M.estoque.w, h: M.estoque.h },
    { id: 'caixa', ...caixa },
    { id: 'refeitorio-interior', ...R },
  ];
  // Paredes externas ficam entre células. Reserve a face interna da divisória
  // do refeitório exceto na porta, mantendo toda a passagem pública em x=0.
  const bloqueiosNavegacaoSuperior = [
    // [correção 3.14] o estoque é um cômodo: a coluna da porta fica livre para o vendedor ENTRAR (as laterais seguem bloqueadas)
    { x: M.estoque.x, y: M.estoque.y, w: M.estoque.porta.x - M.estoque.x, h: M.estoque.h },
    { x: M.estoque.porta.x + 1, y: M.estoque.y, w: M.estoque.x + M.estoque.w - M.estoque.porta.x - 1, h: M.estoque.h },
    caixa, ...fila,
    { x: -1, y: 0, w: 1, h: R.porta.y },
    { x: -1, y: R.porta.y + 1, w: 1, h: R.h - R.porta.y - 1 },
    { x: R.x, y: R.h, w: R.w, h: pisoSuperior.h - R.h },
  ];

  return {
    terreo: {
      piso: pisoTerreo,
      escada,
      pilar: null, // [3.14] D-673: a pilastra central foi removida do térreo (o 2D legado em js/mundo.js, protegido, continua com ela)
      balcaoPortateis: null, // removido a pedido (18/12): sem balcão no meio da loja; BALCAO_PORTATEIS segue exportado só como dado
      entrada: M.entrada,
      tapete: M.tapete,
      paredes: paredesTerreo,
      areasProibidas: areasProibidasTerreo,
    },
    superior: {
      piso: pisoSuperior,
      chegada,
      vao,
      estoque: M.estoque,
      comercial, reservasConstrucao, balcao, fila,
      refeitorio: R,
      refeitorioMoveis,
      paredes: paredesSuperior,
      areasProibidas: areasProibidasSuperior,
      areasLiberadasVendedor: areasLiberadasVendedorSuperior,
      bloqueiosNavegacao: bloqueiosNavegacaoSuperior,
    },
  };
}
