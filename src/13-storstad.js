/* ───────────── Storstaden runt kärnan ─────────────
   Terräng, gator, stenstad, landmärken, broar, kajer och räls på 4 × 4 km. Geografin står i 08-geografi.
   Allt ritas i rutor om 256 m som släcks på avstånd. Kolliderare skapas bara nära spelaren (19-ute). */
const utEl={value:1},UTR=[];/* UTR: {m, x, z, r} som visas inom avståndet r */
/* fasta kolliderare: [x, y, z, hx, hy, hz, vridning, lutning runt x, material] */
const UF=[],ufA=(x,y,z,hx,hy,hz,yaw=0,lut=0,mat='concrete')=>UF.push([x,y,z,hx,hy,hz,yaw,lut,mat]);
/* ── Mask: R stenlagt, G gångväg, B banvall ── */
const MKN=2048,maskC=document.createElement('canvas'),maskX=maskC.getContext('2d',{willReadFrequently:true});maskC.width=maskC.height=MKN;
const mk=v=>(v+2048)/2;
const RALS=(()=>{const P0=[];for(let x=-2040;x<-60;x+=10)P0.push([x,331]);for(let i=0;i<=12;i++){const a=-T+i/12*T;P0.push([-60+Math.cos(a)*38,369+Math.sin(a)*38])}for(let z=377;z<=728;z+=9)P0.push([-22,z]);const s=[0];for(let i=1;i<P0.length;i++)s.push(s[i-1]+Math.hypot(P0[i][0]-P0[i-1][0],P0[i][1]-P0[i-1][1]));return{P:P0,s,L:s[s.length-1]}})();
const RY=UK+.32;/* rälsöverkant */
function ralsVid(s,o,ut){s=clamp(s,0,RALS.L-.01);let a=0,b=RALS.s.length-1;while(b-a>1){const m=(a+b)>>1;if(RALS.s[m]<=s)a=m;else b=m}const p=RALS.P[a],q0=RALS.P[a+1],L=RALS.s[a+1]-RALS.s[a],t=(s-RALS.s[a])/L,dx=(q0[0]-p[0])/L,dz=(q0[1]-p[1])/L;ut.x=lerp(p[0],q0[0],t)-dz*o;ut.z=lerp(p[1],q0[1],t)+dx*o;ut.y=RY;ut.h=Math.atan2(dx,dz);return ut}
{const c=maskX;c.fillStyle='#000';c.fillRect(0,0,MKN,MKN);c.globalCompositeOperation='lighter';c.lineCap='round';
 c.fillStyle='#f00';for(const k of KV)if(k.typ!=='park')c.fillRect(mk(k.x0),mk(k.z0),(k.x1-k.x0)/2,(k.z1-k.z0)/2);
 c.strokeStyle='#0f0';for(const k of KV)if(k.typ==='park'){c.lineWidth=1.6;c.beginPath();const xm=(k.x0+k.x1)/2,zm=(k.z0+k.z1)/2;c.moveTo(mk(k.x0),mk(k.z0));c.quadraticCurveTo(mk(xm+9),mk(zm),mk(k.x1),mk(k.z1));c.moveTo(mk(k.x1),mk(k.z0));c.quadraticCurveTo(mk(xm),mk(zm+9),mk(k.x0),mk(k.z1));c.stroke()}
 /* stigar på Gärdet, Djurgården och i Solna */
 c.lineWidth=1.8;for(const L of[[[966,-1000],[1150,-900],[1400,-760],[1700,-600],[2040,-520]],[[1400,-300],[1430,-100],[1300,20],[966,30]],[[1700,-600],[1640,-250],[1500,30]],[[960,215],[1100,260],[1300,350],[1650,400]],[[-1506,-900],[-1700,-700],[-1900,-300],[-2040,-60]],[[-1506,30],[-1800,120],[-2040,260]],[[484,260],[590,255],[680,270]],[[0,1764],[40,1850],[0,1950],[-60,2040]],[[0,1790],[400,1860],[900,1800],[1900,1880]],[[0,1790],[-600,1850],[-1300,1810],[-2000,1900]]]){c.beginPath();c.moveTo(mk(L[0][0]),mk(L[0][1]));for(let i=1;i<L.length;i++)c.lineTo(mk(L[i][0]),mk(L[i][1]));c.stroke()}
 c.strokeStyle='#00f';c.lineWidth=5.2;c.beginPath();RALS.P.forEach((p,i)=>i?c.lineTo(mk(p[0]),mk(p[1])):c.moveTo(mk(p[0]),mk(p[1])));c.stroke();c.fillStyle='#f00';c.fillRect(mk(-300),mk(300),300,20);c.fillRect(mk(-322),mk(-322),322,11);c.fillRect(mk(300),mk(-322),11,322);c.fillRect(mk(-322),mk(-322),11,322);c.fillRect(mk(-2044),mk(318),1190,11);for(const h of HOLM)c.fillRect(mk(h[0]),mk(h[1]),(h[2]-h[0])/2,(h[3]-h[1])/2);c.globalCompositeOperation='source-over'}
