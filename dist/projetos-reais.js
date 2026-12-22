(() => {
  'use strict';
  const data=[
    ['alvea','ALVÉA','Odontologia contemporânea','#153739'],
    ['aurea','AUREA','Imobiliária premium','#363c34'],
    ['entre','ENTRE','Casa, decoração e design','#817362'],
    ['brasa','Brasa 011','Hamburgueria premium','#27140d'],
    ['apex','Apex Garage','Automóveis premium','#171a1d'],
    ['elanor','Élanor','Clínica de estética','#a98e77'],
    ['amparo','Amparo','Direito previdenciário','#233329'],
    ['vereda','Vereda Jurídica','Advocacia e consultoria','#344139'],
    ['viva-infancia','Viva Infância','Pediatria','#b2ad8d'],
    ['avelar','Avelar','Advocacia e estratégia','#1c2630']
  ];
  const section=document.getElementById('projetos-reais'),track=section?.querySelector('.real-track');
  if(!track)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),cards=[],mod=(n,m)=>((n%m)+m)%m;
  let visible=false,hover=false,touched=false,focusWithin=false,keyboardPause=false,drag=null,frame=0,last=0,lastScan=0,lastVertical=0;
  let phase=0,stride=0,loop=0,width=0,inset=0,gap=16,cardWidth=0,navOffset=0,lastLoad=0;
  const state=new Map();
  for(const [slug,name,sector,tone] of data){
    const c=document.createElement('article');c.className='real-card is-invisible';c.dataset.slug=slug;c.style.setProperty('--project-tone',tone);
    const preview=document.createElement('div');preview.className='real-preview';preview.setAttribute('aria-hidden','true');
    const placeholder=document.createElement('div');placeholder.className='real-placeholder';
    const strong=document.createElement('strong');strong.textContent=name;const small=document.createElement('small');small.textContent='Preparando a prévia';placeholder.append(strong,small);preview.append(placeholder);
    const meta=document.createElement('div');meta.className='real-card-meta';const labels=document.createElement('div');const h=document.createElement('h3');h.textContent=name;const caption=document.createElement('span');caption.textContent=sector;labels.append(h,caption);
    const a=document.createElement('a');a.className='real-open';a.href='projetos/'+slug+'/index.html';a.target='_blank';a.rel='noopener';a.textContent='Visitar site';a.tabIndex=-1;a.setAttribute('aria-label','Visitar site de '+name);meta.append(labels,a);c.append(preview,meta);track.append(c);cards.push(c);
    state.set(c,{box:preview,link:a,iframe:null,loaded:false,x:0,inside:false,dir:1,doc:null});
  }
  // One persistent browsing context per project. Never remove or recreate an iframe on a loop.
  function mount(c){
    const s=state.get(c);if(s.iframe)return;
    const f=document.createElement('iframe');f.src=s.link.getAttribute('href');f.title='Prévia demonstrativa de '+c.querySelector('h3').textContent;f.tabIndex=-1;f.setAttribute('aria-hidden','true');s.iframe=f;
    f.addEventListener('load',()=>{
      s.loaded=true;s.box.classList.add('loaded');
      try{
        s.doc=f.contentDocument;const st=s.doc.createElement('style');st.textContent='html{scrollbar-width:none!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important}';s.doc.head.append(st);const freeze=s.doc.createElement('style');freeze.textContent='html[data-cm-preview-offscreen] *{animation-play-state:paused!important}';s.doc.head.append(freeze);installPreviewClock(s);setPreviewActive(s,s.inside);
      }catch(_){}
    },{once:true});s.box.append(f);
  }
  // Suspend future per-frame work in offscreen embeds, preserving their DOM and animation state.
  // No patch is applied when a visitor opens a project directly.
  function installPreviewClock(s){
    try{
      const w=s.iframe.contentWindow,raf=w.requestAnimationFrame.bind(w),cancel=w.cancelAnimationFrame.bind(w);
      const queued=new Map();let running=true,next=1073741824;
      const schedule=(id,item)=>{item.native=raf(t=>{if(!running){item.native=null;return;}queued.delete(id);item.cb(t)})};
      w.requestAnimationFrame=cb=>{const id=next++,item={cb,native:null};queued.set(id,item);if(running)schedule(id,item);return id};
      w.cancelAnimationFrame=id=>{const item=queued.get(id);if(!item){cancel(id);return;}if(item.native!==null)cancel(item.native);queued.delete(id)};
      s.clock=on=>{if(running===on)return;running=on;for(const [id,item] of queued){if(on){if(item.native===null)schedule(id,item)}else if(item.native!==null){cancel(item.native);item.native=null}}};
    }catch(_){}
  }
  function setPreviewActive(s,on){
    if(!s.loaded)return;
    try{
      const doc=s.iframe.contentDocument,w=s.iframe.contentWindow;
      doc.documentElement.toggleAttribute('data-cm-preview-offscreen',!on);s.clock?.(on);
      // Only the embedded copy is suspended; the independently opened project is untouched.
      if(w.gsap?.ticker){if(on)w.gsap.ticker.wake();else w.gsap.ticker.sleep();}
    }catch(_){}
  }
  function layout(){
    if(!stride)return;
    for(let i=0;i<cards.length;i++){
      const c=cards[i],s=state.get(c),x=mod(i*stride-phase+inset+stride,loop)-stride;
      s.x=x;c.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
    }
  }
  function scan(now,force=false){
    if(!force&&now-lastScan<140)return;lastScan=now;
    const upcoming=[];
    for(const c of cards){
      const s=state.get(c),inside=visible&&s.x<width+24&&s.x+cardWidth>-24;
      if(s.inside!==inside){s.inside=inside;c.classList.toggle('is-invisible',!inside);s.link.tabIndex=inside?0:-1;setPreviewActive(s,inside);}
      if(!s.iframe&&visible&&s.x<width+stride*.95&&s.x+cardWidth>-stride*.10)upcoming.push(c);
    }
    // Stagger initial loads; visibility only changes painting, not iframe state.
    if(upcoming.length&&(force||now-lastLoad>240)){
      upcoming.sort((a,b)=>Math.abs(state.get(a).x-inset)-Math.abs(state.get(b).x-inset));mount(upcoming[0]);lastLoad=now;
    }
  }
  function measure(){
    const old=stride;width=track.clientWidth;cardWidth=cards[0].offsetWidth;if(!width||!cardWidth)return;
    gap=width<701?12:16;inset=Math.min(52,Math.round(width*.035));stride=cardWidth+gap;loop=stride*cards.length;
    if(old)phase=mod(phase/old*stride,loop);
    track.style.height=(cards[0].offsetHeight+34)+'px';
    cards.forEach(c=>state.get(c).box.style.setProperty('--preview-scale',state.get(c).box.clientWidth/1280));
    layout();scan(performance.now(),true);start();
  }
  // Vertical playback reverses at the bottom rather than jumping to the top.
  function vertical(now,dt){
    if(now-lastVertical<42)return;const elapsed=Math.min(.12,(now-lastVertical)/1000);lastVertical=now;
    const list=cards.filter(c=>state.get(c).inside&&state.get(c).loaded);
    const c=list.sort((a,b)=>Math.abs(state.get(a).x+cardWidth/2-width/2)-Math.abs(state.get(b).x+cardWidth/2-width/2))[0];
    if(!c)return;
    const s=state.get(c);
    try{
      const doc=s.iframe.contentDocument,w=s.iframe.contentWindow,max=Math.max(0,doc.documentElement.scrollHeight-w.innerHeight);
      if(max<5)return;
      if(w.scrollY>=max-2)s.dir=-1;
      else if(w.scrollY<=2)s.dir=1;
      w.scrollTo({top:Math.max(0,Math.min(max,w.scrollY+s.dir*90*elapsed)),behavior:'instant'});
    }catch(_){}
  }
  function paused(){return hover||touched||focusWithin||keyboardPause||drag||reduced.matches;}
  function tick(now){
    frame=0;if(!visible||document.hidden||!stride)return;
    const dt=last?Math.min((now-last)/1000,.06):0;last=now;
    if(Math.abs(navOffset)>.3&&!drag){
      const change=navOffset*Math.min(1,dt*8);phase=mod(phase+change,loop);navOffset-=change;layout();
    }else if(!paused()){
      navOffset=0;phase=mod(phase+dt*(width<701?32:38),loop);layout();vertical(now,dt);
    }else lastVertical=now;
    scan(now);frame=requestAnimationFrame(tick);
  }
  function start(){if(!frame&&visible&&!document.hidden&&stride){last=0;lastVertical=performance.now();frame=requestAnimationFrame(tick)}}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  new ResizeObserver(measure).observe(track);
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;track.classList.toggle('out-of-view',!visible);
    if(visible){measure();start()}else{stop();scan(performance.now(),true)}
  },{rootMargin:'120px 0px',threshold:0}).observe(section);
  function move(dir){
    if(!stride)return;
    if(reduced.matches){phase=mod(phase+dir*stride,loop);layout();scan(performance.now(),true)}
    else{navOffset+=dir*stride;start()}
  }
  section.querySelector('[data-real-prev]')?.addEventListener('click',()=>move(-1));
  section.querySelector('[data-real-next]')?.addEventListener('click',()=>move(1));
  track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')hover=true;});
  track.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')hover=false;});
  track.addEventListener('focusin',e=>{focusWithin=e.target.matches(':focus-visible')});
  track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget))focusWithin=false;});
  track.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')touched=true;
    if(e.button!==0||e.target.closest('a,button'))return;
    drag={x:e.clientX,y:e.clientY,phase,id:e.pointerId,active:false};navOffset=0;
  });
  track.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active){
      if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>7){drag=null;return;}
      if(Math.abs(dx)<6)return;
      drag.active=true;track.setPointerCapture(e.pointerId);track.classList.add('is-dragging');
    }
    phase=mod(drag.phase-dx,loop);layout();scan(performance.now());e.preventDefault();
  });
  function end(e){if(e.pointerType==='touch')touched=false;if(drag&&drag.id===e.pointerId){drag=null;track.classList.remove('is-dragging')}start()}
  window.addEventListener('pointerup',end,{passive:true});window.addEventListener('pointercancel',end,{passive:true});
  track.addEventListener('lostpointercapture',end);
  track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}else if(e.code==='Space'&&e.target===track){e.preventDefault();keyboardPause=!keyboardPause}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
  window.addEventListener('blur',()=>{touched=false;drag=null;hover=false;track.classList.remove('is-dragging')});
  reduced.addEventListener('change',start);
  measure();
})();
