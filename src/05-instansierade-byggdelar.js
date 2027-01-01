/* ───────────── Instansierade byggdelar: lådor med skalriktig textur ───────────── */
function boxMat(tx,tile,o={},wall){
 const m=new THREE.MeshStandardMaterial({...tx,...o});
 m.onBeforeCompile=s=>{s.uniforms.uTile={value:1/tile};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aOff;uniform float uTile;varying vec3 vB;')
  .replace('#include <uv_vertex>',`#include <uv_vertex>
  vec3 bs=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec3 bp=position*bs+aOff;vec3 an=abs(normal);vB=bp;
  vec2 bu=(an.x>.6?bp.zy:an.y>.5?bp.xz:bp.xy)*uTile;
  #ifdef USE_MAP
  vMapUv=bu;
  #endif
  #ifdef USE_NORMALMAP
  vNormalMapUv=bu;
  #endif
  #ifdef USE_ROUGHNESSMAP
  vRoughnessMapUv=bu;
  #endif`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;')
  .replace('#include <map_fragment>',`#include <map_fragment>
  float mac=texture2D(map,vMapUv*.137+.31).g;diffuseColor.rgb*=.72+mac*.5;
  ${wall?`{/* smuts och fukt vid sockeln, rinnmärken längre upp */float sy=vB.y+mac*.9-.45;diffuseColor.rgb*=mix(vec3(.5,.47,.41),vec3(1.),smoothstep(-.1,1.7,sy));
  float str=texture2D(map,vec2(vMapUv.x*1.7,vMapUv.y*.045)).g;diffuseColor.rgb*=1.-.3*smoothstep(.02,.16,.83-str)*smoothstep(.35,.7,texture2D(map,vMapUv*.061).g);}`:''}`)};
 m.customProgramCacheKey=()=>'box'+(wall?1:0);return m}
const MAT={plaster:boxMat(TX.plaster,3,{},1),brick:boxMat(TX.brick,2,{},1),planks:boxMat(TX.planks,2,{},1),roof:boxMat(TX.roof,2),wood:boxMat(TX.wood,1.6),concrete:boxMat(TX.concrete,3),paving:boxMat(TX.paving,2),metal:boxMat(TX.metal,1.5,{metalness:.55}),
 white:boxMat(TX.planks,2.7,{color:0xffffff})};
MAT.plaster.normalScale.setScalar(.5);MAT.sand=boxMat(TX.sand,1);MAT.corr=boxMat(TX.corr,2.4,{metalness:.5,envMapIntensity:1.3});MAT.granit=boxMat(TX.granit,2,{},1);MAT.berg=boxMat(TX.berg,3);MAT.del=boxMat(TX.wood,3,{vertexColors:true,map:TX.plaster.map,normalMap:null,roughnessMap:null,roughness:.55});MAT.smide=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.45,metalness:.7});
/* Klart fönsterglas: nästan osynligt rakt på, speglar mer ju flackare man ser. Äkta transmission kräver en extra rendering av hela scenen per bild, så genomsikten görs med alfa och Fresnel */
MAT.glass=new THREE.MeshPhysicalMaterial({color:0x26343a,roughness:.02,metalness:0,ior:1.52,specularIntensity:1,transparent:true,opacity:1,envMapIntensity:2.2,depthWrite:false,side:THREE.DoubleSide});
MAT.glass.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);diffuseColor.a=mix(.13,.92,fr);outgoingLight*=mix(1.6,1.,fr);\n#include <opaque_fragment>')};
const DENS={plaster:1500,brick:1800,planks:520,roof:1300,wood:600,concrete:2300,paving:2200,metal:2500,white:520,glass:2400,sand:1500,corr:1600};
const boxG=new THREE.BoxGeometry(1,1,1);
const wedgeG=(()=>{const s=new THREE.Shape();s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.5);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(-Math.PI/2);return g})(); // stiger mot +z
const pyrG=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4).toNonIndexed();pyrG.computeVertexNormals();
/* del med egen färg per hörn, så att en instans kan rymma karm, foder och bleck */
const vfg=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
/* lådprojicerade uv */
function puv(g,k){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i)),a=p.getX(i),b=p.getY(i),c=p.getZ(i);u.set(x>y&&x>z?[c*k,b*k]:y>z?[a*k,c*k]:[a*k,b*k],i*2)}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g}
const uvNoll=g=>{g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g};
/* Fönster i nisch: karm, spröjs och post inne i väggen, slätt foder med överstycke utanpå och ett fönsterbleck som skjuter ut.
   z i delar av .13 m: 0 = karmen, 2.05 = fasadlivet. xs, ys: antal rutor */
