/* Os cartões e os modelos abertos usam a mesma direção de arte. */
"use strict";
const symbols={
 back:'<path d="m14.5 5-7 7 7 7"/>',next:'<path d="m9.5 5 7 7-7 7"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 view:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.3" ry="9"/><path d="M3 12h18"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
 bag:'<path d="M4.5 7.5h15l1 13h-17zM9 9V6a3 3 0 0 1 6 0v3"/>',
 menu:'<path d="M3 8h18M3 16h18"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 3.5v17L20 12z"/>',
 pause:'<path stroke-width="3.5" d="M8 6v12m8-12v12"/>',
 monitor:'<rect x="2" y="3.5" width="20" height="14" rx="2.5"/><path d="M12 18v3m-5 0h10"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18.5h2"/>',
 whatsapp:'<path d="M4.1 16.7a9.3 9.3 0 1 1 3.4 3.4L2.6 21.5z"/><path fill="currentColor" stroke="none" d="M9.3 6.9c.5 0 1.5 2.8 1.3 3.2l-.8 1.1c.6 1.4 1.8 2.5 3.2 3l1-1.1c.4-.4 3 .9 3.1 1.3.2 1.2-.9 2.8-2.9 2.6-3.2-.4-7.3-4.2-7.4-7.6 0-1.3.9-2.8 2.5-2.5Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[name]+'</svg>';
const normalizeText=s=>s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-.]/g,'').trim();
const $=s=>document.querySelector(s),list=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const economize=!!navigator.connection?.saveData;
const canMove=()=>!reduced.matches&&!economize;
const kindNames={lojas:'Loja virtual',servicos:'Serviços',landing:'Landing page',institucional:'Institucional'};
const art={
 velo:['Esportivo','Loja virtual','óculos esporte esportivo e-commerce corrida ciclismo','Coleção','A Velo','Sacola'],
 forma:['Minimalista','Portfólio','arquiteto arquitetura design imóveis obras estúdio minimalista portfolio','Projetos','Estúdio','Contato'],
 odont:['Acolhedor','Agendamento','saúde sorriso dentista consultório clínica médico agenda','Tratamentos','A clínica','Agendar'],
 mesa:['Rústico','Cardápio digital','gastronomia comida restaurante pizzaria delivery massas italiano','Cardápio','Nossa casa','Sacola'],
 mar:['Tropical','Landing page','hotel praia viagem agência viagens pousada pacotes passeios','Roteiros','A Maré','Planejar'],
 adv:['Clássico','Institucional','escritório advogado jurídico direito consultoria','Atuação','Escritório','Contato'],
 solar:['Tecnológico','Landing page','placas energia sustentável eletricidade fotovoltaica orçamento','Soluções','Como funciona','Simular'],
 barber:['Urbano','Agendamento','barba cabelo cabeleireiro corte salão agenda','Serviços','O espaço','Agendar'],
 casa:['Contemporâneo','Catálogo de imóveis','imobiliária corretor casas apartamento moradia residencial comprar','Imóveis','A Vista','Agendar visita'],
 loft:['Natural','Loja virtual','casa decoração sofá design interiores móveis ecommerce','Coleção','A Loft','Sacola'],
 curso:['Criativo','Landing page','educação formação aulas online mentor marketing digital lançamento curso','Conteúdo','Método','Inscrição'],
 pele:['Editorial','Agendamento','beleza clínica spa skincare salão estética rosto agenda','Cuidados','A Lume','Agendar']
};
const projects=Object.entries(art).map(([id,[look,type,tags,...nav]])=>{
 const p=catalogo.find(item=>item.id===id);
 return Object.assign(p,{look,type,tags,nav,cart:['cart','food'].includes(p.mode),split:['odont','solar','loft','curso'].includes(id)});
});
function wordmark(p){
 if(p.id==='velo')return '<i class="speed"><i></i><i></i><i></i></i>VELO';
 if(p.id==='casa')return '<b>VISTA</b> imóveis';
 if(p.id==='solar')return '<i class="sun"></i>nativa solar';
 if(p.id==='mesa')return 'Casa Oliva';
 return p.brand;
}
function headline(p){
 return p.title.split('|').map((line,i)=>'<span class="line'+(i===1?' last':'')+'">'+line+'</span>').join('');
}
function menuSetup(button,nav){
 function open(value){
  nav.classList.toggle('visible',value);button.setAttribute('aria-expanded',value);
  button.setAttribute('aria-label',value?'Fechar menu':'Abrir menu');
 }
 button.onclick=()=>open(!nav.classList.contains('visible'));
 document.addEventListener('click',e=>{if(!button.contains(e.target))open(false)});
 document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!button.contains(e.target))open(false)});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('visible')){e.preventDefault();open(false);button.focus()}});
}
function reveal(){
 if(!canMove()||!window.Motion)return;
 const watcher=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  watcher.unobserve(entry.target);
  if(entry.boundingClientRect.top>0&&canMove())Motion.animate(entry.target,{opacity:[.75,1],y:[17,0]},{ease:[.22,1,.36,1],duration:.58});
 }));
 list('[data-reveal]').forEach(el=>watcher.observe(el));
}
