// Lojas 1000 — Estudo experimental 2: zoom magnético + transição entre pavimentos
// [ESTUDO EXPERIMENTAL] Replica o comportamento da câmera do protótipo original / Amostra 2
// (amostra2/js/config.js: NIVEIS, DESCE_INI/DESCE_FIM, PINCA_SENS, RESIST_FORCA/RESIST_LARG,
// ATRAI_FRACAO/ATRAI_DUR e amostra2/js/camera.js: resistir()/atracaoGesto()/valorComAtracao()).
//
// Ajuste de 09/12/2026 (5), pedido do Ítalo ("reproduza fielmente o comportamento original, não
// invente uma nova mecânica"): o Estudo 2 agora usa o MESMO range de zoom do protótipo original
// (NIVEIS: 1,0 a 2,6 — em vez de um range 3D inventado), então os parâmetros abaixo são as MESMAS
// constantes literais de config.js, sem precisar de nenhuma conversão proporcional. A única
// diferença real entre este arquivo e o original é a câmera que consome o resultado (escala de
// frustum 2D isométrico vs. zoom ortográfico 3D) — a mecânica do "ímã" em si é idêntica:
//   - resistência (resistir): só perto de DESCE_INI (entrando na faixa de transição vindo da zona
//     estável do andar de cima), igual ao original — NÃO há resistência perto de DESCE_FIM;
//   - sensibilidade da pinça (PINCA_SENS): aplicada ao fator incremental de cada quadro. Como
//     (a·b)^p = a^p · b^p para a,b > 0, elevar cada fator incremental a PINCA_SENS equivale
//     exatamente a elevar a razão acumulada do gesto inteiro a PINCA_SENS (o que o original faz de
//     uma vez só, a partir do início do gesto) — sem aproximação, só uma forma equivalente de
//     calcular o mesmo valor com uma câmera que só recebe deltas por quadro, não a pose inicial do
//     gesto inteiro;
//   - atração (ímã): mesma máquina de estados (dispara ao ultrapassar ATRAI_FRACAO do caminho,
//     nunca anda pra trás, cancelada só por uma reversão clara do gesto).

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function suavizar(t) { return t * t * (3 - 2 * t); } // smoothstep

