/* ───────────── Rivbara hus i hela staden ─────────────
   Husen utanför mitten ritas som en låda med fasaden i skuggaren. När ett hus träffas byts lådan mot riktiga byggdelar: murbitar, pelare,
   fönsterrutor, bjälklag, mellanväggar och takplåtar i samma bärighetsgraf (Struct) som de andra rivbara husen. Delarna använder samma
   skuggare som lådan, så bytet syns inte förrän något går sönder. Bitarna har tegel i brottytan och tapet, golv och tak på insidan. */
const fasP=new THREE.MeshStandardMaterial({map:TX.plaster.map,roughness:.9});
fasP.onBeforeCompile=s=>{fasM.onBeforeCompile(s);const by=(k,a,b)=>{if(!s[k].includes(a))console.warn('fasP saknar',a);s[k]=s[k].replace(a,b)};
 by('vertexShader','attribute vec3 hi;','attribute vec3 hi,hs,aOff;');by('vertexShader','vS=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);vL=position*vS;','vS=hs;vL=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+aOff;');
 by('fragmentShader','diffuseColor.rgb=c;',`{float ut=fx?.5*vS.x-abs(vL.x):.5*vS.z-abs(vL.z),mn=min(.5*vS.x-abs(vL.x),.5*vS.z-abs(vL.z));bool lod=abs(vO.y)>.5;
  if(lod||ut>.075){glas=0.;lys=0.;rg=0.;tegl=0.;float n9=texture2D(nt,(vL.xz+vL.y)*.17).r,m=v>4.05?mod(v-4.2,3.3):(v<.02?3.2:1.5),fl9=floor((v-4.2)/3.3);vec2 rm=floor(vL.xz/vec2(5.8,6.));
   if(mn<.33){vec2 q=lod?vL.xz:vec2(fx?vL.z:vL.x,vL.y);c=texture2D(bk,q*.45).rgb*(.5+.6*n9);}
   else if(lod)c=vO.y>0.?vec3(.27,.17,.09)*(.6+.8*hh(floor(vec2(vL.x*7.,vL.z*.45+floor(vL.x*7.)*.37))+3.))*(1.-.6*step(.94,fract(vL.x*7.))):vec3(.56,.55,.51)*(.75+.35*n9);
   else if(m>3.04)c=vec3(.3,.29,.27)*(.55+.8*n9);
   else{float s9=hh(rm+fl9*7.3+vH.x*31.);c=s9<.3?vec3(.5,.45,.33):s9<.55?vec3(.36,.43,.39):s9<.78?vec3(.55,.52,.47):vec3(.46,.3,.25);c*=1.-.1*step(.5,fract((fx?vL.z:vL.x)*3.6));if(v>4.2&&m<.13)c=vec3(.56,.55,.5);c*=.65+.5*n9;}}}
  diffuseColor.rgb=c;`)};
class FasPool extends Pool{constructor(cap){super(boxG,fasP,cap);const g=this.m.geometry;for(const k of['hi','hs'])g.setAttribute(k,this[k]=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3));delvis(this.hi);delvis(this.hs)}
 add(p,q0,s,off,col){const i=super.add(p,q0,s,off,col),o=this.hus;if(i>=0&&o){this.hi.setXYZ(i,o.s,o.b,o.st);this.hs.setXYZ(i,o.w,o.h,o.d);this.hi.smuts(i);this.hs.smuts(i)}return i}
 get kvar(){return this.cap-this.m.count+this.free.length}}
