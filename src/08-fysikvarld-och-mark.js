/* ───────────── Fysikvärld och mark ───────────── */
await RAPIER.init();
const world=new RAPIER.World({x:0,y:-9.81,z:0}),events=new RAPIER.EventQueue(true);world.timestep=1/60;
const colMap=new Map(),dyns=[],structs=[],objs=[],todo=[];
const GN=400,GH=GN/2,ROAD=[-56,0,56],heights=new Float32Array((GN+1)**2),burn=new Float32Array((GN+1)**2);
const gi=(x,z)=>z+x*(GN+1);
let groundCol=null,groundDirty=true;
function groundH(x,z){x+=GH;z+=GH;x=clamp(x,0,GN-.001);z=clamp(z,0,GN-.001);const i=x|0,j=z|0,f=x-i,g=z-j;return lerp(lerp(heights[gi(i,j)],heights[gi(i+1,j)],f),lerp(heights[gi(i,j+1)],heights[gi(i+1,j+1)],f),g)}
const rdx=(x,z)=>{x=Math.abs(x);z=Math.abs(z);let d=x;if(z<60)d=Math.min(d,Math.abs(x-56));if(z<134)d=Math.min(d,Math.abs(x-130));return d},road2=(x,z)=>Math.min(rdx(x,z),rdx(z,x));
function onWalk(x,z){const d=road2(x,z);return d>4&&d<6.5&&Math.abs(x)<63&&Math.abs(z)<63}
/* Terräng i lager: landH = stora höjder som gatorna följer, sedan granithällar, småkullar, tomter, skyttegravar och sist strömmen */
const WATER=-2.1,BED=-4.4;
const TRENCH=[[22,88],[36,95],[50,87],[64,96],[80,88],[96,98],[112,92]],TR2=[[64,96],[62,112],[74,120]];
const PADS=[[88,-40,10],[112,-22,10],[90,-14,10],[90,20,10],[114,22,10],[92,46,10],[114,52,10],[-38,-98,16],[40,-100,15],[-40,100,11],[-118,-16,6],[58,92,0],[-14,-122,6],[-12,-84,6],[15,-90,6],[62,-92,6],[-62,-97,6],[20,-118,5],[-76,-104,5],[78,-84,5],[-36,-34,13],[80,-70,13],[-104,-108,13],[108,-71,8],[-28,-118,9],[-16,107,12],[-46,117,6],[112,-60,5],[36,118,0],[-69,50,10],[-71,15,7],[11,88,7]];
/* Tunnelbanenedgångar som skyddsrum: [x, z, vridning, namn]. En ramp leder ner till ett rum två meter under gatan, öppningen vetter mot lokala -z */
const TBANA=[[-26,-18,0,'Sergels torg'],[28,22,0,'Östermalmstorg'],[38,-28,Math.PI/2,'Hötorget'],[-36,28,-Math.PI/2,'Gamla stan'],[-71,15,Math.PI,'Rådhuset']];
const tbL=(t,x,z)=>{const c=Math.cos(t[2]),s=Math.sin(t[2]),a=x-t[0],b=z-t[1];return[a*c-b*s,a*s+b*c]};
const tbDjup=(x,z)=>{let d=0;for(const t of TBANA){if(Math.abs(x-t[0])>7||Math.abs(z-t[1])>7)continue;const[a,b]=tbL(t,x,z);if(Math.abs(a)<2.5&&b>-4.5&&b<4.5)d=Math.max(d,2*clamp((b+4)/4,0,1))}return d};
/* i skyddsrum: under taket och nere i rummet */
const iSkydd=p=>TBANA.some(t=>{const[a,b]=tbL(t,p.x,p.z);return Math.abs(a)<2.2&&b>-1.2&&b<4.4&&p.y<landH(p.x,p.z)+1});
/* Sektorer [namn, x0, z0, x1, z1] och de tre nyckelpunkterna */
const SEKTOR=[['Slussen',-20,38,20,84],['Kungsholmen',-77,4,-56,64],['Gamla stan',-126,4,-77,64],['Norrmalm',-56,-62,0,38],['Östermalm',0,-62,56,62],['Södermalm',-130,80,-6,190],['Södra fronten',-6,80,130,190],['Vasastan',-60,-192,0,-66],['Värtahamnen',0,-130,130,-62],['Gärdet',56,-62,134,64],['Hammarby',134,-120,192,10]];
const sektor=p=>SEKTOR.find(s=>p.x>=s[1]&&p.z>=s[2]&&p.x<s[3]&&p.z<s[4])?.[0]||'Utmarken';
const PUNKT=[{id:'A',namn:'Slussen',x:0,z:50,r:13},{id:'B',namn:'Stadshuset',x:-59,z:48,r:13},{id:'C',namn:'Ledningscentralen',x:-18,z:-12,r:14}];
/* granithällar [x, z, radie, höjd] */
const ROCK=[[102,-96,21,11],[-98,-76,18,10],[-88,-2,0,0],[-165,-62,30,19],[166,24,27,18],[30,-168,30,17],[-92,-166,28,15],[166,-150,30,20],[104,166,30,15],[-60,168,28,13],[-164,12,24,14],[-112,-60,13,7]].filter(a=>a[2]);
/* stadsdelar utanför kärnan [x0, z0, x1, z1, kullersten]: marken jämnas till gatunivå */
const DIST=[[-124,8,-77,60,1],[-124,88,-62,125,1],[-56,-190,-10,-138,0],[138,-112,188,-14,0]];
const distD=(x,z,pav)=>{let m=99;for(const[a,b,c,d,k]of DIST)if(!pav||k)m=Math.min(m,Math.max(a-x,x-c,b-z,z-d));return m};
const segD=(x,z,L)=>{let m=99;for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[c,d]=L[i+1],ex=c-a,ez=d-b,t=clamp(((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez),0,1);m=Math.min(m,Math.hypot(x-a-ex*t,z-b-ez*t))}return m};
const chanZ=x=>{const a=Math.abs(x);return 71+(a>70?2.2*Math.sin((a-70)*.05):0)},chanW=x=>6.5+1.5*sstep(70,110,Math.abs(x))+19*sstep(138,164,-x);
const bridgeD=x=>Math.min(Math.abs(x),Math.abs(Math.abs(x)-130)); // avstånd till närmaste bro
const slip=(x,m=2.6)=>Math.abs(Math.abs(x)-31)<m; // båtramper i kajen
/* 0 på land, 1 mitt i strömmen */
function chan(x,z){const d=Math.abs(z-chanZ(x)),w=chanW(x),n=sstep(66,74,Math.abs(x));let a=lerp(.35,3.5,n),b=lerp(.65,3.5,n);if(slip(x,4.2))b=6;return sstep(w+a,w-b,d)*sstep(4.7,5.7,bridgeD(x))*sstep(192,176,Math.abs(x))}
const shore=(x,z)=>Math.abs(z-chanZ(x))-chanW(x);
function landH(x,z){const m=Math.max(Math.abs(x),Math.abs(z)),s=sstep(2,34,shore(x,z));
 return(7*sstep(57,-44,z)-3.4*sstep(-62,-112,z)+s*(1.1*Math.sin(x*.031+.6)*Math.cos(z*.02)+.9)+sstep(60,-24,z)*(2.6*sstep(62,122,-x)-2.2*sstep(62,122,x)))*sstep(195,140,m)}
