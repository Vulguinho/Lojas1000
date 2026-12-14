import * as THREE from './vendor/three.module.min.js';

export function retanguloProjetado(obj,camera,largura,altura,apenasCorpo=false){
 for(let p=obj;p;p=p.parent)if(!p.visible)return null;
 obj.updateWorldMatrix(true,true);
 const caixa=new THREE.Box3();
 const incluir=m=>{
  if(!m.isMesh || !m.visible)return;
  m.geometry.computeBoundingBox();
  caixa.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
 };
 if(apenasCorpo)obj.children.forEach(incluir);else obj.traverse(incluir);
 if(caixa.isEmpty())return null;
 const v=new THREE.Vector3();
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
 for(const x of [caixa.min.x,caixa.max.x])for(const y of [caixa.min.y,caixa.max.y])for(const z of [caixa.min.z,caixa.max.z]){
  v.set(x,y,z).project(camera);
  const px=(v.x+1)*largura/2,py=(1-v.y)*altura/2;
  x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py);
  z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);
 }
 if(z1< -1 || z0>1 || x1<0 || x0>largura || y1<0 || y0>altura)return null;
 return {x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2,profundidade:z0};
}
export function avaliarToque(ret,x,y,margem=12,minimo=44){
 if(!ret)return null;
 const mx=Math.max(margem,(minimo-(ret.x1-ret.x0))/2);
 const my=Math.max(margem,(minimo-(ret.y1-ret.y0))/2);
 if(x<ret.x0-mx || x>ret.x1+mx || y<ret.y0-my || y>ret.y1+my)return null;
 const dx=Math.max(ret.x0-x,0,x-ret.x1),dy=Math.max(ret.y0-y,0,y-ret.y1);
 return {distancia:dx*dx+dy*dy,centro:(x-ret.cx)**2+(y-ret.cy)**2};
}
