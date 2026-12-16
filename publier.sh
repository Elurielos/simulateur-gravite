#!/usr/bin/env bash
# Publie dist/ sur GitHub Pages (branche gh-pages). Usage : bash publier.sh
set -e; cd "$(dirname "$0")"; export PATH="$HOME/.local/bin:$PATH"
python3 build.py
T=$(mktemp -d); cp dist/index.html dist/*.png "$T"/; touch "$T/.nojekyll"
cd "$T"; git init -q -b gh-pages; git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" commit -qm "Publication"
git push -qf "$(git -C "$OLDPWD" remote get-url origin)" gh-pages
echo "Publié : https://elurielos.github.io/simulateur-gravite/ (1 à 2 minutes avant mise à jour)"
