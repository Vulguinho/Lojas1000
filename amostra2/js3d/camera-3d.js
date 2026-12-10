// Lojas 1000 — Migração Three.js, Etapa 1: câmera FIXA, só para inspeção
// [MIGRAÇÃO ETAPA 1] Propositalmente simples: um único ângulo isométrico fixo, sem zoom
// magnético, sem rotação livre, sem gestos. Essas funcionalidades (já aprovadas no Estudo 3D)
// entram só na Etapa 2 do plano de migração, reaproveitando zoom-magnetico.js tal como está.

import * as THREE from './vendor/three.module.min.js';

const ELEVACAO = THREE.MathUtils.degToRad(35.264); // mesmo ângulo isométrico do Estudo 3D
const AZIMUTE = THREE.MathUtils.degToRad(35);

export function criarCameraFixa(aspecto, alvo, opts = {}) {
  const ESCALA0 = opts.escala0 ?? 18;
  const RAIO = opts.raio ?? 42;
  const corte = opts.corte ?? 220;
  const cam = new THREE.OrthographicCamera(-ESCALA0 * aspecto, ESCALA0 * aspecto, ESCALA0, -ESCALA0, 0.1, corte);

  function atualizar(aspectoAtual) {
    cam.left = -ESCALA0 * aspectoAtual;
    cam.right = ESCALA0 * aspectoAtual;
    cam.top = ESCALA0;
    cam.bottom = -ESCALA0;
    cam.updateProjectionMatrix();
    const dx = RAIO * Math.cos(ELEVACAO) * Math.sin(AZIMUTE);
    const dz = RAIO * Math.cos(ELEVACAO) * Math.cos(AZIMUTE);
    const dy = RAIO * Math.sin(ELEVACAO);
    cam.position.set(alvo.x + dx, alvo.y + dy, alvo.z + dz);
    cam.lookAt(alvo);
  }

  atualizar(aspecto);
  return { cam, atualizar };
}
