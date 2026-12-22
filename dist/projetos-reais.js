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
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),cards=[],active=new Set(),pending=new Map();
  let inView=false,paused=false,drag=null,hovered=false,focused=false,manualUntil=0,timer=0,scrollTimer=0;
  function card(p,cloned=false){
    const [slug,name,sector,tone]=p,article=document.createElement('article');
    article.className='real-card';article.dataset.slug=slug;article.style.setProperty('--project-tone',tone);
    if(cloned)article.setAttribute('aria-hidden','true');
    const preview=document.createElement('div');preview.className='real-preview';preview.setAttribute('aria-hidden','true');
    const placeholder=document.createElement('div');placeholder.className='real-placeholder';
    const strong=document.createElement('strong');strong.textContent=name;const small=document.createElement('small');small.textContent='Preparando a prévia';placeholder.append(strong,small);preview.append(placeholder);
    const meta=document.createElement('div');meta.className='real-card-meta';const labels=document.createElement('div');const h=document.createElement('h3');h.textContent=name;const caption=document.createElement('span');caption.textContent=sector;labels.append(h,caption);const a=document.createElement('a');a.className='real-open';a.href='projetos/'+slug+'/index.html';a.target='_blank';a.rel='noopener';a.textContent='Visitar site';a.setAttribute('aria-label','Visitar site de '+name);if(cloned)a.tabIndex=-1;meta.append(labels,a);article.append(preview,meta);track.append(article);cards.push(article);
    return article;
  }
  data.forEach(p=>card(p));const clones=data.slice(0,3).map(p=>card(p,true));
  const resize=new ResizeObserver(entries=>entries.forEach(({target})=>target.style.setProperty('--preview-scale',target.clientWidth/1280)));
  cards.forEach(c=>resize.observe(c.querySelector('.real-preview')));
  function mount(c){
    if(c.querySelector('iframe')||!inView)return;
    const box=c.querySelector('.real-preview'),f=document.createElement('iframe');
    f.src='projetos/'+c.dataset.slug+'/index.html';f.title='Prévia demonstrativa de '+c.querySelector('h3').textContent;f.tabIndex=-1;f.setAttribute('aria-hidden','true');
    f.addEventListener('load',()=>{box.classList.add('loaded')},{once:true});box.append(f);active.add(c);
  }
  function remove(c){clearTimeout(pending.get(c));pending.delete(c);c.querySelector('iframe')?.remove();c.querySelector('.real-preview').classList.remove('loaded');active.delete(c)}
  const frameObs=new IntersectionObserver(entries=>entries.forEach(e=>{
    const c=e.target;if(e.isIntersecting){clearTimeout(pending.get(c));pending.delete(c);mount(c)}
    else if(active.has(c)){clearTimeout(pending.get(c));pending.set(c,setTimeout(()=>remove(c),900))}
  }),{root:track,rootMargin:'0px 100px',threshold:.05});
  const sectionObs=new IntersectionObserver(([e])=>{
    inView=e.isIntersecting;
    if(inView){cards.forEach(c=>frameObs.observe(c));refreshVisible()}
    else{cards.forEach(c=>{frameObs.unobserve(c);remove(c)})}
  },{rootMargin:'180px 0px',threshold:0});sectionObs.observe(section);
  function refreshVisible(){if(!inView)return;const t=track.getBoundingClientRect();cards.forEach(c=>{const r=c.getBoundingClientRect();if(r.right>t.left-100&&r.left<t.right+100)mount(c)})}
  function startOffset(){return cards[0].offsetLeft-track.offsetLeft}
  function loopLimit(){return clones[0].offsetLeft-cards[0].offsetLeft}
  function step(){return cards[1].offsetLeft-cards[0].offsetLeft}
  function move(dir,manual=true){if(manual)manualUntil=Date.now()+12000;let n=track.scrollLeft+dir*step();if(n<0){track.scrollLeft=loopLimit();n=loopLimit()-step()}track.scrollTo({left:n,behavior:reduced.matches?'instant':'smooth'})}
  track.addEventListener('scroll',()=>{
    clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{const limit=loopLimit();if(limit>0&&track.scrollLeft>=limit-3){track.scrollLeft-=limit;refreshVisible()}},100)
  },{passive:true});
  section.querySelector('[data-real-prev]').onclick=()=>move(-1);
  section.querySelector('[data-real-next]').onclick=()=>move(1);
  const pause=section.querySelector('[data-real-pause]');pause.onclick=()=>{paused=!paused;pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Retomar carrossel':'Pausar carrossel');pause.setAttribute('aria-pressed',String(paused))};
  track.addEventListener('pointerenter',()=>hovered=true);track.addEventListener('pointerleave',()=>hovered=false);track.addEventListener('focusin',()=>focused=true);track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget))focused=false});
  track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.target.closest('a,button'))return;drag={x:e.clientX,left:track.scrollLeft,id:e.pointerId};track.classList.add('is-dragging');track.setPointerCapture(e.pointerId);manualUntil=Date.now()+12000});
  track.addEventListener('pointermove',e=>{if(drag)track.scrollLeft=drag.left-(e.clientX-drag.x)});
  function end(){drag=null;track.classList.remove('is-dragging')}
  track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);
  track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});
  track.addEventListener('touchstart',()=>manualUntil=Date.now()+12000,{passive:true});
  setInterval(()=>{if(!inView||document.hidden||reduced.matches||paused||hovered||focused||drag||Date.now()<manualUntil)return;move(1,false)},4600);
  // One central/hovered live microsite scrolls vertically, showing its actual sections.
  setInterval(()=>{
    if(!inView||document.hidden||reduced.matches||paused||drag||focused)return;
    const r=track.getBoundingClientRect(),center=(r.left+r.right)/2;
    const visible=[...active].filter(c=>c.getBoundingClientRect().right>r.left&&c.getBoundingClientRect().left<r.right);
    const c=visible.find(c=>c.matches(':hover'))||visible.sort((a,b)=>Math.abs((a.getBoundingClientRect().left+a.getBoundingClientRect().right)/2-center)-Math.abs((b.getBoundingClientRect().left+b.getBoundingClientRect().right)/2-center))[0];
    const f=c?.querySelector('iframe');try{const w=f.contentWindow,doc=f.contentDocument,max=doc.documentElement.scrollHeight-w.innerHeight;if(max>0){w.scrollTo({top:w.scrollY>=max-60?0:Math.min(max,w.scrollY+Math.round(w.innerHeight*.59)),behavior:'smooth'})}}catch(_){}
  },2500);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cards.forEach(remove)}else refreshVisible()});
})();
