## Diagnostic rapide à faire côté navigateur
- Ouvre la console et vérifie:
  - `typeof window.ctaSwap` → doit être `"object"` ou `"function"`.
  - `document.querySelectorAll('[data-cta-swap="on"]').length` → > 0.
  - `const btn=document.querySelector('[data-cta-swap="on"].button.w-inline-block'); btn?.dataset.ctaSwapInit` → doit être `"1"`.
  - `btn?.getAttribute('data-w-id')` → doit être `null`, et `btn?.dataset.wfBackup` défini.
  - Si non init: `ctaSwap.enable('[data-cta-swap="on"]')`.
- Fais un hard reload (Ctrl+F5) pour écarter un cache JS.

## Correctifs proposés (minimes, effet seulement)
1) Durcir le boot du module:
   - Ajout d’un hook `window.onload` en plus de `DOMContentLoaded` et `Webflow.push` (idempotent).
2) Purge défensive des `transform` inline posés par Webflow:
   - À l’init, remettre `label.style.transform=''` et `icon.style.transform=''` avant la mesure FLIP.
3) Bust cache de `cta-swap.js`.
   - Ajouter `?v=1` à la balise `<script src="js/cta-swap.js?v=1">` sur `index.html`, `contact.html`, `404.html`.

## Sécurité
- Aucun changement de layout ni de styles globaux.
- Effet uniquement sur les CTA marqués `data-cta-swap="on"`.
- Réversible via `ctaSwap.disable()`.

## Résultat
- L’activation est fiable, même si la page ou Webflow charge différemment.
- Le CTA du hero swappe correctement au hover, sans troncature ni variation de taille.

Souhaites-tu que j’applique ces trois petits correctifs maintenant ?