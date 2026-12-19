// Lojas 1000 — Complementação 3.11 (D-655, D-092, D-389): textos PROVISÓRIOS dos 9 passos do tutorial do Sr. Lima.
// Só dados: nenhuma lógica de jogo. Tom neutro, às vezes bravo (D-389). Sem arte final. Textos curtos, em pt-BR.
// Kit 15 / Sr. Lima: `animacao` escolhe qual GIF ORIGINAL aparece no balão (js3d/tutorial-lima.js · GIFS_LIMA); sem `animacao` vale o retrato oficial.
// Mapeamento CANDIDATO pelos nomes do manifesto (assets/animacoes/sr_lima/manifesto.json), a confirmar pela direção artística:
//   escrevendo1 = 01_escrevendo · escrevendo2 = 02_escrevendo · papeis = 03_alinhando_papeis · retomando = 04_retomando_escrita.
//   Passos de papelada (contratos) → papeis; anotações (equipe, estoque) → escrevendo; voltar ao trabalho (expositores, depois da bronca) → retomando.
//   Não existe GIF "bravo": o passo bravo e os de abertura/fechamento ficam com o retrato oficial.
// O coordenador liga cada passo às APIs reais com `montarPassosLima(ganchos)` (ver abaixo).
export const PASSOS_LIMA_TEXTOS = [
  { id: 'apresentacao', tom: 'neutro', manual: true, rotuloAcao: null,
    texto: 'Bem-vindo à Lojas 1000. Eu sou o Lima, o gerente. A loja está vazia e quem vai montá-la é você. Eu mostro o caminho.' },
  { id: 'equipe', animacao: 'escrevendo1', tom: 'neutro', rotuloAcao: 'Ver equipe',
    texto: 'Esta é a sua equipe: três vendedores e uma operadora de caixa. A contratação saiu de graça, mas cada um recebe R$ 300 de salário por mês. Toque em Ver equipe.' },
  // [3.13] D-665: o tutorial passa a ensinar a CONTRATAR funcionários (menu + procedimento). Os 3 primeiros vendedores seguem gratuitos (D-648).
  { id: 'contratar-menu', animacao: 'escrevendo1', tom: 'neutro', rotuloAcao: 'Ver menu',
    texto: 'Precisa de mais gente? Abra Gestão, depois Funcionários e toque em Contratar funcionários. Os três primeiros foram grátis; os próximos pagam taxa e salário.' },
  { id: 'contratar-campanha', animacao: 'escrevendo1', tom: 'neutro', manual: true, rotuloAcao: 'Ver campanhas',
    texto: 'Aqui você escolhe uma campanha: ela custa dinheiro e revela candidatos depois de alguns dias. Quando chegarem, abra Candidatos, escolha uma carta e confirme a contratação.' },
  { id: 'contrato', animacao: 'papeis', tom: 'neutro', rotuloAcao: 'Ver contratos',
    texto: 'A fabricante inicial já tem contrato com você. Abra os contratos e toque em Confirmar: é ele que traz as mercadorias.' },
  { id: 'estoque', animacao: 'escrevendo2', tom: 'neutro', rotuloAcao: 'Ver estoque',
    texto: 'Chegou o estoque grátis do primeiro dia. Ele fica no depósito, e só vende o que estiver exposto. Toque em Ver estoque.' },
  // [correção 18/12] os SETORES vêm antes de qualquer construção: o jogador marca a área de um departamento antes de posicionar móveis.
  { id: 'setores-abrir', animacao: 'escrevendo2', tom: 'neutro', rotuloAcao: 'Abrir Setores',
    texto: 'Antes de montar qualquer móvel, defina os setores: cada departamento tem a sua área. Toque no botão Setores.' },
  { id: 'setores-criar', animacao: 'escrevendo2', tom: 'neutro', rotuloAcao: null,
    texto: 'Escolha um departamento, por exemplo Sofás. Toque em dois cantos do piso para marcar a área e confirme em Criar setor. Os móveis só entram depois.' },
  { id: 'expositores', animacao: 'retomando', tom: 'neutro', rotuloAcao: 'Abrir Construir',
    texto: 'Mercadoria precisa de expositor. Em Construir, abra Expositores, escolha a Prateleira de TVs, posicione e confirme. Onde ficar vermelho, não dá.' },
  { id: 'abastecer', tom: 'bravo', manual: false, rotuloAcao: null,
    texto: 'Expositor vazio não vende nada! Os vendedores entram no estoque, pegam as caixas e levam até as prateleiras. Deixe que eles trabalhem.' },
  { id: 'sem-prateleira', animacao: 'retomando', tom: 'neutro', rotuloAcao: 'Abrir Construir',
    texto: 'Sofá não usa prateleira. Em Construir, abra Salas, escolha o Sofá e reserve a área. Móvel de mostruário fica exposto sozinho enquanto houver unidade; só some quando a última é vendida.' },
  { id: 'contratos-pagos', animacao: 'papeis', tom: 'neutro', rotuloAcao: 'Ver fabricantes',
    texto: 'Agora contrate outra fabricante. O contrato é pago na hora, uma vez só, e as mercadorias chegam no dia seguinte.' },
  { id: 'primeiro-expediente', tom: 'neutro', manual: true, rotuloAcao: null,
    texto: 'Tudo pronto. Quando eu terminar, o relógio dispara sozinho: 30 segundos para se preparar e o expediente começa. Boa sorte.' },
];

// Combina textos + ganchos reais. `ganchos[id] = { concluido():bool, executar?():void, destaque?:seletorCSS, manual?:bool }`.
// Passo sem gancho `concluido` vira manual (o jogador toca em "Entendi"). Nunca lança erro por gancho ausente.
export function montarPassosLima(ganchos = {}, textos = PASSOS_LIMA_TEXTOS) {
  return textos.map(t => {
    const g = ganchos[t.id] ?? {};
    const passo = { id: t.id, texto: t.texto, tom: t.tom ?? 'neutro', animacao: t.animacao ?? null, concluido: g.concluido ?? (() => false), manual: g.manual ?? (t.manual === true || !g.concluido) };
    if (g.destaque ?? t.destaque) passo.destaque = g.destaque ?? t.destaque;
    if (g.permitir) passo.permitir = g.permitir; // D-657: o que pode ser tocado na etapa (o resto fica bloqueado)
    if (g.rolar) passo.rolar = g.rolar;
    if (typeof g.executar === 'function' && t.rotuloAcao) passo.acao = { rotulo: t.rotuloAcao, executar: g.executar };
    return passo;
  });
}
