/* ───────────── Fysikvärld och mark ───────────── */
await RAPIER.init();
const world=new RAPIER.World({x:0,y:-9.81,z:0}),events=new RAPIER.EventQueue(true);world.timestep=1/60;
const colMap=new Map(),dyns=[],structs=[],objs=[],todo=[];
const GN=400,GH=GN/2,ROAD=[-56,0,56],heights=new Float32Array((GN+1)**2),burn=new Float32Array((GN+1)**2);
const gi=(x,z)=>z+x*(GN+1);
let groundCol=null,groundDirty=true;
function groundH(x,z){x+=GH;z+=GH;if(x<0||z<0||x>=GN||z>=GN)return 0;const i=x|0,j=z|0,f=x-i,g=z-j;return lerp(lerp(heights[gi(i,j)],heights[gi(i+1,j)],f),lerp(heights[gi(i,j+1)],heights[gi(i+1,j+1)],f),g)}
const rdx=(x,z)=>{x=Math.abs(x);z=Math.abs(z);let d=x;if(z<60)d=Math.min(d,Math.abs(x-56));if(z<134)d=Math.min(d,Math.abs(x-130));return d},road2=(x,z)=>Math.min(rdx(x,z),rdx(z,x));
function onWalk(x,z){const d=road2(x,z);return d>4&&d<6.5&&Math.abs(x)<63&&Math.abs(z)<63}
/* Terräng: platt i byn, längs vägar och under byggnader, annars kuperat med uppgrävda skyttegravar */
const TRENCH=[[22,88],[36,95],[50,87],[64,96],[80,88],[96,98],[112,92]],TR2=[[64,96],[62,112],[74,120]];
const PADS=[[88,-40,9],[112,-22,9],[90,-14,9],[90,20,9],[114,22,9],[92,46,9],[114,52,9],[-38,-98,16],[40,-100,15],[-40,100,11],[-66,84,8],[-100,36,6],[-118,-16,6],[58,92,0],[-14,-122,6],[-12,-84,6],[15,-90,6],[62,-92,6],[-62,-97,6],[20,-118,5],[-76,-104,5],[78,-84,5],[100,-94,15],[-100,-90,13],[108,-70,8],[-84,-74,8],[-106,60,9],[-84,22,10],[112,-60,0],[-112,-112,6],[36,118,0],[-78,-88,0],[-90,64,7],[116,-112,5]];
const segD=(x,z,L)=>{let m=99;for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[c,d]=L[i+1],ex=c-a,ez=d-b,t=clamp(((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez),0,1);m=Math.min(m,Math.hypot(x-a-ex*t,z-b-ez*t))}return m};
function terrain(x,z){const m=Math.max(Math.abs(x),Math.abs(z));let k=sstep(68,86,m)*sstep(6,17,road2(x,z))*sstep(0,14,GH-3-m);if(k>0)for(const p of PADS)k=Math.min(k,sstep(p[2],p[2]+8,Math.hypot(x-p[0],z-p[1])));
 let h=(fbm((x+GH)/GN,(z+GH)/GN,8,4,400)-.46)*13*k*(z>66&&m<126?.45:1);if(z>78&&x>8){const d=Math.min(segD(x,z,TRENCH),segD(x,z,TR2));h=h*sstep(2,9,d)-1.75*(1-sstep(.75,1.9,d))+.42*sstep(1.6,2.4,d)*(1-sstep(2.8,4.6,d))}return h}
for(let i=0;i<=GN;i++)for(let j=0;j<=GN;j++)heights[gi(i,j)]=terrain(i-GH,j-GH);
/* gamla kratrar */
const OLD=[[82,-28,3.4],[100,-6,2.8],[104,12,3],[76,34,2.4],[120,-6,2.6],[30,104,3.4],[48,108,2.6],[90,110,3.6],[104,82,2.6],[16,80,2.6],[-16,-78,2],[-96,-6-6,2.2],[60,-74,2.8],[-52,-80,2.4],[84,60,3],[-26,78,2.4],[33,76,2.2]];
const gridB=new Uint16Array(200*200),gc=v=>clamp((v+GH)/2|0,0,199);