const fonG=(xs,ys,foder=1)=>{const W0=0xf4f1e8,Z0=0x6f7577,a=[],b=(x,y,w,h,d,z,c=W0)=>a.push(vfg(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c));
 for(const e of[-1,1]){b(e*.47,0,.06,1,1,0);b(0,e*.47,.94,.06,1,0)}b(0,0,.05,.9,1.15,.05);if(ys>1)b(0,.17,.9,.05,1.15,.05);
 for(const e of[-1,1]){b(e*.24,0,.035,.9,.5,.0);for(let i=1;i<xs;i++)b(e*.235,-.42+i*(.56/xs),.42,.018,.5,.1)}
 if(foder){for(const e of[-1,1])b(e*.55,.02,.1,1.12,.5,2.15);b(0,.565,1.2,.1,.6,2.2);b(0,.635,1.3,.04,1.1,2.45)}
 b(0,-.52,1.16,.035,2.9,1.3,Z0);b(0,-.545,1.16,.05,.12,2.72,Z0);return uvNoll(mergeGeometries(a))};
const frameG=fonG(3,2),frameF=fonG(1,1,0);
/* gesims: profil utdragen längs x, underst en vulst, sedan hålkäl och droppnäsa */
const profG=(P,c,ex=[])=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:4}).translate(0,0,-.5).rotateY(-T);return uvNoll(mergeGeometries([vfg(g,c),...ex]))};
const T=Math.PI/2;
const listG=profG([[-.5,-.5],[-.2,-.5],[-.12,-.3],[-.12,-.05],[.1,.05],[.28,.22],[.5,.25],[.5,.42],[-.5,.5]].map(([z,y])=>[z,y]),0xffffff);
/* taklist med konsoler och hängränna i plåt */
const takG=profG([[-.5,-.5],[-.3,-.5],[-.25,-.32],[-.1,-.28],[-.05,-.02],[.2,.08],[.3,.26],[.36,.28],[.36,.5],[-.5,.5]],0xffffff,[...[...Array(9)].map((_,i)=>vfg(new THREE.BoxGeometry(.045,.26,.42).translate(-.445+i*.111,-.1,.02),0xffffff)),vfg(new THREE.BoxGeometry(1,.05,.2).translate(0,.24,.44),0x55595b),vfg(new THREE.BoxGeometry(1,.26,.03).translate(0,.36,.53),0x55595b)]);
/* valvstycke: fyller hörnen ovanför en öppning så att den blir välvd, med slutsten */
const valvG=(()=>{const s=new THREE.Shape();s.moveTo(-.5,-.5);s.lineTo(-.5,.5);s.lineTo(.5,.5);s.lineTo(.5,-.5);for(let i=0;i<=18;i++){const a=i/18*Math.PI;s.lineTo(Math.cos(a)*.499,-.5+Math.sin(a)*.93)}const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5).toNonIndexed(),k=new THREE.BoxGeometry(.13,.42,1.18).translate(0,.3,0).toNonIndexed();return mergeGeometries([g,k])})();
/* smidesräcke: 1 x 1, följare, ståndare och ringar */
const smidG=(()=>{const a=[],b=(x,y,w,h,d=1)=>a.push(new THREE.BoxGeometry(w,h,d).translate(x,y,0));b(0,.48,1,.045,1.4);b(0,.3,1,.02,.6);b(0,-.44,1,.025,.6);for(let i=0;i<=16;i++)b(-.5+i/16,0,i%16?.007:.02,.94,i%16?.3:.9);for(let i=0;i<8;i++)a.push(new THREE.TorusGeometry(.5,.07,3,8).scale(.1,.16,.4).translate(-.4375+i*.125,.39,0));return mergeGeometries(a.map(g=>g.toNonIndexed()))})();
const rorG=(()=>mergeGeometries([new THREE.CylinderGeometry(.42,.42,1,10),new THREE.CylinderGeometry(.56,.56,.02,10).translate(0,.46,0),new THREE.BoxGeometry(1.2,.012,1).translate(0,.1,-.4)]))();
const pollG=(()=>mergeGeometries([new THREE.CylinderGeometry(.3,.38,.7,16).translate(0,-.15,0),new THREE.CylinderGeometry(.5,.42,.16,16).translate(0,.28,0),new THREE.SphereGeometry(.5,16,6,0,7,0,T).scale(1,.28,1).translate(0,.36,0)]))();
const kupG=(()=>{const g=new THREE.CylinderGeometry(.5,.5,1,18,1,false,-T,Math.PI).rotateX(-T).scale(1,2,1).translate(0,-.5,0);return g})();
const bagG=(()=>{const g=new THREE.SphereGeometry(.5,14,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=a=>Math.sign(a)*Math.pow(Math.abs(a)*2,.55)*.5;p.setXYZ(i,f(p.getX(i)),f(p.getY(i)),f(p.getZ(i)))}g.computeVertexNormals();return g})();
const chunkG=(()=>{const g=new THREE.BoxGeometry(1,1,1,2,2,2).toNonIndexed(),p=g.attributes.position,m=new Map();
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].join();if(!m.has(k)){const e=k.split(',').filter(a=>Math.abs(a)>.4).length,s=e===3?.74:e===2?.9:1;m.set(k,[s+rnd(-.1,.1),s+rnd(-.1,.1),s+rnd(-.1,.1)])}const s=m.get(k);p.setXYZ(i,p.getX(i)*s[0],p.getY(i)*s[1],p.getZ(i)*s[2])}g.computeVertexNormals();return g})();
const tM=new THREE.Matrix4(),tP=V(),tQ=new THREE.Quaternion(),tS=V(),tC=new THREE.Color(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
const qS=new THREE.Quaternion();
/* Bara ändrade delar av en lista skickas till grafikkortet, i block om 32 */
function delvis(a){const n=a.itemSize*32,m=new Uint8Array(Math.ceil(a.count/32));a.smuts=i=>{const b=i>>5;if(!m[b]){m[b]=1;a.addUpdateRange(b*n,Math.min(n,a.array.length-b*n))}a.needsUpdate=true};a.onUpload?.(()=>m.fill(0));a.onUploadCallback=()=>m.fill(0);return a}
class Pool{
 constructor(geo,mat,cap,shadow=true){const g=geo.clone();this.off=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);g.setAttribute('aOff',this.off);
  const m=this.m=new THREE.InstancedMesh(g,mat,cap);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.count=0;m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;this.free=[];this.cap=cap;for(const a of[m.instanceMatrix,m.instanceColor,this.off])delvis(a);m.renderOrder=1;scene.add(m)}
 add(p,quat,s,off,col){let i;if(this.free.length)i=this.free.pop();else if(this.m.count<this.cap)i=this.m.count++;else return -1;
  this.off.setXYZ(i,off.x,off.y,off.z);this.off.smuts(i);this.m.setColorAt(i,col);this.m.instanceColor.smuts(i);this.set(i,p,quat,s);return i}
 set(i,p,quat,s){if(i<0)return;this.m.setMatrixAt(i,tM.compose(p,qS.copy(quat),s));this.m.instanceMatrix.smuts(i)}
 del(i){if(i<0)return;this.m.setMatrixAt(i,ZERO);this.m.instanceMatrix.smuts(i);this.free.push(i)}}