const maskD=maskX.getImageData(0,0,MKN,MKN).data,maskVid=(x,z)=>(clamp(mk(z)|0,0,MKN-1)*MKN+clamp(mk(x)|0,0,MKN-1))*4;
const arGras=(x,z)=>{const i=maskVid(x,z);return maskD[i]<60&&maskD[i+1]<60&&maskD[i+2]<60};
uteYta=(x,z)=>{if(uteHojd(x,z)<WATER)return'vat';if(gataVid(x,z)[0]<4.1)return'asf';const i=maskVid(x,z);return maskD[i+2]>90||maskD[i+1]>90?'gru':maskD[i]>90?'asf':'gra'};
const maskT=new THREE.CanvasTexture(maskC);maskT.flipY=false;maskT.anisotropy=4;
/* ── Terrängens material ── */
const uteM=new THREE.MeshStandardMaterial({...TX.asphalt});
uteM.onBeforeCompile=s=>{Object.assign(s.uniforms,{gA:{value:TX.grass.map},gN:{value:TX.grass.normalMap},pA:{value:TX.paving.map},vA:{value:TX.gravel.map},bA:{value:TX.berg.map},nt:{value:noiseT},rd:{value:rdT},ma:{value:maskT},vat:vatU});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vNw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vNw=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vW,vNw;uniform sampler2D gA,gN,pA,vA,bA,nt,rd,ma;uniform float vat;float kG,kV,kB,kR,pud;float h1(vec2 p){p=fract(p*vec2(.1031,.1173));p+=dot(p,p+33.33);return fract(p.x*p.y*7.);}`)
 .replace('#include <map_fragment>',`
 vec2 w=vW.xz;float n=texture2D(nt,w*.031).r,n2=texture2D(nt,w*.13).g;vec4 g4=texture2D(rd,(w+2048.)/4096.);vec3 mk=texture2D(ma,(w+2048.)/4096.).rgb;
 vec2 dc=abs(w-g4.xy),a=dc-g4.zw;float e=min(a.x,a.y),road=1.-smoothstep(-.02,.02,e);bool nx=a.x<a.y;float dm=nx?dc.x:dc.y,hw=nx?g4.z:g4.w,lg=nx?w.y:w.x,ov=nx?a.y:a.x;
 float gng=(1.-road)*(1.-smoothstep(3.95,4.05,e)),sten=max(gng,smoothstep(.4,.6,mk.r)*(1.-road)),gru=smoothstep(.35,.6,max(mk.g,mk.b))*(1.-road)*(1.-gng);
 kB=smoothstep(.95,.88,vNw.y)*(1.-road)*(1.-gng);kV=gru*(1.-kB);kG=(1.-road)*(1.-sten)*(1.-gru)*(1.-kB);kR=road;
 vec2 w2=mat2(.8,.6,-.6,.8)*w;vec3 c=mix(texture2D(map,w*.33).rgb,texture2D(map,w2*.21).rgb,smoothstep(.4,.6,n))*(.72+n*.5);{float ol=smoothstep(.74,.86,texture2D(nt,w*.21+.7).r+.25*n2);c*=1.-.45*ol;}
 /* lagningar, kanalbrunnar och oljefläckar */
 {vec2 q=w/vec2(9.,13.),i=floor(q),f=fract(q)-.5;float r=h1(i);if(r>.72){vec2 z=abs(f)-vec2(.18+.2*h1(i+3.),.08+.3*h1(i+7.));float p=max(z.x,z.y);c*=p<0.?.72:1.;c*=1.-.5*smoothstep(.012,.0,abs(p));}
  vec2 m=(q-i-vec2(.3+.4*h1(i+1.),.3+.4*h1(i+5.)))*vec2(9.,13.);float R=length(m);if(h1(i+9.)>.62&&R<.42&&hw-dm>.8){float mo=step(.5,fract(m.x*7.))*step(.5,fract(m.y*7.));c=mix(vec3(.05),vec3(.16),mo*.6+.2)*(R>.34?.55:1.);}}
 c*=1.-.3*smoothstep(.55,.0,abs(abs(fract(dm/3.4)*3.4-1.7)-.8))*step(dm,hw-.4);
 float ln=0.,wear=smoothstep(.35,.62,n2);
 if(ov>5.){if(hw>6.){ln=step(abs(dm-.16),.06);ln=max(ln,step(abs(dm-hw*.5),.07)*step(.62,fract(lg/9.)));if(hw>9.)ln=max(ln,step(abs(dm-hw+2.3),.06));}else ln=step(dm,.06)*step(.55,fract(lg/6.));}
 if(ov>.7&&ov<3.7)ln=step(.5,fract((nx?w.x:w.y)));if(ov>4.6&&ov<5.05&&hw>6.)ln=1.;
 {float s1=texture2D(nt,w*2.3).g,s2=texture2D(nt,w*5.1+.3).r,na=1.-smoothstep(14.,45.,length(vViewPosition));c*=1.+na*((s1-.5)*.5+(s2-.5)*.35);float a1=texture2D(nt,w*.043+texture2D(nt,w*.21).rg*.05).r;c*=1.-.6*na*(1.-smoothstep(.0,.0045,abs(a1-.5)))*smoothstep(.45,.62,texture2D(nt,w*.011).r);}
 c=mix(c,vec3(.62),ln*road*(.4+.5*wear));
 /* gatsten i gatans rännsten, granitkant och trottoarplattor */
 vec2 pg0=w*vec2(1.43,2.86);pg0.x+=.5*mod(floor(pg0.y),2.);vec2 pf=abs(fract(pg0)-.5);float pr0=h1(floor(pg0)*.37);vec3 pl=mix(vec3(.168,.165,.16),vec3(.2,.188,.172),pr0)*(.8+.3*pr0)*(.66+.55*n2)*(.86+.3*texture2D(nt,w*1.9).g);float fog=1.-.72*max(smoothstep(.478,.492,pf.x),smoothstep(.455,.485,pf.y));
 vec3 st=mix(pl*fog,pl*vec3(1.05,.98,.9),step(4.,e));if(e>0.&&e<.32){st=vec3(.42,.4,.385)*(.7+n2*.6);st*=1.-.6*step(.975,fract(lg));st*=e<.05?.35:1.;}
 vec3 g=texture2D(gA,w*.21).rgb*(.6+texture2D(gA,w*.037).g*2.2),v=texture2D(vA,w*.4).rgb*(.6+n*.6);v=mix(v,v*vec3(.75,.7,.68),step(.5,mk.b));
 float lv=smoothstep(.56,.75,texture2D(nt,w*.011+.3).g);g=mix(g,vec3(.24,.17,.075)*(.4+n2*1.2),lv*.45);
 vec3 b=texture2D(bA,vec2(w.x+w.y,vW.y)*.16).rgb*texture2D(bA,w*.05).rgb*2.6;
 c=c*road+st*sten*(1.-road)*(1.-kB)+v*kV*(1.-sten)+g*kG+b*kB;
 float pn=texture2D(nt,w*.052+.37).r;pud=smoothstep(.6-.16*vat,.64-.13*vat,pn)*step(.985,vNw.y)*max(road,sten*.7)*smoothstep(0.,.3,vat);float damp=max(smoothstep(.5,.6,pn)*.25,vat)*(1.-kG*.6);c*=1.-.42*damp;c=mix(c,c*.3,pud);
 c=mix(c,vec3(.075,.07,.055)*(.6+n2*.8),smoothstep(-1.55,-1.95,vW.y));diffuseColor.rgb*=c;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(texture2D(roughnessMap,vW.xz*.33).g*.95,.96,max(max(kG,kV),kB));roughnessFactor=mix(roughnessFactor*(1.-.25*pud-.35*vat*(1.-kG)),.035,pud);')
 .replace('#include <normal_fragment_maps>',`vec3 gn=mix(texture2D(normalMap,vW.xz*.33).xyz,texture2D(gN,vW.xz*.21).xyz,max(kG,kB))*2.-1.;gn.xy*=(1.-pud*.985)*(1.+kB)*mix(.55,1.,max(kG,max(kB,kV)));
 mat3 tb=mat3(normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz),normal);normal=normalize(tb*gn);`)
 .replace('#include <dithering_fragment>','gl_FragColor.a=1.-pud*.9;')};
/* ── Terräng i 64 rutor, kolliderare som ett enda höjdfält ── */
{const n=(UN+1)**2,p=new Float32Array(n*3),no=new Float32Array(n*3),uv=new Float32Array(n*2),h=(i,j)=>UT[ui(clamp(i,0,UN),clamp(j,0,UN))],hs=(i,j,b)=>{const v=h(i,j);return v<-40?b:v};
 for(let i=0;i<=UN;i++)for(let j=0;j<=UN;j++){const a=ui(i,j),y=UT[a];p[a*3]=i*UC-UH;p[a*3+1]=y;p[a*3+2]=j*UC-UH;const X=hs(i-1,j,y)-hs(i+1,j,y),Z=hs(i,j-1,y)-hs(i,j+1,y),k=1/Math.hypot(X,16,Z);no[a*3]=X*k;no[a*3+1]=16*k;no[a*3+2]=Z*k}
 const A={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(no,3),uv:new THREE.BufferAttribute(uv,2)},S0=64;
 for(let a=0;a<UN;a+=S0)for(let b=0;b<UN;b+=S0){const ix=[];let lo=99,hi=-99;for(let i=a;i<a+S0;i++)for(let j=b;j<b+S0;j++){const x=i*UC-UH+4,z=j*UC-UH+4;if(Math.abs(x)<GH&&Math.abs(z)<GH)continue;const q0=ui(i,j),r=ui(i+1,j),m=Math.max(UT[q0],UT[r],UT[q0+1],UT[r+1]);if(m<-6)continue;lo=Math.min(lo,UT[q0]);hi=Math.max(hi,m);ix.push(q0,q0+1,r,r,q0+1,r+1)}if(!ix.length)continue;
  const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);g.setIndex(ix);const cx=(a+S0/2)*UC-UH,cz=(b+S0/2)*UC-UH;g.boundingSphere=new THREE.Sphere(V(cx,(lo+hi)/2,cz),S0*UC*.72+(hi-lo)/2);const m=new THREE.Mesh(g,uteM);m.receiveShadow=true;scene.add(m);UTR.push({m,x:cx,z:cz,r:1750})}
 const c=world.createCollider(RAPIER.ColliderDesc.heightfield(UN,UN,UT,{x:UN*UC,y:1,z:UN*UC}).setTranslation(UN*UC/2-UH,0,UN*UC/2-UH).setFriction(.95));grH.add(c.handle)}
/* vattnet ritas i 08-fysikvarld */

/* ── Fasader ──
   Husen är lådor i världens axlar. Fönster, nischer, butiker och listverk räknas fram i shadern, i meter. */