function rockAt(x,z){let h=0;for(const[a,b,r,k]of ROCK){const d=Math.hypot(x-a,z-b);if(d>r*1.25)continue;h=Math.max(h,k*sstep(r,r*.3,d+(vn(x*.11+70,z*.11+70,512,31)-.5)*r*.45))}return h*sstep(6.5,15,road2(x,z))}
function terrain(x,z){const m=Math.max(Math.abs(x),Math.abs(z)),L=landH(x,z),rd=road2(x,z),sh=shore(x,z);const k=sstep(68,86,m)*sstep(6,17,rd)*sstep(0,14,GH-3-m)*sstep(1,16,sh)*sstep(1,11,distD(x,z));
 let h=L+(fbm((x+GH)/GN,(z+GH)/GN,8,4,400)-.46)*13*k*(z>66&&m<126?.45:1);const g=rockAt(x,z)*sstep(0,14,GH-3-m);if(g>0)h+=g+(fbm((x+GH)/GN,(z+GH)/GN,60,3,410)-.44)*3.2*clamp(g/3,0,1);
 for(const p of PADS){const w=(1-sstep(p[2],p[2]+8,Math.hypot(x-p[0],z-p[1])))*sstep(6.5,11,rd);if(w>0)h=lerp(h,landH(p[0],p[1]),w)}
 if(z>78&&x>8){const d=Math.min(segD(x,z,TRENCH),segD(x,z,TR2));h=lerp(L,h,sstep(2,9,d))-1.75*(1-sstep(.75,1.9,d))+.42*sstep(1.6,2.4,d)*(1-sstep(2.8,4.6,d))}
 return lerp(h,BED,chan(x,z))-tbDjup(x,z)}
