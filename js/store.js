/* Ürünler sayfası (#magaza) ve sayfalar arası kablo geçişi. */
const View={now:'home',y:0};

/* ---- geçiş: dev kablo ekranı kıvrıla kıvrıla kaplar, altta sayfa değişir, sonra geri çekilir ---- */
const Sweep=(()=>{
  const cv=$('sweep'),x=cv.getContext('2d');let busy=false,tex,len,rh,W,H,n,o,row,turn;
  /* kablonun tam ekran hali bir kez çizilir, her karede yalnızca görünen parçası kopyalanır */
  function build(){
    W=cv.width=innerWidth;H=cv.height=innerHeight;n=W<H?7:5;rh=H/n;o=rh*.9;row=W+2*o;turn=rh*Math.PI/2;len=n*row+(n-1)*turn;
    tex=document.createElement('canvas');tex.width=W;tex.height=H;const t=tex.getContext('2d'),s=rh*.95;
    for(let i=0;i<n;i++){const y=i*rh,k=i%2?-1:1;t.save();t.beginPath();t.rect(0,y,W,rh+1);t.clip();t.fillStyle='#ffe01b';t.fillRect(0,y,W,rh+1);
      t.fillStyle='#0b8a3e';for(let X=-rh*2;X<W+rh*2;X+=s*1.5){t.beginPath();t.moveTo(X,y);t.lineTo(X+s*.75,y);t.bezierCurveTo(X+s*.75+k*rh*.12,y+rh*.4,X+s*.75+k*rh*.55,y+rh*.6,X+s*.75+k*rh*.68,y+rh+1);t.lineTo(X+k*rh*.68,y+rh+1);t.bezierCurveTo(X+k*rh*.55,y+rh*.6,X+k*rh*.12,y+rh*.4,X,y);t.fill()}
      const w=rh/13;for(let a=0;a<14;a++)for(let X=(a%2)*w;X<W+w;X+=w*2){t.fillStyle=a%2?'rgba(53,23,10,.13)':'rgba(255,255,255,.13)';t.beginPath();t.ellipse(X,y+a*w+w/2,w*.95,w*.42,a%2?.4:-.4,0,7);t.fill()}
      const g=t.createLinearGradient(0,y,0,y+rh);[[0,'rgba(53,23,10,.62)'],[.13,'rgba(53,23,10,.16)'],[.3,'rgba(255,255,255,.36)'],[.46,'rgba(255,255,255,0)'],[.7,'rgba(53,23,10,.12)'],[1,'rgba(53,23,10,.72)']].forEach(c=>g.addColorStop(...c));t.fillStyle=g;t.fillRect(0,y,W,rh+1);t.restore()}
  }
  function draw(a,b){
    x.clearRect(0,0,W,H);
    for(let i=0;i<n;i++){const s=i*(row+turn),r=i%2===0,p=Math.max(a,s)-s,q=Math.min(b,s+row)-s;if(q<=p)continue;
      let x0=r?p-o:W+o-q,x1=r?q-o:W+o-p;const c0=Math.max(0,Math.floor(x0)),c1=Math.min(W,Math.ceil(x1)),y=Math.round(i*rh),h=Math.round((i+1)*rh)-y;if(c1>c0)x.drawImage(tex,c0,y,c1-c0,h,c0,y,c1-c0,h);
      const plug=(X,d)=>{x.save();x.translate(X,(i+.5)*rh);x.scale(d,1);const box=(X,Y,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill()};
        for(let k=0;k<3;k++)box(-rh*.28+k*rh*.16,-rh*.42,rh*.1,rh*.84,rh*.05,'#35170a');box(rh*.18,-rh*.47,rh*.95,rh*.94,rh*.2,'#35170a');box(rh*.3,-rh*.34,rh*.7,rh*.12,rh*.06,'rgba(255,255,255,.16)');box(rh*1.1,-rh*.25,rh*.5,rh*.5,rh*.15,'#35170a');box(rh*1.1,-rh*.2,rh*.45,rh*.4,rh*.12,'#fff');x.restore()};
      if(b<s+row&&b>s&&b<len)plug(r?x1:x0,r?1:-1);if(a>s&&a<s+row&&a>0)plug(r?x0:x1,r?-1:1)}
  }
  const ease=t=>t<.5?4*t**3:1-(-2*t+2)**3/2;
  const run=(ms,f)=>new Promise(r=>{const s=performance.now();(function go(n){const t=Math.min(1,Math.max(0,(n-s)/ms));f(ease(t));t<1?requestAnimationFrame(go):r()})(s)});
  return async swap=>{
    if(busy)return;if(calm)return swap();
    busy=true;build();cv.style.visibility='visible';
    await run(820,t=>draw(0,len*t));draw(0,len);swap();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    await run(860,t=>draw(len*t,len));cv.style.visibility='hidden';x.clearRect(0,0,cv.width,cv.height);busy=false;route();
  };
})();