const fasM=new THREE.MeshStandardMaterial({map:TX.plaster.map,roughness:.9});/* putsens och teglets normaler läggs på i väggens plan */
fasM.onBeforeCompile=s=>{Object.assign(s.uniforms,{bk:{value:TX.brick.map},pn:{value:TX.plaster.normalMap},bn:{value:TX.brick.normalMap},nt:{value:noiseT},el:utEl,natt:nattU,vat:vatU,wt:watU});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 hi;varying vec3 vL,vS,vH,vO,vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);vL=position*vS;vH=hi;vO=normal;vWp=(instanceMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vL,vS,vH,vO,vWp;uniform sampler2D bk,nt,pn,bn;uniform float el,natt,vat,wt;float glas,lys,rg,tegl=0.;vec3 rumC;vec3 lysC;vec2 lut;
 float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 /* rum bakom fönstret: strålen följs till väggar, golv och tak i ett inrett rum. p läge i fönsterplanet, h halv bredd och höjd, D djup */
 vec3 rum(vec2 p,vec2 dv,vec2 h,float D,float s){float tx=((dv.x>0.?h.x:-h.x)-p.x)/(abs(dv.x)<1e-4?1e-4:dv.x),ty=((dv.y>0.?h.y:0.)-p.y)/(abs(dv.y)<1e-4?1e-4:dv.y),t=min(D,min(tx,ty));vec3 q=vec3(p+dv*t,t),v=hh(vec2(s,1.))<.5?mix(vec3(.62,.55,.42),vec3(.42,.5,.46),hh(vec2(s,2.))):mix(vec3(.66,.63,.58),vec3(.55,.3,.24),hh(vec2(s,3.))*.6),c=v;
  if(t==ty)c=dv.y>0.?vec3(.72,.7,.66):vec3(.34,.22,.12)*(.8+.4*step(.5,fract(q.x*3.3)));
  else{float tp=step(.965,fract(q.x*2.2+q.z*2.2));c*=1.-.12*tp;c=mix(c,vec3(.7,.68,.62),step(q.y,.12));if(t==D){float dx=(hh(vec2(s,4.))-.5)*h.x;vec2 m=abs(vec2(q.x-dx,q.y-1.65))-vec2(.38,.28);float r=max(m.x,m.y);c=r<0.?mix(vec3(.12,.2,.3),vec3(.5,.35,.15),hh(floor(q.xy*7.)+s)):r<.04?vec3(.1,.07,.04):c;if(abs(q.x+dx*1.6-.2)<.45&&q.y<2.05)c=vec3(.3,.2,.12)*(.7+.3*step(.06,abs(abs(q.x+dx*1.6-.2)-.4)));}}
  /* möbler på två djup */
  float t2=D*.78;vec2 f=p+dv*t2;if(t2<t){float ox=(hh(vec2(s,5.))-.5)*h.x*.9,k=hh(vec2(s,6.));if(k<.55){vec2 m=vec2(abs(f.x-ox),f.y);if(m.x<1.&&m.y<.45||m.x<1.05&&m.y<.85&&m.y>.4||m.x>.85&&m.x<1.08&&m.y<.62)c=mix(vec3(.16,.24,.22),vec3(.36,.14,.1),hh(vec2(s,7.)))*(m.y>.45?.8:1.1);}else if(abs(f.x-ox)<.55&&f.y<2.){float hy=fract(f.y/.4);c=hy<.08?vec3(.35,.24,.13):vec3(hh(vec2(floor(f.x*16.),floor(f.y/.4)+s)),hh(vec2(floor(f.x*16.)+9.,floor(f.y/.4)+s)),.2)*.45;}}
  float t3=D*.42;f=p+dv*t3;if(t3<t&&hh(vec2(s,8.))<.4){float ox=(hh(vec2(s,9.))-.5)*h.x;if(abs(f.x-ox)<.5&&abs(f.y-.74)<.03||abs(abs(f.x-ox)-.45)<.03&&f.y<.74)c=vec3(.3,.19,.1);}
  /* någon som rör sig i rummet */
  if(hh(vec2(s,10.))<.22){float t4=D*.58;f=p+dv*t4;if(t4<t){float px=sin(wt*.23+s*7.)*h.x*.55;f.x-=px;float b=max(abs(f.x)-.2-.05*sin(f.y*3.),f.y-1.42);if(b<0.&&f.y>.02&&(f.y>.8||abs(f.x)>.03)||length(vec2(f.x,(f.y-1.6)*.85))<.12)c=f.y>1.48?vec3(.42,.28,.2):mix(vec3(.08,.1,.13),vec3(.3,.12,.1),hh(vec2(s,11.)));}}
  vec3 L=vec3(0.,h.y-.5,D*.5);float l=1.5/(1.+.32*dot(q-L,q-L));c*=l;vec3 w=L-vec3(p,0.),rd=normalize(vec3(dv,1.));float a=dot(w,rd),e=length(w-rd*a);if(a<t*length(vec3(dv,1.)))c+=vec3(1.7)*smoothstep(.17,.13,e)+vec3(.05)*smoothstep(.9,.1,e);return c;}`)
 .replace('#include <map_fragment>',`
 bool fx=abs(vO.x)>.5;float W=fx?vS.z:vS.x,u=(fx?vL.z:vL.x)+.5*W,v=vL.y-vH.y,top=vS.y-vH.y,sd=vH.x*97.+(fx?3.:0.)+step(0.,vO.x+vO.z)*5.;
 vec3 d=normalize(vWp-cameraPosition);vec2 dv=vec2(fx?d.z:d.x,d.y)/max(.12,abs(fx?d.x:d.z));float dst=length(vWp-cameraPosition);
 vec3 c=diffuseColor.rgb;float st=vH.z;float nt1=texture2D(nt,vec2(u*.05+sd,v*.03)).r,nt2=texture2D(nt,vec2(u*.4+sd,v*.03)).g;
 glas=0.;lys=0.;rg=0.;rumC=vec3(1.);lut=vec2(0.);vec3 g=vec3(.02,.026,.03);
 if(st>1.5){/* glasfasad med band och poster */
  vec2 q=vec2(u/1.6,v/3.4),i=floor(q),f=fract(q);float br=step(f.y,.3),po=step(abs(f.x-.5),.46);float gd=po*(1.-br)*step(1.,v)*step(v,top-1.2);c=mix(c*(.85+.2*nt1),g*1.6,gd);glas=gd;c*=1.-.25*br*(1.-gd);if(hh(i+sd)<.16+.3*natt)lys=gd;if(gd>.5&&dst<520.){rumC=rum(vec2((f.x-.5)*1.6,(f.y)*3.4),dv,vec2(.8+.8*step(.5,hh(i.yx+sd)),3.4),5.5,hh(i+sd)*91.);rg=1.;}lut=(vec2(hh(i+sd),hh(i-sd))-.5)*.02;
 }else{
  vec2 tuv=vec2(u,v)*.25;vec3 wl=st>.5?texture2D(bk,vec2(u,v)*.45).rgb*1.5:mix(texture2D(map,tuv).rgb,texture2D(map,tuv.yx*.37+sd).rgb,.45);c*=wl*(1.-.28*smoothstep(.45,.75,nt2)*smoothstep(0.,top,v)-.12*(1.-nt1));{float l0=dot(c,vec3(.3,.6,.1));c=mix(vec3(l0),c,.8)*.9;/* putsbortfall som visar teglet under */float pb=texture2D(nt,vec2(u*.045+sd,v*.05)).r*.7+texture2D(nt,vec2(u*.23+sd,v*.21)).g*.3,gr0=hh(vec2(sd,21.));if(st<.5&&dst<260.){float pm=smoothstep(.635,.645,pb+.05*gr0+.05*smoothstep(3.,0.,v));float kn=smoothstep(.61,.637,pb+.05*gr0+.05*smoothstep(3.,0.,v))*(1.-pm);c=mix(c*(1.-.35*kn),texture2D(bk,vec2(u,v)*.45).rgb*.62,pm);tegl=pm;}
  /* smuts uppifrån och stänk från gatan */float ri=texture2D(nt,vec2(u*.9+sd,v*.018)).r;c*=1.-.3*smoothstep(.52,.72,ri)*smoothstep(top-5.5,top-.6,v);c*=mix(vec3(.58,.55,.5),vec3(1.),smoothstep(.1,1.7,v+1.2*(nt1-.5)));}
  float nb=max(1.,floor(W/2.9)),bw=W/nb,ci=floor(u/bw),cu=(fract(u/bw)-.5)*bw;bool bot=v<4.2;float fl=bot?0.:1.+floor((v-4.2)/3.3),cv=bot?v:mod(v-4.2,3.3);
  float dorr=bot&&ci==floor(nb*.5)?1.:0.,but=hh(vec2(sd,3.))>.35?1.:0.;vec2 a,b;if(bot){if(dorr>.5){a=vec2(-.8,.0);b=vec2(.8,2.9);}else if(but>.5){a=vec2(-bw*.5+.28,.55);b=vec2(bw*.5-.28,3.15);}else{a=vec2(-.55,1.2);b=vec2(.55,2.9);}}else{a=vec2(-.56,.85);b=vec2(.56,2.7);}
  if(bot){c*=.74;float fg=abs(fract(v/.52)-.5);if(but<.5||dorr>.5)c*=1.-.35*smoothstep(.46,.5,fg)*step(.55,v);if(v<.55)c=vec3(.21,.2,.195)*(.6+.7*nt2);}
  vec2 p=vec2(cu,cv);float ok=step(v,top-1.)*step(0.,v);
  vec2 od=max(a-p,p-b);float o=max(od.x,od.y);
  if(o<0.&&ok>.5){float dj=dorr>.5?.35:.17;vec2 p2=p+dv*dj;vec2 o2=max(a-p2,p2-b);float q=max(o2.x,o2.y);
   if(q>0.){c*=o2.y>o2.x&&p2.y>b.y?.32:.62;c*=.8;}
   else{float kr=step(-.07,q);vec3 kf=hh(vec2(sd,9.))>.55?vec3(.62,.6,.55):vec3(.09,.075,.06);
    if(dorr>.5){float ps=step(p2.y,2.15);c=mix(vec3(.13,.07,.035),vec3(.05,.09,.07),step(.5,hh(vec2(sd,2.))))*(.6+.8*nt2);vec2 k=abs(vec2(abs(p2.x)-.4,mod(p2.y,1.05)-.55));c*=max(k.x-.26,k.y-.4)<0.?.75:1.;c*=abs(p2.x)<.012?.3:1.;if(ps<.5||kr>.5)c=kr>.5?c:g;glas=(1.-ps)*(1.-kr);lys=glas*step(hh(vec2(sd,ci)),.7);}
    else{if(but>.5&&bot){kr=max(kr,step(abs(p2.y-2.55),.04));kf=vec3(.05);}else{kr=max(kr,step(abs(p2.x),.035));kr=max(kr,step(abs(p2.y-(a.y+(b.y-a.y)*.68)),.03));}
     float r=hh(vec2(ci+sd*3.,fl+sd));glas=1.-kr;vec2 pi=p2+dv*.9;float gar=bot?0.:smoothstep(.2,.32,abs(pi.x))*step(.3,r);g=mix(g*(1.+1.5*r),vec3(.16,.15,.13)*(.5+r),gar*.6);
     /* krossade rutor närmast striden */
     float kro=step(.93-.2*smoothstep(900.,320.,length(vWp.xz)),hh(vec2(ci*5.+sd,fl)));g=mix(g,vec3(.004),kro);c=mix(g,kf,kr);glas*=1.-kro;lys=glas*step(r,bot?.35+.3*natt:.05+.42*natt)*(1.-.5*gar);if(dst<520.){rumC=rum(p2,dv,vec2(bw*.5,bot?4.:3.25),bot?6.5:4.4,r*91.+sd);rg=(1.-gar)*(1.-kro);rumC=mix(rumC,vec3(.5),gar);}lut=(vec2(r,hh(vec2(fl,ci+sd)))-.5)*.05;}}
  }else if(ok>.5){float fo=step(o,.13)*(bot?0.:1.);c=mix(c,c*1.18+.02,fo);/* rinnmärken under fönsterblecket och skugga kring nischen */if(!bot){float un=step(p.y,a.y-.1)*smoothstep(a.y-1.5,a.y-.1,p.y)*smoothstep(b.x+.16,b.x-.02,abs(p.x));c*=1.-.42*un*smoothstep(.42,.66,texture2D(nt,vec2(u*1.7+sd,v*.05)).r);}c*=1.-.3*smoothstep(.16,.0,o)*(1.-fo*.6);c*=1.-.35*step(abs(p.y-a.y+.09),.045)*step(abs(p.x),b.x+.1);float so=step(.9,hh(vec2(ci*5.+sd,fl)))*step(length(vWp.xz),800.);c*=1.-so*.75*smoothstep(b.x+.7,0.,abs(p.x))*smoothstep(-.1,.1,p.y-b.y+.1);}
  /* listverk */
  float li=max(step(abs(v-4.05),.14),step(abs(v-top+.35),.36));c=mix(c,c*1.28+.02,li);c*=1.-.5*smoothstep(.0,.22,v-3.68)*step(v,3.91)*(bot?1.:0.)-.55*smoothstep(-1.15,-.72,v-top)*step(v,top-.71);
  if(but>.5&&bot&&v>3.3&&v<3.8){vec3 sk=vec3(hh(vec2(sd,11.)),hh(vec2(sd,12.)),hh(vec2(sd,13.)));c=sk*sk*.35+.015;float bo=step(.32,hh(floor(vec2(u*4.+sd,1.))))*step(.12,fract(u*4.))*step(abs(v-3.55),.13)*step(abs(u-W*.5),W*.28);c=mix(c,vec3(.8),bo);lys=max(lys,bo*.6);}
  c*=mix(.62,1.,smoothstep(0.,.8,v));}
 lysC=mix(vec3(1.,.62,.28),vec3(.8,.85,1.),step(.85,hh(vec2(sd,floor(v/3.3)))));diffuseColor.rgb=c;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.9-.25*vat,.07,glas);')
 .replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(fx?0.:lut.x,lut.y,fx?lut.x:0.,0.)).xyz*glas);if(glas<.5&&length(vWp-cameraPosition)<90.){bool fx=abs(vO.x)>.5;vec2 tu=vec2(fx?vL.z:vL.x,vL.y);vec3 nn=(vH.z>.5&&vH.z<1.5?texture2D(bn,tu*.45).xyz:texture2D(pn,tu*.5).xyz)*2.-1.;normal=normalize(normal+(viewMatrix*vec4(fx?0.:nn.x,nn.y,fx?nn.x:0.,0.)).xyz*(vH.z>.5?.7:.42));}')
 .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=lysC*lys*rumC*el*(.35+1.5*natt)+rumC*glas*rg*.075*(1.-natt);')};
