# Simulateur de gravité
Jeu en JavaScript sans framework (canvas 2D et WebGL 2), une seule page HTML. Interface et réponses en français.

- Lire `.pipeline/ARCHITECTURE.md` avant de modifier le code, et `MODELE-PHYSIQUE.md` avant de toucher à la physique.
- Modifier les sources, jamais `dist/`. `python3 build.py` assemble `dist/index.html`.
- Node est dans `~/.local/node/bin` : préfixer les commandes de `PATH="$HOME/.local/node/bin:$PATH"` (`check.sh` le fait déjà).
- Pendant le travail : `bash .pipeline/check-rapide.sh` (1 s). Contrôle complet en fin de travail : `bash .pipeline/check.sh` (page, polices, app Mac : `mac/build.sh` ne recompile le Swift que si `mac/` a changé, sinon il recopie la page en quelques secondes). Test d'actions au hasard : `python3 fuzz.py "file://$PWD/dist/index.html" 1 30`.
- Chaque option doit obéir aux lois de la physique ; signaler ce qui est décoratif ou théorique. Rien ne dépasse c.
- L'interface doit marcher en 2D, en 3D, en Espace-temps, et à 390 px de large.
- Elle doit aussi marcher dans WebKit (Safari, app Mac), pas seulement dans Chromium : `.pipeline/check_webkit.py` charge la page dans JavaScriptCore. `app.js` reste enveloppé dans `(function(){ … })();`, jamais dans un simple bloc `{ … }`.
- App Mac : `bash mac/build.sh`, puis l'app dans `mac/build/`. Les erreurs de la page y sont écrites dans `~/Library/Logs/Simulateur de gravité.log`.
- Le stockage sur le compte et le téléchargement (`window.claude`) n'existent que dans l'artifact claude.ai. Ouverte en local, la page sauvegarde dans le navigateur.
- Artifact en ligne : https://claude.ai/artifact/PEN8r3zGK7phcTWP5gsNzX. Il déclare `db`, `user` et `downloads` : garder ces déclarations.
- Les anciennes sauvegardes doivent toujours se rouvrir.

## Équipe d'agents (`.claude/agents/`)
La session principale est le manager : elle reçoit les objectifs, délègue, tranche et répond. Les agents ne s'appellent pas entre eux.

| Agent | Modèle | Rôle |
|---|---|---|
| `architecte` | opus | découpe une demande en tâches parallèles, écrit les contrats dans `GDD_TASKS.md` |
| `physicien` | opus | `physics.js`, `life.js`, `multi.js`, `nappe.js` |
| `interface` | sonnet | `app.js`, `shell.html`, `reglages.js`, `univers.js`, `build.py` |
| `rendu` | sonnet | `gpu.js`, son, vidéo, Web Worker |
| `testeur` | sonnet | tests avec seuils, `check.sh`, `fuzz.py` |
| `controleur` | opus | verdict final, ne corrige rien |

Deux modes. **Rapide par défaut** ; « impeccable » seulement si la personne le demande (par exemple avant une publication).

Mode rapide :
1. Petite demande (un fichier, quelques lignes, un texte, un style) : le manager la fait lui-même, sans agent, puis `bash .pipeline/check-rapide.sh`.
2. Sinon, le manager écrit lui-même les tâches dans `GDD_TASKS.md` (pas d'architecte) et vise **une seule vague** : tous les agents dans un même message, chacun sur ses fichiers. Une tâche dépendante attend, les autres non.
3. Pendant le travail, les agents ne lancent que `bash .pipeline/check-rapide.sh` (1 s) : jamais Chromium, `fuzz.py` ni l'app Mac.
4. Fin : un seul passage de `controleur`. Il sépare les défauts **bloquants** (bug, loi physique, sauvegarde cassée, faille, test rouge) des **remarques**. Le manager corrige lui-même les remarques simples, sans nouveau contrôle complet ; seul un bloquant renvoie à un agent, puis `controleur` revérifie uniquement ce point.
5. Les seuils de durée des tests sont des repères, pas des bloquants.

Mode impeccable : `architecte` découpe en vagues, `controleur` contrôle tout, chaque remarque est corrigée et revérifiée, deux tours au plus.

Dans les deux modes, rien n'est annoncé terminé sans `RÉSULTAT : OK` du contrôle complet ou de l'express pour une petite demande, et ce qui n'a pas été vérifié est dit.
