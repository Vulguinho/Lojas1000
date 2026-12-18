// Copia a interface visual aprovada (kit 15), as cartas aprovadas e o Sr. Lima oficial para amostra2/assets-ui/ (a Amostra 2 só serve amostra2/).
// Fonte da verdade continua em assets/. Uso: node ferramentas/sincronizar-ui.mjs
// Cópia byte a byte (PNG/GIF/WEBP originais, conferidos por SHA-256): otimização sem perda de PNG renderia ~2% e foi dispensada; GIFs ficam intactos.
// Não são copiados: previa.webp, scripts gerar_*.py, READMEs, lotes originais, histórico e a junção histórica de 64 quadros do Sr. Lima.
// Única derivada: assets-ui/sr_lima/retrato_balao.webp = retrato oficial REDUZIDO (360 px de largura, WebP q92, sem recorte) só para o balão do tutorial;
// o original completo continua em assets-ui/cartas/sr_lima_oficial.png. Requer python3 + Pillow só para gerar a derivada (se faltar, o balão usa o original).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { spawnSync } from 'node:child_process';
const raiz = path.resolve(import.meta.dirname, '..'), A = p => path.join(raiz, 'assets', p), D = p => path.join(raiz, 'amostra2/assets-ui', p);
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
let n = 0, bytes = 0; const erros = [];
function copiar(de, para) {
  fs.mkdirSync(path.dirname(para), { recursive: true }); fs.copyFileSync(de, para);
  if (sha(de) !== sha(para)) erros.push('divergência após cópia: ' + para);
  n++; bytes += fs.statSync(para).size;
}
function copiarDir(dirOrig, dirDest, aceita) {
  for (const f of fs.readdirSync(dirOrig).sort()) {
    const p = path.join(dirOrig, f);
    if (fs.statSync(p).isDirectory()) copiarDir(p, path.join(dirDest, f), aceita);
    else if (aceita(f)) copiar(p, path.join(dirDest, f));
  }
}
// 1) kit 15: só PNG/WEBP de arte + manifesto (sem previa.webp)
copiarDir(A('ui/kit15'), D('kit15'), f => /\.(png)$/.test(f) || f === 'fundo_menu.webp' || f === 'manifesto.json');
// 2) cartas: 37 individuais, 3 eventos, manifesto e o retrato oficial do Sr. Lima
copiarDir(A('cartas/individuais'), D('cartas/individuais'), f => /\.png$/.test(f));
copiarDir(A('cartas/eventos'), D('cartas/eventos'), f => /\.png$/.test(f));
copiar(A('cartas/manifesto.json'), D('cartas/manifesto.json'));
copiar(A('cartas/sr_lima_oficial.png'), D('cartas/sr_lima_oficial.png'));
// 3) GIFs originais do Sr. Lima (intactos) + manifesto
copiarDir(A('animacoes/sr_lima'), D('sr_lima'), f => /^0[1-4]_.*\.gif$/.test(f) || f === 'manifesto.json');
// 4) derivada reduzida do retrato para o balão (sem recorte)
const py = `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
w = 360; h = round(im.height * w / im.width)
im.resize((w, h), Image.LANCZOS).save(sys.argv[2], 'WEBP', quality=92, method=6)
`;
fs.mkdirSync(D('sr_lima'), { recursive: true });
const r = spawnSync('python3', ['-I', '-c', py, A('cartas/sr_lima_oficial.png'), D('sr_lima/retrato_balao.webp')], { encoding: 'utf8' });
if (r.status !== 0) console.warn('aviso: retrato_balao.webp não gerado (' + (r.stderr || r.error || '').toString().trim().split('\n').pop() + ')');
else { n++; bytes += fs.statSync(D('sr_lima/retrato_balao.webp')).size; }
if (erros.length) { console.error(erros.join('\n')); process.exitCode = 1; }
console.log(`${n} arquivos, ${(bytes / 1024).toFixed(0)} KB → amostra2/assets-ui`);
