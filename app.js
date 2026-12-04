(function(){
'use strict';
var MENU=window.DV_MENU, WA='5541996331172', BRENDI='https://menu.brendi.com.br/divina-vina-cidade-industrial-de-curitiba';
var $=function(s,r){return (r||document).querySelector(s)};
var brl=function(n){return 'R$ '+n.toFixed(2).replace('.',',')};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var byId={};MENU.forEach(function(m){byId[m.id]=m});
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var cart=store.get('dv_cart',{});   // {id:{q,obs}}
var who=store.get('dv_who','');
var gobs='';
Object.keys(cart).forEach(function(k){if(!byId[k]||!(cart[k].q>0))delete cart[k]});

/* ---------- 3D items ---------- */
var M3={
 trad:{src:'media/models/tradicional_scan.glb',ios:'media/usdz/tradicional_scan.usdz',poster:'media/img/poster-tradicional.jpg',orbit:'30deg 62deg 112%',alt:'Modelo 3D de exemplo de um pão com salsicha',note:'Modelo de exemplo (pão com salsicha escaneado por terceiros). Na versão final, vira o escaneamento do lanche real.'},
 esp:{src:'media/models/especial25.glb',ios:'media/usdz/especial25.usdz',poster:'media/img/poster-especial25.jpg',orbit:'20deg 68deg 140%',alt:'Modelo 3D de exemplo de um lanche no pão de 25 centímetros',note:'Modelo de exemplo (sanduíche de pão comprido escaneado por terceiros), em 25 cm. Não é o lanche real.'},
 xbacon:{src:'media/models/xbacon.glb',ios:'media/usdz/xbacon.usdz',poster:'media/img/poster-xbacon.jpg',orbit:'30deg 68deg 112%',alt:'Modelo 3D de exemplo de um hambúrguer artesanal',note:'Modelo de exemplo (hambúrguer escaneado por terceiros, com ovo e queijo). Não é o lanche real.'}
};
var HERO=['trad','esp','xbacon'];
var heroItem={};MENU.forEach(function(m){if(m.model)heroItem[m.model]=m});

function priceHtml(m){return '<div class="price">'+(m.from_?'<small>a partir de</small>':'')+brl(m.price)+'</div>'}
function addCtl(m,mini){
  var q=cart[m.id]?cart[m.id].q:0;
  if(mini){
    return q?'<div class="mini-st"><button data-dec="'+m.id+'" aria-label="Tirar um">−</button><span>'+q+'</span><button data-inc="'+m.id+'" aria-label="Mais um">+</button></div>'
            :'<button class="mini-add" data-inc="'+m.id+'" aria-label="Adicionar '+esc(m.name)+'">+</button>';
  }
  return q?'<div class="stepper"><button data-dec="'+m.id+'" aria-label="Tirar um">−</button><span>'+q+' no pedido</span><button data-inc="'+m.id+'" aria-label="Mais um">+</button></div>'
          :'<button class="add" data-inc="'+m.id+'">Adicionar ao pedido</button>';
}
function renderRail(){
  $('#rail').innerHTML=HERO.map(function(k){var m=heroItem[k],c=M3[k];
    return '<article class="c3" id="d-'+k+'"><div class="stage"><model-viewer src="'+c.src+'" ios-src="'+c.ios+'" poster="'+c.poster+'" alt="'+c.alt+'" camera-controls touch-action="pan-y" auto-rotate rotation-per-second="16deg" ar ar-modes="webxr scene-viewer quick-look" ar-scale="fixed" environment-image="neutral" tone-mapping="neutral" exposure="1.05" shadow-intensity="1.1" shadow-softness="0.8" camera-orbit="'+c.orbit+'" min-camera-orbit="auto auto 100%" max-camera-orbit="auto auto 230%" field-of-view="30deg" interaction-prompt="none" loading="eager" reveal="auto"><button slot="ar-button" class="ar-btn">Ver na mesa</button></model-viewer><span class="tag3d">3D</span><span class="hint">Gire com o dedo</span></div>'+
    '<div class="info"><h3>'+esc(m.name)+'</h3>'+priceHtml(m)+'<p class="desc">'+esc(m.desc)+'</p><div data-ctl="'+m.id+'">'+addCtl(m)+'</div><a class="brendi-i" href="'+brendiItem(m)+'" target="_blank" rel="noopener">Pedir este no Brendi</a><p class="model-note">'+c.note+'</p></div></article>'}).join('');
}
function icon(m){var s=m.sec;if(s==='Bebidas')return ['bl','🥤'];if(s==='Combos')return ['yl','🎉'];if(s.indexOf('Hambúrg')===0)return ['','🍔'];return ['','🌭']}
var SECS=[];MENU.forEach(function(m){if(SECS.indexOf(m.sec)<0)SECS.push(m.sec)});
function secId(s){return 'sec-'+s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function renderMenu(){
  $('#menu').innerHTML=SECS.map(function(s){
    return '<section class="sec" id="'+secId(s)+'"><h2>'+esc(s)+'</h2><div class="items">'+MENU.filter(function(m){return m.sec===s}).map(function(m){var ic=icon(m);
      return '<div class="it" id="it-'+m.id+'"><div class="ico '+ic[0]+'">'+ic[1]+'</div><div class="mid"><h3>'+esc(m.name)+(m.model?'<a class="b3d" href="#d-'+m.model+'">VER EM 3D</a>':'')+'</h3>'+(m.desc?'<p class="desc">'+esc(m.desc)+'</p>':'')+(m.extra?'<span class="extra">'+esc(m.extra)+'</span>':'')+(m.slug?'<a class="brendi-i" href="'+brendiItem(m)+'" target="_blank" rel="noopener">Pedir no Brendi</a>':'')+'</div><div class="rt">'+priceHtml(m)+'<div data-ctl="'+m.id+'" data-mini="1">'+addCtl(m,true)+'</div></div></div>'}).join('')+'</div></section>'}).join('');
  $('#chips').innerHTML='<a class="chip on" href="#destaques">Em 3D</a>'+SECS.map(function(s){return '<a class="chip" href="#'+secId(s)+'">'+esc(s)+'</a>'}).join('');
}
function refreshCtls(){
  document.querySelectorAll('[data-ctl]').forEach(function(el){var m=byId[el.getAttribute('data-ctl')];el.innerHTML=addCtl(m,!!el.getAttribute('data-mini'))});
}

/* ---------- cart ---------- */
function count(){return Object.keys(cart).reduce(function(a,k){return a+cart[k].q},0)}
function total(){return Object.keys(cart).reduce(function(a,k){return a+cart[k].q*byId[k].price},0)}
function save(){store.set('dv_cart',cart)}
function updBar(){
  var n=count();$('#cartCount').textContent=n;
  var b=$('#cartbar');b.classList.toggle('on',n>0&&!$('#ov').classList.contains('on'));
  $('#cbTxt').textContent='Ver pedido · '+n+(n===1?' item':' itens');$('#cbTot').textContent=brl(total());
}
function inc(id){cart[id]=cart[id]||{q:0,obs:''};cart[id].q++;save();refreshCtls();updBar();if(cart[id].q===1&&!$('#ov').classList.contains('on'))toast('Adicionado: '+byId[id].name)}
function dec(id){if(!cart[id])return;cart[id].q--;if(cart[id].q<=0)delete cart[id];save();refreshCtls();updBar()}
var tt;function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){e.classList.remove('on')},1400)}

