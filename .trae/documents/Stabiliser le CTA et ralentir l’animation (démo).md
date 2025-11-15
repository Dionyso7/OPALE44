## Problèmes à corriger
- Le CTA "grandit" au déclenchement du hover.
- L’animation est trop rapide.

## Approche
- Geler largeur ET hauteur du bouton avant tout changement d’ordre/position (FLIP), pour empêcher toute expansion visuelle.
- Utiliser une durée par défaut de 420 ms avec un easing plus doux (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Conserver l’overflow hidden et will-change pour des frames stables.

## Modifications prévues (uniquement dans la page de démo)
1) CSS (déjà en place) : rien à ajouter, on garde `overflow:hidden` + `will-change:transform`.
2) JS : mise à jour du module pour geler largeur/hauteur avant swap et ralentir l’animation.

## Patch proposé
À appliquer dans `demo/cta-hover-demo.html` (remplacement du script actuel):
```html
<script>
(function(){
  function initCtaSwapHover(selector, {duration=420, easing='cubic-bezier(0.22, 1, 0.36, 1)'}={}){
    document.querySelectorAll(selector).forEach(btn=>{
      const label=btn.querySelector('.cta-label');
      const icon=btn.querySelector('.cta-icon');
      if(!label||!icon) return; let frozen=false, swapped=false
      const freezeSize=()=>{const r=btn.getBoundingClientRect(); btn.style.width=r.width+'px'; btn.style.height=r.height+'px'}
      const unfreeze=()=>{btn.style.width=''; btn.style.height=''}
      const play=(toSwap)=>{
        const fL=label.getBoundingClientRect(); const fI=icon.getBoundingClientRect();
        if(!frozen){ freezeSize(); frozen=true }
        if(toSwap){ icon.style.order=0; label.style.order=1 } else { icon.style.order=''; label.style.order='' }
        const lL=label.getBoundingClientRect(); const lI=icon.getBoundingClientRect();
        const dL=fL.left - lL.left; const dI=fI.left - lI.left;
        label.animate([{transform:`translateX(${dL}px)`},{transform:'translateX(0)'}],{duration,easing});
        icon.animate([{transform:`translateX(${dI}px)`},{transform:'translateX(0)'}],{duration,easing});
      }
      const enter=()=>{ if(swapped) return; swapped=true; play(true) }
      const leave=()=>{ if(!swapped) return; swapped=false; play(false); if(frozen){ unfreeze(); frozen=false } }
      btn.addEventListener('pointerenter', enter); btn.addEventListener('pointerleave', leave)
      btn.addEventListener('focus', enter); btn.addEventListener('blur', leave)
    })
  }
  window.initCtaSwapHover=initCtaSwapHover
  initCtaSwapHover('.cta-btn')
})();
</script>
```

## Résultat attendu
- Le bouton ne change jamais de taille pendant le hover; l’icône passe à gauche, le texte se décale vers la droite exactement de la largeur de l’icône.
- L’animation est plus lente et fluide.

Souhaitez-vous que j’applique ce patch sur la page de démo maintenant ?