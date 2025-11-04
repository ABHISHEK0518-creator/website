// Basic interactive behaviors and GSAP animations
document.addEventListener('DOMContentLoaded', () => {
  // set year
  const y = new Date().getFullYear();
  document.getElementById('year').textContent = y;

  // dynamic color overlay that reacts to cursor + scroll
  (function dynamicColorOverlay(){
    const overlay = document.createElement('div');
    overlay.className = 'color-overlay';
    document.body.appendChild(overlay);

    let raf = null;
    const state = {xPct:50,yPct:50,scroll:0};

    function updateOverlay(){
      // compute warm caramel/brown tones based on scroll and vertical cursor
      const s = Math.round(40 + state.scroll*20); // saturation tweak
      const l = Math.round(28 - state.scroll*6);  // lightness tweak
      const hueBase = 30; // warm caramel/brown base (around 30)
      const hue = Math.round(hueBase + (state.yPct-50)/50*10 + state.scroll*18);

      const bg = `radial-gradient(circle at ${state.xPct}% ${state.yPct}%, hsla(${hue}, ${s}%, ${Math.min(55,50 - state.scroll*6)}%, 0.22) 0%, rgba(255,255,255,0) 38%)`;
      overlay.style.background = bg;

      // update CSS accent variables so components shift to warm tones
      const accent = `hsl(${hue} ${s}% ${Math.max(30,l+18)}%)`;
      const accent2 = `hsl(${(hue+14)%360} ${Math.max(40,s-6)}% ${Math.max(22,l+6)}%)`;
      document.documentElement.style.setProperty('--accent', accent);
      document.documentElement.style.setProperty('--accent-2', accent2);

      raf = null;
    }

    // throttle via RAF
    function schedule(){ if(raf===null) raf = requestAnimationFrame(updateOverlay); }

    window.addEventListener('mousemove', (e)=>{
      const xPct = Math.round(e.clientX / window.innerWidth * 100);
      const yPct = Math.round(e.clientY / window.innerHeight * 100);
      state.xPct = xPct; state.yPct = yPct; schedule();
    }, {passive:true});

    window.addEventListener('scroll', ()=>{
      const max = document.body.scrollHeight - window.innerHeight;
      const scroll = max>0? (window.scrollY / max) : 0;
      state.scroll = Math.min(1, Math.max(0, scroll)); schedule();
    }, {passive:true});

    // initial
    state.scroll = (window.scrollY || 0) / Math.max(1, document.body.scrollHeight - window.innerHeight);
    schedule();
  })();

  // animate hero elements
  try{
    gsap.registerPlugin(ScrollTrigger);
    const tl = gsap.timeline();
    tl.from('.hero-title',{y:30,opacity:0,duration:0.9,ease:'power3.out'})
      .from('.hero-sub',{y:18,opacity:0,duration:0.8},'-=0.6')
      .from('.cta.primary',{scale:0.98,opacity:0,duration:0.6},'-=0.5')
      .from('.device-mock',{y:20,opacity:0,duration:0.9},'-=0.8');

    // feature cards entrance on scroll
    gsap.utils.toArray('.card').forEach((card, i) => {
      gsap.from(card,{
        y: 30, opacity:0, duration:0.7, delay: i*0.12,
        scrollTrigger:{trigger:card, start:'top 85%'}
      });
    });

    // product cards
    gsap.utils.toArray('.product-card').forEach((p,i)=>{
      gsap.from(p,{y:24,opacity:0,duration:0.7,delay:i*0.12,scrollTrigger:{trigger:p,start:'top 90%'}})
    })

    // growth arrow animation (draw + pulsing arrowhead)
    const arrowPath = document.querySelector('.growth-arrow path');
    const arrowHead = document.querySelector('.growth-arrow .head');
    if(arrowPath){
      try{
        const len = arrowPath.getTotalLength();
        arrowPath.style.strokeDasharray = len;
        arrowPath.style.strokeDashoffset = len;
        // draw the arrow path
        gsap.to(arrowPath, {strokeDashoffset: 0, duration: 1.6, delay: 0.45, ease: 'power2.out'});
        // reveal and pulse arrow head after draw
        if(arrowHead){
          gsap.to(arrowHead, {opacity:1, duration:0.4, delay:1.8});
          gsap.fromTo(arrowHead, {scale:0.9, transformOrigin:'center'}, {scale:1.08, duration:0.9, ease:'sine.inOut', repeat:-1, yoyo:true, delay:2.1});
        }
      }catch(e){ console.warn('arrow animation failed',e); }
    }

    // animated growth bars (subtle pulsing / rising bars behind hero)
    (function createGrowthBars(){
      const heroBg = document.querySelector('.hero-bg');
      if(!heroBg) return;
      const barsWrap = document.createElement('div');
      barsWrap.className = 'growth-bars';
      // create 6 bars with staggered base heights
      const baseHeights = [0.28,0.35,0.42,0.55,0.7,0.52];
      for(let i=0;i<6;i++){
        const b = document.createElement('div');
        b.className = 'growth-bar' + (i%2? ' small':'');
        // set initial scaleY small
        b.style.transform = `scaleY(${baseHeights[i]})`;
        barsWrap.appendChild(b);
      }
      heroBg.appendChild(barsWrap);

      // animate bars to simulate growth trend (looping but subtle)
      try{
        const bars = barsWrap.querySelectorAll('.growth-bar');
        bars.forEach((bar,i)=>{
          const target = Math.min(1, baseHeights[i] + 0.18 + Math.random()*0.12);
          gsap.to(bar, {
            scaleY: target,
            duration: 1.8 + Math.random()*1.2,
            ease: 'power2.inOut',
            repeat: -1,
            yoyo: true,
            delay: i*0.18
          });
          // subtle opacity breathing
          gsap.to(bar, {opacity: 0.9, duration: 1.6, repeat:-1, yoyo:true, ease:'sine.inOut', delay:i*0.16});
        });
      }catch(e){ console.warn('growth bars animation failed', e); }
    })();

  }catch(e){
    console.warn('GSAP not available',e);
  }

  // simple stat counter (non-GSAP fallback)
  function animateCounters(){
    document.querySelectorAll('.num').forEach(el=>{
      const target = +el.getAttribute('data-target') || 0;
      const start = 0; const duration = 1400; const startTs = performance.now();
      function step(ts){
        const t = Math.min(1,(ts-startTs)/duration);
        el.textContent = Math.floor(t*target);
        if(t<1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
    })
  }

  // trigger counters once visible
  const stats = document.getElementById('stats');
  if(stats){
    const io = new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting){ animateCounters(); io.disconnect(); } });
    },{threshold:0.4});
    io.observe(stats);
  }

  // tiny form interaction
  const form = document.querySelector('.contact-form');
  if(form){
    form.addEventListener('submit', (ev)=>{
      ev.preventDefault();
      const btn = form.querySelector('.btn');
      btn.textContent = 'Thank you — we will reach out';
      btn.disabled = true;
      setTimeout(()=>{btn.textContent='Request a demo';btn.disabled=false},3000);
    })
  }
  
  // Animated image gallery / slider
  (function initSlider(){
    const sliderEl = document.querySelector('.slider');
    if(!sliderEl) return;
    const slidesContainer = sliderEl.querySelector('.slides');
    const prevBtn = sliderEl.querySelector('.prev');
    const nextBtn = sliderEl.querySelector('.next');
    const dotsEl = sliderEl.querySelector('.dots');

    // attempt to load up to 5 images from common locations:
    // primary: assets/img/slider/1.jpg .. 5.jpg
    // fallback: assets/img/1.jpg .. 5.jpg and assets/1.jpg .. 5.jpg
    const max = 5; const images = [];
    const candidateBases = [
      'assets/img/slider/',
      'assets/img/',
      'assets/'
    ];
    for(let i=1;i<=max;i++){
      candidateBases.forEach(base=>{
        images.push(`${base}${i}.jpg`);
        images.push(`${base}${i}.png`);
      });
    }

    // create slides for images that successfully load
    let loadedPaths = [];
    let pending = images.length;
    images.forEach(path=>{
      const img = new Image();
      img.src = path;
      img.onload = ()=>{ loadedPaths.push(path); checkDone(); };
      img.onerror = ()=>{ checkDone(); };
    });

    function checkDone(){
      pending--; if(pending>0) return;
      // remove duplicates and keep first up to 5 unique
      const unique = [...new Set(loadedPaths)].slice(0,5);
      if(unique.length===0){ // fallback: gradient slides
        for(let i=0;i<3;i++) createSlide(null,i);
      }else{
        unique.forEach((p,i)=>createSlide(p,i));
      }
      setupAnimation();
    }

    function createSlide(path, idx){
      const s = document.createElement('div');
      s.className = 'slide';
      s.setAttribute('role','img');
      if(path){ s.style.backgroundImage = `url(${path})`; s.setAttribute('aria-label',`Slide ${idx+1}`); }
      else { s.style.background = `linear-gradient(135deg, rgba(${20+idx*10},60,100,0.3), rgba(10,30,60,0.2))`; s.setAttribute('aria-label',`Decorative slide ${idx+1}`); }
      slidesContainer.appendChild(s);
      const dot = document.createElement('button'); dot.setAttribute('aria-label',`Go to slide ${idx+1}`);
      dotsEl.appendChild(dot);
    }

    function setupAnimation(){
      const slides = Array.from(slidesContainer.children);
      const dots = Array.from(dotsEl.children);
      if(slides.length===0) return;
      let current = 0; let tl; let autoplay=true; const interval=4500;

      function show(i){
        slides.forEach((s,idx)=>{
          s.style.zIndex = idx===i?2:1; s.classList.toggle('visible', idx===i);
        });
        dots.forEach((d,idx)=>d.classList.toggle('active', idx===i));
        current = i;
      }

      function next(){ show((current+1)%slides.length); }
      function prev(){ show((current-1+slides.length)%slides.length); }

      // initial
      show(0);

      // GSAP fade transitions
      if(window.gsap){
        slides.forEach(s=>gsap.set(s,{opacity:0}));
        gsap.set(slides[0],{opacity:1});
        function animateTo(i){
          gsap.to(slides,{duration:0.8,opacity:0,stagger:0});
          gsap.to(slides[i],{duration:0.9,opacity:1,ease:'power2.out'});
        }
        // wrap show to include animation
        const origShow = show;
        show = function(i){ origShow(i); animateTo(i); };
      }

      // autoplay
      let playTimer = setInterval(()=>{ if(autoplay) next(); }, interval);
      function resetTimer(){ clearInterval(playTimer); playTimer = setInterval(()=>{ if(autoplay) next(); }, interval); }

      // controls
      nextBtn.addEventListener('click', ()=>{ next(); resetTimer(); });
      prevBtn.addEventListener('click', ()=>{ prev(); resetTimer(); });
      dots.forEach((d,idx)=> d.addEventListener('click', ()=>{ show(idx); resetTimer(); }));

      // pause on hover
      sliderEl.addEventListener('mouseenter', ()=>{ autoplay=false; });
      sliderEl.addEventListener('mouseleave', ()=>{ autoplay=true; });

      // keyboard
      sliderEl.tabIndex = 0;
      sliderEl.addEventListener('keydown', (e)=>{
        if(e.key==='ArrowRight') next(); if(e.key==='ArrowLeft') prev();
      });

      // light parallax on mouse move
      sliderEl.addEventListener('mousemove', (e)=>{
        const r = sliderEl.getBoundingClientRect();
        const cx = (e.clientX - r.left)/r.width - 0.5;
        const cy = (e.clientY - r.top)/r.height - 0.5;
        slides.forEach((s,idx)=>{
          const depth = (idx-current)*6; // small depth per layer
          s.style.transform = `translate3d(${cx*depth}px,${cy*depth}px,0) scale(${1 - Math.abs(cx)*0.02})`;
        });
      });
    }
  })();

  // Achievements animations: animate circular progress and counters when visible
  (function achievementsAnimate(){
    const items = document.querySelectorAll('.achievement');
    if(!items || items.length===0) return;

    function animateItem(item){
      const numEl = item.querySelector('.ach-num');
      const progress = item.querySelector('.ach-svg .progress');
      const target = parseFloat(item.getAttribute('data-target')) || 0;
      const pct = parseFloat(item.getAttribute('data-pct')) || 1;

      // animate number
      gsap.fromTo(numEl, {innerText:0}, {innerText: target, duration:1.6, ease:'power1.out', snap:{innerText:1}, onUpdate:function(){ numEl.textContent = Math.round(this.targets()[0].innerText); }});

      // animate circular progress (stroke-dash)
      if(progress){
        const r = progress.getAttribute('r');
        const circ = 2 * Math.PI * r;
        progress.style.strokeDasharray = circ;
        // from full offset (hidden) to visible amount
        gsap.fromTo(progress, {strokeDashoffset: circ}, {strokeDashoffset: Math.max(0, circ * (1 - pct)), duration:1.6, ease:'power2.out'});
        // also pulse stroke color slightly
        gsap.fromTo(progress, {opacity:0.9}, {opacity:1, duration:1.2, repeat:1, yoyo:true, ease:'sine.inOut'});
      }

      // micro-animations per card
      const animType = item.getAttribute('data-anim');
      runMicroAnimation(item, animType);
    }

    const io = new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          const el = e.target; animateItem(el); io.unobserve(el);
        }
      });
    }, {threshold:0.45});

    items.forEach(it=>{
      // ensure progress circle initial styling
      const p = it.querySelector('.ach-svg .progress');
      if(p){
        const r = p.getAttribute('r');
        const circ = 2 * Math.PI * r;
        p.style.strokeDasharray = circ;
        p.style.strokeDashoffset = circ;
      }
      io.observe(it);
    });
  })();

  // micro animation implementations
  function runMicroAnimation(item, type){
    if(!type) return;
    if(type==='particles'){
      const layer = document.createElement('div'); layer.className='micro-layer'; item.appendChild(layer);
      for(let i=0;i<8;i++){ const p=document.createElement('div'); p.className='micro-particle'; layer.appendChild(p);
        const angle = Math.random()*Math.PI*2; const r = 20 + Math.random()*36;
        gsap.set(p,{x:0,y:0,opacity:1,scale:0.7,background: `hsl(${30+Math.random()*20} 60% ${40 + Math.random()*12}%)`});
        gsap.to(p,{duration:0.9 + Math.random()*0.9, x: Math.cos(angle)*r, y: Math.sin(angle)*r, opacity:0, scale:1.1, ease:'power2.out', delay: i*0.06});
      }
    }else if(type==='ring'){
      const ring = document.createElement('div'); ring.className='micro-layer micro-ring'; item.appendChild(ring);
      gsap.fromTo(ring,{scale:0.6,opacity:0},{scale:1.08,opacity:1,duration:0.9,ease:'power3.out'});
      gsap.to(ring,{scale:1.18,opacity:0,duration:1.2,delay:0.6,ease:'power2.out'});
    }else if(type==='leaf'){
      const layer = document.createElement('div'); layer.className='micro-layer'; item.appendChild(layer);
      for(let i=0;i<5;i++){ const l=document.createElement('div'); l.className='micro-leaf'; layer.appendChild(l);
        gsap.set(l,{x:-10 - i*6, y:-20 - i*6, rotation: -20 + i*6, opacity:0});
        gsap.to(l,{duration:1.2 + i*0.12, x: 6 + i*8, y: 28 + i*8, rotation: 10 + i*4, opacity:1, ease:'power1.out', delay: i*0.08});
        gsap.to(l,{duration:0.8,opacity:0,delay:1.1 + i*0.05});
      }
    }else if(type==='confetti'){
      const layer = document.createElement('div'); layer.className='micro-layer'; item.appendChild(layer);
      for(let i=0;i<12;i++){ const c=document.createElement('div'); c.className='micro-confetti'; layer.appendChild(c);
        gsap.set(c,{x:0,y:0,opacity:1,rotation:Math.random()*360,background: `hsl(${20+Math.random()*25} 60% ${35 + Math.random()*20}%)`});
        gsap.to(c,{duration:1.2 + Math.random()*0.6, x: (Math.random()-0.5)*120, y: -60 - Math.random()*140, rotation: Math.random()*720, opacity:0, ease:'power2.out', delay: Math.random()*0.2});
      }
    }
  }
});
