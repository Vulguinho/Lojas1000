#!/usr/bin/env bash
# Gera uma prévia jogável em um servidor que NÃO serve .glb (ex.: Artifact do Claude): GLBs viram base64 e o fetch é remapeado pelo shim.
# Uso: ferramentas/gerar-previa.sh DESTINO   (DESTINO vira a pasta publicável; index.html na raiz)
set -e; D="${1:?destino}"; A="$(cd "$(dirname "$0")/.." && pwd)/amostra2"; mkdir -p "$D"
for p in assets-ui css dados js js3d modelos; do cp -r "$A/$p" "$D/"; done
find "$D/modelos" -name '*.glb' | while read f; do base64 -w0 "$f" > "$f.b64.txt"; rm "$f"; done
python3 - "$A/3d.html" "$D/index.html" "$(dirname "$0")/previa-shim-glb.txt" <<'PY'
import sys; s=open(sys.argv[1]).read(); shim=open(sys.argv[3]).read(); i=s.index('<script'); open(sys.argv[2],'w').write(s[:i]+shim+'\n'+s[i:])
PY
echo "Prévia em $D (abrir index.html via servidor HTTP)"
