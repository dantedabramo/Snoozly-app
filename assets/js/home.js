/* Home: the hero fan, one night on a timeline, the wall of mornings, your week, the unlock games,
   crystals, Pro and the FAQ. */
(function(){
  'use strict';
  var S=window.SNZ;if(!S)return;
  var $=S.$,$$=S.$$,EXPO='expo.out';

  /* ---------- FAQ: native disclosures, with a smooth open and close when motion is on ---------- */
  $$('.qa').forEach(function(d){
    var sum=$('summary',d),ans=$('.ans',d),busy=false;
    sum.addEventListener('click',function(e){
      if(!S.MOTION)return;
      e.preventDefault();
      if(busy)return;busy=true;
      gsap.killTweensOf(ans);
      if(d.open){
        gsap.to(ans,{height:0,duration:.4,ease:'expo.inOut',onComplete:function(){d.open=false;gsap.set(ans,{clearProps:'height'});busy=false;ScrollTrigger.refresh()}});
      }else{
        d.open=true;
        gsap.fromTo(ans,{height:0},{height:'auto',duration:.6,ease:EXPO,onComplete:function(){gsap.set(ans,{clearProps:'height'});busy=false;ScrollTrigger.refresh()}});
        gsap.fromTo($('p',ans),{opacity:0,y:-8},{opacity:1,y:0,duration:.5,delay:.05,ease:EXPO});
      }
    });
  });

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
      gsap.fromTo(h,{y:40,opacity:0},{y:0,opacity:1,duration:1.3,ease:EXPO,scrollTrigger:{trigger:trigger||h,start:'top 86%',once:true}});
      return;
    }
    split(h,'lines',function(lines){return gsap.from(lines,{yPercent:135,stagger:.08,duration:1.3,ease:EXPO,scrollTrigger:{trigger:trigger||h,start:'top 86%',once:true}})});
  }
  function rise(targets,trigger,opts){
    if(!targets||!targets.length&&!targets.nodeType)return;
    return gsap.from(targets,Object.assign({y:36,opacity:0,duration:1.2,ease:EXPO,stagger:.08,scrollTrigger:{trigger:trigger,start:'top 86%',once:true}},opts||{}));
  }

  function hero(){
    gsap.set('.hero',{visibility:'visible'});
    split($('#hl'),'words',function(words){return gsap.from(words,{yPercent:140,duration:1.25,ease:EXPO,stagger:.06,delay:.15})});
    gsap.from('.critter',{scale:.85,opacity:0,duration:1.6,ease:EXPO});
    gsap.from(['.hero-sub','.acts','.hero .note'],{y:18,opacity:0,duration:1.1,ease:EXPO,stagger:.08,delay:.4});
    /* The hand of screens is dealt from below, the middle one first. */
    gsap.from('.fan .fan-c',{y:220,opacity:0,duration:1.6,ease:EXPO,delay:.5});
    gsap.from('.fan .fan-l',{y:260,opacity:0,duration:1.7,ease:EXPO,delay:.65});
    gsap.from('.fan .fan-r',{y:260,opacity:0,duration:1.7,ease:EXPO,delay:.72});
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
    /* The line fills as you move through the night. */
    gsap.fromTo('#line-fill',{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:'.timeline',start:'top 55%',end:'bottom 55%',scrub:true}});
    $$('.stop').forEach(function(stop,i){
      var even=i%2===1,ph=$('.ph',stop),t=$('time',stop),copy=$$('.copy>*',stop);
      gsap.from(ph,{y:80,rotation:even?-4:4,opacity:0,duration:1.3,ease:EXPO,scrollTrigger:{trigger:stop,start:'top 82%',once:true}});
      gsap.from(copy,{y:28,opacity:0,duration:1.1,ease:EXPO,stagger:.08,scrollTrigger:{trigger:stop,start:'top 80%',once:true}});
      /* Each time lights up as the line reaches it. */
      gsap.fromTo(t,{scale:.86,opacity:.5},{scale:1,opacity:1,duration:.7,ease:'back.out(2.2)',scrollTrigger:{trigger:t,start:'top 56%',toggleActions:'play none none reverse'}});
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

  function wall(desk){
    if(desk){
      /* Three columns drift at different speeds, like screens on a moving wall. */
      $$('.col').forEach(function(c){
        var sp=+c.dataset.speed||0;
        gsap.fromTo(c,{y:sp},{y:-sp,ease:'none',scrollTrigger:{trigger:'.cols',start:'top bottom',end:'bottom top',scrub:true}});
      });
      $$('.tile').forEach(function(t){gsap.from(t,{y:60,opacity:0,duration:1.3,ease:EXPO,scrollTrigger:{trigger:t,start:'top 92%',once:true}})});
    }else rise($$('.tile'),'.cols',{x:40,y:0,stagger:.06});
  }

  function duo(sec){
    gsap.from($('.duo .back',sec),{x:-50,y:40,rotation:-10,opacity:0,duration:1.4,ease:EXPO,scrollTrigger:{trigger:$('.duo',sec),start:'top 82%',once:true}});
    gsap.from($('.duo .front',sec),{x:50,y:80,rotation:10,opacity:0,duration:1.4,ease:EXPO,delay:.12,scrollTrigger:{trigger:$('.duo',sec),start:'top 82%',once:true}});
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
    rise($$('.plan'),'.plans',{y:48,stagger:.1});
    headline($('.around h2'),'.around');
    rise($$('.rows>div'),'.rows',{y:20,stagger:.06});
    headline($('.faq h2'),'.faq .sec-head');
    rise($('.faq .lede'),'.faq .sec-head');
    rise($$('.qa'),'.faq-list',{y:20,stagger:.05});
    /* The sun comes up behind the last call to action. */
    gsap.fromTo('.sun',{yPercent:16},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.dawn-foot',start:'top bottom',end:'bottom bottom',scrub:true}});
    rise(['.foot-cr','.foot-cta h2','.foot-cta p','.foot-cta .badge'],'.dawn-foot',{stagger:.07});
  }

  /* ---------- The unlock games ----------
     The counter and bar follow the row. On desktop with motion the section pins and scrolling carries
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
      var dist=function(){return Math.max(0,track.scrollWidth-document.documentElement.clientWidth)};
      /* The counter follows the row itself, frame by frame, not the scrollbar: the row glides on for a
         moment after you stop scrolling. The current game is the last one past the middle of the screen. */
      var ride=gsap.to(track,{x:function(){return -dist()},ease:'none',
        onUpdate:function(){
          var mid=innerWidth*.62,i=0;
          cards.forEach(function(c,k){if(c.getBoundingClientRect().left<mid)i=k+1});
          meter(this.progress(),i);
        },
        scrollTrigger:{trigger:'.games-pin',start:'top top',end:function(){return '+='+dist()},pin:true,scrub:.8,anticipatePin:1,
          invalidateOnRefresh:true,refreshPriority:1}});
      cards.forEach(function(c){
        gsap.fromTo($('.ph',c),{rotation:8,y:70,scale:.9},{rotation:0,y:0,scale:1,ease:'none',
          scrollTrigger:{trigger:c,containerAnimation:ride,start:'left 105%',end:'left 55%',scrub:true}});
        gsap.fromTo([$('h3',c),$('p',c),$('.gnum',c)],{opacity:0,y:16},{opacity:1,y:0,ease:'none',stagger:.1,
          scrollTrigger:{trigger:c,containerAnimation:ride,start:'left 92%',end:'left 62%',scrub:true}});
      });
      /* The lock modes card swings in last, as the row reaches it. */
      if(notes)gsap.fromTo(notes,{opacity:0,x:80,rotation:3},{opacity:1,x:0,rotation:0,ease:'none',
        scrollTrigger:{trigger:notes,containerAnimation:ride,start:'left 100%',end:'left 62%',scrub:true}});
      return function(){gsap.set(track,{clearProps:'transform'});meter(0,1)};
    }
    function swipe(){
      rise(cards,gl,{x:60,y:0,stagger:.07});
      rise(notes,notes,{y:30});
    }
    return {pin:pin,rise:swipe};
  })();

  function spy(){
    [['#night','night'],['#promise','night'],['#mornings','mornings'],['#week','mornings'],['#unlock','mornings'],['#crystals','mornings'],['#pro','pro'],['#around',null],['#faq','faq'],['#foot',null]].forEach(function(p){
      var el=$(p[0]);if(!el)return;
      ScrollTrigger.create({trigger:el,start:'top 50%',end:'bottom 50%',onToggle:function(s){if(s.isActive)S.setNav(p[1])}});
    });
    ScrollTrigger.create({trigger:'.hero',start:'top top',end:'bottom 50%',onToggle:function(s){if(s.isActive)S.setNav(null)}});
  }

  /* The intro starts right away; autoSplit re-measures once the font arrives. */
  if(S.hasGsap)spy();
  if(S.MOTION){
    hero();night();promise();rest();
    var mm=gsap.matchMedia();
    mm.add({desk:'(min-width:821px)',mob:'(max-width:820px)'},function(c){wall(c.conditions.desk)});
    /* The games pin only where a whole row fits on screen: not on phones, and not on a phone in landscape. */
    if(G)mm.add({pin:'(min-width:821px) and (min-height:600px)',swipe:'(max-width:820px), (max-height:599px)'},function(c){
      return c.conditions.pin?G.pin():G.rise();
    });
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
