import json
E=json.load(open('/tmp/oP_3.json'))
def win(P): return (4*(210-P)/7, 4*(210-P)/7+P) if P else None
print('Equipe 3. Por pausa e desgaste: vendedor-s (soma dos 3) nos 10 s seguintes ao pico (bins 120–130,130–140), clientes presentes e atividade espontânea/livre no expediente inteiro')
for d in ('A_1.0s','B_1.5s','C_2.0s'):
  for P in (0,9,20,30):
    R=[e for e in E if e['cenario']==f'{d}|P{P}']
    k=len(R)
    def avg(f):return round(sum(f(e) for e in R)/k,1)
    tot=lambda i:avg(lambda e:sum(b[i] for b in e['bins'])*0.05)
    # janela pós-pico: bins 12 e 13 (120–140 s) nas duas fluxos
    jan=lambda i:avg(lambda e:sum(e['bins'][j][i] for j in (12,13))*0.05)
    cli=avg(lambda e:(e['bins'][12][4]+e['bins'][13][4])/2)
    print(f"{d} pausa{P:2}s | esp total {tot(0):5} livre total {tot(3):5} desc total {tot(1):5} | 120–140s: esp {jan(0):4} livre {jan(3):4} desc {jan(1):4} aten {jan(2):5} clientes {cli:4} | atend {avg(lambda e:e['atendidos'])} vendas {avg(lambda e:e['vendas'])} desist {avg(lambda e:e['desistiram'])} semAtFim {avg(lambda e:e['semAtendFim'])}")
