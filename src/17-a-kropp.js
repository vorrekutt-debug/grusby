/* ───────────── Mjuka kroppar ─────────────
   Händer, huvud, hjälm och kängor formas som ett avståndsfält av rundade koner som smälter ihop, och nätet läggs på ytan (surface nets).
   Då blir handen ett stycke med knogar och tumgrepp i stället för lösa cylindrar. */
const smin=(a,b,k)=>{const h=Math.max(0,1-Math.abs(a-b)/k);return Math.min(a,b)-h*h*k*.25};
/* rundad kon från a (radie r) till b (radie s) */
const kon=(a,b,r,s=r)=>{const[ax,ay,az]=a,dx=b[0]-ax,dy=b[1]-ay,dz=b[2]-az,l=dx*dx+dy*dy+dz*dz||1e-9;return(x,y,z)=>{const u=x-ax,v=y-ay,w=z-az,t=Math.max(0,Math.min(1,(u*dx+v*dy+w*dz)/l)),p=u-dx*t,q=v-dy*t,o=w-dz*t;return Math.sqrt(p*p+q*q+o*o)-(r+(s-r)*t)}};
const ell=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=Math.sqrt(a*a+b*b+d*d);return(k-1)*Math.min(r[0],r[1],r[2])*(k>.2?1:1)};
/* f: avståndsfält, lo/hi: låda, h: cellstorlek, fg(x,y,z,nx,ny,nz): färg som hex */
function sdfNat(f,lo,hi,h,fg){const nx=Math.ceil((hi[0]-lo[0])/h)+2,ny=Math.ceil((hi[1]-lo[1])/h)+2,nz=Math.ceil((hi[2]-lo[2])/h)+2,F=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>i+nx*(j+ny*k),B=4,X=i=>lo[0]+(i-.5)*h,Y=j=>lo[1]+(j-.5)*h,Zz=k=>lo[2]+(k-.5)*h,mr=h*B*.95;
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const d=f(X(i+B/2-.5),Y(j+B/2-.5),Zz(k+B/2-.5)),far=Math.abs(d)>mr*1.9;for(let c=k;c<Math.min(nz,k+B);c++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)F[id(a,b,c)]=far?d:f(X(a),Y(b),Zz(c))}
 const vi=new Int32Array(nx*ny*nz).fill(-1),vp=[],ix=[];for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,n=0,sx=0,sy=0,sz=0;const g=[];for(let c=0;c<8;c++){const v=F[id(i+(c&1),j+(c>>1&1),k+(c>>2))];g.push(v);if(v<0)m|=1<<c}if(!m||m===255)continue;
  for(const[a,b]of KANT){if((m>>a&1)===(m>>b&1))continue;const t=g[a]/(g[a]-g[b]);sx+=(a&1)+t*((b&1)-(a&1));sy+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));sz+=(a>>2)+t*((b>>2)-(a>>2));n++}vi[id(i,j,k)]=vp.length/3;vp.push(X(i+sx/n),Y(j+sy/n),Zz(k+sz/n))}
 const fyr=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[id(i,j,k)]<0;if(s!==F[id(i+1,j,k)]<0)fyr(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],s);if(s!==F[id(i,j+1,k)]<0)fyr(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],s);if(s!==F[id(i,j,k+1)]<0)fyr(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],s)}
 const P0=new Float32Array(ix.length*3),N0=new Float32Array(ix.length*3),C0=new Float32Array(ix.length*3),nr=new Float32Array(vp.length),cl=new Float32Array(vp.length),c=new THREE.Color(),e=h*.6;
 for(let i=0;i<vp.length;i+=3){const x=vp[i],y=vp[i+1],z=vp[i+2];let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),d=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,b,d)||1;a/=l;b/=l;d/=l;nr[i]=a;nr[i+1]=b;nr[i+2]=d;c.set(fg(x,y,z,a,b,d));cl[i]=c.r;cl[i+1]=c.g;cl[i+2]=c.b}
 for(let i=0;i<ix.length;i++)for(let k=0;k<3;k++){P0[i*3+k]=vp[ix[i]*3+k];N0[i*3+k]=nr[ix[i]*3+k];C0[i*3+k]=cl[ix[i]*3+k]}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P0,3));g.setAttribute('normal',new THREE.BufferAttribute(N0,3));g.setAttribute('color',new THREE.BufferAttribute(C0,3));return g}
