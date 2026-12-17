(function(){
'use strict';
var MENU=window.DV_MENU, INFO=window.DV_INFO;
var $=function(s,r){return (r||document).querySelector(s)};
var brl=function(n){return 'R$ '+n.toFixed(2).replace('.',',')};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var byId={};MENU.forEach(function(m){byId[m.id]=m});
/* linhas do pedido: chave = id, ou id@tamanho (molhos), ou id#adicionais (pratos/hamburguer) */
var ADDS=[['Bacon',6],['Calabresa',6],['Ovo',3],['Frango desfiado',6],['Carne moída',6],['Purê de batata',3],['Nachos',2],['Cream cheese',4],['Cheddar',4],['Requeijão',4]];
var ADDS_BURG=[['Hambúrguer 150g',9],['Milho',0]];
var selSize={};
function kId(k){return String(k).split(/[@#]/)[0]}
function kSize(k){var a=String(k).split('#')[0].split('@');return a[1]||''}
function kAdds(k){var a=String(k).split('#');return a[1]?a[1].split(',').map(Number):[]}
function itemOf(k){return byId[kId(k)]}
var ADDS_VINA=[['Vina',3]];
function addsFor(m){return m.id===47?ADDS.concat(ADDS_BURG,ADDS_VINA):(m.cat==='Pratos'?ADDS.concat(ADDS_VINA):[])}
function addPrice(m,i){return addsFor(m)[i][1]}
function addLabel(m,i){var a=addsFor(m)[i];return a[0]+(a[1]?' (+'+brl(a[1])+')':' (grátis)')}
function unitPrice(k){var m=itemOf(k),p=m.price,sz=kSize(k);if(sz&&m.sizes){m.sizes.forEach(function(x){if(x.por===sz)p=x.price})}kAdds(k).forEach(function(i){p+=addPrice(m,i)});return p}
function lineLabel(k){var m=itemOf(k),sz=kSize(k);return m.name+(sz?' ('+sz+')':(m.por?' ('+m.por+')':''))}
function cardKey(m){return m.sizes?m.id+'@'+(selSize[m.id]||m.sizes[0].por):String(m.id)}
function sizeOf(m,sz){var r=m.sizes[0];m.sizes.forEach(function(x){if(x.por===sz)r=x});return r}
function sizeSel(m,sz,attr){return '<div class="seg sz" role="group" aria-label="Tamanho de '+esc(m.name)+'">'+m.sizes.map(function(x){return '<button type="button" '+attr+'="'+m.id+'" data-sz="'+esc(x.por)+'" aria-pressed="'+(x.por===sz?'true':'false')+'" class="'+(x.por===sz?'on':'')+'">'+esc(x.por)+'</button>'}).join('')+'</div>'}
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var cart=store.get('dvv_cart',{});            // {id:{q,obs}}
var form=store.get('dvv_form',{nome:'',modo:'',mesa:'',end:''});
var view=null;                                // 'cart' | 'detail' | null
Object.keys(cart).forEach(function(k){if(!itemOf(k)||!(cart[k].q>0))delete cart[k]});

function label(m){return m.name+(m.por?' ('+m.por+')':'')}
function photo(m,t){return 'fotos/'+(m.id<10?'0':'')+m.id+(m.id>=48&&m.id<=58?'-f2':'')+(t?'-t':'')+'.webp'}
function isDrink(m){return m.cat==='Bebidas'}

/* ---------- topo / rodapé ---------- */
$('#topstrip').textContent=INFO.horario;
$('#heroInfo').innerHTML=esc(INFO.horario)+'<br>'+esc(INFO.endereco);
$('#footInfo').innerHTML=
  '<dt>Horário</dt><dd>'+esc(INFO.horario)+'</dd>'+
  '<dt>Endereço</dt><dd>'+esc(INFO.endereco)+'</dd>'+
  '<dt>WhatsApp</dt><dd><a href="https://wa.me/'+INFO.wa+'" target="_blank" rel="noopener">'+esc(INFO.waIntl)+'</a></dd>'+
  '<dt>Instagram</dt><dd><a href="https://www.instagram.com/'+INFO.instagram+'/" target="_blank" rel="noopener">@'+esc(INFO.instagram)+'</a></dd>';

/* ---------- controles ---------- */

function addCtl(m){
  var ck=cardKey(m);
  var q=cart[ck]?cart[ck].q:0;
  return q?'<div class="stepper"><button type="button" data-dec="'+ck+'" aria-label="Tirar um '+esc(label(m))+'">−</button><span aria-live="polite">'+q+'</span><button type="button" data-inc="'+ck+'" aria-label="Mais um '+esc(label(m))+'">+</button></div>'
          :'<button type="button" class="add" data-inc="'+ck+'" aria-label="Adicionar '+esc(label(m))+'">Adicionar</button>';
}

/* ---------- cardápio (carrosséis) ---------- */
function slug(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
var CATS=[];MENU.forEach(function(m){var c=CATS.filter(function(x){return x.name===m.cat})[0];if(!c){c={name:m.cat,groups:[]};CATS.push(c)}
  var g=c.groups.filter(function(x){return x.por===m.por})[0];if(!g){g={por:m.por,items:[]};c.groups.push(g)}g.items.push(m)});
function grpTitle(c,g){return g.por||(c.name==='Pratos'?'Hambúrguer':c.name)}
function grpId(c,g){return 'g-'+slug(c.name)+'-'+slug(g.por||(c.name==='Pratos'?'hamburguer':c.name))}
var CHEV={l:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>',
          r:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>'};
function cardHtml(m,i,n){
  var d=isDrink(m);
  return '<div class="cv-card'+(d?' drink':'')+'" id="it-'+m.id+'" role="group" aria-roledescription="item" aria-label="'+(i+1)+' de '+n+'">'+
    '<button type="button" class="cv-ph" data-open="'+m.id+'" aria-label="Ver detalhes de '+esc(label(m))+(m.model?' (com 3D)':'')+'"><img src="'+photo(m,d)+'" alt="" loading="lazy" decoding="async" width="'+(d?336:1000)+'" height="'+(d?420:800)+'">'+(m.model?'<span class="b3d" aria-hidden="true">3D</span>':'')+'</button>'+
    '<div class="cv-body"><h4 class="cv-name"><button type="button" data-open="'+m.id+'">'+esc(m.name)+'</button></h4>'+
    (m.desc?'<p class="cv-desc" data-open="'+m.id+'">'+esc(m.desc)+'</p>':'')+
    (m.sizes?sizeSel(m,selSize[m.id]||m.sizes[0].por,'data-csz'):'')+
    '<div class="buy"><span class="price" data-cprice="'+m.id+'">'+brl(m.sizes?sizeOf(m,selSize[m.id]).price:m.price)+'</span><div data-ctl="'+m.id+'">'+addCtl(m)+'</div></div></div></div>';
}
function groupHtml(c,g,isFirst,light){
  var id=grpId(c,g),n=g.items.length,t=grpTitle(c,g),drink=c.name==='Bebidas';
  return '<section class="grp'+(drink?' drinks':'')+(n===1?' one fits':'')+(light?' band-light':' band-dark')+'" id="'+id+'" aria-labelledby="'+id+'-t">'+
    (isFirst?'<h2>'+esc(c.name)+'</h2>':'')+
    '<div class="grp-head"><h3 id="'+id+'-t">'+esc(t)+'</h3>'+
    '<div class="cv-nav"><span class="cv-count" aria-live="polite"><b>01</b> / '+(n<10?'0':'')+n+'</span>'+
    '<button type="button" class="cv-arr" data-dir="-1" aria-label="Anterior, '+esc(c.name+' '+t)+'" aria-disabled="true">'+CHEV.l+'</button>'+
    '<button type="button" class="cv-arr" data-dir="1" aria-label="Próximo, '+esc(c.name+' '+t)+'">'+CHEV.r+'</button></div></div>'+
    '<div class="cv" tabindex="0" role="region" aria-roledescription="carrossel" aria-label="'+esc(c.name+' '+t)+'. Deslize para o lado ou use as setas do teclado">'+
      g.items.map(function(m,i){return cardHtml(m,i,n)}).join('')+'</div>'+
    '<div class="cv-prog" aria-hidden="true"><i></i></div></section>';
}
function featHtml(m){
  return '<section class="feat" aria-labelledby="featT"><div class="feat-in"><p class="feat-k" id="featT">Destaque da casa</p>'+
    '<article class="feat-card" id="it-f'+m.id+'">'+
    '<button type="button" class="feat-ph" data-open="'+m.id+'" aria-label="Ver detalhes de '+esc(label(m))+'"><img src="'+photo(m)+'" alt="" decoding="async" loading="lazy" width="1000" height="755">'+(m.model?'<span class="b3d" aria-hidden="true">3D</span>':'')+'</button>'+
    '<div class="feat-body"><h2><button type="button" data-open="'+m.id+'">'+esc(m.name)+'</button></h2>'+(m.por?'<div class="por">'+esc(m.por)+'</div>':'')+
    (m.desc?'<p class="desc">'+esc(m.desc)+'</p>':'')+
    '<div class="buy"><span class="price">'+brl(m.price)+'</span><div data-ctl="'+m.id+'">'+addCtl(m)+'</div></div></div></article></div></section>';
}
var CHIPS=[];
function renderMenu(){
  var f=MENU.filter(function(m){return m.name==='Dogão divina vina'})[0];
  $('#feat').innerHTML=f?featHtml(f):'';
  var band=0;
  $('#menu').innerHTML=CATS.map(function(c){
    return '<section class="cat" id="cat-'+slug(c.name)+'">'+c.groups.map(function(g,i){return groupHtml(c,g,i===0,band++%2===0)}).join('')+'</section>'}).join('');
  var chips=[];
  CATS.forEach(function(c){
    if(c.groups.length<=3)c.groups.forEach(function(g){chips.push({href:'#'+grpId(c,g),t:(g.por?c.name+' '+g.por:grpTitle(c,g)),id:grpId(c,g)})});
    else chips.push({href:'#cat-'+slug(c.name),t:c.name,id:'cat-'+slug(c.name)});
  });
  CHIPS=chips;
  $('#chips').innerHTML=chips.map(function(c,i){return '<a class="chip'+(i===0?' on':'')+'" href="'+c.href+'"'+(i===0?' aria-current="true"':'')+'>'+esc(c.t)+'</a>'}).join('');
  document.querySelectorAll('.cv').forEach(initCar);
}
function refreshCtls(){
  var ae=document.activeElement,box=ae&&ae.closest?ae.closest('[data-ctl]'):null,key=box?box.getAttribute('data-ctl'):null,wasDec=ae&&ae.hasAttribute&&ae.hasAttribute('data-dec');
  document.querySelectorAll('[data-ctl]').forEach(function(el){var m=byId[el.getAttribute('data-ctl')];el.innerHTML=addCtl(m)});
  document.querySelectorAll('[data-cprice]').forEach(function(el){var m=byId[el.getAttribute('data-cprice')];if(m.sizes)el.textContent=brl(sizeOf(m,selSize[m.id]).price)});
  document.querySelectorAll('[data-csz]').forEach(function(b){var on=b.getAttribute('data-sz')===(selSize[b.getAttribute('data-csz')]||'350ml');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
  if(key){var nb=box.isConnected?box:document.querySelector('[data-ctl="'+key+'"]');
    var tgt=nb&&(nb.querySelector(wasDec?'[data-dec]':'[data-inc]')||nb.querySelector('[data-inc]'));if(tgt)tgt.focus({preventScroll:true})}
}

/* ---------- carrossel ---------- */
var REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function pad2(n){return (n<10?'0':'')+n}
function initCar(car){
  var grp=car.closest('.grp'),cards=car.children,n=cards.length,cnt=grp.querySelector('.cv-count'),
      prev=grp.querySelector('[data-dir="-1"]'),next=grp.querySelector('[data-dir="1"]'),
      prog=grp.querySelector('.cv-prog'),thumb=prog.firstElementChild,raf=0,st=1,tail=0;
  function measure(){
    st=n>1?cards[1].offsetLeft-cards[0].offsetLeft:car.clientWidth;
    var fits=car.scrollWidth<=car.clientWidth+2;
    grp.classList.toggle('fits',fits||n<2);
    var w=Math.max(12,Math.min(100,car.clientWidth/car.scrollWidth*100));
    thumb.style.width=w+'%';
    upd();
  }
  function upd(){
    raf=0;
    var max=car.scrollWidth-car.clientWidth,sl=car.scrollLeft;
    var idx=sl>=max-2?n-1:Math.round(sl/st);if(idx<0)idx=0;if(idx>n-1)idx=n-1;
    var t=pad2(idx+1);if(cnt.firstChild.textContent!==t)cnt.firstChild.textContent=t;
    prev.setAttribute('aria-disabled',sl<=2?'true':'false');
    next.setAttribute('aria-disabled',sl>=max-2?'true':'false');
    var pw=prog.clientWidth,tw=thumb.offsetWidth;
    thumb.style.transform='translate3d('+(max>0?sl/max*(pw-tw):0)+'px,0,0)';
  }
  function go(dir){
    var per=Math.max(1,Math.floor((car.clientWidth-16)/st))*st;
    car.scrollBy({left:dir*per,behavior:REDUCED?'auto':'smooth'});
  }
  car.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(upd)},{passive:true});
  car.addEventListener('keydown',function(e){
    if(e.target!==car&&e.target.closest('textarea,input'))return;
    if(e.key==='ArrowRight'){e.preventDefault();go(1)}
    else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}
    else if(e.key==='Home'){e.preventDefault();car.scrollTo({left:0,behavior:REDUCED?'auto':'smooth'})}
    else if(e.key==='End'){e.preventDefault();car.scrollTo({left:car.scrollWidth,behavior:REDUCED?'auto':'smooth'})}
  });
  car._go=go;car._measure=measure;
  measure();
}
var rz;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){document.querySelectorAll('.cv').forEach(function(c){c._measure&&c._measure()})},150)});
window.addEventListener('load',function(){document.querySelectorAll('.cv').forEach(function(c){c._measure&&c._measure()})});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){document.querySelectorAll('.cv').forEach(function(c){c._measure&&c._measure()})});