function waText(){
  var ks=Object.keys(cart);var t='Olá, Divina Vina! Quero fazer um pedido para DELIVERY:\n\n';
  if(!ks.length)return 'Olá, Divina Vina! Quero fazer um pedido para delivery.';
  ks.forEach(function(k){var c=cart[k];t+='• '+c.q+'x '+byId[k].name+' — '+brl(c.q*byId[k].price)+(c.obs?'\n   Obs: '+c.obs:'')+'\n'});
  t+='\nTotal: '+brl(total())+(gobs?'\nObs: '+gobs:'')+'\n\nEndereço de entrega: ';return t;
}
function waLink(){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(waText())}
function brendiItem(m){return BRENDI+'/produto/'+(m.slug||'')}
function brendiUrl(){var ks=Object.keys(cart);return (ks.length===1&&byId[ks[0]].slug)?brendiItem(byId[ks[0]]):BRENDI}

function openSheet(html){var t=$('#toast');if(t)t.classList.remove('on');clearTimeout(tt);$('#sheet').innerHTML=html;$('#ov').classList.add('on');$('#sheet').scrollTop=0;document.body.style.overflow='hidden';updBar()}
function closeSheet(){$('#ov').classList.remove('on');document.body.style.overflow='';updBar()}
function cartHtml(){
  var ks=Object.keys(cart);
  var h='<div class="sh-top"><h2>Seu pedido</h2><button class="x" data-close aria-label="Fechar">✕</button></div>';
  if(!ks.length)return h+'<div class="empty">Seu pedido está vazio.<br>Adicione itens do cardápio.</div><button class="go" data-close>Ver cardápio</button>';
  h+=ks.map(function(k){var c=cart[k],m=byId[k];
    return '<div class="line"><div class="r1"><span class="nm">'+esc(m.name)+'</span><span class="lp">'+brl(c.q*m.price)+'</span></div><div class="qty"><button data-cdec="'+k+'" aria-label="Tirar um">−</button><span>'+c.q+'</span><button data-cinc="'+k+'" aria-label="Mais um">+</button></div><textarea rows="1" data-obs="'+k+'" placeholder="Observação (ex.: sem cebola, molho à parte)">'+esc(c.obs||'')+'</textarea></div>'}).join('');
  h+='<div class="tot"><span>Total estimado</span><span>'+brl(total())+'</span></div><p class="fine">O Brendi não recebe este carrinho automaticamente. No próximo passo você copia o resumo, cola no campo de observação do Brendi e adiciona os mesmos itens para pagar. Esta página não envia o pedido sozinha. Itens “a partir de” e adicionais são confirmados no Brendi.</p>';
  h+='<a class="go" id="go" href="'+brendiUrl()+'" target="_blank" rel="noopener">Finalizar no Brendi</a>';
  h+='<div class="alt">Está longe da loja? <br><a class="wa" id="waCart" href="'+waLink()+'" target="_blank" rel="noopener">Pedir delivery pelo WhatsApp</a></div>';
  return h;
}
function openCart(){openSheet(cartHtml())}
function rerenderCart(){var st=$('#sheet').scrollTop;$('#sheet').innerHTML=cartHtml();$('#sheet').scrollTop=st;updBar()}

