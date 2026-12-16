import json,sys
EQ={2:[('2 simples H2/H8',['simples']*2,[2,8]),('2 simples H1/H5',['simples']*2,[1,5]),('2 simples H3/H10',['simples']*2,[3,10])],
 3:[('3 simples H1/H5/H10',['simples']*3,[1,5,10]),('3 simples H3/H3/H3',['simples']*3,[3,3,3]),('simples+comum+epica',['simples','comum','epica'],[3,5,8])],
 10:[('10 simples Humor variado',['simples']*10,[1,2,3,3,4,5,6,7,8,10])]}
modo=sys.argv[1]; sem=int(sys.argv[2]); aj=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
for nv in (2,3,10):
    cen=[dict(nome=n,cenario=modo,clientes=c,semente=s,raridades=r,humores=h,ajuste=aj) for n,r,h in EQ[nv] for c in (8,12,20,25) for s in range(1,sem+1)]
    json.dump(dict(nv=nv,cenarios=cen),open(f'/tmp/c36_{modo}_{nv}.json','w'))
