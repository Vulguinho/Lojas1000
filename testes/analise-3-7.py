import json,statistics as st
def L(v,nv):return json.load(open(f'/tmp/oF_{v}_{nv}.json'))
def a(E):
    V=[x for e in E for x in e['vend']];n=len(V);k=len(E)
    f=lambda key:round(sum(e[key] for e in E)/k,1)
    esp=round(sum(b[0] for e in E for b in e['bins'])*0.05/k,1)
    livre=round(sum(b[3] for e in E for b in e['bins'])*0.05/k,1)
    return dict(entr=f('entraram'),atend=f('atendidos'),vendas=f('vendas'),falhas=f('falhas'),desist=f('desistiram'),semAt=f('semAtendFim'),desc=round(sum(x['completos'] for x in V)/n,2),fora=round(sum(x['foraS'] for x in V)/n,1),estF=round(sum(x['estFinal'] for x in V)/n),humF=round(sum(x['humorFinal'] for x in V)/n),semDisp=f('semDispS'),semDispCli=f('semDispCliS'),esp=esp,livre=livre,zero=round(100*sum(1 for x in V if x['estFinal']==0)/n),iniZero=sum(x['iniZero'] for x in V),zeroTrab=round(sum(x['zeroTrabS'] for x in V)/n,1))
for nv in (3,2,5):
    print('== equipe',nv)
    for c in (12,16,20,25):
        for v in ('v36','v37'):
            r=a([e for e in L(v,nv) if e['clientes']==c]);print(c,v,r)
    for v in ('v36','v37'):print('TODOS',v,a(L(v,nv)))
print('== Humor da carta (equipe 3, todos clientes)')
for v in ('v36','v37'):
    for nome,f in (('H1-3',lambda x:x['H']<=3),('H4-7',lambda x:4<=x['H']<=7),('H8-10',lambda x:x['H']>=8)):
        V=[x for e in L(v,3) for x in e['vend'] if f(x)];n=len(V)
        print(v,nome,n,'desc',round(sum(x['completos'] for x in V)/n,2),'fora',round(sum(x['foraS'] for x in V)/n,1),'humF',round(sum(x['humorFinal'] for x in V)/n),'estF',round(sum(x['estFinal'] for x in V)/n))
print('== pareado v37−v36, equipe 3 (por sementes/clientes)')
for key in ('atendidos','vendas','desistiram','semAtendFim','semDispS'):
    d=[]
    for c in (12,16,20,25):
        x=[e[key] for e in L('v36',3) if e['clientes']==c];y=[e[key] for e in L('v37',3) if e['clientes']==c];d.append(st.mean(y)-st.mean(x))
    print(key,[round(z,2) for z in d])