PO.fas=new FasPool([7000,18000,30000][qi]);PO.plat=new Pool(boxG,uTakM,[700,1600,2600][qi]);
HUSU.forEach((o,i)=>{o.nr=i;UF[o.uf][9]={kind:'mur',mat:o.st===1?'brick':'plaster',hus:o}});
/* samma slump som skuggaren */
const fasH=(a,b)=>{const f=v=>v-Math.floor(v),F=Math.fround;let x=f(F(a)*.1031),y=f(F(b)*.1031),z=x;const d=x*(y+33.33)+y*(z+33.33)+z*(x+33.33);x+=d;y+=d;z+=d;return f((x+y)*z)};
const TUNG=new Set();/* uppdelade hus */
/* antal delar ett hus behöver, grovt räknat */
const delarN=o=>{const c=2*(o.w+o.d)/(o.st===2?3.2:2.9),f=(o.h-o.b)/3.3;return Math.round(c*f*(o.st===2?1.1:4.3)+o.w*o.d/9*f*1.3+40)};
/* byter lådan mot byggdelar. Ger huset, eller null när det inte får plats fler delar */
function sprang(o){if(o.spr)return o.spr;if(o.bort||PO.fas.kvar<delarN(o)&&!gorPlats(o,delarN(o)))return null;
 const H=new Struct(o.x,o.z,0,o.y+o.b);H.nid='u'+o.nr;H.spr=o;H.wk=.52;o.spr=H;o.bort=true;TUNG.add(H);PO.fas.hus=o;NET.ev('sh',o.nr);
 if(o.karn){const h=o.karn;for(let i=gc(h.x0-.6);i<=gc(h.x1+.6);i++)for(let j=gc(h.z0-.6);j<=gc(h.z1+.6);j++)gridB[i*GB+j]--}
 ufBort(o.uf);o.im.setMatrixAt(o.i,ZERO);o.tk.setMatrixAt(o.i,ZERO);o.im.instanceMatrix.needsUpdate=o.tk.instanceMatrix.needsUpdate=true;
 const{w,d,b}=o,top=o.h-b,t=.36,mat=o.st===1?'brick':'plaster',C=new THREE.Color(o.c),W1=new THREE.Color(1,1,1),skr=o.st>1.5,
  A=(m,x,y,z,sx,sy,sz,l,e={})=>{if(sx<.03||sy<.03||sz<.03)return null;const p=V(x,y,z),r=H.add(m,'fas',p,V(sx,sy,sz),{off:V(x,y+b,z),col:C,...e});r.lvl=l;return r};
 /* grund ner till lägsta marken */
 {const N=Math.max(2,Math.round(w/4)),K=Math.max(2,Math.round(d/4));for(let i=0;i<N;i++)for(let j=0;j<K;j++)A('concrete',-w/2+(i+.5)*w/N,(.04-b)/2,-d/2+(j+.5)*d/K,w/N,b+.04,d/K,-1,{ground:true,hp:4})}
 H.sid=[];/* per sida: fönstrens grannar, för omfattningarna i 19-utz */
 const FV=[0];/* golvnivåer */
 if(skr){const R0=Math.max(1,Math.floor(top/3.4));for(let f=1;f<=R0;f++)FV.push(f*3.4)}else for(let y=4.2;y<top-.4;y+=3.3)FV.push(y);
 const nv=FV.length-1;
 for(const[a,e]of SIDOR){const W=a?d:w,sk=(skr?3.2:2.9),nb=Math.max(1,skr?Math.round(W/sk):Math.floor(W/sk)),bw=W/nb,px=a*(w/2-t/2),pz=e*(d/2-t/2),sd=Math.fround(o.s)*97+(a?3:0)+(a+e>0?5:0);
  /* del i väggens plan: u längs väggen, y uppåt. Kortsidorna slutar innanför långsidorna */
  const D=(m,u0,u1,y0,y1,l,x={},th=t)=>{if(a){u0=Math.max(u0,-W/2+t);u1=Math.min(u1,W/2-t)}const u=(u0+u1)/2,L=u1-u0,k=t/2-th/2;return a?A(m,px+a*k,(y0+y1)/2,u,th,y1-y0,L,l,x):A(m,u,(y0+y1)/2,pz+e*k,L,y1-y0,th,l,x)},vg=f=>({fl:f,hp:.62});
  if(skr){for(let f=0;f<=nv;f++){const y0=FV[f],y1=f<nv?FV[f+1]:top;if(y1-y0<.2)continue;for(let i=0;i<nb;i++){const u=-W/2+i*bw;if(f===nv)D('concrete',u,u+bw,y0,y1,f);else{D('concrete',u,u+bw,y0,y0+1.02,f,{hp:.6});D('glass',u+.1,u+bw-.1,y0+1.02,y1,f,{},.08);D('concrete',u-.1,u+.1,y0+1.02,y1,f,{fl:f,hp:1.1})}}D('concrete',W/2-.1,W/2,y0+1.02,y1,f,{fl:f,hp:1.1})}continue}
  const but=fasH(sd,3)>.35,dc=Math.floor(nb*.5),S={a,e,nb,bw,f:[],topp:[],band:[]};H.sid.push(S);
  for(let i=0;i<nb;i++){const u=-W/2+(i+.5)*bw,L=u-bw/2,R0=u+bw/2,dorr=i===dc,hw=dorr?.8:but?bw/2-.28:.55,y0=dorr?0:but?.55:1.2,y1=dorr?2.9:but?3.15:2.9;
   let low=[D(mat,L,u,0,y0,0,vg(0)),D(mat,u,R0,0,y0,0,vg(0))];D(mat,L,u-hw,y0,y1,0,vg(0));D(mat,u+hw,R0,y0,y1,0,vg(0));D(dorr?'wood':'glass',u-hw,u+hw,y0,y1,0,dorr?{hp:1.2}:{},.07);let ys=y1,f=1;
   for(;f<=nv;f++){const g=FV[f];if(g+2.7>top-.9)break;const sp=[D(mat,L,u,ys,g+.85,f-.5,vg(f)),D(mat,u,R0,ys,g+.85,f-.5,vg(f))];if(f===1)S.band[i]=sp;else S.f[(f-2)*nb+i].push(...sp);
    /* pelare mellan fönstren */if(!i)D(mat,L,u-.56,g+.85,g+2.7,f,vg(f));D(mat,u+.56,i===nb-1?R0:R0+bw/2-.56,g+.85,g+2.7,f,vg(f));
    const ru=D('glass',u-.56,u+.56,g+.85,g+2.7,f,{},.07);S.f[(f-1)*nb+i]=[...sp,ru&&null].filter(Boolean);ys=g+2.7}
   const sp=[D(mat,L,u,ys,top,f-.5,vg(Math.max(0,f-1))),D(mat,u,R0,ys,top,f-.5,vg(Math.max(0,f-1)))];S.topp[i]=sp;if(f===1)S.band[i]=sp;else S.f[(f-2)*nb+i].push(...sp)}}
 /* bjälklag och hjärtvägg */
 const iw=w-2*t,id=d-2*t,nx=Math.max(1,Math.round(iw/(skr?4.4:3.4))),nz=Math.max(2,Math.round(id/(skr?4.4:3.1))),lx=w>=d;
 for(let f=1;f<=nv;f++){const y=FV[f];if(y>top-.1)continue;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)A('concrete',-iw/2+(i+.5)*iw/nx,y-.12,-id/2+(j+.5)*id/nz,iw/nx,.24,id/nz,f-.5,{hp:.8,col:W1})}
 for(let f=0;f<nv;f++){const y=FV[f],h=FV[f+1]-.24-y;if(FV[f+1]>top)break;const L=lx?iw:id,n=Math.max(2,Math.round(L/(skr?5:2.9)));for(let i=0;i<n;i++){if(!skr&&(i*2+f+(o.s*9|0))%5===1)continue;const u=-L/2+(i+.5)*L/n,l=skr?.6:L/n,k=skr?.6:.18;lx?A(skr?'concrete':'plaster',u,y+h/2,0,l,h,k,f,{col:W1,hp:skr?1.4:.8}):A(skr?'concrete':'plaster',0,y+h/2,u,k,h,l,f,{col:W1,hp:skr?1.4:.8})}}
 /* plåttak efter samma profil som takUG, med murade gavlar */
 if(o.rh){const L=o.ax?d:w,Dj=(o.ax?w:d)+.5,RQ=new THREE.Quaternion().setFromAxisAngle(YAW,o.ax?T:0),K=[[-.5,0],[-.4,.72],[-.12,1],[.12,1],[.4,.72],[.5,0]].map(([z,y])=>[z*Dj,y*o.rh]),n=Math.max(2,Math.round(L/3)),RC=new THREE.Color(o.rc??0x2c2f31);
  for(let k=0;k<5;k++){const[z0,y0]=K[k],[z1,y1]=K[k+1],l=Math.hypot(z1-z0,y1-y0),q1=RQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.atan2(y1-y0,z1-z0)));for(let i=0;i<n;i++){const r=H.add('corr','plat',V(-L/2+(i+.5)*L/n,top+(y0+y1)/2-.03,(z0+z1)/2).applyQuaternion(RQ),V(L/n,.09,l+.04),{q:q1,col:RC,hp:.9});r.lvl=nv+1;r.tak=true}}
  const Dm=o.ax?w:d;for(const e of[-1,1])for(const[z0,z1,y0,y1]of[[-.42,0,0,.66],[0,.42,0,.66],[-.24,.24,.66,.94]]){const c=e*(L/2-t/2),z=(z0+z1)/2*Dm,s=(z1-z0)*Dm,y=top+(y0+y1)/2*o.rh,h=(y1-y0)*o.rh;o.ax?A(mat,z,y,c,s,h,t,nv+.5):A(mat,c,y,z,t,h,s,nv+.5)}}
 grannar(H);H.tak0=H.p.filter(p=>p.tak).length;PO.fas.hus=null;fdB=-1;return H}
