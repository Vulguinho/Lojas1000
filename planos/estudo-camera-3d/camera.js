// Lojas 1000 — Estudo experimental de câmera 3D
// [ESTUDO EXPERIMENTAL] Câmera ortográfica orbital: inclinação (elevação) sempre fixa, azimute
// livre e contínuo (sem travar em 90°, D-461), zoom por escala do frustum ortográfico (não por
// distância — evita qualquer distorção de perspectiva, mais perto do visual axonométrico atual
// da Amostra 2 do que uma câmera em perspectiva ficaria).
//
// Estudo 2 (09/12/2026): parâmetros de enquadramento (escala0/raio/distância de corte/zoom) agora
// são opcionais, com os MESMOS valores padrão de antes — o mapa completo dos 2 pavimentos é bem
// maior que a salinha de teste do Estudo 1, então o index2.html passa valores maiores; o
// index.html do Estudo 1 continua chamando sem opts e se comporta exatamente como antes.

import * as THREE from './vendor/three.module.min.js';

const ELEVACAO = THREE.MathUtils.degToRad(35.264); // ângulo isométrico clássico (atan(1/√2))

export function criarCamera(aspecto, alvo, opts = {}) {
  const RAIO = opts.raio ?? 20; // distância fixa da câmera ao alvo (não muda com o zoom)
  const ESCALA0 = opts.escala0 ?? 10; // metade da altura do frustum em unidades de mundo, no zoom 1.0
  const corte = opts.corte ?? 100; // distância máxima do frustum (far plane)
  const cam = new THREE.OrthographicCamera(-ESCALA0 * aspecto, ESCALA0 * aspecto, ESCALA0, -ESCALA0, 0.1, corte);
  const estado = {
    azimute: THREE.MathUtils.degToRad(opts.azimuteInicialGraus ?? 35),
    zoom: opts.zoomInicial ?? 1,
    zoomMin: opts.zoomMin ?? 0.5,
    zoomMax: opts.zoomMax ?? 2.4,
    alvo: alvo.clone(),
  };

  function atualizar(aspectoAtual) {
    cam.left = -ESCALA0 * aspectoAtual / estado.zoom;
    cam.right = ESCALA0 * aspectoAtual / estado.zoom;
    cam.top = ESCALA0 / estado.zoom;
    cam.bottom = -ESCALA0 / estado.zoom;
    cam.updateProjectionMatrix();
    const dx = RAIO * Math.cos(ELEVACAO) * Math.sin(estado.azimute);
    const dz = RAIO * Math.cos(ELEVACAO) * Math.cos(estado.azimute);
    const dy = RAIO * Math.sin(ELEVACAO);
    cam.position.set(estado.alvo.x + dx, estado.alvo.y + dy, estado.alvo.z + dz);
    cam.lookAt(estado.alvo);
  }

  atualizar(aspecto);
  return { cam, estado, atualizar };
}
