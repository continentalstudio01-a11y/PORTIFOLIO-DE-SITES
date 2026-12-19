'use strict';
// O portfólio começa vazio; os projetos serão adicionados individualmente.
projects.splice(0);
const stage=$('.stage'),deck=$('#deck'),reel=$('.reel'),grid=$('#grid');
const demo=$('#demo'),quote=$('#quote'),form=$('#quote form'),modeButtons=list('.modes button');
const pause=$('#pause'),total=projects.length,cycle=i=>(i%total+total)%total;
list('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
menuSetup($('.hamburger'),$('#nav'));

function sample(p,quick=false){
 const tools=p.split||p.id==='pele'?p.nav[2]:p.cart?icon('search')+icon('bag'):icon('menu');
 const desc=['velo','forma','mesa','barber','casa'].includes(p.id)?'':'<span class="tiny-desc">'+p.desc+'</span>';
 return `<span class="sample on-cover ${p.split?'split':''}" data-site="${p.id}" aria-hidden="true">
 <span class="visual"><img src="media/${p.id}.webp" alt="" draggable="false" ${quick?'fetchpriority="high"':'loading="lazy" decoding="async"'}></span>
 <span class="top"><span class="logotype">${wordmark(p)}</span>
 <span class="links">${p.nav.slice(0,2).map(s=>'<b>'+s+'</b>').join('')}<b>${p.cart?'Dúvidas':p.split||p.id==='pele'?'Atendimento':p.nav[2]}</b></span>
 <span class="utility">${tools}</span></span>
 <span class="slogan"><span class="mini-tag">${p.eyebrow}</span><span class="display">${headline(p)}</span>${desc}
 <span class="cover-btn">${p.cta}</span></span>
 ${p.id==='casa'?'<span class="search-home"><span>Tipo de imóvel</span><span>Faixa de preço</span><strong>Buscar imóveis</strong></span>':''}
 <span class="mini-bottom"><i></i><i></i><i></i><b>${icon('back')}</b><b>${icon('next')}</b></span></span>`;
}
let current=0,activeModel=-1,paused=!canMove(),visible=false,drag=null,suppress=false,hover=false,keyFocus=false;
const slides=[],thumbs=[],cards=[];
projects.forEach((p,i)=>{
 const slide=document.createElement('button');
 slide.className='slide';slide.tabIndex=-1;slide.hidden=true;
 slide.addEventListener('click',e=>{if(suppress&&e.detail)return;if(current===i)showModel(i);else choose(i)});
 slides.push(slide);deck.append(slide);
 const thumb=document.createElement('button');
 thumb.className='thumb';thumb.setAttribute('aria-label','Mostrar '+p.name+' · '+p.sector);thumb.title=p.name+' · '+p.sector;
 thumb.innerHTML=`<img src="media/thumbs/${p.id}.webp" alt="" loading="lazy" draggable="false">`;
 thumb.onclick=()=>choose(i);reel.append(thumb);thumbs.push(thumb);
 const card=document.createElement('button');
 card.className='grid-item';card.dataset.reveal='';card.setAttribute('aria-label','Abrir '+p.name+' · '+p.sector);
 card.innerHTML=`<span class="project-visual">${sample(p)}</span><span class="grid-name"><span><b>${p.name}</b><small>${p.sector}</small></span><span class="grid-open">${icon('view')}<span>Ver site</span></span></span>`;
 card.onclick=()=>showModel(i);cards.push(card);grid.append(card);
 form.referencia.add(new Option(p.name+' · '+p.sector,p.id));
 p.search=normalizeText([p.name,kindNames[p.kind],p.kind,p.type,p.sector,p.look,p.tags,...p.offers.map(o=>o[0])].join(' '));
});
const film=document.createElement('video');
film.loop=true;film.muted=true;film.playsInline=true;film.setAttribute('aria-hidden','true');film.preload='none';
film.onplaying=()=>film.classList.add('playing');
film.onerror=()=>film.classList.remove('playing');
const timer=$('#pause circle').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:8000,fill:'both'});
timer.pause();
timer.onfinish=()=>choose(current+1);
function sync(){
 if(!total)return;
 const running=!paused&&visible&&!drag&&!document.hidden&&!demo.open&&!quote.open;
 pause.setAttribute('aria-label',paused?'Reproduzir apresentação':'Pausar apresentação');
 pause.title=pause.getAttribute('aria-label');
 if(pause.dataset.mode!==String(paused)){pause.dataset.mode=paused;pause.querySelector('span').innerHTML=icon(paused?'play':'pause')}
 if(running&&!hover&&!keyFocus)timer.play();else timer.pause();
 if(!running){film.pause();return}
 const id=projects[current].id;
 if(film.dataset.project!==id||!film.isConnected){
  film.classList.remove('playing');film.dataset.project=id;
  film.poster='media/'+id+'.webp';film.src='media/projects/'+id+'.mp4';
  slides[current].querySelector('.visual').append(film);
 }
 if(film.paused)film.play().catch(()=>{if(!film.paused)return;film.classList.remove('playing')});
}
function choose(i){
 const idx=cycle(i);
 if(idx!==current){film.pause();film.remove();film.classList.remove('playing')}
 current=idx;
 const p=projects[idx];
 slides.forEach((slide,k)=>{
  const at=cycle(k-idx+total/2)-total/2;
  thumbs[k].setAttribute('aria-pressed',k===idx);
  if(Math.abs(at)>2){slide.hidden=true;return}
  if(!slide.firstChild)slide.innerHTML=sample(projects[k],!at);
  slide.hidden=false;slide.dataset.at=at;slide.tabIndex=at===0?0:-1;
  slide.setAttribute('aria-hidden',at!==0);
  slide.setAttribute('aria-label',(at===0?'Abrir demonstração de ':'Mostrar ')+projects[k].name);
 });
 const active=thumbs[idx];
 const x=active.getBoundingClientRect().left-reel.getBoundingClientRect().left+reel.scrollLeft;
 if(x<reel.scrollLeft+6||x+active.offsetWidth>reel.scrollLeft+reel.clientWidth-6)
  reel.scrollTo({left:x-(reel.clientWidth-active.offsetWidth)/2,behavior:canMove()?'smooth':'instant'});
 $('#title').textContent=p.name;$('#subtitle').textContent=p.id==='loft'?'Móveis e decoração':p.sector;
 $('#open').title='Abrir '+p.name;
 $('.device-demo').setAttribute('aria-label','Testar '+p.name+' no computador ou celular');
 $('.laptop').innerHTML=sample(p);$('.handset').innerHTML=sample(p);
 timer.currentTime=0;sync();
}
$('.prev').onclick=()=>choose(current-1);$('.next').onclick=()=>choose(current+1);
pause.onclick=()=>{paused=!paused;keyFocus=hover=false;sync()};
$('#open').onclick=$('.device-demo').onclick=()=>showModel(current);
reduced.onchange=()=>{paused=!canMove();sync()};
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)hover=false;sync()},{threshold:.12}).observe(stage);
deck.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 const slide=e.target.closest('.slide');if(!slide)return;
 suppress=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId,slide};
 slide.setPointerCapture(e.pointerId);sync();
});
deck.addEventListener('pointermove',e=>{
 if(drag&&drag.id===e.pointerId){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy))suppress=true;
  if(suppress){deck.classList.add('dragging');deck.style.setProperty('--shift',Math.max(-100,Math.min(100,dx*.46))+'px')}
 }else if(e.pointerType==='mouse'&&canMove()){
  if(!hover){hover=true;sync()}
  const box=deck.getBoundingClientRect();
  deck.style.setProperty('--pan-x',(.5-(e.clientX-box.left)/box.width)*1.1+'%');
  deck.style.setProperty('--pan-y',(.5-(e.clientY-box.top)/box.height)*1.1+'%');
 }
});
function finishDrag(e){
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x;drag=null;
 deck.classList.remove('dragging');deck.style.removeProperty('--shift');
 if(e.type==='pointerup'&&suppress&&Math.abs(dx)>Math.min(deck.clientWidth*.115,54))choose(current+(dx<0?1:-1));
 else sync();
}
['pointerup','pointercancel','lostpointercapture'].forEach(type=>deck.addEventListener(type,finishDrag));
deck.addEventListener('pointerleave',()=>{hover=false;sync()});
$('#destaques').addEventListener('focusin',e=>{keyFocus=e.target.matches(':focus-visible');sync()});
$('#destaques').addEventListener('focusout',()=>{keyFocus=false;sync()});
$('#destaques').addEventListener('keydown',e=>{
 if(!['ArrowRight','ArrowLeft'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
 e.preventDefault();choose(current+(e.key==='ArrowRight'?1:-1));
 if(e.target.closest('.slide'))slides[current].focus({preventScroll:true});
 if(e.target.closest('.thumb'))thumbs[current].focus({preventScroll:true});
});
if(total)choose(0);
const search=$('.search input');
let category='all';
function filter(){
 const words=normalizeText(search.value).split(/\s+/);
 let count=0;
 projects.forEach((p,i)=>{
  cards[i].hidden=!(category==='all'||category===p.kind)||!words.every(term=>p.search.includes(term));
  if(!cards[i].hidden)count++;
 });
 $('#amount').textContent=count;$('#found').textContent=count===1?'1 projeto':count+' projetos';
 $('#empty').hidden=!!count;
 list('#filters button').forEach(btn=>btn.setAttribute('aria-pressed',category===btn.dataset.kind));
}
list('#filters button').forEach(btn=>btn.onclick=()=>{category=btn.dataset.kind;filter()});
search.oninput=filter;
$('#empty button').onclick=()=>{category='all';search.value='';filter();search.focus()};
function device(mobile){
 const viewport=$('.viewport');
 if(viewport.classList.contains('phone')===mobile)return;
 const frame=$('#demo iframe'),doc=frame.contentDocument,win=frame.contentWindow;
 let anchor,offset,atEnd=false;
 if(demo.open&&doc?.body&&win.scrollY>0){
  const height=win.innerHeight;
  atEnd=win.scrollY+height>=doc.documentElement.scrollHeight-6;
  const sections=[...doc.querySelectorAll('main > section, footer')];
  anchor=sections.find(section=>section.getBoundingClientRect().bottom>height*.32);
  if(anchor)offset=anchor.getBoundingClientRect().top/height;
 }
 viewport.classList.toggle('phone',mobile);
 if(anchor||atEnd)requestAnimationFrame(()=>{
  if(doc!==frame.contentDocument||!demo.open)return;
  const top=atEnd?doc.documentElement.scrollHeight:win.scrollY+anchor.getBoundingClientRect().top-offset*win.innerHeight;
  win.scrollTo({top:Math.max(0,top),behavior:'instant'});
 });
 modeButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',mobile===(i===1)));
}
modeButtons.forEach((btn,i)=>btn.onclick=()=>device(i===1));
const mobileScreen=matchMedia('(max-width:800px)');
mobileScreen.onchange=()=>device(false);
let baseHash='',historyModal=false;
function showModel(index,fromLink=false){
 activeModel=cycle(index);
 const p=projects[activeModel];
 if(!demo.open){
  device(false);baseHash=fromLink?'':location.hash;historyModal=!fromLink;
  demo.showModal();sync();
  if(!fromLink)history.pushState({model:true},'','#modelo/'+p.id);
 }else history.replaceState(history.state,'','#modelo/'+p.id);
 $('.current strong').textContent=p.name;
 const frame=document.createElement('iframe');
 frame.title='Site demonstrativo de '+p.name;
 frame.src='modelo.html?site='+p.id;
 $('#demo iframe').replaceWith(frame);
}
function closeModel(){
 if(!demo.open)return;
 demo.close();
 if(historyModal&&history.state?.model)history.back();
 else if(location.hash.startsWith('#modelo/'))history.replaceState(null,'',location.pathname+location.search+baseHash);
}
function readLink(){
 const idx=projects.findIndex(p=>'#modelo/'+p.id===location.hash);
 if(idx===-1){if(demo.open)demo.close();return}
 if(!demo.open||idx!==activeModel)showModel(idx,true);
}
window.addEventListener('hashchange',readLink);
$('.switch button').onclick=()=>showModel(activeModel-1);
$('.switch button:last-child').onclick=()=>showModel(activeModel+1);
$('#demo .close').onclick=closeModel;
demo.oncancel=e=>{e.preventDefault();closeModel()};
demo.onclose=()=>{if(demo.open)return;$('#demo iframe').replaceWith(document.createElement('iframe'));activeModel=-1;sync()};
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==$('#demo iframe').contentWindow||!demo.open||quote.open)return;
 if(e.data==='close-demo')closeModel();
});
function setReference(){
 const model=projects.find(p=>p.id===form.referencia.value);
 form.objetivo.selectedIndex=model?.objective??0;
}
form.referencia.onchange=setReference;
function openQuote(model){
 if(model){form.referencia.value=model.id;setReference()}
 form.empresa.setCustomValidity('');
 $('#copy').textContent='Copiar pedido';$('#instruction').textContent='Revise a mensagem no WhatsApp antes de enviar.';
 $('.copiable')?.remove();quote.showModal();sync();
}
list('[data-quote]').forEach(b=>b.onclick=()=>openQuote());
$('#similar').onclick=()=>openQuote(projects[activeModel]);
$('#quote .close').onclick=()=>quote.close();
quote.onclose=sync;
quote.addEventListener('click',e=>{
 if(e.target!==quote)return;const r=quote.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)quote.close();
});
function message(){
 const p=projects.find(p=>p.id===form.referencia.value);
 return ['Olá, Continental! Gostaria de um orçamento para um site.','Minha empresa é '+form.empresa.value.trim()+'.','Objetivo — '+form.objetivo.value,p?'Referência — '+p.name+' ('+p.sector+')':'',form.detalhes.value.trim()].filter(Boolean).join('\n');
}
function valid(){
 form.empresa.setCustomValidity(form.empresa.value.trim()?'':'Informe o nome da empresa.');
 return form.reportValidity();
}
form.oninput=()=>{form.empresa.setCustomValidity('');$('.copiable')?.remove();$('#copy').textContent='Copiar pedido'};
form.onsubmit=e=>{
 e.preventDefault();if(!valid())return;
 window.open('https://wa.me/5588997057623?text='+encodeURIComponent(message()),'_blank','noopener,noreferrer');
 $('#instruction').textContent='Se o WhatsApp não abrir, copie o pedido e envie pelo e-mail abaixo.';
};
$('#copy').onclick=async()=>{
 if(!valid())return;
 try{await navigator.clipboard.writeText(message());$('#copy').textContent='Pedido copiado'}
 catch{
  const field=$('.copiable')||document.createElement('textarea');field.className='copiable';field.readOnly=true;field.value=message();field.rows=6;
  field.setAttribute('aria-label','Texto do pedido');form.append(field);field.select();$('#instruction').textContent='Copie o texto selecionado e envie pelo canal de sua preferência.';
 }
};
readLink();
document.addEventListener('DOMContentLoaded',()=>{
 reveal();
 if(window.Motion&&canMove()){
  const el=$('.device-demo');
  Motion.scroll(Motion.animate(el,{y:[22,-18]},{ease:'linear'}),{target:el,offset:['start end','end start']});
 }
});