/* som Struct.done, men med rutnät så att stora hus går fort */
function grannar(H){const P0=H.p,E=.07,G=new Map(),S=4.5;P0.forEach((p,i)=>{p.ix=i;for(let x=Math.floor((p.lp.x-p.e.x-E)/S);x<=Math.floor((p.lp.x+p.e.x+E)/S);x++)for(let y=Math.floor((p.lp.y-p.e.y-E)/S);y<=Math.floor((p.lp.y+p.e.y+E)/S);y++)for(let z=Math.floor((p.lp.z-p.e.z-E)/S);z<=Math.floor((p.lp.z+p.e.z+E)/S);z++){const k=x+y*500+z*250000;let L=G.get(k);if(!L)G.set(k,L=[]);for(const b of L)if(!p.links.includes(b)&&Math.abs(p.lp.x-b.lp.x)<p.e.x+b.e.x+E&&Math.abs(p.lp.y-b.lp.y)<p.e.y+b.e.y+E&&Math.abs(p.lp.z-b.lp.z)<p.e.z+b.e.z+E){p.links.push(b);b.links.push(p)}L.push(p)}});
 const c=V();for(const p of P0){c.add(p.pos);if(p.fl>=0)H.st[p.fl]=(H.st[p.fl]||0)+1}H.c=c.divideScalar(P0.length);H.r=Math.max(...P0.map(p=>p.pos.distanceTo(H.c)))+1.5}
