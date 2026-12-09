// Lojas 1000 — Estudo experimental de câmera 3D
// [ESTUDO EXPERIMENTAL] Monta a cena Three.js a partir dos dados de grade (dados-teste.js).
// Nenhuma geometria é hardcoded por ângulo de câmera — só por posição/tamanho de grade — para
// validar D-461 (construção por grade independente do ângulo).

import * as THREE from './vendor/three.module.min.js';
import { GRADE, PALETA } from './dados-teste.js';

// convenção de eixos: grade (x, y) -> Three.js (X, Z); altura -> Y
export function criarCena() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETA.fundo);

  // luz: ambiente + direcional fixa no espaço do mundo (não acompanha a câmera) — é o que faz o
  // sombreamento reagir de verdade à rotação, em vez de ser pintado à mão como na Amostra 2
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const sol = new THREE.DirectionalLight(0xffffff, 0.9);
  sol.position.set(6, 10, 4);
  scene.add(sol);

  const objetos = []; // { mesh, grade: {x,y,w,h} } — para a checagem de sobreposição em E6
  const paredes = []; // meshes de parede, para a transparência dinâmica (E5)

  function caixa(x, y, w, h, altBase, altTopo, cor, opts = {}) {
    const geo = new THREE.BoxGeometry(w, altTopo - altBase, h);
    const mat = new THREE.MeshLambertMaterial({ color: cor, flatShading: true, transparent: !!opts.transparente, opacity: opts.opacidade ?? 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x + w / 2, altBase + (altTopo - altBase) / 2, y + h / 2);
    scene.add(mesh);
    return mesh;
  }

  // piso
  const p = GRADE.piso;
  const pisoMesh = caixa(p.x, p.y, p.w, p.h, -0.1, 0, PALETA.piso);
  pisoMesh.userData.isPiso = true;

  // paredes (eixo x: segmento horizontal variando x0..x1 numa linha y fixa; eixo y: vice-versa)
  for (const parede of GRADE.paredes) {
    let mesh;
    const ESP = 0.15; // espessura da parede
    if (parede.eixo === 'x') {
      mesh = caixa(parede.x0, parede.y - ESP / 2, parede.x1 - parede.x0, ESP, 0, parede.alt, PALETA.parede, { transparente: true, opacidade: 1 });
      mesh.userData.normalFora = new THREE.Vector3(0, 0, parede.normalForaZ);
      mesh.userData.centro = new THREE.Vector3((parede.x0 + parede.x1) / 2, parede.alt / 2, parede.y);
    } else {
      mesh = caixa(parede.x - ESP / 2, parede.y0, ESP, parede.y1 - parede.y0, 0, parede.alt, PALETA.parede, { transparente: true, opacidade: 1 });
      mesh.userData.normalFora = new THREE.Vector3(parede.normalForaX, 0, 0);
      mesh.userData.centro = new THREE.Vector3(parede.x, parede.alt / 2, (parede.y0 + parede.y1) / 2);
    }
    mesh.userData.isParede = true;
    paredes.push(mesh);
  }

  // pilar
  const pil = GRADE.pilar;
  caixa(pil.x - pil.w / 2, pil.y - pil.h / 2, pil.w, pil.h, 0, pil.alt, PALETA.pilar);
  // entra como obstáculo de colisão para a construção (E6), mesmo sem ser um "móvel" removível
  objetos.push({ mesh: null, grade: { x: pil.x - pil.w / 2, y: pil.y - pil.h / 2, w: pil.w, h: pil.h } });

  // escada (bloco simplificado)
  const esc = GRADE.escada;
  caixa(esc.x, esc.y, esc.w, esc.h, 0, esc.alt, PALETA.escada);
  objetos.push({ mesh: null, grade: { x: esc.x, y: esc.y, w: esc.w, h: esc.h } });

  // móveis existentes — entram na lista de objetos para checagem de sobreposição em E6
  for (const m of GRADE.moveisExistentes) {
    const mesh = caixa(m.x, m.y, m.w, m.h, 0, m.alt, m.cor);
    objetos.push({ mesh, grade: { x: m.x, y: m.y, w: m.w, h: m.h } });
  }

  return { scene, objetos, paredes, piso: GRADE.piso, areasProibidas: GRADE.areasProibidas };
}
