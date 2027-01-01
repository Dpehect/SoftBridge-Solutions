/* three.js: giriş sahnesi (fiziği olan kablo), soyulan kablo ve ürün çizimleri. */
(async()=>{
  let THREE,RB,Room;
  try{
    [THREE,{RoundedBoxGeometry:RB},{RoomEnvironment:Room}]=await Promise.all([import('three'),import('three/addons/geometries/RoundedBoxGeometry.js'),import('three/addons/environments/RoomEnvironment.js')]);
    Load.step(25);await document.fonts.load('800 40px "Anybody Variable"').catch(()=>{});
    start();
  }catch(e){console.warn('3D kapalı:',e);document.documentElement.classList.add('no3d');Load.full()}

function start(){
  const K=Models(THREE,RB),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const renderer=(o)=>{const r=new THREE.WebGLRenderer({alpha:true,antialias:true,...o});r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.05;return r};
  const env=r=>{const p=new THREE.PMREMGenerator(r),t=p.fromScene(new Room(),.04).texture;p.dispose();return t};
  const lights=s=>{const a=new THREE.DirectionalLight('#fff',2.2);a.position.set(-4,6,7);const b=new THREE.DirectionalLight('#cfe6ff',.8);b.position.set(6,-2,4);s.add(a,b)};

  /* ===== ürün çizimleri: tek WebGL, sonuç kartların 2D canvas'ına kopyalanır ===== */
  const pr=renderer(),ps=new THREE.Scene(),pc=new THREE.PerspectiveCamera(30,1,.1,50);pc.position.z=9.4;ps.environment=env(pr);ps.environmentIntensity=.75;lights(ps);
  const cache={};let size=0;
  const Shop3D=window.Shop3D={warm(id){const k=id+chosen[id];cache[k]||(cache[k]=K.make[id](chosen[id]))},render(id,color,cv,ry,rx=.18){
    const key=id+color,m=cache[key]||(cache[key]=K.make[id](color));
    if(size!==cv.width){size=cv.width;pr.setPixelRatio(1);pr.setSize(size,size,false)}
    m.rotation.set(rx,ry,0);ps.add(m);pr.render(ps,pc);ps.remove(m);
    const x=cv.getContext('2d'),w=cv.width;x.clearRect(0,0,w,w);
    x.save();x.translate(w/2,w*.87);x.scale(1,.13);const g=x.createRadialGradient(0,0,0,0,0,w*.32);g.addColorStop(0,'rgba(53,23,10,.34)');g.addColorStop(1,'rgba(53,23,10,0)');x.fillStyle=g;x.fillRect(-w/2,-w/2,w,w);x.restore();
    x.drawImage(pr.domElement,0,0,w,w)}};

  /* ===== sahne ===== */
  const R=renderer({canvas:$('stage')}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,60);cam.position.z=13;
  scene.environment=env(R);scene.environmentIntensity=.8;lights(scene);
  const hero=new THREE.Group(),strip=new THREE.Group();scene.add(hero,strip);
  let W,H,vw,vh,wpp,tall;

  /* telefon */
  const phone=new THREE.Group(),pw=2.25,ph=4.6;hero.add(phone);
  const rr=(w,h,r)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(0,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);s.closePath();return s};
  const pg=new THREE.ExtrudeGeometry(rr(pw,ph,.34),{depth:.22,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:6,curveSegments:24});pg.translate(0,0,-.11);
  phone.add(K.mesh(pg,K.M('#ffffff',{roughness:.3,clearcoat:.8})));
  const sc=document.createElement('canvas');sc.width=512;sc.height=1064;const sx=sc.getContext('2d'),st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;st.anisotropy=8;
  const sg=new THREE.ShapeGeometry(rr(pw-.1,ph-.1,.29),24),uv=sg.attributes.uv,pp=sg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pp.getX(i)/(pw-.1)+.5,pp.getY(i)/(ph-.1)+.5);
  phone.add(K.mesh(sg,new THREE.MeshBasicMaterial({map:st,toneMapped:false}),[0,0,.163]));
  const pslot=K.mesh(new THREE.ExtrudeGeometry(K.cap(.36,.12),{depth:.02,bevelEnabled:false}),K.dark,[0,-ph/2-.052,0],[Math.PI/2,0,0]);phone.add(pslot);
  const S={level:1,k:0,on:false,glow:0};let drawn=-1;
  function screen(){
    const l=Math.round(S.level),key=l+(S.on?1000:0);if(key===drawn)return;drawn=key;const w=512,h=1064;
    sx.fillStyle='#35170a';sx.fillRect(0,0,w,h);const top=h*(1-l/100);sx.fillStyle=l<15?'#e08a55':'#0b8a3e';sx.fillRect(0,Math.min(top,h-24),w,h);
    sx.fillStyle='#fff';sx.textAlign='center';sx.textBaseline='middle';sx.font='900 '+(l>99?210:290)+'px "Anybody Variable",Arial';sx.fillText(l,w/2,h*.46);
    sx.font='600 40px "Hanken Grotesk Variable",Arial';sx.fillText(l>=100?'Doldu':S.on?'Şarj oluyor':'Pil bitmek üzere',w/2,h*.6);
    sx.fillStyle='#1d0c05';sx.beginPath();sx.arc(w/2,58,15,0,7);sx.fill();st.needsUpdate=true;
  }

  /* fişli kablo: verlet ip */
  let PS=.62;const plugG=K.plug('#35170a');plugG.scale.setScalar(PS);hero.add(plugG);
  const N=44,P=[],Q=[];let seg=.2;for(let i=0;i<N;i++){P.push(V());Q.push(V())}
  const SUB=4,RN=(N-1)*SUB+1,RS=14,pos=new Float32Array(RN*(RS+1)*3),nor=new Float32Array(pos.length),uvs=new Float32Array(RN*(RS+1)*2),idx=[];
  for(let i=0;i<RN;i++)for(let j=0;j<=RS;j++){const q=i*(RS+1)+j;uvs[q*2]=i/(RN-1);uvs[q*2+1]=j/RS;if(i<RN-1&&j<RS){const b=q+RS+1;idx.push(q,q+1,b,b,q+1,b+1)}}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(pos,3));rg.setAttribute('normal',new THREE.BufferAttribute(nor,3));rg.setAttribute('uv',new THREE.BufferAttribute(uvs,2));rg.setIndex(idx);
  const rm=K.braid('#ffe01b','#0b8a3e',[30,1]);
  {const c=document.createElement('canvas');c.width=128;c.height=1;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'#000');g.addColorStop(.6,'#000');g.addColorStop(.95,'#fff');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,128,1);
   const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.set(4,1);rm.emissiveMap=t;rm.emissive.set('#ffffff');rm.emissiveIntensity=0}
  const rope=new THREE.Mesh(rg,rm);rope.frustumCulled=false;hero.add(rope);const RAD=.115;
  const a=V(),b=V(),t=V(),n=V(),bi=V(),v=V(),up=V(0,1,0);
  function skin(){
    n.set(0,0,1);let o=0;
    for(let i=0;i<RN;i++){const s=Math.min(N-2,Math.floor(i/SUB)),f=i/SUB-s,p0=P[Math.max(0,s-1)],p1=P[s],p2=P[s+1],p3=P[Math.min(N-1,s+2)],f2=f*f,f3=f2*f;
      for(const c of ['x','y','z']){v[c]=.5*(2*p1[c]+(p2[c]-p0[c])*f+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*f2+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*f3);
        t[c]=.5*(p2[c]-p0[c]+2*(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*f+3*(3*p1[c]-p0[c]-3*p2[c]+p3[c])*f2)}
      t.normalize();n.addScaledVector(t,-n.dot(t)).normalize();bi.crossVectors(t,n);
      for(let j=0;j<=RS;j++){const w=j/RS*Math.PI*2,c=Math.cos(w),d=Math.sin(w);for(const e of ['x','y','z']){const m=n[e]*c+bi[e]*d;nor[o]=m;pos[o++]=v[e]+m*RAD}}}
    rg.attributes.position.needsUpdate=rg.attributes.normal.needsUpdate=true;
  }
  const anchor=V(),rest=V(),port=V(),tail=V(),dir=V(0,1,0),hand=V(),qFree=new THREE.Quaternion(),qDock=new THREE.Quaternion(),spin=new THREE.Quaternion().setFromAxisAngle(up,.5);
  let held=false,free=V(),fv=V(),mouse=V(99,99),mv=V(),near=true;
  function physics(dt,time){
    phone.updateMatrix();port.set(0,-ph/2-.05,0).applyMatrix4(phone.matrix);qDock.copy(phone.quaternion);
    if(held)free.lerp(hand,1-Math.exp(-dt*22));else if(!S.on){a.copy(rest);a.y+=Math.sin(time*1.7)*.09;a.sub(free);fv.addScaledVector(a,dt*60).multiplyScalar(Math.exp(-dt*7));free.addScaledVector(fv,dt)}
    a.copy(port).sub(free).normalize();if(a.lengthSq()<.1)a.copy(up);dir.lerp(a,1-Math.exp(-dt*8)).normalize();
    qFree.setFromUnitVectors(up,dir).multiply(spin);plugG.quaternion.slerpQuaternions(qFree,qDock,S.k);
    b.set(0,1,0).applyQuaternion(plugG.quaternion);
    const len=1.74*PS;a.copy(free).addScaledVector(b,-len*.6);tail.copy(port).addScaledVector(b,-1.36*PS);tail.lerp(a,1-S.k);plugG.position.copy(tail);
    const damp=Math.pow(.978,dt*60),g=-13*dt*dt;
    for(let i=1;i<N-2;i++){const p=P[i],q=Q[i];v.copy(p).sub(q).multiplyScalar(damp);q.copy(p);p.add(v);p.y+=g;
      const dx=p.x-mouse.x,dy=p.y-mouse.y,d=Math.hypot(dx,dy);if(d<.55&&!held){p.x+=mv.x*(1-d/.55)*.55;p.y+=mv.y*(1-d/.55)*.55}}
    mv.multiplyScalar(.6);
    for(let it=0;it<26;it++){P[0].copy(anchor);P[N-1].copy(tail).addScaledVector(b,.05);P[N-2].copy(P[N-1]).addScaledVector(b,-seg);
      for(let i=0;i<N-1;i++){const p=P[i],q=P[i+1];v.copy(q).sub(p);const d=v.length()||1e-4,f=(d-seg)/d*.5;const fp=i===0||i>=N-2,fq=i+1>=N-2;if(fp&&fq)continue;if(fp)q.addScaledVector(v,-2*f);else if(fq)p.addScaledVector(v,2*f);else{p.addScaledVector(v,f);q.addScaledVector(v,-f)}}
      for(let i=1;i<N-2;i++){const p=P[i];if(p.y<floor)p.y=floor;p.z+=(zz(i)-p.z)*.05}}
  }
  let floor=-3.4;const zz=i=>.35+Math.sin(i*.3)*.12;

  const grab=$('grab'),px=p=>[(p.x/vw+.5)*W,(.5-p.y/vh)*H];
  const toWorld=(e,o)=>{const k=(cam.position.z-.3)/cam.position.z;return o.set((e.clientX/W-.5)*vw*k,(.5-e.clientY/H)*vh*k-scrollY*wpp,.3)};
  let ac;function click(){try{ac=ac||new AudioContext();const T=ac.currentTime;[[1900,.018,.16],[240,.09,.3]].forEach(([f,d,g])=>{const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f;o.type='triangle';q.gain.setValueAtTime(g,T);q.gain.exponentialRampToValueAtTime(.001,T+d);o.connect(q).connect(ac.destination);o.start(T);o.stop(T+d)})}catch{}}
  function dock(sound){
    if(S.on)return;S.on=true;held=false;grab.classList.remove('held');grab.classList.add('done');sound&&click();
    gsap.killTweensOf(S);gsap.to(S,{k:1,duration:calm?.01:.32,ease:'back.out(1.6)'});gsap.to(S,{glow:1,duration:.4});
    gsap.to(S,{level:100,duration:calm?.01:3.4,ease:'power1.inOut',delay:.2});gsap.to('#grow',{fontStretch:tall?'70%':'86%',duration:calm?.01:3.4,ease:'power1.inOut',delay:.2});
    if(!calm)gsap.fromTo(phone.position,{y:home.y+.16},{y:home.y,duration:1,ease:'elastic.out(1.1,.4)'});
    const [x,y]=px(port);gsap.fromTo('#wipe',{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${Math.hypot(W,H)*1.1}px at ${x}px ${y}px)`,duration:calm?.01:1.1,ease:'power3.inOut',delay:.12});
    $('plugBtn').textContent='Fişi çek';
  }
  function undock(){
    if(!S.on)return;S.on=false;free.copy(plugG.position).addScaledVector(b,.6);fv.set(0,-4,0);
    gsap.killTweensOf(S);gsap.to(S,{k:0,glow:0,duration:.25});gsap.to(S,{level:1,duration:1.2,ease:'power2.in'});gsap.to('#grow',{fontStretch:'62%',duration:1.2,ease:'power2.in'});
    const [x,y]=px(port);gsap.to('#wipe',{clipPath:`circle(0px at ${x}px ${y}px)`,duration:.8,ease:'power3.inOut'});
    grab.classList.remove('done');$('plugBtn').textContent='Fişi tak';
  }
  let moved=0;
  grab.addEventListener('pointerdown',e=>{e.preventDefault();grab.setPointerCapture(e.pointerId);moved=0;held=true;toWorld(e,hand);if(!S.on)grab.classList.add('held')});
  grab.addEventListener('pointermove',e=>{if(!held)return;toWorld(e,hand);moved+=Math.abs(e.movementX)+Math.abs(e.movementY);
    if(S.on){if(hand.distanceTo(port)>1.1){undock();held=true;grab.classList.add('held')}}else if(moved>12&&free.distanceTo(port)<(tall?.55:.75))dock(true)});
  const drop=()=>{if(!held)return;held=false;grab.classList.remove('held')};grab.addEventListener('pointerup',drop);grab.addEventListener('pointercancel',drop);
  grab.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();S.on?undock():dock(true)}});
  $('plugBtn').onclick=()=>S.on?undock():dock(true);
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;toWorld(e,v);if(mouse.x<90)mv.set(v.x-mouse.x,v.y-mouse.y,0).clampLength(0,.5);mouse.copy(v)},{passive:true});

  /* ===== soyulan kablo (yerel +x boyunca) ===== */
  const LL=36,core=new THREE.Group();strip.add(core);
  const sleeve=(r,mat,th)=>{const g=new THREE.Group(),c=new THREE.CylinderGeometry(r,r,LL,72,1,true);c.rotateZ(-Math.PI/2);c.translate(-LL/2,0,0);const e=new THREE.RingGeometry(r-th,r,72);e.rotateY(Math.PI/2);const cap=mat.clone();cap.map=cap.bumpMap=null;if(mat.map)cap.color.set('#0b8a3e');g.add(new THREE.Mesh(c,mat),new THREE.Mesh(e,cap));const i=new THREE.CylinderGeometry(r-th,r-th,1.2,72,1,true);i.rotateZ(Math.PI/2);i.translate(-.6,0,0);g.add(new THREE.Mesh(i,new THREE.MeshStandardMaterial({color:'#1d0c05',side:THREE.BackSide})));return g};
  const br=K.braid('#ffe01b','#0b8a3e',[1,1]);br.map.repeat.set(2,14);br.bumpMap.repeat.set(3,14);br.bumpScale=5;
  {/* silindirde uv.x çevre, uv.y boy: spiral sabit kalsın */}
  const fc=document.createElement('canvas');fc.width=fc.height=256;{const x=fc.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);for(let i=0;i<240;i++){x.strokeStyle=`rgba(${Math.random()>.5?255:0},${Math.random()>.5?255:0},${Math.random()>.5?255:0},.16)`;x.lineWidth=1+Math.random()*3;x.beginPath();const p=Math.random()*256,q=Math.random()*256;x.moveTo(p,q);x.lineTo(p+Math.random()*70-35,q+Math.random()*70-35);x.stroke()}}
  const ft=new THREE.CanvasTexture(fc);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(3,14);
  const foil=new THREE.MeshStandardMaterial({color:'#eef2f4',metalness:1,roughness:.26,bumpMap:ft,bumpScale:3});
  const s1=sleeve(1,br,.09),s2=sleeve(.88,K.M('#ffffff',{roughness:.5}),.12),s3=sleeve(.74,foil,.03);core.add(s1,s2,s3);
  const TW=1.15,helix=(r,ph,r2,ph2,tw2)=>{const p=[];for(let i=0;i<=190;i++){const x=-i*.1,A=x*TW+ph,B=x*tw2+ph2;p.push(V(x,Math.cos(A)*r+Math.cos(B)*r2,Math.sin(A)*r+Math.sin(B)*r2))}return new THREE.CatmullRomCurve3(p)};
  const wires=new THREE.Group(),cop=new THREE.Group();core.add(wires,cop);const cm=K.metal('#e58a52',.24);
  ['#8a4420','#5aa9f2','ye','#ffffff','#0b8a3e'].forEach((c,i)=>{const A=i/5*Math.PI*2;
    const m=c==='ye'?K.braid('#ffe01b','#0b8a3e',[26,1]):K.M(c);if(c==='ye')m.bumpMap=null;
    wires.add(new THREE.Mesh(new THREE.TubeGeometry(helix(.43,A,0,0,0),380,.235,16),m));
    const ec=new THREE.Mesh(new THREE.CircleGeometry(.235,20),c==='ye'?K.M('#ffe01b'):m);ec.rotation.y=Math.PI/2;ec.position.set(.001,Math.cos(A)*.43,Math.sin(A)*.43);wires.add(ec);
    for(let j=0;j<4;j++)cop.add(new THREE.Mesh(new THREE.TubeGeometry(helix(.43,A,.085,j/4*Math.PI*2,3.4),380,.08,8),cm))});
  const X=[0,0,0,0,0].map(()=>({v:.75})),Z={r:0};
  const li=[...document.querySelectorAll('#layers li')];
  const tlS=gsap.timeline({scrollTrigger:{trigger:'#soyma',start:'top 35%',end:'bottom bottom',scrub:calm?true:.7},defaults:{ease:'power2.inOut',duration:1}});
  const ends=[-.27,-.02,.22,.36,.47];
  tlS.to(Z,{r:1,duration:4.6,ease:'none'},0);
  [0,1,2,3].forEach(i=>{const T=.5+i*.95;tlS.to(X[i],{v:ends[i]},T);if(i===3)tlS.to(X[4],{v:ends[4]},T-.2);tlS.fromTo(li[i],{opacity:0,y:40},{opacity:1,y:0,duration:.5},T+.45)});
  tlS.to({},{duration:.5});
  function peel(){
    const A=tall?vh*.78:vw,k=tall?.62:1.05;strip.rotation.z=tall?-Math.PI/2:-.0;strip.position.x=tall?-vw*.27:0;
    const off=tall?-vh*.1:vh*.02,r=$('soyma').querySelector('.pin').getBoundingClientRect();strip.position.y=off-(r.top)*wpp;
    core.scale.setScalar(k);core.rotation.x=Z.r*2.2;
    [s1,s2,s3].forEach((s,i)=>s.position.x=X[i].v*A/k);
    [[wires,X[3]],[cop,X[4]]].forEach(([g,e])=>{const x=e.v*A/k;g.position.x=x;g.rotation.x=x*TW});
  }

  /* ===== boyut ve döngü ===== */
  const home=V();
  function size2(){
    W=innerWidth;H=innerHeight;tall=W/H<1;R.setPixelRatio(Math.min(devicePixelRatio,tall?2:1.75));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
    vh=2*13*Math.tan(16*Math.PI/180);vw=vh*cam.aspect;wpp=vh/H;const s=tall?Math.min(.55,vw/6):.98;PS=tall?.5:.62;plugG.scale.setScalar(PS);
    phone.scale.setScalar(s);home.set(tall?vw*.2:vw*.27,tall?.02:.55,0);phone.position.copy(home);phone.rotation.set(.06,tall?-.3:-.42,tall?.1:.14);phone.updateMatrix();
    port.set(0,-ph/2-.05,0).applyMatrix4(phone.matrix);
    anchor.set(tall?-vw/2-.5:-vw*.02,tall?vh*.1:vh/2+.6,.3);rest.copy(port).add(tall?V(-1.45,-.35,.3):V(-2.3,-.45,.3));floor=tall?-vh/2+vh*.205:-vh/2+.34;
    seg=(tall?5.7:10.2)/N;
    if(!S.on)free.copy(rest);for(let i=0;i<N;i++){const f=i/(N-1);P[i].lerpVectors(anchor,rest,f);P[i].y-=Math.sin(f*Math.PI)*1.5;Q[i].copy(P[i])}
    for(let i=0;i<160;i++)physics(1/60,0);skin();cards.forEach(c=>c.dirty=true);
  }
  size2();let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||!tall){lw=innerWidth;size2()}});
  if('ResizeObserver' in window)new ResizeObserver(()=>{lw!==innerWidth&&(lw=innerWidth,size2())}).observe(document.body);

  let last=performance.now(),turn=0;const mx={x:0,y:0};addEventListener('pointermove',e=>{mx.x=e.clientX/W-.5;mx.y=e.clientY/H-.5},{passive:true});
  function frame(now){
    requestAnimationFrame(frame);const dt=Math.min(.033,(now-last)/1000)||.016;last=now;const time=now/1000,y=scrollY;
    const home=View.now==='home',inHero=home&&y<H*1.05,r=$('soyma').getBoundingClientRect(),inStrip=r.top<H&&r.bottom>0;
    hero.visible=inHero;strip.visible=inStrip;
    if(inHero){
      hero.position.y=y*wpp;const f=y/H;
      if(!calm){phone.rotation.y+=((tall?-.3:-.42)+mx.x*.35-phone.rotation.y)*.06;phone.rotation.x+=(.06+mx.y*.2-phone.rotation.x)*.06}
      if(f>.22&&!S.on&&!held)dock(false);
      physics(dt,calm?0:time);skin();screen();rm.emissiveIntensity=S.glow*.55;rm.emissiveMap.offset.x=calm?0:-time*1.3;
      const g=S.on?plugG.position:free,[gx,gy]=px(v.copy(g).multiplyScalar(13/12.7));grab.style.visibility=Load.open?'visible':'hidden';grab.style.transform=`translate(${gx}px,${gy}px)`;
    }
    if(inStrip)peel();
    $('stage').style.visibility=inHero||inStrip?'visible':'hidden';
    if(inHero||inStrip)R.render(scene,cam);
    /* kartlar: kaydırdıkça ve üstüne gelince döner; kare başına en çok iki çizim */
    if(pd){if(!pdHeld()){pd.ry+=pd.v;pd.v+=((calm?0:.006)-pd.v)*.03}Shop3D.render(pd.id,chosen[pd.id],$('pdCanvas'),pd.ry,pd.rx)}
    else if(!home)Store.tick(dt);
    else{let b=2;for(let i=0;i<cards.length&&b;i++){const c=cards[(turn+i)%cards.length];if(c.el.hidden)continue;const q=c.el.getBoundingClientRect();if(q.bottom<-50||q.top>H+50)continue;
      const base=-.62+(calm?.3:(1-(q.top+q.height/2)/H)*1.15),want=c.hover&&!calm?c.ry+.05:base;
      if(!c.dirty&&Math.abs(want-c.ry)<.004)continue;c.ry=c.hover?want:c.ry+(((want-c.ry+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*(c.dirty?1:.18);c.dirty=false;
      Shop3D.render(c.id,chosen[c.id],c.cv,c.ry);b--;if(!b)turn=(turn+i+1)%cards.length}}
  }
  Load.step(8);
  /* ilk ürün çizimlerini yükleme ekranı sürerken tamamla */
  (async()=>{for(const c of cards){Shop3D.render(c.id,chosen[c.id],c.cv,c.ry=-.4);Load.step(18/cards.length);await new Promise(r=>setTimeout(r))}
    thumbs();R.render(scene,cam);Load.full();requestAnimationFrame(frame)})();
  Load.then(()=>{Load.open=true;ScrollTrigger.refresh()});
}
})();
