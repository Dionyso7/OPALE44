## Objectif
- Faire en sorte que tous les CTAs utilisent uniquement la logique de hover de `js/cta-swap.js`.
- Neutraliser les anciens hovers Webflow sur les CTAs sans toucher aux animations globales (page load, scroll, parallax). 

## Constat rapide
- Script actif sur les pages: `cta-swap-enhanced.js` est inclus dans `index.html:755`, `contact.html`, `404.html`, et `test-cta-swap.html`; `cta-swap.js` n’est chargé que dans `debug-cta.html:48`.
- Boutons CTA relevés:
  - `index.html:105` `.c2a-button` (navbar) — a déjà `data-cta-swap="on"` et structure label+icône.
  - `index.html:153` `.button` (CTA hero « Je parle a un pro ») — a `data-cta-swap="on"`, structure OK; texte à corriger en « Je parle à un pro ».
  - `index.html:255` `.let-s-collaborate` — sans `data-cta-swap` (à activer), structure label+icône OK.
  - `index.html:461` `.let-s-collaborate` — avec `data-cta-swap="on"` (OK).
  - `index.html:259` `.back-to-home-btn` — sans `data-cta-swap` (à activer), label `.view-portfolio-txt` + icône `.div-block-23`.
  - `index.html:638` `.back-to-home-btn` — sans `data-cta-swap`, a `style="opacity:0"` (animation page load à préserver).
  - `404.html:51` `.c2a-button` — sans `data-cta-swap` (à activer), structure OK.
  - `404.html:99` `.back-to-home-btn` — sans `data-cta-swap` (à activer), structure OK.
  - `contact.html:52` `.c2a-button` — sans `data-cta-swap` (à activer), structure OK.

## Modifs HTML minimales
- Ajouter `data-cta-swap="on"` sur tous les CTAs listés ci-dessus, en conservant classes/styles.
- Corriger le texte du CTA hero en « Je parle à un pro » (`index.html:154`).
- Éviter de supprimer les attributs ou styles liés aux animations globales:
  - Ne pas retirer `style="opacity:0"` sur `index.html:638`.
  - Ne pas supprimer d’autres `data-w-id` si l’élément présente un `style="opacity:0"` (probable page load).

## Alignement structure / sélection
- Conserver les classes existantes, mais permettre à `cta-swap.js` de reconnaître tous les cas:
  - Étendre les sélecteurs internes du script pour supporter aussi `label: .view-portfolio-txt` et `icon: .div-block-23` (évite de toucher au markup).

## Neutralisation des anciens hovers Webflow (ciblé CTA)
- Éviter la suppression indiscriminée des `data-w-id` (risque de casser page load).
- Améliorer `js/cta-swap.js` pour neutraliser uniquement les hovers:
  - Ajouter des écouteurs globaux en capture sur `window` pour `pointerenter`/`pointerleave`: si la cible est dans `[data-cta-swap="on"]`, appeler `stopImmediatePropagation()` et `stopPropagation()` afin d’empêcher IX2 de recevoir l’événement hover pour ces éléments, sans toucher aux triggers page load/scroll.
  - Nettoyer les `transform` au repos sur le CTA (texte/icône), mais ne pas modifier `opacity`.
  - Conserver `data-w-id` pour les CTAs qui ont une animation page load (ex.: `index.html:638`).

## Unifier la source de vérité (scripts)
- Remplacer l’inclusion de `js/cta-swap-enhanced.js` par `js/cta-swap.js` dans:
  - `index.html:755`, `contact.html` (bas de page), `404.html`, `test-cta-swap.html`.
- S’assurer que `cta-swap.js` est chargé après `js/webflow.js` (déjà le cas dans `index.html:754→755`).

## Vérifications
- Desktop & mobile:
  - Survol: le texte et l’icône/arrow s’échangent proprement; pas de double transform, pas de flicker.
  - Layout, spacing, fonts inchangés.
  - Animations globales (page load/scroll/parallax) intactes (CTA `index.html:638` conserve son fade-in).

## Détails d’implémentation
1) Pages HTML
- `index.html`:
  - Ajouter `data-cta-swap="on"` aux anchors `:255`, `:503`, `:259`, `:638`.
  - Corriger le label du hero à `:154` → « Je parle à un pro ».
  - Remplacer `<script src="js/cta-swap-enhanced.js...">` par `<script src="js/cta-swap.js">` à `:755`.
- `contact.html`:
  - Ajouter `data-cta-swap="on"` sur la navbar CTA `:52`.
  - Remplacer l’inclusion du script enhanced par `js/cta-swap.js` en bas de page.
- `404.html`:
  - Ajouter `data-cta-swap="on"` aux deux CTAs `:51` et `:99`.
  - Remplacer l’inclusion du script enhanced par `js/cta-swap.js` en bas de page.
- `test-cta-swap.html`:
  - Corriger le libellé du hero test `:143` → « Je parle à un pro ».
  - Remplacer l’inclusion du script enhanced par `js/cta-swap.js`.

2) Script `js/cta-swap.js`
- Étendre les sélecteurs internes:
  - Label: `.text-block-6, .text-block-5, .text-block-13, .cta-label, .view-portfolio-txt`.
  - Icone: `.arrow-div, .btn-icon, .div-block-21, .cta-icon, .div-block-23`.
- Supprimer la suppression automatique de `data-w-id` (préserver page load).
- Ajouter un bouclier global des événements hover:
  - `window.addEventListener('pointerenter', handler, {capture:true})` et idem pour `pointerleave`;
  - si `e.target.closest('[data-cta-swap="on"]')`, stopper la propagation pour neutraliser IX2 sur hover pour ce CTA uniquement.
- Conserver la mise en place des animations swap (translateX, order) et le nettoyage de `transform`, sans toucher à `opacity`.

## Livrables
- Pages HTML modifiées: `index.html`, `contact.html`, `404.html`, `test-cta-swap.html`.
- Script mis à jour: `js/cta-swap.js`.

## Résumé des changements
- Tous les CTAs portent `data-cta-swap="on"` et gardent leur structure/stylesheet.
- `js/cta-swap.js` devient la seule source de vérité; l’enhanced est retiré des pages.
- Les hovers Webflow sont neutralisés via capture globale des événements (sans toucher page load/scroll).
- Sélecteurs du script étendus pour couvrir `view-portfolio-txt` et `div-block-23` sans toucher au markup.
- Le CTA hero « Je parle à un pro » utilise le swap et n’a plus de hover conflictuel.