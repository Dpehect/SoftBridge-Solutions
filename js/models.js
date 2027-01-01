/* Bütün 3D modeller kodla kuruluyor, dış model dosyası yok. */
function Models(THREE,RoundedBox){
  const M=(color,o={})=>new THREE.MeshPhysicalMaterial({color,roughness:.45,clearcoat:.35,clearcoatRoughness:.35,...o});
  const metal=(c='#e9edf0',r=.22)=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:r});
  const dark=new THREE.MeshStandardMaterial({color:'#1d0c05',roughness:.6});
  const mesh=(g,m,p,r)=>{const o=new THREE.Mesh(g,m);p&&o.position.set(...p);r&&o.rotation.set(...r);return o};
  const box=(w,h,d,r,m,p,rot)=>mesh(new RoundedBox(w,h,d,5,r),m,p,rot);
  const cyl=(r,h,m,p,rot,r2=r,seg=48)=>mesh(new THREE.CylinderGeometry(r,r2,h,seg),m,p,rot);
  const group=(...a)=>{const g=new THREE.Group();g.add(...a.flat());return g};

  /* dokuma örgü: a zemin, b spiral şerit */
  function braid(a,b,rep,stripe=true){
    const n=128,mk=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c},c=mk(),x=c.getContext('2d'),h=mk(),y=h.getContext('2d');
    x.fillStyle=a;x.fillRect(0,0,n,n);x.fillStyle=b;
    if(stripe)for(let k=-1;k<2;k++){x.beginPath();x.moveTo(k*n,0);x.lineTo(k*n+n*.46,0);x.lineTo(k*n+n*1.46,n);x.lineTo(k*n+n,n);x.fill()}
    y.fillStyle='#000';y.fillRect(0,0,n,n);
    for(let i=0;i<8;i++)for(let j=0;j<16;j++){const px=i*16+(j%2)*8,py=j*8,g=y.createRadialGradient(px+8,py+4,0,px+8,py+4,8);g.addColorStop(0,'#fff');g.addColorStop(1,'#000');y.fillStyle=g;
      for(const ox of [0,-n]){y.setTransform(1,0,0,1,ox,0);y.beginPath();y.ellipse(px+8,py+4,8,4.4,j%2?.35:-.35,0,7);y.fill()}y.setTransform(1,0,0,1,0,0)}
    x.globalCompositeOperation='multiply';x.globalAlpha=.42;x.drawImage(h,0,0);
    const t=new THREE.CanvasTexture(c),u=new THREE.CanvasTexture(h);t.colorSpace=THREE.SRGBColorSpace;
    for(const q of [t,u]){q.wrapS=q.wrapT=THREE.RepeatWrapping;q.repeat.set(...rep);q.anisotropy=8}
    return new THREE.MeshPhysicalMaterial({map:t,bumpMap:u,bumpScale:2.2,roughness:.62,sheen:.4,sheenRoughness:.5});
  }
  const cable=(pts,r,mat,seg=260)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,14),mat);

  const cap=(w,h)=>{const s=new THREE.Shape(),r=h/2,x=w/2-r;s.moveTo(0,-r);s.lineTo(x,-r);s.absarc(x,0,r,-Math.PI/2,Math.PI/2);s.lineTo(-x,r);s.absarc(-x,0,r,Math.PI/2,Math.PI*1.5);s.closePath();return s};
  const slot=(w,h,p,rot,m=dark)=>{const g=mesh(new THREE.ExtrudeGeometry(cap(w,h),{depth:.02,bevelEnabled:false}),m,p,rot);return g};
  const portC=(p,rot)=>group(slot(.42,.17,p,rot),slot(.27,.045,[p[0]+(rot?.[0]?0:0),p[1]+(rot?.[0]?.012:0),p[2]+(rot?.[0]?0:.012)],rot,metal('#b9a08c')));
  const portA=(p,rot)=>{const g=group(mesh(new THREE.BoxGeometry(.52,.24,.03),dark,[0,0,.005]),mesh(new THREE.BoxGeometry(.42,.08,.03),M('#5aa9f2'),[0,.03,.014]));g.position.set(...p);rot&&g.rotation.set(...rot);return g};

  /* fiş: ucu +y, kablo y=0'dan girer. Toplam boy 1.72 */
  function plug(color,kind='c'){
    const body=M(color,{roughness:.38}),g=new THREE.Group();
    for(let i=0;i<5;i++)g.add(cyl(.15-i*.002,.055,body,[0,.05+i*.085,0]));g.add(cyl(.1,.5,body,[0,.25,0]));
    g.add(box(.78,.92,.4,.14,body,[0,.88,0]));
    if(kind==='c'){const s=mesh(new THREE.ExtrudeGeometry(cap(.52,.2),{depth:.42,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),metal(),[0,1.31,0],[-Math.PI/2,0,0]);g.add(s,slot(.42,.11,[0,1.738,0],[-Math.PI/2,0,0]))}
    else if(kind==='l'){g.add(box(.4,.46,.09,.04,metal('#dfe3e6'),[0,1.52,0]));for(let i=0;i<6;i++)g.add(mesh(new THREE.BoxGeometry(.035,.2,.1),metal('#d9a441'),[-.14+i*.056,1.55,0]))}
    else if(kind==='a'){g.add(box(.72,.86,.3,.03,metal(),[0,1.72,0]),mesh(new THREE.BoxGeometry(.6,.02,.2),dark,[0,2.15,0]),mesh(new THREE.BoxGeometry(.56,.03,.08),M('#5aa9f2'),[0,2.155,-.04]));for(const x of [-.17,.17])g.add(mesh(new THREE.BoxGeometry(.13,.15,.02),dark,[x,1.8,.145]))}
    else if(kind==='h'){g.add(box(1.05,.2,.44,.08,body,[0,1.3,0]),box(.92,.42,.28,.05,metal(),[0,1.58,0]),mesh(new THREE.BoxGeometry(.76,.02,.14),dark,[0,1.795,0]))}
    else if(kind==='f'){g.add(box(.84,.5,.46,.12,body,[0,1.4,0]),slot(.46,.17,[0,1.64,0],[-Math.PI/2,0,0]),slot(.3,.045,[0,1.652,0],[-Math.PI/2,0,0],metal('#b9a08c')))}
    else if(kind==='g'){g.add(cyl(.3,.16,metal(),[0,1.4,0]),cyl(.24,.04,M('#5aa9f2',{emissive:'#5aa9f2',emissiveIntensity:.6}),[0,1.49,0]))}
    else if(kind==='j'){g.add(cyl(.34,.7,body,[0,1.5,0]),cyl(.2,.03,dark,[0,1.86,0]),mesh(new THREE.TorusGeometry(.24,.05,10,40),metal('#d9a441'),[0,1.86,0],[Math.PI/2,0,0]))}
    else if(kind==='r'){const s=mesh(new THREE.ExtrudeGeometry(cap(.52,.2),{depth:.42,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),metal(),[.36,.98,0],[Math.PI/2,Math.PI/2,0]);g.add(s)}
    else g.add(mesh(new THREE.CylinderGeometry(.27,.2,.36,4,1),metal(),[0,1.5,0],[0,Math.PI/4,0]));
    return g;
  }
  const at=(o,p,rz,s)=>{o.position.set(...p);o.rotation.z=rz;o.scale.setScalar(s);return o};
  const hue=c=>({main:C[c][1],deep:C[c][2],cable:rep=>braid(C[c][1],C[c][2],rep)});

  function coil(turns,R,r,k){const p=[[-1.75,-1.9,.1],[-1.55,-1.2,.15],[-1.3,-.4,.1]];for(let i=0;i<=turns*14;i++){const a=Math.PI+i/14*Math.PI*2*-1,q=i/(turns*14),e=R*(1-.1*Math.sin(q*9+k));p.push([Math.cos(a)*e,Math.sin(a)*e*.94+.1,-.35+q*.75+Math.sin(a*2+k)*.07])}
    p.push([-.5,1.35,.6],[.5,1.0,.75],[1.25,.1,.8],[1.45,-.9,.7]);return p}

  /* uçları teğete göre kendiliğinden hizalanan kablo: a ve b = [uç türü, renk] */
  function wire(pts,r,mat,a,b,s=.5,seg=260){
    const g=group(cable(pts,r,mat,seg)),c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),up=new THREE.Vector3(0,1,0);
    [[a,0,-1],[b,1,1]].forEach(([e,t,k])=>{if(!e)return;const p=plug(e[1],e[0]),d=c.getTangent(t).multiplyScalar(k);p.quaternion.setFromUnitVectors(up,d);p.position.copy(c.getPoint(t)).addScaledVector(d,-.04);p.scale.setScalar(s);g.add(p)});return g}
  const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const ink=c=>c==='kahve'||c==='siyah'?'#e08a55':'#35170a';

  const make={
    /* düz sarmal */
    iphonec(c){const h=hue(c);return wire([...arc(60,t=>{const a=t*Math.PI*6.5+.4,r=.28+t*1.25;return[Math.cos(a)*r,Math.sin(a)*r+.25,.25-t*.3]}),[-.15,-1.45,.1],[-.75,-1.62,.15]].reverse().concat([[.05,.25,.5]]).slice(0,-1),.105,h.cable([44,1]),['c',h.main==='#ffffff'?'#35170a':h.main],['c','#35170a'],.42)},
    /* yatay S */
    usblight(c){const h=hue(c);return wire([[-1.05,-1.25,0],[-1.05,-.5,0],[-1.05,.75,.05],[-.55,1.3,.1],[-.05,.75,.1],[-.05,-.6,0],[.45,-1.15,-.05],[.95,-.6,0],[.95,.3,0],[.95,.85,0]],.115,h.cable([26,1]),['a',h.main],['l',h.main],.5,200)},
    /* bantla tutturulmuş kalın tomar */
    mac(c){const h=hue(c),p=arc(72,t=>{const a=t*Math.PI*8,q=t-.5;return[Math.cos(a)*(.62+.1*Math.sin(t*20)),Math.sin(a)*1.2+.15,q*.9]});
      const g=wire([[-.9,-1.5,-.5],[-.2,-1.25,-.5],...p,[.3,1.55,.55],[1.0,1.2,.6],[1.2,.5,.6]],.135,h.cable([50,1]),['c',ink(c)],['c',ink(c)],.5,420);g.add(box(1.75,.42,1.5,.16,M('#0b8a3e',{roughness:.8}),[0,.15,0]));g.scale.setScalar(.95);return group(g)},
    /* manyetik saat ucu */
    watch(c){const h=hue(c),g=wire([[0,.1,0],[0,-.55,0],[-.35,-1.15,.05],[-1.05,-1.3,.1],[-1.5,-.6,.15],[-1.2,.5,.1],[-.2,1.55,0],[.95,1.45,0],[1.5,.6,.05],[1.45,-.3,.1]],.085,braid(C[c][1],C[c][2],[22,1],c==='siyah'),null,['c',ink(c)],.5,200);
      g.add(cyl(.72,.2,M(h.main),[0,.45,.1],[Math.PI/2,0,0],.72,72),cyl(.6,.06,metal('#dfe3e6',.3),[0,.45,.21],[Math.PI/2,0,0],.6,72),mesh(new THREE.SphereGeometry(.52,40,20,0,Math.PI*2,0,Math.PI/2),M('#ffffff',{roughness:.2}),[0,.45,.2],[Math.PI/2,0,0]));g.children.at(-1).scale.y=.22;return g},
    /* düğüm: çekince açılmaz */
    galaxy(c){const h=hue(c);return wire([[-1.5,-1.1,-.3],[-.9,-.55,-.2],...arc(40,t=>{const a=-2.2+t*Math.PI*3.25;return[(Math.sin(a)+2*Math.sin(2*a))*.44,(Math.cos(a)-2*Math.cos(2*a))*.44+.25,-Math.sin(3*a)*.34]}),[1.3,-.35,.1],[1.5,-1.0,.1]],.125,h.cable([42,1]),['c',ink(c)],['c',ink(c)],.5)},
    /* yaylı kablo */
    turbo(c){const h=hue(c);return wire([[-1.25,1.2,0],[-1.25,.75,0],[-1.2,.2,.1],...arc(110,t=>{const a=t*Math.PI*2*9;return[-.95+t*1.9,Math.sin(a)*.42-.1,Math.cos(a)*.42]}),[1.2,-.35,.1],[1.25,-.85,0],[1.25,-1.15,0]],.085,h.cable([50,1]),['a',h.main],['c',h.main],.46,620)},
    /* dalga */
    usbac(c){const h=hue(c);return wire([[-1.35,-.95,0],[-1.35,-.2,0],[-1.2,.9,.1],[-.7,1.15,.2],[-.3,.4,.1],[-.05,-.7,0],[.4,-1.15,-.1],[.85,-.5,0],[1.15,.35,0],[1.2,.8,0]],.12,h.cable([24,1]),['a','#35170a'],['c','#35170a'],.5,200)},
    /* tek büyük halka */
    micro(c){const h=hue(c);return wire([[-1.35,-1.15,.2],[-.8,-.95,.2],[.3,-.75,.15],[1.15,0,.05],[1.0,1.0,-.1],[0,1.45,-.2],[-1.0,1.0,-.15],[-1.15,0,-.05],[-.35,-.75,-.1],[.75,-.98,-.1],[1.2,-1.1,-.1]],.1,h.cable([30,1]),['a',h.main],['m',h.main],.46,220)},
    /* dik uç öne çıkar */
    oyuncu(c){const h=hue(c),k=ink(c);const g=wire([[-.55,1.35,.2],[-.55,.6,.2],[-.6,-.6,.15],[-.1,-1.3,.05],[.75,-1.1,-.05],[1.05,-.2,-.1],[.6,.6,-.1],[.85,1.15,-.05]],.13,h.cable([24,1]),null,['c',k],.5,200);const p=plug(k,'r');p.position.set(-.55,1.0,.2);p.scale.setScalar(.72);g.add(p);return g},
    istasyon(c){const h=hue(c);const g=group(box(2.9,1.35,1.5,.3,M(h.main)),box(2.5,.95,.06,.03,M(h.deep,{roughness:.6}),[0,0,.74]),...[-.85,-.2,.45].map(x=>portC([x,.05,.775],[0,0,0])),portA([1.0,.05,.78]),box(2.3,.1,1.1,.05,M('#35170a'),[0,-.72,0]),
      cable([[1.2,-.2,-.6],[1.75,-.25,-.75],[1.85,-.95,-.5],[1.2,-1.3,.1],[-.2,-1.25,.5],[-1.4,-1.35,.3]],.09,braid('#ffe01b','#0b8a3e',[14,1]),90));g.position.y=.3;g.scale.setScalar(.92);return group(g)},
    magbank(c){const h=hue(c);const g=group(box(1.85,2.9,.34,.16,M(h.main,{roughness:.55})),mesh(new THREE.TorusGeometry(.66,.045,12,90),M(h.deep),[0,.35,.175]),mesh(new THREE.BoxGeometry(.09,.3,.02),M(h.deep),[0,-.62,.175]),...[0,1,2,3].map(i=>cyl(.045,.02,new THREE.MeshBasicMaterial({color:i<3?'#ffe01b':'#8a8f94'}),[-.24+i*.16,-1.15,.175],[Math.PI/2,0,0])),portC([0,-1.45,0],[Math.PI/2,0,0]));g.rotation.z=.16;return group(g)},
    hdmi(c){const h=hue(c);return wire([[-1.3,-.9,0],[-1.2,-.1,.1],[-.2,.35,.25],[.75,1.0,.1],[.15,1.6,-.1],[-.65,1.05,-.15],[.1,.1,-.1],[1.05,-.35,0],[1.2,-.85,0]],.125,h.cable([28,1]),['h',ink(c)],['c',ink(c)],.58,220)},
    uzatma(c){const h=hue(c);return wire([[-1.45,.95,0],[-.9,.3,.1],[-.1,-.95,.2],[.7,-.75,.1],[.5,.15,-.1],[-.35,.3,-.15],[-.2,-.5,-.1],[.75,.2,0],[1.35,.95,0]],.12,h.cable([26,1]),['f',ink(c)],['c',ink(c)],.56,220)},
    miknatis(c){const h=hue(c),g=wire([[1.2,-1.35,0],[1.15,-.5,.05],[.7,.55,.15],[-.1,.85,.1],[-.9,.5,0],[-1.05,-.2,0],[-1.05,-.45,0]],.11,h.cable([22,1]),['c',h.main],['g',h.main],.56,180);
      [[-1.05,-1.62,'c'],[-.35,-1.55,'l'],[.35,-1.62,'m']].forEach(([x,y,k])=>{const t=group(cyl(.26,.1,metal(),[0,0,0]),k==='c'?mesh(new THREE.ExtrudeGeometry(cap(.4,.15),{depth:.3,bevelEnabled:false}),metal(),[0,-.05,0],[Math.PI/2,0,0]):k==='l'?box(.3,.34,.08,.03,metal('#dfe3e6'),[0,-.2,0]):mesh(new THREE.CylinderGeometry(.2,.15,.28,4,1),metal(),[0,-.18,0],[0,Math.PI/4,0]));t.position.set(x,y,.15);t.scale.setScalar(.85);g.add(t)});g.position.y=.15;return group(g)},
    nano20(c){const h=hue(c);const g=group(cyl(.95,1.5,M(h.main),[0,0,0],[Math.PI/2,0,0],.95,96),mesh(new THREE.TorusGeometry(.9,.1,16,96),M(h.main),[0,0,.72]),cyl(.72,.04,M(h.deep,{roughness:.6}),[0,0,.765],[Math.PI/2,0,0],.72,96),portC([0,0,.79]),...[-.36,.36].flatMap(x=>[cyl(.12,.3,dark,[x,0,-.88],[Math.PI/2,0,0]),cyl(.1,.6,metal(),[x,0,-1.28],[Math.PI/2,0,0])]));g.scale.setScalar(1.2);return group(g)},
    seyahat(c){const h=hue(c);const g=group(box(1.9,2.0,1.7,.3,M(h.main)),box(1.96,.3,1.76,.12,M('#0b8a3e'),[0,.42,0]),cyl(.62,.06,M(h.deep,{roughness:.7}),[0,-.3,.84],[Math.PI/2,0,0],.62,64),...[[-.24,-.2],[.24,-.2]].map(p=>cyl(.09,.04,dark,[p[0],p[1],.875],[Math.PI/2,0,0])),mesh(new THREE.BoxGeometry(.1,.26,.04),dark,[0,-.55,.865]),...[-.32,.32].flatMap(x=>[cyl(.1,.5,metal(),[x,-.1,-1.05],[Math.PI/2,0,0])]),portC([-.42,1.0,.2],[-Math.PI/2,0,0]),portC([.42,1.0,.2],[-Math.PI/2,0,0]),portA([0,.99,-.3],[-Math.PI/2,0,0]),...[-.5,-.17,.17,.5].map((x,i)=>box(.16,.1,.1,.03,M(['#ffe01b','#5aa9f2','#e08a55','#ffffff'][i]),[x,.72,.86])));g.scale.setScalar(1.02);return group(g)},
    grup(c){const h=hue(c);const sock=x=>group(cyl(.47,.06,M(h.deep,{roughness:.7}),[x,0,.37],[Math.PI/2,0,0],.47,64),cyl(.4,.04,M('#35170a',{roughness:.8}),[x,0,.39],[Math.PI/2,0,0],.4,64),...[-.15,.15].map(d=>cyl(.06,.03,M('#000000'),[x+d,0,.415],[Math.PI/2,0,0])),...[-1,1].map(d=>box(.12,.08,.08,.02,metal('#e08a55'),[x,d*.36,.41])));
      const g=group(box(4.2,1.15,.72,.22,M(h.main)),sock(-1.45),sock(-.4),sock(.65),portA([1.5,.26,.365]),portA([1.5,-.02,.365]),portC([1.5,-.28,.36]),box(.3,.2,.1,.05,M('#e08a55',{emissive:'#e08a55',emissiveIntensity:.35}),[1.88,0,.36]),cable([[-2.05,0,0],[-2.5,-.1,0],[-2.55,-.9,.1],[-1.6,-1.15,.2],[0,-1.0,.2],[1.3,-1.3,.2]],.1,braid('#ffe01b','#0b8a3e',[18,1]),100));g.rotation.z=.42;g.scale.setScalar(.8);g.position.y=.15;return group(g)},
    bank20(c){const h=hue(c),k=document.createElement('canvas');k.width=300;k.height=150;const x=k.getContext('2d');x.fillStyle='#1d0c05';x.fillRect(0,0,300,150);x.fillStyle='#5aa9f2';x.font='800 96px "Anybody Variable",Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('65W',150,82);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;
      const g=group(box(2.0,3.5,1.05,.3,M(h.main,{roughness:.5})),...arc(8,t=>t).map(q=>box(.05,2.0,.04,.015,M(h.deep),[-.72+q*1.44,-.45,.525])),mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshBasicMaterial({map:t}),[0,1.12,.532]),portC([-.55,1.75,.12],[-Math.PI/2,0,0]),portC([0,1.75,.12],[-Math.PI/2,0,0]),portA([.6,1.74,.12],[-Math.PI/2,0,0]));g.rotation.z=.12;return group(g)},
    trio(c){const h=hue(c),m=M(h.main),w=M('#ffffff',{roughness:.25});const g=group(box(3.0,.2,1.7,.1,m,[0,-1.45,0]),box(.3,2.3,.16,.07,metal('#dfe3e6',.3),[-.55,-.35,-.4]),cyl(.82,.16,m,[-.55,.8,-.2],[Math.PI/2-.2,0,0],.82,80),mesh(new THREE.TorusGeometry(.6,.03,10,80),M('#e08a55'),[-.55,.82,-.1],[-.2,0,0]),
      box(.2,1.2,.16,.07,metal('#dfe3e6',.3),[.95,-.85,-.3]),cyl(.4,.14,m,[.95,-.1,-.2],[Math.PI/2-.35,0,0],.4,60),cyl(.3,.04,metal(),[.95,-.08,-.12],[Math.PI/2-.35,0,0],.3,60),box(1.0,.03,.8,.01,M(h.deep),[.3,-1.34,.35]),box(.78,.52,.42,.19,w,[.3,-1.07,.35]),mesh(new THREE.BoxGeometry(.79,.015,.43),M('#c9ced3'),[.3,-.98,.35]));g.position.y=.3;g.scale.setScalar(1.05);return group(g)},
    jack(c){const h=hue(c);const g=wire([[-.95,-.75,0],[-.95,0,0],[-.55,.75,.1],[.15,.6,.1],[.35,-.2,0],[.75,-.65,0],[1.05,-.1,0],[1.05,.2,0]],.13,h.cable([12,1]),['c',ink(c)],['j',ink(c)],.78,140);return g},
    otg(c){const h=hue(c),m=metal(C[c][1],.35);const g=group(box(1.35,1.5,.7,.16,c==='siyah'?M(h.main):m,[0,.35,0]),mesh(new THREE.BoxGeometry(1.02,.03,.42),dark,[0,1.1,0]),mesh(new THREE.BoxGeometry(.84,.04,.12),M('#5aa9f2'),[0,1.11,-.08]),mesh(new THREE.ExtrudeGeometry(cap(.74,.28),{depth:.6,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2}),metal(),[0,-.4,0],[Math.PI/2,0,0]),cable([[.6,.9,0],[1.3,1.3,0],[1.5,.3,.1],[1.1,-.5,.1],[.62,-.1,0]],.06,braid('#ffe01b','#0b8a3e',[9,1]),80));g.rotation.z=-.3;g.scale.setScalar(1.2);return group(g)},
    kilif(){const t=new THREE.MeshPhysicalMaterial({color:'#eaf5ff',transparent:true,opacity:.3,roughness:.08,clearcoat:1,depthWrite:false}),e=new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.62,roughness:.2,clearcoat:1});
      const fr=new THREE.Shape(),rr=(s,w,h,r)=>{const x=w/2,y=h/2;s.moveTo(0,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);s.closePath();return s};rr(fr,1.95,3.7,.36);const ho=new THREE.Path();rr(ho,1.78,3.53,.3);fr.holes.push(ho);
      const eg=new THREE.ExtrudeGeometry(fr,{depth:.3,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:4,curveSegments:20});eg.translate(0,0,-.15);
      const g=group(mesh(eg,e),mesh(new THREE.ShapeGeometry(rr(new THREE.Shape(),1.8,3.55,.3),20),t,[0,0,.12]),mesh(new THREE.TorusGeometry(.62,.05,12,90),M('#ffffff'),[0,-.1,.14]),mesh(new THREE.BoxGeometry(.09,.3,.03),M('#ffffff'),[0,-1.0,.14]),box(.86,.86,.1,.05,e,[-.38,1.2,.16]),...[[-.56,1.4],[-.2,1.02]].map(p=>mesh(new THREE.TorusGeometry(.17,.03,10,40),M('#35170a'),[p[0],p[1],.22])));t.side=THREE.DoubleSide;g.rotation.z=.12;return group(g)},
    cam(){const gl=o=>new THREE.MeshPhysicalMaterial({color:'#cfe9ff',transparent:true,opacity:o,roughness:.03,clearcoat:1,metalness:.1});
      const g=group(box(1.75,3.4,.05,.02,gl(.42),[-.32,.05,-.35],[0,0,.14]),box(1.75,3.4,.05,.02,gl(.55),[.3,-.05,.2],[0,0,-.1]),mesh(new THREE.BoxGeometry(.5,.09,.06),M('#35170a'),[.46,1.5,.2],[0,0,-.1]),box(.5,.5,.04,.02,M('#ffe01b'),[.05,-1.35,.28],[0,0,-.1]));return group(g)},
    canta(c){const h=hue(c),m=M(h.main,{roughness:.85,clearcoat:0});const g=group(box(3.1,2.0,1.1,.42,m),box(2.4,1.0,.16,.07,M(h.deep,{roughness:.9,clearcoat:0}),[0,-.3,.56]),mesh(new THREE.BoxGeometry(2.5,.05,.03),metal('#ffe01b',.4),[0,.28,.56]),box(.12,.34,.06,.02,metal(),[.95,.12,.6]),mesh(new THREE.TorusGeometry(1.0,.02,8,60,Math.PI),metal(),[0,0,0],[0,0,0]),cable([[-1.1,.9,0],[-.9,1.5,0],[0,1.72,0],[.9,1.5,0],[1.1,.9,0]],.11,braid('#ffe01b','#0b8a3e',[10,1]),80),cable([[1.3,-.6,.5],[1.85,-.9,.6],[1.9,-1.45,.5],[1.1,-1.5,.6]],.08,braid('#5aa9f2','#2c74c9',[9,1]),60),at(plug('#35170a'),[1.14,-1.5,.6],1.55,.42));g.position.y=.05;g.scale.setScalar(.98);return group(g)},
    cirt(){const cs=['#ffe01b','#5aa9f2','#0b8a3e','#e08a55','#ffffff'];const g=group(cable(coil(3,1.15,.1,1).slice(3,-2),.13,braid('#2a2a2e','#4a4a52',[34,1]),240),...cs.map((c,i)=>{const a=-1.15+i*.58,b=group(mesh(new THREE.CylinderGeometry(.42,.42,.3,40,1,true),new THREE.MeshStandardMaterial({color:c,roughness:.95,side:THREE.DoubleSide}),[0,0,0]),box(.42,.3,.05,.02,M(c,{roughness:.95,clearcoat:0}),[.5,0,.18],[0,-.5,0]));b.position.set(Math.cos(a+1.57)*1.12,Math.sin(a+1.57)*1.06+.1,0);b.rotation.z=a+1.57;b.scale.set(1,1,1.25);return b}));g.scale.setScalar(1.15);return group(g)},
    tutucu(c){const h=hue(c);const g=group(cyl(1.0,.24,M(h.main),[0,.35,.5],[Math.PI/2,0,0],1.0,80),cyl(.9,.05,M(h.deep,{roughness:.8}),[0,.35,.63],[Math.PI/2,0,0],.9,80),mesh(new THREE.TorusGeometry(.66,.05,12,80),metal('#e08a55',.3),[0,.35,.65]),mesh(new THREE.SphereGeometry(.3,32,20),metal(),[0,.35,.2]),cyl(.16,.75,M(h.main),[0,.1,-.15],[1.1,0,0]),box(.55,.5,.5,.12,M(h.main),[0,-.1,-.5]),...[-.15,.15].map(x=>box(.14,.34,.8,.05,M(h.deep),[x,-.1,-1.0])));g.scale.setScalar(1.25);g.position.y=-.1;return group(g)},
    toprak(c){const h=hue(c),b=c==='kahve'?'#e08a55':'#35170a';const g=group(cable(coil(3,1.35,.12,0),.125,h.cable([46,1])),at(plug(b),[-1.75,-1.85,.1],Math.PI-.15,.55),at(plug(b),[1.44,-.84,.7],Math.PI+.12,.55));g.scale.setScalar(.78);g.position.y=.34;return group(g)},
    notr(c){const h=hue(c),p=[];for(let i=0;i<=46;i++){const a=i/46*Math.PI*4-Math.PI/2;p.push([Math.sin(a)*(1.45-.05*(i%23)/23),Math.sin(a*2)*.72+.35,Math.cos(a)*.28+(i/46-.5)*.3])}
      p.unshift([-1.0,-1.5,-.2],[-1.25,-.9,-.25]);p.push([-1.0,-.35,.4],[.2,-1.0,.5],[.95,-1.5,.4]);
      return group(cable(p,.115,h.cable([42,1])),at(plug(h.main),[-1.0,-1.42,-.2],Math.PI+.35,.55),at(plug(h.main,'l'),[.9,-1.46,.4],Math.PI+.98,.55))},
    uclu(c){const h=hue(c),m=h.cable([22,1]),s=h.cable([9,1]);return group(cable([[-.2,2.2,-.2],[.9,1.7,0],[.5,.9,.2],[-.6,1.0,.1],[-.5,.4,0],[0,.15,0]],.12,m,160),at(plug('#35170a'),[-.12,2.16,-.2],1.3,.5),box(.5,.62,.36,.12,M('#35170a'),[0,-.05,0]),
      cable([[-.13,-.3,0],[-.25,-.7,.1],[-1.05,-.95,.2],[-1.2,-1.45,.2]],.085,s,60),cable([[0,-.3,0],[0,-.8,.2],[.06,-1.2,.3],[0,-1.5,.3]],.085,s,60),cable([[.13,-.3,0],[.25,-.7,.1],[1.05,-.95,.2],[1.2,-1.45,.2]],.085,s,60),
      at(plug('#0b8a3e'),[-1.2,-1.42,.2],Math.PI,.46),at(plug('#5aa9f2','l'),[0,-1.46,.3],Math.PI,.46),at(plug('#e08a55','m'),[1.2,-1.42,.2],Math.PI,.46))},
    kup65(c){const h=hue(c),m=M(h.main);const g=group(box(2.1,2.1,2.2,.32,m),mesh(new THREE.TorusGeometry(.001,.001,3,3),m),portC([0,.58,1.1]),portC([0,.12,1.1]),portA([0,-.42,1.1]),box(1.5,1.5,.12,.05,M(h.deep),[0,0,-1.12]),
      ...[-.38,.38].flatMap(x=>[cyl(.12,.34,dark,[x,0,-1.32],[Math.PI/2,0,0]),cyl(.1,.62,metal(),[x,0,-1.72],[Math.PI/2,0,0])]));g.scale.setScalar(.92);return g},
    mini30(c){const h=hue(c);const g=group(box(1.5,2.0,1.15,.4,M(h.main)),portC([0,1.0,0],[-Math.PI/2,0,0]),box(1.0,1.1,.12,.05,M(h.deep),[0,0,-.58]),...[-.36,.36].flatMap(x=>[cyl(.12,.3,dark,[x,0,-.76],[Math.PI/2,0,0]),cyl(.1,.6,metal(),[x,0,-1.15],[Math.PI/2,0,0])]));g.scale.setScalar(1.05);return group(g)},
    pad(c){const h=hue(c);const g=group(cyl(1.35,.2,metal('#dfe3e6',.3),[0,0,0],[Math.PI/2,0,0],1.35,96),cyl(1.27,.08,M(h.main,{roughness:.7}),[0,0,.09],[Math.PI/2,0,0],1.27,96),mesh(new THREE.TorusGeometry(.86,.035,12,90),M(h.deep),[0,0,.13]),mesh(new THREE.BoxGeometry(.07,.34,.02),M(h.deep),[0,-1.08,.13]),
      cable([[0,-1.3,0],[0,-1.75,.05],[.5,-2.1,.1],[1.3,-1.95,.15],[1.75,-1.3,.2],[1.6,-.7,.3]],.085,braid(C[c][1],C[c][2],[16,1],c==='mavi'),90),at(plug('#35170a'),[1.62,-.75,.3],.18,.46));g.position.y=.35;return group(g)},
    bank(c){const h=hue(c),k=document.createElement('canvas');k.width=256;k.height=160;const x=k.getContext('2d');x.fillStyle='#1d0c05';x.fillRect(0,0,256,160);x.fillStyle='#ffe01b';x.font='800 118px "Anybody Variable",Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('86',128,88);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;
      const g=group(box(1.95,3.4,.66,.3,M(h.main,{roughness:.55})),mesh(new THREE.PlaneGeometry(1.0,.62),new THREE.MeshBasicMaterial({map:t}),[0,1.0,.336]),box(1.12,.74,.02,.01,dark,[0,1.0,.325]),portC([-.4,1.7,0],[-Math.PI/2,0,0]),portA([.4,1.69,0],[-Math.PI/2,0,0]),box(.05,.5,.24,.02,metal(),[.98,.6,0]));
      const s=braid('#ffe01b','#0b8a3e',[5,1]);g.add(cable([[-.98,-1.0,0],[-1.25,-1.15,0],[-1.25,-1.75,0],[-.5,-2.0,0],[.5,-2.0,0],[1.25,-1.75,0],[1.25,-1.15,0],[.98,-1.0,0]],.09,s,90));g.rotation.z=-.16;g.position.y=.12;return group(g)},
    klips(){const cs=['#ffe01b','#5aa9f2','#0b8a3e','#e08a55','#6b3216','#ffffff'];return group(cs.map((c,i)=>{const m=M(c),g=group(box(.92,.2,.8,.09,m,[0,-.42,0]),mesh(new THREE.TorusGeometry(.3,.13,16,40,Math.PI*1.55),m,[0,0,-.12],[0,0,Math.PI*.72]),mesh(new THREE.TorusGeometry(.3,.13,16,40,Math.PI*1.55),m,[0,0,.12],[0,0,Math.PI*.72]));g.position.set((i%3-1)*1.22,i<3?.78:-.62,i<3?-.2:.25);g.rotation.y=(i%3-1)*-.25;return g}),cable([[-2.0,1.0,-.2],[-1.22,.78,-.2],[0,.78,-.2],[1.22,.78,-.2],[1.95,.4,0],[1.2,.05,.1]],.1,braid('#ffe01b','#0b8a3e',[14,1]),100))},
    arac(c){const h=hue(c),m=M(h.main);const g=group(cyl(.62,1.35,m,[0,.75,0],0,.52),mesh(new THREE.TorusGeometry(.6,.06,14,60),metal('#e08a55',.25),[0,1.42,0],[Math.PI/2,0,0]),cyl(.6,.05,dark,[0,1.43,0]),portC([0,1.465,.2],[-Math.PI/2,0,0]),portA([0,1.46,-.16],[-Math.PI/2,0,0]),cyl(.44,1.3,M(h.deep),[0,-.5,0]),cyl(.3,.24,metal(),[0,-1.24,0]),cyl(.12,.25,metal('#e08a55'),[0,-1.45,0]),...[-1,1].map(s=>box(.12,.6,.24,.05,metal(),[s*.47,-.55,0])));g.rotation.set(.55,0,-.55);g.scale.setScalar(1.12);return group(g)},
    stand(c){const h=hue(c),s=new THREE.Shape(),w=.1;const o=[[-1.1,-1.2],[.75,-1.2],[.75,-1.2+w],[-.72,-1.2+w],[-.28,1.55],[-.4,1.55]];o.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));
      const g1=new THREE.ExtrudeGeometry(s,{depth:1.5,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3});g1.translate(0,0,-.75);const m=metal(C[c][1],c==='beyaz'?.35:.32);
      const phone=group(box(1.12,2.3,.12,.06,M('#ffffff')),box(1.02,2.18,.02,.01,new THREE.MeshBasicMaterial({color:'#5aa9f2'}),[0,0,.06]));phone.rotation.set(-.16,0,0);
      const w1=group(phone);w1.rotation.y=Math.PI/2;w1.position.set(-.12,.42,0);
      const g=group(mesh(g1,m),box(.1,.26,1.5,.04,m,[.13,-.82,0]),box(.52,.09,1.5,.03,m,[-.13,-.78,0]),w1);g.rotation.y=-Math.PI/2+.0;return group(g)}
  };
  return{make,plug,braid,M,metal,dark,mesh,box,cyl,group,cap};
}
