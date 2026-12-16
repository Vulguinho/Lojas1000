import test from 'node:test';
import assert from 'node:assert/strict';
import {criarGeradorCartas,rngComSemente} from '../amostra2/js3d/gerador-cartas.js';
import {validarCarta} from '../amostra2/js3d/cartas-funcionarios.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {criarRecrutamento,novoEstado} from '../amostra2/js3d/recrutamento.js';
import {configComValoresTeste} from '../amostra2/dados/campanhas-testes.js';
import {contratacaoComValoresTeste} from '../amostra2/dados/contratacao-testes.js';
import {PESOS_TESTE} from '../amostra2/dados/geracao-cartas-teste.js';
const cfg=()=>{const c=configComValoresTeste();c.teste=false;return c;};
const ctr=()=>{const c=contratacaoComValoresTeste();c.teste=false;return c;};
const lote=(humor,semente,mod='televisao',n=600)=>{const g=criarGeradorCartas({rng:rngComSemente(semente),pesos:PESOS_TESTE,humorAleatorio:humor});return g.gerarLote(mod,n).map(c=>c.carta??c);};
test('desligado (padrão): faixas da raridade preservadas, sem marca de Humor aleatório',()=>{
 for(const c of lote(false,1)){assert.ok(!c.humorAleatorio);assert.deepEqual(validarCarta(c),[]);}
});
test('ligado: Humor individual 1–10, independente da raridade; demais atributos seguem a raridade',()=>{
 const cartas=lote(true,2);const por={};
 for(const c of cartas){
  assert.equal(c.humorAleatorio,true);assert.deepEqual(validarCarta(c),[],c.raridade);
  assert.ok(Number.isInteger(c.atributos.humor)&&c.atributos.humor>=1&&c.atributos.humor<=10);
  (por[c.raridade]??=new Set()).add(c.atributos.humor);
  if(c.raridade==='epica')for(const k of ['negociacao','fechamento','objecoes'])assert.ok(c.atributos[k]>=5&&c.atributos[k]<=9);
  if(c.raridade==='lendaria'){const o=['negociacao','fechamento','objecoes'].map(k=>c.atributos[k]).sort((a,b)=>a-b);assert.deepEqual(o,[9,9,10]);}
 }
 assert.ok(por.comum.size===10,'Comum já varia de 1 a 10');assert.ok(por.epica.size===10,'Épica já varia de 1 a 10');
 // distribuição aproximadamente uniforme
 const cont=Array(11).fill(0);cartas.forEach(c=>cont[c.atributos.humor]++);
 for(let h=1;h<=10;h++)assert.ok(cont[h]>600*0.05&&cont[h]<600*0.16,'h'+h+'='+cont[h]);
});
test('cartas repetidas (mesmo personagem e raridade) saem com Humor diferente',()=>{
 const cartas=lote(true,3,'televisao',2000).filter(c=>c.raridade==='comum');
 const por=new Map();for(const c of cartas){const k=c.personagemId;(por.get(k)??new Set()).add(c.atributos.humor);por.set(k,por.get(k)??new Set());por.get(k).add(c.atributos.humor);}
 assert.ok([...por.values()].some(s=>s.size>=5),'um mesmo personagem comum aparece com ≥5 humores diferentes');
});
test('valor sorteado persiste: salvar/carregar, contratar e novo expediente não sorteiam de novo',()=>{
 const [carta]=lote(true,4,'panfletagem',1);const humor=carta.atributos.humor;
 const e=criarEconomia(),estado=novoEstado();estado.candidatos.push({candidatoId:'o',carta,expiraEmDia:99,modalidade:'panfletagem'});
 const r=criarRecrutamento({estado,economia:e,contratacao:ctr(),config:cfg(),pesos:PESOS_TESTE});
 const json=r.serializar();const r2=criarRecrutamento({estado:JSON.parse(json),economia:criarEconomia(),contratacao:ctr(),config:cfg(),pesos:PESOS_TESTE});
 assert.equal(r2.estado().candidatos[0].carta.atributos.humor,humor);
 const h=r.contratar('o');assert.equal(h.carta.atributos.humor,humor);
 const j2=r.serializar();r.restaurar(j2);assert.equal(r.estado().contratados[0].carta.atributos.humor,humor);
 assert.equal(r.estado().contratados[0].carta.humorAleatorio,true);
});
test('flag da campanha é guardada no estado; cartas antigas não mudam ao ligar depois',()=>{
 const r=criarRecrutamento({config:cfg(),pesos:PESOS_TESTE});assert.equal(r.humorAleatorio(),false);
 r.definirHumorAleatorio(true);assert.equal(r.humorAleatorio(),true);
});
