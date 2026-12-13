// A resistência reduz o deslocamento da pinça perto do limite de saída.
// Ao soltar, a atração completa a transição sem deixar a câmera entre pisos.
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function suavizar(t) { return t * t * (3 - 2 * t); } // smoothstep

export function criarZoomMagnetico({
  zoomMin, zoomMax, zoomInicial, pavimentoInicial = null,
  desceIni, desceFim,         // faixa de zoom em que a transição visual acontece [config.js: DESCE_INI/DESCE_FIM]
  pincaSens = 1,              // sensibilidade da pinça [config.js: PINCA_SENS]
  resistForca = 0,            // força da resistência, em unidades de zoom [config.js: RESIST_FORCA]
  resistLarg = 0.06,          // largura (em zoom) da faixa de resistência ao redor da borda [config.js: RESIST_LARG]
  atraiFracao = 0.8,          // fração do caminho a partir da qual a atração dispara [config.js: ATRAI_FRACAO]
  atraiDurMs = 180,           // duração da animação de atração do gatilho original [config.js: ATRAI_DUR]
  atraiDurMsFimGesto = 260,   // duração da animação de atração do novo gatilho (fim de gesto em repouso no meio)
  tendenciaAlfa = 0.35,       // peso de cada amostra na média móvel de direção do gesto (0-1)
  tendenciaLimiar = 0.15,     // |tendência| acima disso = direção considerada "clara"
}) {
  // Com seleção explícita, ambos os andares usam toda a faixa da câmera.
  let pavimento = pavimentoInicial;
  function definirPavimento(nome) {
    if (nome !== 'terreo' && nome !== 'superior') return;
    pavimento = nome;
    atracao = null;
  }
  let zoom = clamp(zoomInicial, zoomMin, zoomMax);
  let atracao = null; // { alvoZoom, inicioMs, zoomInicio, duracaoMs }
  let tendenciaDirecao = 0; // média móvel do sinal de (fator-1): >0 tendendo a térreo, <0 a superior

  function fracaoNaFaixa(z) {
    if (pavimento) return pavimento === 'terreo' ? 1 : 0;
    return (z - desceIni) / (desceFim - desceIni);
  }

  // bump suave em t ∈ [-1,1]: pico 1 em t=0, chega a 0 com derivada 0 em t=±1 — idêntico ao
  // original (amostra2/js/camera.js: bump)
  function bump(t) { return (t <= -1 || t >= 1) ? 0 : (t < 0 ? suavizar(t + 1) : suavizar(1 - t)); }
  function resistir(alvo) {
    if (pavimento || resistLarg <= 0) return alvo;
    const borda = alvo < zoom ? desceFim : desceIni;
    const peso = bump(((zoom + alvo) / 2 - borda) / resistLarg);
    return zoom + (alvo - zoom) * (1 - peso * clamp(resistForca / resistLarg, 0, 0.8));
  }

  function processarPinca(fatorBrutoIncremental) {
    // sensibilidade da pinça aplicada ao incremento deste quadro (ver nota no topo do arquivo)
    const fator = Math.pow(fatorBrutoIncremental, pincaSens);
    const sinalGesto = Math.sign(fator - 1);
    if (sinalGesto !== 0) tendenciaDirecao += (sinalGesto - tendenciaDirecao) * tendenciaAlfa;
    if (atracao) {
      const direcaoAtracao = Math.sign(atracao.alvoZoom - zoom);
      const direcaoGesto = sinalGesto;
      const reversaoClara = direcaoGesto !== 0 && direcaoGesto !== direcaoAtracao;
      if (reversaoClara) atracao = null;
      else return; // deixa a animação de atração em andamento conduzir sozinha, ignora o toque bruto
    }
    const cru = resistir(zoom * fator);
    zoom = clamp(cru, zoomMin, zoomMax);
    const frac = fracaoNaFaixa(zoom);
    if (sinalGesto > 0 && frac > atraiFracao && frac < 1) {
      atracao = { alvoZoom: desceFim, inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMs };
    } else if (sinalGesto < 0 && frac < 1 - atraiFracao && frac > 0) {
      atracao = { alvoZoom: desceIni, inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMs };
    }
  }

  // novo gesto de pinça começando (gestos2.js: onInicioPinca) — zera a tendência de direção, pra
  // não herdar resíduo de um gesto anterior já terminado
  function iniciarGesto() {
    atracao = null;
    tendenciaDirecao = 0;
  }

  // gesto de pinça terminou (gestos2.js: onFimPinca) — garante que a câmera nunca fique de repouso
  // estritamente dentro da faixa de transição depois que o dedo solta
  function finalizarGesto() {
    if (atracao) return; // já em atração (gatilho original) — vai terminar sozinha numa borda
    const frac = fracaoNaFaixa(zoom);
    if (frac <= 0 || frac >= 1) return; // já fora da faixa de transição, nada a fazer
    // Um afastamento curto permanece no térreo. Na volta, uma pinça
    // deliberada em direção ao térreo pode completar a aproximação.
    const voltar = tendenciaDirecao > tendenciaLimiar && frac >= 1 - atraiFracao;
    const alvo = frac >= 0.5 || voltar ? desceFim : desceIni;
    atracao = { alvoZoom: alvo, inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMsFimGesto };
  }

  // Roda sem o expoente da pinça.
  function processarRoda(fatorBruto) {
    atracao = null;
    zoom = clamp(resistir(zoom * fatorBruto), zoomMin, zoomMax);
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
    definirPavimento, processarPinca, processarRoda, atualizar, definirZoom, iniciarGesto, finalizarGesto,
    get zoom() { return zoom; },
    // 0 = totalmente no lado "andar de cima"; 1 = totalmente no lado "térreo" — usado pra
    // interpolar opacidade/posição do andar de cima e decidir o pavimento ativo da construção
    get mix() { return clamp(fracaoNaFaixa(zoom), 0, 1); },
  };
}
