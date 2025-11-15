## Pourquoi cette méthode est la bonne
- Strictement limitée au hover (aucun impact SEO: contenu/URLs/meta inchangés).
- Performances stables: animations via `transform` (GPU), largeur/hauteur figées pour éviter CLS.
- Réversible: `ctaSwap.disable()` restaure `data-w-id`, styles et événements.
- Idempotente: chaque CTA est initialisé une seule fois, et l’activation est robuste (DOM prêt, Webflow ou non).

## Architecture proposée (site entier)
- Un module unique `js/cta-swap.js` chargé après `js/webflow.js` sur toutes les pages.
- Ciblage par attribut pour contrôle fin: ajouter `data-cta-swap="on"` sur les CTA concernés.
- Fallback auto: si pas d’attribut, on cible les classes standard (`.button.w-inline-block`, `.c2a-button.w-inline-block`, `.let-s-collaborate.w-inline-block`).
- Neutralisation ciblée de Webflow IX2: sauvegarder puis retirer `data-w-id` sur ces CTA uniquement (aucune autre interaction touchée).

## Safeguards de performance
- Option IntersectionObserver: n’activer l’effet que pour les CTA visibles (optimisation sur pages longues).
- Respect `prefers-reduced-motion`.
- Pas de recalcul en boucle: FLIP mesure avant/après une seule fois par événement.

## Intégration pas à pas (sans layout change)
1. Ajouter `js/cta-swap.js` sur toutes les pages, après `js/webflow.js` (aucun CSS global modifié).
2. Sur chaque CTA que tu souhaites, poser `data-cta-swap="on"`; pour exclure, `data-cta-swap="off"`.
3. Vérifier en console le log `"[cta-swap] enabled"` et que chaque CTA a `data-cta-swap-init="1"`.
4. Tester navigation/clavier: focus/blur reproduisent l’effet sans shift.

## Rollback & contrôle
- Désactiver temporairement: appeler `ctaSwap.disable()`.
- Retirer définitivement: supprimer l’inclusion du script.

## Étapes suivantes que je propose
- Étendre le module pour utiliser `data-cta-swap="on"` en priorité et ajouter (optionnel) IntersectionObserver.
- Baliser les CTA essentiels (hero, footer, pricing) avec `data-cta-swap="on"`.
- Valider sur 3 pages (home, contact, 404) et mesurer qu’aucun CLS n’apparaît.

Souhaites-tu que je procède à cette mise en place contrôlée (ajout de l’attribut sur les CTA ciblés + option d’IntersectionObserver), toujours sans toucher au layout ni aux styles globaux ?