/* ---- ürün listesi ve sahne ---- */
const Store=(()=>{
  const low=s=>s.toLocaleLowerCase('tr').replace(/[\u2060]/g,'').replace(/\u00a0/g,' ');
  const cats=['Hepsi','Apple','Android',...new Set(PRODUCTS.map(p=>p.cat))];
  const st={cat:'Hepsi',q:'',sort:'raf'};try{Object.assign(st,JSON.parse(sessionStorage.getItem('sb-raf')||'{}'))}catch{}if(!cats.includes(st.cat))st.cat='Hepsi';
  let active=null,ry=-.5,v=0,time=0,drag=0,lx=0,over=false,top='stA',shown=[],warm=0,sized=0;
  $('stFilters').innerHTML=cats.map(c=>`<button data-k="${c}">${c==='Kablosuz'?'Kablosuz ve powerbank':c}</button>`).join('');
  $('allTxt').textContent=`${PRODUCTS.length} ürünün hepsini gör`;
  $('rows').innerHTML=PRODUCTS.map(p=>`<li data-id="${p.id}" style="--rf:${F[p.field][0]};--rt:${F[p.field][1]}"><button class="open" aria-label="${p.name}, ayrıntıları aç"></button><div class="txt"><h2>${p.name}</h2><p>${Object.values(p.spec).slice(0,2).join(', ')}</p></div><strong>${tl(p.price)}${p.len?', 2 m':''}</strong><button class="add" aria-label="${p.name}, ${p.models?'telefon modelini seç':'sepete ekle'}"></button></li>`).join('');
  const rows=new Map([...$('rows').children].map(li=>[li.dataset.id,li]));
  const text=new Map(PRODUCTS.map(p=>[p.id,low([p.name,p.cat,p.desc,...(p.os||[]),p.os?.includes('Apple')?'iphone ipad':'',p.os?.includes('Android')?'samsung galaxy xiaomi':'',...(p.models||[]),...Object.values(p.spec)].join(' '))]));

  function apply(anim){
    const words=low(st.q).split(/\s+/).filter(Boolean),from=new Map([...rows].map(([id,el])=>[id,el.hidden?null:el.getBoundingClientRect().top]));
    shown=PRODUCTS.filter(p=>inCat(p,st.cat)&&words.every(w=>text.get(p.id).includes(w)));
    const S={ucuz:(a,b)=>a.price-b.price,pahali:(a,b)=>b.price-a.price,ad:(a,b)=>a.name.localeCompare(b.name,'tr')}[st.sort];if(S)shown.sort(S);
    const on=new Set(shown.map(p=>p.id));rows.forEach((el,id)=>el.hidden=!on.has(id));shown.forEach(p=>$('rows').append(rows.get(p.id)));
    $('stCount').textContent=shown.length?`${shown.length} ürün`:'Bu aramayla eşleşen ürün yok. Başka bir kelime dene ya da Hepsi’ni seç.';
    $('stFilters').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===st.cat));$('stQ').value=st.q;$('stSort').value=st.sort;
    try{sessionStorage.setItem('sb-raf',JSON.stringify(st))}catch{}
    if(anim)shown.forEach((p,i)=>{const el=rows.get(p.id),z=el.getBoundingClientRect().top,a=from.get(p.id);if(z>innerHeight*1.2)return;
      a==null?spring(el,{x:[90,0],opacity:[0,1]},{stiffness:220,damping:26,delay:Math.min(i,10)*.025}):Math.abs(a-z)>1&&spring(el,{y:[a-z,0]},{stiffness:210,damping:27})});
    if(shown.length&&!on.has(active))set(shown[0].id);
    window.ScrollTrigger&&View.now==='store'&&ScrollTrigger.refresh();
  }
  function set(id){
    if(id===active)return;rows.get(active)?.classList.remove('on');active=id;const p=by(id),[f,t]=F[p.field],st2=document.querySelector('.st-stage');rows.get(id).classList.add('on');
    const next=top==='stA'?'stB':'stA',n=$(next),o=$(top);top=next;n.style.background=f;n.style.zIndex=1;o.style.zIndex=0;
    st2.style.setProperty('--f',f);st2.style.setProperty('--t',t);
    if(!calm&&View.now==='store'&&window.gsap){gsap.killTweensOf(n);gsap.fromTo(n,{clipPath:'circle(0% at 50% 46%)'},{clipPath:'circle(85% at 50% 46%)',duration:.6,ease:'power3.out'});v=7;spring($('stCanvas'),{scale:[.7,1]},{stiffness:230,damping:15})}else n.style.clipPath='none';
    swatches();sized=0;
  }
  function swatches(){const p=by(active);$('stSw').innerHTML=p.colors.length<2?'':p.colors.map(c=>`<button data-c="${c}" style="--c:${c==='toprak'?'linear-gradient(120deg,#ffe01b 50%,#0b8a3e 50%)':C[c][1]}" aria-label="${C[c][0]}" aria-pressed="${c===chosen[p.id]}"></button>`).join('')}
  $('stSw').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;chosen[active]=b.dataset.c;swatches();sized=0;spring($('stCanvas'),{scale:[.88,1]},{stiffness:420,damping:13});
    const c=cards.find(c=>c.id===active);if(c){c.dirty=true;c.el.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===b.dataset.c))}};
  $('stOpen').onclick=()=>openProduct(active);
  $('rows').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;over=true;const li=e.target.closest('li');li&&set(li.dataset.id)});
  $('rows').addEventListener('pointerleave',()=>over=false);
  $('rows').addEventListener('focusin',e=>{const li=e.target.closest('li');li&&e.target.matches(':focus-visible')&&set(li.dataset.id)});
  $('rows').addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;set(li.dataset.id);if(e.target.closest('.add')){v=9;add(li.dataset.id)}else if(e.target.closest('.open'))openProduct(li.dataset.id)});
  $('stFilters').onclick=e=>{const b=e.target.closest('button');if(b){st.cat=b.dataset.k;apply(true)}};
  $('stQ').oninput=e=>{st.q=e.target.value;apply(true)};$('stSort').onchange=e=>{st.sort=e.target.value;apply(true)};
  /* fare listede değilken (ve dokunmatikte) ekranın ortasına gelen ürün sahneye çıkar */
  addEventListener('scroll',()=>{if(View.now!=='store'||over||!shown.length)return;const m=innerWidth<821?innerHeight*.66:innerHeight*.5;let best,bd=1e9;
    for(const p of shown){const r=rows.get(p.id).getBoundingClientRect(),d=Math.abs(r.top+r.height/2-m);if(d<bd){bd=d;best=p.id}}bd<innerHeight*.5&&set(best)},{passive:true});
  const cv=$('stCanvas');
  cv.onpointerdown=e=>{drag=1;lx=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag)return;const d=(e.clientX-lx)*.01;lx=e.clientX;ry+=d;v=d*40};cv.onpointerup=cv.onpointercancel=()=>drag=0;
  apply();
  return{
    filter(c){st.cat=c;st.q='';apply()},
    enter(){over=false;shown.slice(0,9).forEach((p,i)=>spring(rows.get(p.id),{x:[160,0]},{stiffness:150,damping:22,delay:.28+i*.045}));spring($('stTitle'),{y:[70,0]},{stiffness:140,damping:18,delay:.25});v=10},
    tick(dt){
      if(!window.Shop3D||!active)return;
      if(calm){if(!sized){sized=1;Shop3D.render(active,chosen[active],cv,-.45)}return}
      /* hızlı dönüşle gelir, sonra yüzü bize dönük salınır */
      time+=dt;if(!drag){ry+=v*dt;v-=v*Math.min(1,dt*3.2);if(Math.abs(v)<1.6){const t=Math.round((ry+.35)/6.2832)*6.2832-.35+Math.sin(time*.8)*.5;ry+=(t-ry)*Math.min(1,dt*2.6)}}Shop3D.render(active,chosen[active],cv,ry,.16);
      if(warm<PRODUCTS.length&&Math.abs(v)<1)Shop3D.warm(PRODUCTS[warm++].id);           // kalan modelleri boşta hazırla
    }};
})();

