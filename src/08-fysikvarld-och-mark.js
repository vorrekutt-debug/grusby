/* ───────────── Fysikvärld och mark ───────────── */
await RAPIER.init();
const world=new RAPIER.World({x:0,y:-9.81,z:0}),events=new RAPIER.EventQueue(true);world.timestep=1/60;
/* En fråga till en kropp som redan är borttagen låser hela fysikmotorn för gott. Därför byts metoderna ut i samma stund som kroppen
   försvinner: läget är det sista kända, allt annat gör ingenting. */
{const nolla=()=>({x:0,y:0,z:0}),dod=(P0,sv)=>{const o={};for(let p=P0;p&&p!==Object.prototype;p=Object.getPrototypeOf(p))for(const k of Object.getOwnPropertyNames(p)){if(k==='constructor'||k in o)continue;const d=Object.getOwnPropertyDescriptor(p,k);if(typeof d.value==='function')o[k]=sv[k]||(()=>undefined)}return o};
 const B=dod(RAPIER.RigidBody.prototype,{translation(){return this.dodT||nolla()},worldCom(){return this.dodT||nolla()},nextTranslation(){return this.dodT||nolla()},rotation(){return this.dodR||{x:0,y:0,z:0,w:1}},nextRotation(){return this.dodR||{x:0,y:0,z:0,w:1}},linvel:nolla,angvel:nolla,velocityAtPoint:nolla,localCom:nolla,isValid:()=>false,isSleeping:()=>true,isEnabled:()=>false,mass:()=>1,invMass:()=>0,bodyType:()=>1,isDynamic:()=>false,isFixed:()=>true,isKinematic:()=>false,numColliders:()=>0,linearDamping:()=>0,angularDamping:()=>0,gravityScale:()=>1}),
 C=dod(RAPIER.Collider.prototype,{translation:nolla,rotation:()=>({x:0,y:0,z:0,w:1}),isValid:()=>false,isEnabled:()=>false,isSensor:()=>false,parent:()=>null,shapeType:()=>-1,halfExtents:nolla,mass:()=>0,volume:()=>0,density:()=>0,friction:()=>0,restitution:()=>0,collisionGroups:()=>0,solverGroups:()=>0,castRay:()=>-1,castRayAndGetNormal:()=>null,intersectsRay:()=>false,containsPoint:()=>false}),
 rb=world.removeRigidBody.bind(world),rc=world.removeCollider.bind(world);
 world.removeRigidBody=b=>{if(!b||b.borta)return;if(!b.isValid()){b.borta=true;return}const t=b.translation(),r=b.rotation(),L=[];for(let i=b.numColliders()-1;i>=0;i--){const c=b.collider(i);if(c)L.push(c)}rb(b);b.borta=true;b.dodT=t;b.dodR=r;Object.setPrototypeOf(b,B);for(const c of L){c.borta=true;Object.setPrototypeOf(c,C)}};
 world.removeCollider=(c,w)=>{if(!c||c.borta)return;rc(c,w);c.borta=true;Object.setPrototypeOf(c,C)}}
