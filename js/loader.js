/* Açılış animasyonu. Yüzde gerçek yüklenen parçalardan gelir (Load.step). */
var Load=(()=>{
  const $=i=>document.getElementById(i),L=$('loader'),num=$('lnum'),rev=$('lreveal'),plug=$('lplug'),wall=$('lwall');
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let target=4,shown=0,len=1,W,H,sx,sy,done=false,t0=performance.now(),last=t0,cbs=[];
  document.documentElement.classList.add('booting');
  function path(){
    W=innerWidth;H=innerHeight;sx=W-Math.max(46,W*.07);sy=H*.4;const m=Math.min(W,H);
    const d=`M${-40} ${H*.2} C${W*.3} ${H*.02},${W*.52} ${H*.3},${W*.36} ${H*.52} S${W*.08} ${H*.66},${W*.16} ${H*.42} S${W*.52} ${H*.2},${W*.6} ${H*.55} S${W*.44} ${H*.92},${W*.5} ${H*.66} S${sx-m*.42} ${sy},${sx-88} ${sy}`;
    document.querySelectorAll('.lp').forEach(p=>p.setAttribute('d',d));rev.setAttribute('d',d);len=rev.getTotalLength();
    rev.style.strokeDasharray=len+' '+len;wall.setAttribute('transform',`translate(${sx} ${sy})`);draw();
  }
  function draw(){
    const k=shown/100,at=len*(.1+.9*k),p=rev.getPointAtLength(at),q=rev.getPointAtLength(Math.max(0,at-8));
    rev.style.strokeDashoffset=len-at;
    plug.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(p.y-q.y,p.x-q.x)*57.2958}) scale(${W<600?.66:1})`);
    num.textContent=Math.max(1,Math.round(shown));num.style.fontStretch=50+k*70+'%';L.setAttribute('aria-valuenow',Math.round(shown));
  }
  function tick(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(now-t0>14000)target=100;                       // ağ takılırsa sayfayı kilitleme
    const cap=calm?100:(now-t0)/24;                    // en az ~2,4 sn: kablo yolu görünsün
    shown=Math.min(100,shown+Math.max(0,Math.min(target,cap)-shown)*(1-Math.exp(-dt*9))+(target>=100&&shown>97?dt*20:0));
    draw();
    shown<99.95?requestAnimationFrame(tick):open(now);
  }
  function open(){
    if(done)return;done=true;shown=100;draw();document.documentElement.classList.remove('booting');
    const end=()=>{L.remove();removeEventListener('resize',path)};cbs.forEach(f=>f());
    if(calm)return end();
    const s=performance.now(),R=Math.hypot(W,H)*1.05,ox=sx+10,oy=sy;
    (function go(n){const t=Math.min(1,(n-s-180)/950),e=t<0?0:t<.5?8*t**4:1-(-2*t+2)**4/2,r=e*R;
      const m=`radial-gradient(circle at ${ox}px ${oy}px,transparent ${r}px,#000 ${r+1}px)`;
      if(t>0){L.style.webkitMaskImage=m;L.style.maskImage=m}
      t<1?requestAnimationFrame(go):end()})(s);
  }
  addEventListener('resize',path);path();requestAnimationFrame(tick);
  document.fonts&&document.fonts.ready.then(()=>api.step(10));
  const api={step(n){target=Math.min(100,target+n)},full(){target=100},then(f){done?f():cbs.push(f)}};
  return api;
})();