/* Detaljrika delar (fönster, räcken, lister, rör) sållas per bild mot kamerans synfält och ett största avstånd.
   mm, om, cm är alla instanser, nätet innehåller bara de synliga. De kastar ingen egen skugga. */
const DPOOLS=[],FRU=new THREE.Frustum(),FRM=new THREE.Matrix4();
class DPool extends Pool{
 constructor(geo,mat,cap,lim){super(geo,mat,cap,false);this.mm=new Float32Array(cap*16);this.om=new Float32Array(cap*3);this.cm=new Float32Array(cap*3);this.n=0;this.lim=lim;for(const a of[this.m.instanceMatrix,this.m.instanceColor,this.off])a.setUsage(THREE.DynamicDrawUsage);DPOOLS.push(this)}
 add(p,quat,s,off,col){let i;if(this.free.length)i=this.free.pop();else if(this.n<this.cap)i=this.n++;else return -1;this.om.set([off.x,off.y,off.z],i*3);this.cm.set([col.r,col.g,col.b],i*3);this.set(i,p,quat,s);return i}
 set(i,p,quat,s){if(i<0)return;tM.compose(p,qS.copy(quat),s).toArray(this.mm,i*16)}
 del(i){if(i<0)return;this.mm.fill(0,i*16,i*16+16);this.free.push(i)}
 sall(P,cx,cy,cz){const M=this.mm,A=this.m.instanceMatrix.array,O=this.off.array,C=this.m.instanceColor.array,L=this.lim*this.lim;let k=0;
  for(let i=0,e=0;i<this.n;i++,e+=16){if(!M[e+15])continue;const x=M[e+12],y=M[e+13],z=M[e+14];if(P){const dx=x-cx,dy=y-cy,dz=z-cz;if(dx*dx+dy*dy+dz*dz>L)continue;let ut=false;for(let q=0;q<4;q++){const p=P[q],n=p.normal;if(n.x*x+n.y*y+n.z*z+p.constant<-1.8){ut=true;break}}if(ut)continue}
   const d=k*16;for(let j=0;j<16;j++)A[d+j]=M[e+j];for(let j=0;j<3;j++){O[k*3+j]=this.om[i*3+j];C[k*3+j]=this.cm[i*3+j]}k++}
  this.m.count=k;for(const[a,c]of[[this.m.instanceMatrix,16],[this.m.instanceColor,3],[this.off,3]]){a.clearUpdateRanges();a.addUpdateRange(0,k*c);a.needsUpdate=true}}}
