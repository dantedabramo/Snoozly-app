/* Home: the hero fan, one night on a timeline, the wall of mornings, your week, the unlock games,
   crystals, Pro and the FAQ. */
(function(){
  'use strict';
  var S=window.SNZ;if(!S)return;
  var $=S.$,$$=S.$$,EXPO='expo.out';

  /* ---------- FAQ: native disclosures that open smoothly, and turn around mid-way if you tap again.
     From the keyboard they open at once. ---------- */
  $$('.qa').forEach(function(d){
    var ans=$('.ans',d);
    function done(){gsap.set(ans,{clearProps:'height'});d.classList.remove('closing');ScrollTrigger.refresh()}
    $('summary',d).addEventListener('click',function(e){
      if(!S.MOTION)return;
      gsap.killTweensOf(ans);
      if(e.detail===0){if(d.classList.contains('closing')){e.preventDefault();d.open=false}requestAnimationFrame(done);return}
      e.preventDefault();
      if(d.open&&!d.classList.contains('closing')){
        d.classList.add('closing');
        gsap.to(ans,{height:0,duration:.2,ease:'power3.out',onComplete:function(){d.open=false;done()}});
      }else{
        if(!d.open){d.open=true;gsap.set(ans,{height:0})}
        d.classList.remove('closing');
        gsap.to(ans,{height:'auto',duration:.28,ease:'power3.out',onComplete:done});
      }
    });
  });

  /* ---------- Beta sign-up: sends in place. Without this script the form still posts to Formspree. ---------- */
  (function(){
    var f=$('#beta-form');if(!f||!window.fetch)return;
    var btn=$('button',f),label=$('span',btn),idle=label.textContent,msg=$('.beta-msg',f);
    f.addEventListener('submit',function(e){
      e.preventDefault();if(btn.disabled)return;
      btn.disabled=true;label.textContent=f.dataset.sending;msg.textContent='';
      fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(function(r){
        if(!r.ok)throw new Error(r.status);
        f.hidden=true;var d=$('#beta-done');d.hidden=false;d.focus({preventScroll:true});
        if(S.hasGsap)ScrollTrigger.refresh();
      }).catch(function(){btn.disabled=false;label.textContent=idle;msg.textContent=f.dataset.fail});
    });
  })();

  /* ---------- Motion ---------- */
  /* Headlines rise out of a mask, one line or word at a time. The mask clips with clip-path instead of
     overflow, reaching a little past the box: room for accents above and the tails of g, y and p below,
     with no change to layout at all, so nothing shifts while split or when the split is undone.
     autoSplit re-splits if the text re-wraps before the reveal (a rotated phone, a late font). When the
     reveal ends the split is undone and the headline is plain text again: it re-wraps on its own and
     never replays. */
  var CLIP='inset(-.2em -.1em -.26em -.1em)';
  function mask(masks){
    masks.forEach(function(m){m.style.overflow='visible';m.style.webkitClipPath=CLIP;m.style.clipPath=CLIP});
  }
  function split(el,type,make){
    if(!el)return;
    SplitText.create(el,{type:type,mask:type,autoSplit:true,onSplit:function(self){
      mask(self.masks);
      var a=make(self[type]);
      a.eventCallback('onComplete',function(){self.revert()});
      return a;
    }});
  }
  function headline(h,trigger){
    if(!h)return;
    /* A split heading can't hyphenate, so a hyphenated one (German on a phone) would wrap differently
       while split and snap back afterwards. Those rise whole instead. */
    var hy=getComputedStyle(h);
    if((hy.hyphens||hy.webkitHyphens)==='auto'){
      gsap.fromTo(h,{y:24,opacity:0},{y:0,opacity:1,duration:.8,ease:EXPO,scrollTrigger:{trigger:trigger||h,start:'top 92%',once:true}});
      return;
    }
    split(h,'lines',function(lines){return gsap.from(lines,{yPercent:135,stagger:.06,duration:.9,ease:EXPO,scrollTrigger:{trigger:trigger||h,start:'top 92%',once:true}})});
  }
  function rise(targets,trigger,opts){
    if(!targets||!targets.length&&!targets.nodeType)return;
    return gsap.from(targets,Object.assign({y:20,opacity:0,duration:.7,ease:EXPO,stagger:.05,scrollTrigger:{trigger:trigger,start:'top 92%',once:true}},opts||{}));
  }

  function hero(){
    gsap.set('.hero',{visibility:'visible'});
    split($('#hl'),'words',function(words){return gsap.from(words,{yPercent:140,duration:.95,ease:EXPO,stagger:.045,delay:.05})});
    gsap.from('.critter',{scale:.94,opacity:0,duration:1,ease:EXPO});
    gsap.from(['.hero-sub','.acts','.hero .note'],{y:14,opacity:0,duration:.7,ease:EXPO,stagger:.05,delay:.25});
    /* The hand of screens is dealt from below, the middle one first. */
    gsap.from('.fan .fan-c',{y:140,opacity:0,duration:1.1,ease:EXPO,delay:.3});
    gsap.from('.fan .fan-l',{y:170,opacity:0,duration:1.1,ease:EXPO,delay:.38});
    gsap.from('.fan .fan-r',{y:170,opacity:0,duration:1.1,ease:EXPO,delay:.43});
    /* Scrolling away spreads the hand a little. The scroll moves each phone's frame and the intro
       moves the phone, so the two never fight over the same transform. */
    var st={trigger:'.fan',start:'top 70%',end:'bottom top',scrub:true};
    gsap.to('.fan .fan-l .ph-f',{x:-36,rotation:-5,ease:'none',scrollTrigger:st});
    gsap.to('.fan .fan-r .ph-f',{x:36,rotation:5,ease:'none',scrollTrigger:st});
    gsap.to('.fan .fan-c .ph-f',{y:-32,ease:'none',scrollTrigger:st});
  }

  function night(){
    headline($('.night h2'),'.night .sec-head');
    rise($('.night .sec-head .lede'),'.night .sec-head');
    /* The line is uncovered as you move through the night, so each hour keeps its own color. The moon at
       its tip is plain CSS (sticky), and turns into the sun at wake-up. */
    gsap.fromTo('#line-fill',{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:'.timeline',start:'top 55%',end:'bottom 55%',scrub:true}});
    $$('.stop').forEach(function(stop,i){
      var even=i%2===1,ph=$('.ph',stop),t=$('time',stop),copy=$$('.copy>*',stop);
      gsap.from(ph,{y:56,rotation:even?-3:3,opacity:0,duration:.9,ease:EXPO,scrollTrigger:{trigger:ph,start:'top 94%',once:true}});
      gsap.from(copy,{y:18,opacity:0,duration:.7,ease:EXPO,stagger:.05,scrollTrigger:{trigger:$('.copy',stop),start:'top 92%',once:true}});
      /* Each time lights up as the line reaches it. */
      gsap.fromTo(t,{scale:.94,opacity:.55},{scale:1,opacity:1,duration:.4,ease:'power3.out',scrollTrigger:{trigger:t,start:'top 56%',toggleActions:'play none none reverse'}});
    });
  }

  function promise(){
    /* The statement lights up word by word as you scroll. It only fades, so it needs no mask. */
    var stmt=$('#stmt');
    if(stmt)SplitText.create(stmt,{type:'words',autoSplit:true,onSplit:function(self){
      return gsap.fromTo(self.words,{opacity:.14},{opacity:1,stagger:.06,ease:'none',scrollTrigger:{trigger:stmt,start:'top 82%',end:'bottom 50%',scrub:true}});
    }});
    rise($$('.facts li'),'.facts',{y:14,duration:.9});
  }

  /* ---------- Rails: a section that sticks while scrolling carries its row sideways ----------
     Sticky, not a ScrollTrigger pin: the browser holds it, so it never jumps under a finger on iOS.
     The section is made taller by exactly the distance the row travels. */
  function rail(sec,pin,track,onUpdate){
    var dist=function(){return Math.max(0,track.scrollWidth-document.documentElement.clientWidth)};
    function size(){sec.style.height=pin.offsetHeight+dist()+'px'}
    size();ScrollTrigger.addEventListener('refreshInit',size);
    var ride=gsap.to(track,{x:function(){return -dist()},ease:'none',onUpdate:onUpdate,
      scrollTrigger:{trigger:sec,start:'top top',end:function(){return '+='+dist()},scrub:matchMedia('(pointer:coarse)').matches?.25:.8,invalidateOnRefresh:true,refreshPriority:1}});
    var st=ride.scrollTrigger,off=new AbortController(),o={signal:off.signal};
    /* A sideways swipe moves the row too: it scrolls the page by the same amount, then glides on. */
    var id=null,x0,y0,lx,lt,v;
    function to(y,glide){
      y=Math.max(st.start,Math.min(st.end,y));
      if(S.lenis)S.lenis.scrollTo(y,glide?{duration:.7,force:true}:{immediate:true,force:true});
      else window.scrollTo(0,y);
    }
    pin.addEventListener('pointerdown',function(e){
      if(e.pointerType==='mouse'||!st.isActive)return;
      id=e.pointerId;x0=lx=e.clientX;y0=window.scrollY;lt=e.timeStamp;v=0;
    },o);
    pin.addEventListener('pointermove',function(e){
      if(e.pointerId!==id)return;
      var dt=e.timeStamp-lt;if(dt>0)v=.6*(lx-e.clientX)/dt+.4*v;
      lx=e.clientX;lt=e.timeStamp;
      if(Math.abs(lx-x0)>6)to(y0+x0-lx);
    },o);
    pin.addEventListener('pointerup',function(e){if(e.pointerId===id){id=null;if(Math.abs(lx-x0)>6)to(window.scrollY+v*260,true)}},o);
    pin.addEventListener('pointercancel',function(){id=null},o);
    return {ride:ride,undo:function(){off.abort();ScrollTrigger.removeEventListener('refreshInit',size);sec.style.height='';gsap.set(track,{clearProps:'transform'})}};
  }

  function wall(desk,ride){
    if(ride){
      var r=rail($('.wall'),$('.wall-pin'),$('.wall-track'));
      $$('.tile .ph').forEach(function(p){gsap.fromTo(p,{rotation:6,y:40,scale:.93},{rotation:0,y:0,scale:1,ease:'none',scrollTrigger:{trigger:p,containerAnimation:r.ride,start:'left 105%',end:'left 60%',scrub:true}})});
      return r.undo;
    }
    if(desk){
      /* Three columns drift at different speeds, like screens on a moving wall. */
      $$('.col').forEach(function(c){
        var sp=+c.dataset.speed||0;
        gsap.fromTo(c,{y:sp},{y:-sp,ease:'none',scrollTrigger:{trigger:'.cols',start:'top bottom',end:'bottom top',scrub:true}});
      });
      $$('.tile').forEach(function(t){gsap.from(t,{y:36,opacity:0,duration:.9,ease:EXPO,scrollTrigger:{trigger:t,start:'top 94%',once:true}})});
    }else rise($$('.tile'),'.cols',{x:40,y:0,stagger:.06});
  }

  function duo(sec){
    gsap.from($('.duo .back',sec),{x:40,y:30,rotation:0,opacity:0,duration:1,ease:EXPO,scrollTrigger:{trigger:$('.duo',sec),start:'top 88%',once:true}});
    gsap.from($('.duo .front',sec),{x:-40,y:30,rotation:0,opacity:0,duration:1,ease:EXPO,delay:.06,scrollTrigger:{trigger:$('.duo',sec),start:'top 88%',once:true}});
    headline($('h2',sec),$('.split-copy',sec));
    rise([$('.lede',sec)].concat($$('.points>div',sec)),$('.split-copy',sec));
  }

  function rest(){
    headline($('.wall h2'),'.wall .sec-head');
    rise($('.wall .sec-head .lede'),'.wall .sec-head');
    $$('.split').forEach(duo);
    headline($('.games h2'),'.games');
    rise([$('.games .eyebrow'),$('.games .lede')],'.games');
    headline($('.pro-sec h2'),'.pro-sec .sec-head');
    rise([$('.pro-sec .eyebrow'),$('.pro-sec .lede')],'.pro-sec .sec-head');
    rise($$('.plan'),'.plans',{y:28,stagger:.07});
    headline($('.gift h2'),'.gift-copy');
    rise([$('.gift .eyebrow'),$('.gift .lede')].concat($$('.tiers li')),'.gift-copy');
    /* The pass turns as it goes by, so its sheen catches the light. */
    gsap.fromTo('.gift .rcard',{'--ry':'-24deg','--rx':'12deg','--mx':'0%'},{'--ry':'16deg','--rx':'-4deg','--mx':'100%',ease:'none',scrollTrigger:{trigger:'.gift-card',start:'top bottom',end:'bottom top',scrub:true}});
    rise('.beta-card','.beta',{y:28});
    headline($('.around h2'),'.around');
    headline($('.faq h2'),'.faq .sec-head');
    rise($('.faq .lede'),'.faq .sec-head');
    /* The sun comes up behind the last call to action. */
    gsap.fromTo('.sun',{yPercent:16},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.dawn-foot',start:'top bottom',end:'bottom bottom',scrub:true}});
    rise(['.foot-cr','.foot-cta h2','.foot-cta p','.foot-cta .badge'],'.dawn-foot',{stagger:.07});
  }

  /* ---------- The unlock games ----------
     The counter and bar follow the row. With motion the section sticks and scrolling carries
     the row sideways, each phone swinging upright as it arrives. Elsewhere it's a row you swipe. */
  var G=(function(){
    var sec=$('.games');if(!sec)return null;
    var track=$('.track',sec),gl=$('.gl',sec),cards=$$('.gcard',sec),num=$('.gm-count b',sec),bar=$('.gm-bar i',sec),notes=$('.games-notes',sec),n=cards.length,shown=1;
    function meter(p,i){
      if(bar)bar.style.transform='scaleX('+Math.max(0,Math.min(1,p))+')';
      i=Math.max(1,Math.min(n,i));
      if(i!==shown&&num){shown=i;num.textContent=(i<10?'0':'')+i}
    }
    /* Swiping: the card nearest the left edge is the current one. */
    gl.addEventListener('scroll',function(){
      var max=gl.scrollWidth-gl.clientWidth;if(max<=0)return;
      var p=gl.scrollLeft/max;meter(p,Math.round(p*(n-1))+1);
    },{passive:true});
    meter(0,1);
    function pin(){
      /* The counter follows the row itself, frame by frame, not the scrollbar: the row glides on for a
         moment after you stop scrolling. The current game is the last one past the middle of the screen. */
      var r=rail(sec,$('.games-pin',sec),track,function(){
        var mid=innerWidth*.62,i=0;
        cards.forEach(function(c,k){if(c.getBoundingClientRect().left<mid)i=k+1});
        meter(this.progress(),i);
      }),ride=r.ride;
      cards.forEach(function(c){
        gsap.fromTo($('.ph',c),{rotation:8,y:70,scale:.9},{rotation:0,y:0,scale:1,ease:'none',
          scrollTrigger:{trigger:c,containerAnimation:ride,start:'left 105%',end:'left 55%',scrub:true}});
        gsap.fromTo([$('h3',c),$('p',c),$('.gnum',c)],{opacity:0,y:16},{opacity:1,y:0,ease:'none',stagger:.1,
          scrollTrigger:{trigger:c,containerAnimation:ride,start:'left 92%',end:'left 62%',scrub:true}});
      });
      /* The lock modes card swings in last, as the row reaches it. */
      if(notes)gsap.fromTo(notes,{opacity:0,x:80,rotation:3},{opacity:1,x:0,rotation:0,ease:'none',
        scrollTrigger:{trigger:notes,containerAnimation:ride,start:'left 100%',end:'left 62%',scrub:true}});
      return function(){r.undo();meter(0,1)};
    }
    function swipe(){
      rise(cards,gl,{x:60,y:0,stagger:.07});
      rise(notes,notes,{y:30});
    }
    return {pin:pin,rise:swipe};
  })();

  function spy(){
    [['#night','night'],['#promise','night'],['#mornings','mornings'],['#week','mornings'],['#unlock','mornings'],['#crystals','mornings'],['#pro','pro'],['#gift','pro'],['#around',null],['#faq','faq'],['#beta',null],['#foot',null]].forEach(function(p){
      var el=$(p[0]);if(!el)return;
      ScrollTrigger.create({trigger:el,start:'top 50%',end:'bottom 50%',onToggle:function(s){if(s.isActive)S.setNav(p[1])}});
    });
    ScrollTrigger.create({trigger:'.stop.am time',start:'center 55%',end:'max',onToggle:function(s){$('.rider').classList.toggle('day',s.isActive)}});
    ScrollTrigger.create({trigger:'.hero',start:'top top',end:'bottom 50%',onToggle:function(s){if(s.isActive)S.setNav(null)}});
  }

  /* The intro starts right away; autoSplit re-measures once the font arrives. */
  if(S.hasGsap)spy();
  if(S.MOTION){
    hero();night();promise();rest();
    var mm=gsap.matchMedia();
    /* Rows ride wherever a whole card fits on screen. A phone held sideways is too short, so there you swipe. */
    var PHONE='(max-width:820px) and (min-height:500px)',DESK='(min-width:821px) and (min-height:600px)';
    mm.add({all:'all',desk:'(min-width:821px)',ride:PHONE},function(c){return wall(c.conditions.desk,c.conditions.ride)});
    if(G)mm.add({all:'all',ride:PHONE+', '+DESK},function(c){return c.conditions.ride?G.pin():G.rise()});
  }
  function settle(){if(S.hasGsap)ScrollTrigger.refresh();S.dawn()}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(settle);
  window.addEventListener('load',function(){
    settle();
    /* Arriving at #faq or #pro from another page: go there once everything has measured. */
    var id=location.hash.slice(1);
    if(id&&document.getElementById(id))S.go(id,{immediate:true});
  });
})();
