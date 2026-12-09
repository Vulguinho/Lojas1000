// Lojas 1000 — Estudo experimental 2: personagens
// [ESTUDO EXPERIMENTAL] Multidão de personagens provisórios (cápsulas simples, sem animação),
// cada um sorteando destinos aleatórios e circulando pelos dois pavimentos via navegacao.js.
// Usa THREE.InstancedMesh (1 malha por pavimento, capacidade fixa) em vez de uma malha por
// personagem — é a técnica padrão do Three.js para este tipo de teste de volume, e é justamente o
// que este estudo quer medir (se o motor aguenta a complexidade futura).

import * as THREE from './vendor/three.module.min.js';

const CAPACIDADE_MAX = 200;
const VELOCIDADE = 1.6; // tiles/segundo
const RAIO_SEPARACAO = 0.45; // separação leve entre personagens próximos (evita sobreposição visual)
const INTERVALO_RECALCULO_MS = 900; // tempo mínimo antes de um personagem "preso" tentar de novo

export function criarPersonagens({ scene, grafo, ALTURA_PAV }) {
  const cor = new THREE.Color();
  const geo = new THREE.CapsuleGeometry(0.28, 0.55, 4, 8);
  const mat = new THREE.MeshLambertMaterial({ flatShading: true });

  function criarInstancias() {
    const inst = new THREE.InstancedMesh(geo, mat, CAPACIDADE_MAX);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    inst.count = 0;
    inst.frustumCulled = false; // a cena inteira cabe no frustum ortográfico; evita custo de cálculo por instância
    scene.add(inst);
    return inst;
  }
  const instancias = criarInstancias();

  // cada personagem: { piso, pos:{x,z} (mundo, dentro do pavimento atual), caminho, i, destino,
  // presoDesde, matriz auxiliar }
  let ativos = [];
  const matrizTmp = new THREE.Matrix4();
  const posTmp = new THREE.Vector3();
  const quatTmp = new THREE.Quaternion();
  const escalaTmp = new THREE.Vector3(1, 1, 1);
  const upTmp = new THREE.Vector3(0, 1, 0);

  function tileAleatorio(pisoPreferido) {
    const lista = grafo.tilesAndaveis(pisoPreferido);
    return lista[Math.floor(Math.random() * lista.length)];
  }

  function mundoDoNo(no) {
    return { x: no.x + 0.5, y: grafo.altura(no), z: no.y + 0.5, piso: no.piso };
  }

  function novoPersonagem(pisoInicial) {
    const origem = tileAleatorio(pisoInicial);
    if (!origem) return null;
    const p = mundoDoNo(origem);
    return {
      piso: p.piso,
      x: p.x, y: p.y, z: p.z,
      caminho: null, i: 0,
      presoDesde: 0,
      corIdx: Math.random(),
      anguloAlvo: Math.random() * Math.PI * 2,
    };
  }

  function sortearDestino(p) {
    // ~70% de chance de continuar no mesmo pavimento, ~30% de tentar o outro (valida a travessia
    // da escada sem sobrecarregar o conector com tráfego constante)
    const pisoDestino = Math.random() < 0.7 ? p.piso : (p.piso === 'terreo' ? 'superior' : 'terreo');
    const destino = tileAleatorio(pisoDestino);
    if (!destino) return;
    const origemNo = { piso: p.piso, x: Math.floor(p.x), y: Math.floor(p.z) };
    const caminho = grafo.encontrarCaminho(origemNo, destino);
    if (caminho && caminho.length > 1) {
      p.caminho = caminho;
      p.i = 1; // 0 é a própria origem
      p.presoDesde = 0;
    } else {
      p.presoDesde = p.presoDesde || performance.now();
    }
  }

  function definirQuantidade(n) {
    n = Math.max(0, Math.min(CAPACIDADE_MAX, n));
    if (n > ativos.length) {
      for (let i = ativos.length; i < n; i++) {
        const pisoInicial = i % 2 === 0 ? 'terreo' : 'superior';
        const p = novoPersonagem(pisoInicial);
        if (p) ativos.push(p);
      }
    } else {
      ativos.length = n;
    }
    instancias.count = ativos.length;
  }

  // chamado pela construção dinâmica (confirmar()) quando um móvel novo é bloqueado na grade —
  // qualquer personagem cujo caminho atual passe por uma célula agora bloqueada precisa recalcular
  function notificarObstaculoNovo(pisoAfetado, grade) {
    for (const p of ativos) {
      if (!p.caminho) continue;
      const atingido = p.caminho.some((no, idx) => idx >= p.i - 1 && no.piso === pisoAfetado &&
        no.x >= grade.x && no.x < grade.x + grade.w && no.y >= grade.y && no.y < grade.y + grade.h);
      if (atingido) { p.caminho = null; p.presoDesde = 0; } // força recálculo no próximo atualizar()
    }
  }

  // Ajuste de 09/12/2026 (5): quando o andar de cima está oculto (câmera focada no térreo), os
  // personagens que estão nele devem sumir junto — mas a simulação (posição, caminho, A*) nunca
  // para: só o passo de RENDERIZAÇÃO deste personagem muda (escala 0 = invisível), a lógica de
  // `atualizar` acima continua rodando normalmente em todos os quadros, pavimento oculto ou não.
  // Ajuste de 09/12/2026 (7): `transformar(piso,x,y,z)` aplica o mesmo deslocamento/escala visual
  // (inflar/desinflar + elevação) do grupo de renderização do pavimento do personagem
  // (index2.html), para ele continuar "em cima" da laje enquanto ela cresce/encolhe/desce/sobe —
  // só a POSIÇÃO acompanha; o tamanho do corpo do personagem em si não muda (só o cenário ao redor
  // dele cresce/encolhe, não as pessoas).
  function atualizar(dt, agoraMs, opcoes = {}) {
    const transformar = opcoes.transformar || ((piso, x, y, z) => ({ x, y, z }));
    const escalaOcultarSuperior = opcoes.escalaOcultarSuperior ?? 1; // 1 = andar de cima totalmente visível, 0 = oculto
    for (let i = 0; i < ativos.length; i++) {
      const p = ativos[i];
      if (!p.caminho) {
        if (!p.presoDesde || agoraMs - p.presoDesde > INTERVALO_RECALCULO_MS) sortearDestino(p);
      } else {
        const no = p.caminho[p.i];
        const alvo = mundoDoNo(no);
        const dx = alvo.x - p.x, dz = alvo.z - p.z, dy = alvo.y - p.y;
        const dist = Math.hypot(dx, dz, dy);
        const passo = VELOCIDADE * dt;
        if (dist <= passo || dist < 1e-4) {
          p.x = alvo.x; p.y = alvo.y; p.z = alvo.z; p.piso = alvo.piso;
          p.i++;
          if (p.i >= p.caminho.length) { p.caminho = null; }
        } else {
          p.x += (dx / dist) * passo;
          p.y += (dy / dist) * passo;
          p.z += (dz / dist) * passo;
          if (dx !== 0 || dz !== 0) p.anguloAlvo = Math.atan2(dx, dz);
        }
      }
      // separação leve: empurra para longe do vizinho mais próximo à frente (custo O(n) por
      // personagem contra uma amostra pequena, não O(n²) completo, para não pesar com 200 agentes)
      const vizinho = ativos[(i + 7) % ativos.length];
      if (vizinho && vizinho !== p && vizinho.piso === p.piso) {
        const ddx = p.x - vizinho.x, ddz = p.z - vizinho.z;
        const d2 = ddx * ddx + ddz * ddz;
        if (d2 < RAIO_SEPARACAO * RAIO_SEPARACAO && d2 > 1e-6) {
          const d = Math.sqrt(d2);
          const emp = (RAIO_SEPARACAO - d) * 0.5;
          p.x += (ddx / d) * emp; p.z += (ddz / d) * emp;
        }
      }

      const noSuperior = p.piso === 'superior';
      const escala = noSuperior ? escalaOcultarSuperior : 1;
      const pos = transformar(p.piso, p.x, p.y + 0.55, p.z); // +raio da cápsula para apoiar no chão
      posTmp.set(pos.x, pos.y, pos.z);
      quatTmp.setFromAxisAngle(upTmp, p.anguloAlvo);
      escalaTmp.set(escala, escala, escala);
      matrizTmp.compose(posTmp, quatTmp, escalaTmp);
      instancias.setMatrixAt(i, matrizTmp);
      cor.setHSL(p.corIdx, 0.55, 0.55);
      instancias.setColorAt(i, cor);
    }
    instancias.instanceMatrix.needsUpdate = true;
    if (instancias.instanceColor) instancias.instanceColor.needsUpdate = true;
  }

  return { definirQuantidade, atualizar, notificarObstaculoNovo, get quantidade() { return ativos.length; } };
}