/* ---------- carrinho ---------- */
function count(){return Object.keys(cart).reduce(function(a,k){return a+cart[k].q},0)}
function total(){return Object.keys(cart).reduce(function(a,k){return a+cart[k].q*unitPrice(k)},0)}
function save(){store.set('dvv_cart',cart)}
function saveForm(){store.set('dvv_form',form)}
function updBar(){
  var n=count();$('#cartCount').textContent=n;
  var b=$('#cartbar');b.classList.toggle('on',n>0&&!$('#ov').classList.contains('on'));
  $('#cbTxt').textContent='Ver pedido · '+n+(n===1?' item':' itens');$('#cbTot').textContent=brl(total());
}
var tt;function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){e.classList.remove('on')},1500)}
function inc(id){cart[id]=cart[id]||{q:0,obs:''};cart[id].q++;save();refreshCtls();updBar();if(cart[id].q===1&&!$('#ov').classList.contains('on'))toast('Adicionado: '+lineLabel(id))}
function dec(id){if(!cart[id])return;cart[id].q--;if(cart[id].q<=0)delete cart[id];save();refreshCtls();updBar()}

/* ---------- mensagem do WhatsApp ---------- */
function waText(){
  var ks=Object.keys(cart);
  var t='*Pedido Divina Vina* (feito pelo cardápio digital)\n\n*Itens*\n';
  ks.forEach(function(k){var c=cart[k],m=itemOf(k);
    t+=c.q+'x '+lineLabel(k)+' — '+brl(c.q*unitPrice(k))+(c.q>1?' ('+brl(unitPrice(k))+' cada)':'')+'\n';
    var ad=kAdds(k);if(ad.length)t+='   Adicionais: '+ad.map(function(i){return addLabel(m,i)}).join(', ')+'\n';
    if(c.obs&&String(c.obs).trim())t+='   Obs: '+String(c.obs).trim().replace(/\s*\n\s*/g,' ')+'\n';
  });
  t+='\n*Total dos itens: '+brl(total())+'*\nPagamento e taxa de entrega: a combinar no WhatsApp.\n\n';
  var nome=(form.nome||'').trim(),mesa=(form.mesa||'').trim(),end=(form.end||'').trim();
  t+='*Nome:* '+nome+'\n';
  if(form.modo==='mesa'){t+='*Mesa:* '+mesa+'\n'}
  else if(form.modo==='entrega'){t+='*Entrega:* sim\n*Endereço de entrega:* '+end+'\n'}
  else{t+='*Mesa (nº) ou entrega:* \n*Endereço de entrega (se for entrega):* \n'}
  return t;
}
function waLink(){return 'https://wa.me/'+INFO.wa+'?text='+encodeURIComponent(waText())}
function updWa(){var a=$('#sendWa');if(a)a.href=waLink();var p=$('#waPre');if(p)p.textContent=waText()}