const colMap=new Map(),dyns=[],structs=[],objs=[],todo=[];
const GN=600,GH=GN/2,GB=400,ROAD=[-56,0,56],heights=new Float32Array((GN+1)**2),burn=new Float32Array((GN+1)**2);
const gi=(x,z)=>z+x*(GN+1);
let groundDirty=true;
/* utanför kärnan: rutnätet i 08-geografi */
var UTH;function uteHojd(x,z){const a=clamp((x+2044)/8,0,511.999),b=clamp((z+2044)/8,0,511.999),i=a|0,j=b|0,f=a-i,g=b-j,k=i*513+j,T=UTH;return f+g<=1?T[k]+f*(T[k+513]-T[k])+g*(T[k+1]-T[k]):T[k+514]+(1-f)*(T[k+1]-T[k+514])+(1-g)*(T[k+513]-T[k+514])}
function groundH(x,z){if(UTH&&(x>GH||x<-GH||z>GH||z<-GH))return uteHojd(x,z);x+=GH;z+=GH;x=clamp(x,0,GN-.001);z=clamp(z,0,GN-.001);const i=x|0,j=z|0,f=x-i,g=z-j;return lerp(lerp(heights[gi(i,j)],heights[gi(i+1,j)],f),lerp(heights[gi(i,j+1)],heights[gi(i+1,j+1)],f),g)}
const rdx=(x,z)=>{x=Math.abs(x);z=Math.abs(z);let d=x;if(z<60)d=Math.min(d,Math.abs(x-56));if(z<134)d=Math.min(d,Math.abs(x-130));return d},road2=(x,z)=>Math.min(rdx(x,z),rdx(z,x));
function onWalk(x,z){const d=road2(x,z);return d>4&&d<6.5&&Math.abs(x)<63&&Math.abs(z)<63}
/* Terräng i lager: landH = stora höjder som gatorna följer, sedan granithällar, småkullar, tomter, skyttegravar och sist strömmen */
const WATER=-2.1,BED=-4.4;
const TRENCH=[[22,88]],TR2=[[64,96]];
const PADS=[[80,-70,13],[-104,-108,13],[-16,107,12],[112,-60,19],[36,118,0],[-69,50,10],[-71,15,7],[11,88,7],[-26,-18,7],[28,22,7],[38,-28,7],[-36,28,7]];
/* Tunnelbanenedgångar som skyddsrum: [x, z, vridning, namn]. En ramp leder ner till ett rum två meter under gatan, öppningen vetter mot lokala -z */
const TBANA=[[-26,-18,0,'Sergels torg'],[28,22,0,'Östermalmstorg'],[38,-28,Math.PI/2,'Hötorget'],[-36,28,-Math.PI/2,'Gamla stan'],[-71,15,Math.PI,'Rådhuset']];
const tbL=(t,x,z)=>{const c=Math.cos(t[2]),s=Math.sin(t[2]),a=x-t[0],b=z-t[1];return[a*c-b*s,a*s+b*c]};
const tbDjup=(x,z)=>{let d=0;for(const t of TBANA){if(Math.abs(x-t[0])>7||Math.abs(z-t[1])>7)continue;const[a,b]=tbL(t,x,z);if(Math.abs(a)<2.5&&b>-4.5&&b<4.5)d=Math.max(d,2*clamp((b+4)/4,0,1))}return d};
/* i skyddsrum: under taket och nere i rummet */
const iSkydd=p=>iStn(p)||iKall(p)||TBANA.some(t=>{const[a,b]=tbL(t,p.x,p.z);return Math.abs(a)<2.2&&b>-1.2&&b<4.4&&p.y<landH(p.x,p.z)+1});
/* Sektorer [namn, x0, z0, x1, z1] och de tre nyckelpunkterna */
const SEKTOR=[['Slussen',-20,38,20,84],['Kungsholmen',-77,4,-56,64],['Gamla stan',-126,4,-77,64],['Norrmalm',-56,-62,0,38],['Östermalm',0,-62,56,62],['Södermalm',-130,80,-6,190],['Söder',-6,80,130,190],['Vasastan',-60,-192,0,-66],['Värtahamnen',0,-130,130,-62],['Gärdet',56,-62,134,64],['Hammarby',134,-120,192,10],['Bromma',-300,-300,-214,300],['Essingen',-214,-300,-60,-192],['Solna',-60,-300,120,-192],['Traneberg',-214,-60,-130,60]];
const sektor=p=>Math.max(Math.abs(p.x),Math.abs(p.z))>GH?uteSek(p.x,p.z):SEKTOR.find(s=>p.x>=s[1]&&p.z>=s[2]&&p.x<s[3]&&p.z<s[4])?.[0]||'Innerstaden';
const PUNKT=[{id:'A',namn:'Slussen',x:0,z:50,r:13},{id:'B',namn:'Rådhuset',x:-59,z:48,r:13},{id:'C',namn:'Ledningscentralen',x:-18,z:-12,r:14}];
/* granithällar [x, z, radie, höjd] */
const ROCK=[[-165,-62,30,19]];/* Observatoriekullen: här står luftvärnet */
/* stadsdelar utanför kärnan [x0, z0, x1, z1, kullersten]: marken jämnas till gatunivå */
const DIST=[[-124,8,-77,60,1],[-124,88,-62,125,1],[-56,-190,-10,-138,0],[138,-112,188,-14,0]];
const distD=(x,z,pav)=>{let m=99;for(const[a,b,c,d,k]of DIST)if(!pav||k)m=Math.min(m,Math.max(a-x,x-c,b-z,z-d));return m};
const segD=(x,z,L)=>{let m=99;for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[c,d]=L[i+1],ex=c-a,ez=d-b,t=clamp(((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez),0,1);m=Math.min(m,Math.hypot(x-a-ex*t,z-b-ez*t))}return m};
const chanZ=x=>{const a=Math.abs(x);return 71+(a>70?2.2*Math.sin((a-70)*.05):0)},chanW=x=>6.5+1.5*sstep(70,110,Math.abs(x))+19*sstep(138,164,-x);
const bridgeD=x=>Math.min(Math.abs(x),Math.abs(Math.abs(x)-130)); // avstånd till närmaste bro
const slip=(x,m=2.6)=>Math.abs(Math.abs(x)-31)<m; // båtramper i kajen
/* Inloppet mot Bromma: norrut från strömmen, bred nog för amfibiefordon */
const inX=z=>-200+2.2*Math.sin(z*.045),INW=10.5,INZ=[-250,-238],inS=(x,z)=>z<INZ[0]||z>84?99:Math.abs(x-inX(z))-INW;
/* Tranebergsbrons vägbank finns kvar tills bron sprängs */
const BRO={hel:true};
function inlopp(x,z){return sstep(3.5,-3.5,inS(x,z))*sstep(INZ[0],INZ[1],z)*(BRO.hel?sstep(4.7,5.7,Math.abs(z)):1)}
/* Plana ytor [x0, z0, x1, z1]: flygplatsen och sjukhuset */
const FLAT=[[-298,-292,-214,-9],[5,-293,92,-206],[-48,-250,-5,-214],[-266,8,-234,48]];
const flatD=(x,z)=>{let m=99;for(const[a,b,c,d]of FLAT)m=Math.min(m,Math.max(a-x,x-c,b-z,z-d));return m};
/* Tunnelbanestationer i bergrum: [x, z, vridning, namn]. En ramp leder in i berget, perrongen ligger strax över vattenytan */
const STN=[[-22,-232,-Math.PI/2,'Karolinska'],[-250,24,0,'Brommaplan']];
function stnH(x,z,h){for(const t of STN){if(Math.abs(x-t[0])>24||Math.abs(z-t[1])>24)continue;const[a,b]=tbL(t,x,z),d=Math.max(Math.abs(a)-6,-1-b,b-15);if(d<7)h=lerp(h,3.4,sstep(6,.5,d));if(b>-9&&b<13.4&&Math.abs(a)<(b<0?2.6:5.4))h=-1.7*clamp((b+9)/8,0,1)}return h}
const iStn=p=>STN.some(t=>{const[a,b]=tbL(t,p.x,p.z);return Math.abs(a)<5.4&&b>0&&b<13.4&&p.y<2.6});
/* Hårdgjorda ytor utanför gatunätet. Samma rutor står i markens shader. */
const HARD=[[-290,-284,-270,-20],[-262.5,-281,-253.5,-24],[-271,-280,-253,-271],[-271,-154,-253,-145],[-271,-33,-253,-24],[-254,-286,-217,-58],[-241,-60,-233,-3],[3,-262,61,-208],[-218,-206,-206,-198],[-30,-206,3,-198],[-44,-237,-4,-227],[-255,3,-245,41]];
const hardD=(x,z)=>{let m=99;for(const[a,b,c,d]of HARD)m=Math.min(m,Math.max(a-x,x-c,b-z,z-d));return m};
/* 0 på land, 1 mitt i strömmen */
function chan(x,z){return Math.max(inlopp(x,z),chan0(x,z))}
function chan0(x,z){const d=Math.abs(z-chanZ(x)),w=chanW(x),n=sstep(66,74,Math.abs(x));let a=lerp(.35,3.5,n),b=lerp(.65,3.5,n);if(slip(x,4.2))b=6;return sstep(w+a,w-b,d)*sstep(4.7,5.7,bridgeD(x))*(x<0?sstep(-213,-205,x):sstep(192,176,x))}
const shore=(x,z)=>Math.min(x<-214?99:Math.abs(z-chanZ(x))-chanW(x),inS(x,z));
function landH(x,z){const m=Math.max(Math.abs(x),Math.abs(z)),s=sstep(2,34,shore(x,z));
 return(7*sstep(57,-44,z)-3.4*sstep(-62,-112,z)+s*(1.1*Math.sin(x*.031+.6)*Math.cos(z*.02)+.9)+sstep(60,-24,z)*(2.6*sstep(62,122,-x)-2.2*sstep(62,122,x)))*sstep(195,140,m)}