/* gInfo: [granit 0-1, marknivå före kratrar och gravar] */
const base=new Float32Array((GN+1)**2),gInfo=new Float32Array((GN+1)**2*2);
for(let i=0;i<=GN;i++)for(let j=0;j<=GN;j++){const a=gi(i,j),x=i-GH,z=j-GH;base[a]=heights[a]=terrain(x,z);gInfo[a*2]=clamp(rockAt(x,z)/2.2,0,1)-sstep(2,-1,distD(x,z,1));gInfo[a*2+1]=landH(x,z)}
const isWet=(x,z)=>groundH(x,z)<WATER+.25;
/* Husens tomter: [x, z, halv bredd, halvt djup] i världens axlar */
const FOOT=[],inHouse=(x,z,m=0)=>FOOT.some(f=>Math.abs(x-f[0])<f[2]+m&&Math.abs(z-f[1])<f[3]+m);
/* gamla kratrar */
const OLD=[[82,-28,3.4],[100,-6,2.8],[104,12,3],[76,34,2.4],[120,-6,2.6],[30,104,3.4],[48,108,2.6],[90,110,3.6],[104,82,2.6],[16,80,2.6],[-16,-78,2],[-96,-6-6,2.2],[60,-74,2.8],[-52,-80,2.4],[84,60,3],[-26,78,2.4],[33,76,2.2]];
const gridB=new Uint16Array(200*200),gc=v=>clamp((v+GH)/2|0,0,199);
for(let i=0;i<200;i++)for(let j=0;j<200;j++)if(isWet(i*2-GH+1,j*2-GH+1)||isWet(i*2-GH+1,j*2-GH+.2)||isWet(i*2-GH+1,j*2-GH+1.8))gridB[i*200+j]++;

