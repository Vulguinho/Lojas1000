// Lojas 1000 — Complementação 3.11 (D-655, D-092, D-389): textos PROVISÓRIOS dos 9 passos do tutorial do Sr. Lima.
// Só dados: nenhuma lógica de jogo. Tom neutro, às vezes bravo (D-389). Sem arte final. Textos curtos, em pt-BR.
// O coordenador liga cada passo às APIs reais com `montarPassosLima(ganchos)` (ver abaixo).
export const PASSOS_LIMA_TEXTOS = [
  { id: 'apresentacao', tom: 'neutro', manual: true, rotuloAcao: null,
    texto: 'Bem-vindo à Lojas 1000. Eu sou o Lima, o gerente. A loja está vazia e quem vai montá-la é você. Eu mostro o caminho.' },
  { id: 'equipe', tom: 'neutro', rotuloAcao: 'Ver equipe',
    texto: 'Esta é a sua equipe: três vendedores e uma operadora de caixa. Não cobram nada para começar. São fracos, mas é com eles que a gente abre a porta.' },
  { id: 'contrato', tom: 'neutro', rotuloAcao: 'Ver contratos',
    texto: 'A fabricante inicial já tem contrato com você. Confirme o contrato: é ele que traz as mercadorias.' },
  { id: 'estoque', tom: 'neutro', rotuloAcao: 'Ver estoque',
    texto: 'Chegou o estoque grátis do primeiro dia. Ele fica no depósito, e só vende o que estiver exposto.' },
  { id: 'expositores', tom: 'neutro', rotuloAcao: 'Abrir Construir',
    texto: 'Mercadoria precisa de expositor. Compre um em Construir e coloque na loja. Onde ficar vermelho, não dá para construir.' },
  { id: 'abastecer', tom: 'bravo', manual: false, rotuloAcao: null,
    texto: 'Expositor vazio não vende nada! Os vendedores levam a mercadoria do depósito até as prateleiras. Deixe que eles trabalhem.' },
  { id: 'sem-prateleira', tom: 'neutro', rotuloAcao: 'Abrir Construir',
    texto: 'Sofá não usa prateleira. Reserve uma área para ele e os vendedores colocam o sofá ali.' },
  { id: 'contratos-pagos', tom: 'neutro', rotuloAcao: 'Ver fabricantes',
    texto: 'Quer outra fabricante? Pague o contrato e escolha. As mercadorias novas chegam só no dia seguinte, e a cobrança é uma vez só.' },
  { id: 'primeiro-expediente', tom: 'neutro', rotuloAcao: 'Abrir a loja',
    texto: 'Tudo pronto. Abra o primeiro expediente e fique de olho nos clientes. Boa sorte.' },
];

// Combina textos + ganchos reais. `ganchos[id] = { concluido():bool, executar?():void, destaque?:seletorCSS, manual?:bool }`.
// Passo sem gancho `concluido` vira manual (o jogador toca em "Entendi"). Nunca lança erro por gancho ausente.
export function montarPassosLima(ganchos = {}, textos = PASSOS_LIMA_TEXTOS) {
  return textos.map(t => {
    const g = ganchos[t.id] ?? {};
    const passo = { id: t.id, texto: t.texto, tom: t.tom ?? 'neutro', concluido: g.concluido ?? (() => false), manual: g.manual ?? (t.manual === true || !g.concluido) };
    if (g.destaque ?? t.destaque) passo.destaque = g.destaque ?? t.destaque;
    if (typeof g.executar === 'function' && t.rotuloAcao) passo.acao = { rotulo: t.rotuloAcao, executar: g.executar };
    return passo;
  });
}