const uTakM=new THREE.MeshStandardMaterial({roughness:.5,metalness:.35});
uTakM.onBeforeCompile=s=>{s.uniforms.nt={value:noiseT};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vOn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(instanceMatrix*vec4(position,1.)).xyz;vOn=mat3(instanceMatrix)*normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vOn;uniform sampler2D nt;').replace('#include <map_fragment>','float k=abs(vOn.x)>abs(vOn.z)?vWp.z:vWp.x,f=abs(fract(k/.6)-.5);float r1=texture2D(nt,vWp.xz*.11+vWp.y*.07).r;diffuseColor.rgb*=(.65+.7*r1)*(1.-.45*smoothstep(.45,.5,f)*(1.-smoothstep(60.,160.,length(vWp-cameraPosition))));')};
/* mansardtak i enhetsmått: nock längs x */
const takUG=(()=>{const s=new THREE.Shape([[-.5,0],[-.4,.72],[-.12,1],[.12,1],[.4,.72],[.5,0]].map(p=>new THREE.Vector2(...p)));return new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateY(T)})();
const husKr=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
const DEKOR=[];/* lösa takdetaljer som följer med när ett hus rasar: [instanser, [x, y, z]] */
const HUSU=[];/* {x,z,w,d,y,b,h,ax,n:[nx,nz],c,s,st,rh,rc} */
{const PUTS=[0xd9b46a,0xcf9c58,0xe0c48c,0xd8a27c,0xc98a68,0xd9cdb2,0xbcb79f,0xc4b08a,0xa9b29a,0xd6bf9e,0xb9785a,0xe2d6bd],TAK=[0x26292b,0x1f2224,0x5b2f25,0x45675a,0x33373a,0x6a3528],rh0=mulb(4711);
 function mulb(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const hus=(x0,z0,x1,z1,ax,nx,nz,k,v)=>{const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;let lo=99;for(const a of[x0,x,x1])for(const b of[z0,z,z1])lo=Math.min(lo,groundH(a,b));const y=groundH(x+nx*(w/2+1.5),z+nz*(d/2+1.5));lo-=.6;const fl=v[0]+(rh0()*(v[1]-v[0]+1)|0),st=rh0()<.16?1:0,h=y-lo+4.2+fl*3.3-3.3+.75;
  HUSU.push({x,z,w,d,y:lo,b:y-lo,h,ax,n:[nx,nz],c:st?0xc08a70:PUTS[rh0()*PUTS.length|0],s:rh0(),st,rh:R0(3.2,4.4),rc:TAK[rh0()*TAK.length|0]})},R0=(a,b)=>a+rh0()*(b-a);
 const rad=(a,b)=>{const L=b-a,n=Math.max(1,Math.round(L/R0(17,25))),p=[a];for(let i=1;i<n;i++)p.push(a+L*(i+(rh0()-.5)*.3)/n);p.push(b);return p};
 for(const k of KV){const{x0,z0,x1,z1}=k,v=k.s.v,dp=13;if(k.typ==='sten'){if(x1-x0<36||z1-z0<36){const p=rad(x0,x1);for(let i=0;i<p.length-1;i++)hus(p[i],z0,p[i+1],Math.min(z1,z0+Math.max(dp,(z1-z0))),0,0,-1,k,v);continue}
   let p=rad(x0,x1);for(let i=0;i<p.length-1;i++)hus(p[i],z0,p[i+1],z0+dp,0,0,-1,k,v);p=rad(x0,x1);for(let i=0;i<p.length-1;i++)hus(p[i],z1-dp,p[i+1],z1,0,0,1,k,v);
   p=rad(z0+dp,z1-dp);for(let i=0;i<p.length-1;i++)hus(x0,p[i],x0+dp,p[i+1],1,-1,0,k,v);p=rad(z0+dp,z1-dp);for(let i=0;i<p.length-1;i++)hus(x1-dp,p[i],x1,p[i+1],1,1,0,k,v)}
  else if(k.typ==='skrapa'){/* Hötorgsskraporna: fem skivhus på rad */
   for(let i=0;i<1;i++){const zc=(z0+z1)/2;HUSU.push({x:(x0+x1)/2+16,z:zc,w:17,d:Math.min(52,z1-z0-6),y:-.6,b:groundH((x0+x1)/2,zc)+.6,h:62,ax:1,n:[-1,0],c:[0xb9c2c4,0xc9bfa8][k.n&1],s:rh0(),st:2,rh:0});HUSU.push({x:(x0+x1)/2-14,z:zc,w:30,d:z1-z0-4,y:-.6,b:groundH((x0+x1)/2,zc)+.6,h:9.6+groundH((x0+x1)/2,zc),ax:1,n:[-1,0],c:0xb8b0a0,s:rh0(),st:0,rh:0})}}
  else if(k.typ==='wenner'){const x=(x0+x1)/2,z=(z0+z1)/2,g=groundH(x,z);HUSU.push({x,z,w:24,d:15,y:g-1,b:1,h:84,ax:0,n:[0,1],c:0x8d7a5c,s:.3,st:2,rh:0})}}
 /* tre strejktorn: Skatteskrapan på Söder, DN-skrapan vid Fridhemsplan, sjukhusets hus vid Norrtull */
 for(const[x,z,w,d,h,c]of[[52,1340,40,16,86,0x9aa3a6],[-1160,-90,46,15,84,0xb0a48c],[-200,-1985,90,24,38,0xc3cbcc],[-420,-1975,70,30,30,0xb7c4c2],[1180,-1500,40,16,34,0xc3b08c],[1280,-1500,40,16,34,0xc3b08c],[1180,-1430,40,16,34,0xb9a284],[1280,-1430,40,16,34,0xb9a284]]){if(!iSpel(x,z))continue;for(let i=HUSU.length-1;i>=0;i--){const o=HUSU[i];if(Math.abs(o.x-x)<(o.w+w)/2+1&&Math.abs(o.z-z)<(o.d+d)/2+1)HUSU.splice(i,1)}const g=groundH(x,z);HUSU.push({x,z,w,d,y:g-2,b:2,h:h+2,ax:0,n:[0,1],c,s:rh0(),st:2,rh:0})}
 /* Gamla stan: trånga kvarter med smala gränder söder om Slottet, och Riddarholmens palats */
 {const G=[0xd98c3a,0xc8742f,0xe0b054,0xb85c38,0xcf9c58,0xd8a27c,0xb9785a],n0=HUSU.length,gs={v:[3,4]};for(let b=0;b<7;b++){const x0=44+b*27.1,x1=x0+23.6;for(const[z0,z1,nz]of[[534,546,-1],[546,558,1],[561.4,573.4,-1],[573.4,585.4,1],[588.8,600.4,-1],[600.4,612,1]]){if(b<2&&z0<550||b===3&&z0>560&&z0<580)continue;const m=(x0+x1)/2+R0(-2,2);hus(x0,z0,m,z1,0,0,nz,0,gs.v);hus(m,z0,x1,z1,0,0,nz,0,gs.v)}}
  for(let i=n0;i<HUSU.length;i++)HUSU[i].c=G[rh0()*7|0];
  hus(54,518,86,531,0,0,1,0,[1,1]);hus(-137,458,-122,498,1,1,0,0,[2,3]);hus(-137,506,-122,546,1,1,0,0,[2,3]);hus(-64,466,-49,510,1,-1,0,0,[2,3]);hus(-116,554,-66,568,0,0,-1,0,[3,3])}
 for(let i=HUSU.length-1;i>=0;i--)if(!iSpel(HUSU[i].x,HUSU[i].z))HUSU.splice(i,1);
 /* Nybroplan: plats för Dramaten */
 for(let i=HUSU.length-1;i>=0;i--){const o=HUSU[i];if(Math.abs(o.x-384)<(o.w+52)/2&&Math.abs(o.z-8)<(o.d+28)/2)HUSU.splice(i,1)}
 /* innerstaden: kvarteren från 09-z-kvarter. De har alltid kolliderare, soldaterna skjuter och ser långt där */
 {const n0=HUSU.length;for(const h of KHUS)hus(h.x0,h.z0,h.x1,h.z1,h.ax,h.nx,h.nz,0,h.v);for(let i=n0;i<HUSU.length;i++){HUSU[i].karn=KHUS[i-n0]}}
 const ch=new Map();for(const o of HUSU){const k=Math.floor((o.x+2048)/512)+','+Math.floor((o.z+2048)/512);(ch.get(k)||ch.set(k,[]).get(k)).push(o);ufA(o.x,o.y+o.h/2+(o.rh?o.rh*.36:0),o.z,o.w/2,o.h/2+(o.rh?o.rh*.36:0),o.d/2,0,0,o.st===1?'brick':'plaster');o.uf=UF.length-1;if(o.karn)UF[o.uf].fast=true}
 const kupG=mergeGeometries([part(new THREE.BoxGeometry(1.3,1.7,1.9),0xffffff,0,.85,0),part(new THREE.BoxGeometry(.95,1.25,.04),0x0c1013,0,.9,.96),part(new THREE.BoxGeometry(.06,1.25,.05),0xd8d2c4,0,.9,.98),part(new THREE.CylinderGeometry(.8,.8,2.1,3,1).rotateX(T).rotateZ(Math.PI),0x3a3e40,0,1.85,0)]),skoG=mergeGeometries([part(new THREE.BoxGeometry(1.5,2.2,.7),0x9a5a42,0,1.1,0),part(new THREE.BoxGeometry(1.65,.14,.85),0x55504a,0,2.2,0),...[-.45,0,.45].map(x=>part(new THREE.CylinderGeometry(.13,.15,.5,8),0x8a4634,x,2.5,0))]);
 for(const[k,L]of ch){const cx=(+k.split(',')[0]+.5)*512-2048,cz=(+k.split(',')[1]+.5)*512-2048,g=husKr.clone(),hi=new Float32Array(L.length*3),im=new THREE.InstancedMesh(g,fasM,L.length),tk=new THREE.InstancedMesh(takUG,uTakM,L.length),ku=[],sk=[];
  L.forEach((o,i)=>{o.im=im;o.tk=tk;o.i=i;im.setMatrixAt(i,tM.compose(V(o.x,o.y,o.z),tQ.identity(),V(o.w,o.h,o.d)));im.setColorAt(i,tC.set(o.c));hi.set([o.s,o.b,o.st],i*3);const T0=o.y+o.h;
   if(o.rh)tk.setMatrixAt(i,tM.compose(V(o.x,T0,o.z),tQ.setFromAxisAngle(YAW,o.ax?T:0),V((o.ax?o.d:o.w)+.02,o.rh,(o.ax?o.w:o.d)+.5)));else tk.setMatrixAt(i,tM.compose(V(o.x,T0,o.z),tQ.identity(),V(o.w,.5,o.d)));tk.setColorAt(i,tC.set(o.rc??0x2c2f31));
   if(o.rh){const l=o.ax?o.d:o.w,n=Math.max(1,Math.round(l/5.8));for(const e of[-1,1])for(let j=0;j<n;j++){const u=(j+.5)/n*l-l/2;ku.push(o.ax?[o.x+e*(o.w/2-.75),T0+.35,o.z+u,e*T,o.rc]:[o.x+u,T0+.35,o.z+e*(o.d/2-.75),e>0?0:Math.PI,o.rc])}for(let j=0;j<1+(o.s*2|0);j++){const u=(o.s*7%1-.5)*l*.8*(j?-1:1);sk.push(o.ax?[o.x+1.6,T0+o.rh-.9,o.z+u,T]:[o.x+u,T0+o.rh-.9,o.z+1.6,0])}}});
  g.setAttribute('hi',new THREE.InstancedBufferAttribute(hi,3));for(const m of[im,tk]){m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);UTR.push({m,x:cx,z:cz,r:1450})}
  for(const[l,G,r]of[[ku,kupG,420],[sk,skoG,620]]){if(!l.length)continue;const m=new THREE.InstancedMesh(G,M.matte,l.length);l.forEach(([x,y,z,w,c],i)=>{m.setMatrixAt(i,tM.compose(V(x,y,z),tQ.setFromAxisAngle(YAW,w),V(1,1,1)));if(c!==undefined)m.setColorAt(i,tC.set(c).multiplyScalar(1.6))});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);DEKOR.push([m,l]);UTR.push({m,x:cx,z:cz,r:r+130})}}}

