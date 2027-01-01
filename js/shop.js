/* Mağaza: ızgara, filtre, ürün penceresi, sepet. Yay animasyonları Motion (Framer Motion'ın JS motoru) ile. */
const $=i=>document.getElementById(i),by=id=>PRODUCTS.find(p=>p.id===id);
const tl=n=>n.toLocaleString('tr-TR')+' TL',FREE=750;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const spring=(el,kf,o={})=>{if(window.Motion&&!calm)return Motion.animate(el,kf,{type:'spring',stiffness:260,damping:26,...o});
  for(const k in kf)if(!['x','y','scale','rotate'].includes(k)){const v=kf[k];el.style[k]=Array.isArray(v)?v.at(-1):v}return{then:f=>f()}};
const chosen=Object.fromEntries(PRODUCTS.map(p=>[p.id,p.colors[0]]));
const paint=(id,cv,ry,o={})=>window.Shop3D&&Shop3D.render(id,o.color||chosen[id],cv,ry,o.rx);

/* ---- ızgara ---- */
$('grid').innerHTML=PRODUCTS.map(p=>`<article class="card${p.big?' big':''}" data-id="${p.id}" style="--f:${F[p.field][0]};--t:${F[p.field][1]}">
 <canvas width="${p.big?900:560}" height="${p.big?900:560}" aria-hidden="true"></canvas>
 <button class="open" aria-label="${p.name}, ayrıntıları aç"></button>
 ${p.colors.length>1?`<div class="sw">${p.colors.map((c,i)=>`<button data-c="${c}" style="--c:${c==='toprak'?'linear-gradient(120deg,#ffe01b 50%,#0b8a3e 50%)':C[c][1]}" aria-label="${C[c][0]}" aria-pressed="${!i}"></button>`).join('')}</div>`:''}
 <div class="meta"><div><h3>${p.name}</h3><p class="price">${tl(p.price)}${p.len?", 2 m":""}</p></div><button class="add" aria-label="${p.name}, sepete ekle"></button></div></article>`).join('');
const cards=[...document.querySelectorAll('.card')].map(el=>({el,id:el.dataset.id,cv:el.querySelector('canvas'),ry:0,hover:false,dirty:true}));
cards.forEach(c=>{
  c.el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')c.hover=true});
  c.el.addEventListener('pointerleave',()=>c.hover=false);
  c.el.addEventListener('click',e=>{
    const s=e.target.closest('[data-c]');
    if(s){chosen[c.id]=s.dataset.c;c.dirty=true;c.el.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b===s));spring(c.cv,{scale:[.86,1]},{stiffness:420,damping:13});return}
    if(e.target.closest('.add')){spring(c.cv,{scale:[1.12,1]},{stiffness:380,damping:12});return add(c.id)}
    if(e.target.closest('.open'))openProduct(c.id);
  });
});
const cats=['Hepsi',...new Set(PRODUCTS.map(p=>p.cat))];
$('filters').innerHTML=cats.map((c,i)=>`<button aria-pressed="${!i}">${c==='Kablosuz'?'Kablosuz ve powerbank':c}</button>`).join('');
[...$('filters').children].forEach((b,i)=>b.onclick=()=>{
  const from=new Map(cards.map(c=>[c,c.el.hidden?null:c.el.getBoundingClientRect()]));
  [...$('filters').children].forEach(x=>x.setAttribute('aria-pressed',x===b));
  cards.forEach(c=>{c.el.hidden=i>0&&by(c.id).cat!==cats[i];c.el.style.display=c.el.hidden?'none':'';c.dirty=true});
  $('grid').classList.toggle('few',i>0);
  cards.forEach(c=>{if(c.el.hidden)return;const a=from.get(c),z=c.el.getBoundingClientRect();
    a?spring(c.el,{x:[a.left-z.left,0],y:[a.top-z.top,0]},{stiffness:200,damping:27}):spring(c.el,{scale:[.8,1]},{stiffness:240,damping:20})});
  window.ScrollTrigger&&ScrollTrigger.refresh();
});