const groundMat=new THREE.MeshStandardMaterial({...TX.asphalt});
groundMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{gA:{value:TX.grass.map},gN:{value:TX.grass.normalMap},vA:{value:TX.gravel.map},vNm:{value:TX.gravel.normalMap},nt:{value:noiseT},cA:{value:TX.cobble.map},cN:{value:TX.cobble.normalMap}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float burn;attribute vec2 info;varying float vBu;varying vec2 vI;varying vec3 vW,vH,vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBu=burn;vI=info;vW=position;vH=position;vN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vBu;varying vec2 vI;varying vec3 vW,vH,vN;uniform sampler2D gA,gN,vA,vNm,nt,cA,cN;float kG,kV,kC;
 float rx(vec2 w){w=abs(w);float d=w.x;if(w.y<60.)d=min(d,abs(w.x-56.));if(w.y<134.)d=min(d,abs(w.x-130.));return d;}float pud;`)
 .replace('#include <map_fragment>',`
 vec2 w=vW.xz;float n=texture2D(nt,w*.031).r,n2=texture2D(nt,w*.13).g;vec2 rr=vec2(rx(w),rx(w.yx));float mw=max(abs(w.x),abs(w.y));float r=min(rr.x,rr.y);
 float road=1.-smoothstep(3.96,4.04,r);
 vec2 bc=abs(abs(w)-28.);float yard=(1.-smoothstep(5.,9.,max(bc.x,bc.y)+(n-.5)*9.));
 if(w.x<0.&&w.y<0.&&mw<56.)yard=1.;float ind=smoothstep(66.,70.,-w.y)*(1.-smoothstep(122.,127.,mw)),war=smoothstep(66.,74.,w.x)*(1.-smoothstep(60.,72.,abs(w.y)))*(1.-smoothstep(120.,127.,mw));yard=max(yard,max(ind,war*smoothstep(.3,.5,n)));
 kV=max(yard*(1.-road),smoothstep(.62,.7,n2)*.5*(1.-road));kG=(1.-road)*(1.-kV);
 vec3 c=texture2D(map,w*.25).rgb*(.75+n*.5);
 float wear=smoothstep(.35,.6,n2);vec2 al=w;
 float ln=0.;if(rr.x<4.&&rr.y>9.)ln=step(rr.x,.07)*step(.45,fract(w.y/6.));if(rr.y<4.&&rr.x>9.)ln=max(ln,step(rr.y,.07)*step(.45,fract(w.x/6.)));
 if(mw<66.&&rr.x<3.6&&rr.y>5.&&rr.y<7.6)ln=step(.5,fract(w.x*.9));if(mw<66.&&rr.y<3.6&&rr.x>5.&&rr.x<7.6)ln=step(.5,fract(w.y*.9));
 c=mix(c,vec3(.6),ln*(.35+.5*wear));
 c*=1.-.25*smoothstep(1.3,.0,abs(abs(r-2.)-.8))*(1.-ln);
 vec3 g=texture2D(gA,w*.21).rgb*(.6+texture2D(gA,w*.037).g*2.2),v=texture2D(vA,w*.3).rgb*(.7+n*.5);
 c=mix(mix(c,v,kV),g,kG);
 float fld=smoothstep(74.,78.,w.y)*(1.-smoothstep(120.,125.,mw))*smoothstep(-6.,-10.,w.x)*(1.-road),rowz=.5+.5*sin(w.x*4.2+sin(w.y*.1)*1.5);
 vec3 soil=vec3(.17,.118,.075)*(.55+n2*.9);c=mix(c,soil*(.55+.6*rowz),fld*.8);
 float tw=smoothstep(.25,1.4,abs(vH.y-vI.y<-.6&&vI.x<.1?1.4:0.));c=mix(c,soil*.8,max(tw,smoothstep(.55,.8,n2+war*.25)*.75*(1.-road)*step(66.,mw)));
 c=mix(c,c*vec3(.72,.68,.6)+vec3(.02,.014,.008),road*smoothstep(.42,.62,n)*.8);
 pud=smoothstep(.565,.6,texture2D(nt,w*.052+.37).r+(1.-vH.y*0.)*.0)*step(.985,vN.y)*(road*.95+kV*.9)*(1.-smoothstep(.1,.3,vBu));float damp=smoothstep(.5,.6,texture2D(nt,w*.052+.37).r)*(road+kV);c*=1.-.42*damp;c=mix(c,c*vec3(.3,.29,.27),pud);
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
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(texture2D(roughnessMap,vW.xz*.25).g*(.75+.3*texture2D(nt,vW.xz*.05).r),.96,max(max(kG,kV),smoothstep(0.,.4,vBu)));roughnessFactor=mix(roughnessFactor*(1.-.25*pud),.035,pud);')
 .replace('#include <normal_fragment_maps>',`vec3 gn=mix(mix(texture2D(normalMap,vW.xz*.25).xyz,texture2D(vNm,vW.xz*.3).xyz,kV),texture2D(gN,vW.xz*.21).xyz,kG);gn=mix(gn,texture2D(cN,vW.xz*.5).xyz,kC)*2.-1.;
 mat3 tb=mat3(normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz),normal);gn.xy*=1.-pud*.985;normal=normalize(tb*vec3(gn.xy,gn.z));`)
 /* alfakanalen bär hur mycket ytan speglar: blanka pölar, läses i 22 */
 .replace('#include <dithering_fragment>','gl_FragColor.a=1.-pud*.9;')};
