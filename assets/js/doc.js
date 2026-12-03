/* Support, privacy and terms: smooth jumps to a section. The title moves; the text you came to read doesn't. */
(function(){
  'use strict';
  var S=window.SNZ;if(!S)return;
  var $$=S.$$,EXPO='expo.out';

  document.addEventListener('click',function(e){
    var a=e.target.closest('.toc a,.jump a');if(!a)return;
    var el=document.getElementById(a.getAttribute('href').slice(1));if(!el)return;
    e.preventDefault();
    S.scrollTo(el.getBoundingClientRect().top+window.scrollY-96);
    history.replaceState(null,'','#'+el.id);
  });

  if(S.MOTION){
    gsap.set('.doc-hero h1',{visibility:'visible'});
    /* autoSplit re-splits if the title re-wraps before the reveal ends (rotation, late font). Each
       word's mask clips a little outside its box, and the split is undone once it's done. */
    SplitText.create('.doc-hero h1',{type:'words',mask:'words',autoSplit:true,onSplit:function(self){
      /* clip-path reaches past the box for accents and descenders without touching layout. */
      self.masks.forEach(function(m){var c='inset(-.2em -.1em -.26em -.1em)';m.style.overflow='visible';m.style.webkitClipPath=c;m.style.clipPath=c});
      return gsap.from(self.words,{yPercent:140,duration:.9,ease:EXPO,stagger:.05,onComplete:function(){self.revert()}});
    }});
    gsap.from('.back,.doc-hero .lede,.doc-hero .up,.doc-hero .legal-note',{y:10,opacity:0,duration:.6,ease:EXPO,stagger:.05,delay:.1});
    gsap.fromTo('.sun',{yPercent:16},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.dawn-foot',start:'top bottom',end:'bottom bottom',scrub:true}});
    gsap.from(['.foot-cr','.foot-cta h2','.foot-cta p','.foot-cta .badge'],{y:20,opacity:0,duration:.7,ease:EXPO,stagger:.05,scrollTrigger:{trigger:'.dawn-foot',start:'top 86%',once:true}});
  }
  function settle(){if(S.hasGsap)ScrollTrigger.refresh();S.dawn()}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(settle);
  window.addEventListener('load',function(){
    settle();
    var id=location.hash.slice(1),el=id&&document.getElementById(id);
    if(el)S.scrollTo(el.getBoundingClientRect().top+window.scrollY-96,{immediate:true});
  });
})();