/* ── Landmärken ── */
const LANDM=[],LMK=[];/* LMK: landmärken som kan rasa. {m: meshar, u: kolliderare, x, z, y, h, hp} */
function nyttLM(m,u0,o={}){const u=[];for(let i=u0;i<UF.length;i++)u.push(i);let a=1e9,b=-1e9,c=1e9,d=-1e9,e=-1e9,f=1e9;for(const i of u){const q0=UF[i];a=Math.min(a,q0[0]-q0[3]);b=Math.max(b,q0[0]+q0[3]);c=Math.min(c,q0[2]-q0[5]);d=Math.max(d,q0[2]+q0[5]);e=Math.max(e,q0[1]+q0[4]);f=Math.min(f,q0[1]-q0[4])}const L={m:Array.isArray(m)?m:[m],u,x:(a+b)/2,z:(c+d)/2,w:b-a,d:d-c,y:f,h:e-f,hp:900+Math.min(1600,(b-a)*(d-c)*(e-f)*.02),c:[.55,.48,.42],...o};LMK.push(L);return L}{const lm=(x,z,L,r=2200,cols=[])=>{const y=groundH(x,z),m=mesh(L,M.matte);m.position.set(x,y-.3,z);scene.add(m);LANDM.push([x,z]);UTR.push({m,x,z,r});const u0=UF.length;for(const c of cols)ufA(x+c[0],y+c[1],z+c[2],c[3],c[4],c[5]);if(cols.length)nyttLM(m,u0)};
 const rensa=(x,z,r)=>{};
 /* Kaknästornet på Gärdet */
 lm(1700,-640,[part(box(15,128,15),0x9a958a,0,64,0),...[0,1,2,3].flatMap(i=>[-1,1].map(s=>part(box(i%2?15.6:1.1,128,i%2?1.1:15.6),0x7d796f,i%2?0:s*(i>1?4:7.3),64,i%2?s*(i>1?4:7.3):0))),part(box(24,4,24),0x6d6a63,0,130,0,0,.785),part(box(21,3.4,21),0x14191c,0,133.6,0,0,.785),part(box(24,4,24),0x8a867b,0,137,0,0,.785),part(cyl(1.6,14,12),0xb9b9b4,0,146,0),part(cyl(.5,18,8),0xb03a2a,0,160,0)],2600,[[0,60,0,7.8,60,7.8]]);
 /* Globen söder om Årstaviken */
 lm(330,1920,[part(new THREE.SphereGeometry(55,48,28),0xd9dcda,0,30,0),part(cyl(48,8,40),0x8e9290,0,2,0),...[...Array(24)].map((_,i)=>part(new THREE.TorusGeometry(55.2,.16,4,60),0x9ba09e,0,30,0,0,i*Math.PI/24))],2600,[[0,20,0,38,20,38]]);
 /* Högalidskyrkan med två torn */
 lm(-712,948,[part(box(16,18,40),0x8a4a34,0,9,0),part(cyl(11.4,8,4),0x3e5a4c,0,22,0,0,.785).scale(1,1,1),...[-1,1].flatMap(s=>[part(box(8.5,58,8.5),0x8a4a34,s*7,29,-22),part(cyl(5,7,8,3.6),0x4b7060,s*7,61.5,-22),part(new THREE.SphereGeometry(3.6,14,8),0x4b7060,s*7,65,-22),part(cyl(.6,8,8,.1),0xc9a23a,s*7,71,-22)])],2400,[[0,9,0,8,9,20],[-7,29,-22,4.3,29,4.3],[7,29,-22,4.3,29,4.3]]);
 /* Katarina kyrka med kupol */
 lm(250,948,[part(box(34,17,14),0xd8a24e,0,8.5,0),part(box(14,17,34),0xd8a24e,0,8.5,0),part(cyl(9.5,12,8),0xd8a24e,0,23,0),part(new THREE.SphereGeometry(9.8,20,10,0,6.3,0,T),0x35393a,0,29,0),part(cyl(2.6,7,8),0xd9cfae,0,41,0),part(cyl(2.4,6,8,.2),0xb8973a,0,47,0)],2400,[[0,14,0,12,14,12]]);
 /* Gustav Vasa vid Odenplan */
 if(0)lm(-48,-1052,[part(box(34,16,16),0xe6dfcd,0,8,0),part(box(16,16,38),0xe6dfcd,0,8,0),part(cyl(11,12,16),0xe6dfcd,0,22,0),part(new THREE.SphereGeometry(11.4,24,12,0,6.3,0,T).scale(1,1.15,1),0x3f5d50,0,28,0),part(cyl(2.4,7,10),0xe6dfcd,0,44,0),part(cyl(2.6,5,10,.2),0x3f5d50,0,50,0)],2400,[[0,9,0,17,9,8],[0,9,0,8,9,19]]);
 /* Stadsbiblioteket: orange rotunda vid Sveavägen/Odengatan */
 lm(-46,-860,[part(box(58,14,48),0xc87a3c,0,7,0),part(cyl(15.5,24,40),0xcf8240,0,19,0),...[...Array(18)].map((_,i)=>part(box(1.4,3.2,.3),0x15191b,Math.sin(i*.349)*15.5,26,Math.cos(i*.349)*15.5,0,i*.349)),part(box(5,9,.6),0x2a1d14,29.1,4.6,0,0,T),part(box(30,.3,.1),0xe6d9c0,0,10.4,24.05)],2000,[[0,7,0,29,7,24]]);
 /* Engelbrektskyrkan */
 if(0)lm(480,-1130,[part(box(18,24,36),0x7e3d2b,0,12,0),part(box(9,56,9),0x7e3d2b,-10,28,14),part(cyl(6.6,12,4,.3),0x46695b,-10,62,14,0,.785)],2200,[[0,12,0,9,12,18],[-10,28,14,4.5,28,4.5]]);
 /* Gasklockorna i Hjorthagen */
 for(const[x,z,r,h]of[])lm(x,z,[part(cyl(r,h,28),0x8d4a33,0,h/2,0),part(cyl(r+.6,8,28,3),0x3a3f41,0,h+4,0),...[...Array(14)].map((_,i)=>part(box(2.4,h*.6,.4),0x1a1c1d,Math.sin(i*.4488)*r,h*.45,Math.cos(i*.4488)*r,0,i*.4488))],2400,[[0,h/2,0,r*.8,h/2,r*.8]]);
 /* Nordiska museet på Djurgården */
 lm(1035,300,[part(box(78,20,26),0xb59a78,0,10,0),part(box(20,30,30),0xb59a78,0,15,0),part(cyl(15,12,4,3),0x46695b,0,36,0,0,.785),part(cyl(2,16,8,.2),0x46695b,0,48,0),...[-1,1].flatMap(s=>[part(box(9,30,9),0xb59a78,s*36,15,0),part(cyl(6.6,14,4,.2),0x46695b,s*36,37,0,0,.785)]),...[...Array(10)].flatMap((_,i)=>[-1,1].map(e=>part(box(2.2,9,.4),0x14181a,-31+i*6.9,9,e*13.1)))],2200,[[0,10,0,39,10,13],[0,15,0,10,15,15]]);
 /* Gröna Lund: fritt fall och berg-och-dalbana */
 lm(1120,205,[part(box(3.4,70,3.4),0xd8dcdc,0,35,0),part(box(8,3,8),0xc33327,0,30,0),part(cyl(.3,10,6),0xc33327,0,75,0)],2200,[[0,35,0,1.8,35,1.8]]);}

