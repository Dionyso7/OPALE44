## Objectif
Identifier et retirer en toute sécurité les fichiers/ressources obsolètes ou non utilisés (démos, pages de test, scripts non référencés, images/fonds et documents), sans toucher aux fichiers critiques, aux ENV ni au routage actif.

## Résumé Architecture
- Pages actives: `index.html`, `contact.html`, `404.html` (404), `401.html` (Webflow Password).
- Frontend scripts chargés:
  - `js/webflow.js` (Webflow)
  - `js/cta-swap.js` (animation CTA) sur `index.html` et `contact.html`
  - `js/webflow-brevo-integration.js` uniquement sur `contact.html` (`contact.html:309`)
  - Debug: `js/test-cta-debug.js` sur `index.html` (`index.html:706`)
- Backend utilisé par le Frontend:
  - `POST /api/questionnaire` via `js/webflow-brevo-integration.js` (backend: `api/webflow-brevo-server.js`)
  - Ancien flux: `POST /api/contact` (backend: `api/server.js`) — non utilisé par le Frontend actuel.
- CSS principal: `css/normalize.css`, `css/webflow.css`, `css/dionysoss-cool-site-fd0ef6.webflow.css`.
- Images de fond référencées en CSS:
  - `css/dionysoss-cool-site-fd0ef6.webflow.css:610` → `../images/bg-cover.jpg`
  - `css/dionysoss-cool-site-fd0ef6.webflow.css:1206` → `../images/bg-c2a.png`
  - `css/dionysoss-cool-site-fd0ef6.webflow.css:1432` → `../images/background-gradient.webp`

## Candidats à supprimer (vérifiés non référencés)
- Pages de test/démo (aucune référence dans le site):
  - `c:\NOUVEAU SOPHRO\SITE 2\debug-cta.html` — page de debug CTA.
  - `c:\NOUVEAU SOPHRO\SITE 2\test-cta-swap.html` — page de test CTA.
  - `c:\NOUVEAU SOPHRO\SITE 2\demo\cta-hover-demo.html` — démo CTA.
  - `c:\NOUVEAU SOPHRO\SITE 2\test-formulaire-complet.html` — page de test formulaire.
  - `c:\NOUVEAU SOPHRO\SITE 2\test-boutons.html` — page de test boutons.
  - `c:\NOUVEAU SOPHRO\SITE 2\test-form.html` — page de test formulaire.
  - `c:\NOUVEAU SOPHRO\SITE 2\config-brevo.html` — guide visuel Brevo.
  - Vérifications: recherche globale des imports/liens, non présents (aucune correspondance).
- Scripts JS non utilisés par les pages de production:
  - `c:\NOUVEAU SOPHRO\SITE 2\js\cta-swap-enhanced.js` — aucune inclusion/import.
  - `c:\NOUVEAU SOPHRO\SITE 2\js\contact-form.js` — uniquement mentionné dans doc/test (non inclus par `contact.html`).
  - `c:\NOUVEAU SOPHRO\SITE 2\js\contact-form-final.js` — non référencé.
  - `c:\NOUVEAU SOPHRO\SITE 2\js\contact-form-simple.js` — non référencé.
  - `c:\NOUVEAU SOPHRO\SITE 2\js\test-cta-debug.js` — inclus dans `index.html:706` (à retirer côté HTML + fichier supprimable).
  - Vérifications: grep sur nom de fichiers, contrôle des `<script>` dans `*.html`.
- Images/variants non référencés (srcset non utilisés ou variantes à 130x):
  - Variants 130x (aucune occurrence):
    - `images/academy-p-130x130q80.jpg`, `images/flowbank-p-130x130q80.jpg`, `images/genome-p-130x130q80.jpg`, `images/hotto-p-130x130q80.jpg`.
    - `images/profile2-p-130x130q80.png`, `images/profile3-p-130x130q80.png`.
    - `images/image-5-p-130x130q80.png`, `images/bg-c2a-p-130x130q80.png`, `images/bg-cover-p-130x130q80.jpg`.
  - Fonds responsive WebP/PNG non référencés en HTML/CSS (seule la version "pleine" est utilisée):
    - `images/background-gradient-p-500.webp`, `-p-800.webp`, `-p-1080.webp`, `-p-1600.webp`.
    - `images/bg-c2a-p-500.png`, `-p-800.png`, `-p-1080.png`.
    - `images/bg-cover-p-500.jpg`, `-p-800.jpg`.
  - Images Ellipse non référencées:
    - `images/Ellipse-21_1Ellipse 21.jpg`, `images/Ellipse-22_1Ellipse 22.jpg`, `images/Ellipse-23_1Ellipse 23.jpg`, `images/Ellipse-24_1Ellipse 24.jpg`.
  - Vérifications: grep sur chaque nom d’image, contrôle des src/srcset dans `index.html`, `contact.html`, `404.html`, et des `url(...)` dans le CSS.
- Documentation non requise au runtime:
  - `c:\NOUVEAU SOPHRO\SITE 2\BREVO_GUIDE.md`
  - `c:\NOUVEAU SOPHRO\SITE 2\FORMULAIRE_CONTACT_GUIDE.md`
  - `c:\NOUVEAU SOPHRO\SITE 2\api\README.md`
  - `c:\NOUVEAU SOPHRO\SITE 2\api\test-brevo.js` (script de test, pas requis en production).
  - Vérifications: non chargés par le site, uniquement informatifs.

## À vérifier manuellement (ne pas supprimer sans décision)
- `c:\NOUVEAU SOPHRO\SITE 2\401.html` — page protégée Webflow; rarement utile sur site statique, mais laissée par prudence.
- `c:\NOUVEAU SOPHRO\SITE 2\api\server.js` vs `api\webflow-brevo-server.js`:
  - Frontend utilise `/api/questionnaire` (intégré par `js/webflow-brevo-integration.js`).
  - `package.json` pointe `main`/scripts vers `server.js` (anciens endpoints `/api/contact`).
  - Proposition: garder `server.js` tant que `package.json` n’est pas aligné; ou basculer `start` vers `webflow-brevo-server.js` si souhaité (changement non inclus dans ce nettoyage).
- Liens footer vers des pages inexistantes: `style-guide.html`, `licenses.html`, `changelog.html` — retirer les `<a>` ou créer les pages; à décider.

## Plan de suppression (sans toucher configs/ENV/routage actif)
1) Supprimer les pages de test/démo listées.
2) Supprimer les JS non utilisés et enlever la balise `<script src="js/test-cta-debug.js"></script>` de `index.html` (`index.html:706`).
3) Supprimer les images variants non référencées (130x et fonds responsive non utilisés), ainsi que les images Ellipse.
4) Conserver `api\webflow-brevo-server.js` et le dossier `api\node_modules` intacts; ne toucher ni `.env` ni `package.json` pour l’instant.
5) Supprimer les documents `.md` et `api\test-brevo.js` si vous ne souhaitez pas les garder.
6) Laisser `401.html` et les liens footer pour l’instant (ou marquer pour décision).

## Validation après nettoyage
- Ouvrir `index.html` et `contact.html` localement, vérifier:
  - Aucune 404 sur assets (images/CSS/JS).
  - Les animations CTA fonctionnent (`js/cta-swap.js`).
  - Le formulaire `contact.html` soumet bien vers `/api/questionnaire` (backend en marche).
- Vérifier `404.html` (images `notfoundimg-*` sont bien chargées).

Souhaitez-vous que j’applique ce nettoyage maintenant (suppression des fichiers et retrait de la balise de debug dans `index.html`), ou préférez-vous garder certains documents/tests ?