function rockAt(x,z){let h=0;for(const[a,b,r,k]of ROCK){const d=Math.hypot(x-a,z-b);if(d>r*1.25)continue;h=Math.max(h,k*sstep(r,r*.3,d+(vn(x*.11+70,z*.11+70,512,31)-.5)*r*.45))}return h*sstep(6.5,15,road2(x,z))*sstep(0,8,flatD(x,z))}
function terrain(x,z){const m=Math.max(Math.abs(x),Math.abs(z)),L=landH(x,z),rd=road2(x,z),sh=shore(x,z);const k=sstep(68,86,m)*sstep(6,17,rd)*sstep(0,14,GH-3-m)*sstep(1,16,sh)*sstep(1,11,distD(x,z))*sstep(0,16,flatD(x,z));
 let h=L;const g=rockAt(x,z)*sstep(0,14,GH-3-m);if(g>0)h+=g+(fbm((x+200)/400,(z+200)/400,60,3,410)-.44)*3.2*clamp(g/3,0,1);
 for(const p of PADS){const w=(1-sstep(p[2],p[2]+8,Math.hypot(x-p[0],z-p[1])))*sstep(6.5,11,rd);if(w>0)h=lerp(h,landH(p[0],p[1]),w)}
 return stnH(x,z,lerp(h,BED,chan(x,z))-tbDjup(x,z))}
/* gInfo: [granit 0-1, marknivå före kratrar och gravar] */
const base=new Float32Array((GN+1)**2),gInfo=new Float32Array((GN+1)**2*2);
for(let i=0;i<=GN;i++)for(let j=0;j<=GN;j++){const a=gi(i,j),x=i-GH,z=j-GH;base[a]=heights[a]=terrain(x,z);gInfo[a*2]=clamp(rockAt(x,z)/2.2,0,1)-sstep(2,-1,distD(x,z,1));gInfo[a*2+1]=landH(x,z)}
const isWet=(x,z)=>groundH(x,z)<WATER+.25;
/* Husens tomter: [x, z, halv bredd, halvt djup] i världens axlar */
const FOOT=[],inHouse=(x,z,m=0)=>FOOT.some(f=>Math.abs(x-f[0])<f[2]+m&&Math.abs(z-f[1])<f[3]+m);
/* gamla kratrar */
const OLD=[];
const gridB=new Uint16Array(GB*GB),gc=v=>clamp((v+GH)/2|0,0,GB-1);
for(let i=0;i<GB;i++)for(let j=0;j<GB;j++)if(i*2>=GN||j*2>=GN)/* utanför kärnan: öppnas i 20-z-forsvar */gridB[i*GB+j]=1;else if(isWet(i*2-GH+1,j*2-GH+1)||isWet(i*2-GH+1,j*2-GH+.2)||isWet(i*2-GH+1,j*2-GH+1.8))gridB[i*GB+j]++;