/* fullt: hela hus långt bort blir lådor igen, och ruiner långt bort blir en bråtehög */
function gorPlats(o,n){if(NET.on)return false;const L=[...TUNG].map(H=>[Math.hypot(H.c.x-P.pos.x,H.c.z-P.pos.z),H]).filter(([D,H])=>D>70&&!H.dirty).sort((a,b)=>b[0]-a[0]);for(const[,H]of L){const u=H.spr,n0=H.n0??H.p.length,hel=H.p.length===n0&&!H.hit;if(!hel&&H.p.length>n0*.4)continue;if(H.prox){world.removeCollider(H.prox,false);colMap.delete(H.ph);H.prox=null}for(const p of H.p)if(p.alive){p.alive=false;gridAdd(p,-1);clearDecals(p);if(p.c){colMap.delete(p.c.handle);world.removeCollider(p.c,false);p.c=null}p.pool.del(p.id)}H.p=[];TUNG.delete(H);const i=structs.indexOf(H);if(i>=0)structs.splice(i,1);
  if(hel){u.spr=null;u.bort=false;u.im.setMatrixAt(u.i,tM.compose(V(u.x,u.y,u.z),tQ.identity(),V(u.w,u.h,u.d)));if(u.rh)u.tk.setMatrixAt(u.i,tM.compose(V(u.x,u.y+u.h,u.z),tQ.setFromAxisAngle(YAW,u.ax?T:0),V((u.ax?u.d:u.w)+.02,u.rh,(u.ax?u.w:u.d)+.5)));else u.tk.setMatrixAt(u.i,tM.compose(V(u.x,u.y+u.h,u.z),tQ.identity(),V(u.w,.5,u.d)));u.im.instanceMatrix.needsUpdate=u.tk.instanceMatrix.needsUpdate=true;UF[u.uf].bort=false;if(UF[u.uf].fast)ufOn(u.uf);else utC0='';if(u.karn){const h=u.karn;for(let i=gc(h.x0-.6);i<=gc(h.x1+.6);i++)for(let j=gc(h.z0-.6);j<=gc(h.z1+.6);j++)gridB[i*GB+j]++}}
  else{u.spr=null;tC.set(u.c);if(groundH(u.x,u.z)>WATER)brate(u.x,u.z,u.w,u.d,u.h,[tC.r*.8,tC.g*.8,tC.b*.8])}if(PO.fas.kvar>=n)return true}return false}
