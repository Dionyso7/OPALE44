## Constat
- Le module ne s’exécute probablement pas car il attend `Webflow.push` (souvent non-array) ou `DOMContentLoaded` déjà déclenché au moment où le script est inclus.
- Résultat: aucune activation sur les CTA.

## Correctif
- Simplifier le boot:
  - Définir `start = () => ctaSwap.enable(SELECTORS)`.
  - Si `document.readyState !== 'loading'`, appeler `start()` immédiatement.
  - Sinon, écouter `DOMContentLoaded`.
  - Si `window.Webflow.push` est une fonction, appeler aussi `Webflow.push(start)` (doublons évités par `data-cta-swap-init`).
- Ajouter un léger log `console.debug('[cta-swap] enabled', count)` pour vérification.

## Patch ciblé (dans `js/cta-swap.js`, bloc chargeur)
Remplacer:
```js
if(window.Webflow&&Array.isArray(window.Webflow)){window.Webflow.push(()=>{ctaSwap.enable(SEL)})}
else{document.addEventListener('DOMContentLoaded',()=>ctaSwap.enable(SEL))}
```
par:
```js
const SEL = '.button.w-inline-block, .c2a-button.w-inline-block, .let-s-collaborate.w-inline-block'
const start = ()=>{ ctaSwap.enable(SEL); console.debug('[cta-swap] enabled') }
if(window.Webflow && typeof window.Webflow.push==='function'){ window.Webflow.push(start) }
if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded', start) } else { start() }
```

## Sécurité
- Aucune modification de layout ni CSS global.
- Activation fiable et idempotente; les CTA déjà initialisés sont ignorés.

Souhaitez-vous que j’applique ce correctif au fichier `js/cta-swap.js` maintenant ?