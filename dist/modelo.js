'use strict';
const model=projects.find(p=>p.id===new URLSearchParams(location.search).get('site'))||projects[0];
const {id,mode,cart,offers}=model;
const schedule=mode==='schedule',realty=id==='casa',trip=id==='mar',panel=$('#request-panel'),modal=$('#detail');
const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
const amount=i=>Number(String(offers[i][2]||'0').replace('R$ ',''));
const price=i=>offers[i][2]?(amount(i)?money(amount(i)):'Sem custo'):'';
const urls={
 velo:['velo-red','velo-blue','velo-black'],loft:['sofa','mesa-raiz','vaso'],
 mesa:['food-bruschetta','food-ragu','food-tiramisu'],casa:['casa','apto','forma'],forma:['forma','casa','apto']
};
const detailText={
 velo:['Lente em tom de fogo e hastes curvas para treinos sob sol intenso. Acompanha estojo e pano para limpeza.','Acabamento azul profundo com ajuste leve nas hastes. Um modelo para alternar entre a bicicleta e a corrida.','Armação preta com lente fumê e apoio nasal emborrachado. O acabamento fosco dá um toque discreto para o uso diário.'],
 forma:['Ceará · 320 m². Grandes portas de correr integram o estar e a varanda. Os beirais protegem a área de lazer do sol da tarde.','Pernambuco · 214 m². A fachada resguarda a privacidade. Um pátio central distribui luz para os quartos e a cozinha.','Rio Grande do Norte · 185 m². Madeira clara e texturas de linho trazem para o interior as cores da areia e da vegetação das dunas.'],
 odont:['Na consulta inicial, a equipe conversa sobre seus hábitos e avalia os próximos cuidados.','Você conversa com o profissional sobre o que gostaria de mudar no sorriso e conhece as opções para o seu caso.','A avaliação considera a posição dos dentes, a mordida e a rotina de acompanhamento.'],
 mesa:['Duas fatias de pão de fermentação natural com tomates temperados em azeite. Contém trigo.','Porção individual com massa de ovos e carne bovina. Contém trigo, ovos e leite.','Sobremesa individual finalizada com cacau em pó. Contém trigo, leite, ovos e café.'],
 mar:['Passeio pelas dunas, manhã na Lagoa do Paraíso e fim de tarde em Jericoacoara. Inclui três noites de hospedagem.','Quatro noites perto do mar, visita às piscinas naturais de acordo com a maré e um dia livre na Rota Ecológica.','Duas noites em Pipa, caminhada pelas falésias e passeio de barco sujeito às condições do mar.'],
 adv:['Assessoria na constituição de empresas, revisão de documentos societários e organização de relações entre sócios.','Acompanhamento da negociação, leitura de cláusulas e revisão das obrigações de cada parte.','Avaliação do contexto, dos documentos disponíveis e das possibilidades de mediação ou atuação judicial.'],
 solar:['A análise considera área livre do telhado, sombra ao longo do dia e histórico de consumo da residência.','O estudo leva em conta o horário de funcionamento, a demanda dos equipamentos e os períodos de pico.','O levantamento considera consumo por safra, irrigação, equipamentos e espaços para instalação.'],
 barber:['Inclui conversa sobre o estilo, corte na tesoura ou máquina e finalização com produto de sua escolha.','Inclui preparação com toalha quente, desenho dos contornos e acabamento.','Corte e barba em uma única visita, com orientação de estilo e acabamento combinado.'],
 casa:['Jardim interno, piscina, cozinha integrada e duas vagas. A suíte principal tem acesso ao jardim.','Varanda integrada à sala, uma suíte, área de serviço e uma vaga coberta.','Duas suítes, varanda gourmet, piscina e três vagas em um terreno com vista aberta.'],
 loft:['Estrutura de madeira, almofadas soltas e revestimento de linho cru. Profundidade de 94 cm e altura de 82 cm.','Mesa de centro de 90 cm de diâmetro e 38 cm de altura, com base escultural e acabamento acetinado.','Peça de argila em tom natural para arranjos secos. As variações de textura fazem parte da cerâmica.'],
 curso:['Desenhe o perfil do seu cliente e escreva a proposta de valor da sua marca. Inclui um exercício de posicionamento.','Monte um calendário editorial e transforme uma ideia em roteiro de vídeo, postagem e anúncio.','Planeje uma primeira campanha e aprenda a comparar alcance, contatos e custo por resultado.'],
 pele:['Uma conversa sobre a sua rotina, produtos e preferências para planejar os cuidados.','O atendimento inclui avaliação inicial e definição das etapas de higienização de acordo com o seu perfil.','Uma pausa de 45 minutos para cuidados de hidratação escolhidos durante a avaliação.']
};
const answers={
 velo:['O que vem com os óculos?','A coleção acompanha estojo e pano de limpeza.','Como comparar as lentes?','Abra os detalhes de cada modelo para conhecer a cor e o uso sugerido. Você pode incluir mais de um modelo na sacola.'],
 forma:['Posso fazer só o projeto de interiores?','Sim. No primeiro contato, indique os ambientes que quer renovar e a área aproximada de cada um.','Como começa um projeto?','Primeiro conversamos sobre o terreno, os moradores e a rotina da casa. Depois, desenvolvemos o estudo inicial.'],
 odont:['Como é a primeira consulta?','Reservamos um tempo para conhecer sua rotina e entender o que você procura antes de apresentar um plano de cuidados.','Posso escolher o horário?','Escolha o atendimento e confira as faixas de horário na agenda abaixo.'],
 mesa:['Como montar um pedido para duas pessoas?','Você pode combinar uma entrada para compartilhar com duas porções de massa e escolher as sobremesas na sacola.','Onde vejo os ingredientes?','Abra os detalhes de cada prato. Em caso de alergias, confirme ingredientes e risco de contato cruzado diretamente com o restaurante.'],
 mar:['As passagens estão incluídas?','Os valores por pessoa consideram a hospedagem e os passeios indicados. As passagens aéreas são calculadas separadamente.','Posso viajar em grupo?','A calculadora inclui até quatro pessoas. Escolha o destino e o tamanho do grupo para conferir o valor total.'],
 adv:['Como solicitar uma conversa?','Selecione uma área de atuação e descreva brevemente o assunto, sem incluir documentos nem dados confidenciais.','O escritório atende empresas?','Sim, há atendimento em questões empresariais e contratuais, desde a análise de documentos até a negociação.'],
 solar:['Como dimensionar o sistema?','O projeto depende do histórico de consumo, da área disponível e da incidência solar. O primeiro passo é informar o perfil do imóvel.','Por que avaliar o local?','A posição do telhado e o sombreamento podem mudar a distribuição dos painéis.'],
 barber:['Quanto tempo dura um atendimento?','O corte dura cerca de 45 minutos e a barba, 30 minutos. Reserve 75 minutos para fazer os dois.','Posso escolher o estilo na hora?','Sim. Todo corte começa com uma conversa sobre o resultado e a manutenção que você deseja.'],
 casa:['Como filtrar os imóveis?','Use os campos de tipo de imóvel e preço máximo. Para rever todas as opções, toque em “Limpar filtros”.','Posso conhecer uma casa pessoalmente?','Na ficha do imóvel, escolha “Agendar visita” e confira os horários.'],
 loft:['Onde encontro as medidas?','Cada peça tem uma ficha com dimensões e materiais. Confira também o espaço de circulação e de acesso ao ambiente.','O que muda entre peças artesanais?','A madeira tem veios próprios e a argila apresenta pequenas variações de cor e textura.'],
 curso:['Preciso ter experiência com marketing?','Os módulos começam pela definição do público e da oferta antes de chegar às campanhas.','A formação é prática?','Cada módulo inclui uma atividade que você pode aplicar à sua própria marca.'],
 pele:['Por onde começar?','A avaliação facial é o primeiro encontro para falar da sua rotina e entender as opções disponíveis.','Quanto tempo devo reservar?','A avaliação leva 30 minutos. A duração dos demais atendimentos consta nos detalhes de cada serviço.']
};
if(id==='forma')offers[2][1]='Interiores · materiais naturais e integração com a paisagem';
if(id==='loft')model.intro='Busque por peça ou material e compare os preços.';
if(id==='casa')model.intro='Compare a metragem, os ambientes e o valor de cada imóvel.';
if(id==='curso'){model.form='Lista de interesse';model.formText='Indique o tema que mais quer desenvolver na sua marca.'}
if(id==='mar')model.intro='Escolha entre dunas, piscinas naturais e falésias. Valores por pessoa.';
if(id==='pele')model.form='Escolha seu horário';
if(id==='velo')model.heading='Coleção Sprint';
const sign=realty?'Agendar visita':schedule?'Agendar':trip?'Montar roteiro':mode==='solar'?'Simular orçamento':id==='curso'?'Quero me inscrever':'Falar com a equipe';
const introLink=$('.intro a');
document.title=model.name+' | Site demonstrativo';
document.body.dataset.site=id;
document.body.classList.toggle('split',model.split);
$('.return').hidden=window!==parent;
list('.logotype').forEach(el=>{el.innerHTML=wordmark(model);el.setAttribute('aria-label',model.name+', início')});
$('#navigation').innerHTML=[...model.nav.slice(0,2),'Dúvidas',model.nav[2]].map((s,i)=>'<a href="#'+['offers','about','faq','request'][i]+'">'+s+'</a>').join('');
menuSetup($('.hamburger'),$('#navigation'));
$('.back img').src='media/'+id+'.webp';
$('.intro .overline').textContent=model.eyebrow;
$('h1').innerHTML=headline(model);
$('.intro p').textContent=model.desc;
introLink.textContent=model.cta;
if(['odont','barber','solar'].includes(id))introLink.href='#request';
$('.contact').textContent=model.nav[2];
$('.chapter h2').textContent=model.heading;$('.chapter p').textContent=model.intro;
$('#about img').src='media/'+({forma:'apto',casa:'forma',mesa:'food-bruschetta',loft:'mesa-raiz',velo:'velo-red'}[id]||id)+'.webp';
$('.story .overline').textContent=model.nav[1];$('.story h2').textContent=model.aboutTitle;
$('.story p').textContent=model.about.replace(/ (Produto e valores|Cardápio e valores|Os serviços e valores|Os projetos desta página).*$/,'');
$('.story a').textContent=cart?'Ver sacola':sign;
if(cart){$('.story a').href='#offers';$('.story a').textContent=model.cta}
$('.summary h2').textContent=model.form;$('.summary p').textContent=model.formText;
const faq=answers[id];
$('#faq div').innerHTML=[0,2].map(k=>`<details><summary>${faq[k]}</summary><p>${faq[k+1]}</p></details>`).join('');
function go(el){el.scrollIntoView({block:'start',behavior:canMove()?'smooth':'instant'})}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link)return;
 const target=document.getElementById(link.hash.slice(1));if(!target)return;
 e.preventDefault();go(target);target.setAttribute('tabindex','-1');target.focus({preventScroll:true});
 if(link.classList.contains('find'))$('#query').focus({preventScroll:true});
 dismiss();
});
const cartQty=[0,0,0];
const tools=$('.filters'),real=$('#realty'),collection=$('#collection');
function select(label,name,items){
 return `<label>${label}<select name="${name}">${items.map(x=>'<option>'+x+'</option>').join('')}</select></label>`;
}
if(realty){
 introLink.hidden=true;real.hidden=false;
 real.innerHTML=select('Tipo de imóvel','tipo',['Todos','Casa','Apartamento'])+select('Preço máximo','limite',['Sem limite','R$ 500 mil','R$ 1 milhão','R$ 1,5 milhão'])+'<button class="primary">Buscar imóveis</button>';
 real.onsubmit=e=>{e.preventDefault();showOffers();go($('#offers'))};
 tools.innerHTML='<span role="status"></span><button>Limpar filtros</button>';
 $('.filters button').onclick=()=>{real.reset();showOffers()};
}else if(cart){
 $('.find').hidden=false;$('.find').innerHTML=icon('search');
 tools.innerHTML=`<label>${id==='mesa'?'Buscar no cardápio':'Buscar produto'}<input type="search" id="query" autocomplete="off" placeholder="${id==='mesa'?'Prato ou ingrediente':'Nome ou característica'}"></label>`+select('Ordenar','ordem',['Recomendados','Menor preço','Maior preço']);
 $('#query').oninput=showOffers;$('.filters select').onchange=showOffers;
}
function showOffers(){
 let indices=[0,1,2];
 if(realty){
  const type=real.tipo.value,max=[Infinity,500000,1000000,1500000][real.limite.selectedIndex];
  indices=indices.filter(i=>(type==='Todos'||offers[i][1].startsWith(type))&&amount(i)<=max);
  $('.filters span').textContent=indices.length===1?'1 imóvel encontrado':indices.length+' imóveis encontrados';
  const request=$('#request form');
  if(request&&indices.length){request.interesse.selectedIndex=indices[0];request.onchange()}
 }else if(cart){
  const term=normalizeText($('#query').value);
  indices=indices.filter(i=>normalizeText(offers[i].join(' ')).includes(term));
  const order=$('.filters select').selectedIndex;
  if(order)indices.sort((a,b)=>(amount(a)-amount(b))*(order===1?1:-1));
 }
 collection.className=urls[id]?'with-images':'rows';
 collection.innerHTML=indices.map(i=>{
  const [title,info]=offers[i],pic=urls[id]?.[i];
  return `<article class="offer">
   ${pic?'<button class="image" aria-label="Detalhes de '+title+'" data-detail="'+i+'"><img loading="lazy" width="836" height="470" src="media/'+pic+'.webp" alt=""></button>':''}
   <div class="offer-info"><h3>${title}</h3><p>${info}</p></div>
   ${price(i)?'<b class="price">'+price(i)+(trip?' por pessoa':'')+'</b>':''}
   <div class="actions"><button class="more" data-detail="${i}">Ver detalhes</button><button class="primary" data-add="${i}">${cart?'Adicionar':sign}</button></div>
  </article>`;
 }).join('')||'<p class="none">Nenhum resultado. Tente '+(realty?'outro filtro.':'buscar outro termo.')+'</p>';
}
function showDetails(i){
 const [name,desc]=offers[i],pic=urls[id]?.[i];
 $('#detail-body').innerHTML=(pic?'<img alt="'+name+'" src="media/'+pic+'.webp">':'')+`<div><h2 id="detailTitle" class="display">${name}</h2><p>${desc}</p><p>${detailText[id][i]}</p><strong>${price(i)}${trip?' por pessoa':''}</strong><button class="primary">${cart?'Adicionar à sacola':sign}</button></div>`;
 $('#detail-body button').onclick=()=>{modal.close();chooseOffer(i)};
 modal.showModal();modal.scrollTop=0;
}
$('#close').innerHTML=icon('close');$('#close').onclick=()=>modal.close();
modal.onclick=e=>{
 if(e.target!==modal)return;
 const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
collection.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.detail!==undefined)showDetails(+b.dataset.detail);else chooseOffer(+b.dataset.add);
};
const toast=$('#toast');let toastClock;
function dismiss(){clearTimeout(toastClock);toast.hidden=true}
function chooseOffer(i){
 if(cart){
  cartQty[i]++;drawCart();dismiss();toast.hidden=false;$('#toast span').textContent=offers[i][0]+' na sacola';toastClock=setTimeout(dismiss,3500);
 }else{
  const f=$('#request form');f.interesse.selectedIndex=i;f.interesse.dispatchEvent(new Event('change',{bubbles:true}));
  go($('#request'));f.interesse.focus({preventScroll:true});
 }
}
function drawCart(){
 let sum=0;
 const qty=cartQty.reduce((a,b)=>a+b,0);
 $('.contact').innerHTML=icon('bag')+'<span>Sacola</span> ('+qty+')';
 $('.contact').setAttribute('aria-label','Sacola com '+qty+(qty===1?' item':' itens'));
 if(!qty){panel.innerHTML='<p>A sacola está vazia.</p><a href="#offers" class="primary">'+model.cta+'</a>';return}
 panel.innerHTML=cartQty.map((q,i)=>{
  if(!q)return '';
  const [title]=offers[i];sum+=q*amount(i);
  return `<div class="item"><div><b>${title}</b><span>${money(q*amount(i))}</span></div><div class="qty"><button data-step="-1" data-i="${i}" aria-label="Remover ${title}">−</button><span>${q}</span><button data-step="1" data-i="${i}" aria-label="Adicionar ${title}">+</button></div></div>`
 }).join('')+`<div class="total"><span>Total</span><b>${money(sum)}</b></div><button class="primary">Simular pedido</button><div role="status" id="response"></div><small>Esta demonstração não faz cobranças nem envia pedidos.</small>`;
 list('.qty button').forEach(btn=>btn.onclick=()=>{
  const {i,step}=btn.dataset;cartQty[i]=Math.max(0,cartQty[i]+Number(step));drawCart();
  (panel.querySelector(`button[data-i="${i}"][data-step="${step}"]`)||panel.querySelector('.primary')).focus({preventScroll:true});
 });
 $('#request-panel .primary').onclick=()=>{$('#response').textContent='Pedido simulado com '+qty+(qty===1?' item':' itens')+' no total de '+money(sum)+'.';go($('#response'))};
}
function formSetup(){
 let fields='',label=realty?'Imóvel':schedule?'Atendimento':trip?'Destino':mode==='solar'?'Tipo de imóvel':id==='curso'?'Módulo de interesse':id==='forma'?'Projeto de referência':'Área de interesse';
 const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
 const date=[tomorrow.getFullYear(),String(tomorrow.getMonth()+1).padStart(2,'0'),String(tomorrow.getDate()).padStart(2,'0')].join('-');
 if(schedule)fields=`<label>Data<input type="date" name="dia" min="${date}" value="${date}" required></label>`+select('Horário','horario',['09h00','11h00','14h00','16h30']);
 else if(trip)fields=select('Viajantes','grupo',['1 pessoa','2 pessoas','3 pessoas','4 pessoas'])+'<span id="duration"></span>';
 else if(mode==='solar')fields=select('Conta mensal aproximada','conta',['Até R$ 300','De R$ 300 a R$ 600','De R$ 600 a R$ 1.200','Acima de R$ 1.200']);
 else fields='<label>Mensagem opcional<textarea name="mensagem" rows="3" maxlength="300" placeholder="Escreva uma mensagem de exemplo"></textarea></label>';
 panel.innerHTML=`<form autocomplete="off">${select(label,'interesse',offers.map(o=>o[0]))}${fields}${trip?'':'<label>Seu nome<input name="nome" placeholder="Nome de exemplo" required maxlength="60"></label>'}
 <button type="submit" class="primary">${trip?'Calcular viagem':model.action}</button><div id="response" role="status"></div><small>Simulação local. Use dados fictícios. Nenhuma informação é enviada ou salva.</small></form>`;
 const f=$('#request form'),result=$('#response');
 function reset(){
  result.textContent='';f.nome?.setCustomValidity('');
  if(trip)$('#duration').textContent=offers[f.interesse.selectedIndex][1].split(' · ')[0]+' · '+price(f.interesse.selectedIndex)+' por pessoa';
 }
 f.oninput=f.onchange=reset;reset();
 f.onsubmit=e=>{
  e.preventDefault();
  if(f.nome&&!f.nome.value.trim()){f.nome.setCustomValidity('Informe um nome de exemplo.');f.reportValidity();return}
  const chosen=f.interesse.value;
  if(schedule)result.textContent=chosen+' · '+f.dia.value.split('-').reverse().join('/')+' às '+f.horario.value+'. Simulação concluída, sem reserva de horário.';
  else if(trip)result.textContent=chosen+' · '+f.grupo.value+' · '+money(amount(f.interesse.selectedIndex)*(f.grupo.selectedIndex+1))+' no total, sem passagens aéreas. Estimativa ilustrativa.';
  else if(mode==='solar')result.textContent='Simulação de orçamento para imóvel '+chosen.toLowerCase()+' e conta mensal '+f.conta.value.toLowerCase().replaceAll('r$','R$')+'. A estimativa de geração depende da análise do local.';
  else result.textContent=(id==='curso'?'Inscrição simulada com interesse em ':'Solicitação simulada para ')+chosen+'. Nenhuma mensagem foi enviada.';
  go(result);
 };
}
showOffers();if(cart)drawCart();else formSetup();
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.defaultPrevented&&!modal.open&&parent!==window)parent.postMessage('close-demo',location.origin);
});
document.addEventListener('DOMContentLoaded',()=>{
 reveal();
 if(window.Motion&&canMove()){
  const photo=$('.back img');
  Motion.scroll(Motion.animate(photo,{scale:[1.01,1.11]},{ease:'linear'}),{target:$('.cover'),offset:['start start','end start']});
 }
});
