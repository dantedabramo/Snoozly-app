/* The invite page: a friend's code on a card that tilts toward you, with copy and "Open in Snoozly".
   The code is read and checked by the inline script in <head> (html[data-code], html.has-code). */
(function(){
  'use strict';
  var S=window.SNZ;if(!S)return;
  var $=S.$,$$=S.$$,root=document.documentElement,EXPO='expo.out';
  var code=/^[A-Z0-9]{6}$/.test(root.dataset.code||'')?root.dataset.code:'';
  var card=$('#rcard'),live=$('#inv-live');

  if(code){
    $('#inv-code').innerHTML=code.split('').map(function(c){return '<b>'+c+'</b>'}).join('');
    var sr=$('#inv-code-sr');sr.textContent=sr.dataset.label.replace('{code}',code.split('').join(' '));

    /* Copy, with a fallback for browsers without the async clipboard (or plain http on a phone). */
    var btn=$('#inv-copy'),label=$('span',btn),idle=label.textContent,timer=0;
    function copy(s){
      if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(s);
      return new Promise(function(ok,fail){
        var ta=document.createElement('textarea');ta.value=s;ta.setAttribute('readonly','');
        ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();
        var done=false;try{done=document.execCommand('copy')}catch(e){}
        ta.remove();if(done)ok();else fail();
      });
    }
    function say(t,ms){live.textContent=t;clearTimeout(timer);timer=setTimeout(function(){live.textContent='';label.textContent=idle;btn.classList.remove('done')},ms)}
    btn.addEventListener('click',function(){
      copy(code).then(function(){label.textContent=btn.dataset.done;btn.classList.add('done');say(btn.dataset.done,2200)},
        function(){var r=document.createRange();r.selectNodeContents($('#inv-code'));var sel=getSelection();sel.removeAllRanges();sel.addRange(r);say(btn.dataset.fail,4000)});
    });

    /* "Open in Snoozly" only makes sense where the app can be installed. */
    var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(ios){var o=$('#inv-open');o.href='snoozly://invite?code='+encodeURIComponent(code);o.hidden=false}

    /* Switching language keeps the code. */
    $$('a[data-lang]').forEach(function(a){a.href=a.href.split(/[?#]/)[0]+'?code='+code});
  }

  /* ---------- The card tilts toward the pointer, or with the phone ---------- */
  if(card&&!S.reduced){
    var tx=0,ty=0,cx=0,cy=0,raf=0;
    var clamp=function(v){return Math.max(-1,Math.min(1,v))};
    function step(){
      raf=0;cx+=(tx-cx)*.12;cy+=(ty-cy)*.12;
      card.style.setProperty('--rx',(-cy*14).toFixed(2)+'deg');
      card.style.setProperty('--ry',(cx*18).toFixed(2)+'deg');
      card.style.setProperty('--mx',(50+cx*45).toFixed(1)+'%');
      card.style.setProperty('--my',(50+cy*45).toFixed(1)+'%');
      if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)raf=requestAnimationFrame(step);
    }
    function aim(x,y){tx=clamp(x);ty=clamp(y);root.classList.add('tilting');if(!raf)raf=requestAnimationFrame(step)}
    window.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse')return;
      var r=card.getBoundingClientRect();
      aim((e.clientX-(r.left+r.width/2))/(r.width*.9),(e.clientY-(r.top+r.height/2))/(r.height*.7));
    },{passive:true});
    document.documentElement.addEventListener('mouseleave',function(){aim(0,0)});

    /* Device tilt, measured from how the phone was held when it started, slowly re-centering. */
    var base=null;
    function orient(e){
      if(e.beta==null||e.gamma==null)return;
      if(!base)base={b:e.beta,g:e.gamma};
      base.b+=(e.beta-base.b)*.01;base.g+=(e.gamma-base.g)*.01;
      aim((e.gamma-base.g)/20,(e.beta-base.b)/20);
    }
    var DOE=window.DeviceOrientationEvent;
    if(DOE&&typeof DOE.requestPermission==='function'){
      /* iOS asks first, and only from a tap. */
      var ask=function(){document.removeEventListener('pointerup',ask);DOE.requestPermission().then(function(s){if(s==='granted')window.addEventListener('deviceorientation',orient)}).catch(function(){})};
      document.addEventListener('pointerup',ask);
    }else if(DOE&&matchMedia('(pointer:coarse)').matches){
      window.addEventListener('deviceorientation',orient);
    }
  }

  /* ---------- Entrance and the sunrise footer ---------- */
  if(S.MOTION){
    gsap.from('.inv-copy > *',{y:14,opacity:0,duration:.7,ease:EXPO,stagger:.05,clearProps:'transform,opacity'});
    gsap.from('.rcard',{y:40,opacity:0,duration:1,ease:EXPO,delay:.1,clearProps:'transform,opacity'});
    gsap.from('.inv-stage > :not(.rc-float):not(.inv-msg)',{y:12,opacity:0,duration:.7,ease:EXPO,delay:.3,clearProps:'transform,opacity'});
    $$('.inv-steps li').forEach(function(el,i){
      gsap.from(el,{y:18,opacity:0,duration:.7,ease:EXPO,delay:i*.05,scrollTrigger:{trigger:el,start:'top 94%',once:true}});
    });
    gsap.fromTo('.sun',{yPercent:16},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.dawn-foot',start:'top bottom',end:'bottom bottom',scrub:true}});
    gsap.from(['.foot-cr','.foot-cta h2','.foot-cta p','.foot-cta .badge'],{y:20,opacity:0,duration:.7,ease:EXPO,stagger:.05,scrollTrigger:{trigger:'.dawn-foot',start:'top 86%',once:true}});
  }
  function settle(){if(S.hasGsap)ScrollTrigger.refresh();S.dawn()}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(settle);
  window.addEventListener('load',settle);
})();