/* ---------- folhas ---------- */
var lastFocus=null;
function openSheet(html,v,lbl){view=v;lastFocus=document.activeElement;var s=$('#sheet');s.innerHTML=html;s.className='sheet'+(v==='detail'?' is-det':'');s.setAttribute('aria-label',lbl||'Janela');s.setAttribute('tabindex','-1');
  $('#ov').classList.add('on');s.scrollTop=0;document.body.style.overflow='hidden';$('#toast').classList.remove('on');updBar();s.focus({preventScroll:true})}
function closeSheet(){view=null;det=null;$('#ov').classList.remove('on');document.body.style.overflow='';updBar();
  if(lastFocus&&lastFocus.isConnected&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}lastFocus=null}
function cartHtml(){
  var ks=Object.keys(cart);
  var h='<div class="sh-top"><h2>Seu pedido</h2><button class="x" type="button" data-close aria-label="Fechar">✕</button></div>';
  if(!ks.length)return h+'<div class="empty">Seu pedido está vazio.<br>Adicione itens do cardápio.</div><button class="sec-btn" type="button" data-close>Ver cardápio</button>';
  h+=ks.map(function(k){var c=cart[k],m=itemOf(k);
    var sz=kSize(k),ad=kAdds(k);
    return '<div class="line"><div class="r1"><span class="nm">'+esc(m.name)+((sz||m.por)?'<small>'+esc(sz||m.por)+' · '+brl(unitPrice(k))+' cada</small>':'<small>'+brl(unitPrice(k))+' cada</small>')+(ad.length?'<small class="ladd">Adicionais: '+esc(ad.map(function(i){return addLabel(m,i)}).join(', '))+'</small>':'')+'</span><span class="lp">'+brl(c.q*unitPrice(k))+'</span></div><div class="qty"><div class="stepper"><button type="button" data-cdec="'+k+'" aria-label="Tirar um">−</button><span>'+c.q+'</span><button type="button" data-cinc="'+k+'" aria-label="Mais um">+</button></div></div><textarea rows="1" data-obs="'+k+'" placeholder="Observação (ex.: sem cebola, molho à parte)">'+esc(c.obs||'')+'</textarea></div>'}).join('');
  h+='<div class="tot"><span>Total dos itens</span><span>'+brl(total())+'</span></div>';
  h+='<p class="fine">Pagamento e taxa de entrega: a combinar no WhatsApp.</p>';
  h+='<div class="form"><h3>Seus dados</h3>'+
     '<label for="fNome">Nome</label><input type="text" id="fNome" autocomplete="name" value="'+esc(form.nome||'')+'" placeholder="Seu nome">'+
     '<label>Mesa ou entrega</label><div class="seg" role="group" aria-label="Mesa ou entrega"><button type="button" data-modo="mesa" class="'+(form.modo==='mesa'?'on':'')+'">Mesa</button><button type="button" data-modo="entrega" class="'+(form.modo==='entrega'?'on':'')+'">Entrega</button></div>'+
     '<div id="boxMesa" class="'+(form.modo==='mesa'?'':'hide')+'"><label for="fMesa">Número da mesa</label><input type="text" id="fMesa" inputmode="numeric" value="'+esc(form.mesa||'')+'" placeholder="Ex.: 12"></div>'+
     '<div id="boxEnd" class="'+(form.modo==='entrega'?'':'hide')+'"><label for="fEnd">Endereço de entrega</label><input type="text" id="fEnd" autocomplete="street-address" value="'+esc(form.end||'')+'" placeholder="Rua, número, bairro"></div></div>';
  h+='<a class="send" id="sendWa" href="'+waLink()+'" target="_blank" rel="noopener">Enviar pedido pelo WhatsApp</a>';
  h+='<p class="fine">Este site não envia o pedido sozinho: o WhatsApp da Divina Vina abre com a mensagem pronta e você toca em enviar. O que não estiver preenchido fica em branco na mensagem, para você completar lá.</p>';
  h+='<details class="prev"><summary>Ver a mensagem que será enviada</summary><pre class="wa-pre" id="waPre">'+esc(waText())+'</pre></details>';
  return h;
}
function openCart(){openSheet(cartHtml(),'cart','Seu pedido')}
function rerenderCart(){var st=$('#sheet').scrollTop;$('#sheet').innerHTML=cartHtml();$('#sheet').scrollTop=st;updBar()}
var det=null;
function detCta(){
  var m=byId[det.id],inCart=!!cart[detKey()];
  return (inCart?'Atualizar · ':'Adicionar · ')+brl(det.q*unitPrice(detKey()));
}
function detKey(){var m=byId[det.id];if(m.sizes)return m.id+'@'+(det.size||m.sizes[0].por);var a=(det.adds||[]).slice().sort(function(x,y){return x-y});return a.length?m.id+'#'+a.join(','):String(m.id)}
function addsHtml(m){
  var L=addsFor(m);if(!L.length)return '';
  return '<div class="det-l" id="dAddsT">Adicionais (opcional)</div><div class="adds" role="group" aria-labelledby="dAddsT">'+L.map(function(a,i){
    var on=(det.adds||[]).indexOf(i)>=0;
    return '<label class="addon"><input type="checkbox" data-add="'+i+'"'+(on?' checked':'')+'><span class="an">'+esc(a[0])+'</span><span class="ap">'+(a[1]?'+ '+brl(a[1]):'Grátis')+'</span></label>'}).join('')+'</div>';
}
function detailHtml(m){
  var d=isDrink(m),inCart=!!cart[detKey()];
  return '<div class="det"><div class="det-bar"><button class="x det-x" type="button" data-close aria-label="Fechar">✕</button></div>'+
    '<div class="det-media" id="detMedia"><img class="det-img'+(d?' contain':'')+'" src="'+photo(m)+'" alt="'+esc(label(m))+'" width="'+(d?800:1000)+'" height="'+(d?1000:800)+'">'+
    (m.model?'<button type="button" class="det-3d" data-3d="'+m.id+'" aria-pressed="false">Ver em 3D</button>':'')+'</div>'+
    '<div class="det-in"><h2>'+esc(m.name)+'</h2>'+(m.por?'<div class="por">'+esc(m.por)+'</div>':'')+
    (m.desc?'<p class="desc">'+esc(m.desc)+'</p>':'')+
    (m.sizes?sizeSel(m,det.size||m.sizes[0].por,'data-dsz'):'')+
    '<div class="det-price"><span class="price" id="dPrice">'+brl(unitPrice(detKey()))+'</span>'+'</div>'+
    addsHtml(m)+
    '<label class="det-l" for="dObs">Observação</label>'+
    '<textarea id="dObs" rows="2" placeholder="Observação (ex.: sem cebola, molho à parte)">'+esc(det.obs||'')+'</textarea>'+
    (inCart?'<button class="det-rm" type="button" data-det-rm>Remover do pedido</button>':'')+'</div>'+
    '<div class="det-foot"><div class="stepper" role="group" aria-label="Quantidade"><button type="button" data-dq="-1" aria-label="Diminuir quantidade">−</button><span id="dQ" aria-live="polite">'+det.q+'</span><button type="button" data-dq="1" aria-label="Aumentar quantidade">+</button></div>'+
    '<button class="det-cta" type="button" data-det-add id="dCta">'+detCta()+'</button></div></div>';
}
function openDetail(id){var m=byId[id];if(m.sizes&&!selSize[id])selSize[id]=m.sizes[0].por;var bk=m.sizes?id+'@'+selSize[id]:String(id),c=cart[bk];det={id:id,q:c?c.q:1,obs:c?(c.obs||''):'',adds:c&&c.adds?c.adds.slice():[],size:m.sizes?selSize[id]:''};openSheet(detailHtml(m),'detail',label(m))}
function detSync(){var k=detKey();$('#dCta').textContent=detCta();var p=$('#dPrice');if(p)p.textContent=brl(unitPrice(k))}

