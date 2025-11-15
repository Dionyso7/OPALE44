## Objectif
- Recréer une démo visuellement identique au bouton/CTA du screenshot (conteneur sombre + deux pills « Collaborons ensemble » et « Voir le Portfolio »).
- Ajouter une logique de hover moderne qui réplique l’effet (icône ronde avec flèche ↗ qui glisse légèrement à droite et pivote), sans perturber la mise en page.
- Concevoir la logique pour pouvoir remplacer facilement l’interaction Webflow (sans dépendances), tout en restant optionnel.

## Démarche
1. UI statique exacte: HTML/CSS avec les mêmes couleurs, rayons, hauteurs, espacements et typographie (Inter Tight).
2. Variants des boutons: `filled` (fond blanc, texte noir, icône ronde noire flèche blanche) et `outline` (fond transparent, bord blanc, texte blanc, icône ronde blanche flèche noire).
3. Effet hover: translation + légère mise à l’échelle de l’icône, rotation douce de la flèche; le texte reste fixe (no-wrap) pour éviter la troncature.
4. Logique JS autonome: petit module `initCtaHover(selector, options)` qui:
   - Fige temporairement la largeur du bouton au survol pour prévenir tout shift.
   - Applique translation/rotation/scale via CSS transforms.
   - Gère pointer/focus/blur, et expose une API pour intégration.
5. Intégration prévue: pour remplacer Webflow, cibler les ancres existantes (`.button.w-inline-block`), conserver la structure interne, et appeler `initCtaHover`.
6. Démo isolée: livrer une seule page HTML autonome (aucune modification du site), prête à ouvrir localement.

## Code de Démo (copier-coller dans un fichier HTML et ouvrir)
```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Démo CTA Opale44</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root{
      --bg-dark:#1a1b1f; --white:#fff; --black:#0f0f12;
      --radius-cta:24px; --btn-h:44px; --gap:12px;
    }
    body{background:#f6f7fa;margin:24px;font-family:"Inter Tight",system-ui,Arial,sans-serif}
    .cta-demo{max-width:1080px;margin:auto}
    .cta-container{background:var(--bg-dark); color:#fff; border-radius:var(--radius-cta);
      padding:20px 24px; display:flex; justify-content:space-between; align-items:center; gap:24px}
    .cta-text{display:flex; flex-direction:column; gap:6px}
    .cta-title{font-weight:700; font-size:20px; line-height:1.2; margin:0}
    .cta-sub{font-weight:600; font-size:18px; margin:0}
    .cta-actions{display:flex; gap:14px; align-items:center; flex-wrap:wrap}
    .cta-btn{height:var(--btn-h); border-radius:1000px; display:inline-flex; align-items:center; gap:12px;
      padding:0 12px 0 16px; text-decoration:none; white-space:nowrap; transition:background .2s ease, border-color .2s ease, color .2s ease}
    .cta-btn .cta-label{font-weight:600}
    .cta-btn .cta-icon{width:30px;height:30px;border-radius:999px;display:grid;place-items:center;
      transition:transform .25s ease, background .25s ease, border-color .25s ease}
    .cta-btn .cta-icon svg{width:16px;height:16px;transition:transform .25s ease;stroke-width:2;fill:none}
    /* Variants */
    .cta-btn.filled{background:#fff;color:#121212;border:1px solid #fff}
    .cta-btn.filled .cta-icon{background:#121212;border:1px solid #121212}
    .cta-btn.filled .cta-icon svg{stroke:#fff}
    .cta-btn.outline{background:transparent;color:#fff;border:1px solid #fff}
    .cta-btn.outline .cta-icon{background:#fff;border:1px solid #fff}
    .cta-btn.outline .cta-icon svg{stroke:#121212}
    /* Effet hover (CSS de base) */
    .cta-btn:hover .cta-icon{transform:translateX(6px) scale(1.05)}
    .cta-btn:hover .cta-icon svg{transform:rotate(12deg)}
    @media (prefers-reduced-motion: reduce){
      .cta-btn .cta-icon, .cta-btn .cta-icon svg{transition:none}
    }
  </style>
</head>
<body>
  <div class="cta-demo">
    <div class="cta-container">
      <div class="cta-text">
        <p class="cta-title">Tout inclus pour votre réussite en ligne.</p>
        <p class="cta-sub">Site web professionnel, responsive et optimisé SEO!</p>
      </div>
      <div class="cta-actions">
        <a href="#" class="cta-btn filled">
          <span class="cta-label">Collaborons ensemble</span>
          <span class="cta-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M7 17l10-10M9 7h8v8"/></svg>
          </span>
        </a>
        <a href="#" class="cta-btn outline">
          <span class="cta-label">Voir le Portfolio</span>
          <span class="cta-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M7 17l10-10M9 7h8v8"/></svg>
          </span>
        </a>
      </div>
    </div>
  </div>
  <script>
    // Module hover pour remplacement des interactions Webflow
    (function(){
      const initCtaHover = (selector, opts={})=>{
        const shift = opts.shift || 6, rotate = opts.rotate || 12, scale = opts.scale || 1.05
        document.querySelectorAll(selector).forEach(btn=>{
          const icon = btn.querySelector('.cta-icon'); const svg = btn.querySelector('.cta-icon svg');
          if(!icon||!svg) return; let frozen = false
          const enter = ()=>{ if(!frozen){ btn.style.width = btn.offsetWidth+'px'; frozen = true }
            icon.style.transform = `translateX(${shift}px) scale(${scale})`
            svg.style.transform = `rotate(${rotate}deg)` }
          const leave = ()=>{ icon.style.transform = 'translateX(0) scale(1)'; svg.style.transform = 'rotate(0deg)'
            if(frozen){ btn.style.width=''; frozen=false } }
          btn.addEventListener('pointerenter', enter); btn.addEventListener('pointerleave', leave)
          btn.addEventListener('focus', enter); btn.addEventListener('blur', leave)
        })
      }
      // Exécute sur la démo
      initCtaHover('.cta-btn')
      // Expose global pour intégration ultérieure
      window.initCtaHover = initCtaHover
    })()
  </script>
</body>
</html>
```

## Intégration ultérieure (remplacement Webflow)
- Cible: liens CTA existants `a.button.w-inline-block`.
- Étapes:
  - Conserver la structure interne en ajoutant `span.cta-label` et `span.cta-icon` autour du texte + icône.
  - Charger le CSS des variants (`filled`/`outline`) et le module.
  - Appeler `initCtaHover('.button.w-inline-block', { shift:6, rotate:12, scale:1.05 })`.
  - Désactiver les interactions Webflow sur ces boutons (supprimer `data-w-id` ou les animations associées).

## Validation
- Ouvrir la démo localement et vérifier: rendu identique au screenshot, aucun déplacement de texte au hover, icône animée proprement, accessibilité (focus) OK.

Souhaitez-vous que je crée cette page de démo dans le projet (sans toucher au site existant) pour que vous puissiez la tester tout de suite ?