#!/usr/bin/env bash
# Vérification rapide sans affichage. Code de sortie : 0 = OK, 1 = échec.
cd "$(dirname "$0")/.." || exit 1
[ -x "$HOME/.local/node/bin/node" ] && export PATH="$HOME/.local/node/bin:$PATH"
ko=0; run(){ local n=$1; shift; if o=$("$@" 2>&1); then echo "OK     $n"; else echo "ÉCHEC  $n"; echo "$o" | tail -15; ko=1; fi; }
run "assemblage" python3 build.py
run "syntaxe, identifiants, physique" node .pipeline/check.js
run "moteur de Safari (WebKit)" python3 .pipeline/check_webkit.py
if python3 -c "import playwright" 2>/dev/null; then run "page dans le navigateur" python3 .pipeline/check_page.py
else echo "NON VÉRIFIÉ  page dans le navigateur (pip install playwright && playwright install chromium)"; fi
run "polices intégrées" python3 .pipeline/check_build.py
if [ "$(uname)" = Darwin ] && command -v swiftc >/dev/null && [ -z "${SKIP_MAC:-}" ]; then
  mac(){ bash mac/build.sh >/dev/null && A="mac/build/Simulateur de gravité.app" && codesign -v "$A" && plutil -lint "$A/Contents/Info.plist" && cmp dist/index.html "$A/Contents/Resources/web/index.html"; }
  run "app Mac" mac
else echo "NON VÉRIFIÉ  app Mac"; fi
[ $ko = 0 ] && echo "RÉSULTAT : OK" || echo "RÉSULTAT : ÉCHEC"; exit $ko
