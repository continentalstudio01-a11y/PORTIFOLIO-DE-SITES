'use strict';
document.documentElement.classList.add('js');
const previewMode=new URLSearchParams(location.search).has('preview');if(previewMode)document.documentElement.classList.add('preview');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.classList.toggle('shown',e.isIntersecting);e.target.classList.toggle('in-view',e.isIntersecting)}),{threshold:.12});
$$('.reveal,.ribbon,.hero-visual').forEach(e=>observer.observe(e));
const hero=$('.hero-visual');
hero.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();hero.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*18+'px');hero.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*12+'px')});
hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px')});
const ribbon=$('.ribbon');ribbon.addEventListener('pointerdown',()=>ribbon.classList.add('paused'),{passive:true});['pointerup','pointercancel','pointerleave'].forEach(e=>ribbon.addEventListener(e,()=>ribbon.classList.remove('paused'),{passive:true}));
const menu=$('.menu');menu.addEventListener('click',()=>{const on=$('#nav').classList.toggle('open');menu.setAttribute('aria-expanded',on)});$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');menu.setAttribute('aria-expanded','false')}));
const items=[
{id:'food',name:'Bento Nutri — Adultos',category:'alimentacao',kind:'Cães · 1 kg',price:69.90,img:'food.webp'},
{id:'bowl',name:'Comedouro Terra',category:'acessorios',kind:'Cerâmica · 500 ml',price:59.90,img:'bowl.webp'},
{id:'leash',name:'Kit Passeio Bosque',category:'acessorios',kind:'Guia e peitoral · M',price:89.90,img:'leash.webp'},
{id:'toy',name:'Dupla de brinquedos',category:'diversao',kind:'Borracha natural · 2 peças',price:39.90,img:'toy.webp'}
];
const money=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const view=$('#products'),track=$('.product-track'),search=$('#search');let category='todos',query='',filtered=[],phase=0,stride=0,loop=0,frame=0,last=0,visible=false,hover=false,touch=false,drag=null,nav=0,focus=false;
const mod=(n,m)=>((n%m)+m)%m;
function cards(data,clone=false){return data.map(p=>'<article class="product"'+(clone?' aria-hidden="true"':'')+'><div class="product-image"><img src="media/'+p.img+'" alt="'+p.name+'" width="600" height="600" loading="lazy" decoding="async" draggable="false"></div><div class="product-info"><small>'+p.kind+'</small><h3>'+p.name+'</h3><div class="product-bottom"><span class="product-price">'+money(p.price)+'</span><button class="add" data-add="'+p.id+'" '+(clone?'tabindex="-1"':'')+' aria-label="Adicionar '+p.name+' à sacola">+</button></div></div></article>').join('')}
function measure(){const a=track.querySelector('.product');if(!a){loop=0;view.classList.add('no-loop');return}const old=loop;stride=a.offsetWidth+parseFloat(getComputedStyle(track).gap);loop=stride*filtered.length;view.classList.toggle('no-loop',!canLoop());if(!canLoop())phase=nav=0;else if(old)phase=mod(phase,loop);track.style.transform='translate3d('+(-phase)+'px,0,0)';sync()}
function render(){filtered=items.filter(p=>(category==='todos'||p.category===category)&&((p.name+' '+p.kind).toLowerCase().includes(query)));phase=nav=0;track.innerHTML=cards(filtered)+(filtered.length>1?cards(filtered,true):'');$('.empty').hidden=filtered.length>0;view.hidden=!filtered.length;measure();sync()}
function canLoop(){return filtered.length>1&&loop>view.clientWidth+1}
function sync(){let run=!previewMode&&visible&&!document.hidden&&!reduced.matches&&canLoop()&&(!hover&&!touch&&!drag&&!focus||Math.abs(nav)>1);if(run&&!frame){last=0;frame=requestAnimationFrame(tick)}else if(!run&&frame){cancelAnimationFrame(frame);frame=0}}
function paint(){if(loop)phase=mod(phase,loop);track.style.transform='translate3d('+(-phase)+'px,0,0)'}
function tick(now){frame=0;const dt=last?Math.min(.04,(now-last)/1000):0;last=now;if(Math.abs(nav)>1){const step=nav*Math.min(1,dt*8);phase+=step;nav-=step}else if(!hover&&!touch&&!drag&&!focus){nav=0;phase+=dt*25}paint();sync()}
function advance(dir){if(!canLoop())return;if(reduced.matches){phase+=dir*stride;paint()}else{nav+=dir*stride;sync()}}
$('[data-prev]').addEventListener('click',()=>advance(-1));$('[data-next]').addEventListener('click',()=>advance(1));
view.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync()}});view.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;sync()}});
view.addEventListener('focusin',e=>{focus=e.target.matches(':focus-visible');sync()});view.addEventListener('focusout',e=>{if(!view.contains(e.relatedTarget)){focus=false;sync()}});
view.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch=true;if(canLoop()&&!e.target.closest('button'))drag={x:e.clientX,y:e.clientY,phase,active:false,id:e.pointerId};sync()},{passive:true});
view.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.active){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){drag=null;sync();return}if(Math.abs(dx)<7)return;drag.active=true;view.setPointerCapture(e.pointerId)}phase=drag.phase-dx;paint();e.preventDefault()});
function end(e){if(e.pointerType==='touch')touch=false;drag=null;sync()}
window.addEventListener('pointerup',end,{passive:true});window.addEventListener('pointercancel',end,{passive:true});view.addEventListener('lostpointercapture',end);new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.05}).observe(view);new ResizeObserver(measure).observe(view);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
$$('.filter').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;$$('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});render()}));
$('[data-search]').addEventListener('click',()=>{$('.searchbox').hidden=false;$('#colecao').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});search.focus({preventScroll:true})});search.addEventListener('input',()=>{query=search.value.trim().toLowerCase();render()});
const cart=$('#cart'),cartItems=$('#cart-items'),bag={};let timer;
function update(){let total=0,count=0;cartItems.innerHTML=Object.entries(bag).map(([id,n])=>{const p=items.find(p=>p.id===id);if(!p||n<1)return '';total+=p.price*n;count+=n;return '<div class="cart-item"><img src="media/'+p.img+'" alt=""><div><strong>'+p.name+'</strong><p>'+money(p.price*n)+'</p></div><div class="quantity"><button data-change="'+id+'" data-delta="-1" aria-label="Diminuir quantidade">−</button><span>'+n+'</span><button data-change="'+id+'" data-delta="1" aria-label="Aumentar quantidade">+</button></div></div>'}).join('')||'<p style="color:#69766b">Sua sacola ainda está vazia. Encontre um carinho para seu pet.</p>';$('#total').textContent=money(total);$('#bag-count').textContent=count;}
document.addEventListener('click',e=>{const add=e.target.closest('[data-add]'),change=e.target.closest('[data-change]');if(add){bag[add.dataset.add]=(bag[add.dataset.add]||0)+1;update();const toast=$('.toast');toast.textContent='Adicionado à sacola!';toast.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('visible'),1600)}if(change){const id=change.dataset.change;bag[id]=Math.max(0,(bag[id]||0)+Number(change.dataset.delta));if(!bag[id])delete bag[id];update()}});
$$('[data-cart]').forEach(b=>b.addEventListener('click',()=>{update();cart.showModal()}));$$('.close').forEach(b=>b.addEventListener('click',()=>cart.close()));cart.addEventListener('click',e=>{if(e.target===cart){const r=cart.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right)cart.close()}});
render();update();
