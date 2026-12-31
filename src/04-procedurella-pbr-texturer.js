/* ───────────── Procedurella PBR-texturer ───────────── */
const RN=new Float32Array(65536);for(let i=0;i<65536;i++)RN[i]=rnd();
const hsh=(x,y,s=0)=>RN[(Math.imul(x,374761)+Math.imul(y,668265)+s*9973)&65535];
function vn(x,y,p,s){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 const a=((xi%p)+p)%p,b=((yi%p)+p)%p,c=(a+1)%p,d=(b+1)%p;return lerp(lerp(hsh(a,b,s),hsh(c,b,s),fx),lerp(hsh(a,d,s),hsh(c,d,s),fx),fy)}
function fbm(u,v,p,o,s){let a=.5,r=0;for(let i=0;i<o;i++){r+=a*vn(u*p,v*p,p,s+i);p*=2;a*=.5}return r}
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
/* f(u,v) -> [färg 0-1, råhet, höjd]; normalkartan räknas fram ur höjden */
function pbr(f,bump=2,size=512){
 const A=new Uint8ClampedArray(size*size*4),N=new Uint8ClampedArray(size*size*4),G=new Uint8ClampedArray(size*size*4),H=new Float32Array(size*size);
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const [c,r,h]=f(x/size,y/size);H[i]=h;A[i*4]=c[0]*255;A[i*4+1]=c[1]*255;A[i*4+2]=c[2]*255;A[i*4+3]=255;G[i*4+1]=r*255;G[i*4+3]=255}
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const l=H[y*size+(x+size-1)%size],r=H[y*size+(x+1)%size],u=H[((y+size-1)%size)*size+x],d=H[((y+1)%size)*size+x];
  let nx=(l-r)*bump*size/128,ny=(u-d)*bump*size/128;const k=1/Math.hypot(nx,ny,1);N[i*4]=(nx*k*.5+.5)*255;N[i*4+1]=(ny*k*.5+.5)*255;N[i*4+2]=(k*.5+.5)*255;N[i*4+3]=255}
 const t=(d,srgb)=>{const x=new THREE.DataTexture(d,size,size);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.generateMipmaps=true;x.minFilter=THREE.LinearMipmapLinearFilter;x.magFilter=THREE.LinearFilter;x.anisotropy=qi>1?16:8;if(srgb)x.colorSpace=THREE.SRGBColorSpace;x.needsUpdate=true;return x};
 return{map:t(A,1),normalMap:t(N),roughnessMap:t(G)}}
