import json,statistics as st,sys
sys.path.insert(0,'/tmp')
from anE import load,agg
def mean(E,key):return sum(e[key] for e in E)/len(E)
print('--- Equipe 3 médias sobre 12/16/20/25 clientes (8 sementes cada), por desgaste×fluxo')
E=load(3)
for d in ('A_1.0s','B_1.5s','C_2.0s'):
    for fl in ('atual','pausa9'):
        a=agg([e for e in E if e['cenario']==f'{d}|{fl}']);print(d,fl,{k:a[k] for k in('atend','vendas','falhas','desist','semAtFim','desc','fora','estF','humF','semDispCli','zeroFim')})
print('--- erro-padrão (vendas, equipe 3, 16 clientes)')
for d in ('A_1.0s','B_1.5s','C_2.0s'):
    x=[e['vendas'] for e in E if e['cenario']==f'{d}|atual' and e['clientes']==16];print(d,round(st.mean(x),1),'±',round(st.stdev(x)/len(x)**.5,1))
print('--- pausa9 − atual (pareado, todas as equipes e desgastes)')
for key in ('atendidos','vendas','falhas','desistiram','semAtendFim','semDispCliS'):
    dif=[]
    for nv in (2,3,5):
        EE=load(nv)
        for d in ('A_1.0s','B_1.5s','C_2.0s'):
            for c in (12,16,20,25):
                a=[e[key] for e in EE if e['cenario']==f'{d}|atual' and e['clientes']==c];b=[e[key] for e in EE if e['cenario']==f'{d}|pausa9' and e['clientes']==c]
                dif.append(st.mean(b)-st.mean(a))
    print(key,round(st.mean(dif),2),'±',round(st.stdev(dif)/len(dif)**.5,2))
print('--- por equipe, desgaste, média sobre clientes (atual): desc/func, fora, % do expediente, vendas, humF')
for nv in (2,3,5):
    EE=load(nv)
    for d in ('A_1.0s','B_1.5s','C_2.0s'):
        a=agg([e for e in EE if e['cenario']==f'{d}|atual']);print(nv,d,a['desc'],a['fora'],round(100*a['fora']/210),'%',a['vendas'],a['humF'],a['estF'])
