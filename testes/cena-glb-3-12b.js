// 3.12b (ART-D) — cena estática da loja com GLBs (kit 10 refeitório, kit 11 operação, kit 01 estrutura). Define window.__c (só leitura; não altera código de produção).
(async () => {
 const A = __amostra2_3d, CL = A.cenaLoja, K = CL.kitsGLB, T = await import('/amostra2/js3d/vendor/three.module.min.js');
 const C = {};
 const frames = n => { for (let i = 0; i < n; i++) passo(); };
 C.frames = frames;
 C.esperar = async () => { await Promise.all([CL.refeitorioKit?.pronto, CL.operacaoKit?.pronto, CL.estruturaKit?.pronto].filter(Boolean)); frames(4); };
 C.renderizar = () => { A.renderer.render(A.scene, A.cam); }; // o laço do 3d.html reaplica a opacidade a cada passo: o fade é lido na hora de desenhar
 C.kits = () => K.estado();
 C.refe = () => { const e = CL.refeitorioKit.estado(); return { pecas: e.pecas, fallback: e.fallback, niveis: e.niveis, grupo: !!e.grupo }; };
 C.refeNiveis = async n => { const e = await CL.refeitorioKit.definirNiveis(n); frames(2); return e.pecas.map(p => p.modelo); };
 // cadeia de visibilidade até a cena
 C.visivel = o => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
 C.grupoKit = nome => { let g = null; A.scene.traverse(o => { if (o.name === nome && o.userData.kitGlb) g = o; }); return g; };
 // matrizes das instâncias: escala por eixo (uniforme?) e posição de mundo local ao pai
 C.instancias = nome => {
  const g = C.grupoKit(nome); if (!g) return null; const out = [];
  g.children.forEach(im => { const m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
   for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); m.decompose(p, q, s); out.push({ modelo: im.userData.modeloKit, malha: im.name, i, s: s.toArray().map(v => +v.toFixed(5)) }); } });
  return out;
 };
 C.opacidades = piso => { const m = new Set(); A.scene.traverse(o => { if (o.isInstancedMesh && o.userData.modeloKit && o.material.userData.pisoKit === piso) m.add(o.material); }); return [...m].map(x => ({ op: +x.opacity.toFixed(3), t: x.transparent, base: x.userData.opBase })); };
 C.caixasRefe = () => A.cenaLoja.pisos.superior.objetos.map(o => ({ visivel: o.mesh.visible, grade: o.grade }));
 C.medir = () => { frames(3); const i = A.renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geometrias: i.memory.geometries, texturas: i.memory.textures, programas: i.programs?.length ?? 0, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; };
 C.zoomPiso = piso => { __definirZoom(piso === 'terreo' ? 3.4 : 1); frames(70); return { zoom: __zoomMag.zoom, terreoVis: CL.grupoTerreo.visible, supVis: CL.grupoSuperior.visible }; };
 window.__c = C; return 'ok';
})()