const TX={
 /* kalkputs: rivna drag, svaga skiftningar och enstaka hårsprickor */
 plaster:pbr((u,v)=>{const a=fbm(u,v,5,5,1),b=vn(u*300,v*300,300,9),d=fbm(u*1.0,v,40,3,19),e=vn(u*90,v*30,30,77),cr=Math.abs(fbm(u,v,4,5,40)-.48),crack=sstep(.0045,.001,cr)*sstep(.56,.68,a),fl=sstep(.66,.72,fbm(u,v,6,5,140));
  const c=.86+(a-.5)*.2-d*.07+b*.04-crack*.3-fl*.1;return[[c,c*(.99-fl*.02),c*(.965-fl*.04)],.9+b*.08-a*.06,b*.16+d*.34+e*.16-crack*.35-fl*.25]},.75,1024),
 brick:pbr((u,v)=>{const row=Math.floor(v*28),x=u*8+(row%2)*.5,bi=((Math.floor(x))%8+8)%8,fx=x-Math.floor(x),fy=v*28-row,n=fbm(u,v,32,4,3);
  const e=Math.min(fx*3,(1-fx)*3,fy,1-fy)+(n-.5)*.12,m=sstep(.07,.15,e),t=hsh(bi,row,5);let c=mixc([.42,.17,.11],[.62,.3,.2],t);if(hsh(bi,row,8)>.86)c=[.27,.13,.11];
  c=mixc([.58,.55,.5],c,m);const k=.75+n*.5;return[[c[0]*k,c[1]*k,c[2]*k],.92-m*.08,m*.75+n*.3+vn(u*400,v*400,400,2)*.12]},1.5,1024),
 planks:pbr((u,v)=>{const x=u*10,i=Math.floor(x),f=x-i,g=fbm(u*1,v,1,1,2)*0+vn(u*160,v*6,160,4)*.6+vn(u*80,v*24,80,6)*.4,gap=sstep(0,.05,f)*sstep(1,.95,f),lis=f>.8?1:0,wear=sstep(.55,.75,fbm(u,v,8,5,77));
  const c=(.72+hsh(i,1,3)*.12+g*.2)*(.45+.55*gap);return[[c+wear*.05,c+wear*.05,c+wear*.05],.82-g*.1,gap*.5+lis*.45+g*.14]},2),
 roof:pbr((u,v)=>{const row=Math.floor(v*6),fy=v*6-row,x=u*8,i=Math.floor(x),f=x-i,n=fbm(u,v,24,4,6),w=.5+.5*Math.cos((f-.35)*6.283),l=sstep(0,.12,fy);
  const m=sstep(.52,.7,fbm(u,v,7,5,31));let c=mixc([.36,.15,.1],[.56,.27,.17],hsh(i,row,2)*.7+n*.4);c=mixc(c,[.24,.25,.17],m*.6);const k=(.55+.45*w)*(.5+.5*l);return[[c[0]*k,c[1]*k,c[2]*k],.88,w*.6+fy*.4+n*.1]},3),
 wood:pbr((u,v)=>{const y=v*8,i=Math.floor(y),f=y-i,g=vn(u*8,v*180,180,3)*.6+vn(u*22,v*90,90,4)*.4,gap=sstep(0,.04,f)*sstep(1,.96,f);const c=mixc([.32,.21,.13],[.55,.4,.26],g*.8+hsh(i,3,1)*.3),k=.35+.65*gap;return[[c[0]*k,c[1]*k,c[2]*k],.75+g*.15,gap*.6+g*.25]},1.6),
 concrete:pbr((u,v)=>{const a=fbm(u,v,8,5,5),b=vn(u*200,v*200,200,1),p=vn(u*50,v*50,50,8);const pit=p>.86?1:0,c=.5+a*.22+b*.05-pit*.12;return[[c,c*.985,c*.95],.92,a*.5+b*.15-pit*.35]},1.4),
 paving:pbr((u,v)=>{const x=u*4,y=v*4,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,n=fbm(u,v,40,3,3),e=Math.min(fx,1-fx,fy,1-fy),m=sstep(.012,.035,e),st=fbm(u,v,5,5,12);const c=(.44+hsh(i,j,4)*.1+n*.14-st*.12)*(.4+.6*m);return[[c,c*.98,c*.94],.88,m*.7+n*.22]},1.8),
 metal:pbr((u,v)=>{const a=fbm(u,v,8,5,15),r=sstep(.56,.68,a),n=vn(u*120,v*120,120,2);const c=mixc([.8,.8,.8],[.34,.18,.1],r);return[c,.45+r*.45+n*.05,a*.15-r*.2+n*.05]},1.2),
 sand:pbr((u,v)=>{const w=Math.sin(u*400)*Math.sin(v*400)*.5+.5,a=fbm(u,v,8,5,55),b=vn(u*90,v*90,90,3);const c=.42+a*.2+w*.05-b*.06;return[[c,c*.87,c*.66],.97,w*.35+a*.5]},1.3),
 /* falsad plåt: ståndfalser var 60:e centimeter, tvärfalser i förband, buckling och oxid */
 corr:pbr((u,v)=>{const x=u*4,i=Math.floor(x),f=x-i,s=sstep(.035,.012,Math.min(f,1-f)),y=v*2+(i%2)*.5,g=y-Math.floor(y),t=sstep(.012,.004,Math.min(g,1-g)),a=fbm(u,v,5,5,65),b=fbm(u,v,26,3,12),r=vn(u*70,v*4,4,31),dr=sstep(.55,.85,a*.6+r*.5);
  const c=.74+(a-.5)*.22+(b-.5)*.1-dr*.14-s*.05-t*.16+hsh(i,Math.floor(y)%2,6)*.07;return[[c,c,c*.99],.42+a*.2+dr*.2,s*1.5+t*.35+a*.35+b*.05]},1.7,1024),
 camo:pbr((u,v)=>{const a=fbm(u,v,5,4,101),b=fbm(u,v,7,4,140),d=fbm(u,v,9,4,171),w=(Math.sin(u*640)+Math.sin(v*640))*.25+.5,f=fbm(u,v,10,4,30);let c=[.5,.47,.36];if(a>.5)c=[.33,.35,.22];if(b>.54)c=[.3,.23,.16];if(d>.6)c=[.13,.13,.1];const k=.86+w*.12+f*.12;return[[c[0]*k,c[1]*k,c[2]*k],.95,f*1.2+w*.12]},1.5),
 fabric:pbr((u,v)=>{const w=(Math.sin(u*500)+Math.sin(v*500))*.25+.5,f=fbm(u,v,9,4,33),k=.8+w*.14+f*.16;return[[k,k,k],.86,f+w*.2]},1.1),
 asphalt:pbr((u,v)=>{const s=vn(u*190,v*190,190,1),s2=vn(u*95,v*95,95,2),a=fbm(u,v,5,5,3),cr=sstep(.014,0,Math.abs(fbm(u,v,4,5,60)-.5))*sstep(.45,.6,fbm(u,v,3,2,71));const c=.27+s*.09+s2*.05+a*.12-cr*.16;return[[c,c,c*1.02],.86+s*.1-a*.12,s*.3+s2*.3-cr*.6]},.8,1024),
 grass:pbr((u,v)=>{const a=fbm(u,v,8,5,4),b=vn(u*130,v*130,130,7),d=sstep(.52,.68,fbm(u,v,6,4,90));let c=mixc([.13,.17,.06],[.31,.33,.13],a*.7+b*.4);c=mixc(c,[.3,.23,.14],d*.7);return[c,.97,b*.6+a*.5]},2.2),
 gravel:pbr((u,v)=>{let m=9,id=0;const x=u*44,y=v*44,i=Math.floor(x),j=Math.floor(y);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=((i+a)%44+44)%44,o=((j+b)%44+44)%44,d=Math.hypot(i+a+hsh(p,o,1)-x,j+b+hsh(p,o,2)-y);if(d<m){m=d;id=hsh(p,o,3)}}const k=1-m,a=fbm(u,v,6,4,9),c=(.22+id*.24+a*.14)*(.55+.45*k);return[[c*1.06,c*.98,c*.84],.96,k*.9]},2)