/* ---- ürün penceresi ---- */
let pd=null;
const priceOf=(id,l)=>by(id).price+(l?LEN[l]:0);
function openProduct(id){
  const p=by(id);pd={id,len:p.len?2:0,ry:-.5,rx:.25,v:.012};
  $('pd').style.setProperty('--f',F[p.field][0]);$('pd').style.setProperty('--t',F[p.field][1]);
  $('pdName').textContent=p.name;$('pdDesc').textContent=p.desc;
  $('pdSpec').innerHTML=Object.entries(p.spec).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
  $('pdOpts').innerHTML=(p.colors.length>1?`<fieldset><legend>Renk</legend><div class="opt">${p.colors.map(c=>`<button data-c="${c}"><i style="--c:${c==='toprak'?'linear-gradient(120deg,#ffe01b 50%,#0b8a3e 50%)':C[c][1]}"></i>${C[c][0]}</button>`).join('')}</div></fieldset>`:'')
   +(p.len?`<fieldset><legend>Uzunluk</legend><div class="opt">${Object.keys(LEN).map(l=>`<button data-l="${l}">${l} m</button>`).join('')}</div></fieldset>`:'');
  syncPd();$('pd').showModal();spring($('pd'),{y:[60,0],opacity:[0,1]});
}
function syncPd(){
  $('pdPrice').textContent=tl(priceOf(pd.id,pd.len));
  $('pdOpts').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c?b.dataset.c===chosen[pd.id]:+b.dataset.l===pd.len));
}
$('pdOpts').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.c){chosen[pd.id]=b.dataset.c;const c=cards.find(c=>c.id===pd.id);c.dirty=true;c.el.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===b.dataset.c));spring($('pdCanvas'),{scale:[.86,1]},{stiffness:420,damping:13})}
  else pd.len=+b.dataset.l;syncPd()};
$('pdAdd').onclick=()=>{add(pd.id,pd.len);close($('pd'))};
{const v=document.querySelector('.pd-view');let on=0,x,y;
 v.onpointerdown=e=>{on=1;x=e.clientX;y=e.clientY;v.setPointerCapture(e.pointerId)};
 v.onpointermove=e=>{if(!on||!pd)return;pd.v=(e.clientX-x)*.01;pd.ry+=pd.v;pd.rx=Math.max(-.9,Math.min(1.1,pd.rx+(e.clientY-y)*.008));x=e.clientX;y=e.clientY};
 v.onpointerup=v.onpointercancel=()=>on=0;
 window.pdHeld=()=>on}
function close(d){d.close();if(d.id==='pd')pd=null}
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))close(d)}));
$('pd').addEventListener('close',()=>pd=null);

/* ---- sepet ---- */
let cart=[];try{cart=JSON.parse(localStorage.getItem('dolu-cart')||'[]').filter(l=>by(l.id)&&C[l.c]&&l.q>0).map(l=>by(l.id).len&&!(l.len in LEN)?{...l,len:2}:l)}catch{}
const sum=()=>cart.reduce((s,l)=>s+priceOf(l.id,l.len)*l.q,0);
function add(id,len,quiet){
  const p=by(id);len=p.len?(len||2):0;const c=chosen[id],hit=cart.find(l=>l.id===id&&l.c===c&&l.len===len);
  hit?hit.q++:cart.push({id,c,len,q:1});save();if(!quiet)toast(`${p.name}${len?`, ${len} m`:''} sepete eklendi`);
  spring(document.querySelector('.batt'),{scale:[1.35,1],rotate:[-8,0]},{stiffness:500,damping:11});
}
function save(){try{localStorage.setItem('dolu-cart',JSON.stringify(cart))}catch{}drawCart()}
function drawCart(){
  const t=sum(),n=cart.reduce((s,l)=>s+l.q,0),k=Math.min(1,t/FREE);
  $('cartN').textContent=n;$('cartTxt').textContent=n?tl(t):'Sepet boş';$('cartBtn').setAttribute('aria-label',`Sepeti aç, ${n} ürün`);
  document.querySelector('.batt').classList.toggle('has',k>.45);
  spring($('cartFill'),{width:`calc(${k*100}% - ${k*4}px)`});spring($('shipFill'),{width:k*100+'%'},{stiffness:120,damping:14});
  $('shipTxt').textContent=!n?'Pil dolunca kargo bizden: 750 TL.':t>=FREE?'Pil doldu, kargo bizden.':`${tl(FREE-t)} daha ekle, kargo bizden olsun.`;
  $('total').textContent=tl(t);$('pay').disabled=!n;$('pay').style.opacity=n?1:.45;if(!n)$('payMsg').hidden=true;
  $('lines').innerHTML=n?cart.map((l,i)=>`<li><canvas width="168" height="168" style="--f:${F[by(l.id).field][0]}"></canvas><div><h3>${by(l.id).name}</h3><small>${[by(l.id).colors.length>1&&C[l.c][0],l.len&&l.len+' m'].filter(Boolean).join(', ')}</small>${tl(priceOf(l.id,l.len)*l.q)}</div><div class="qty"><button data-i="${i}" data-d="-1" aria-label="Azalt">−</button><b>${l.q}</b><button data-i="${i}" data-d="1" aria-label="Artır">+</button></div></li>`).join(''):'<li class="empty">Sepetin boş. Raftan bir kabloyla başla.</li>';
  thumbs();
}
function thumbs(){$('lines').querySelectorAll('canvas').forEach((cv,i)=>paint(cart[i].id,cv,-.5,{color:cart[i].c}))}
$('lines').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const {i,d}=b.dataset;cart[i].q+=+d;if(cart[i].q<1)cart.splice(i,1);save();
  ($('lines').querySelector(`[data-i="${i}"][data-d="${d}"]`)||$('cart').querySelector('[data-close]')).focus()};
