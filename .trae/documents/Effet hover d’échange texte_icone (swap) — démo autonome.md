## Problème
- L’icône ↗ glisse légèrement, mais le comportement attendu est un échange de place: l’icône passe de la droite à la gauche, et le texte se décale vers la droite exactement de la largeur de l’icône, sans sortir des limites du bouton.

## Solution technique
- Utiliser une animation FLIP (First-Last-Invert-Play) pour garantir un swap précis et fluide, quelle que soit la largeur du texte ou de l’icône.
- Figer temporairement la largeur du bouton pendant l’animation pour éviter tout shift.
- Changer l’ordre flex des éléments au survol (icone à gauche, texte à droite), puis animer le delta de position calculé pour chacun.
- Empêcher tout débordement avec `overflow: hidden` sur le bouton.

## Mises à jour prévues dans la démo (sans toucher au site)
1. CSS minimal: supprimer les règles hover actuelles et ajouter `overflow:hidden`, `will-change:transform`.
2. JS: ajouter un module `initCtaSwapHover(selector, {duration, easing})` qui:
   - Mesure les positions initiales (label + icône), applique l’ordre inversé, remesure, calcule les deltas et anime.
   - Fait l’inverse au `pointerleave`/`blur` pour revenir à l’état initial.
   - Gère `focus/blur` pour accessibilité.

## Code à coller dans la page démo
Remplacer les règles hover existantes par:
```html
<style>
  .cta-btn{ position:relative; overflow:hidden }
  .cta-btn .cta-label, .cta-btn .cta-icon{ will-change: transform }
</style>
<script>
(function(){
  function initCtaSwapHover(selector, {duration=300, easing='ease-out'}={}){
    document.querySelectorAll(selector).forEach(btn=>{
      const label=btn.querySelector('.cta-label');
      const icon=btn.querySelector('.cta-icon');
      if(!label||!icon) return; let frozen=false, swapped=false
      const play = (toSwap)=>{
        const fL = label.getBoundingClientRect();
        const fI = icon.getBoundingClientRect();
        if(!frozen){ btn.style.width = btn.offsetWidth+'px'; frozen=true }
        if(toSwap){ icon.style.order=0; label.style.order=1 } else { icon.style.order=''; label.style.order='' }
        const lL = label.getBoundingClientRect();
        const lI = icon.getBoundingClientRect();
        const dL = fL.left - lL.left; const dI = fI.left - lI.left;
        label.animate([{transform:`translateX(${dL}px)`},{transform:'translateX(0)'}],{duration,easing});
        icon.animate([{transform:`translateX(${dI}px)`},{transform:'translateX(0)'}],{duration,easing});
      }
      const enter=()=>{ if(swapped) return; swapped=true; play(true) }
      const leave=()=>{ if(!swapped) return; swapped=false; play(false); if(frozen){ btn.style.width=''; frozen=false } }
      btn.addEventListener('pointerenter', enter); btn.addEventListener('pointerleave', leave)
      btn.addEventListener('focus', enter); btn.addEventListener('blur', leave)
    })
  }
  window.initCtaSwapHover = initCtaSwapHover
  // Pour la démo uniquement:
  initCtaSwapHover('.cta-btn')
})();
</script>
```

## Intégration future (remplacement Webflow)
- Cibler `a.button.w-inline-block` sur les pages Webflow et injecter les sous-éléments `span.cta-label` + `span.cta-icon` si nécessaire.
- Désactiver l’interaction Webflow sur ces CTA (retirer `data-w-id` ou la liaison d’animation).
- Appeler `initCtaSwapHover('.button.w-inline-block')`.

## Validation attendue
- Au survol: l’icône se retrouve à gauche, le texte se décale vers la droite exactement de la largeur de l’icône (décalage mesuré dynamiquement), le tout reste dans les limites du bouton.
- Au retrait du survol: retour fluide à l’état initial, sans shift visuel.

Souhaitez-vous que j’applique ces changements à la page de démo pour tester le swap immédiatement (sans toucher au site principal) ?