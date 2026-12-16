# Tâches en cours
Tenu par le manager (la session principale) et `architecte`. États : à faire, en cours, à valider, validé, bloqué.

## Modèle (à copier)
### T-000 : titre
- **Agent :** physicien | interface | rendu | testeur
- **État :** à faire
- **Vague :** 1, 2, 3… (les tâches d'une même vague avancent en parallèle)
- **Dépend de :** aucune
- **Fichiers :** chemins exacts, seuls autorisés
- **Fonctions et événements :** noms, paramètres, qui appelle qui
- **Données :** champs, types, unités, valeurs par défaut
- **Critères d'acceptation :** vérifiables par `build-qa`
- **Hors périmètre :** ce qu'il ne faut pas toucher

---

## Question au manager
**Réponse du manager : les cinq propositions (P) sont validées.** Polices posées dans `fonts/` (`Jost.woff2`, `Figtree.woff2`, polices variables) ; `ARCHITECTURE.md` mis à jour.

1. **« Continuer » au lancement.** P : au lancement, la simulation affichée derrière l'accueil reste « Système solaire aujourd'hui » (comme aujourd'hui) ; « Continuer » rouvre le monde le plus récent entre la dernière session non enregistrée (`gravite-session`) et le dernier monde ouvert (sauvegarde ou scénario, nouvelle clé `gravite-dernier`). Autre choix : recharger tout de suite ce monde derrière l'accueil.
2. **État de lecture derrière l'accueil.** P : ouvrir l'accueil ne change pas lecture/pause ; la simulation continue de tourner en fond, visible à travers un voile.
3. **Anciens accès.** P : on garde `select#scn` (changement rapide) et la fenêtre `dialog#uni` « Mes univers » (enregistrer, renommer, supprimer, fichier, texte). L'accueil y renvoie par « Gérer mes mondes ». Aucun `id` supprimé.
4. **Étiquette « Terre (K 0,73) ».** P : sur la carte, « Terre · civilisation type 0,73 » ; dans la liste des peuples, « type 0,73 » avec une info-bulle sur l'échelle de Kardashev.
5. **Téléchargement hors claude.ai.** P : quand `window.claude` est absent (navigateur local, app Mac), le bouton « Télécharger » apparaît aussi et enregistre un fichier `.json` par le navigateur. Aujourd'hui il est caché hors claude.ai.

**À faire par le manager (hors de mon périmètre de fichiers) :** ajouter à la table de `.pipeline/ARCHITECTURE.md` la ligne
`| mac/ (main.swift, icon.swift, build.sh) | application Mac (WKWebView), icône, assemblage du .app | rendu |`
et ajouter `mac/build/` à la liste « À ignorer ». Placer les polices dans `fonts/` (voir T-102) avec leur licence OFL.

## Ordre
- **Vague 1 (parallèle) :** T-101 interface, T-102 interface (autre fichier), T-103 rendu, T-104 testeur, T-105 testeur.
- **Vague 2 :** T-201 interface (dépend de T-101), T-202 testeur (dépend de T-105, même fichier).
- **Vague 3 :** corrections des bugs remontés par `fuzz.py` après la vague 2 (T-3xx, à écrire par le manager ou l'architecte).

---

## Tâches

### T-101 : écran d'accueil, dernier monde, téléchargement local
- **Agent :** interface
- **État :** à faire
- **Vague :** 1
- **Dépend de :** aucune
- **Fichiers :** `shell.html`, `app.js`, `univers.js` (inséré dans `app.js` par le marqueur `/*UNIVERS*/`). Rien d'autre.
- **Structure (shell.html)**, nouvelle fenêtre placée juste après `dialog#uni` :
  - `dialog#home` (`aria-labelledby="hht"`), ouverte avec `showModal()` ; `::backdrop` translucide (la simulation reste visible) ; à plus de 860 px de large, largeur `min(760px, 100vw - 32px)` et hauteur max `100dvh - 32px` ; à 860 px ou moins, plein écran (100vw × 100dvh). Le contenu défile à l'intérieur, jamais la page.
  - `h2#hht` « Simulateur de gravité ».
  - `button#hcont` « Continuer » (classe `go`, reçoit le focus à l'ouverture) avec `small#hcd` qui décrit ce qui sera ouvert (nom ou description, date).
  - Section « Mes mondes » : `ul#hmine`, un `li[data-n]` par monde de `allU()` ; dans chaque `li`, un seul `button` qui contient la vignette (`okImg(q.img)` ou un carré vide), le nom (`esc`), la date (`DT.format(q.t)`, ou « Version précédente du simulateur » si `t` vaut 0) et la description `q.d`. Liste vide : `li.no` « Aucun monde enregistré. Utilisez « Enregistrer » pour garder celui que vous explorez. » Sous la liste, `button#hmanage` « Gérer mes mondes ».
  - Section « Mondes disponibles » : `div#hscn` ; un groupe par valeur de `SC[i].g`, dans l'ordre de `SC`, avec un `h3` au nom du groupe et une grille de `button.card[data-id="<SC.id>"]`. Chaque carte affiche `SC.n` en gras et la première phrase de `SC.t` (jusqu'au premier « . » suivi d'un espace), coupée à 2 lignes par CSS ; `title` = `SC.t` entier. Les 24 scénarios ont une carte, `rien` compris. Grille : colonnes de 160 px minimum, une seule colonne si la place manque.
  - `button#hnew` « Nouveau monde vide ».
  - Pied : case `input#hskip` (classe `sw` comme `#uauto`) « Au lancement, reprendre directement mon dernier monde ».
  - Bouton d'ouverture `button#bhome` « Accueil », premier enfant de `#acts` (avant `#bsav`), `title="Accueil (touche Début)"`.
- **Fonctions (univers.js)** :
  - `homeRender()` : remplit `#hcd`, `#hmine`, `#hscn` (scénarios générés une seule fois, mondes à chaque appel). Appelée par `homeOpen` et, si `$('home').open`, à chaque mise à jour de la liste du compte dans `link()` et après `saveU`, `rename`, suppression.
  - `homeOpen(atBoot)` : `homeRender()`, puis `showModal()` si la fenêtre est fermée. `atBoot` vrai seulement au lancement (change le sens de « Continuer », voir Données).
  - `homeClose()` : ferme `#home`.
  - `cont(atBoot)` : action de « Continuer ». En jeu (`atBoot` faux) : ferme simplement l'accueil. Au lancement : ouvre le monde le plus récent selon Données, puis ferme l'accueil ; si rien n'est mémorisé, ferme seulement.
  - `openU(n)` renvoie désormais `true` si le monde est ouvert, `false` sinon (comportement inchangé par ailleurs). Un clic dans `#hmine` attend `openU` et ne ferme l'accueil qu'en cas de succès ; en cas d'échec, le message s'affiche par `toast` (l'accueil reste ouvert).
  - Clic sur `.card` : `open(id)`, ferme l'accueil. `#hnew` : `open('rien')`, ferme l'accueil, puis `go('ajout')`. `#hmanage` : ferme l'accueil puis `openUni(0)`. `#bhome` : `homeOpen(false)`.
  - Mémoire du dernier monde : écrire la clé `gravite-dernier` à chaque ouverture voulue par la personne, c'est-à-dire dans `open(id)` (app.js) seulement si `booted` vaut 1, et dans `load1(u,n)` quand `n` est donné. Pas d'écriture pendant `boot`.
  - Téléchargement local : dans `link()`, si `window.claude` ou `window.claude.use` est absent, `dl` reçoit un objet local dont `save({filename,data})` crée un `Blob` (`application/json`), clique un lien `<a download>` temporaire, libère l'URL après 10 s, et renvoie une promesse résolue. Les boutons « Télécharger » et `#ufile` deviennent visibles hors claude.ai ; dans claude.ai, rien ne change (`c.use('downloads')`).
- **Changements dans app.js** :
  - `boot(u)` : après `link()` et le premier `requestAnimationFrame`, si `gravite-accueil-direct` vaut `'1'`, appeler `cont(true)` sans montrer l'accueil ; sinon `homeOpen(true)`.
  - Gestionnaire `keydown` (ligne 412) : ignorer aussi les touches quand `$('home').open`. Ajouter : touche `Home` (« Début ») ouvre l'accueil, hors champ de saisie. Échap ferme l'accueil par le comportement natif de `<dialog>` (événement `cancel`), sans autre effet (ni vue cinéma, ni onglet).
  - `window.SIM` : ajouter `home(v)` (v vrai ouvre, faux ferme), `get homeOpen()` (booléen), `get curU()`, `scn:()=>SC.map(s=>s.id)`.
- **Données** :
  - `localStorage['gravite-dernier']` : JSON `{k, t}` ; `k` vaut `'u:<nom>'` pour une sauvegarde ou l'`id` du scénario ; `t` en millisecondes (`Date.now()`). Lecture tolérante (JSON invalide = absent).
  - `localStorage['gravite-accueil-direct']` : `'1'` si `#hskip` est cochée, `'0'` sinon ; défaut absent = `'0'` (l'accueil s'affiche).
  - « Continuer » au lancement : soit `S` la session `gravite-session` si `okU(S)`, soit `D` = `gravite-dernier`. Si `S.when > D.t` (ou `D` absent) : reprendre `S` comme le fait `#usl` (`load1`, `touched=1`). Sinon : `open(D.k)` (qui délègue à `openU` pour `u:`). Si l'ouverture échoue, l'accueil reste ouvert. `#hcd` affiche ce choix : nom du monde ou « Dernière session non enregistrée », suivi de la date ; si rien n'est mémorisé, « Système solaire aujourd'hui ».
  - « Continuer » en jeu : `#hcd` = nom de `curU`, sinon `sc.n`.
- **Critères d'acceptation :**
  - `bash .pipeline/check.sh` : « RÉSULTAT : OK » (`identifiants uniques` et `références vers la page` compris).
  - Au chargement de `dist/index.html` (1280×800 et 390×844), `SIM.homeOpen === true` et `#hcont` a le focus ; avec `gravite-accueil-direct='1'`, `SIM.homeOpen === false`.
  - `document.querySelectorAll('#hscn .card').length === SC.length` (24).
  - Clic sur `.card[data-id="huit"]` : accueil fermé, `$('scn').value === 'huit'`, 3 astres.
  - Après `SIM.saveU('Essai')`, clic sur `#hmine li[data-n="Essai"] button` : `SIM.curU === 'Essai'`, accueil fermé. Une ancienne sauvegarde (format sans `v:2`, champ `w`) placée dans `gravite-univers` s'ouvre de même, sans `pageerror`.
  - Échap ferme l'accueil en vue 2D, 3D et Espace-temps ; aucune autre action ne se déclenche (onglet et vue inchangés).
  - À 390 px, accueil ouvert : `document.documentElement.scrollWidth <= 390`, chaque `.card` et `#hcont` ont `getBoundingClientRect().right <= 390` ; `#bhome` est visible et entièrement dans la fenêtre à 390 et 1280 px, et `#top` ne déborde pas.
  - Le clavier seul suffit : Tab parcourt `#hcont`, les mondes, les cartes, `#hnew`, `#hskip` ; Entrée ouvre l'élément ciblé.
- **Hors périmètre :** `physics.js` (les descriptions viennent de `SC.t`), `build.py`, `dist/`, les tests, l'apparence des autres panneaux (vague 2).

### T-102 : polices intégrées par build.py
- **Agent :** interface
- **État :** à faire
- **Vague :** 1
- **Dépend de :** aucune
- **Fichiers :** `build.py` seulement.
- **Comportement :**
  - Dossier des polices : variable d'environnement `GRAVITE_FONTS`, défaut `fonts`. S'il est absent ou ne contient aucun `.woff2`, la sortie est identique à aujourd'hui (le lien Google Fonts reste).
  - Sinon : chaque fichier `<Famille>-<graisse>.woff2` (par exemple `Jost-500.woff2`, `Figtree-400.woff2`) donne une règle `@font-face` (`font-family` = Famille, `font-weight` = graisse, `font-style:normal`, `font-display:swap`, source en `data:font/woff2;base64,…`). Un fichier sans graisse (`Jost.woff2`, police variable) prend `font-weight:100 900`. Le `<link … fonts.googleapis.com …>` de `shell.html` est remplacé, dans la sortie seulement, par un `<style>` contenant ces règles. `shell.html` n'est pas modifié.
  - Corriger l'ordre : `os.makedirs('dist', exist_ok=True)` doit précéder l'écriture de `dist/app.js`.
  - Afficher en fin : taille de `dist/index.html` et nombre de polices intégrées.
- **Critères d'acceptation :**
  - Sans dossier de polices : `dist/index.html` contient `fonts.googleapis.com`, pas `@font-face`.
  - Avec `GRAVITE_FONTS` pointant vers un dossier temporaire contenant `Jost-500.woff2` (quelques octets suffisent) : `dist/index.html` contient `@font-face`, `font-family:Jost` (ou `"Jost"`), `font-weight:500`, `data:font/woff2;base64,` et ne contient plus `fonts.googleapis.com`.
  - Avec `dist/` supprimé, `python3 build.py` réussit.
  - `bash .pipeline/check.sh` : OK.
- **Hors périmètre :** télécharger des polices (le manager s'en charge), `shell.html`, `app.js`.

### T-103 : application Mac (WKWebView), icône et assemblage
- **Agent :** rendu
- **État :** à faire
- **Vague :** 1
- **Dépend de :** aucune (utilise `dist/index.html` tel que `build.py` le produit)
- **Fichiers :** `mac/main.swift`, `mac/icon.swift`, `mac/build.sh` (nouveaux). Sortie dans `mac/build/` seulement.
- **mac/main.swift** (AppKit + WebKit, sans storyboard ni Xcode, `swiftc` 5.8, macOS 12 minimum) :
  - Schéma `simgrav`, hôte `app`. Un `WKURLSchemeHandler` sert les fichiers de `Bundle.main.resourceURL/web/` : `simgrav://app/index.html` → `web/index.html`. Réponse `HTTPURLResponse` 200 avec `Content-Type` selon l'extension (`html` → `text/html; charset=utf-8`, `js`, `json`, `css`, `png`, `woff2`) et `Content-Length` ; chemin absent ou sortant de `web/` (`..`) → 404. `webView(_:stop:)` présent.
  - `WKWebViewConfiguration` avec `websiteDataStore = .default()` (persistant), le gestionnaire de schéma, et le plein écran d'élément activé si disponible. Page chargée : `simgrav://app/index.html`. Origine stable `simgrav://app`, donc `localStorage` conservé d'un lancement à l'autre.
  - Navigation (`WKNavigationDelegate`) : autoriser `simgrav:`, `about:`, `blob:`, `data:` ; si `navigationAction.shouldPerformDownload` ou si la réponse ne peut pas être affichée (`canShowMIMEType` faux) → téléchargement. Toute navigation `http`, `https` ou `mailto` du cadre principal : annulée et ouverte par `NSWorkspace.shared.open`. Les ressources chargées par la page (polices Google) ne sont pas concernées. `createWebViewWith` (lien `target=_blank`, `window.open`) : ouvrir l'URL dans le navigateur par défaut, renvoyer `nil`.
  - Téléchargements (`WKDownloadDelegate`) : destination `~/Downloads/<nom proposé>` ; si le fichier existe, suffixe « 2 », « 3 »… avant l'extension. Jamais d'écrasement.
  - `WKUIDelegate` : `runOpenPanelWith` → `NSOpenPanel` (sélection multiple selon `parameters.allowsMultipleSelection`, pas de dossiers), rappel avec les URL ou `nil` ; `alert` et `confirm` JavaScript → `NSAlert`.
  - Fenêtre : titre « Simulateur de gravité », 1280×800 centrée au premier lancement, taille minimale 390×560, `setFrameAutosaveName("FenetrePrincipale")` (taille et position retenues), plein écran autorisé (`.fullScreenPrimary`). Fermer la fenêtre quitte l'application.
  - Quitter sans perdre la session : dans `applicationShouldTerminate`, exécuter dans la page `window.dispatchEvent(new Event('pagehide'))` (déclenche la sauvegarde de session `keep()`), puis répondre `terminateLater` et terminer après le retour du script ou 1 s au plus.
  - Menus, en français : Application (À propos, Masquer ⌘H, Masquer les autres ⌥⌘H, Quitter ⌘Q) ; Édition (Annuler ⌘Z, Rétablir ⇧⌘Z, Couper ⌘X, Copier ⌘C, Coller ⌘V, Tout sélectionner ⌘A, avec les sélecteurs standard `undo:`, `redo:`, `cut:`, `copy:`, `paste:`, `selectAll:` vers le premier répondeur) ; Présentation (Plein écran ⌃⌘F, `toggleFullScreen:`) ; Fenêtre (Réduire ⌘M). Ne pas lier ⌘S ni ⌘R (la page utilise Ctrl/⌘+S pour enregistrer).
- **mac/icon.swift** : programme sans fenêtre (AppKit, `NSBitmapImageRep`) qui dessine une image 1024×1024 et l'écrit en PNG au chemin passé en argument : carré arrondi bleu nuit `#06121c`, une orbite en ellipse claire `#9dbccb`, un astre central `#ff7657` et une petite planète `#e8f1f5` sur l'orbite.
- **mac/build.sh** (`bash`, `set -euo pipefail`, se place à la racine du projet quel que soit le dossier d'appel) :
  1. `python3 build.py`.
  2. Compile `mac/main.swift` avec `-framework AppKit -framework WebKit`, architecture de la machine (`uname -m`), cible macOS 12.0, en `-O`.
  3. Compile et exécute `mac/icon.swift`, puis `sips` aux tailles de l'iconset (16, 32, 128, 256, 512 et leurs @2x) et `iconutil -c icns` → `AppIcon.icns`.
  4. Supprime l'ancien bundle, puis assemble `mac/build/Simulateur de gravité.app/Contents/` : `MacOS/SimulateurGravite`, `Resources/web/index.html` (copie de `dist/index.html`), `Resources/AppIcon.icns`, `Info.plist`.
  5. `Info.plist` : `CFBundleIdentifier` = `local.simulateur-gravite`, `CFBundleName` et `CFBundleDisplayName` = « Simulateur de gravité », `CFBundleExecutable` = `SimulateurGravite`, `CFBundleIconFile` = `AppIcon`, `CFBundlePackageType` = `APPL`, `CFBundleShortVersionString` = `1.0`, `CFBundleVersion` = date `AAAAMMJJHHMM`, `LSMinimumSystemVersion` = `12.0`, `NSHighResolutionCapable` = vrai, `NSPrincipalClass` = `NSApplication`, `CFBundleDevelopmentRegion` = `fr`, `LSApplicationCategoryType` = `public.app-category.education`.
  6. `codesign --force --deep -s -` sur le bundle, puis affiche le chemin du `.app`. Pas de copie dans Applications.
- **Critères d'acceptation :**
  - `bash mac/build.sh` se termine avec le code 0 en moins de 180 s, sur Mac Intel macOS 13.7 (`swiftc` 5.8), sans avertissement de compilation.
  - `codesign -v "mac/build/Simulateur de gravité.app"` : code 0. `plutil -lint …/Contents/Info.plist` : OK. `cmp dist/index.html …/Contents/Resources/web/index.html` : identiques. `…/Contents/Resources/AppIcon.icns` existe et pèse plus de 50 Ko.
  - Lancement manuel (fait par le manager) : la page s'affiche ; un monde enregistré est retrouvé après Quitter et relancer ; « Télécharger » crée un fichier dans Téléchargements ; « Ouvrir un fichier » ouvre le sélecteur ; un lien `https` s'ouvre dans le navigateur ; ⌘C/⌘V fonctionnent dans le champ de nom ; la taille de la fenêtre est retenue.
- **Hors périmètre :** les sources web (`app.js`, `shell.html`, `build.py`…), `dist/`, l'installation dans Applications, la notarisation.

### T-104 : tests existants corrigés (fuzz.py, t1.js) et accueil dans le test au hasard
- **Agent :** testeur
- **État :** à faire
- **Vague :** 1
- **Dépend de :** aucune
- **Fichiers :** `fuzz.py`, `t1.js`.
- **Contrat :**
  - `fuzz.py` : le chargement (`goto`, au début et après une erreur, ligne 71) a son propre délai de 30 s ; le délai court de 1500 ms ne s'applique qu'aux actions, posé après le premier chargement. Après chaque chargement, fermer l'accueil s'il existe (`SIM.home(0)` si `SIM.home` est défini, sinon rien). Nouvelle action `home` dans le tirage : clic sur `#bhome`, puis au hasard une de : Échap, clic sur une `#hscn .card`, sur un bouton de `#hmine`, sur `#hcont`, sur `#hnew` ; à la fin de l'action, l'accueil est refermé s'il est resté ouvert. Les actions `home` sont ignorées si `#bhome` n'existe pas (la tâche T-101 avance en parallèle).
  - `t1.js` : l'écart de moment cinétique `dL` (section 4) est divisé par une échelle non nulle : la plus grande entre `|L0|` et le maximum, sur les échantillons de la boucle, de Σ mᵢ·|rᵢ − r_cm|·|vᵢ − v_cm|. Même correction pour les `dL` des sections 1 et 2 si leur dénominateur peut s'annuler.
- **Critères d'acceptation :**
  - `python3 fuzz.py "file://$PWD/dist/index.html" 1 45` puis graines 2 et 3 : aucune ligne « Page.goto: Timeout ». Les vraies erreurs de page trouvées sont listées dans le rapport (elles alimenteront la vague 3), sans être corrigées ici.
  - `node t1.js` : aucune valeur `Infinity`, `-Infinity` ou `NaN` ; valeurs `dL` de `trois` et `huit` notées dans le rapport, et signalées au manager si elles dépassent 1e-6 (pas de correction de `physics.js`).
- **Hors périmètre :** le code du jeu, `.pipeline/check*`.

### T-105 : contrôles de l'accueil, des polices et de l'app Mac
- **Agent :** testeur
- **État :** à faire
- **Vague :** 1
- **Dépend de :** aucune (vérifie T-101, T-102, T-103 ; écrit d'après leurs contrats)
- **Fichiers :** `.pipeline/check_page.py`, `.pipeline/check.sh`, `.pipeline/check_build.py` (nouveau).
- **check_page.py**, à 1280×800 et 390×844 :
  - Au chargement, l'accueil est ouvert (`SIM.homeOpen`), puis fermé par `Escape` avant les tests existants (le clic sur `#bnap` exige l'accueil fermé).
  - `#hscn .card` compte `SIM.scn().length` éléments.
  - Clic sur `.card[data-id="huit"]` : accueil fermé, `#scn` vaut `huit`.
  - `SIM.saveU('Essai accueil')`, réouverture par `#bhome`, clic sur le monde : `SIM.curU === 'Essai accueil'`.
  - Ancienne sauvegarde : écrire dans `localStorage['gravite-univers']` une entrée « Ancien » au format sans `v:2` (`{w, sc:'solaire', when:0}`, `w` pris dans `SIM.pack().D[0].w`), recharger, l'ouvrir depuis l'accueil : `SIM.curU === 'Ancien'`, aucun `pageerror`.
  - Échap ferme l'accueil en 2D (`SIM.setView('2d')`), 3D et Espace-temps (`SIM.setNap(1)`), sans changer `SIM.gpu` ni la vue.
  - À 390 px, accueil ouvert : `scrollWidth <= 390`, toutes les `.card` et `#hcont` dans la fenêtre ; `#bhome` visible.
  - `localStorage['gravite-accueil-direct']='1'` puis rechargement : accueil fermé au lancement.
  - Nettoyer le `localStorage` entre les deux tailles.
- **check_build.py** : construit avec `GRAVITE_FONTS` pointant vers un dossier temporaire contenant un faux `Jost-500.woff2`, vérifie les critères de T-102, puis reconstruit normalement (sortie remise à l'état sans polices intégrées si `fonts/` est absent).
- **check.sh** : ajouter « polices intégrées » (`python3 .pipeline/check_build.py`) ; puis, si `uname` vaut `Darwin`, que `swiftc` existe et que `SKIP_MAC` n'est pas défini : « app Mac » = `bash mac/build.sh`, `codesign -v` sur le bundle, `plutil -lint` sur `Info.plist`, `cmp` de `web/index.html` avec `dist/index.html`. Sinon ligne « NON VÉRIFIÉ app Mac ». Le format OK/ÉCHEC et le code de sortie restent ceux d'aujourd'hui.
- **Critères d'acceptation :** sur le code actuel (avant T-101), `check_page.py` échoue avec un message clair (« accueil absent ») et non par une exception Python ; une fois T-101, T-102 et T-103 livrées, `bash .pipeline/check.sh` affiche « RÉSULTAT : OK » ; `SKIP_MAC=1 bash .pipeline/check.sh` dure moins de 60 s.
- **Hors périmètre :** le code du jeu, `mac/`, `fuzz.py`, `t1.js`.

### T-201 : peaufinage visuel (bande « À observer », onglets à 390 px, étiquette K, polices de repli)
- **Agent :** interface
- **État :** à faire
- **Vague :** 2
- **Dépend de :** T-101 (mêmes fichiers)
- **Fichiers :** `shell.html`, `app.js`.
- **Contrat :**
  - `#note` (« À observer ») : fond opaque (alpha ≥ 0,92, par exemple `var(--pan)`), plus de transparence quel que soit `--op`.
  - Noms d'astres sous les panneaux : dans le dessin des étiquettes (app.js, autour de la ligne 201, là où `nm` est calculé), ne pas dessiner une étiquette dont le rectangle croise le rectangle de `#top` (comme on évite déjà la barre du bas). Le rectangle de `#top` est mis en cache dans `size()` et à l'événement `toggle` de `#note`, pas recalculé à chaque image. Exposer `SIM.labels()` : copie des rectangles `{n, x, y, w, h}` (px CSS) des étiquettes dessinées à la dernière image ; tableau réutilisé, aucune allocation par image.
  - `#tabs` à 860 px ou moins : quand il reste des onglets à droite (`scrollLeft + clientWidth < scrollWidth - 2`), classe `more-r` sur `#tabs` et dégradé d'au moins 24 px sur le bord droit ; même chose à gauche avec `more-l`. Mise à jour à l'événement `scroll` de `#tabs` et dans `size()`. L'onglet sélectionné est ramené dans la vue (`scrollIntoView`, `inline:'nearest'`) à chaque `go()`.
  - Étiquette de civilisation : sur la carte, `nom · civilisation type x,xx` au lieu de `nom (K x,xx)` ; dans `#plist`, `type x,xx` avec `title` « Échelle de Kardashev : 1 = toute l'énergie de sa planète, 2 = de son étoile, 3 = de sa galaxie ».
  - Polices de repli : toute pile qui commence par `Jost` devient `Jost, Futura, "Avenir Next", system-ui, sans-serif` (shell.html et chaînes de app.js).
- **Critères d'acceptation :**
  - À 1280×800, scénario `solaire`, `#note` ouvert puis fermé : aucun rectangle de `SIM.labels()` ne croise `#top.getBoundingClientRect()` ; alpha calculé du fond de `#note` ≥ 0,92.
  - À 390×844 : `#tabs` a `more-r` au chargement si `scrollWidth > clientWidth`, ne l'a plus après défilement jusqu'au bout ; aucun débordement de page.
  - Aucune chaîne `(K ` dans `dist/app.js`.
  - `bash .pipeline/check.sh` : OK ; `python3 fuzz.py "file://$PWD/dist/index.html" 1 45` sans nouvelle erreur.
- **Hors périmètre :** l'accueil (sauf conflit de style à signaler), `univers.js`, `physics.js`, `life.js`.

### T-202 : contrôles du peaufinage
- **Agent :** testeur
- **État :** à faire
- **Vague :** 2
- **Dépend de :** T-105 (même fichier `check_page.py`)
- **Fichiers :** `.pipeline/check_page.py`.
- **Contrat :** ajouter les trois contrôles de T-201 : `SIM.labels()` hors de `#top` à 1280 px (si `SIM.labels` existe, sinon ÉCHEC « SIM.labels absent ») ; alpha du fond de `#note` ≥ 0,92 ; à 390 px, `more-r` présent puis absent après `#tabs.scrollLeft = scrollWidth`. Et : aucune occurrence de `(K ` dans les textes dessinés (`SIM.labels().map(l=>l.n)`).
- **Critères d'acceptation :** les contrôles échouent sur le code avant T-201 avec un message lisible, passent après ; `bash .pipeline/check.sh` : OK.
- **Hors périmètre :** le code du jeu.

### T-3xx : corrections issues du test au hasard (vague 3)
- **État :** à écrire après la vague 2, à partir des erreurs de `fuzz.py` (graines 1 à 3, 45 s) et du rapport de T-104. Une tâche par fichier fautif, avec l'erreur exacte et la suite d'actions qui la reproduit ; tâche testeur associée qui rejoue la graine.