/* ---- yönlendirme: #magaza ürünler sayfası, diğer her şey ana sayfa ---- */
function show(v,target){
  if(View.now==='home'&&v==='store')View.y=scrollY;View.now=v;
  $('home').hidden=v==='store';$('store').hidden=v!=='store';$('stage').style.visibility='hidden';
  document.querySelector('header nav a').toggleAttribute('aria-current',v==='store');
  window.ScrollTrigger&&ScrollTrigger.refresh();
  const y=v==='store'?0:target?document.querySelector(target).getBoundingClientRect().top+scrollY:View.y;
  if(window.lenis){lenis.resize();lenis.scrollTo(y,{immediate:true,force:true})}else scrollTo(0,y);
  window.ScrollTrigger&&ScrollTrigger.update();window.headSync&&headSync();
  if(v==='store'){Store.enter();$('stTitle').focus({preventScroll:true})}
}
function route(){                                                  // geri/ileri tuşu
  const want=location.hash==='#magaza'?'store':'home';if(want===View.now)return;
  const t=location.hash.slice(1),el=want==='home'&&t&&document.getElementById(t);Sweep(()=>show(want,el&&$('home').contains(el)?'#'+t:0));
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();const h=a.getAttribute('href');
  if(h==='#magaza'){if(a.dataset.cat)Store.filter(a.dataset.cat);if(View.now==='store')return window.lenis?lenis.scrollTo(0):scrollTo(0,0);Sweep(()=>{show('store');location.hash='magaza'})}
  else if(View.now==='store')Sweep(()=>{show('home',h);history.pushState(null,'',h)});
  else window.lenis?lenis.scrollTo(h):document.querySelector(h).scrollIntoView();
});
addEventListener('hashchange',route);addEventListener('popstate',route);