const groundMat=new THREE.MeshStandardMaterial({...TX.asphalt});
groundMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{vatt:vattU,gA:{value:TX.grass.map},gN:{value:TX.grass.normalMap},vA:{value:TX.jord.map},vNm:{value:TX.gravel.normalMap},nt:{value:noiseT},cA:{value:TX.cobble.map},cN:{value:TX.cobble.normalMap},kmT:{value:kmT}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float burn;attribute vec2 info;varying float vBu;varying vec2 vI;varying vec3 vW,vH,vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBu=burn;vI=info;vW=position;vH=position;vN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vBu;varying vec2 vI;varying vec3 vW,vH,vN;uniform sampler2D gA,gN,vA,vNm,nt,cA,cN,kmT;float ste,spr=0.,brn=0.,plt=0.;float kG,kV,kC;
 float bx(vec2 p,float a,float b,float c,float d){return max(max(a-p.x,p.x-c),max(b-p.y,p.y-d));}
 float hart(vec2 p){return min(min(min(min(min(min(min(min(min(min(min(min(99.,bx(p,-290.0,-284.0,-270.0,-20.0)),bx(p,-262.5,-281.0,-253.5,-24.0)),bx(p,-271.0,-280.0,-253.0,-271.0)),bx(p,-271.0,-154.0,-253.0,-145.0)),bx(p,-271.0,-33.0,-253.0,-24.0)),bx(p,-254.0,-286.0,-217.0,-58.0)),bx(p,-241.0,-60.0,-233.0,-3.0)),bx(p,3.0,-262.0,61.0,-208.0)),bx(p,-218.0,-206.0,-206.0,-198.0)),bx(p,-30.0,-206.0,3.0,-198.0)),bx(p,-44.0,-237.0,-4.0,-227.0)),bx(p,-255.0,3.0,-245.0,41.0));}
 float rx(vec2 w){w=abs(w);float d=w.x;if(w.y<60.)d=min(d,abs(w.x-56.));if(w.y<134.)d=min(d,abs(w.x-130.));return d;}float pud;`)
 .replace('#include <map_fragment>',`
 vec2 w=vW.xz;float n=texture2D(nt,w*.031).r,n2=texture2D(nt,w*.13).g;vec2 rr=vec2(rx(w),rx(w.yx));float mw=max(abs(w.x),abs(w.y));float r=min(rr.x,rr.y);
 float hd=1.-smoothstep(-.05,.05,hart(w));float road=max(1.-smoothstep(3.96,4.04,r),hd);
 vec2 bc=abs(abs(w)-28.);float yard=(1.-smoothstep(5.,9.,max(bc.x,bc.y)+(n-.5)*9.));
 if(w.x<0.&&w.y<0.&&mw<56.)yard=1.;float war=0.;float rg=step(63.,mw);vec3 km=texture2D(kmT,(w+300.)/600.).rgb;
 kV=max(yard*(1.-road),smoothstep(.62,.7,n2)*.5*(1.-road));kG=(1.-road)*(1.-kV);kV*=1.-rg;kG=mix(kG,(1.-road)*smoothstep(.4,.6,km.g),rg);ste=rg*(1.-road)*smoothstep(.35,.65,km.r);
 vec2 w2=mat2(.8,.6,-.6,.8)*w;vec3 c=mix(texture2D(map,w*.33).rgb,texture2D(map,w2*.21).rgb,smoothstep(.4,.6,n))*(.75+n*.5);{float ol=smoothstep(.74,.86,texture2D(nt,w*.21+.7).r+.25*n2);c*=1.-.45*ol*road;}
 float wear=smoothstep(.35,.6,n2);vec2 al=w;
 /* asfaltens detaljer nära kameran: sten i bindemedlet, sprickor, lagningar och brunnslock */
 {float nara=1.-smoothstep(14.,45.,length(vViewPosition)),s1=texture2D(nt,w*2.3).g,s2=texture2D(nt,w*5.1+.3).r;c*=1.+nara*((s1-.5)*.5+(s2-.5)*.35);
  float a1=texture2D(nt,w*.043+texture2D(nt,w*.21).rg*.05).r,a2=texture2D(nt,w*.037+.5+texture2D(nt,w*.27).gr*.05).g;spr=(1.-smoothstep(.0,.0045,abs(a1-.5)))*smoothstep(.45,.62,texture2D(nt,w*.011).r)+(1.-smoothstep(.0,.0035,abs(a2-.47)))*smoothstep(.52,.66,texture2D(nt,w*.013+.4).g);spr=clamp(spr,0.,1.);c*=1.-.62*spr*nara;
  vec2 q=w/vec2(11.,15.),i=floor(q),f=fract(q)-.5;float r0=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),r3=fract(r0*57.3),r4=fract(r0*91.7);if(r0>.66){vec2 z=abs(f)-vec2(.14+.2*r3,.07+.24*r4);float p=max(z.x*11.,z.y*15.);c*=p<0.?.66:1.;c*=1.-.6*(1.-smoothstep(.02,.07,abs(p)));}
  vec2 m=(q-i-vec2(.3+.4*r3,.3+.4*r4))*vec2(11.,15.);float Rr=length(m);if(r0<.3&&Rr<.36&&r<3.4){float mo=step(.45,fract(m.x*9.))*step(.45,fract(m.y*9.));c=mix(vec3(.035),vec3(.13,.125,.12),mo*.7+.15)*(Rr>.3?.5:1.);brn=1.;}}
 float ln=0.;if(rr.x<4.&&rr.y>9.)ln=step(rr.x,.07)*step(.45,fract(w.y/6.));if(rr.y<4.&&rr.x>9.)ln=max(ln,step(rr.y,.07)*step(.45,fract(w.x/6.)));
 if(mw<66.&&rr.x<3.6&&rr.y>5.&&rr.y<7.6)ln=step(.5,fract(w.x*.9));if(mw<66.&&rr.y<3.6&&rr.x>5.&&rr.x<7.6)ln=step(.5,fract(w.y*.9));
 /* Bromma: betongplattor, bana med trösklar, mittlinje och svarta sättningsspår, gula taxilinjer */
 if(hd>.5&&w.x<-200.){float rw=bx(w,-290.,-284.,-270.,-20.),lx=w.x+280.,lz=w.y+152.;vec2 sl=abs(fract(w/5.)-.5);float fog=smoothstep(.488,.497,max(sl.x,sl.y));
  if(rw<0.){c*=.8;ln=step(abs(lx),.35)*step(.45,fract(w.y/18.))*step(abs(lz),104.);ln=max(ln,step(abs(abs(lx)-9.2),.3));ln=max(ln,step(abs(abs(lz)-121.),7.)*step(.42,fract(lx/2.2))*step(abs(lx),8.4));ln=max(ln,step(abs(abs(lz)-88.),8.)*step(abs(abs(lx)-4.6),1.));
   float sp=smoothstep(60.,20.,abs(abs(lz)-84.))*smoothstep(1.5,.2,abs(abs(lx)-2.6))*(.4+.6*texture2D(nt,vec2(w.x*.9,w.y*.012)).r);c*=1.-.72*sp;ln*=1.-.6*sp;}
  else{c=c*1.35+vec3(.035);c*=1.-.45*fog;float gul=step(abs(w.x+258.),.12);gul=max(gul,step(abs(w.x+235.),.12)*step(w.y,-62.));gul=max(gul,step(-271.,w.x)*step(w.x,-235.)*max(step(abs(w.y+275.5),.12),max(step(abs(w.y+149.5),.12),step(abs(w.y+28.5),.12)*step(w.x,-258.))));c=mix(c,vec3(.62,.42,.04),gul*.85);}}
 c=mix(c,vec3(.6),ln*(.35+.5*wear));
 c*=1.-.25*smoothstep(1.3,.0,abs(abs(r-2.)-.8))*(1.-ln);
 vec3 g=texture2D(gA,w*.21).rgb*(.6+texture2D(gA,w*.037).g*2.2),v=texture2D(vA,w*.3).rgb*(.7+n*.5);
 c*=1.-.34*rg*(1.-road);c=mix(mix(c,v,kV),g,kG);{vec3 pl=texture2D(cA,w*.5).rgb*(.55+.6*n);vec2 pg0=w*vec2(1.43,2.86);pg0.x+=.5*mod(floor(pg0.y),2.);vec2 pi0=floor(pg0),pf=abs(fract(pg0)-.5);float pr0=fract(sin(dot(pi0,vec2(41.3,17.7)))*9543.1);plt=ste;float fg0=max(smoothstep(.478,.492,pf.x),smoothstep(.455,.485,pf.y));vec3 sl=mix(vec3(.168,.165,.16),vec3(.2,.188,.172),pr0)*(.8+.3*pr0)*(.66+.55*n2)*(.86+.3*texture2D(nt,w*1.9).g)*(1.-.72*fg0);sl*=1.-.3*smoothstep(.55,.75,texture2D(nt,w*.07+.2).r);c=mix(c,mix(sl,pl,smoothstep(.45,.55,n)*.25),ste);c=mix(c,vec3(.44,.43,.41)*(.7+.5*n2),rg*(1.-road)*smoothstep(.4,.6,km.b)*(1.-step(.5,km.g)));}
 float fld=0.;
 vec3 soil=vec3(.17,.118,.075)*(.55+n2*.9);
 float tw=smoothstep(.25,1.4,abs(vH.y-vI.y<-.6&&vI.x<.1?1.4:0.));c=mix(c,soil*.8,tw);
 c=mix(c,c*vec3(.72,.68,.6)+vec3(.02,.014,.008),road*smoothstep(.42,.62,n)*.8);
 pud=smoothstep(.565,.6,texture2D(nt,w*.052+.37).r+(1.-vH.y*0.)*.0)*step(.985,vN.y)*0.;pud*=1.-hd*(1.-smoothstep(.66,.7,texture2D(nt,w*.052+.37).r));float damp=.25*smoothstep(.5,.6,texture2D(nt,w*.052+.37).r)*road;c*=1.-.42*damp;c=mix(c,c*vec3(.3,.29,.27),pud);
 c=mix(c,vec3(.115,.085,.06)*(.5+n2*1.2),smoothstep(.35,.75,vBu+n2*.25-.1));c*=1.-.62*smoothstep(.02,.5,vBu+(n2-.5)*.2)*(1.-smoothstep(.55,1.,vBu)*.6);
 /* kullersten i gamla stan: förskjutna rader med mörka fogar */
 float torg=(1.-road)*smoothstep(-4.,-5.,max(w.x,w.y))*smoothstep(-51.,-50.,min(w.x,w.y));
 float cob=max(smoothstep(.35,.6,-vI.x)*(1.-road),torg);{vec3 cs=texture2D(cA,w*.5).rgb*(.72+.6*n2);
 /* Sergels torg: trekantsmönstret i ljus och mörk sten */
 vec2 tq=(w+vec2(19.,13.))/2.4;float pl=step(max(abs(w.x+19.)*.8,abs(w.y+13.)),9.)*torg;float tri=step(fract(tq.y),1.-2.*abs(fract(tq.x+.5*floor(tq.y))-.5));cs=mix(cs,cs*mix(.42,1.75,tri),pl);
 c=mix(c,cs,cob);kG*=1.-cob;kV*=1.-cob;pud*=1.-.45*cob;kC=cob;}
 /* granit: grårosa med sprickor, mossa och lavar på flackare ytor */
 float gk=clamp(max(vI.x*smoothstep(.35,.6,vI.x+(n-.5)*.7),smoothstep(.86,.76,vN.y)*step(4.8,r)*step(vI.y-.4,vH.y)),0.,1.)*(1.-road);
 float gn1=texture2D(nt,w*.09+vH.y*.05).r,gn2=texture2D(nt,w*.6).g,cr=smoothstep(.03,.0,abs(texture2D(nt,w*.045+vH.y*.02).r-.5));
 vec3 gr=mix(vec3(.105,.103,.102),vec3(.165,.138,.127),gn1)*(.55+gn2*.85)*(1.-.55*cr);gr=mix(gr,vec3(.115,.135,.055)*(.6+n2),smoothstep(.8,.95,vN.y)*smoothstep(.4,.55,n2+.12*gn1));
 c=mix(c,gr,gk);kG*=1.-gk;
 /* blöt strandkant och slam under ytan */
 float wetk=smoothstep(-1.55,-1.95,vH.y);c=mix(c,vec3(.075,.07,.055)*(.6+n2*.8),wetk);
 diffuseColor.rgb*=c;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(texture2D(roughnessMap,vW.xz*.33).g*(.75+.3*texture2D(nt,vW.xz*.05).r),.96,max(max(kG,kV),smoothstep(0.,.4,vBu)));roughnessFactor=mix(roughnessFactor*(1.-.25*pud),.035,pud);roughnessFactor*=1.-.6*vatt*(1.-.6*max(kG,kV));diffuseColor.rgb*=1.-.3*vatt;')
 .replace('#include <normal_fragment_maps>',`vec3 gn=mix(mix(texture2D(normalMap,vW.xz*.33).xyz,texture2D(vNm,vW.xz*.3).xyz,kV),texture2D(gN,vW.xz*.21).xyz,kG);gn=mix(gn,texture2D(cN,vW.xz*.5).xyz,kC)*2.-1.;
 mat3 tb=mat3(normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz),normal);gn.xy*=(1.-pud*.985)*mix(.55,1.,max(max(kG,kV),kC))*(1.-.6*plt);normal=normalize(tb*vec3(gn.xy,gn.z));
 {/* fasade kanter på plattorna, sprickor som kanter */float na=1.-smoothstep(10.,40.,length(vViewPosition));if(plt>.3){vec2 g=vW.xz*vec2(1.43,2.86);g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=fract(g)-.5;float r=fract(sin(dot(i,vec2(41.3,17.7)))*9543.1);vec2 b=sign(f)*vec2(smoothstep(.45,.49,abs(f.x)),smoothstep(.42,.485,abs(f.y)))*.55+(vec2(r,fract(r*7.3))-.5)*.05;normal=normalize(normal+(viewMatrix*vec4(b.x,0.,b.y,0.)).xyz*na*plt);}}`)
 /* alfakanalen bär hur mycket ytan speglar: blanka pölar, läses i 22 */
 .replace('#include <dithering_fragment>','gl_FragColor.a=1.-pud*.9;');s.fragmentShader='uniform float vatt;\n'+s.fragmentShader};