/* ---------- 3D (carrega só quando o cliente toca em "Ver em 3D") ---------- */
var MVP=null;
function loadMV(){
  if(MVP)return MVP;
  MVP=new Promise(function(ok,fail){
    window.ModelViewerElement={dracoDecoderLocation:new URL('vendor/draco/',location.href).href};
    var s=document.createElement('script');s.type='module';s.src='vendor/model-viewer.min.js?v=20261207b';
    s.onerror=function(){MVP=null;fail()};
    s.onload=function(){customElements.whenDefined('model-viewer').then(ok)};
    document.head.appendChild(s);
  });
  return MVP;
}
function toggle3d(btn){
  var m=byId[btn.getAttribute('data-3d')],box=$('#detMedia'),cur=box.querySelector('model-viewer'),img=box.querySelector('img');
  if(cur){cur.remove();var l=box.querySelector('.mv-load');if(l)l.remove();img.hidden=false;btn.textContent='Ver em 3D';btn.setAttribute('aria-pressed','false');return}
  btn.textContent='Carregando 3D…';btn.disabled=true;
  loadMV().then(function(){
    if(!box.isConnected)return;
    var mv=document.createElement('model-viewer');
    mv.className='det-mv';mv.setAttribute('alt',label(m)+' em 3D');
    mv.setAttribute('src',m.model);
    ['camera-controls','auto-rotate','ar'].forEach(function(k){mv.setAttribute(k,'')});
    mv.setAttribute('touch-action','pan-y');mv.setAttribute('auto-rotate-delay','60000');mv.setAttribute('rotation-per-second','16deg');
    mv.setAttribute('camera-orbit','25deg 68deg 80%');mv.setAttribute('min-camera-orbit','auto auto 50%');mv.setAttribute('max-camera-orbit','auto auto 140%');mv.setAttribute('environment-image','neutral');mv.setAttribute('tone-mapping','neutral');
    mv.setAttribute('exposure','1.05');mv.setAttribute('shadow-intensity','1');mv.setAttribute('field-of-view','30deg');mv.setAttribute('interaction-prompt','none');
    mv.setAttribute('ar-modes','webxr scene-viewer quick-look');mv.setAttribute('ar-scale','fixed');mv.setAttribute('ar-placement','floor');
    mv.innerHTML='<div slot="progress-bar"></div><button type="button" slot="ar-button" class="ar-btn">Ver na mesa (AR)</button>';
    var ld=document.createElement('div');ld.className='mv-load';ld.textContent='Carregando modelo…';
    mv.addEventListener('load',function(){ld.remove();mv.setAttribute('data-ready','')});
    mv.addEventListener('error',function(){ld.textContent='Não foi possível abrir o 3D agora.'});
    img.hidden=true;box.insertBefore(mv,img);box.appendChild(ld);
    btn.disabled=false;btn.textContent='Ver foto';btn.setAttribute('aria-pressed','true');
  }).catch(function(){btn.disabled=false;btn.textContent='Ver em 3D';toast('3D indisponível agora. Tente de novo.')});
}

