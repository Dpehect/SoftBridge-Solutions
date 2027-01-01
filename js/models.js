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
    else g.add(mesh(new THREE.CylinderGeometry(.27,.2,.36,4,1),metal(),[0,1.5,0],[0,Math.PI/4,0]));
    return g;
  }
  const at=(o,p,rz,s)=>{o.position.set(...p);o.rotation.z=rz;o.scale.setScalar(s);return o};
  const hue=c=>({main:C[c][1],deep:C[c][2],cable:rep=>braid(C[c][1],C[c][2],rep)});

  function coil(turns,R,r,k){const p=[[-1.75,-1.9,.1],[-1.55,-1.2,.15],[-1.3,-.4,.1]];for(let i=0;i<=turns*14;i++){const a=Math.PI+i/14*Math.PI*2*-1,q=i/(turns*14),e=R*(1-.1*Math.sin(q*9+k));p.push([Math.cos(a)*e,Math.sin(a)*e*.94+.1,-.35+q*.75+Math.sin(a*2+k)*.07])}
    p.push([-.5,1.35,.6],[.5,1.0,.75],[1.25,.1,.8],[1.45,-.9,.7]);return p}

  const make={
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