// Ajuste de 09/12/2026 (9), pedido do Ítalo: "o zoom magnético ainda permite que a câmera
// permaneça em posições intermediárias" — a atração original (acima, intacta) só é avaliada
// DURANTE uma pinça ativa, ao cruzar 80%/20% do caminho; se o gesto termina antes disso, a câmera
// fica parada dentro da faixa. Adiciona um segundo gatilho, independente do primeiro: iniciarGesto()
// (chamado quando um novo gesto de pinça começa, via gestos2.js: onInicioPinca) zera uma média móvel
// da direção do gesto; finalizarGesto() (chamado quando o gesto termina, via onFimPinca) força a
// atração a completar a travessia — rumo ao térreo ou ao superior — toda vez que o zoom bruto fica
// de repouso estritamente dentro da faixa aberta (nem já em atração, nem já fora dela). A escolha do
// destino usa a TENDÊNCIA de direção do gesto (pedido explícito: "considere também a direção
// predominante do gesto... evite que um gesto claramente direcionado ao térreo termine puxando a
// câmera inesperadamente para o superior"), caindo pra "borda mais próxima" só quando a direção não
// é clara (gesto muito curto, ou oscilou sem tendência líquida). Usa sua PRÓPRIA duração de animação
// (atraiDurMsFimGesto), separada da duração do gatilho original (atraiDurMs=180ms, inalterada) —
// porque este novo gatilho pode precisar cobrir uma distância bem maior (até ~metade da faixa) do
// que os 20% finais que o gatilho original sempre cobriu, e usar os mesmos 180ms faria o zoom bruto
// (nunca suavizado, mantido responsivo de propósito) "chicotear" de forma mais brusca nesses casos.
export function criarZoomMagnetico({
  zoomMin, zoomMax, zoomInicial,
  desceIni, desceFim,         // faixa de zoom em que a transição visual acontece [config.js: DESCE_INI/DESCE_FIM]
  pincaSens = 1,              // sensibilidade da pinça [config.js: PINCA_SENS]
  resistForca = 0,            // força da resistência, só perto de DESCE_INI [config.js: RESIST_FORCA]
  resistLarg = 0.06,          // largura (em zoom) da faixa de resistência ao redor de DESCE_INI [config.js: RESIST_LARG]
  atraiFracao = 0.8,          // fração do caminho a partir da qual a atração dispara [config.js: ATRAI_FRACAO]
  atraiDurMs = 180,           // duração da animação de atração do gatilho original [config.js: ATRAI_DUR]
  atraiDurMsFimGesto = 260,   // duração da animação de atração do novo gatilho (fim de gesto em repouso no meio)
  tendenciaAlfa = 0.35,       // peso de cada amostra na média móvel de direção do gesto (0-1)
  tendenciaLimiar = 0.15,     // |tendência| acima disso = direção considerada "clara"
}) {
  let zoom = clamp(zoomInicial, zoomMin, zoomMax);
  let atracao = null; // { alvoZoom, inicioMs, zoomInicio, duracaoMs }
  let tendenciaDirecao = 0; // média móvel do sinal de (fator-1): >0 tendendo a térreo, <0 a superior

  function fracaoNaFaixa(z) {
    return (z - desceIni) / (desceFim - desceIni);
  }

  // bump suave em t ∈ [-1,1]: pico 1 em t=0, chega a 0 com derivada 0 em t=±1 — idêntico ao
  // original (amostra2/js/camera.js: bump)
  function bump(t) { return (t <= -1 || t >= 1) ? 0 : (t < 0 ? suavizar(t + 1) : suavizar(1 - t)); }
  // resistência: sem estado entre quadros, só perto de DESCE_INI (entrando na transição vindo do
  // andar de cima) — igual ao original, que não tem nenhuma resistência perto de DESCE_FIM
  function resistir(f) {
    return f - resistForca * bump((f - desceIni) / resistLarg);
  }

  // gesto de 2 dedos (pinça) — único caminho com resistência + atração magnética
  function processarPinca(fatorBrutoIncremental) {
    // sensibilidade da pinça aplicada ao incremento deste quadro (ver nota no topo do arquivo)
    const fator = Math.pow(fatorBrutoIncremental, pincaSens);
    const sinalGesto = Math.sign(fator - 1);
    if (sinalGesto !== 0) tendenciaDirecao += (sinalGesto - tendenciaDirecao) * tendenciaAlfa;
    if (atracao) {
      const direcaoAtracao = Math.sign(atracao.alvoZoom - zoom);
      const direcaoGesto = sinalGesto;
      const reversaoClara = direcaoGesto !== 0 && direcaoGesto !== direcaoAtracao && Math.abs(fator - 1) > 0.01;
      if (reversaoClara) atracao = null;
      else return; // deixa a animação de atração em andamento conduzir sozinha, ignora o toque bruto
    }
    const cru = resistir(zoom * fator); // valor bruto (ainda não clampado), com resistência perto de DESCE_INI
    zoom = clamp(cru, zoomMin, zoomMax);
    const frac = fracaoNaFaixa(zoom);
    if (frac > atraiFracao && frac < 1) {
      atracao = { alvoZoom: desceFim, inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMs };
    } else if (frac < 1 - atraiFracao && frac > 0) {
      atracao = { alvoZoom: desceIni, inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMs };
    }
  }

  // novo gesto de pinça começando (gestos2.js: onInicioPinca) — zera a tendência de direção, pra
  // não herdar resíduo de um gesto anterior já terminado
  function iniciarGesto() {
    tendenciaDirecao = 0;
  }

  // gesto de pinça terminou (gestos2.js: onFimPinca) — garante que a câmera nunca fique de repouso
  // estritamente dentro da faixa de transição depois que o dedo solta
  function finalizarGesto() {
    if (atracao) return; // já em atração (gatilho original) — vai terminar sozinha numa borda
    const frac = fracaoNaFaixa(zoom);
    if (frac <= 0 || frac >= 1) return; // já fora da faixa de transição, nada a fazer
    let alvo;
    if (tendenciaDirecao > tendenciaLimiar) alvo = desceFim;        // tendência clara -> térreo
    else if (tendenciaDirecao < -tendenciaLimiar) alvo = desceIni;  // tendência clara -> superior
    else alvo = (frac >= 0.5) ? desceFim : desceIni;                // sem tendência clara -> borda mais próxima
    atracao = { alvoZoom: alvo, inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMsFimGesto };
  }

  // roda do mouse / trackpad — zoom direto, sem resistência nem atração (igual ao original: "o
  // zoom por roda/trackpad do computador não usa esse expoente" nem a resistência/atração da pinça)
  function processarRoda(fatorBruto) {
    atracao = null;
    zoom = clamp(zoom * fatorBruto, zoomMin, zoomMax);
  }

  // chamado todo quadro pelo laço principal — só faz algo enquanto há uma atração em andamento
  function atualizar(agoraMs) {
    if (!atracao) return;
    const t = Math.min(1, (agoraMs - atracao.inicioMs) / atracao.duracaoMs);
    zoom = atracao.zoomInicio + (atracao.alvoZoom - atracao.zoomInicio) * suavizar(t);
    if (t >= 1) atracao = null;
  }

  function definirZoom(z) {
    zoom = clamp(z, zoomMin, zoomMax);
    atracao = null;
    tendenciaDirecao = 0;
  }

  return {
    processarPinca, processarRoda, atualizar, definirZoom, iniciarGesto, finalizarGesto,
    get zoom() { return zoom; },
    // 0 = totalmente no lado "andar de cima"; 1 = totalmente no lado "térreo" — usado pra
    // interpolar opacidade/posição do andar de cima e decidir o pavimento ativo da construção
    get mix() { return clamp(fracaoNaFaixa(zoom), 0, 1); },
  };
}