,/* huggen granit i block med smala fogar, två skift per meter */
 granit:pbr((u,v)=>{const r=Math.floor(v*4),y=v*4-r,x=u*2+(r%2)*.5,i=((Math.floor(x))%2+2)%2,f=x-Math.floor(x),e=Math.min(Math.min(f,1-f)*2,Math.min(y,1-y)),m=sstep(.012,.045,e),k=vn(u*230,v*230,230,3),k2=vn(u*120,v*120,120,8),a=fbm(u,v,6,4,14);
  let c=mixc([.47,.45,.44],[.56,.5,.47],hsh(i,r,4));const d=(.86+k*.24-(k2>.74?.22:0)+(a-.5)*.2)*(.5+.5*m);return[[c[0]*d,c[1]*d,c[2]*d],.78+k*.12-a*.06,m*.9+k*.1+k2*.12+a*.15]},1.5,1024),
 berg:pbr((u,v)=>{const a=fbm(u,v,4,6,24),k=vn(u*170,v*170,170,3),cr=sstep(.02,0,Math.abs(fbm(u,v,3,5,81)-.5)),mo=sstep(.56,.7,fbm(u,v,7,4,91));let c=mixc([.36,.35,.35],[.5,.44,.41],a);c=mixc(c,[.3,.33,.17],mo*.55);const d=.8+k*.3-cr*.4;return[[c[0]*d,c[1]*d,c[2]*d],.9,a*1.3+k*.14-cr*.5]},2),
 /* kullersten: rundade gatstenar i förskjutna rader */
 cobble:pbr((u,v)=>{const R0=18,r=Math.floor(v*R0),y=v*R0-r,x=u*13+(r%2)*.5+hsh(r,3,8)*.0,i=((Math.floor(x))%13+13)%13,f=x-Math.floor(x),n=vn(u*150,v*150,150,5),a=fbm(u,v,5,4,44),dx=(f-.5)*2,dy=(y-.5)*2,d=Math.pow(Math.abs(dx),3.4)+Math.pow(Math.abs(dy),3.4),m=sstep(.98,.6,d),h=hsh(i,r,6);
  let c=mixc([.29,.29,.3],[.45,.4,.36],h);if(h>.85)c=[.22,.22,.25];const k=.75+n*.35+(a-.5)*.3;c=mixc([.12,.11,.09],[c[0]*k,c[1]*k,c[2]*k],m);return[c,.94-m*.22+n*.05,m*(1-d*.35)+n*.1+h*.12]},2.1,1024),
 /* svenskt M90: stora kantiga fält i mörkgrönt, ljusgrönt, beige och svartblått */
 m90:pbr((u,v)=>{const vor=(p,s,q)=>{const x=u*p*q,y=v*p,X=Math.floor(x),Y=Math.floor(y);let b=9,id=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const A=((X+i)%(p*q)+p*q)%(p*q),B=((Y+j)%p+p)%p,d=Math.abs(X+i+hsh(A,B,s)-x)*1.0+Math.abs(Y+j+hsh(A,B,s+1)-y)*1.15;if(d<b){b=d;id=hsh(A,B,s+2)}}return id},w=(Math.sin(u*2513)+Math.sin(v*2513))*.25+.5,f=fbm(u,v,10,4,30),a=vor(7,210,1),b=vor(9,320,1),d=vor(6,430,1);
  let c=[.2,.26,.14];if(a>.6)c=[.37,.42,.22];if(b>.74)c=[.6,.54,.38];if(d>.76)c=[.085,.1,.12];const k=.88+w*.1+(f-.5)*.2;return[[c[0]*k,c[1]*k,c[2]*k],.93,f*1.1+w*.1]},1.2,1024)
};
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};