$('cartBtn').onclick=()=>{$('payMsg').hidden=true;$('cart').showModal();spring($('cart'),{x:[470,0]},{stiffness:230,damping:28})};
$('pay').onclick=()=>$('payMsg').hidden=false;
let tt;function toast(m){const t=$('toast');t.textContent=m;clearTimeout(tt);spring(t,{opacity:1,y:[40,0]});tt=setTimeout(()=>spring(t,{opacity:0,y:20}),2200)}
drawCart();

/* ---- watt seçici ---- */
let dev=1,level=.25,goal=.25;
$('devices').innerHTML=DEVICES.map((d,i)=>`<button role="radio" aria-checked="${i===dev}" tabindex="${i===dev?0:-1}">${d.n}</button>`).join('');
function pick(i,f){const a=DEVICES[dev].w;dev=i;const d=DEVICES[i];goal=d.w/70;
  [...$('devices').children].forEach((b,j)=>{b.setAttribute('aria-checked',j===i);b.tabIndex=j===i?0:-1;if(f&&j===i)b.focus()});
  const set=v=>$('wnum').textContent=Math.round(v)+' W';
  window.Motion&&!calm?Motion.animate(a,d.w,{duration:.7,onUpdate:set}):set(d.w);
  const ps=d.ids.map(by),s=ps.reduce((x,p)=>x+p.price,0);
  $('rec').innerHTML=`<p>${d.t}</p><button class="btn">${ps.length>1?'Adaptör ve kabloyu':'Şarj pedini'} sepete ekle, ${tl(s)}</button>`;
  $('rec').querySelector('button').onclick=()=>{d.ids.forEach(x=>add(x,2,1));toast(ps.map(p=>p.name).join(' ve ')+' sepete eklendi')};
}
[...$('devices').children].forEach((b,i)=>{b.onclick=()=>pick(i);b.onkeydown=e=>{const s={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();pick((dev+s+DEVICES.length)%DEVICES.length,1)}}});
pick(1);
{const cv=$('liquid'),x=cv.getContext('2d');let see=false,vel=0;
 new IntersectionObserver(e=>{see=e[0].isIntersecting;see&&requestAnimationFrame(wave)}).observe(cv);
 function wave(t){if(!see)return;const w=cv.width=cv.clientWidth,h=cv.height=cv.clientHeight;
  vel=(vel+(goal-level)*.02)*.93;level=calm?goal:level+vel;const amp=calm?0:5+Math.abs(vel)*900;
  for(const [col,ph,o] of [['#fff3a0',1.7,10],['#ffe01b',0,0]]){x.fillStyle=col;x.beginPath();x.moveTo(0,0);
   for(let y=0;y<=h;y+=8)x.lineTo(w*level+o+Math.sin(y*.016+t*.0022+ph)*amp+Math.sin(y*.031-t*.0016)*amp*.5,y);
   x.lineTo(0,h);x.fill()}
  requestAnimationFrame(wave)}}