const gg=new THREE.BufferGeometry(),gPos=new Float32Array((GN+1)**2*3),gNor=new Float32Array((GN+1)**2*3),gUv=new Float32Array((GN+1)**2*2);
{for(let i=0;i<=GN;i++)for(let j=0;j<=GN;j++){const a=gi(i,j);gPos[a*3]=i-GH;gPos[a*3+1]=heights[a];gPos[a*3+2]=j-GH;gNor[a*3+1]=1}
 gg.setAttribute('position',new THREE.BufferAttribute(gPos,3));gg.setAttribute('normal',new THREE.BufferAttribute(gNor,3));gg.setAttribute('uv',new THREE.BufferAttribute(gUv,2));gg.setAttribute('burn',new THREE.BufferAttribute(burn,1));gg.setAttribute('info',new THREE.BufferAttribute(gInfo,2))}
/* Marken ritas och kolliderar i rutor: bara synliga rutor ritas och bara träffade rutor byggs om efter en explosion */
const CH=100,NC=GN/CH,rutor=[],grH=new Set(),isGround=c=>grH.has(c.handle);
for(let a=0;a<NC;a++)for(let b=0;b<NC;b++){const ix=new Uint32Array(CH*CH*6);let k=0;for(let i=a*CH;i<a*CH+CH;i++)for(let j=b*CH;j<b*CH+CH;j++){const p=gi(i,j),r=gi(i+1,j);ix.set([p,p+1,r,r,p+1,r+1],k);k+=6}
 const g=new THREE.BufferGeometry();for(const n in gg.attributes)g.setAttribute(n,gg.attributes[n]);g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(V((a+.5)*CH-GH,4,(b+.5)*CH-GH),CH*.72+16);
 const m=new THREE.Mesh(g,groundMat);m.receiveShadow=true;scene.add(m);rutor.push({a,b,c:null,ny:true})}
