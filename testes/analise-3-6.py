import json,sys,collections as C
def load(m):
    o=[]
    for n in (2,3,10): o+=json.load(open(f'/tmp/o36_{m}_{n}.json'))
    return o
def R(m,f=lambda e:True):
    E=[e for e in load(m) if f(e)];V=[v for e in E for v in e['vend']];n=len(V)
    cl=sum(e['clientes'] for e in E)
    atend=sum(e['atendimentos'] for e in E);fal=sum(e['falhas'] for e in E)
    negs=[x for v in V for x in v['negs']]
    falhaMod=sum(1 for x in negs if x[1]<0 and not x[3])
    attr=sum(-x[1]/100 for x in negs if x[1]<0)
    sai=sum(e['encerr'].get('fim_expediente',0) for e in E)
    return {'exp':len(E),'func':n,
     'precisam%':round(100*sum(1 for v in V if v['min']<40)/n),
     'foram%':round(100*sum(1 for v in V if v['visitas']>0)/n),
     'viagensIni':round(sum(v['visitas'] for v in V)/n,2),'viagensConcl':round(sum(v['completos'] for v in V)/n,2),
     'zeroFim%':round(100*sum(1 for v in V if v['estFinal']==0)/n),
     'zeroTrabalhando_s':round(sum(v['zeroTrabS'] for v in V)/n,1),'zeroLivre_s':round(sum(v['zeroLivreS'] for v in V)/n,1),'negociaçõesIniciadasComZero':sum(v['iniZero'] for v in V),
     'fora_s':round(sum(v['foraS'] for v in V)/n,1),
     'atend/exp':round(atend/len(E),1),'cliente/exp':round(cl/len(E),1),'semAtend/exp':round((cl-atend)/len(E),1),
     'falhas/exp':round(fal/len(E),1),'vendas/exp':round((atend-fal)/len(E),1),'falhaMod<0/exp':round(falhaMod/len(E),1),'falhaAtribHumor/exp':round(attr/len(E),1),
     'espVaga_s':round(sum(v['espVagaS'] for v in V)/n,1),'func esperou>0':round(100*sum(1 for v in V if v['espVagaS']>0)/n),
     'irritFim%':round(100*sum(1 for v in V if v['estado'] in('irritado','muito_irritado'))/n),
     'descansosAntesFim':round(sum(v['completos'] for v in V)/n,2),'emCursoFim%':round(100*sum(v['emCurso'] for v in V)/n)}
for m in ('ref35','novo'):
    print(m,json.dumps(R(m),ensure_ascii=False))
for nv in (2,3,10):
    for m in ('ref35','novo'):
        print(nv,m,json.dumps(R(m,lambda e:e['nv']==nv),ensure_ascii=False))
for c in (8,12,20,25):
    for m in ('ref35','novo'):
        r=R(m,lambda e:e['clientes']==c);print(c,m,{k:r[k] for k in('viagensConcl','fora_s','atend/exp','semAtend/exp','vendas/exp','zeroTrabalhando_s','zeroFim%','espVaga_s')})
print('--- modificador: chance−mod por tipo (1ª tentativa)')
for m in ('novo',):
    d=C.defaultdict(C.Counter)
    for e in load(m):
        for v in e['vend']:
            for ch,mod,t,ok in v['negs']:
                if t==1:d[mod][round(ch-mod,1)]+=1
    for mod in sorted(d):print(' mod',mod,dict(d[mod].most_common(4)))
    bad=sum(1 for e in load(m) for v in e['vend'] for x in v['negs'] if x[1] not in(-30,-20,-10,0,5))
    print(' valores fora da tabela:',bad)
print('--- por Humor da carta (novo)')
for nome,f in (('H1-3',lambda v:v['H']<=3),('H4-7',lambda v:4<=v['H']<=7),('H8-10',lambda v:v['H']>=8)):
    V=[v for e in load('novo') for v in e['vend'] if f(v)];n=len(V)
    ng=[x for v in V for x in v['negs']]
    print(nome,n,'viagens concl',round(sum(v['completos'] for v in V)/n,2),'fora',round(sum(v['foraS'] for v in V)/n,1),'taxaFalha%',round(100*sum(1 for x in ng if not x[3])/max(1,len(ng))),'irrit fim%',round(100*sum(1 for v in V if v['estado'] in('irritado','muito_irritado'))/n),'zeroFim%',round(100*sum(1 for v in V if v['estFinal']==0)/n))
