// Copia os GLBs e manifestos de assets/models/<kit>/ para amostra2/modelos/<kit>/ (a Amostra 2 carrega só de modelos/).
// Fonte da verdade continua sendo assets/models. Uso: node ferramentas/sincronizar-modelos.mjs [kit ...]  (sem argumentos = todos)
import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '..'), orig = path.join(raiz, 'assets/models'), dest = path.join(raiz, 'amostra2/modelos');
const kits = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(orig).filter(k => fs.statSync(path.join(orig, k)).isDirectory());
let n = 0, bytes = 0;
const copiar = (de, para) => { fs.mkdirSync(path.dirname(para), { recursive: true }); fs.copyFileSync(de, para); n++; bytes += fs.statSync(para).size; };
for (const k of kits) {
  const d = path.join(orig, k); if (!fs.existsSync(d)) { console.error('kit inexistente', k); process.exitCode = 1; continue; }
  const walk = (dir, rel = '') => { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f), r = path.join(rel, f);
    if (fs.statSync(p).isDirectory()) { if (f === 'modelos' || f === 'aderecos') walk(p, r); continue; }
    if (/\.glb$/.test(f) || (rel === '' && f === 'manifesto.json')) copiar(p, path.join(dest, k, r.replace(/^modelos[\\/]/, ''))); } };
  walk(d);
}
console.log(`${n} arquivos, ${(bytes / 1048576).toFixed(1)} MB → amostra2/modelos`);
