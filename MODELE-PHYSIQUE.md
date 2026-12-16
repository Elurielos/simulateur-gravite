# Modèle physique (résumé)
Version complète : `claude/modele-physique.md`, dans le projet « gravity simulator » sur claude.ai.

- Unités SI, mouvements dans un plan, force en 1/r² (1/r dans un monde plat).
- Intégrateur Dormand-Prince 5(4) adaptatif, tolérance 1e-10 à 1e-12. Si le calcul ne suit pas, le temps ralentit ; la précision ne baisse pas.
- Relativité : gravité au premier ordre (Einstein-Infeld-Hoffmann), effet de la vitesse complet. Aucun astre n'atteint c.
- Ondes gravitationnelles d'ordre 1/c⁵. Pression de radiation sur la poussière.
- Chocs : masse, élan et moment cinétique conservés. Limite de Roche de 2,44 à 1,69 selon la trajectoire.
- Temps long : orbites moyennées, seulement si le système est stable.
- Temps négatif : équations à l'envers ; chocs et vie se défont par des états gardés en mémoire.
- Nappe : hauteur proportionnelle à GM/rc². Retard d'horloge : 3GM/2ac² (orbite) + GM/Rc² (surface).
- Vie et peuples : scénario, pas une loi. Objets théoriques signalés comme tels. Surfaces et disques lumineux : décor.

## Valeurs à ne pas dégrader
| Test | Résultat |
|---|---|
| Précession de Mercure (`node t1.js`) | 42,98″ par siècle |
| Horloge terrestre (`node t15.js`) | 0,489 s de retard par an |
| Couple de masse négative, 10 000 ans (`node t16.js`) | 0,97439 c |
| Fusion GW150914 | 63,0 masses solaires |
