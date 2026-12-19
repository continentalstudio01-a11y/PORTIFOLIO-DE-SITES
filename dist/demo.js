const $=s=>document.querySelector(s);
const sites={
 velo:['/// VELO','Coleção','Óculos de performance','ALÉM DO<br>LIMITE.','Ver coleção','Coleção Velo','Escolha a lente e veja como ela se adapta à sua rotina de treino.','A Velo cria óculos esportivos para quem corre, pedala e treina ao ar livre.',[
 ['Sprint Solar','Espelhada em tons de fogo',389,'Ideal para treinos em dias abertos, com sol intenso.'],
 ['Sprint Ice','Espelhada em azul profundo',409,'Contraste para pedalar em percursos com luz variável.'],
 ['Sprint Noir','Fumê com acabamento fosco',349,'Tons neutros para percursos urbanos e uso diário.']]],
 forma:['forma.','Projetos','Arquitetura residencial','Casa Horizonte','Conheça os projetos','Projetos residenciais','Explore as escolhas de materiais, luz e paisagismo de cada projeto.','O escritório Forma desenha casas em diálogo com o clima, o terreno e o ritmo de quem vai morar nelas.',[
 ['Casa Horizonte','Ceará · 320 m²',0,'Portas de correr conectam o estar à piscina. O balanço de concreto protege a varanda do sol da tarde.'],
 ['Casa do Pátio','Pernambuco · 214 m²',0,'Um jardim no centro da casa leva ventilação e luz aos quartos. A fachada de tijolos preserva a privacidade.'],
 ['Vila das Dunas','Rio Grande do Norte · 185 m²',0,'Módulos de madeira contornam a vegetação local. O deck elevado abre a vista para o mar.']]],
 mesa:['CASA OLIVA','Cardápio','Cozinha italiana','À mesa, na<br>Casa Oliva.','Ver cardápio','Menu da casa','Monte seu pedido e confira o total.','Massas frescas, ingredientes da estação e receitas de família para compartilhar à mesa.',[
 ['Bruschetta','Pão de fermentação natural, tomate e manjericão.',28],['Tagliatelle','Massa fresca com ragu de carne e parmesão.',68],['Tiramisù','Mascarpone, café e cacau em camadas.',32]]],
 pele:['lume','Cuidados','Estética facial','Sua pele,<br>seu tempo.','Escolher cuidado','Cuidados faciais','Selecione um atendimento e escolha o melhor horário para você.','Na Lume, o cuidado começa com uma conversa sobre a sua pele e a sua rotina.',[
 ['Avaliação facial','Primeira conversa · 30 min',0],['Limpeza de pele','Cuidado completo · 60 min',0],['Hidratação','Ritual facial · 45 min',0]]],
 mar:['maré','Roteiros','Viagens pelo litoral','Dias de mar.','Ver roteiros','Escolha o destino','Compare roteiros e calcule o valor da viagem para o seu grupo.','A Maré organiza viagens pelo litoral nordestino com hospedagem e experiências locais.',[
 ['Jericoacoara','4 dias · Dunas e lagoas',1690],['São Miguel dos Milagres','5 dias · Piscinas naturais',2280],['Pipa','3 dias · Praias e falésias',1190]]]
};
let key=new URLSearchParams(location.search).get('site');if(!Object.hasOwn(sites,key))key='velo';
const [brand,link,tag,title,cta,heading,lead,about,items]=sites[key];
document.body.dataset.site=key;document.title=brand+' · Demonstração';
$('#back').src='media/'+key+'.webp';$('.logo').textContent=brand;$('.jump').textContent=link;$('.copy p').textContent=tag;$('h1').innerHTML=title;$('.copy .pill').textContent=cta;$('#options h2').textContent=heading;$('.lead').textContent=lead;$('#about h2').textContent=brand;$('#about p').textContent=about;
let pick=0,counts=[0,0,0],amount=1;
const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function glasses(i){
 const [start,end]=[['#ffd06a','#e21c00'],['#57fcea','#044dd3'],['#676669','#101113']][i];
 return '<svg aria-hidden="true" viewBox="0 0 260 120"><defs><linearGradient id="glass'+i+'" x2=".35" y2="1"><stop stop-color="'+start+'"/><stop offset=".55" stop-color="'+end+'"/><stop offset="1" stop-color="#101012"/></linearGradient></defs><path d="M14 39Q130 7 246 39L234 76Q219 102 156 89L137 69Q130 61 123 69L104 89Q44 103 26 76Z" fill="url(#glass'+i+')" stroke="#161619" stroke-width="5"/><path d="M9 40Q130 4 251 40" stroke="#171718" stroke-width="12" fill="none"/><path d="M28 49Q63 36 120 33" stroke="white" opacity=".5" stroke-width="4" fill="none"/></svg>'
}
const isFood=key==='mesa';
items.forEach(([name,desc,value],i)=>{
 const el=document.createElement(isFood?'div':'button');el.className='choice';
 el.innerHTML=(key==='velo'?glasses(i):'')+'<h3>'+name+'</h3><p>'+desc+'</p>'+(value?'<strong>'+brl(value)+(key==='mar'?' por pessoa':'')+'</strong>':'');
 if(isFood){
  el.insertAdjacentHTML('beforeend','<div class="qty"><button aria-label="Remover '+name+'" disabled>−</button><span>0</span><button aria-label="Adicionar '+name+'">+</button></div>');
  el.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{counts[i]+=j?1:-1;el.querySelector('.qty span').textContent=counts[i];el.querySelector('button').disabled=!counts[i];render()})
 }else{
  el.insertAdjacentHTML('beforeend','<span class="pick"></span>');
  el.onclick=()=>{pick=i;render();$('#action').scrollIntoView({block:'nearest'})}
 }
 $('#choices').append(el);
});
function select(label,options,id){return '<label>'+label+'<select id="'+id+'">'+options.map(o=>'<option>'+o+'</option>').join('')+'</select></label>'}
function render(){
 const [name,desc,value,detail]=items[pick];
 document.querySelectorAll('.pick').forEach((el,i)=>{el.parentElement.setAttribute('aria-pressed',i===pick);el.textContent=i===pick?'Selecionado':'Selecionar'});
 let h=name,info=detail||'',inputs='',action='',result=()=>'';
 if(key==='velo'){
  action='Adicionar à sacola';result=()=>'Na sacola de demonstração: 1 × '+name+' · '+brl(value)+'. Nenhuma compra foi realizada.'
 }else if(isFood){
  let total=counts.reduce((sum,c,i)=>sum+c*items[i][2],0);
  h='Total de '+brl(total);info=counts.map((q,i)=>q?q+' × '+items[i][0]:'').filter(Boolean).join(' · ')||'Adicione um prato para começar.';
  if(total)action='Simular pedido';result=()=>'Pedido simulado. Nenhum pedido foi enviado ao restaurante.'
 }else if(key==='pele'){
  const days=Array.from({length:5},(_,i)=>{let d=new Date();d.setDate(d.getDate()+i+1);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})});
  inputs=select('Dia',days,'day')+select('Horário',['09h00','11h30','14h00','16h30'],'hour');action='Simular agendamento';result=()=>name+' em '+$('#day').value+' às '+$('#hour').value+'. Simulação sem reserva real.'
 }else if(key==='mar'){
  inputs=select('Viajantes',[1,2,3,4,5,6,7,8],'count');info='Hospedagem e passeios para o grupo. Passagens à parte.';action='Ver resumo da viagem';
  result=()=>name+' · '+desc+' · '+amount+(amount===1?' pessoa':' pessoas')+' · '+brl(value*amount)+'. Simulação sem reserva real.'
 }
 $('#action').innerHTML='<h3>'+h+'</h3><p>'+info+'</p>'+inputs+(key==='mar'?'<h3 id="total" style="margin-top:18px"></h3>':'')+(action?'<div><button class="pill">'+action+'</button></div>':'')+'<div class="feedback" role="status"></div>';
 if(action)$('#action button').onclick=()=>$('.feedback').textContent=result();
 $('#action').onchange=()=>$('.feedback').textContent='';
 if(key==='mar'){
  const update=()=>{amount=Number($('#count').value);$('#total').textContent='Total de '+brl(amount*value)};$('#count').value=amount;$('#count').onchange=update;update()
 }
}
render();document.addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage('close-demo',location.origin)});

const descriptor=window.catalogo?.find(p=>p.id===key)?.desc||'';$('.demo-subtitle').textContent=descriptor;
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const introObserver=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('demo-wait');introObserver.unobserve(e.target)}}),{threshold:.04});
 document.querySelectorAll('#options h2,.choice,#about h2,#about p').forEach(n=>{n.classList.add('demo-reveal','demo-wait');introObserver.observe(n)});
}