/* ── Broar ── {ax: 0 längs z, 1 längs x; p: läge; a, b: från, till; hw: halv bredd; f: höjd} */
const deckM=new THREE.MeshStandardMaterial({...TX.asphalt,vertexColors:true}),betM=new THREE.MeshStandardMaterial({...TX.concrete,vertexColors:true});
const BROAR=[
 {namn:'Norrbro',ax:0,p:184,a:336,b:376,hw:6,f:z=>UK+.12+1*Math.sin(clamp((z-336)/40,0,1)*Math.PI)},
 {namn:'Norrbro',ax:0,p:184,a:408,b:440,hw:6,f:z=>UK+.12+.8*Math.sin(clamp((z-408)/32,0,1)*Math.PI)},
 {namn:'Riddarholmsbron',ax:0,p:-110,a:337,b:456,hw:4.5,f:z=>UK+.12+1.6*Math.sin(clamp((z-337)/119,0,1)*Math.PI)},
 {namn:'Slussbron',ax:0,p:70,a:616,b:712,hw:6,f:z=>UK+.12+1.6*Math.sin(clamp((z-616)/96,0,1)*Math.PI)},
 {namn:'Centralbron',ax:0,p:0,a:322,b:716,hw:9,f:z=>lerp(UK,8.3,sstep(330,560,z))},
 {namn:'Järnvägsbron',ax:0,p:-22,a:346,b:718,hw:5,f:()=>RY-.34,rals:1},
 {namn:'Västerbron',ax:0,p:-900,a:320,b:778,hw:9,f:z=>z<640?lerp(UK,24,sstep(300,640,z)):lerp(24,groundH(-900,779),sstep(640,790,z)),bage:[[352,500],[510,700]]},
 {namn:'Djurgårdsbron',ax:0,p:960,a:42,b:236,hw:8,f:z=>UK+.2+1.6*Math.sin(clamp((z-42)/194,0,1)*Math.PI)},
 {namn:'Skeppsholmsbron',ax:1,p:260,a:322,b:520,hw:4.5,f:x=>UK+.2+1.4*Math.sin(clamp((x-322)/198,0,1)*Math.PI)},
 {namn:'Skanstullsbron',ax:0,p:0,a:1540,b:1782,hw:9,f:z=>lerp(groundH(0,1541),groundH(0,1782),sstep(1540,1782,z))+1.2*Math.sin(clamp((z-1540)/242,0,1)*Math.PI)}];
