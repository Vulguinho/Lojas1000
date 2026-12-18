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
 C.opacidades = piso => { const m = new Set(); A.scene.traverse(o => { if (o.isMesh && o.material.userData?.pisoKit === piso) m.add(o.material); }); return [...m].map(x => ({ op: +x.opacity.toFixed(3), t: x.transparent, base: x.userData.opBase })); };
 C.caixasRefe = () => A.cenaLoja.pisos.superior.objetos.map(o => ({ visivel: o.mesh.visible, grade: o.grade }));
 C.medir = () => { frames(3); const i = A.renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geometrias: i.memory.geometries, texturas: i.memory.textures, programas: i.programs?.length ?? 0, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; };
 C.zoomPiso = piso => { __definirZoom(piso === 'terreo' ? 3.4 : 0); frames(70); return { zoom: __zoomMag.zoom, terreoVis: CL.grupoTerreo.visible, supVis: CL.grupoSuperior.visible }; };

 // ---- kit 11 ----
 C.op = () => CL.operacaoKit.estado();
 C.opNiveis = async l => { const e = await CL.operacaoKit.definirNiveisPostos(l); C.frames(2); return e.niveisPostos; };
 C.modelosGrupo = nome => { const g = C.grupoKit(nome); return g ? [...new Set(g.children.map(m => m.userData.modeloKit).filter(Boolean))] : null; };
 // caixa do grupo no referencial do PAI (sem a escala/elevação que o 3d.html aplica ao pavimento): instâncias e malhas
 C.caixaLocal = nome => {
  const g = C.grupoKit(nome); if (!g) return null; const b = new T.Box3(), t = new T.Box3(), m = new T.Matrix4();
  g.children.forEach(o => {
   if (o.isInstancedMesh) { o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); b.union(t.copy(o.geometry.boundingBox).applyMatrix4(m)); } }
   else if (o.isMesh) { o.geometry.computeBoundingBox(); o.updateMatrix(); b.union(t.copy(o.geometry.boundingBox).applyMatrix4(o.matrix)); }
  });
  return { min: b.min.toArray().map(v => +v.toFixed(3)), max: b.max.toArray().map(v => +v.toFixed(3)), tris: g.userData.triangulos, malhas: g.userData.malhas };
 };
 C.antigos = () => {
  const L = CL, f = a => a.map(m => m.visible);
  const meshes = g => { const l = []; g.traverse(o => o.isMesh && l.push(o)); return l; };
  return { lance: meshes(L.grupoTerreo.children.find(o => o.name === 'escada')).map(m => m.visible), vao: meshes(L.grupoSuperior.children.find(o => o.name === 'vao-escada')).map(m => m.visible),
   frente: meshes(L.grupoSuperior.children.find(o => o.name === 'vidro-frontal')).map(m => m.visible),
   caixas: L.grupoSuperior.children.find(o => o.name === 'caixas').children.filter(o => o.isMesh && o.userData.caixaFisico).map(m => ({ v: m.visible, adm: !!m.userData.registradoraAdministrativa })) };
 };
 // toque do caixa: mesmo teste de gestao-caixas-ui (primeiro objeto VISÍVEL atingido pelo raio) sobre o centro do tile do posto
 C.toquePosto = i => {
  C.zoomPiso('superior'); const g = CL.grupoSuperior; g.updateMatrixWorld(true); A.cam.updateMatrixWorld();
  const p = g.localToWorld(new T.Vector3(8.5 + i, 4 + 0.5, 3.5)).project(A.cam), ray = new T.Raycaster(); ray.setFromCamera({ x: p.x, y: p.y }, A.cam);
  const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const hit = ray.intersectObjects(g.children, true).find(h => vis(h.object) && !h.object.isSprite);
  return hit ? { caixaFisico: !!hit.object.userData.caixaFisico, modelo: hit.object.userData.modeloKit || null } : null;
 };
 C.fadeTerreo = op => { CL.pisoTerreoMesh.material.opacity = op; C.renderizar(); return C.opacidades('terreo'); };
 // ---- kit 01 (NÃO integrado): estado do desenho estrutural atual, para provar que paredes/piso/pilar seguem intactos ----
 C.estrutura = () => ({ paredes: CL.todasParedes.length, todasComFlags: CL.todasParedes.every(p => p.userData.isParede && p.userData.normalFora && p.userData.centro && p.material.depthWrite === false && p.material.transparent), altParede: CL.todasParedes[0].geometry.parameters.height,
  pilar: [CL.pilarMesh.geometry.parameters.width, CL.pilarMesh.geometry.parameters.height, CL.pilarMesh.geometry.parameters.depth], pilarTransp: CL.pilarMesh.material.transparent, pisoTransp: CL.pisoTerreoMesh.material.transparent, pisoAzulejo: !!CL.pisoTerreoMesh.material.map,
  kitEstrutura: !!CL.estruturaKit, glbEstrutura: C.kits().carregados.some(c => c.startsWith('estrutura/')) });
 window.__c = C; return 'ok';
})()
