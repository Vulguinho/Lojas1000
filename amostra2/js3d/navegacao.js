import { ligacaoEscada } from './tiles-andar.js';
// Lojas 1000 — Estudo experimental 2: navegação
// [ESTUDO EXPERIMENTAL] Grade andável por pavimento + A* + conector da escada ligando os dois
// pavimentos num único grafo. Reaproveita a mesma noção de colisão (retângulos de grade) já usada
// na construção do Estudo 1 (sobreposição AABB), só que aqui vira uma máscara célula-a-célula.

function sobrepoe(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// cria a máscara booleana andável de um pavimento a partir do piso + lista de obstáculos (retângulos
// de grade: paredes viram obstáculo de 1 tile de espessura na célula onde estão, pilar, móveis fixos
// e provisórios, áreas proibidas). `vaos` é uma lista extra de retângulos SEM laje (buraco), também
// bloqueados para andar (ninguém pode "flutuar" sobre o vão).
function criarMascara(piso, obstaculos, vaos) {
  const { x: inicio = 0, w, h } = piso;
  const livre = new Uint8Array(w * h).fill(1);
  const idx = (x, y) => y * w + x - inicio;
  const bloquear = (rx, ry, rw, rh) => {
    const x0 = Math.max(inicio, Math.floor(rx)), y0 = Math.max(0, Math.floor(ry));
    const x1 = Math.min(inicio + w, Math.ceil(rx + rw)), y1 = Math.min(h, Math.ceil(ry + rh));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) livre[idx(x, y)] = 0;
  };
  for (const o of obstaculos) bloquear(o.x, o.y, o.w, o.h);
  for (const v of (vaos || [])) bloquear(v.x, v.y, v.w, v.h);
  return { inicio, w, h, livre, idx, dentro: (x, y) => x >= inicio && y >= 0 && x < inicio + w && y < h };
}

// fila de prioridade mínima bem simples (array + sort), suficiente para grades de algumas centenas
// de células — não precisa de heap binário para o tamanho do mapa deste estudo
function filaMin() {
  const itens = [];
  return {
    vazia: () => itens.length === 0,
    inserir: (item, prioridade) => { itens.push({ item, prioridade }); itens.sort((a, b) => a.prioridade - b.prioridade); },
    remover: () => itens.shift().item,
  };
}

// altura (Y de mundo) de um tile do térreo, considerando a rampa da escada (interpolação linear
// entre o topo — chegada, ALTURA_PAV — e a base — chão, 0)
function alturaTerreo(x, y, escada, ALTURA_PAV) {
  if (escada && x >= escada.x && x < escada.x + escada.w && y >= escada.topoY && y <= escada.baseY) {
    const t = (escada.baseY - y) / (escada.baseY - escada.topoY); // 1 no topo, 0 na base
    return ALTURA_PAV * t;
  }
  return 0;
}