/* kupor, skorstenar, balkonger, markiser och stuprör följer med det som rivs */
function dekorBort(o,nar){for(const[m,L]of DEKOR){const s=m.boundingSphere;if(s&&Math.hypot(s.center.x-o.x,s.center.z-o.z)>s.radius+20)continue;let n=0;L.forEach((q0,i)=>{if(!q0.b&&Math.abs(q0[0]-o.x)<o.w/2+1.3&&Math.abs(q0[2]-o.z)<o.d/2+1.3&&nar(q0[0],q0[1],q0[2])){q0.b=1;m.setMatrixAt(i,ZERO);n++;const p=V(q0[0],q0[1]+.8,q0[2]);dust(p,'brick',1.4,2);klump(p,2,o.c,V(0,1,0),.5)}});if(n)m.instanceMatrix.needsUpdate=true}
 const a=Math.floor((o.x+2048)/UT_CELL),b=Math.floor((o.z+2048)/UT_CELL);let n=0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const e of utI.get((i<<8)|j)||[])if(!e.bort&&['balk','markis','ror'].includes(e.t)&&Math.abs(e.x-o.x)<o.w/2+.7&&Math.abs(e.z-o.z)<o.d/2+.7&&nar(e.x,e.y??o.y+o.b+3,e.z)){e.bort=true;n++;if(e.t==='balk')klump(V(e.x,e.y||o.y+4,e.z),3,0x9a958c,V(0,0,0),.6)}if(n)utX=1e9}