function rebuildGround(){groundDirty=false;for(const r of rutor){if(!r.ny)continue;r.ny=false;const h=new Float32Array((CH+1)**2);for(let i=0;i<=CH;i++){const s=gi(r.a*CH+i,r.b*CH);h.set(heights.subarray(s,s+CH+1),i*(CH+1))}if(r.c){grH.delete(r.c.handle);world.removeCollider(r.c,true)}
 r.c=world.createCollider(RAPIER.ColliderDesc.heightfield(CH,CH,h,{x:CH,y:1,z:CH}).setTranslation((r.a+.5)*CH-GH,0,(r.b+.5)*CH-GH).setFriction(.95));grH.add(r.c.handle)}}
function smutsa(x0,x1,z0,z1){groundDirty=true;for(const r of rutor)if(x1>=r.a*CH&&x0<=(r.a+1)*CH&&z1>=r.b*CH&&z0<=(r.b+1)*CH)r.ny=true}
function normals(x0,x1,z0,z1){for(let i=Math.max(1,x0);i<=Math.min(GN-1,x1);i++)for(let j=Math.max(1,z0);j<=Math.min(GN-1,z1);j++){const a=gi(i,j);gPos[a*3+1]=heights[a];const nx=heights[gi(i-1,j)]-heights[gi(i+1,j)],nz=heights[gi(i,j-1)]-heights[gi(i,j+1)],k=1/Math.hypot(nx,2,nz);gNor[a*3]=nx*k;gNor[a*3+1]=2*k;gNor[a*3+2]=nz*k}
 const s=Math.max(0,x0)*(GN+1),n=(Math.min(GN,x1)-Math.max(0,x0)+1)*(GN+1);for(const[k,c]of[['position',3],['normal',3],['burn',1]]){const t=gg.attributes[k];t.clearUpdateRanges();t.addUpdateRange(s*c,n*c);t.needsUpdate=true}}