export function criarGrafoNavegacao({ mapa, moveisProvTerreo, moveisProvSuperior, ALTURA_PAV }) {
  const T = mapa.terreo, S = mapa.superior;

  const ligacoes = ligacaoEscada(T.escada, S.chegada);
  function obstaculosParede(paredes, piso) {
    // A aproximação de uma célula da parede oeste não deve bloquear o
    // patamar. A parede continua no limite externo da grade.
    return paredes.map(p => {
      if (p.eixo === 'x') return { x: p.x0, y: Math.max(0, p.y - 1), w: p.x1 - p.x0, h: 1 };
      let { y0, y1 } = p;
      if (p.x === 0) {
        for (const l of ligacoes) {
          const t = l[piso];
          if (t.x !== 0) continue;
          if (t.y === y0) y0++;
          if (t.y === y1 - 1) y1--;
        }
      }
      return { x: Math.max(0, p.x - 1), y: y0, w: 1, h: y1 - y0 };
    });
  }

  const obstaculosTerreo = [
    ...(T.pilar ? [{ x: T.pilar.x, y: T.pilar.y, w: T.pilar.w, h: T.pilar.h }] : []),
    ...(T.balcaoPortateis?.partes ?? []).map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h })), // [3.14] balcão em U (o interior fica livre)
    ...obstaculosParede(T.paredes, 'terreo'),
    { x: T.escada.x, y: T.escada.topoY, w: T.escada.w, h: T.escada.baseY - T.escada.topoY },
    ...moveisProvTerreo.map(m => ({ x: m.x, y: m.y, w: m.w, h: m.h })),
  ];
  const obstaculosSuperior = [
    // No superior os volumes físicos são definidos na planta, sem consumir a coluna 0.
    ...(S.bloqueiosNavegacao || []),
    ...moveisProvSuperior.map(m => ({ x: m.x, y: m.y, w: m.w, h: m.h })),
    ...S.refeitorioMoveis.map(m => ({ x: m.x, y: m.y, w: m.w, h: m.h })),
  ];

  const inicio = Math.min(S.piso.x, S.refeitorio.x);
  const limiteSuperior = { ...S.piso, x: inicio, w: S.piso.w + S.piso.x - inicio };
  let mascaraTerreo = criarMascara(T.piso, obstaculosTerreo, []);
  let mascaraSuperior = criarMascara(limiteSuperior, obstaculosSuperior, [S.vao]);

  // mantém listas de móveis CONSTRUÍDOS dinamicamente (além dos provisórios) por pavimento, para
  // poder recalcular a máscara quando a construção confirma um novo móvel
  const construidos = { terreo: [], superior: [] };

  function recalcular(nomePiso) {
    if (nomePiso === 'terreo') {
      mascaraTerreo = criarMascara(T.piso, [...obstaculosTerreo, ...construidos.terreo], []);
    } else {
      mascaraSuperior = criarMascara(limiteSuperior, [...obstaculosSuperior, ...construidos.superior], [S.vao]);
    }
  }

  function marcarConstruido(nomePiso, grade) {
    construidos[nomePiso].push({ x: grade.x, y: grade.y, w: grade.w, h: grade.h });
    recalcular(nomePiso);
  }

  // [M4.9] inverso aditivo de marcarConstruido: libera as células de um objeto construído (mesma grade usada ao marcar)
  function desmarcarConstruido(nomePiso, grade) {
    const lista = construidos[nomePiso];
    const i = lista.findIndex(c => c.x === grade.x && c.y === grade.y && c.w === grade.w && c.h === grade.h);
    if (i < 0) return false;
    lista.splice(i, 1);
    recalcular(nomePiso);
    return true;
  }

  function mascaraDe(nomePiso) { return nomePiso === 'terreo' ? mascaraTerreo : mascaraSuperior; }

  // nó = { piso: 'terreo'|'superior', x, y } — achata para uma string-chave simples
  const chave = n => `${n.piso}:${n.x},${n.y}`;

  function vizinhos(n) {
    const mascara = mascaraDe(n.piso);
    const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const out = [];
    for (const [dx, dy] of DIRS) {
      const nx = n.x + dx, ny = n.y + dy;
      if (mascara.dentro(nx, ny) && mascara.livre[mascara.idx(nx, ny)]) out.push({ piso: n.piso, x: nx, y: ny });
    }
    const outro = n.piso === 'terreo' ? 'superior' : 'terreo';
    for (const l of ligacoes) {
      const a = l[n.piso], b = l[outro], m = mascaraDe(outro);
      if (n.x === a.x && n.y === a.y && m.dentro(b.x, b.y) && m.livre[m.idx(b.x, b.y)])
        out.push({ piso: outro, x: b.x, y: b.y });
    }
    return out;
  }

  // A* sobre o grafo combinado (2 pavimentos + conector) — mesma estrutura do astarPiso, mas com
  // nós compostos; reimplementado aqui (em vez de reusar astarPiso) porque o grafo não é mais uma
  // grade regular simples de um único pavimento
  function encontrarCaminho(origem, destino) {
    const mOrigem = mascaraDe(origem.piso), mDestino = mascaraDe(destino.piso);
    if (!mOrigem.dentro(origem.x, origem.y) || !mOrigem.livre[mOrigem.idx(origem.x, origem.y)]) return null;
    if (!mDestino.dentro(destino.x, destino.y) || !mDestino.livre[mDestino.idx(destino.x, destino.y)]) return null;
    const origemC = chave(origem), destinoC = chave(destino);
    if (origemC === destinoC) return [origem];

    const heur = n => n.piso === destino.piso ? Math.abs(n.x - destino.x) + Math.abs(n.y - destino.y) : 1;
    const gScore = new Map([[origemC, 0]]);
    const veioDe = new Map();
    const nosPorChave = new Map([[origemC, origem]]);
    const aberta = filaMin();
    aberta.inserir(origemC, heur(origem));
    const fechado = new Set();
    let passos = 0;
    const LIMITE_PASSOS = 4000; // guarda-chuva: evita travar o frame se algo sair do esperado

    while (!aberta.vazia() && passos++ < LIMITE_PASSOS) {
      const atualC = aberta.remover();
      if (fechado.has(atualC)) continue;
      fechado.add(atualC);
      if (atualC === destinoC) break;
      const atual = nosPorChave.get(atualC);
      for (const viz of vizinhos(atual)) {
        const vC = chave(viz);
        if (fechado.has(vC)) continue;
        const novoG = gScore.get(atualC) + 1;
        if (novoG < (gScore.get(vC) ?? Infinity)) {
          gScore.set(vC, novoG);
          veioDe.set(vC, atualC);
          nosPorChave.set(vC, viz);
          aberta.inserir(vC, novoG + heur(viz));
        }
      }
    }
    if (!gScore.has(destinoC) || !fechado.has(destinoC)) return null;
    const caminho = [];
    let c = destinoC;
    while (c !== undefined) {
      caminho.push(nosPorChave.get(c));
      c = veioDe.get(c);
    }
    caminho.reverse();
    return caminho;
  }

  // lista de todos os tiles andáveis de um pavimento (para sortear destinos aleatórios)
  function tilesAndaveis(nomePiso) {
    const m = mascaraDe(nomePiso);
    const lista = [];
    for (let y = 0; y < m.h; y++) for (let x = m.inicio; x < m.inicio + m.w; x++) if (m.livre[m.idx(x, y)]) lista.push({ piso: nomePiso, x, y });
    return lista;
  }

  function altura(no) {
    return no.piso === 'terreo' ? alturaTerreo(no.x, no.y, T.escada, ALTURA_PAV) : ALTURA_PAV;
  }

  return {
    encontrarCaminho,
    marcarConstruido,
    desmarcarConstruido,
    tilesAndaveis,
    altura,
    livre: (nomePiso, x, y) => { const m = mascaraDe(nomePiso); return m.dentro(x, y) && !!m.livre[m.idx(x, y)]; },
  };
}
