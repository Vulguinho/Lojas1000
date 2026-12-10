// Lojas 1000 — Migração Three.js, Etapa 2: câmera ortográfica orbital
// [MIGRAÇÃO ETAPA 2] Cópia fiel, sem nenhuma alteração de comportamento, da câmera aprovada no
// Estudo 3D experimental (planos/estudo-camera-3d/camera.js, Rodada 10 / commit 262ecce): mesma
// inclinação fixa, mesmo azimute livre e contínuo (D-461), mesmo zoom por escala do frustum
// ortográfico. Reescrita aqui (não importada de planos/estudo-camera-3d/) para que amostra2/ não
// dependa da pasta do estudo experimental — ela deixará de existir ao fim da migração.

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
