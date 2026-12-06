(function(){
'use strict';
var MENU=window.DV_MENU, INFO=window.DV_INFO;
var $=function(s,r){return (r||document).querySelector(s)};
var brl=function(n){return 'R$ '+n.toFixed(2).replace('.',',')};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var byId={};MENU.forEach(function(m){byId[m.id]=m});
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var cart=store.get('dvv_cart',{});            // {id:{q,obs}}
var form=store.get('dvv_form',{nome:'',modo:'',mesa:'',end:''});
var view=null;                                // 'cart' | 'detail' | null
Object.keys(cart).forEach(function(k){if(!byId[k]||!(cart[k].q>0))delete cart[k]});

function label(m){return m.name+(m.por?' ('+m.por+')':'')}
function photo(m,t){return 'fotos/'+(m.id<10?'0':'')+m.id+(t?'-t':'')+'.webp'}
function isDrink(m){return m.cat==='Bebidas'}

/* ---------- topo / rodapé ---------- */
$('#topstrip').textContent=INFO.horario;
$('#heroInfo').innerHTML=esc(INFO.horario)+'<br>'+esc(INFO.endereco);
$('#footInfo').innerHTML=
  '<dt>Horário</dt><dd>'+esc(INFO.horario)+'</dd>'+
  '<dt>Endereço</dt><dd>'+esc(INFO.endereco)+'</dd>'+
  '<dt>WhatsApp</dt><dd><a href="https://wa.me/'+INFO.wa+'" target="_blank" rel="noopener">'+esc(INFO.waIntl)+'</a></dd>'+
  '<dt>Instagram</dt><dd><a href="https://www.instagram.com/'+INFO.instagram+'/" target="_blank" rel="noopener">@'+esc(INFO.instagram)+'</a></dd>';

/* ---------- 3D (modelos de exemplo já existentes) ---------- */
var M3={
 trad:{src:'media/models/tradicional_scan.glb',ios:'media/usdz/tradicional_scan.usdz',poster:'media/img/poster-tradicional.jpg',orbit:'30deg 62deg 112%',alt:'Modelo 3D de exemplo de um cachorro-quente',note:'Modelo de exemplo (pão com salsicha escaneado por terceiros). Não é o lanche real; na versão final, vira o 3D do lanche da casa.'},
 esp:{src:'media/models/especial25.glb',ios:'media/usdz/especial25.usdz',poster:'media/img/poster-especial25.jpg',orbit:'20deg 68deg 140%',alt:'Modelo 3D de exemplo de um lanche em pão comprido',note:'Modelo de exemplo (sanduíche de pão comprido escaneado por terceiros). Não é o lanche real; na versão final, vira o 3D do lanche da casa.'},
 xbacon:{src:'media/models/xbacon.glb',ios:'media/usdz/xbacon.usdz',poster:'media/img/poster-xbacon.jpg',orbit:'30deg 68deg 112%',alt:'Modelo 3D de exemplo de um hambúrguer',note:'Modelo de exemplo (hambúrguer escaneado por terceiros). Não é o lanche real; na versão final, vira o 3D do lanche da casa.'}
};
var HERO=MENU.filter(function(m){return m.model});

function addCtl(m){
  var q=cart[m.id]?cart[m.id].q:0;
  return q?'<div class="stepper"><button type="button" data-dec="'+m.id+'" aria-label="Tirar um">−</button><span>'+q+'</span><button type="button" data-inc="'+m.id+'" aria-label="Mais um">+</button></div>'
          :'<button type="button" class="add" data-inc="'+m.id+'" aria-label="Adicionar '+esc(label(m))+'">Adicionar</button>';
}
function renderRail(){
  $('#rail').innerHTML=HERO.map(function(m){var c=M3[m.model];
    return '<article class="c3" id="d-'+m.model+'"><div class="stage"><model-viewer src="'+c.src+'" ios-src="'+c.ios+'" poster="'+c.poster+'" alt="'+c.alt+'" camera-controls touch-action="pan-y" auto-rotate rotation-per-second="16deg" ar ar-modes="webxr scene-viewer quick-look" ar-scale="fixed" environment-image="neutral" tone-mapping="neutral" exposure="1.05" shadow-intensity="1.1" shadow-softness="0.8" camera-orbit="'+c.orbit+'" min-camera-orbit="auto auto 100%" max-camera-orbit="auto auto 230%" field-of-view="30deg" interaction-prompt="none" loading="lazy" reveal="auto"><button slot="ar-button" class="ar-btn" type="button">Ver na mesa</button></model-viewer><span class="tag3d">3D</span><span class="hint">Gire com o dedo</span></div>'+
    '<div class="info"><h3>'+esc(m.name)+'</h3>'+(m.por?'<div class="por">'+esc(m.por)+'</div>':'')+'<div class="price">'+brl(m.price)+'</div><div data-ctl="'+m.id+'">'+addCtl(m)+'</div><a class="go-item" href="#it-'+m.id+'">Ver no cardápio</a><p class="model-note">'+c.note+'</p></div></article>'}).join('');
}

/* ---------- cardápio ---------- */
function slug(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
var CATS=[];MENU.forEach(function(m){var c=CATS.filter(function(x){return x.name===m.cat})[0];if(!c){c={name:m.cat,groups:[]};CATS.push(c)}
  var g=c.groups.filter(function(x){return x.por===m.por})[0];if(!g){g={por:m.por,items:[]};c.groups.push(g)}g.items.push(m)});
function grpTitle(c,g){return g.por||'Hambúrguer'}
function grpId(c,g){return 'g-'+slug(c.name)+'-'+slug(g.por||'hamburguer')}
function itemHtml(m){
  var d=isDrink(m);
  return '<article class="it'+(d?' drink':'')+'" id="it-'+m.id+'"><button type="button" class="ph" data-open="'+m.id+'" aria-label="Ver foto de '+esc(label(m))+'"><img src="'+photo(m,1)+'" alt="'+esc(label(m))+'" loading="lazy" decoding="async" width="104" height="104"></button>'+
    '<div class="mid"><h3 data-open="'+m.id+'" role="button" tabindex="0">'+esc(m.name)+(m.model?'<a class="b3d" href="#d-'+m.model+'">3D</a>':'')+'</h3>'+
    (m.desc?'<p class="desc">'+esc(m.desc)+'</p>':'')+
    '<div class="buy"><span class="price">'+brl(m.price)+'</span><div data-ctl="'+m.id+'">'+addCtl(m)+'</div></div></div></article>';
}
function renderMenu(){
  $('#menu').innerHTML=CATS.map(function(c){
    return '<section class="cat" id="cat-'+slug(c.name)+'"><h2>'+esc(c.name)+'</h2>'+c.groups.map(function(g){
      return '<div class="grp" id="'+grpId(c,g)+'"><h3>'+esc(grpTitle(c,g))+'</h3><div class="items">'+g.items.map(itemHtml).join('')+'</div></div>'}).join('')+'</section>'}).join('');
  var chips=[{href:'#em3d',t:'Em 3D',id:'em3d'}];
  CATS.forEach(function(c){
    if(c.groups.length<=3)c.groups.forEach(function(g){chips.push({href:'#'+grpId(c,g),t:(g.por?c.name+' '+g.por:grpTitle(c,g)),id:grpId(c,g)})});
    else chips.push({href:'#cat-'+slug(c.name),t:c.name,id:'cat-'+slug(c.name)});
  });
  CHIPS=chips;
  $('#chips').innerHTML=chips.map(function(c,i){return '<a class="chip'+(i===0?' on':'')+'" href="'+c.href+'">'+esc(c.t)+'</a>'}).join('');
}
var CHIPS=[];
function refreshCtls(){
  document.querySelectorAll('[data-ctl]').forEach(function(el){var m=byId[el.getAttribute('data-ctl')];el.innerHTML=addCtl(m)});
}

/* ---------- carrinho ---------- */
function count(){return Object.keys(cart).reduce(function(a,k){return a+cart[k].q},0)}
function total(){return Object.keys(cart).reduce(function(a,k){return a+cart[k].q*byId[k].price},0)}
function save(){store.set('dvv_cart',cart)}
function saveForm(){store.set('dvv_form',form)}
function updBar(){
  var n=count();$('#cartCount').textContent=n;
  var b=$('#cartbar');b.classList.toggle('on',n>0&&!$('#ov').classList.contains('on'));
  $('#cbTxt').textContent='Ver pedido · '+n+(n===1?' item':' itens');$('#cbTot').textContent=brl(total());
}
var tt;function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){e.classList.remove('on')},1500)}
function inc(id){cart[id]=cart[id]||{q:0,obs:''};cart[id].q++;save();refreshCtls();updBar();if(cart[id].q===1&&!$('#ov').classList.contains('on'))toast('Adicionado: '+label(byId[id]))}
function dec(id){if(!cart[id])return;cart[id].q--;if(cart[id].q<=0)delete cart[id];save();refreshCtls();updBar()}