const gg=new THREE.BufferGeometry(),gPos=new Float32Array((GN+1)**2*3),gNor=new Float32Array((GN+1)**2*3),gUv=new Float32Array((GN+1)**2*2);
{const ix=new Uint32Array(GN*GN*6);let k=0;for(let i=0;i<=GN;i++)for(let j=0;j<=GN;j++){const a=gi(i,j);gPos[a*3]=i-GH;gPos[a*3+1]=heights[a];gPos[a*3+2]=j-GH;gNor[a*3+1]=1;if(i<GN&&j<GN){const b=gi(i+1,j);ix.set([a,a+1,b,b,a+1,b+1],k);k+=6}}
 gg.setIndex(new THREE.BufferAttribute(ix,1));gg.setAttribute('position',new THREE.BufferAttribute(gPos,3));gg.setAttribute('normal',new THREE.BufferAttribute(gNor,3));gg.setAttribute('uv',new THREE.BufferAttribute(gUv,2));gg.setAttribute('burn',new THREE.BufferAttribute(burn,1));gg.setAttribute('info',new THREE.BufferAttribute(gInfo,2))}
const ground=new THREE.Mesh(gg,groundMat);ground.receiveShadow=true;ground.frustumCulled=false;scene.add(ground);
function rebuildGround(){groundDirty=false;if(groundCol)world.removeCollider(groundCol,true);groundCol=world.createCollider(RAPIER.ColliderDesc.heightfield(GN,GN,heights,{x:GN,y:1,z:GN}).setFriction(.95))}
function normals(x0,x1,z0,z1){for(let i=Math.max(1,x0);i<=Math.min(GN-1,x1);i++)for(let j=Math.max(1,z0);j<=Math.min(GN-1,z1);j++){const a=gi(i,j);gPos[a*3+1]=heights[a];const nx=heights[gi(i-1,j)]-heights[gi(i+1,j)],nz=heights[gi(i,j-1)]-heights[gi(i,j+1)],k=1/Math.hypot(nx,2,nz);gNor[a*3]=nx*k;gNor[a*3+1]=2*k;gNor[a*3+2]=nz*k}
 const s=Math.max(0,x0)*(GN+1),n=(Math.min(GN,x1)-Math.max(0,x0)+1)*(GN+1);for(const[k,c]of[['position',3],['normal',3],['burn',1]]){const t=gg.attributes[k];t.clearUpdateRanges();t.addUpdateRange(s*c,n*c);t.needsUpdate=true}}
function crater(p,r,dep){NET.krat(p.x,p.z,r,dep);const x0=Math.floor(p.x+GH),z0=Math.floor(p.z+GH),m=Math.ceil(r*2.4);
 for(let i=x0-m;i<=x0+m;i++)for(let j=z0-m;j<=z0+m;j++){if(i<1||j<1||i>=GN||j>=GN)continue;const d=Math.hypot(i-GH-p.x,j-GH-p.z)/r,a=gi(i,j);
  if(d<1)heights[a]=Math.max(base[a]-4.5,heights[a]-dep*(1-d*d));else if(d<1.6)heights[a]+=dep*.14*(1.6-d);
  burn[a]=Math.min(1,Math.max(burn[a],d<1.25?1:clamp(1.25-(d-1.25)*.8,0,1)*.6))}
 normals(x0-m-1,x0+m+1,z0-m-1,z0+m+1);groundDirty=true}
