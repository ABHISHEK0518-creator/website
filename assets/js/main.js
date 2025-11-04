// Enhanced interactive behaviors and GSAP animations
document.addEventListener('DOMContentLoaded', () => {
  // set year
  const y = new Date().getFullYear();
  document.getElementById('year').textContent = y;

  // Create particle background
  createParticles();

  // Add smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if(target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // animate hero elements with advanced effects
  try{
    gsap.registerPlugin(ScrollTrigger);
    const tl = gsap.timeline();
    tl.from('.hero-title',{y:50,opacity:0,duration:1.2,ease:'power4.out',scale:0.9})
      .from('.hero-sub',{y:30,opacity:0,duration:1},'-=0.8')
      .from('.cta.primary',{scale:0.8,opacity:0,duration:0.8,ease:'back.out(2)'},'-=0.6')
      .from('.cta.ghost',{scale:0.8,opacity:0,duration:0.8,ease:'back.out(2)'},'-=0.7')
      .from('.hero-image',{y:40,opacity:0,duration:1.2,scale:0.95,rotation:5},'-=1');

    // Parallax effect for hero background
    gsap.to('.hero-bg',{
      yPercent:30,
      ease:'none',
      scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}
    });

    // feature cards entrance with stagger and rotation
    gsap.from('.card',{
      y: 60, opacity:0, duration:1, rotation:5, scale:0.9,
      stagger:0.2,
      ease:'power3.out',
      scrollTrigger:{trigger:'.features', start:'top 80%'}
    });

    // Product cards with 3D effect
    gsap.utils.toArray('.product-card').forEach((p,i)=>{
      gsap.from(p,{
        y:50,opacity:0,rotationX:45,duration:1,delay:i*0.15,
        scrollTrigger:{trigger:p,start:'top 85%'}
      })
    });

    // Stats reveal with scale
    gsap.from('.stat',{
      scale:0.5,opacity:0,duration:0.8,stagger:0.15,ease:'back.out(2)',
      scrollTrigger:{trigger:'.stats',start:'top 75%'}
    });

    // Section titles
    gsap.utils.toArray('h2').forEach(h2=>{
      gsap.from(h2,{
        opacity:0,y:30,duration:1,
        scrollTrigger:{trigger:h2,start:'top 85%'}
      })
    });

    // Add mouse parallax effect
    document.addEventListener('mousemove',(e)=>{
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      gsap.to('.hero-image',{x:x,y:y,duration:0.5,ease:'power2.out'});
      gsap.to('.card',{x:x*0.5,y:y*0.5,duration:0.8,ease:'power2.out',stagger:0.05});
    });

  }catch(e){
    console.warn('GSAP not available',e);
  }

  // simple stat counter (non-GSAP fallback)
  function animateCounters(){
    document.querySelectorAll('.num').forEach(el=>{
      const target = +el.getAttribute('data-target') || 0;
      const start = 0; const duration = 2000; const startTs = performance.now();
      function step(ts){
        const t = Math.min(1,(ts-startTs)/duration);
        const easeOut = 1 - Math.pow(1 - t, 3); // cubic ease out
        const current = Math.floor(easeOut*target);
        // Format large numbers with commas
        el.textContent = current.toLocaleString();
        if(t<1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString();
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

  // Create floating particles
  function createParticles(){
    const hero = document.querySelector('.hero');
    if(!hero) return;
    const particleCount = 50;
    for(let i=0;i<particleCount;i++){
      const particle = document.createElement('div');
      particle.className = 'particle';
      const size = Math.random()*4+1;
      const left = Math.random()*100;
      const delay = Math.random()*5;
      const duration = Math.random()*10+5;
      const colors = ['rgba(0,217,255,0.8)','rgba(124,58,237,0.6)','rgba(0,150,255,0.7)'];
      const color = colors[Math.floor(Math.random()*colors.length)];
      
      particle.style.cssText = `
        position:absolute;
        width:${size}px;
        height:${size}px;
        background:radial-gradient(circle,${color},transparent);
        border-radius:50%;
        left:${left}%;
        top:${Math.random()*100}%;
        animation:float ${duration}s ease-in-out infinite;
        animation-delay:${delay}s;
        pointer-events:none;
        opacity:${Math.random()*0.5+0.2};
        z-index:1;
      `;
      hero.appendChild(particle);
    }
  }

  // Create rain with water droplets and thunder/lightning
  function createRainThunderBackground(){
    const canvas = document.createElement('canvas');
    canvas.id = 'rain-bg';
    canvas.style.cssText = `
      position:fixed;
      top:0;
      left:0;
      width:100%;
      height:100%;
      z-index:0;
      pointer-events:none;
    `;
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    
    const raindrops = [];
    const splashes = [];
    let lightning = {active:false, opacity:0, x:0, branches:[]};
    let thunderTimer = 0;
    let thunderInterval = 100 + Math.random()*150;
    let consecutiveStrikes = 0;

    class Raindrop{
      constructor(){
        this.reset();
      }

      reset(){
        this.x = Math.random()*w;
        this.y = -20;
        this.speed = Math.random()*8+5;
        this.length = Math.random()*20+10;
        this.opacity = Math.random()*0.5+0.3;
      }

      draw(){
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, this.y+this.length);
        ctx.strokeStyle = `rgba(100,180,255,${this.opacity})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        this.y += this.speed;

        if(this.y > h){
          // Create splash
          splashes.push(new Splash(this.x, h-10));
          this.reset();
        }
      }
    }

    class Splash{
      constructor(x, y){
        this.x = x;
        this.y = y;
        this.radius = 2;
        this.maxRadius = 15;
        this.opacity = 0.6;
        this.done = false;
      }

      draw(){
        if(this.done) return;

        this.radius += 1.5;
        this.opacity -= 0.05;

        if(this.radius >= this.maxRadius || this.opacity <= 0){
          this.done = true;
          return;
        }

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
        ctx.strokeStyle = `rgba(150,200,255,${this.opacity})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner ripple
        if(this.radius > 5){
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.radius-5, 0, Math.PI*2);
          ctx.strokeStyle = `rgba(180,220,255,${this.opacity*0.5})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    class Lightning{
      static create(){
        lightning.active = true;
        lightning.opacity = 1;
        lightning.x = Math.random()*w;
        lightning.branches = [];

        // Main bolt - longer and more dramatic
        let x = lightning.x;
        let y = 0;
        const mainBolt = [{x, y}];

        while(y < h*0.6){
          y += Math.random()*40+25;
          x += (Math.random()-0.5)*100;
          mainBolt.push({x, y});

          // More branches for dramatic effect
          if(Math.random() > 0.6){
            const branch = [{x, y}];
            let bx = x;
            let by = y;
            const branchLength = Math.random()*6+4;
            for(let i=0; i<branchLength; i++){
              by += Math.random()*20+12;
              bx += (Math.random()-0.5)*50;
              branch.push({bx, by});
            }
            lightning.branches.push(branch);
          }
        }
        lightning.branches.unshift(mainBolt);

        // Create body rumble effect
        document.body.style.animation = 'thunder-shake 0.1s';
        setTimeout(()=> document.body.style.animation = '', 100);
      }

      static draw(){
        if(!lightning.active) return;

        lightning.opacity -= 0.1;
        if(lightning.opacity <= 0){
          lightning.active = false;
          // Reset background when lightning ends
          document.body.style.background = 'linear-gradient(135deg,#e0f2fe 0%,#bae6fd 50%,#7dd3fc 100%)';
          return;
        }

        // Flash the entire page background when lightning strikes
        const flashIntensity = lightning.opacity * 0.3;
        document.body.style.background = `linear-gradient(135deg,
          rgb(${224 + flashIntensity * 100}, ${242 + flashIntensity * 40}, ${254}) 0%,
          rgb(${186 + flashIntensity * 180}, ${230 + flashIntensity * 60}, ${253}) 50%,
          rgb(${125 + flashIntensity * 255}, ${211 + flashIntensity * 110}, ${252}) 100%)`;

        // Intense white flash effect on canvas
        ctx.fillStyle = `rgba(255,255,255,${lightning.opacity*0.5})`;
        ctx.fillRect(0,0,w,h);

        // Draw lightning bolts - pure white for visibility
        lightning.branches.forEach(branch=>{
          // Outer glow - white
          ctx.beginPath();
          ctx.moveTo(branch[0].x, branch[0].y);
          for(let i=1; i<branch.length; i++){
            ctx.lineTo(branch[i].x, branch[i].y);
          }
          ctx.strokeStyle = `rgba(255,255,255,${lightning.opacity*0.5})`;
          ctx.lineWidth = 14;
          ctx.stroke();

          // Mid glow - bright white
          ctx.strokeStyle = `rgba(255,255,255,${lightning.opacity*0.8})`;
          ctx.lineWidth = 7;
          ctx.stroke();

          // Core bolt - pure white
          ctx.strokeStyle = `rgba(255,255,255,${lightning.opacity})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        });
      }
    }

    // Create raindrops
    for(let i=0; i<150; i++){
      const drop = new Raindrop();
      drop.y = Math.random()*h; // Spread initial positions
      raindrops.push(drop);
    }

    // Animation loop
    function animate(){
      ctx.clearRect(0,0,w,h);

      // Thunder timing - more frequent
      thunderTimer++;
      if(thunderTimer > thunderInterval && !lightning.active){
        if(Math.random() > 0.5){
          Lightning.create();
          consecutiveStrikes++;
          
          // Sometimes multiple strikes in quick succession
          if(consecutiveStrikes > 2){
            thunderInterval = 150 + Math.random()*200;
            consecutiveStrikes = 0;
          } else {
            thunderInterval = 30 + Math.random()*50;
          }
        }
        thunderTimer = 0;
      }

      // Draw lightning
      Lightning.draw();

      // Draw rain
      raindrops.forEach(drop => drop.draw());

      // Draw splashes
      for(let i=splashes.length-1; i>=0; i--){
        splashes[i].draw();
        if(splashes[i].done){
          splashes.splice(i, 1);
        }
      }

      requestAnimationFrame(animate);
    }
    animate();

    // Resize handler
    window.addEventListener('resize',()=>{
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });
  }

  createRainThunderBackground();

  // Interactive cursor effect (subtle)
  const cursorGlow = document.createElement('div');
  cursorGlow.className = 'cursor-glow';
  cursorGlow.style.cssText = `
    position:fixed;
    width:150px;
    height:150px;
    background:radial-gradient(circle,rgba(0,150,255,0.05),transparent 70%);
    border-radius:50%;
    pointer-events:none;
    transform:translate(-50%,-50%);
    z-index:9999;
    transition:opacity 0.3s ease;
    opacity:0;
  `;
  document.body.appendChild(cursorGlow);

  document.addEventListener('mousemove',(e)=>{
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
    cursorGlow.style.opacity = '0.5';
  });

  document.addEventListener('mouseleave',()=>{
    cursorGlow.style.opacity = '0';
  });
});
