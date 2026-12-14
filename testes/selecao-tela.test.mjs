import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../amostra2/js3d/vendor/three.module.min.js';
import {retanguloProjetado,avaliarToque} from '../amostra2/js3d/selecao-tela.js';
import {criarFuncionarios3D} from '../amostra2/js3d/funcionarios-3d.js';
test('margem em pixels e alvo mínimo, sem ampliar o modelo',()=>{
 const r={x0:100,x1:110,y0:100,y1:120,cx:105,cy:110};
 assert.ok(avaliarToque(r,85,110));
 assert.equal(avaliarToque(r,70,110),null);
 assert.equal(avaliarToque(r,105,110).distancia,0);
 assert.ok(avaliarToque(r,115,110).distancia>0);
});
test('seleção integral, proximidade, movimento e visibilidade dos funcionários',()=>{
 const terreo=new THREE.Group(),superior=new THREE.Group(),scene=new THREE.Scene();
 scene.add(terreo,superior);superior.visible=false;
 const f=criarFuncionarios3D({grupos:{terreo,superior}});
 const equipe=[1,2].map(id=>({contratadoId:id,pavimento:'terreo',posicao:{x:id-1,y:0},direcao:{dx:0,dy:1}}));
 f.aplicar(equipe);
 const camera=new THREE.OrthographicCamera(-3,3,3,-3,.1,100);
 camera.position.set(0,2,10);camera.lookAt(0,.5,0);camera.updateMatrixWorld();
 const tamanho=f.objeto(1).scale.clone();
 function tocar(x,y){return f.selecionarNoPonto({x:x/300-1,y:1-y/300},camera,equipe,{largura:600,altura:600});}
 let r=retanguloProjetado(f.objeto(1),camera,600,600,true);
 for(const y of [r.y0,r.cy,r.y1])assert.equal(tocar(r.cx,y),1);
 assert.equal(tocar(r.x0-8,r.cy),1);
 const r2=retanguloProjetado(f.objeto(2),camera,600,600,true);
 assert.equal(tocar(r2.cx,r2.cy),2);
 // Um sprite de diálogo enorme não aumenta a área do corpo.
 const fala=new THREE.Sprite();fala.scale.setScalar(30);fala.position.y=20;f.objeto(1).add(fala);
 assert.deepEqual(retanguloProjetado(f.objeto(1),camera,600,600,true),r);
 f.atualizarPoses([{contratadoId:1,pavimento:'terreo',x:-1,y:0,dx:0,dy:1}]);
 r=retanguloProjetado(f.objeto(1),camera,600,600,true);
 assert.equal(tocar(r.cx,r.cy),1);
 assert.ok(f.objeto(1).scale.equals(tamanho));
 terreo.visible=false;assert.equal(tocar(r.cx,r.cy),null);
});