for(const[x,z,k]of OLD)crater({x,z},k,k*.36);normals(0,GN,0,GN);for(const k in gg.attributes)gg.attributes[k].clearUpdateRanges();
rebuildGround();
/* Kullar runt byn */
{const g=new THREE.RingGeometry(1,1,96,14),p=g.attributes.position;for(let j=0;j<=14;j++)for(let i=0;i<=96;i++){const a=i/96*6.28318,k=j*97+i,r=GH+j*j*1.5;const sq=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),rr=j===0?(GH-1)*sq:lerp(109*sq,r,sstep(0,4,j));
 const h=j<2?-.02:(fbm(i/96,j/14,6,3,300)-.18)*sstep(1,9,j)*44;p.setXYZ(k,Math.cos(a)*rr,h,-Math.sin(a)*rr)}
 g.computeVertexNormals();const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*.12,p.getZ(i)*.12);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:TX.grass.map,roughness:1,color:0xd8d2a8}));m.receiveShadow=true;scene.add(m);
 const c=[];for(let k=0;k<4;k++){const cg=new THREE.ConeGeometry(2.1-k*.45,3.4,9,1,true).translate(0,2.4+k*1.7,0),cp=cg.attributes.position;for(let i=0;i<cp.count;i++)cp.setXYZ(i,cp.getX(i)*rnd(.8,1.2),cp.getY(i)+rnd(-.3,.3),cp.getZ(i)*rnd(.8,1.2));c.push(cg)}
 const tg=mergeGeometries(c);tg.computeVertexNormals();const im=new THREE.InstancedMesh(tg,new THREE.MeshStandardMaterial({color:0x35432a,roughness:1,side:THREE.DoubleSide}),620);
 for(let i=0;i<620;i++){const a=rnd(6.283),r=rnd(GH+8,GH+230),j=Math.sqrt((r-GH)/1.5),h=(fbm(a/6.28318,j/14,6,3,300)-.18)*sstep(1,9,j)*44,s=rnd(.9,1.9);const sq=GH/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));const x=Math.cos(a)*r,z=-Math.sin(a)*r;im.setMatrixAt(i,tM.compose(V(x,h-1.2,z),tQ.setFromEuler(new THREE.Euler(0,rnd(6),0)),V(s,s*rnd(1,1.5),s)));im.setColorAt(i,tC.setHSL(rnd(.17,.3),rnd(.15,.35),rnd(.4,.8)))
  if(r<sq+6||Math.abs(x)<8||Math.abs(z)<8)im.setMatrixAt(i,ZERO)}scene.add(im)}
/* osynliga kanter */
const edges=new Set();
/* Gränsen sköts med keepIn() i stället för väggar: kolliderare på 400 m gjorde fysiksteget dubbelt så dyrt */
const keepIn=p=>{const m=GH-6;p.x=clamp(p.x,-m,m);p.z=clamp(p.z,-m,m)};
{const u=world.queryPipeline.update.bind(world.queryPipeline);let k=0;world.queryPipeline.update=c=>{if(k++%2===0)u(c)}}
/* Vattnet: Mälarvatten i strömmen, små vågor i normalen */
const watU={value:0};
{const g=new THREE.PlaneGeometry(GN-8,72,1,1).rotateX(-Math.PI/2).translate(0,WATER,78),m=new THREE.MeshStandardMaterial({color:0x0e1b1e,roughness:.06,metalness:.0,envMapIntensity:1.5});
 m.onBeforeCompile=s=>{s.uniforms.nt={value:noiseT};s.uniforms.wt=watU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D nt;uniform float wt;float wh(vec2 p){return texture2D(nt,p*.018+vec2(-wt*.004,wt*.006)).r*2.2+texture2D(nt,p*.055+vec2(wt*.011,wt*.004)).r*1.3+texture2D(nt,p*.17+vec2(-wt*.013,wt*.019)).g*.45+texture2D(nt,p*.47+vec2(wt*.03,-wt*.021)).g*.12;}')
  .replace('#include <normal_fragment_maps>','{vec2 p=vW.xz;float e=.12,h0=wh(p);float f=.32/(1.+length(vViewPosition)*.02);vec3 wn=normalize(vec3((h0-wh(p+vec2(e,0.)))/e*f,1.,(h0-wh(p+vec2(0.,e)))/e*f));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}').replace('#include <dithering_fragment>','gl_FragColor.a=0.;')};
 const w=new THREE.Mesh(g,m);w.receiveShadow=true;scene.add(w)}
/* Plask när något slår i ytan */
function splash(p,k=1){for(let i=0;i<6+k*6;i++)puff({p:V(p.x,WATER+.05,p.z),v:V(R(-.9,.9)*k,R(1.5,5)*Math.sqrt(k),R(-.9,.9)*k),s0:.07*k,s1:R(.3,.7)*k,l:R(.35,.8),c:[.62,.66,.67],a:.5,g:9.8,dr:.6})}