/* lösa stenblock med fysik */
function klump(p,n,c,v,s=.6){if(dyns.length>DCAP*1.2)return;tC.set(c);const C=tC.clone(),q0=new THREE.Quaternion();for(let i=0;i<n;i++){const sz=V(R(.5,1.3),R(.4,1),R(.5,1.2)).multiplyScalar(s),w=V(p.x+R(-.7,.7)*s,p.y+R(-.5,.5)*s,p.z+R(-.7,.7)*s),id=PO.plasterC.add(w,q0,sz,w,C);if(id>=0)addDyn({pool:PO.plasterC,id,mat:'plaster',size:sz,off:w,col:C,shape:0,big:false,frag:true},w,q0,V(v.x*R(.5,1.3)+R(-2,2),v.y*R(.4,1.2)+R(0,3),v.z*R(.5,1.3)+R(-2,2)),V(R(-5,5),R(-5,5),R(-5,5)))}}
/* efter en smäll: detaljer nära träffen ryker, och resten när taket eller huset gett vika */
function sprangEfter(H,p,r){const o=H.spr;dekorBort(o,(x,y,z)=>Math.hypot(x-p.x,y-p.y,z-p.z)<r*1.05)}
let sprT=0;function stepSprang(){if(now<sprT)return;sprT=now+.35;for(const H of TUNG){if(H.n1===H.p.length)continue;H.n1=H.p.length;H.n0??=H.p.length;fdB=-1;if(!H.slut&&(H.p.filter(p=>p.tak&&p.alive).length<H.tak0*.45||H.p.length<H.n0*.5)){H.slut=true;const o=H.spr;dekorBort(o,()=>true);if(o.st>1.5&&groundH(o.x,o.z)>WATER){tC.set(o.c);const c=[tC.r*.8,tC.g*.8,tC.b*.8];todo.push({t:now+2.2,f:()=>{brate(o.x,o.z,o.w,o.d,26,c);dustCloud(V(o.x,o.y+2,o.z),o.w,20)}})}}if(H.p.length<H.n0*.12)TUNG.delete(H)}}
/* ── Hesa Fredrik ── Viktigt meddelande: sju sekunders ton, fjorton sekunders tystnad, om och om igen */
let hesT=45,hesN=0;function stepHesa(){if(!play||now<hesT||FS.siren)return;snd.hesa();hesT=++hesN%4?now+21:now+R(150,280)}
/* en murbit som ger vika för kulor, eller sitter i kanten av en krater, delas i halvmetersbitar som sitter kvar. Bara de som träffats lossnar. */
function spricka(o,p,tas,v){if(NET.on||o.mat==='glass'||o.q0||!o.alive)return false;const s=o.size,N=['x','y','z'].map(k=>s[k]<.75?1:clamp(Math.round(s[k]/.55),2,4)),n=N[0]*N[1]*N[2];if(n<2||PO.fas.kvar<n+40&&o.pool===PO.fas)return false;const H=o.s,L=o.links.filter(b=>b.alive),c=o.lp,off=o.off||c;if(!detach(o,0))return false;o.pool.del(o.id);PO.fas.hus=H.spr;
 const cu=(n,l)=>{const a=[0];for(let i=1;i<n;i++)a.push((i+R(-.2,.2))/n*l);a.push(l);return a},X=cu(N[0],s.x),Y=cu(N[1],s.y),Z=cu(N[2],s.z),ny=[];let fl=o.fl;
 for(let i=0;i<N[0];i++)for(let j=0;j<N[1];j++)for(let k=0;k<N[2];k++){const l=V((X[i]+X[i+1]-s.x)/2,(Y[j]+Y[j+1]-s.y)/2,(Z[k]+Z[k+1]-s.z)/2),r=H.add(o.mat,'fas',c.clone().add(l),V(X[i+1]-X[i],Y[j+1]-Y[j],Z[k+1]-Z[k]),{off:off.clone().add(l),col:o.col,fl,ground:o.ground,hp:.7});fl=-1;r.lvl=o.lvl;r.smal=true;ny.push(r)}
 PO.fas.hus=null;const E=.07,g=(a,b)=>Math.abs(a.lp.x-b.lp.x)<a.e.x+b.e.x+E&&Math.abs(a.lp.y-b.lp.y)<a.e.y+b.e.y+E&&Math.abs(a.lp.z-b.lp.z)<a.e.z+b.e.z+E;ny.forEach((a,i)=>{for(const b of[...ny.slice(i+1),...L])if(g(a,b)){a.links.push(b);b.links.push(a)}});
 let b=null,bd=1e9;for(const a of ny){const d=a.pos.distanceTo(p);if(d<bd){bd=d;b=a}}for(const a of ny)if(a===b||tas&&a.pos.distanceTo(p)<tas)fracture(a,v||V(),p,2);return true}
/* puts och tegelflisor som slås loss av kulor */
function klot(p,n,o,k){const c=o.col||{r:.7,g:.65,b:.6};for(let i=0;i<5*k;i++)bit(p,n.clone().multiplyScalar(R(1,4)*k).add(V(R(-1.6,1.6),R(-.4,2.6),R(-1.6,1.6))),R(.015,.06)*k,i%3?[c.r*.7,c.g*.68,c.b*.65]:[.34,.13,.08],.8);puff({p,v:n.clone().multiplyScalar(R(.8,1.8)),s0:.1*k,s1:R(.7,1.2)*k,l:R(.7,1.5),c:[.62,.58,.52],a:.42,dr:2.4})}