const groundMat=new THREE.MeshStandardMaterial({...TX.asphalt});
groundMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{gA:{value:TX.grass.map},gN:{value:TX.grass.normalMap},vA:{value:TX.gravel.map},vNm:{value:TX.gravel.normalMap},nt:{value:noiseT}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float burn;varying float vBu;varying vec3 vW,vH,vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBu=burn;vW=position;vH=position;vN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vBu;varying vec3 vW,vH,vN;uniform sampler2D gA,gN,vA,vNm,nt;float kG,kV;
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
 float tw=smoothstep(.25,1.4,abs(vH.y<-.35?1.4:0.));c=mix(c,soil*.8,max(tw,smoothstep(.55,.8,n2+war*.25)*.75*(1.-road)*step(66.,mw)));
 c=mix(c,c*vec3(.72,.68,.6)+vec3(.02,.014,.008),road*smoothstep(.42,.62,n)*.8);
 pud=smoothstep(.565,.6,texture2D(nt,w*.052+.37).r+(1.-vH.y*0.)*.0)*step(.985,vN.y)*(road*.95+kV*.9)*(1.-smoothstep(.1,.3,vBu));float damp=smoothstep(.5,.6,texture2D(nt,w*.052+.37).r)*(road+kV);c*=1.-.42*damp;c=mix(c,c*vec3(.3,.29,.27),pud);
 c=mix(c,vec3(.115,.085,.06)*(.5+n2*1.2),smoothstep(.35,.75,vBu+n2*.25-.1));c*=1.-.62*smoothstep(.02,.5,vBu+(n2-.5)*.2)*(1.-smoothstep(.55,1.,vBu)*.6);
 diffuseColor.rgb*=c;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(texture2D(roughnessMap,vW.xz*.25).g*(.75+.3*texture2D(nt,vW.xz*.05).r),.96,max(max(kG,kV),smoothstep(0.,.4,vBu)));roughnessFactor=mix(roughnessFactor*(1.-.25*pud),.035,pud);')
 .replace('#include <normal_fragment_maps>',`vec3 gn=mix(mix(texture2D(normalMap,vW.xz*.25).xyz,texture2D(vNm,vW.xz*.3).xyz,kV),texture2D(gN,vW.xz*.21).xyz,kG)*2.-1.;
 mat3 tb=mat3(normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz),normal);gn.xy*=1.-pud*.985;normal=normalize(tb*vec3(gn.xy,gn.z));`)};
const gg=new THREE.BufferGeometry(),gPos=new Float32Array((GN+1)**2*3),gNor=new Float32Array((GN+1)**2*3),gUv=new Float32Array((GN+1)**2*2);
{const ix=new Uint32Array(GN*GN*6);let k=0;for(let i=0;i<=GN;i++)for(let j=0;j<=GN;j++){const a=gi(i,j);gPos[a*3]=i-GH;gPos[a*3+1]=heights[a];gPos[a*3+2]=j-GH;gNor[a*3+1]=1;if(i<GN&&j<GN){const b=gi(i+1,j);ix.set([a,a+1,b,b,a+1,b+1],k);k+=6}}
 gg.setIndex(new THREE.BufferAttribute(ix,1));gg.setAttribute('position',new THREE.BufferAttribute(gPos,3));gg.setAttribute('normal',new THREE.BufferAttribute(gNor,3));gg.setAttribute('uv',new THREE.BufferAttribute(gUv,2));gg.setAttribute('burn',new THREE.BufferAttribute(burn,1))}
const ground=new THREE.Mesh(gg,groundMat);ground.receiveShadow=true;ground.frustumCulled=false;scene.add(ground);
function rebuildGround(){groundDirty=false;if(groundCol)world.removeCollider(groundCol,true);groundCol=world.createCollider(RAPIER.ColliderDesc.heightfield(GN,GN,heights,{x:GN,y:1,z:GN}).setFriction(.95))}
function normals(x0,x1,z0,z1){for(let i=Math.max(1,x0);i<=Math.min(GN-1,x1);i++)for(let j=Math.max(1,z0);j<=Math.min(GN-1,z1);j++){const a=gi(i,j);gPos[a*3+1]=heights[a];const nx=heights[gi(i-1,j)]-heights[gi(i+1,j)],nz=heights[gi(i,j-1)]-heights[gi(i,j+1)],k=1/Math.hypot(nx,2,nz);gNor[a*3]=nx*k;gNor[a*3+1]=2*k;gNor[a*3+2]=nz*k}
 const s=Math.max(0,x0)*(GN+1),n=(Math.min(GN,x1)-Math.max(0,x0)+1)*(GN+1);for(const[k,c]of[['position',3],['normal',3],['burn',1]]){const t=gg.attributes[k];t.clearUpdateRanges();t.addUpdateRange(s*c,n*c);t.needsUpdate=true}}
function crater(p,r,dep){const x0=Math.floor(p.x+GH),z0=Math.floor(p.z+GH),m=Math.ceil(r*2.4);
 for(let i=x0-m;i<=x0+m;i++)for(let j=z0-m;j<=z0+m;j++){if(i<1||j<1||i>=GN||j>=GN)continue;const d=Math.hypot(i-GH-p.x,j-GH-p.z)/r,a=gi(i,j);
  if(d<1)heights[a]=Math.max(-4.5,heights[a]-dep*(1-d*d));else if(d<1.6)heights[a]+=dep*.14*(1.6-d);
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