function crater(p,r,dep){if(Math.max(Math.abs(p.x),Math.abs(p.z))>GH+6)return;NET.krat(p.x,p.z,r,dep);const x0=Math.floor(p.x+GH),z0=Math.floor(p.z+GH),m=Math.ceil(r*2.4);
 for(let i=x0-m;i<=x0+m;i++)for(let j=z0-m;j<=z0+m;j++){if(i<1||j<1||i>=GN||j>=GN)continue;const d=Math.hypot(i-GH-p.x,j-GH-p.z)/r,a=gi(i,j);
  if(d<1)heights[a]=Math.max(base[a]-4.5,heights[a]-dep*(1-d*d));else if(d<1.6)heights[a]+=dep*.14*(1.6-d);
  burn[a]=Math.min(1,Math.max(burn[a],d<1.25?1:clamp(1.25-(d-1.25)*.8,0,1)*.6))}
 normals(x0-m-1,x0+m+1,z0-m-1,z0+m+1);smutsa(x0-m-1,x0+m+1,z0-m-1,z0+m+1)}
for(const[x,z,k]of OLD)crater({x,z},k,k*.36);normals(0,GN,0,GN);for(const k in gg.attributes)gg.attributes[k].clearUpdateRanges();
rebuildGround();
/* Gränsen sköts med keepIn() i stället för väggar: kolliderare längs hela kanten gjorde fysiksteget dubbelt så dyrt */
const keepIn=(p,ute)=>{if(ute){p.x=clamp(p.x,SPX[0]-60,SPX[1]+60);p.z=clamp(p.z,SPZ[0]-60,SPZ[1]+60);return}const m=GH-6;p.x=clamp(p.x,-m,m);p.z=clamp(p.z,-m,498)};
{const u=world.queryPipeline.update.bind(world.queryPipeline);let k=0;world.queryPipeline.update=c=>{if(k++%3===0)u(c)}}
/* ── Vattnet ──
   Gerstnervågor i fem längder. Samma vågor räknas i skuggaren och i vag(x, z), så att båtar och simmare följer ytan som syns.
   Ytan ritas av ett cirkelrunt nät kring kameran, tätast närmast. Strömmen i kärnan är smal och har lägre vågor än fjärdarna. */
