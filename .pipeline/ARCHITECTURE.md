# Architecture
JavaScript sans framework, canvas 2D. `python3 build.py` assemble tout dans `dist/index.html`.

| Fichier | Rôle | Propriétaire |
|---|---|---|
| `physics.js` | `World`, intégrateur, collisions, natures `NAT`, scénarios `SC`, modèles `TPL` | physicien |
| `life.js` | vie, évolution des étoiles, temps long | physicien |
| `multi.js` | dimensions, portails, peuples, diplomatie | physicien |
| `nappe.js` | nappe de l'espace-temps, années relativistes | physicien |
| `gpu.js` | rendu WebGL 2 : ciel, quadrillage, nappe, astres en volume | rendu |
| `reglages.js` | `cfg` (choix de la personne), qualité, modules coupables, vues 2D/3D | interface |
| `app.js` | état, dessin, pointeur, formulaires, boucle | interface |
| `univers.js` | sauvegardes, fenêtre Mes univers | interface |
| `shell.html` | structure HTML et styles | interface |
| `build.py` | assemblage de `dist/index.html` | interface |
| `son.js`, `video.js`, `worker.js` (à venir) | son, enregistrement, calcul hors du fil principal | rendu |
| `mac/` (main.swift, icon.swift, build.sh) | application Mac (WKWebView), icône, assemblage du .app | rendu |
| `fonts/` | polices Jost et Figtree (OFL), intégrées par `build.py` | manager |
| `t*.js`, `load.js`, `mock.js`, `fuzz.py`, `.pipeline/check*` | tests | testeur |

- `gpu.js`, `nappe.js`, `reglages.js` et `univers.js` sont insérés dans `app.js` (marqueurs `/*GPU*/`, `/*NAPPE*/`, `/*REGLAGES*/`, `/*UNIVERS*/`) : ils partagent ses variables.
- Dépendances : `physics` ← `life` ← `multi` ← `app`. Jamais l'inverse.
- À ignorer : `dist/`, `mac/build/`, `v5/`, `v6/`, `shots/`, `edit*.py`, `e1*.py`, `*.v1.js` à `*.v6.js`, `*.b.js`.
- Un fichier n'a qu'un propriétaire. Deux agents ne travaillent jamais en même temps sur le même fichier.
