/* Maram Njahi portfolio. No framework: CSS transitions driven by a few observers. */
(()=>{
  const $=(q,c=document)=>c.querySelector(q), $$=(q,c=document)=>[...c.querySelectorAll(q)];
  const reduce=document.documentElement.classList.contains('reduce');
  const fine=matchMedia('(pointer:fine)').matches;

  /* hero: split the name into letters, then play the entrance */
  const h1=$('.hero-name'); let n=0;
  h1.innerHTML=h1.textContent.split(' ').map(w=>'<span class="w">'+[...w].map(c=>'<span class="ch" style="--i:'+(n++)+'">'+c+'</span>').join('')+'</span>').join(' ');
  const go=()=>requestAnimationFrame(()=>document.body.classList.add('loaded'));
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(go); setTimeout(go,matchMedia('(max-width:980px)').matches?300:1500);

  /* typer */
  const t=$('.typer'); const words=JSON.parse(t.dataset.words); let w=0,i=words[0].length,del=true;
  const tick=()=>{if(del){i--; if(i<0){del=false;w=(w+1)%words.length;i=0}} else {i++; if(i>words[w].length){del=true;setTimeout(tick,2200);return}} t.textContent=words[w].slice(0,Math.max(i,0)); setTimeout(tick,del?32:68)}; setTimeout(tick,3000);

  /* clock */
  const clock=()=>$$('.clock').forEach(c=>c.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Tunis'}).format(new Date())); clock(); setInterval(clock,30000);

  /* headings rise word by word */
  $$('.h2, .contact-title').forEach(el=>{let k=0; const parts=[];
    el.childNodes.forEach(nd=>{ if(nd.nodeType===3){ nd.textContent.split(/(\s+)/).forEach(x=>{ if(!x) return; parts.push(/^\s+$/.test(x)?x:'<span class="w"><span style="--i:'+(k++)+'">'+x+'</span></span>'); }); } else { parts.push('<span class="w"><span style="--i:'+(k++)+'">'+nd.outerHTML+'</span></span>'); } });
    el.innerHTML=parts.join(''); el.classList.add('split-w'); });

  /* reveal setup */
  const rv=(el,type,d)=>{el.classList.add('rv','rv-'+type); if(d) el.style.setProperty('--d',d+'s');};
  $$('.reveal').forEach(el=>el.classList.remove('reveal'));
  $$('.index li').forEach((li,k)=>rv(li,'left',k*.08));
  $$('.case').forEach(el=>rv(el,'scale'));
  $$('.case-col, .loop, .film').forEach(el=>rv(el,'up'));
  $$('.case-text > *').forEach((el,k)=>rv(el,'up',Math.min(k,8)*.06));
  $$('.tags').forEach(ul=>$$('li',ul).forEach((li,k)=>rv(li,'pop',k*.05)));
  $$('.split > figure, .split > .term').forEach(el=>rv(el,'up',.15));
  rv($('.about-photo'),'left'); $$('.about .wrap > div:last-child > *').forEach((el,k)=>rv(el,'up',k*.08));
  $$('.work-intro, .stack-intro').forEach(el=>rv(el,'up',.2));
  $$('.stack-row').forEach((el,k)=>rv(el,'left',k*.07)); rv($('.stack-result'),'right',.2);
  $$('.exp-row').forEach((el,k)=>rv(el,k%2?'right':'left',.05));
  $$('.contact-links .btn').forEach((el,k)=>rv(el,'pop',.3+k*.08));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
  $$('.rv, .split-w').forEach(el=>io.observe(el));
  const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');seen.unobserve(e.target)}}),{threshold:.2});
  $$('.about, .contact').forEach(el=>seen.observe(el));

  /* terminals type their lines in */
  const tio=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; $$('p:not(.term-head)',e.target).forEach((p,k)=>setTimeout(()=>p.classList.add('on'),reduce?0:250+k*320)); tio.unobserve(e.target); }),{threshold:.4});
  $$('.term').forEach(el=>tio.observe(el));

  if(!reduce && fine){
    /* tilt on media */
    $$('.film-frame, .media-frame, .term').forEach(el=>{
      el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5; el.style.transform='perspective(1000px) rotateX('+(-y*5)+'deg) rotateY('+(x*6)+'deg)';});
      el.addEventListener('pointerleave',()=>{el.style.transform='';});
    });
    /* magnetic buttons */
    $$('.btn').forEach(b=>{
      b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect(); b.style.translate=((e.clientX-r.left-r.width/2)*.22)+'px '+((e.clientY-r.top-r.height/2)*.35)+'px';});
      b.addEventListener('pointerleave',()=>{b.style.translate='';});
    });
    /* the "Maram" cursor follows yours in the hero, like Figma multiplayer */
    const cur=$('.cursor'), port=$('.hero-portrait'), hero=$('.hero');
    setTimeout(()=>{ cur.style.transition='translate .9s cubic-bezier(.2,.8,.2,1), opacity .4s';
      hero.addEventListener('pointermove',e=>{const r=port.getBoundingClientRect(); const home=cur.offsetLeft, homeY=cur.offsetTop;
        const x=Math.max(-40,Math.min(r.width-60,e.clientX-r.left))-home, y=Math.max(-20,Math.min(r.height-40,e.clientY-r.top))-homeY;
        cur.style.translate=x+'px '+y+'px';});
      hero.addEventListener('pointerleave',()=>{cur.style.translate='0px 0px';});
    },3200);
  }

  /* scroll: progress bar + gentle parallax */
  const bar=$('.progress'), d2=$('.disc2'), ring=$('.ring'), disc=$('.disc'); let ticking=false;
  const onScroll=()=>{ticking=false; const y=scrollY, h=document.documentElement.scrollHeight-innerHeight; bar.style.scale=(h>0?y/h:0)+' 1';
    if(!reduce && y<innerHeight*1.2){ d2.style.translate='0 '+(y*-.18)+'px'; disc.style.translate='-50% calc(-50% + '+(y*.06)+'px)'; ring.style.translate='0 '+(y*.1)+'px'; }};
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true}); onScroll();

  /* stack explorer (same data as the live site) */
  const P={coachmind:['CoachMind AI','#coachmind'],freelance:['Spare-parts app, freelance','#experience'],ige:['Leave management app, IGE','#experience'],farming:['Smart Farming','#smart-farming'],chic:['Chic Circle','#chic-circle'],webhook:['webhook-inbox','#webhook-inbox'],safesql:['safe-sql-mcp','#safe-sql-mcp'],nextwave:['Food price comparison app, Nextwave','#experience']};
  const r=$('.stack-result'), rn=$('.result-name',r), rl=$('.result-list',r);
  $$('.chips button').forEach(b=>b.addEventListener('click',()=>{$$('.chips button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');const ids=b.dataset.p.split(/\s+/).filter(Boolean);rn.textContent=b.querySelector('span').textContent;$('.result-count',r).textContent=ids.length?ids.length+(ids.length>1?' projects':' project'):'On my CV';rl.innerHTML=ids.length?ids.map(id=>'<li><a href="'+P[id][1]+'">'+P[id][0]+'</a></li>').join(''):'<li><a>No public project to show yet</a></li>';
    [rn,rl].forEach(x=>{x.classList.remove('swap');void x.offsetWidth;x.classList.add('swap');});}));

  /* mobile menu */
  const burger=$('.burger'), menu=$('#menu');
  const setMenu=open=>{burger.setAttribute('aria-expanded',String(open));burger.setAttribute('aria-label',open?'Close menu':'Open menu');menu.hidden=!open;document.body.classList.toggle('menu-open',open);if(open)$('a',menu).focus();};
  burger.addEventListener('click',()=>setMenu(burger.getAttribute('aria-expanded')!=='true'));
  $$('a',menu).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);burger.focus();}});
  matchMedia('(min-width:981px)').addEventListener('change',e=>{if(e.matches&&!menu.hidden)setMenu(false);});

  /* active link in the bar */
  const links=$$('.bar-links a'); const secs=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  const nav=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));}}),{rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s=>nav.observe(s));

  /* videos: fetch the poster just before they come into view; the file itself loads on play */
  const posters=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.poster=e.target.dataset.poster;posters.unobserve(e.target)}}),{rootMargin:'800px 0px'});
  $$('video[data-poster]').forEach(v=>posters.observe(v));

  /* CoachMind film: sound toggle, pause out of view */
  const film=$('.film-video');
  if(film){ const sound=$('.film-sound'), label=$('.film-sound-label');
    new IntersectionObserver(([e])=>{ if(e.isIntersecting){const p=film.play(); if(p&&p.catch)p.catch(()=>{film.controls=true;});} else film.pause(); },{threshold:.35}).observe(film);
    sound.addEventListener('click',()=>{const on=film.muted; film.muted=!on; sound.setAttribute('aria-pressed',String(on)); label.textContent=on?'Sound off':'Sound on'; if(film.paused)film.play();});
  }
  $$('video.clip').forEach(v=>new IntersectionObserver(([e])=>{ if(e.isIntersecting){const p=v.play(); if(p&&p.catch)p.catch(()=>{v.controls=true;});} else v.pause(); },{threshold:.3}).observe(v));

  /* YouTube: load the player only on click */
  $$('.yt').forEach(box=>{const btn=$('.yt-play',box); btn.addEventListener('click',()=>{const f=document.createElement('iframe'); f.src='https://www.youtube-nocookie.com/embed/'+box.dataset.yt+'?autoplay=1&rel=0'; f.title='Smart Farming, Bal des Projets 2025'; f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen=true; btn.hidden=true; box.appendChild(f);});});
})();
