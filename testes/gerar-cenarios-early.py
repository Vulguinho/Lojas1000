import json,sys
sem=int(sys.argv[1]);cls=[12,16,20,25]
DES={'A_1.0s':dict(intervaloBaseSeg=1,extraPorEstadoSeg=dict(euforico=0,feliz=0,desanimado=4,irritado=2,muito_irritado=1)),
 'B_1.5s':dict(intervaloBaseSeg=1.5,extraPorEstadoSeg=dict(euforico=0,feliz=0,desanimado=6,irritado=3,muito_irritado=1.5)),
 'C_2.0s':dict(intervaloBaseSeg=2,extraPorEstadoSeg=dict(euforico=0,feliz=0,desanimado=8,irritado=4,muito_irritado=2))}
for nv in (2,3,5):
    cen=[dict(cenario=f'{d}|{"pausa9" if p else "atual"}',desgaste=DES[d],pausa=p,clientes=c,semente=s) for d in DES for p in (0,9) for c in cls for s in range(1,sem+1)]
    json.dump(dict(nv=nv,cenarios=cen),open(f'/tmp/cE_{nv}.json','w'));print(nv,len(cen))