/* markhöjd, eller brobanan när en bro går ovanför */
function golvH(x,z){const g=groundH(x,z);if(z>322)for(const b of BROAR){const s=b.ax?x:z,t=b.ax?z:x;if(s>=b.a&&s<=b.b&&Math.abs(t-b.p)<b.hw){const h=b.f(s);return h>g?h:g}}return g}
{const seg0=(L,b,s0,s1,o,w,dy,h,c,k=.25)=>{/* plankbit längs bron mellan s0 och s1, överkant f+dy */const y0=b.f(s0)+dy,y1=b.f(s1)+dy,g=new THREE.BoxGeometry(w,h,s1-s0+.02).translate(0,-h/2,0),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+lerp(y0,y1,p.getZ(i)/(s1-s0)+.5));g.computeVertexNormals();g.translate(o,0,(s0+s1)/2);const u=puv(g,k),n=p.count,a=new Float32Array(n*3);tC.set(c);for(let i=0;i<n;i++)a.set([tC.r,tC.g,tC.b],i*3);u.setAttribute('color',new THREE.BufferAttribute(a,3));if(b.ax)u.rotateY(T).scale(1,1,-1).index.array.reverse();u.translate(b.ax?0:b.p,0,b.ax?b.p:0);L.push(u)};
 for(const b of BROAR){const A=[],B=[],n=Math.round((b.b-b.a)/8),ds=(b.b-b.a)/n;for(let i=0;i<n;i++){const s0=b.a+i*ds,s1=s0+ds,m=(s0+s1)/2,y0=b.f(s0),y1=b.f(s1),lu=Math.atan2(y1-y0,ds),vat=b.ax?vattS(m,b.p).d<4:vattS(b.p,m).d<4;
   seg0(B,b,s0,s1,0,b.hw*2+.6,-.06,1.1,0x9a958c);seg0(A,b,s0,s1,0,b.hw*2-(b.rals?0:4.4),0,.3,b.rals?0x9a9186:0xffffff);
   if(!b.rals){for(const e of[-1,1]){seg0(B,b,s0,s1,e*(b.hw-1.1),2.2,.16,.4,0xb9b4ab);seg0(B,b,s0,s1,e*(b.hw-2.24),.12,.17,.4,0xd6d2ca)}seg0(A,b,s0,s1,0,.12,.03,.05,0xffffff);if(i%2)for(const e of[-1,1])seg0(A,b,s0+2,s0+6,e*(b.hw-2.2)*.5,.12,.03,.05,0xffffff)}
   if(vat||y0-(b.ax?groundH(m,b.p):groundH(b.p,m))>.9)for(const e of[-1,1]){seg0(B,b,s0,s1,e*(b.hw+.1),.12,1.12,.1,0x3f5a4b);seg0(B,b,s0,s1,e*(b.hw+.1),.06,.62,.05,0x3f5a4b);for(let j=0;j<4;j++)seg0(B,b,s0+j*2,s0+j*2+.1,e*(b.hw+.1),.1,1.1,1.1,0x3f5a4b);const cx=b.ax?m:b.p+e*(b.hw+.15),cz=b.ax?b.p+e*(b.hw+.15):m;ufA(cx,(y0+y1)/2+.55,cz,.1,.6,ds/2,b.ax?T:0,-lu,'metal')}
   ufA(b.ax?m:b.p,(y0+y1)/2-.4,b.ax?b.p:m,b.hw+.3,.4,ds/2/Math.cos(lu)+.02,b.ax?T:0,-lu,'concrete');
   /* pelare */
   const g=b.ax?groundH(m,b.p):groundH(b.p,m);if(i%3===1&&y0-g>2.2&&!(b.bage&&g<WATER)){const h=y0-1-g+1,G=box(b.hw*1.5,h,1.3);B.push((c=>{const u=puv(G.translate(0,y0-1-h/2,0),.25);const nn=u.attributes.position.count,a=new Float32Array(nn*3).fill(.62);u.setAttribute('color',new THREE.BufferAttribute(a,3));if(b.ax)u.rotateY(T);return u.translate(b.ax?m:b.p,0,b.ax?b.p:m)})())}}
  /* Västerbrons stålbågar */
  for(const[a,c]of b.bage||[])for(const e of[-1,1]){const k=22,f=t=>lerp(0,b.f(lerp(a,c,t))-1.6,Math.sin(t*Math.PI)**.8);for(let i=0;i<k;i++){const t0=i/k,t1=(i+1)/k,A0=V(b.p+e*6,f(t0),lerp(a,c,t0)),A1=V(b.p+e*6,f(t1),lerp(a,c,t1)),L=A0.distanceTo(A1),g=new THREE.BoxGeometry(1.1,1.7,L+.2);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),A1.clone().sub(A0).normalize()));g.translate(...A0.add(A1).multiplyScalar(.5));const u=puv(g,.2),nn=u.attributes.position.count,q0=new Float32Array(nn*3);for(let j=0;j<nn;j++)q0.set([.34,.42,.38],j*3);u.setAttribute('color',new THREE.BufferAttribute(q0,3));B.push(u);const yb=b.f(lerp(a,c,t0))-1;if(yb-f(t0)>1.5){const h=yb-f(t0),p=puv(box(.5,h,.5).translate(b.p+e*6,f(t0)+h/2,lerp(a,c,t0)),.2),z=new Float32Array(p.attributes.position.count*3).fill(.4);p.setAttribute('color',new THREE.BufferAttribute(z,3));B.push(p)}}}
  const mid=(b.a+b.b)/2,x=b.ax?mid:b.p,z=b.ax?b.p:mid;for(const[l,mt]of[[A,deckM],[B,betM]]){const m=mesh(l,mt);scene.add(m);UTR.push({m,x,z,r:1500})}}}

/* ── Kajer: granitmur längs alla raka stränder ── */
/* kajkanter: [x, z, riktning mot vattnet] */const KAJS=[];
{const L=[],tex=[],kaj=(x0,z0,x1,z1,ut)=>{/* ut: riktning mot vattnet */const len=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(len/48)),lz=x0===x1;for(let i=0;i<n;i++){const a=(i+.5)/n,x=lerp(x0,x1,a)+ut[0]*1.75,z=lerp(z0,z1,a)+ut[1]*1.75,l=len/n,g=puv(new THREE.BoxGeometry(lz?3.7:l,7,lz?l:3.7),.25);g.translate(x,UK+.06-3.5,z);L.push(g);ufA(x,UK+.06-3.5,z,lz?1.85:l/2,3.5,lz?l/2:1.85);/* stege ner i vattnet, så att den som fallit i kommer upp */{const X=x+ut[0]*2.2,Z=z+ut[1]*2.2;KAJS.push([x+ut[0]*1.85,z+ut[1]*1.85,...ut]);for(const s of[-.24,.24])tex.push(part(cyl(.025,4.6,8),0xb8902a,x+ut[0]*2+(lz?0:s),UK-2,z+ut[1]*2+(lz?s:0)));for(let q=0;q<13;q++)tex.push(part(box(lz?.03:.48,.03,lz?.48:.03),0xb8902a,x+ut[0]*2,UK-4.1+q*.33,z+ut[1]*2));LAD.push({p:V(X+ut[0]*.16,0,Z+ut[1]*.16),n:V(ut[0],0,ut[1]),y0:-3.6,y1:UK+.1,ht:9,pcs:[{alive:true}]})}for(let j=0;j<3;j++){const t=(j+.5)/3-.5;tex.push(part(cyl(.16,.55,10,.2),0x1c1d1e,x+(lz?ut[0]*1.2:t*l),UK+.3,z+(lz?t*l:ut[1]*1.2)))}}};
 kaj(-2044,340,-228,340,[0,1]);kaj(-140,340,332,340,[0,1]);for(const[a,b,c,d,n]of HOLM){const f=n==='Kungsholmen';if(!f)kaj(a,b,c,b,[0,-1]);kaj(a,d,c,d,[0,1]);kaj(a,f?340:b,a,d,[-1,0]);kaj(c,f?340:b,c,d,[1,0])}kaj(332,60,332,340,[1,0]);kaj(332,60,2044,60,[0,1]);kaj(-1004,708,900,708,[0,-1]);kaj(-1004,708,-1004,1556,[-1,0]);kaj(900,708,900,1556,[1,0]);kaj(-1004,1556,900,1556,[0,1]);kaj(-2044,1764,2044,1764,[0,-1]);
 const m=mesh(L,new THREE.MeshStandardMaterial({...TX.granit}));scene.add(m);const p=mesh(tex,M.metal);p.castShadow=false;scene.add(p);UTR.push({m:p,x:0,z:700,r:9999})}