function sallaDetaljer(cam){if(cam){FRM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FRU.setFromProjectionMatrix(FRM)}for(const p of DPOOLS)p.sall(cam&&FRU.planes,cam?.position.x,cam?.position.y,cam?.position.z)}
const PO={};
for(const k of['plaster','brick','planks','roof','wood','concrete','paving','white','metal'])PO[k]=new Pool(boxG,MAT[k],({plaster:19000,brick:9000,concrete:9000,wood:7000,white:7000,planks:6000}[k]||2400));
for(const k of['plaster','brick','planks','roof','concrete','paving'])PO[k+'C']=new Pool(chunkG,MAT[k],1200);
for(const k of['plaster','brick','planks'])PO[k+'W']=new Pool(wedgeG,MAT[k],1300);
PO.sand=new DPool(bagG,MAT.sand,2000,170);PO.corr=new Pool(boxG,MAT.corr,5200);
PO.roofP=new Pool(pyrG,MAT.roof,60);PO.frame=new DPool(frameG,MAT.del,5200,260);PO.frameF=new DPool(frameF,MAT.del,2600,220);PO.list=new DPool(listG,MAT.del,3000,170);PO.taklist=new DPool(takG,MAT.del,1200,240);PO.valv=new Pool(valvG,MAT.granit,700);PO.valvP=new Pool(valvG,MAT.plaster,460);PO.granit=new Pool(boxG,MAT.granit,11500);PO.bergC=new Pool(chunkG,MAT.berg,200);PO.smide=new DPool(smidG,MAT.smide,1600,150);PO.ror=new DPool(rorG,MAT.smide,1500,130);PO.poll=new Pool(pollG,MAT.smide,120);PO.kupa=new Pool(kupG,MAT.corr,400);PO.glass=new Pool(boxG,MAT.glass,5200,false);
/* brandstege: en enhet är en våning, med stag in mot väggen på -z-sidan */
PO.stege=new DPool((()=>{const b=(x,y,z,w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),a=[b(-.46,0,.46,.06,1,.05),b(.46,0,.46,.06,1,.05)];for(let i=0;i<10;i++)a.push(b(0,-.45+i*.1,.46,.9,.011,.06));for(const x of[-.46,.46])a.push(b(x,.2,0,.06,.014,1));return mergeGeometries(a)})(),MAT.metal,520,150);
/* mörk kärna som står i stället för inredningen i hus långt bort */
PO.mork=new Pool(boxG,new THREE.MeshBasicMaterial({color:0x0a0908}),160,false);

/* dörrblad: speglar, ram och trycke på båda sidor. Bladet är 1 x 1 x 1, gångjärnet ligger vid x=-.5 */
{const W0=0xffffff,b=(x,y,w,h,d,z,c=W0)=>vfg(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),D=0x9a9a9a,S=0x55504a,mk=(sp,glas)=>{const a=[b(0,0,1,1,.62,0)];for(const e of[-1,1]){for(const[y,h]of sp){a.push(b(0,y,.66,h,.1,e*.36,D),b(0,y,.56,h-.05,.1,e*.4))}a.push(b(.41,-.02,.045,.09,.2,e*.42,S),b(.36,0,.13,.012,.5,e*.95,0xb8b2a2));if(glas)a.push(b(0,.32,.62,.2,.06,e*.44,0x1b2329))}return uvNoll(mergeGeometries(a))};
 PO.dorr=new DPool(mk([[.22,.42],[-.27,.32]]),MAT.del,2600,46);PO.port=new DPool(mk([[.0,.26],[-.32,.24]],1),MAT.del,260,200)}
/* gunnebostängsel med taggtråd överst */
PO.berg=new Pool(boxG,MAT.berg,160);PO.panel=new Pool(boxG,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:.25,envMapIntensity:1.2}),2600);
PO.nat=new DPool((()=>{const g=new THREE.PlaneGeometry(1,1).toNonIndexed(),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*8,u.getY(i)*4);return g})(),new THREE.MeshStandardMaterial({alphaTest:.35,side:THREE.DoubleSide,roughness:.5,metalness:.6,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#a7adb0';x.lineWidth=5;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke();const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})()}),420,190);
