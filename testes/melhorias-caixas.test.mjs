import test from 'node:test';
import assert from 'node:assert/strict';
import {criarMelhoriasCaixas,persistenciaMelhorias,CHAVE_MELHORIAS_CAIXAS} from '../amostra2/js3d/melhorias-caixas.js';
import {criarOperadorasFixas} from '../amostra2/js3d/operadoras-fixas.js';
// Definições somente desta fixture. Não são preços, níveis ou efeitos do jogo.
const catalogo={
 agilidade:[{id:'fixture-a1',nome:'Fixture A',preco:1,efeito:'teste',aprovado:true},
 {id:'fixture-a2',preco:1,efeito:'teste',aprovado:true},{id:'fixture-a3',preco:null,efeito:null}],
 organizacao:[{id:'fixture-o1',preco:1,efeito:'teste',aprovado:true}]
};
test('produção não inventa níveis e começa sem aquisições',()=>{
 const m=criarMelhoriasCaixas();
 assert.deepEqual(m.estado(),{versao:1,adquiridas:[]});
 assert.ok(m.resumo().every(c=>c.niveis.length===0));
});
test('sequência distingue disponível, bloqueada e adquirida sem permitir compra',()=>{
 const m=criarMelhoriasCaixas({catalogo});
 assert.deepEqual(m.resumo()[0].niveis.map(n=>n.estado),['disponivel','bloqueada','bloqueada']);
 assert.throws(()=>m.restaurar({versao:1,adquiridas:['fixture-a2']}));
 assert.deepEqual(m.estado().adquiridas,[]);
 m.restaurar({versao:1,adquiridas:['fixture-a1']});
 assert.deepEqual(m.resumo()[0].niveis.map(n=>n.estado),['adquirida','disponivel','bloqueada']);
 assert.equal(m.resumo()[1].niveis[0].estado,'disponivel');
 assert.ok(m.resumo().every(c=>c.niveis.every(n=>n.compraHabilitada===false)));
 m.restaurar({versao:1,adquiridas:['fixture-a1','fixture-a2']});
 assert.equal(m.resumo()[0].niveis[2].estado,'bloqueada');
});
test('persistência versionada conserva estado, rejeita corrupção e não sobrescreve dados',()=>{
 const banco=new Map(), storage={getItem:k=>banco.get(k)??null,setItem:(k,v)=>banco.set(k,v)};
 const m=criarMelhoriasCaixas({catalogo}),p=persistenciaMelhorias(m,storage);
 assert.equal(p.carregar(),true);assert.equal(banco.size,0);
 m.restaurar({versao:1,adquiridas:['fixture-a1','futuro-desconhecido']});
 assert.equal(p.salvar(),true);
 const novo=criarMelhoriasCaixas({catalogo});
 assert.ok(persistenciaMelhorias(novo,storage).carregar());
 assert.deepEqual(novo.estado(),m.estado());
 banco.set(CHAVE_MELHORIAS_CAIXAS,'{JSON inválido');
 assert.equal(p.carregar(),false);assert.deepEqual(m.estado(),novo.estado());
 assert.equal(banco.get(CHAVE_MELHORIAS_CAIXAS),'{JSON inválido');
 assert.throws(()=>m.restaurar({versao:2,adquiridas:[]}));
 assert.throws(()=>m.restaurar({versao:1,adquiridas:['fixture-a1','fixture-a1']}));
 assert.equal(persistenciaMelhorias(m,{getItem(){throw Error('negado');}}).carregar(),false);
});
test('alternar caixas conserva melhorias e mantém bônus coletivos independentes',()=>{
 const g=criarOperadorasFixas();
 const antes=g.bonus();
 g.melhorias.restaurar({versao:1,adquiridas:['fixture-preservada']});
 assert.deepEqual(g.bonus(),antes);
 g.definirAtivo('caixa-1',false);g.definirAtivo('caixa-1',true);
 assert.deepEqual(g.melhorias.estado().adquiridas,['fixture-preservada']);
 assert.deepEqual(g.bonus(),antes);
 assert.throws(()=>g.melhoriasAdquiridas.push('indevida'));
});
