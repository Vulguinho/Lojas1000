// Lojas 1000 — Estudo experimental 2: gestos de câmera
// [ESTUDO EXPERIMENTAL] Ajuste de 09/12/2026 (6), pedido do Ítalo: o Estudo 2 passa a usar um
// mapeamento de toque PRÓPRIO, separado do gestos.js do Estudo 1 (que continua INTOCADO — o
// index.html do Estudo 1 e seus testes de regressão seguem usando exatamente o comportamento já
// aprovado, 2 dedos girando+ampliando ao mesmo tempo). Aqui, por pedido explícito desta rodada:
//   - 1 dedo arrastando: gira a câmera livremente ao redor da loja (fora do modo de construção —
//     durante uma construção, 1 dedo continua arrastando a prévia do móvel, igual sempre foi);
//   - 2 dedos em pinça: só ZOOM (sem nenhum componente de rotação por torção).
// Este módulo só reporta os deltas brutos de cada gesto; toda a prioridade entre "botão flutuante
// da construção" / "mover móvel" / "girar câmera" continua decidida pelo index2.html, exatamente
// como já acontecia com onArraste1Dedo no Estudo 1 — só o que dispara girar a câmera mudou de
// "2 dedos" para "1 dedo fora da construção".

// Ajuste de 09/12/2026 (9): dois novos callbacks opcionais, onInicioPinca/onFimPinca, marcando o
// exato início/fim de um gesto de 2 dedos (zoom) — usados pelo zoom-magnetico.js pra zerar/concluir
// a tendência de direção do gesto (ver zoom-magnetico.js: iniciarGesto()/finalizarGesto()). Não
// alteram nenhum comportamento existente: só reportam um evento a mais no mesmo ponto em que
// distAnterior já era resetado.
// [3.13] Dois dedos: ZOOM (pinça) ou GIRO (torção), nunca os dois no mesmo gesto. O modo é decidido pelo primeiro movimento
// relevante (LIMIAR_2D px acumulados): torção = arco percorrido pelos dedos > 1,25× a variação da distância; o modo fica travado até soltar.
const LIMIAR_2D = 9, PREDOMINIO_GIRO = 1.25;
export function criarGestos2(canvas, { onGiro1Dedo, onZoomPinca, onGiro2Dedos, onArraste1Dedo, onInicioPinca, onFimPinca }) {
  const ponteiros = new Map(); // id -> {x,y} em pixels de tela
  let distAnterior = null;     // distância do par de dedos no quadro anterior (só pinça = zoom)
  let posAnterior1 = null;     // posição do único dedo no quadro anterior (só giro)
  let angAnterior = null, modo2 = null, acumDist = 0, acumArco = 0, distInicio = null, angAcum = 0; // [3.13] estado do gesto de 2 dedos

  function ndc(x, y) {
    const r = canvas.getBoundingClientRect();
    return { x: ((x - r.left) / r.width) * 2 - 1, y: -(((y - r.top) / r.height) * 2 - 1) };
  }

  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ponteiros.size === 1) {
      posAnterior1 = { x: e.clientX, y: e.clientY };
      const p = ndc(e.clientX, e.clientY);
      onArraste1Dedo?.(p.x, p.y, 'start');
    } else if (ponteiros.size >= 2) {
      if (ponteiros.size === 2) onInicioPinca?.(); // começa um gesto de 2 dedos (não dispara de novo se um 3º dedo tocar)
      distAnterior = null; // reinicia a base do par pra não saltar ao somar o 2º dedo
      if (ponteiros.size === 2) { angAnterior = null; modo2 = null; acumDist = 0; acumArco = 0; distInicio = null; angAcum = 0; }
      posAnterior1 = null;
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (!ponteiros.has(e.pointerId)) return;
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ponteiros.size >= 2) {
      const [a, b] = [...ponteiros.values()];
      const d = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
      if (distAnterior && angAnterior !== null) {
        let da = ang - angAnterior; if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
        if (modo2 === null) {
          if (distInicio === null) distInicio = distAnterior;
          acumDist += Math.abs(d - distAnterior); acumArco += Math.abs(da) * d / 2; angAcum += da;
          if (Math.max(acumDist, acumArco) >= LIMIAR_2D) {
            modo2 = acumArco > acumDist * PREDOMINIO_GIRO ? 'giro' : 'zoom';
            if (modo2 === 'zoom') onZoomPinca?.(d / Math.max(1e-3, distInicio)); else onGiro2Dedos?.(angAcum);
          }
        } else if (modo2 === 'zoom') onZoomPinca?.(d / Math.max(1e-3, distAnterior));
        else onGiro2Dedos?.(da);
      }
      distAnterior = d; angAnterior = ang;
    } else if (ponteiros.size === 1) {
      const atual = ponteiros.get(e.pointerId);
      const p = ndc(atual.x, atual.y);
      onArraste1Dedo?.(p.x, p.y, 'move');
      if (posAnterior1) onGiro1Dedo?.(atual.x - posAnterior1.x, atual.y - posAnterior1.y);
      posAnterior1 = atual;
    }
  });

  function soltar(e) {
    if (!ponteiros.has(e.pointerId)) return;
    const eraPinca = ponteiros.size >= 2; // havia pinça em andamento antes de soltar este dedo?
    ponteiros.delete(e.pointerId);
    if (ponteiros.size < 2) {
      distAnterior = null; angAnterior = null;
      if (eraPinca) { const m = modo2; modo2 = null; onFimPinca?.(m); } // transição de >=2 dedos pra <2: gesto de pinça terminou agora
    }
    if (ponteiros.size !== 1) posAnterior1 = null;
    if (ponteiros.size === 0) onArraste1Dedo?.(null, null, 'end');
  }
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
}