/* ---------- eventos ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('button,a,[data-open]');if(!t)return;
  if(t.hasAttribute('data-3d')){toggle3d(t);return}
  if(t.hasAttribute('data-csz')){selSize[t.getAttribute('data-csz')]=t.getAttribute('data-sz');refreshCtls();return}
  if(t.hasAttribute('data-dsz')&&det){det.size=t.getAttribute('data-sz');selSize[det.id]=det.size;
    document.querySelectorAll('[data-dsz]').forEach(function(b){var on=b===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
    var c=cart[detKey()];det.q=c?c.q:1;det.obs=c?(c.obs||''):'';var o=$('#dObs');if(o)o.value=det.obs;$('#dQ').textContent=det.q;detSync();refreshCtls();return}
  if(t.hasAttribute('data-inc')){inc(t.getAttribute('data-inc'));if(view==='cart')rerenderCart();return}
  if(t.hasAttribute('data-dec')){dec(t.getAttribute('data-dec'));return}
  if(t.hasAttribute('data-cinc')){inc(t.getAttribute('data-cinc'));rerenderCart();return}
  if(t.hasAttribute('data-cdec')){dec(t.getAttribute('data-cdec'));rerenderCart();return}
  if(t.hasAttribute('data-close')){closeSheet();return}
  if(t.hasAttribute('data-modo')){form.modo=t.getAttribute('data-modo');saveForm();
    document.querySelectorAll('[data-modo]').forEach(function(b){b.classList.toggle('on',b===t)});
    $('#boxMesa').classList.toggle('hide',form.modo!=='mesa');$('#boxEnd').classList.toggle('hide',form.modo!=='entrega');updWa();return}
  if(t.hasAttribute('data-dir')){if(t.getAttribute('aria-disabled')==='true')return;var car=t.closest('.grp').querySelector('.cv');car._go(+t.getAttribute('data-dir'));return}
  if(t.hasAttribute('data-dq')&&det){det.q=Math.max(1,Math.min(99,det.q+ +t.getAttribute('data-dq')));$('#dQ').textContent=det.q;$('#dCta').textContent=detCta();return}
  if(t.hasAttribute('data-det-add')&&det){var id=det.id,o=(det.obs||'').trim(),was=!!cart[id];var dk=detKey();was=!!cart[dk];cart[dk]={q:det.q,obs:o,adds:(det.adds||[]).slice().sort(function(x,y){return x-y})};save();closeSheet();refreshCtls();updBar();toast((was?'Pedido atualizado: ':'Adicionado: ')+lineLabel(dk));return}
  if(t.hasAttribute('data-det-rm')&&det){delete cart[detKey()];save();closeSheet();refreshCtls();updBar();return}
  if(t.hasAttribute('data-open')&&!e.target.closest('a')){openDetail(t.getAttribute('data-open'));return}
  if(t.id==='cartTop'||t.id==='cartbar'){openCart();return}
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&view)closeSheet();
  if(e.key==='Tab'&&view){
    var f=[].slice.call($('#sheet').querySelectorAll('button,a[href],input,textarea,summary')).filter(function(x){return !x.disabled&&x.offsetParent!==null});
    if(!f.length)return;var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===a||document.activeElement===$('#sheet'))){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  }
});
document.addEventListener('change',function(e){
  var t=e.target;if(!det||!t.hasAttribute||!t.hasAttribute('data-add'))return;
  var i=+t.getAttribute('data-add'),a=det.adds||(det.adds=[]),p=a.indexOf(i);
  if(t.checked&&p<0)a.push(i);if(!t.checked&&p>=0)a.splice(p,1);detSync();
});
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.id==='dObs'&&det){det.obs=t.value;return}
  if(t.hasAttribute&&t.hasAttribute('data-obs')){var c=cart[t.getAttribute('data-obs')];if(c){c.obs=t.value;save();updWa()}}
  if(t.id==='fNome'){form.nome=t.value;saveForm();updWa()}
  if(t.id==='fMesa'){form.mesa=t.value;saveForm();updWa()}
  if(t.id==='fEnd'){form.end=t.value;saveForm();updWa()}
});
$('#ov').addEventListener('click',function(e){if(e.target===this)closeSheet()});

/* destaque do chip (aba ativa) */
var spy=0,curChip=-1;
function onScroll(){
  spy=0;var y=window.scrollY+150,cur=0;
  CHIPS.forEach(function(c,i){var el=document.getElementById(c.id);if(el&&el.getBoundingClientRect().top+window.scrollY<=y)cur=i});
  if(cur===curChip)return;curChip=cur;
  var els=document.querySelectorAll('.chip');
  els.forEach(function(c,i){c.classList.toggle('on',i===cur);if(i===cur)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')});
  var on=els[cur];if(on)try{$('#chips').scrollTo({left:on.offsetLeft-30,behavior:'auto'})}catch(_){}
}
window.addEventListener('scroll',function(){if(!spy)spy=requestAnimationFrame(onScroll)},{passive:true});

/* ---------- init ---------- */
renderMenu();updBar();

/* ---------- splash ---------- */
function endSplash(){var s=$('#splash');if(!s||s.classList.contains('out'))return;s.classList.add('out');setTimeout(function(){s.remove()},700)}
$('#skip').addEventListener('click',endSplash);
$('#splash').addEventListener('click',endSplash);
if(/[?&]pular=1/.test(location.search))$('#splash').remove();else if(!/[?&]hold=1/.test(location.search))setTimeout(endSplash,3900);
})();
