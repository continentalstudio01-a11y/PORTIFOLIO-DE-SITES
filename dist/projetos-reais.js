(() => {
  'use strict';
  const data=[
    ['bento-pet','Bento & Cia.','Pet shop premium','#294733'],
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
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), cards=[], mod=(n,m)=>((n%m)+m)%m;
  let visible=false, hover=false, touched=false, focused=false, keyboardPause=false, drag=null, frame=0,last=0;
  let phase=0,stride=0,loop=0,width=0,inset=0,cardWidth=0,navOffset=0;
  for(const [slug,name,sector,tone] of data){
    const card=document.createElement('article');card.className='real-card is-invisible';card.style.setProperty('--project-tone',tone);
    const box=document.createElement('div');box.className='real-preview';box.setAttribute('aria-hidden','true');
    const img=document.createElement('img');img.className='real-image';img.alt='';img.decoding='async';img.draggable=false;img.width=720;img.height=1485;box.append(img);
    const meta=document.createElement('div');meta.className='real-card-meta';const labels=document.createElement('div');
    const h=document.createElement('h3');h.textContent=name;const caption=document.createElement('span');caption.textContent=sector;labels.append(h,caption);
    const link=document.createElement('a');link.className='real-open';link.href='projetos/'+slug+'/index.html';link.target='_blank';link.rel='noopener';link.textContent='Visitar site';link.tabIndex=-1;link.setAttribute('aria-label','Visitar site de '+name);meta.append(labels,link);card.append(box,meta);track.append(card);
    const item={card,box,img,link,slug,x:0,inside:false,loaded:false};cards.push(item);
    img.addEventListener('load',()=>{item.loaded=true;box.classList.add('loaded');panDistance(item)},{once:true});
  }
  function panDistance(s){if(s.loaded&&s.img.naturalWidth)s.box.style.setProperty('--pan-distance',Math.min(0,s.box.clientHeight-s.box.clientWidth*s.img.naturalHeight/s.img.naturalWidth)+'px');}
  function load(s){if(!s.img.hasAttribute('src'))s.img.src='media/previews/'+s.slug+'.webp';}
  function layout(){
    if(!stride)return;
    for(let i=0;i<cards.length;i++){
      const s=cards[i],x=mod(i*stride-phase+inset+stride,loop)-stride;
      const inside=visible&&x<width+20&&x+cardWidth>-20;
      if(inside||s.inside)s.card.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
      if(s.inside!==inside){s.inside=inside;s.card.classList.toggle('is-invisible',!inside);s.link.tabIndex=inside?0:-1;}
      if(visible&&x<width+stride&&x+cardWidth>-stride)load(s);
    }
  }
  function measure(){
    const old=stride;width=track.clientWidth;cardWidth=cards[0].card.offsetWidth;if(!width||!cardWidth)return;
    inset=Math.min(52,Math.round(width*.035));stride=cardWidth+(width<701?12:16);loop=stride*cards.length;
    if(old)phase=mod(phase/old*stride,loop);
    track.style.height=(cards[0].card.offsetHeight+34)+'px';
    cards.forEach(panDistance);layout();sync();
  }
  function paused(){return hover||touched||focused||keyboardPause||!!drag||reduced.matches;}
  function sync(){
    const active=visible&&!document.hidden&&!paused();
    track.classList.toggle('is-playing',active);
    if(visible&&!document.hidden&&stride&&(active||Math.abs(navOffset)>.3)){if(!frame){last=0;frame=requestAnimationFrame(tick);}}
    else{if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  }
  function tick(now){
    frame=0;if(!visible||document.hidden||!stride){sync();return;}
    const dt=last?Math.min((now-last)/1000,.05):0;last=now;
    if(Math.abs(navOffset)>.3&&!drag){const change=navOffset*Math.min(1,dt*9);phase=mod(phase+change,loop);navOffset-=change;layout();}
    else if(!paused()){navOffset=0;phase=mod(phase+dt*(width<701?32:38),loop);layout();}
    if(!paused()||Math.abs(navOffset)>.3)frame=requestAnimationFrame(tick);else sync();
  }
  new ResizeObserver(measure).observe(track);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)measure();else{layout();sync();}},{rootMargin:'100px 0px',threshold:0}).observe(track);
  function move(dir){if(!stride)return;if(reduced.matches){phase=mod(phase+dir*stride,loop);layout();}else{navOffset+=dir*stride;sync();}}
  section.querySelector('[data-real-prev]')?.addEventListener('click',()=>move(-1));
  section.querySelector('[data-real-next]')?.addEventListener('click',()=>move(1));
  track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen'){hover=true;sync();}});
  track.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen'){hover=false;sync();}});
  track.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible');sync();});
  track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget)){focused=false;sync();}});
  track.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')touched=true;
    if(e.button===0&&!e.target.closest('a,button')){drag={x:e.clientX,y:e.clientY,phase,id:e.pointerId,active:false};navOffset=0;}sync();
  });
  track.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>7){drag=null;sync();return;}if(Math.abs(dx)<6)return;drag.active=true;track.setPointerCapture(e.pointerId);track.classList.add('is-dragging');}
    phase=mod(drag.phase-dx,loop);layout();e.preventDefault();
  });
  function end(e){if(e.pointerType==='touch')touched=false;if(drag&&drag.id===e.pointerId){drag=null;track.classList.remove('is-dragging');}sync();}
  window.addEventListener('pointerup',end,{passive:true});window.addEventListener('pointercancel',end,{passive:true});track.addEventListener('lostpointercapture',end);
  track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}else if(e.code==='Space'&&e.target===track){e.preventDefault();keyboardPause=!keyboardPause;sync();}});
  document.addEventListener('visibilitychange',sync);window.addEventListener('blur',()=>{touched=false;drag=null;hover=false;track.classList.remove('is-dragging');sync();});reduced.addEventListener('change',sync);measure();
})();