const watU={value:0},vatU={value:0},vagK={value:1},hYt={value:null},hKa={value:null};let watMat,watMesh;
const VLG=[[19,.17,.35,.94],[11.5,.11,-.5,.87],[7.1,.07,.8,.6],[4.4,.042,-.94,.34],[2.7,.024,.1,-1]].map(([L,a,x,z])=>{const k=6.28318/L,l=Math.hypot(x,z);return{k,a,x:x/l,z:z/l,w:Math.sqrt(9.81*k)}});
const vagA=(x,z)=>vagK.value*lerp(.24,1,sstep(300,370,Math.max(Math.abs(x),Math.abs(z))));
/* vattenytans höjd just nu */
function vag(x,z){const A=vagA(x,z);let y=0;for(const v of VLG)y+=v.a*Math.sin(v.k*(v.x*x+v.z*z)-v.w*watU.value);return WATER+y*A}
{const N=112,S=168,p=[],ix=[],rr=[0];for(let i=1;i<N;i++)rr.push(.7*(Math.pow(1.0725,i)-1)/.0725*.62);for(let i=0;i<N;i++)for(let j=0;j<=S;j++){const a=j/S*6.28318;p.push(Math.cos(a)*rr[i],0,Math.sin(a)*rr[i])}for(let i=0;i<N-1;i++)for(let j=0;j<S;j++){const a=i*(S+1)+j,b=a+S+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);
 const m=watMat=new THREE.MeshStandardMaterial({color:0x0e1b1e,roughness:.06,metalness:0,envMapIntensity:1.5,side:THREE.DoubleSide}),f=v=>v.toFixed(4);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nt:{value:noiseT},wt:watU,vk:vagK,hYt,hKa});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
  varying vec3 vW,vWN;varying float vKam;uniform float wt,vk;`).replace('#include <begin_vertex>',`vec3 transformed=position;vec2 wp=(modelMatrix*vec4(position,1.)).xz;float rd=length(position.xz),AM=vk*mix(.24,1.,smoothstep(300.,370.,max(abs(wp.x),abs(wp.y))));vec3 dp=vec3(0.);vec2 dn=vec2(0.);float kam=0.;
  ${VLG.map(v=>`{vec2 D=vec2(${f(v.x)},${f(v.z)});float A=${f(v.a)}*AM*(1.-smoothstep(${f(6.28318/v.k*9)},${f(6.28318/v.k*24)},rd)),ph=${f(v.k)}*dot(D,wp)-${f(v.w)}*wt,S=sin(ph),C=cos(ph);dp+=vec3(-D.x*C*A*.5,A*S,-D.y*C*A*.5);dn-=D*${f(v.k)}*A*C;kam+=A*S;}`).join('')}
  transformed+=dp;vW=vec3(wp.x,(modelMatrix*vec4(transformed,1.)).y,wp.y);vWN=vec3(dn.x,1.,dn.y);vKam=kam/max(AM,.05);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vW,vWN;varying float vKam;uniform sampler2D nt,hYt,hKa;uniform float wt,vk;float skum;
  float wh(vec2 p){return texture2D(nt,p*.018+vec2(-wt*.004,wt*.006)).r*2.2+texture2D(nt,p*.055+vec2(wt*.011,wt*.004)).r*1.3+texture2D(nt,p*.17+vec2(-wt*.013,wt*.019)).g*.45+texture2D(nt,p*.47+vec2(wt*.03,-wt*.021)).g*.12;}
  float rk(vec2 p,float a,float b,float c,float d){return max(max(a-p.x,p.x-c),max(b-p.y,p.y-d));}
  /* botten: höjdkartan i kärnan (1 m) och utanför (8 m) */
  float bot(vec2 p){return max(abs(p.x),abs(p.y))<299.?texture2D(hKa,(p.yx+300.5)/601.).r:texture2D(hYt,((p.yx+2044.)/8.+.5)/513.).r;}`)
  .replace('#include <map_fragment>',`{vec2 p=vW.xz;float d=min(rk(p,-296.,42.,296.,114.),rk(p,-232.,-258.,-168.,42.));
  ${VATT.map(r=>`d=min(d,rk(p,${r.map(v=>v.toFixed(1)).join()}));`).join('')}if(d>0.)discard;
  float h=bot(p),djup=${WATER.toFixed(1)}-h,n1=texture2D(nt,p*.11+vec2(wt*.02,-wt*.013)).r,n2=texture2D(nt,p*.43-vec2(wt*.031,wt*.017)).g;
  /* skum: mot kajkant och strand i takt med dyningen, och på de högsta kammarna */
  float sl=smoothstep(2.1+.7*sin(wt*1.1+p.x*.13+p.y*.17),.1,djup)*smoothstep(.36,.62,n1*.6+n2*.5);
  float km=smoothstep(.19,.34,vKam+(n1-.5)*.16)*smoothstep(.5,.72,n2+.12*vk)*smoothstep(.5,1.,vk);
  skum=clamp(sl*.9+km*.75,0.,1.)*(1.-smoothstep(160.,420.,length(vViewPosition)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.062,.042),smoothstep(2.6,.2,djup)*.7)+vec3(.0,.016,.014)*smoothstep(-.1,.35,vKam);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.66),skum);}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.85,skum);')
  .replace('#include <normal_fragment_maps>','{vec2 p=vW.xz;float e=.12,h0=wh(p);float f=.3/(1.+length(vViewPosition)*.02);vec3 wn=normalize(vec3(vWN.x+(h0-wh(p+vec2(e,0.)))/e*f,1.,vWN.z+(h0-wh(p+vec2(0.,e)))/e*f));normal=normalize((viewMatrix*vec4(wn,0.)).xyz)*(gl_FrontFacing?1.:-1.);}')
  .replace('#include <dithering_fragment>','gl_FragColor.a=skum*.8;')};
 watMesh=new THREE.Mesh(g,m);watMesh.position.y=WATER;watMesh.receiveShadow=true;watMesh.frustumCulled=false;scene.add(watMesh)}
const hoTex=(H,n)=>{const d=new Uint16Array(n*n);for(let i=0;i<n*n;i++)d[i]=THREE.DataUtils.toHalfFloat(H[i]);const t=new THREE.DataTexture(d,n,n,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
hKa.value=hoTex(heights,GN+1);
/* Plask när något slår i ytan */
function splash(p,k=1){for(let i=0;i<6+k*6;i++)puff({p:V(p.x,WATER+.05,p.z),v:V(R(-.9,.9)*k,R(1.5,5)*Math.sqrt(k),R(-.9,.9)*k),s0:.07*k,s1:R(.3,.7)*k,l:R(.35,.8),c:[.62,.66,.67],a:.5,g:9.8,dr:.6})}

