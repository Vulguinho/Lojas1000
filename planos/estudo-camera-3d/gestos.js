// Lojas 1000 — Estudo experimental de câmera 3D
// [ESTUDO EXPERIMENTAL] Leitura de toque, igual em espírito ao que já existe em camera.js da
// Amostra 2 (Pointer Events, sem libs de gesto prontas), mas aqui com uma regra nova: o gesto de
// 2 dedos lê ÂNGULO (rotação) e DISTÂNCIA (zoom) do par de dedos ao mesmo tempo, no mesmo quadro —
// não escolhe um ou outro (D-461 + zoom por pinça, "simultâneos").
//
// 1 dedo: durante a construção (E6), arrasta a prévia do móvel. Fora da construção, não faz nada
// neste estudo (o teste pedido é sobre rotação/zoom de 2 dedos e construção; arraste de câmera com
// 1 dedo não foi pedido e fica fora do escopo, para não confundir o teste).

export function criarGestos(canvas, { onRotacaoZoom, onArraste1Dedo }) {
  const ponteiros = new Map(); // id -> {x,y}
  let par2Anterior = null; // {dist, ang} do par de dedos no quadro anterior

  function distAng(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    return { dist: Math.hypot(dx, dy), ang: Math.atan2(dy, dx) };
  }

  function ndc(x, y) {
    const r = canvas.getBoundingClientRect();
    return { x: ((x - r.left) / r.width) * 2 - 1, y: -(((y - r.top) / r.height) * 2 - 1) };
  }

  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ponteiros.size === 1) {
      const p = ndc(e.clientX, e.clientY);
      onArraste1Dedo?.(p.x, p.y, 'start');
    } else if (ponteiros.size >= 2) {
      par2Anterior = null; // reinicia a base do par pra não saltar ao somar o 2º dedo
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (!ponteiros.has(e.pointerId)) return;
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ponteiros.size === 2) {
      const [a, b] = [...ponteiros.values()];
      const atual = distAng(a, b);
      if (par2Anterior) {
        const deltaAngulo = atual.ang - par2Anterior.ang;
        const fatorZoom = atual.dist / Math.max(1e-3, par2Anterior.dist);
        onRotacaoZoom?.(deltaAngulo, fatorZoom);
      }
      par2Anterior = atual;
    } else if (ponteiros.size === 1) {
      const p = ndc(e.clientX, e.clientY);
      onArraste1Dedo?.(p.x, p.y, 'move');
    }
  });

  function soltar(e) {
    if (!ponteiros.has(e.pointerId)) return;
    ponteiros.delete(e.pointerId);
    if (ponteiros.size < 2) par2Anterior = null;
    if (ponteiros.size === 0) onArraste1Dedo?.(null, null, 'end');
  }
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
}
