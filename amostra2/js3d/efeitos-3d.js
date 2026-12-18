// Lojas 1000 — 3.14 bloco 5: EFEITOS VISUAIS ligados a eventos reais (venda, negociação, cliente satisfeito, reposição, estamina,
// bônus de setor, meta contratual). Camada DOM sobre a cena (curta, legível em celular paisagem). Não concede nada: só mostra o que aconteceu.
const brl = c => 'R$ ' + (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const LIMITE = 48; // efeitos simultâneos (descarta os mais antigos)

export function criarEfeitos({ raiz, projetar, pavimentoAtual, alvoSaldo, setores3d = null }) {
  const camada = document.createElement('div'); camada.id = 'efeitos3d'; camada.setAttribute('aria-hidden', 'true'); raiz.appendChild(camada);
  let itens = [], contagem = {}, historico = [];
  const conta = t => { contagem[t] = (contagem[t] ?? 0) + 1; };
  const lig = (tipo, el, dur, extra = {}) => {
    camada.appendChild(el); itens.push({ tipo, el, t: 0, dur, ...extra }); conta(tipo);
    while (itens.length > LIMITE) { itens.shift().el.remove(); }
  };
  const noPavimento = pos => !pos || pos.pav === pavimentoAtual();
  const mk = (cls, txt) => { const e = document.createElement('span'); e.className = 'fx ' + cls; e.textContent = txt; return e; };
  const registra = (tipo, extra) => { historico.push({ tipo, ...extra }); if (historico.length > 60) historico.shift(); };

  function venda(pos, centavos) {
    registra('venda', { centavos });
    const alvo = alvoSaldo(); if (alvo) { alvo.classList.remove('fx-pulso'); void alvo.offsetWidth; alvo.classList.add('fx-pulso'); setTimeout(() => alvo.classList.remove('fx-pulso'), 600); }
    if (!noPavimento(pos)) { // venda em outro andar: o valor aparece junto do indicador de saldo (sem partículas fora de cena)
      const r = alvo?.getBoundingClientRect(); if (centavos != null && r) lig('venda-valor', mk('fx-valor', '+' + brl(centavos)), 1.3, { fixo: { x: r.left + r.width / 2, y: r.bottom + 8 }, sobe: 22 });
      return;
    }
    if (centavos != null) lig('venda-valor', mk('fx-valor', '+' + brl(centavos)), 1.3, { ancora: pos, alt: 1.5, sobe: 36 });
    const a = projetar(pos, 1.2);
    for (let i = 0; i < 6; i++) lig('venda-particula', mk('fx-moeda', '●'), 0.7 + i * 0.05, { voar: { de: a, atraso: i * 0.05, ctrl: (i - 2.5) * 16 } });
  }
  function negociacao(pos) { registra('negociacao', {}); if (!noPavimento(pos)) return; for (let i = 0; i < 3; i++) lig('estrela', mk('fx-estrela', '★'), 0.9, { ancora: pos, alt: 1.7, sobe: 26 + i * 6, dx: (i - 1) * 14 }); }
  function satisfeito(pos) { registra('satisfeito', {}); if (!noPavimento(pos)) return; lig('coracao', mk('fx-coracao', '♥'), 1.3, { ancora: pos, alt: 1.7, sobe: 34 }); }
  function reposicao(pos) { registra('reposicao', {}); if (!noPavimento(pos)) return; lig('reposicao', mk('fx-repor', ''), 0.8, { ancora: pos, alt: 0.6, sobe: 6 }); }
  function estamina(pos) { registra('estamina', {}); if (!noPavimento(pos)) return; lig('estamina', mk('fx-estamina', '▲'), 1.0, { ancora: pos, alt: 1.3, sobe: 30 }); lig('estamina-anel', mk('fx-estamina-anel', ''), 0.9, { ancora: pos, alt: 0.2, sobe: 0 }); }
  function bonusSetor(setorId) { registra('bonus-setor', { setorId }); conta('brilho-setor'); return setores3d?.brilhar(setorId) ?? false; }
  function metaContrato(titulo) {
    registra('meta-contrato', { titulo });
    const e = document.createElement('div'); e.className = 'fx fx-meta'; e.innerHTML = '<small>Meta contratual concluída</small><strong></strong><i><b></b></i>'; e.querySelector('strong').textContent = titulo;
    lig('meta-contrato', e, 2.4, {});
  }

  function atualizar(dt) {
    for (let i = itens.length - 1; i >= 0; i--) {
      const it = itens[i]; it.t += dt; const k = Math.min(1, Math.max(0, (it.t - (it.voar?.atraso ?? 0)) / it.dur)), el = it.el;
      if (it.t >= it.dur + (it.voar?.atraso ?? 0)) { el.remove(); itens.splice(i, 1); continue; }
      if (it.tipo === 'meta-contrato') { const b = el.querySelector('b'); b.style.width = Math.min(100, k * 140) + '%'; el.style.opacity = k < 0.85 ? 1 : (1 - k) / 0.15; continue; }
      if (it.voar) { // partícula a caminho do indicador de saldo (curva suave)
        const r = alvoSaldo()?.getBoundingClientRect(); if (!r || k <= 0) { el.style.opacity = 0; continue; }
        const x1 = r.left + r.width / 2, y1 = r.top + r.height / 2, { de, ctrl } = it.voar, cx = (de.x + x1) / 2 + ctrl, cy = Math.min(de.y, y1) - 30, u = 1 - k;
        el.style.transform = `translate(${u * u * de.x + 2 * u * k * cx + k * k * x1}px,${u * u * de.y + 2 * u * k * cy + k * k * y1}px) scale(${1 - 0.4 * k})`; el.style.opacity = 1; continue;
      }
      const p = it.fixo ?? projetar(it.ancora, it.alt); if (!p) { el.style.opacity = 0; continue; }
      const eased = 1 - (1 - k) * (1 - k);
      el.style.transform = `translate(${p.x + (it.dx ?? 0)}px,${p.y - it.sobe * eased}px) translate(-50%,-50%) scale(${it.tipo === 'reposicao' || it.tipo === 'estamina-anel' ? 0.6 + 1.4 * k : 1})`;
      el.style.opacity = k < 0.7 ? 1 : (1 - k) / 0.3;
    }
  }
  const limpar = () => { for (const it of itens) it.el.remove(); itens = []; };
  return { venda, negociacao, satisfeito, reposicao, estamina, bonusSetor, metaContrato, atualizar, limpar,
    ativos: () => itens.length, contagem: () => ({ ...contagem }), historico: () => structuredClone(historico), tiposAtivos: () => [...new Set(itens.map(i => i.tipo))] };
}
