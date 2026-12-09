// Lojas 1000 — Amostra jogável 2 · HUD inferior (etapa 1: só a barra recolhida e o selo do pavimento)
// Referência: estudo de HUD inferior [ESTUDO VISUAL 65b37b69], no estilo da Amostra 1.
// Sem botão Navegar, sem botões de zoom e sem seletor de pavimento [ORIENTAÇÃO A2].
// Catálogo, construção, estoque e equipe entram nas próximas etapas: aqui os botões aparecem desativados.
(function () {
  const C = L2.CFG;
  const nome = fl => fl === 'u' ? 'Andar superior' : 'Térreo';
  const icone = u => `<svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true"><polygon points="12,0 22,4 12,8 2,4" fill="${u ? 'currentColor' : 'none'}" stroke="currentColor"/><polygon points="12,8 22,12 12,16 2,12" fill="${u ? 'none' : 'currentColor'}" stroke="currentColor"/></svg>`;
  let selo, aviso, avisoT = 0, ultimo = '';
  // mesmos botões do estudo e da Amostra 1; nesta etapa só "Ver loja" funciona
  const BOT = [
    { id: 'estoque', t: 'Estoque', off: 1 },
    { id: 'vend', t: '+ Vendedor', off: 1 },
    { id: 'oper', t: '+ Caixa', s: 'operadora', off: 1 },
    { id: 'ver', t: 'Ver loja' },
    { id: 'construir', t: 'Construir', off: 1 }
  ];
  function avisar(txt) {
    aviso.textContent = txt; aviso.classList.add('on');
    clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove('on'), 1800);
  }
  L2.HUD = {
    iniciar(raiz) {
      selo = raiz.querySelector('#selo'); aviso = raiz.querySelector('#aviso');
      const bar = raiz.querySelector('#barra');
      bar.innerHTML = BOT.map(b => `<button data-b="${b.id}" class="${b.off ? 'off' : ''}" ${b.off ? 'aria-disabled="true"' : ''}>${b.t}${b.s ? `<small>${b.s}</small>` : ''}</button>`).join('');
      bar.addEventListener('click', e => {
        const b = e.target.closest('button[data-b]'); if (!b) return;
        if (b.dataset.b === 'ver') { L2.CAM.verLoja(); return; }
        avisar('Disponível nas próximas etapas.');
      });
    },
    // selo do pavimento ativo; durante a pinça avisa o que acontece ao soltar
    selo(fl, prev, travado) {
      const k = fl + prev + travado + L2.E.nivel;
      if (k === ultimo) return; ultimo = k;
      const dots = C.NIVEIS.map((_, i) => `<b class="${i === L2.E.nivel ? 'on' : ''}"></b>`).join('');
      selo.classList.toggle('chg', travado);
      selo.innerHTML = `${icone(fl === 'u')}<span>${nome(fl)}</span>` +
        (prev !== fl && !travado ? `<i>· ao soltar: ${nome(prev).toLowerCase()}</i>` : '') +
        `<em aria-label="nível de zoom ${L2.E.nivel + 1} de ${C.NIVEIS.length}">${dots}</em>`;
    }
  };
})();