const KANT=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
/* låda runt punkter */
const ladaR=(L,m)=>{const a=[9,9,9],b=[-9,-9,-9];for(const p of L)for(let k=0;k<3;k++){a[k]=Math.min(a[k],p[k]-m);b[k]=Math.max(b[k],p[k]+m)}return[a,b]};
/* Hand i handske. fing: fyra fingrar med leder från knogen och ut, thumb: tummen, wr: handled, el: armbåge, back: riktning ut ur handryggen */
const HND={ton:0x565540,mork:0x2b2a22,knog:0x3b3a2d};
function handG(fing,thumb,wr,el,back,h=.0021,o={}){const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),bl=Math.hypot(...back),bk=back.map(v=>v/bl),up=(p,d)=>p.map((v,i)=>v+bk[i]*d),K=fing.map(f=>f[0]),ew=mix(wr,el,.16),palm=[];
 /* handflata: mellanhandsben, fyllning mellan knogarna, tumvalk och lillfingervalk */
 K.forEach((k,i)=>palm.push(kon(mix(wr,k,.06),up(k,-.002),.0135,.0122)));for(let i=0;i<3;i++)palm.push(kon(up(mix(K[i],wr,.3),-.003),up(mix(K[i+1],wr,.3),-.003),.0125));palm.push(kon(mix(wr,thumb[0],.15),thumb[0],.0155,.0142),kon(wr,up(mix(K[3],wr,.45),-.006),.0145,.0125),kon(wr,ew,.0235,.0285));
 const rr=[.0099,.0103,.0099,.0088],fi=fing.map((f,i)=>{const s=[];for(let k=0;k<f.length-1;k++){const r=rr[i]*(1-k*.085);s.push(kon(f[k],f[k+1],r*1.03,r*.93));if(k<f.length-1)s.push(kon(f[k],f[k],r*1.09))}return s}),tu=thumb.slice(1).map((p,k)=>kon(thumb[k],p,k?.0112:.0135,k?.0098:.0112));
 /* knogskydd och förstyvning på handryggen */
 const kn=K.slice(0,4).map((k,i)=>kon(up(k,.0055),up(mix(k,wr,.16),.0052),.0068,.006)),rem=up(mix(wr,ew,.25),0);
 const fl=(L,k,x,y,z)=>{let d=9;for(const g of L)d=smin(d,g(x,y,z),k);return d};
 const f=(x,y,z)=>{const p=fl(palm,.014,x,y,z);if(p>.09&&!o.grov)return p-.03;let d=9;for(const s of fi){const v=smin(p,fl(s,.003,x,y,z),.007);d=d>8?v:smin(d,v,.0012)}d=smin(d,fl(tu,.004,x,y,z),.005);const q0=fl(kn,.0035,x,y,z);d=smin(d,q0,.0022);return d};
 const nara=(L,x,y,z)=>{let d=9;for(const p of L)d=Math.min(d,Math.hypot(x-p[0],y-p[1],z-p[2]));return d},tips=[...fing.map(a=>a.at(-1)),thumb.at(-1)],led=fing.flatMap(a=>a.slice(1,-1)),ax=[ew[0]-wr[0],ew[1]-wr[1],ew[2]-wr[2]],al=Math.hypot(...ax);
 const fg=(x,y,z,a,b,c)=>{const ut=a*bk[0]+b*bk[1]+c*bk[2];if(fl(kn,.002,x,y,z)<.0018)return HND.knog;const s=((x-wr[0])*ax[0]+(y-wr[1])*ax[1]+(z-wr[2])*ax[2])/al/al;if(s>.28&&s<.72)return s<.32||s>.68?0x171712:0x34332a;if(nara(tips,x,y,z)<.0135||ut<-.35)return HND.mork;if(nara(led,x,y,z)<.0042)return 0x45443a;return HND.ton};
 const[lo,hi]=ladaR([...fing.flat(),...thumb,wr,ew],.033);return sdfNat(f,lo,hi,h,fg)}
/* Tygveck: sneda åsar som trycks ihop mot muddar och armbåge. t längs ärmen i meter, a runt om */
const veck=(t,a,s=0)=>{const w=vn(t*9+s*3+40,a*.6+20,256,5)*2.2,r=1-Math.abs(Math.sin(t*62+a*1.15+w*2.4+s)),r2=1-Math.abs(Math.sin(t*41-a*1.7+w*1.7+s*2+1)),n=vn(t*30+s*7+60,a*2.1+30,512,8);return(r**2.2*.55+r2**3*.45)*.9+n*.35-.45};
/* ärm från handleden w mot armbågen e, med mudd och kardborreflik */
function armG(w,e,o={}){const W0=V(...w),d=V(...e).sub(W0),L=d.length()*1.12,q0=new THREE.Quaternion().setFromUnitVectors(YAW,d.normalize()),n=o.n||44,m=o.m||58,P0=[],ix=[],C0=[],U0=[],s=o.s||0,rad=t=>lerp(.0385,.047,sstep(0,.1,t))+.016*sstep(.1,.42,t);
 const rows=[[.026,.030,0],[.022,.0365,0],[.0195,.0405,0],[.0205,.0418,.15]];for(let i=0;i<m;i++){const t=.024+(L-.024)*i/(m-1);rows.push([t,rad(t),1])}
 rows.forEach(([t,r,f],i)=>{for(let k=0;k<=n;k++){const a=(k%n)/n*6.28319,A=(t<.075?lerp(.0016,.0062,sstep(.05,.075,t)):.0062+.003*sstep(.2,.4,t))*f,b=r+A*veck(t,a,s)+(t>.0205&&t<.05&&f?.0012:0)+.0035*Math.sin(a*2+t*14)*sstep(.06,.14,t),sj=f&&t>.046&&t<.052?-.0016:0;P0.push(Math.cos(a)*(b+sj)*1.03,t,Math.sin(a)*(b+sj)*.97);const c=i<2?.16:sj?.55:1;C0.push(c,c,c);U0.push(k/n*.62+s*.37,t*2.1)}});
 for(let i=0;i<rows.length-1;i++)for(let k=0;k<n;k++){const a=i*(n+1)+k,b=a+1,c=a+n+1,e0=b+n+1;ix.push(a,c,b,b,c,e0)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C0,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U0,2));g.setIndex(ix);g.computeVertexNormals();{const N=g.attributes.normal;for(let i=0;i<rows.length;i++){const a=i*(n+1),b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}g=g.toNonIndexed();const fl=part(new THREE.BoxGeometry(.03,.02,.0026,6,2,1),0xb9bba8);{const p=fl.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/.043+(o.fl??2.2),r=.0432+p.getZ(i);p.setXYZ(i,Math.cos(a)*r*1.03,.0365+p.getY(i),Math.sin(a)*r*.97)}fl.computeVertexNormals();fl.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.count*2).fill(.31),2))}
 g=mergeGeometries([g,fl]);g.applyQuaternion(q0);g.translate(w[0],w[1],w[2]);g.sl=true;return g}
