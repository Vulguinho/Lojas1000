// Lojas 1000 — M5.1: DADOS EDITÁVEIS dos clientes (valores de TESTE, não oficiais).
// Tipos (GDD D-200/D-266/D-267): o cliente padrão é o SIMPLES. Comum, premium e VIP ficam só CADASTRADOS (`ativo:false`):
// as chances por tipo e a distribuição por estágio estão em aberto no GDD (D-267/D-268), então `chance` é null e nada é gerado deles.
export const TIPOS_CLIENTE = {
  simples: { rotulo: 'Simples', ativo: true,  chance: null, cor: '#6aa6d8' },
  comum:   { rotulo: 'Comum',   ativo: false, chance: null, cor: '#7ac07a' },
  premium: { rotulo: 'Premium', ativo: false, chance: null, cor: '#c98ad9' },
  vip:     { rotulo: 'VIP',     ativo: false, chance: null, cor: '#d9b44a', observacao: 'roupas nobres, anda devagar (D-266)' },
};

// Estados: chegando · procurando · indo_ao_setor · aguardando_atendimento (balão "?" — D-128) · sendo_atendido · resultado → saída ou acesso ao caixa.
// Reservados (NÃO implementados): no_caixa, satisfeito, insatisfeito.
export const ESTADOS_CLIENTE = ['chegando', 'procurando', 'indo_ao_setor', 'aguardando_atendimento', 'ultima_tentativa', 'sendo_atendido', 'aguardando_abordagem', 'procurando_vendedor', 'conversa_inicial', 'acompanhando_produto', 'resultado', 'saindo', 'indo_ao_caixa', 'aguardando_caixa', 'aguardando_operadora', 'indo_ao_posto_caixa', 'no_caixa'];
export const ESTADOS_CLIENTE_RESERVADOS = ['satisfeito', 'insatisfeito'];

export const FATOR_PACIENCIA_TESTE = 0.75;
export const pacienciaInicialTeste = baseSeg => baseSeg * FATOR_PACIENCIA_TESTE;

export const CLIENTES = {
  teste: true,
  velocidadeTilesPorSegundo: 1.5,  // TESTE (o GDD não define; o VIP andará mais devagar no futuro)
  pacienciaSeg: pacienciaInicialTeste(60),                // TESTE: tempo total até desistir e sair, sem ser atendido
  maxSimultaneos: 8,               // TESTE
  chegadaAutomatica: { ligadaInicial: false, intervaloSeg: 8 }, // TESTE; desligada por padrão
  esperaRetentativaSeg: 1,         // intervalo entre buscas de setor / tentativas de sair
  maxTentativasPorPosto: 3,        // ordens falhas seguidas até evitar o posto por um tempo
  bloqueioPostoSeg: 15,            // TESTE
  raioRealocacao: 3,               // ao construírem sobre o cliente: procura tile livre até esse raio; senão é removido
  ultimaTentativaSeg: 10,          // TESTE: período curto extra após a paciência acabar (não reinicia a paciência)
  raioCirculacao: 2,               // TESTE: tiles ao redor do expositor por onde o cliente circula enquanto aguarda
  circulacaoIntervaloSeg: [3, 6],  // TESTE: pausa (mín, máx) entre um passo de observação e outro
  fatorVelocidadeCirculacao: 0.5,  // TESTE: circula mais devagar que anda
  // Indicador de paciência (provisório): fração restante → cor
  coresPaciencia: [{ min: 0.6, cor: '#2ecc71' }, { min: 0.3, cor: '#f1c40f' }, { min: 0.1, cor: '#e74c3c' }, { min: 0, cor: '#e74c3c', pisca: true }],
};
