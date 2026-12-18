// A resistência reduz o deslocamento da pinça perto do limite de saída.
// Ao soltar, a atração completa a transição sem deixar a câmera entre pisos.
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function suavizar(t) { return t * t * (3 - 2 * t); } // smoothstep

export function criarZoomMagnetico({
  zoomMin, zoomMax, zoomInicial,
  desceIni, desceFim,         // faixa de zoom em que a transição visual acontece [config.js: DESCE_INI/DESCE_FIM]
  subidaImediata = false, sobeInicio = desceFim, sobeFim = desceIni,
  livre = false,              // [3.14] sem transição por zoom: o pavimento só muda por definirZoom(z, pavimento) (botões da HUD); zoom contínuo, sem ímã nem resistência
  iniciaNoTerreo = false,     // [3.13] começa no térreo mesmo com zoom abaixo da faixa de descida (a faixa subiu; o enquadramento do térreo não mudou)
  pincaSens = 1,              // sensibilidade da pinça [config.js: PINCA_SENS]
  resistForca = 0,            // força da resistência, em unidades de zoom [config.js: RESIST_FORCA]
  resistLarg = 0.06,          // largura (em zoom) da faixa de resistência ao redor da borda [config.js: RESIST_LARG]
  atraiFracao = 0.8,          // fração do caminho a partir da qual a atração dispara [config.js: ATRAI_FRACAO]
  atraiDurMs = 180,           // duração da animação de atração do gatilho original [config.js: ATRAI_DUR]
  atraiDurMsFimGesto = 260,   // duração da animação de atração do novo gatilho (fim de gesto em repouso no meio)
  tendenciaAlfa = 0.35,       // peso de cada amostra na média móvel de direção do gesto (0-1)
  tendenciaLimiar = 0.15,     // |tendência| acima disso = direção considerada "clara"
}) {
  let zoom = clamp(zoomInicial, zoomMin, zoomMax);
  let atracao = null; // { alvoZoom, inicioMs, zoomInicio, duracaoMs }
  let tendenciaDirecao = 0; // média móvel do sinal de (fator-1): >0 tendendo a térreo, <0 a superior

  // Só muda a faixa depois de completar a travessia. Inverter uma pinça
  // no meio da animação não provoca salto nem perda do andar atual.
  let noTerreo = iniciaNoTerreo || zoom >= desceFim;
  const inferior = () => noTerreo ? sobeFim : desceIni;
  const superior = () => noTerreo ? sobeInicio : desceFim;
  function aplicar(z) {
    zoom = clamp(z, zoomMin, zoomMax);
    if (livre) return;
    if (zoom >= superior()) noTerreo = true;
    else if (zoom <= inferior()) noTerreo = false;
  }
  function fracaoNaFaixa(z) {
    return (z - inferior()) / (superior() - inferior());
  }

  // bump suave em t ∈ [-1,1]: pico 1 em t=0, chega a 0 com derivada 0 em t=±1 — idêntico ao
  // original (amostra2/js/camera.js: bump)
  function bump(t) { return (t <= -1 || t >= 1) ? 0 : (t < 0 ? suavizar(t + 1) : suavizar(1 - t)); }
  function resistir(alvo) {
    if (resistLarg <= 0) return alvo;
    const borda = alvo < zoom ? superior() : inferior();
    const peso = bump(((zoom + alvo) / 2 - borda) / resistLarg);
    return zoom + (alvo - zoom) * (1 - peso * clamp(resistForca / resistLarg, 0, 0.8));
  }

  function processarPinca(fatorBrutoIncremental) {
    if (livre) { aplicar(zoom * Math.pow(fatorBrutoIncremental, pincaSens)); return; }
    // sensibilidade da pinça aplicada ao incremento deste quadro (ver nota no topo do arquivo)
    const fator = Math.pow(fatorBrutoIncremental, pincaSens);
    const sinalGesto = Math.sign(fator - 1);
    if (sinalGesto !== 0) tendenciaDirecao += (sinalGesto - tendenciaDirecao) * tendenciaAlfa;
    // Uma pinça contínua pode atravessar a borda antes do fim da animação.
    if (!sinalGesto) return;
    // Depois de cruzar a borda, novos eventos de afastamento não reiniciam o ímã.
    if (subidaImediata && noTerreo && sinalGesto < 0 && atracao?.alvoZoom === sobeFim) return;
    atracao = null;
    const cru = resistir(zoom * fator);
    aplicar(cru);
    const frac = fracaoNaFaixa(zoom);
    if (sinalGesto > 0 && frac > atraiFracao && frac < 1) {
      atracao = { alvoZoom: superior(), inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMs };
    } else if (sinalGesto < 0 && frac < (subidaImediata && noTerreo ? 1 : 1 - atraiFracao) && frac > 0) {
      atracao = { alvoZoom: inferior(), inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMs };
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
    if (livre) return;
    if (atracao) return; // já em atração (gatilho original) — vai terminar sozinha numa borda
    const frac = fracaoNaFaixa(zoom);
    if (frac <= 0 || frac >= 1) return; // já fora da faixa de transição, nada a fazer
    // Um afastamento curto permanece no térreo. Na volta, uma pinça
    // deliberada em direção ao térreo pode completar a aproximação.
    const voltar = tendenciaDirecao > tendenciaLimiar && frac >= 1 - atraiFracao;
    const alvo = frac >= 0.5 || voltar ? superior() : inferior();
    atracao = { alvoZoom: alvo, inicioMs: performance.now(), zoomInicio: zoom, duracaoMs: atraiDurMsFimGesto };
  }

  // Roda sem o expoente da pinça.
  function processarRoda(fatorBruto) {
    if (livre) { aplicar(zoom * fatorBruto); return; }
    iniciarGesto();
    aplicar(resistir(zoom * fatorBruto));
    // A roda não emite fim de gesto. Aguarda uma pausa e completa a borda
    // no sentido escolhido, inclusive com um único incremento a partir dela.
    if (zoom > inferior() && zoom < superior()) {
      atracao = { alvoZoom: fatorBruto > 1 ? superior() : inferior(),
        inicioMs: performance.now()+120, zoomInicio: zoom, duracaoMs: atraiDurMsFimGesto };
    }
  }

  // chamado todo quadro pelo laço principal — só faz algo enquanto há uma atração em andamento
  function atualizar(agoraMs) {
    if (livre) return;
    if (!atracao || agoraMs < atracao.inicioMs) return;
    const t = Math.min(1, (agoraMs - atracao.inicioMs) / atracao.duracaoMs);
    aplicar(t >= 1 ? atracao.alvoZoom : atracao.zoomInicio + (atracao.alvoZoom - atracao.zoomInicio) * suavizar(t));
    if (t >= 1) atracao = null;
  }

  function definirZoom(z, pavimento) { // [3.13] pavimento opcional ('terreo'|'superior'): botões/teleportes escolhem o andar sem depender da faixa de zoom
    if (pavimento === 'terreo') noTerreo = true; else if (pavimento === 'superior') noTerreo = false;
    aplicar(z);
    atracao = null;
    tendenciaDirecao = 0;
  }

  return {
    processarPinca, processarRoda, atualizar, definirZoom, iniciarGesto, finalizarGesto,
    get zoom() { return zoom; },
    // 0 = totalmente no lado "andar de cima"; 1 = totalmente no lado "térreo" — usado pra
    // interpolar opacidade/posição do andar de cima e decidir o pavimento ativo da construção
    get mix() { return livre ? (noTerreo ? 1 : 0) : clamp(fracaoNaFaixa(zoom), 0, 1); },
    get pavimento() { return (livre ? noTerreo : zoom >= superior()) ? 'terreo' : 'superior'; },
  };
}
