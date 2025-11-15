## Portée
- Appliquer l’effet swap (échange texte/icone) sur tous les CTA du site.
- Ne modifier que le comportement d’hover; aucun changement de layout ou styles globaux.
- Solution réversible et respectueuse SEO/perf.

## Implémentation
- Ajouter un module unique `js/cta-swap.js` (contenu identique au document .trae) chargé après Webflow (`js/webflow.js`) en bas des pages.
- Ciblage par sélecteurs: `.button.w-inline-block, .c2a-button.w-inline-block, .let-s-collaborate.w-inline-block`.
- Runtime:
  - Geler largeur/hauteur du CTA au survol (`offsetWidth/offsetHeight`) et `overflow:hidden; box-sizing:border-box` inline.
  - FLIP pour swap sans shift: mesure avant/après, animation `transform` GPU.
  - Respect `prefers-reduced-motion`.
  - Désactiver uniquement l’interaction Webflow du CTA ciblé en sauvegardant/restaurant `data-w-id`.
- Exposer API: `window.ctaSwap.enable(selector, options)` et `window.ctaSwap.disable()` pour rollback immédiat.

## Fichiers touchés (effet seulement)
- Créer `js/cta-swap.js`.
- Ajouter `<script src="js/cta-swap.js"></script>` juste après les scripts Webflow dans: `index.html`, `contact.html`, `404.html` (et autres pages si présentes).
- Aucune modification de HTML structurel, aucun style global modifié.

## Sécurité SEO/Perf
- SEO intact: pas de changement de contenu, URLs ou meta; l’effet est au survol.
- Perf: animations `transform` via WAAPI; pas de repaint coûteux ni CLS.

## Validation
- Ouvrir les pages et vérifier: swap fluide, aucune variation de taille, accessibilité focus/blur, et rollback via `ctaSwap.disable()`.

Souhaitez-vous que j’implémente maintenant ces modifications minimales (ajout du fichier et inclusion du script) ?