#!/usr/bin/env bash
# Contrôle express pour les agents pendant le travail (quelques secondes) :
# assemblage, syntaxe, identifiants, physique. Sans navigateur ni app Mac.
# Le contrôle complet (.pipeline/check.sh) est réservé au controleur, en fin de travail.
cd "$(dirname "$0")/.." || exit 1
[ -x "$HOME/.local/node/bin/node" ] && export PATH="$HOME/.local/node/bin:$PATH"
ko=0; run(){ local n=$1; shift; if o=$("$@" 2>&1); then echo "OK     $n"; else echo "ÉCHEC  $n"; echo "$o" | tail -15; ko=1; fi; }
run "assemblage" python3 build.py
run "syntaxe, identifiants, physique" node .pipeline/check.js
run "moteur de Safari (WebKit)" python3 .pipeline/check_webkit.py
[ $ko = 0 ] && echo "RÉSULTAT RAPIDE : OK" || echo "RÉSULTAT RAPIDE : ÉCHEC"; exit $ko