/* ---------- mensagem do WhatsApp ---------- */
function waText(){
  var ks=Object.keys(cart);
  var t='*Pedido Divina Vina* (feito pelo cardápio 3D)\n\n*Itens*\n';
  ks.forEach(function(k){var c=cart[k],m=byId[k];
    t+=c.q+'x '+label(m)+' — '+brl(c.q*m.price)+(c.q>1?' ('+brl(m.price)+' cada)':'')+'\n';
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
function openSheet(html,v){view=v;$('#sheet').innerHTML=html;$('#ov').classList.add('on');$('#sheet').scrollTop=0;document.body.style.overflow='hidden';$('#toast').classList.remove('on');updBar()}
function closeSheet(){view=null;$('#ov').classList.remove('on');document.body.style.overflow='';updBar()}
function cartHtml(){
  var ks=Object.keys(cart);
  var h='<div class="sh-top"><h2>Seu pedido</h2><button class="x" type="button" data-close aria-label="Fechar">✕</button></div>';
  if(!ks.length)return h+'<div class="empty">Seu pedido está vazio.<br>Adicione itens do cardápio.</div><button class="sec-btn" type="button" data-close>Ver cardápio</button>';
  h+=ks.map(function(k){var c=cart[k],m=byId[k];
    return '<div class="line"><div class="r1"><span class="nm">'+esc(m.name)+(m.por?'<small>'+esc(m.por)+' · '+brl(m.price)+' cada</small>':'<small>'+brl(m.price)+' cada</small>')+'</span><span class="lp">'+brl(c.q*m.price)+'</span></div><div class="qty"><div class="stepper"><button type="button" data-cdec="'+k+'" aria-label="Tirar um">−</button><span>'+c.q+'</span><button type="button" data-cinc="'+k+'" aria-label="Mais um">+</button></div></div><textarea rows="1" data-obs="'+k+'" placeholder="Observação (ex.: sem cebola, molho à parte)">'+esc(c.obs||'')+'</textarea></div>'}).join('');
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
function openCart(){openSheet(cartHtml(),'cart')}
function rerenderCart(){var st=$('#sheet').scrollTop;$('#sheet').innerHTML=cartHtml();$('#sheet').scrollTop=st;updBar()}
function detailHtml(m){
  var d=isDrink(m);
  return '<div class="det"><div class="sh-top"><span></span><button class="x" type="button" data-close aria-label="Fechar">✕</button></div>'+
    '<img class="det-img'+(d?' contain':'')+'" src="'+photo(m)+'" alt="'+esc(label(m))+'">'+
    '<h2>'+esc(m.name)+'</h2>'+(m.por?'<div class="por">'+esc(m.por)+'</div>':'')+
    (m.desc?'<p class="desc">'+esc(m.desc)+'</p>':'')+
    '<div class="buy"><span class="price">'+brl(m.price)+'</span><div data-ctl="'+m.id+'">'+addCtl(m)+'</div></div></div>';
}
function openDetail(id){openSheet(detailHtml(byId[id]),'detail')}

/* ---------- eventos ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('button,a,[data-open]');if(!t)return;
  if(t.hasAttribute('data-inc')){inc(t.getAttribute('data-inc'));if(view==='cart')rerenderCart();return}
  if(t.hasAttribute('data-dec')){dec(t.getAttribute('data-dec'));return}
  if(t.hasAttribute('data-cinc')){inc(t.getAttribute('data-cinc'));rerenderCart();return}
  if(t.hasAttribute('data-cdec')){dec(t.getAttribute('data-cdec'));rerenderCart();return}
  if(t.hasAttribute('data-close')){closeSheet();return}
  if(t.hasAttribute('data-modo')){form.modo=t.getAttribute('data-modo');saveForm();
    document.querySelectorAll('[data-modo]').forEach(function(b){b.classList.toggle('on',b===t)});
    $('#boxMesa').classList.toggle('hide',form.modo!=='mesa');$('#boxEnd').classList.toggle('hide',form.modo!=='entrega');updWa();return}
  if(t.hasAttribute('data-open')&&!e.target.closest('a')){openDetail(t.getAttribute('data-open'));return}
  if(t.id==='cartTop'||t.id==='cartbar'){openCart();return}
});
document.addEventListener('keydown',function(e){
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('h3[data-open]')){e.preventDefault();openDetail(e.target.getAttribute('data-open'))}
  if(e.key==='Escape'&&view)closeSheet();
});
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.hasAttribute&&t.hasAttribute('data-obs')){var c=cart[t.getAttribute('data-obs')];if(c){c.obs=t.value;save();updWa()}}
  if(t.id==='fNome'){form.nome=t.value;saveForm();updWa()}
  if(t.id==='fMesa'){form.mesa=t.value;saveForm();updWa()}
  if(t.id==='fEnd'){form.end=t.value;saveForm();updWa()}
});
$('#ov').addEventListener('click',function(e){if(e.target===this)closeSheet()});

/* destaque do chip */
var tk;
function onScroll(){
  var y=window.scrollY+150,cur=0;
  CHIPS.forEach(function(c,i){var el=document.getElementById(c.id);if(el&&el.getBoundingClientRect().top+window.scrollY<=y)cur=i});
  var els=document.querySelectorAll('.chip');
  els.forEach(function(c,i){c.classList.toggle('on',i===cur)});
  var on=els[cur];if(on)try{$('#chips').scrollTo({left:on.offsetLeft-30,behavior:'auto'})}catch(_){}
}
window.addEventListener('scroll',function(){if(tk)return;tk=setTimeout(function(){tk=0;onScroll()},120)},{passive:true});

/* ---------- init ---------- */
renderRail();renderMenu();updBar();
})();
