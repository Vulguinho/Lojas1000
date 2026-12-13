import * as THREE from './vendor/three.module.min.js';
import { ALTURA_PAV } from './dados-loja-3d.js';

// Fundo sem profundidade compartilhada: a laje, os controles de construção e
// os personagens do piso ativo são desenhados depois, em resolução integral.
export function criarFundoTerreo(renderer, cena, camera, terreo, pisos) {
  const captura = new THREE.WebGLRenderTarget(1, 1);
  const fundo = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const cameraFundo = camera.clone();
  const tela = new THREE.Scene();
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const passo = new THREE.Vector2();
  const material = new THREE.ShaderMaterial({
    uniforms: { imagem: { value: captura.texture }, passo: { value: passo }, cor: { value: cena.background } },
    vertexShader: `
      varying vec2 p;
      void main() { p = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `
      uniform sampler2D imagem;
      uniform vec2 passo;
      uniform vec3 cor;
      varying vec2 p;
      void main() {
        vec3 soma = vec3(0.);
        for (int i=-1; i<=1; i++) for (int j=-1; j<=1; j++) {
          float peso = (i==0 ? 2. : 1.) * (j==0 ? 2. : 1.);
          soma += peso * texture2D(imagem, p + vec2(float(i),float(j))*passo).rgb;
        }
        gl_FragColor = vec4(mix(soma / 16., cor, .18), 1.);
      }`,
  });
  tela.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2), material));
  const ocultos = [], exibidos = [];
  return function desenhar() {
    if (terreo.visible) return renderer.render(cena, camera);
    const cor = cena.background;
    const w = Math.ceil(renderer.domElement.clientWidth / 4);
    const h = Math.ceil(renderer.domElement.clientHeight / 4);
    if (!w || !h) return;
    captura.setSize(w,h);
    fundo.setSize(w,h);
    passo.set(0.9/w,0.9/h);
    cameraFundo.copy(camera);
    cameraFundo.zoom *= 1.15;
    cameraFundo.updateProjectionMatrix();
    // Compensa apenas a separação artificial usada na animação das lajes.
    cameraFundo.position.y -= Math.max(0, pisos.superior.y - ALTURA_PAV);
    try {
      for (const o of cena.children) {
        if (o.visible && !o.isLight) { ocultos.push(o); o.visible = false; }
      }
      terreo.visible = true;
      for (const o of terreo.children) {
        if (!o.visible && (o.isGroup || o.userData.construido)) { exibidos.push(o); o.visible = true; }
      }
      renderer.setRenderTarget(captura);
      renderer.render(cena,cameraFundo);
      renderer.setRenderTarget(fundo);
      renderer.render(tela,ortho);
    } finally {
      renderer.setRenderTarget(null);
      terreo.visible = false;
      for (const o of exibidos) o.visible = false;
      for (const o of ocultos) o.visible = true;
      exibidos.length = ocultos.length = 0;
    }
    cena.background = fundo.texture;
    try { renderer.render(cena,camera); }
    finally { cena.background = cor; }
  };
}