function nextNum(){var n=store.get('dv_seq',0)+1;store.set('dv_seq',n);return n}
function itemLine(k){
  var c=cart[k],m=byId[k];
  var line=c.q*m.price;
  var s=c.q+'x '+m.name;
  if(m.from_) s+=' (a partir de '+brl(m.price)+' un.)';
  else if(c.q>1) s+=' ('+brl(m.price)+' un.)';
  s+=' — '+brl(line);
  if(m.extra) s+='\n   '+m.extra;
  if(c.obs&&String(c.obs).trim()) s+='\n   Obs: '+String(c.obs).trim();
  return s;
}
function pedidoTxt(){
  var ks=Object.keys(cart);
  var t='Pedido Divina Vina (feito pelo cardápio 3D)\n\n';
  ks.forEach(function(k){t+=itemLine(k)+'\n\n'});
  t+='Total estimado: '+brl(total());
  if(gobs&&String(gobs).trim()) t+='\nObs: '+String(gobs).trim();
  return t+'\n';
}
function fallbackCopy(text){
  var ta=document.createElement('textarea');
  ta.value=text;
  ta.setAttribute('readonly','');
  ta.setAttribute('aria-hidden','true');
  ta.style.cssText='position:fixed;top:0;left:0;width:2em;height:2em;padding:0;border:0;outline:none;box-shadow:none;background:transparent;opacity:0.01;z-index:120';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try{ta.setSelectionRange(0,text.length)}catch(e){}
  var ok=false;
  try{ok=document.execCommand('copy')}catch(e){}
  document.body.removeChild(ta);
  if(!ok){
    var pre=$('#pedidoTxt');
    if(pre){
      try{
        var r=document.createRange();r.selectNodeContents(pre);
        var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);
        ok=document.execCommand('copy');
        sel.removeAllRanges();
      }catch(e2){}
    }
  }
  return !!ok;
}
var copyT;
function markCopied(ok){
  var b=$('#copyPedido');
  if(b){
    b.textContent=ok?'Copiado!':'Não foi possível copiar';
    b.classList.toggle('copied',!!ok);
    b.setAttribute('aria-live','polite');
  }
  clearTimeout(copyT);
  copyT=setTimeout(function(){if(b){b.textContent='Copiar pedido';b.classList.remove('copied')}},2200);
  return ok;
}
function copyPedidoTxt(){
  var text=pedidoTxt();
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){markCopied(true)}).catch(function(){markCopied(fallbackCopy(text))});
    return;
  }
  markCopied(fallbackCopy(text));
}
function place(e){
  if(e) e.preventDefault();
  openSheet(resumoHtml());
}
function resumoHtml(){
  var url=brendiUrl();
  var h='<div class="resumo"><div class="sh-top"><h2>Copie o pedido</h2><button class="x" data-close aria-label="Fechar">✕</button></div>';
  h+='<pre class="pedido-pre" id="pedidoTxt">'+esc(pedidoTxt())+'</pre>';
  h+='<button type="button" class="btn-copy" id="copyPedido">Copiar pedido</button>';
  h+='<p class="hint-copy">Cole este resumo no campo de observação do Brendi e adicione os mesmos itens lá para pagar.</p>';
  h+='<a class="btn-brendi" id="openBrendi" href="'+url+'" target="_blank" rel="noopener">Abrir o Brendi</a>';
  h+='<p class="fine">Esta página não envia o pedido sozinha. O Brendi não recebe o carrinho automaticamente: cole o resumo no campo de observação e adicione os mesmos itens lá. O pagamento e a cozinha só entram no sistema da loja quando você conclui o pedido no Brendi. Itens “a partir de” e adicionais são confirmados lá.</p>';
  h+='<div class="rc-actions"><button type="button" data-backcart>Voltar ao pedido</button></div>';
  h+='<div class="alt">Está longe da loja? <br><a class="wa" id="waCart" href="'+waLink()+'" target="_blank" rel="noopener">Pedir delivery pelo WhatsApp</a></div></div>';
  return h;
}

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('button,a');if(!t)return;
  if(t.hasAttribute('data-inc')){inc(t.getAttribute('data-inc'));return}
  if(t.hasAttribute('data-dec')){dec(t.getAttribute('data-dec'));return}
  if(t.hasAttribute('data-cinc')){inc(t.getAttribute('data-cinc'));rerenderCart();return}
  if(t.hasAttribute('data-cdec')){dec(t.getAttribute('data-cdec'));if(!Object.keys(cart).length)rerenderCart();else rerenderCart();return}
  if(t.hasAttribute('data-close')){closeSheet();if(t.hasAttribute('data-top'))window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.hasAttribute('data-backcart')){openCart();return}
  if(t.id==='go'){place(e);return}
  if(t.id==='copyPedido'){e.preventDefault();copyPedidoTxt();return}
  if(t.id==='openBrendi'){try{fallbackCopy(pedidoTxt())}catch(err){}copyPedidoTxt();try{var w=window.open(t.href,'_blank','noopener');if(w)e.preventDefault()}catch(err){}return}
  if(t.id==='cartTop'||t.id==='cartbar'){openCart();return}
});
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.hasAttribute&&t.hasAttribute('data-obs')){var c=cart[t.getAttribute('data-obs')];if(c){c.obs=t.value;save();var w=$('#waCart');if(w)w.href=waLink()}}
  if(t.id==='who'){who=t.value;$('#whoErr').style.display='none'}
  if(t.id==='gobs'){gobs=t.value;var w2=$('#waCart');if(w2)w2.href=waLink()}
});
$('#ov').addEventListener('click',function(e){if(e.target===this)closeSheet()});
/* chips highlight */
var chipEls=[];
function onScroll(){var y=window.scrollY+140,cur=0,ids=['destaques'].concat(SECS.map(secId));
  ids.forEach(function(id,i){var el=document.getElementById(id);if(el&&el.offsetTop<=y)cur=i});
  document.querySelectorAll('.chip').forEach(function(c,i){c.classList.toggle('on',i===cur)});
  var on=document.querySelector('.chip.on');if(on&&on.scrollIntoView)try{$('#chips').scrollTo({left:on.offsetLeft-30,behavior:'auto'})}catch(_){}}
var tk;window.addEventListener('scroll',function(){if(tk)return;tk=setTimeout(function(){tk=0;onScroll()},120)},{passive:true});

/* ---------- splash ---------- */
function endSplash(){var s=$('#splash');if(!s||s.classList.contains('out'))return;s.classList.add('out');setTimeout(function(){s.remove()},700)}
$('#skip').addEventListener('click',endSplash);
$('#splash').addEventListener('click',endSplash);
if(/[?&]pular=1/.test(location.search))$('#splash').remove();else if(!/[?&]hold=1/.test(location.search))setTimeout(endSplash,3900);

/* ---------- init ---------- */
renderRail();renderMenu();updBar();
$('#waFoot').href=waLink();
document.addEventListener('click',function(e){if(e.target.closest('#waFoot'))$('#waFoot').href=waLink()},true);
})();
