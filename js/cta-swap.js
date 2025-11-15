(function(){
  const ctaSwap=(()=>{
    const handlers=new WeakMap()
    function enable(selector,{duration=420,easing='cubic-bezier(0.22, 1, 0.36, 1)'}={}){
      console.debug('[cta-swap] Starting enable with selector:', selector);
      const buttons = document.querySelectorAll(selector);
      console.debug('[cta-swap] Found', buttons.length, 'buttons');
      
      buttons.forEach((btn, index)=>{
        console.debug('[cta-swap] Processing button', index, btn);
        
        if(btn.dataset.ctaSwapInit==='1'){
          console.debug('[cta-swap] Button', index, 'already initialized, skipping');
          return;
        }
        if(btn.dataset.ctaSwap==='off'){
          console.debug('[cta-swap] Button', index, 'disabled, skipping');
          return;
        }
        
        const label=btn.querySelector('.text-block-6, .text-block-5, .text-block-13, .cta-label, .view-portfolio-txt')
        const icon=btn.querySelector('.arrow-div, .btn-icon, .div-block-21, .cta-icon, .div-block-23')
        const wfId=btn.getAttribute('data-w-id');
        if(wfId){
          btn.dataset.wfBackup=wfId;
          btn.removeAttribute('data-w-id');
        }
        if(!label||!icon){
          console.debug('[cta-swap] Button', index, 'missing label or icon, skipping');
          return;
        }
        
        console.debug('[cta-swap] Button', index, 'found label and icon, proceeding');
        
        
        
        // Clear any existing transforms
        btn.style.transform='';
        label.style.transform='';
        icon.style.transform='';
        
        // Set up button styles
        btn.style.overflow='hidden';
        btn.style.boxSizing='border-box';
        label.style.willChange='transform';
        icon.style.willChange='transform';
        
        let frozen=false,swapped=false
        
        const freeze=()=>{
          console.debug('[cta-swap] Freezing button', index);
          btn.style.width=btn.offsetWidth+'px';
          btn.style.height=btn.offsetHeight+'px';
          frozen=true;
        }
        
        const unfreeze=()=>{
          console.debug('[cta-swap] Unfreezing button', index);
          btn.style.width='';
          btn.style.height='';
          frozen=false;
        }
        
        const play=toSwap=>{
          console.debug('[cta-swap] Playing animation for button', index, 'toSwap:', toSwap);
          const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
          const fL=label.getBoundingClientRect();
          const fI=icon.getBoundingClientRect();
          
          if(!frozen)freeze();
          
          if(toSwap){
            icon.style.order=0;
            label.style.order=1;
          }else{
            icon.style.order='';
            label.style.order='';
          }
          
          const lL=label.getBoundingClientRect();
          const lI=icon.getBoundingClientRect();
          let dL=fL.left-lL.left;
          let dI=fI.left-lI.left;
          const labelFactor=parseFloat(btn.dataset.ctaLabelFactor||btn.dataset.ctaShiftFactor||'1');
          const iconFactor=parseFloat(btn.dataset.ctaIconFactor||btn.dataset.ctaShiftFactor||'1');
          dL=dL*labelFactor;
          dI=dI*iconFactor;
          
          if(reduce){
            label.style.transform='translateX(0)';
            icon.style.transform='translateX(0)';
          }else{
            label.animate([{transform:`translateX(${dL}px)`},{transform:'translateX(0)'}],{duration,easing})
            icon.animate([{transform:`translateX(${dI}px)`},{transform:'translateX(0)'}],{duration,easing})
          }
        }
        
        const enter=()=>{
          console.debug('[cta-swap] Enter event for button', index);
          if(swapped)return;
          swapped=true;
          play(true);
        }
        
        const leave=()=>{
          console.debug('[cta-swap] Leave event for button', index);
          if(!swapped)return;
          swapped=false;
          play(false);
          if(frozen)unfreeze();
        }
        
        // Add event listeners in capture phase to intercept Webflow events
        btn.addEventListener('pointerenter',enter,true);
        btn.addEventListener('pointerleave',leave,true);
        btn.addEventListener('focus',enter,true);
        btn.addEventListener('blur',leave,true);
        
        handlers.set(btn,{enter,leave});
        btn.dataset.ctaSwapInit='1';
        console.debug('[cta-swap] Button', index, 'initialized successfully');
      });
    }
    function disable(){
      document.querySelectorAll('[data-cta-swap-init="1"]').forEach(btn=>{
        const h=handlers.get(btn);if(h){
          btn.removeEventListener('pointerenter',h.enter,true);
          btn.removeEventListener('pointerleave',h.leave,true);
          btn.removeEventListener('focus',h.enter,true);
          btn.removeEventListener('blur',h.leave,true);
        }
        if(btn.dataset.wfBackup){btn.setAttribute('data-w-id',btn.dataset.wfBackup);delete btn.dataset.wfBackup}
        btn.style.width='';btn.style.height='';btn.style.overflow='';btn.style.boxSizing='';
        delete btn.dataset.ctaSwapInit;handlers.delete(btn);
      });
    }
    return{enable,disable}
  })()
  window.ctaSwap=ctaSwap;
  console.debug('[cta-swap] Module loaded, ctaSwap available:', typeof window.ctaSwap !== 'undefined');
  
  const SEL_DEFAULT='.button.w-inline-block, .c2a-button.w-inline-block, .let-s-collaborate.w-inline-block';
  const SEL_ATTR='[data-cta-swap="on"]';
  
  

  const start=()=>{
    const nodes=document.querySelectorAll(SEL_ATTR);
    const sel=nodes.length?SEL_ATTR:SEL_DEFAULT;
    ctaSwap.enable(sel);
  };
  
  // Multiple initialization strategies
  console.debug('[cta-swap] Setting up initialization strategies...');
  
  // Strategy 1: Webflow push
  if(window.Webflow&&typeof window.Webflow.push==='function'){
    console.debug('[cta-swap] Webflow detected, using push strategy');
    window.Webflow.push(start);
  }
  
  // Strategy 2: DOMContentLoaded
  if(document.readyState==='loading'){
    console.debug('[cta-swap] Document still loading, using DOMContentLoaded strategy');
    document.addEventListener('DOMContentLoaded',start);
  }else{
    console.debug('[cta-swap] Document already loaded, starting immediately');
    start();
  }
  
  // Strategy 3: Window load (fallback)
  window.addEventListener('load',start,{once:true});
  
  console.debug('[cta-swap] All initialization strategies set up');
})()