// Lojas 1000 — Kit 15 (interface visual) e cartas aprovadas: URLs e ícones com FALLBACK. Só apresentação: nenhum ícone cria ação ou regra.
// Os arquivos ficam em amostra2/assets-ui/ (cópia de assets/ por ferramentas/sincronizar-ui.mjs) e são carregados SOB DEMANDA (loading=lazy;
// nada é pré-carregado). Se uma imagem falhar, o elemento original (texto/emoji/SVG atual) volta a aparecer.
const BASE = new URL('../assets-ui/', import.meta.url).href;
export const urlUI = rel => BASE + rel;

// ícones/estados/expressões/molduras do kit 15 (pasta = categoria do manifesto)
export const urlKit15 = (pasta, nome) => urlUI(`kit15/${pasta}/${nome}.png`);
export const urlCartaOriginal = slug => urlUI(`cartas/individuais/${encodeURIComponent(slug)}.png`);
export const urlMolduraRaridade = raridade => urlKit15('cartas', `moldura_${raridade}`);

// Categorias oficiais do catálogo (id do catálogo → arquivo do kit). 'expositores' não tem ícone no kit: segue o SVG atual.
export const ICONE_CATEGORIA = Object.freeze({ camas: 'camas_colchoes', guarda: 'guarda_roupas', cozinha: 'cozinhas', salas: 'salas',
  mesas: 'mesas_cadeiras', branca: 'linha_branca', tvs: 'tv_audio', portateis: 'portateis' });

// Emoji atual → ícone do kit (só onde o significado é o mesmo). Usado pelos cards do painel de Gestão.
export const ICONE_POR_EMOJI = Object.freeze({
  '🧑‍💼': ['icones', 'funcionarios'], '📦': ['icones', 'estoque'], '📊': ['icones', 'relatorio'], '🏪': ['icones', 'loja'],
  '⚙️': ['icones', 'configuracoes'], '🗓️': ['icones', 'calendario'], '📝': ['icones', 'contratos'], '🔒': ['estados', 'bloqueado'],
});

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// HTML: imagem decorativa (alt vazio; o texto vizinho continua sendo o rótulo acessível) + o conteúdo atual como fallback.
// Em caso de erro de carregamento (ver instalarFallback), a imagem some e o fallback aparece.
export function iconeComFallback(url, fallbackHtml, classe = '') {
  return `<span class="k15-wrap ${classe}"><img class="k15-ico" src="${esc(url)}" alt="" loading="lazy" decoding="async" draggable="false"><span class="k15-fb">${fallbackHtml}</span></span>`;
}
let instalado = false;
export function instalarFallback() {
  if (instalado || typeof document === 'undefined') return; instalado = true;
  // 'error' não borbulha: captura no document pega imagens criadas depois
  document.addEventListener('error', ev => {
    const img = ev.target;
    if (!(img instanceof HTMLImageElement) || !img.classList.contains('k15-ico')) return;
    img.closest('.k15-wrap')?.classList.add('k15-falha');
  }, true);
}
instalarFallback();
// CSS próprio (autocontido: não exige <link> em 3d.html). Imagem preenche o espaço do ícone atual; fallback invisível até haver falha.
if (typeof document !== 'undefined' && !document.getElementById('estiloUiKit15')) {
  const st = document.createElement('style'); st.id = 'estiloUiKit15';
  st.textContent = '.k15-wrap{display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-width:0;min-height:0}'
    + '.k15-ico{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none}'
    + '.k15-fb{display:none;width:100%;height:100%;align-items:center;justify-content:center}'
    + '.k15-falha .k15-ico{display:none}.k15-falha .k15-fb{display:flex}';
  document.head.appendChild(st);
}
