/* ───────────── Himmel och dygn ─────────────
   Enkel spridning i luft (Rayleigh och Mie) längs siktlinjen, två molnlager med egenskugga, stjärnor och måne.
   SUN är riktningen till det ljus som lyser: solen på dagen, månen på natten. SOL är alltid solen. */
const SOL=V(-.66,.4,.44).normalize(),TID={h:13.2,fart:0,pa:false},LJUS={dag:1,mulen:-.28}/* alltid dagsljus och klart väder */;
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sol:{value:SOL},t:{value:0},fogc:{value:FOG},natt:nattU,mulen:{value:.35},eld:{value:0},skiva:{value:1}},
vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
fragmentShader:`varying vec3 d;uniform vec3 sol,fogc;uniform float t,natt,mulen,eld,skiva;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<6;i++){s+=a*n(p);p=m*p*2.03+17.;a*=.5;}return s;}
/* luftmassa (Kasten och Young) och optiskt djup */
float lm(float y){return 1./(max(y,0.)+.15*pow(93.885-degrees(acos(clamp(y,0.,1.))),-1.253));}
const vec3 bR=vec3(.058,.135,.331),bM=vec3(.0212);
vec3 luft(vec3 v){float mu=dot(v,sol),sy=sol.y;float m=min(lm(max(v.y,.005)),38.),ms=min(lm(max(sy,-.02)+.005),38.);
 vec3 tau=(bR+bM*1.1)*m,sT=exp(-(bR*.75+bM*1.2)*min(ms,34.));float pR=.0597*(1.+mu*mu),g=.78,pM=.1194*(1.-g*g)*(1.+mu*mu)/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
 vec3 S=(bR*pR+bM*pM)/(bR+bM)*(1.-exp(-tau));vec3 c=S*sT*30.*smoothstep(-.16,.12,sy);
 /* skymning: blått uppifrån, rött i horisonten mot solen */
 c+=vec3(.035,.062,.13)*smoothstep(-.3,.1,sy)*(.4+.6*max(v.y,0.));return c;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);float mu=max(dot(v,sol),0.);vec3 c=luft(v);
 float up=smoothstep(-.02,.2,v.y);
 /* natthimmel */
 vec2 sp=v.xz/(abs(v.y)+.35)*90.;vec2 si=floor(sp);float st=h(si);vec2 so=fract(sp)-.5-(vec2(h(si+3.),h(si+7.))-.5)*.7;c+=vec3(.8,.9,1.)*step(.972,st)*smoothstep(.09,.0,length(so))*natt*up*(.4+.6*h(si+11.))*.55;c+=vec3(.0045,.0065,.0125)*natt;
 vec3 mn=normalize(vec3(-sol.x,max(.28,-sol.y),-sol.z));float md=dot(v,mn);c+=(vec3(.85,.9,1.)*smoothstep(.99985,.9999,md)*(.8+.4*n(v.xy*160.))*1.6+vec3(.1,.13,.2)*pow(max(md,0.),240.)*.5)*natt;
 vec3 solC=exp(-(bR+bM)*min(lm(max(sol.y,0.)+.005),30.)*.8)*smoothstep(-.1,.06,sol.y);vec3 lju=solC*1.5+vec3(.05,.065,.1)*natt*.6,sk=fogc*.75+vec3(.05,.07,.1)*(1.-natt)*.5;
 if(v.y>.012){
  /* höga slöjmoln */
  vec2 p=v.xz/(v.y+.12);float ci=fb(p*vec2(.7,2.4)+t*.003+30.);c=mix(c,lju*.75+sk*.6,smoothstep(.56,.92,ci)*.2*smoothstep(.03,.3,v.y));
  /* stackmoln, marschade i fyra skikt för djup */
  float T=0.;vec3 C=vec3(0.);vec3 Ld=normalize(vec3(sol.x,max(sol.y,.12),sol.z));if(natt>.6)Ld=mn;for(int i=0;i<5;i++){float hh=1.+float(i)*.085;vec2 q=v.xz/(v.y+.14)*hh*1.35+t*.006;float k=fb(q),pr=1.-abs(float(i)-1.6)*.13;float dn=smoothstep(.62-.32*mulen,.86-.26*mulen,k*pr+.08);if(dn<.01)continue;float k2=fb(q+Ld.xz*.17);float l=clamp(.42+(k-k2)*4.2+float(i)*.1,0.,1.);
   vec3 cc=mix(sk*.8,lju*1.15+sk*.55,l)+lju*pow(mu,12.)*(1.-dn)*1.6;float a=dn*.5*(1.-T);C+=cc*a;T+=a;}
  float f=smoothstep(.012,.16,v.y);c=mix(c,C/max(T,.001),T*f*.96);}
 /* sol, mjuk skiva med gloria */
 c+=solC*(smoothstep(.99988,.99996,dot(v,sol))*42.*skiva*step(-.01,v.y)+pow(mu,900.)*2.+pow(mu,60.)*.22)*(1.-mulen*.5);
 /* dis vid horisonten, och eldsken från en brinnande stad om natten */
 c=mix(fogc*1.02,c,smoothstep(-.01,.13,v.y));c+=vec3(1.,.32,.08)*eld*exp(-y*9.)*(.5+.5*n(v.xz*3.+t*.05))*.09*natt;
 gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(400,48,24),skyMat);sky.frustumCulled=false;sky.renderOrder=95/* sist, så att bara den himmel som syns räknas ut */;scene.add(sky);
const envS=new THREE.Scene(),envG=new THREE.Mesh(new THREE.CircleGeometry(300,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial());envG.position.y=-4;envS.add(sky.clone(),envG);const pmr=new THREE.PMREMGenerator(renderer);let envRT=null,envRT0=null;/* den första bilden används även av ikonerna */
function nyMiljo(){envG.material.color.copy(FOG).multiplyScalar(.36);const o=envRT;envRT=pmr.fromScene(envS,.02,.1,1000);scene.environment=envRT.texture;if(o&&o!==envRT0)o.dispose();envRT0=envRT0||envRT}
/* solens läge en oktoberdag i Stockholm: öster är +x, söder +z */
const solLage=(h,ut)=>{const a=(h-12)/24*6.2832,el=Math.sin(-.1)*.8+Math.cos(a)*.74+.02,az=a*1.06;const c=Math.sqrt(Math.max(.02,1-el*el));return ut.set(-Math.sin(az)*c,el,Math.cos(az)*c).normalize()};
const DAGF=[[-.3,.012,.016,.028],[-.14,.03,.038,.062],[-.05,.13,.125,.17],[.02,.42,.33,.32],[.1,.52,.47,.45],[.25,.54,.565,.6],[.6,.5,.6,.72]];
let dyT=0,dyV=V();
const now0=()=>performance.now()/1000;
function dygn(dt,tv){if(TID.pa&&!tv)TID.h=(TID.h+dt*TID.fart)%24;solLage(TID.h,SOL);const e=SOL.y;let i=0;while(i<DAGF.length-2&&e>DAGF[i+1][0])i++;const A=DAGF[i],B=DAGF[i+1],t=clamp((e-A[0])/(B[0]-A[0]),0,1),mu=LJUS.mulen;FOG.setRGB(lerp(A[1],B[1],t),lerp(A[2],B[2],t),lerp(A[3],B[3],t));FOG.multiplyScalar(1-mu*.22);scene.fog.color.copy(FOG);
 const nt=nattU.value=sstep(.06,-.13,e),dag=LJUS.dag=1-nt;skyMat.uniforms.mulen.value=mu;
 const ds=sstep(-.02,.14,e),mk=sstep(-.1,-.2,e);if(mk>0){SUN.set(-SOL.x,Math.max(.42,-SOL.y),-SOL.z).normalize();sun.color.setRGB(.55,.7,1);sun.intensity=.42*mk*(1-mu*.6)}else{SUN.copy(SOL);if(SUN.y<.075)SUN.setY(.075).normalize();const w=sstep(.42,.02,e);sun.color.setRGB(1,lerp(.945,.5,w),lerp(.85,.2,w));sun.intensity=5.6*ds*(1-mu*.62)}
 hemi.intensity=lerp(.085,.62,sstep(-.18,.2,e));hemi.color.setRGB(.62,.7,.8);scene.environmentIntensity=lerp(.75,1.35,dag);
 if(tv||now0()-dyT>9&&dyV.distanceTo(SOL)>.03){dyT=now0();dyV.copy(SOL);nyMiljo()}}
dyV.set(9,9,9);
/* TID.pa styrs av spelslingan; första läget räknas här så att resten av laddningen har ljus */
dygn(0,true);