/* ── Räls, slipers, kontaktledning och stängsel ── */
{const o={},prof=(off,w,h,y,c,s0,s1,ds)=>{const L=[];for(let s=s0;s<s1-.1;s+=ds){const a={...ralsVid(s,off,o)},b={...ralsVid(Math.min(s+ds,s1),off,o)},l=Math.hypot(b.x-a.x,b.z-a.z);L.push(part(box(w,h,l+.03),c,(a.x+b.x)/2,y,(a.z+b.z)/2,0,Math.atan2(b.x-a.x,b.z-a.z)))}return L};
 const LR=RALS.L-6;for(let s0=0;s0<LR;s0+=320){const s1=Math.min(LR,s0+320),st=s0>1900?5:20,L=[];for(const t of[-2.2,2.2])for(const e of[-.7175,.7175]){L.push(...prof(t+e,.07,.05,RY-.025,0x9a9da0,s0,s1,st),...prof(t+e,.03,.12,RY-.1,0x4a3428,s0,s1,st),...prof(t+e,.15,.02,RY-.16,0x4a3428,s0,s1,st))}for(const t of[-2.2,2.2])L.push(...prof(t,.02,.02,RY+5.4,0x222222,s0,s1,st),...prof(t,.02,.02,RY+6.3,0x222222,s0,s1,st));
  const c=ralsVid((s0+s1)/2,0,{}),m=mesh(L,M.metal);scene.add(m);UTR.push({m,x:c.x,z:c.z,r:700});
  const n=Math.floor((s1-s0)/.62)*2,im=new THREE.InstancedMesh(part(box(2.5,.16,.24),0x807b72),M.matte,n);for(let i=0;i<n;i++){const p=ralsVid(s0+(i>>1)*.62,i&1?2.2:-2.2,o);im.setMatrixAt(i,tM.compose(V(p.x,RY-.23,p.z),tQ.setFromAxisAngle(YAW,p.h),V(1,1,1)))}im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);UTR.push({m:im,x:c.x,z:c.z,r:380});
  const K=[];for(let s=s0+20;s<s1;s+=52)for(const e of[-1,1]){const p=ralsVid(s,e*4.6,{}),a=ralsVid(s,e*2.2,{});K.push(part(box(.22,7.6,.22),0x6b7075,p.x,RY+3.6,p.z,0,p.h),part(box(2.6,.07,.07),0x6b7075,(p.x+a.x)/2,RY+6.35,(p.z+a.z)/2,0,p.h),part(box(2.6,.05,.05),0x6b7075,(p.x+a.x)/2,RY+5.6,(p.z+a.z)/2,0,p.h,0));ufA(p.x,RY+3.6,p.z,.12,3.8,.12,0,0,'metal')}if(K.length){const m2=mesh(K,M.metal);scene.add(m2);UTR.push({m:m2,x:c.x,z:c.z,r:800})}}
 /* tunnelmynningen i Söders berg */
 const y=RY,L=[part(box(14,11,3),0x77736b,-22,y+7.6,719.6),part(box(2.4,8,3),0x77736b,-28.4,y+2,719.6),part(box(2.4,8,3),0x77736b,-15.6,y+2,719.6),part(box(10.4,7,.4),0x050505,-22,y+2.2,721.4)];const m=mesh(L,M.matte);scene.add(m);ufA(-22,y+4,720,7.2,6,1.6)}

/* ── Stängsel och räcken ── [x0, z0, x1, z1, höjd, grindar] */
const stangT=canvasTex(128,128,(c,w,h)=>{c.strokeStyle='#8b9094';c.lineWidth=3;for(let i=-w;i<w*2;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.moveTo(i+h,0);c.lineTo(i,h);c.stroke()}}),smidT=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#15181a';c.fillRect(0,14,w,7);c.fillRect(0,h-16,w,7);for(let i=6;i<w;i+=16){c.fillRect(i,6,5,h-6);c.beginPath();c.moveTo(i-3,8);c.lineTo(i+2.5,0);c.lineTo(i+8,8);c.fill()}});
{for(const t of[stangT,smidT])t.wrapS=THREE.RepeatWrapping;const NAT=[],SMI=[],st=(L,x0,z0,x1,z1,h)=>{const len=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(len/8)),yw=Math.atan2(x1-x0,z1-z0)-T;for(let i=0;i<n;i++){const a=[lerp(x0,x1,i/n),lerp(z0,z1,i/n)],b=[lerp(x0,x1,(i+1)/n),lerp(z0,z1,(i+1)/n)],ya=groundH(...a),yb=groundH(...b),l=len/n,g=new THREE.PlaneGeometry(l,h),p=g.attributes.position,u=g.attributes.uv;for(let j=0;j<4;j++){const k=j&1;p.setXYZ(j,(k?b:a)[0],(k?yb:ya)+(j<2?h:0),(k?b:a)[1]);u.setXY(j,k*l/h,j<2?1:0)}g.computeVertexNormals();L.push(g);if(Math.min(ya,yb)>WATER)ufA((a[0]+b[0])/2,(ya+yb)/2+h/2,(a[1]+b[1])/2,l/2,h/2,.05,yw,0,'metal')}};
 const gl=(L,ax,p,a,b,h,gr)=>{let s=a;for(const g of[...gr,b+3]){const e=Math.min(b,g-3);if(e>s)ax?st(L,s,p,e,p,h):st(L,p,s,p,e,h);s=g+3}};
 /* banvallen norrut, med plankorsningar */
 gl(NAT,1,325.8,-2036,-70,2.2,[-1950,-1500,-1300,-1100,-900,-660,-440,-330,-200,-110]);
 /* bergskanten på Söder mot Riddarfjärden: räcke innanför stupet, öppet vid trapporna */
 for(const[a,b]of[[-960,-12],[12,860]])gl(NAT,1,764,a,b,1.3,[-900,-894,-780,-774,-540,-300,-60,60,300,640].filter(x=>x>a&&x<b));
 for(const k of KV)if(k.typ==='park'&&k.namn!=='Rålambshovsparken'){const xm=(k.x0+k.x1)/2,zm=(k.z0+k.z1)/2;for(const z of[k.z0,k.z1])gl(SMI,1,z,k.x0+4,k.x1-4,1.5,[xm]);for(const x of[k.x0,k.x1])gl(SMI,0,x,k.z0+4,k.z1-4,1.5,[zm])}
 for(const[L,t]of[[NAT,stangT],[SMI,smidT]]){const m=new THREE.Mesh(mergeGeometries(L),new THREE.MeshStandardMaterial({map:t,alphaTest:.35,side:THREE.DoubleSide,roughness:.5,metalness:.4}));m.castShadow=true;scene.add(m)}}

/* ── Trappor upp för Söders bergvägg ── marken lutar jämnt i 08-geografi, här ligger stegen */
{const N=TRAPP.length*150,im=new THREE.InstancedMesh(part(box(1,1,1),0xa39e96),M.matte,N);let i=0;const R1=[];for(const x of TRAPP)for(let k=0;k<150;k++){const z=721.5+k*.335,y=groundH(x,z+.17);if(k%2===0)im.setMatrixAt(i++,tM.compose(V(x,y-.02,z+.17),tQ.identity(),V(5,.3,.7)));if(k%12===0)for(const e of[-1,0,1])R1.push(part(box(.05,1.05,.05),0x2d3331,x+e*2.4,y+.6,z));if(k%12===0&&k<144){const y2=groundH(x,z+4.02);for(const e of[-1,0,1])R1.push(part(box(.06,.06,Math.hypot(4.02,y2-y)),0x2d3331,x+e*2.4,(y+y2)/2+1.1,z+2.01,-Math.atan2(y2-y,4.02)))}}im.count=i;im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im,mesh(R1,M.metal))}

/* ── Översiktskarta ── */
const storK=(()=>{const n=1024,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i*4-2046,Z=j*4-2046,h=groundH(X,Z),w=h<WATER,k=maskVid(X,Z),s=clamp((h-groundH(X-6,Z-6))*7,-22,22),r=!w&&Math.max(Math.abs(X),Math.abs(Z))>GH&&gataVid(X,Z)[0]<0;const b=w?[70,112,140]:r?[226,220,204]:maskD[k]>90?[176-s,166-s,148-s]:[132+s,150+s,108+s];im.data.set([...b,255],(j*n+i)*4)}x.putImageData(im,0,0);
 const p=v=>(v+2048)/4;x.fillStyle='#5d564e';for(const o of HUSU)x.fillRect(p(o.x-o.w/2),p(o.z-o.d/2),Math.max(1,o.w/4),Math.max(1,o.d/4));x.strokeStyle='#e8e2d2';for(const b of BROAR){x.lineWidth=b.hw/2;x.beginPath();b.ax?(x.moveTo(p(b.a),p(b.p)),x.lineTo(p(b.b),p(b.p))):(x.moveTo(p(b.p),p(b.a)),x.lineTo(p(b.p),p(b.b)));x.stroke()}
 x.strokeStyle='#26221e';x.lineWidth=1.4;x.setLineDash([3,2]);x.beginPath();RALS.P.forEach((q0,i)=>i?x.lineTo(p(q0[0]),p(q0[1])):x.moveTo(p(q0[0]),p(q0[1])));x.stroke();return c})();
