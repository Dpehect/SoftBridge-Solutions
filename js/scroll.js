/* GSAP ScrollTrigger: üst bar rengi, uzunluk sahnesi, alt yazı. Lenis: yumuşak kaydırma. */
(()=>{
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  if(window.Lenis&&!calm){const l=window.lenis=new Lenis({lerp:.12,prevent:n=>!!n.closest('dialog')});
    l.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>l.raf(t*1000));gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('dialog').forEach(d=>new MutationObserver(()=>d.open?l.stop():l.start()).observe(d,{attributes:true,attributeFilter:['open']}));
  }
  const head=$('top');
  /* üst bar rengi: o an barın altında kalan bölüme göre */
  const headSync=window.headSync=()=>{const s=[...document.querySelectorAll('[data-ink]')].find(s=>{if(s.closest('[hidden]'))return false;const r=s.getBoundingClientRect();return r.top<=36&&r.bottom>36});if(!s)return;
    head.classList.toggle('on-dark',s.dataset.ink==='light');head.classList.toggle('on-yellow',s.id==='uzunluk');head.classList.toggle('shop',['urunler','sorular','store'].includes(s.id))};
  addEventListener('scroll',headSync,{passive:true});headSync();

  /* kablo odayı dolaşıyor */
  const d='M186 548 C186 700 200 800 310 800 L610 800 C690 800 680 474 770 474 L900 474 L1200 474 C1290 474 1240 800 1340 800 L1470 800 C1540 800 1530 606 1600 606 L1770 606 L1985 606 C2030 606 2010 556 2060 556 L2180 556 C2250 440 2270 470 2270 540 L2270 740 C2270 800 2290 800 2330 800 L2400 800 C2500 800 2440 554 2540 554 L2600 554';
  const rev=$('rreveal');document.querySelectorAll('.rp').forEach(p=>p.setAttribute('d',d));rev.setAttribute('d',d);
  const T=rev.getTotalLength(),at=X=>{let a=0,b=T;for(let i=0;i<30;i++){const m=(a+b)/2;rev.getPointAtLength(m).x<X?a=m:b=m}return a};
  const stops=[30,at(880),at(1770),T],txt=['Prizden başlayalım.','1 metre: masada biter. Bu yüzden 2 metreden başlıyoruz.','2 metre: yatakta uzanırken de ucu elinde.','3 metre: koltuktan kalkmana gerek yok.'];
  rev.style.strokeDasharray=T+' '+T;const s={m:0};let now=-1;
  function draw(){
    const i=Math.min(2,Math.floor(s.m)),f=s.m-i,L=stops[i]+(stops[i+1]-stops[i])*f,p=rev.getPointAtLength(L),q=rev.getPointAtLength(L-10);
    rev.style.strokeDashoffset=T-L;$('tip').setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(p.y-q.y,p.x-q.x)*57.3})`);
    $('tipfill').setAttribute('width',12+s.m*34);
    $('meter').textContent=s.m.toFixed(1).replace('.',',')+' m';$('meter').style.fontStretch=50+s.m*(innerWidth<820?22:25)+'%';
    const w=$('room').clientWidth||$('room').getBoundingClientRect().width,k=w/3000;
    $('world').style.transform=`translateX(${-Math.max(0,Math.min(w-innerWidth,p.x*k-innerWidth*(innerWidth<820?.45:.5)))}px)`;
    const n=Math.floor(s.m+.02);if(n!==now){now=n;$('lenTxt').textContent=txt[n];const b=Math.max(2,n);$('lenAdd').textContent=`${b} metreyi sepete ekle`;$('lenAdd').onclick=()=>add('toprak',b)}
  }
  draw();
  const go=gsap.timeline({scrollTrigger:{trigger:'#uzunluk',start:'top top',end:'bottom bottom',scrub:calm?true:.6,onRefresh:draw},onUpdate:draw,defaults:{ease:'power1.inOut'}});
  [1,2,3].forEach(m=>go.to(s,{m,duration:1}).to({},{duration:.45}));

  gsap.fromTo('#bigword',{fontStretch:'50%'},{fontStretch:'150%',ease:'none',scrollTrigger:{trigger:'footer',start:'top 80%',end:'bottom bottom',scrub:true}});
})();

if(location.hash==='#magaza')show('store'); // doğrudan ürünler sayfasına gelen bağlantı
