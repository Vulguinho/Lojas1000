import json,statistics as st,sys
def load(nv): return json.load(open(f'/tmp/oE_{nv}.json'))
def agg(E):
    V=[v for e in E for v in e['vend']];n=len(V);k=len(E)
    f=lambda key:round(sum(e[key] for e in E)/k,1)
    return dict(entr=f('entraram'),atend=f('atendidos'),vendas=f('vendas'),falhas=f('falhas'),desist=f('desistiram'),semAtFim=f('semAtendFim'),
      desc=round(sum(v['completos'] for v in V)/n,2),idas=round(sum(v['visitas'] for v in V)/n,2),fora=round(sum(v['foraS'] for v in V)/n,1),
      estF=round(sum(v['estFinal'] for v in V)/n),humF=round(sum(v['humorFinal'] for v in V)/n),
      semDisp=f('semDispS'),semDispCli=f('semDispCliS'),zeroFim=round(100*sum(1 for v in V if v['estFinal']==0)/n),iniZero=sum(v['iniZero'] for v in V),
      janEsp=round(sum(v['janEsp'] for v in V)/n,2),janDesc=round(sum(v['janDesc'] for v in V)/n,2),janIni=round(sum(v['janIni'] for v in V)/n,2),cliJan=f('cliJan'))
if __name__=='__main__':
    for nv in (3,2,5):
        E=load(nv);print('=== EQUIPE',nv)
        print('config | cli | entr atend vendas falhas desist semAt | desc/func fora(s) estF humF | semDisp semDispCli | zeroFim% iniZero')
        for d in ('A_1.0s','B_1.5s','C_2.0s'):
            for fl in ('atual','pausa9'):
                for c in (12,16,20,25):
                    a=agg([e for e in E if e['cenario']==f'{d}|{fl}' and e['clientes']==c])
                    print(f"{d}|{fl:6}|{c:2}| {a['entr']:5} {a['atend']:5} {a['vendas']:5} {a['falhas']:4} {a['desist']:4} {a['semAtFim']:4} | {a['desc']:4} {a['fora']:5} {a['estF']:3} {a['humF']:3} | {a['semDisp']:5} {a['semDispCli']:5} | {a['zeroFim']:3} {a['iniZero']}")
    print('=== JANELA 114,9–123,9 s (equipe 3): vendedor-s espontâneo / descansando; idas iniciadas; clientes presentes')
    E=load(3)
    for d in ('A_1.0s','B_1.5s','C_2.0s'):
        for fl in ('atual','pausa9'):
            a=agg([e for e in E if e['cenario']==f'{d}|{fl}']);print(d,fl,'esp',a['janEsp'],'desc',a['janDesc'],'idas',a['janIni'],'clientes',a['cliJan'])
