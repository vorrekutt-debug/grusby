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
  ${wall?'diffuseColor.rgb*=mix(vec3(.56,.52,.46),vec3(1.),smoothstep(-.1,1.3,vB.y+mac*.7-.35));':''}`)};
 m.customProgramCacheKey=()=>'box'+(wall?1:0);return m}
const MAT={plaster:boxMat(TX.plaster,3,{},1),brick:boxMat(TX.brick,2,{},1),planks:boxMat(TX.planks,2,{},1),roof:boxMat(TX.roof,2),wood:boxMat(TX.wood,1.6),concrete:boxMat(TX.concrete,3),paving:boxMat(TX.paving,2),metal:boxMat(TX.metal,1.5,{metalness:.55}),
 white:boxMat(TX.planks,2.7,{color:0xffffff})};
MAT.sand=boxMat(TX.sand,1);MAT.corr=boxMat(TX.corr,2.4,{metalness:.35});
MAT.glass=new THREE.MeshStandardMaterial({color:0x1b252b,roughness:.04,metalness:.35,transparent:true,opacity:.66,envMapIntensity:2.6});
const DENS={plaster:1500,brick:1800,planks:520,roof:1300,wood:600,concrete:2300,paving:2200,metal:2500,white:520,glass:2400,sand:1500,corr:1600};
const boxG=new THREE.BoxGeometry(1,1,1);
const wedgeG=(()=>{const s=new THREE.Shape();s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.5);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(-Math.PI/2);return g})(); // stiger mot +z
const pyrG=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4).toNonIndexed();pyrG.computeVertexNormals();
const frameG=(()=>{const b=(x,y,w,h,d=1,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);return mergeGeometries([b(-.46,0,.08,1),b(.46,0,.08,1),b(0,.465,1,.07),b(0,-.465,1.12,.07,1.9,.3),b(0,0,.055,.9,.7),b(0,.16,.9,.045,.7)])})();
const bagG=(()=>{const g=new THREE.SphereGeometry(.5,14,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=a=>Math.sign(a)*Math.pow(Math.abs(a)*2,.55)*.5;p.setXYZ(i,f(p.getX(i)),f(p.getY(i)),f(p.getZ(i)))}g.computeVertexNormals();return g})();
const chunkG=(()=>{const g=new THREE.BoxGeometry(1,1,1,2,2,2).toNonIndexed(),p=g.attributes.position,m=new Map();
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].join();if(!m.has(k)){const e=k.split(',').filter(a=>Math.abs(a)>.4).length,s=e===3?.74:e===2?.9:1;m.set(k,[s+rnd(-.1,.1),s+rnd(-.1,.1),s+rnd(-.1,.1)])}const s=m.get(k);p.setXYZ(i,p.getX(i)*s[0],p.getY(i)*s[1],p.getZ(i)*s[2])}g.computeVertexNormals();return g})();
const tM=new THREE.Matrix4(),tP=V(),tQ=new THREE.Quaternion(),tS=V(),tC=new THREE.Color(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
const qS=new THREE.Quaternion();
class Pool{
 constructor(geo,mat,cap,shadow=true){const g=geo.clone();this.off=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);g.setAttribute('aOff',this.off);
  const m=this.m=new THREE.InstancedMesh(g,mat,cap);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.count=0;m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;this.free=[];this.cap=cap;scene.add(m)}
 add(p,quat,s,off,col){let i;if(this.free.length)i=this.free.pop();else if(this.m.count<this.cap)i=this.m.count++;else return -1;
  this.off.setXYZ(i,off.x,off.y,off.z);this.off.needsUpdate=true;this.m.setColorAt(i,col);this.m.instanceColor.needsUpdate=true;this.set(i,p,quat,s);return i}
 set(i,p,quat,s){if(i<0)return;this.m.setMatrixAt(i,tM.compose(p,qS.copy(quat),s));this.m.instanceMatrix.needsUpdate=true}
 del(i){if(i<0)return;this.m.setMatrixAt(i,ZERO);this.m.instanceMatrix.needsUpdate=true;this.free.push(i)}}
const PO={};
for(const k of['plaster','brick','planks','roof','wood','concrete','paving','white','metal'])PO[k]=new Pool(boxG,MAT[k],({plaster:19000,brick:9000,concrete:9000,wood:7000,white:7000,planks:6000}[k]||2400));
for(const k of['plaster','brick','planks','roof','concrete','paving'])PO[k+'C']=new Pool(chunkG,MAT[k],1200);
for(const k of['plaster','brick','planks'])PO[k+'W']=new Pool(wedgeG,MAT[k],1300);
PO.sand=new Pool(bagG,MAT.sand,2000);PO.corr=new Pool(boxG,MAT.corr,5200);
PO.roofP=new Pool(pyrG,MAT.roof,8);PO.frame=new Pool(frameG,MAT.white,5200);PO.glass=new Pool(boxG,MAT.glass,5200,false);
/* brandstege: en enhet är en våning, med stag in mot väggen på -z-sidan */
PO.stege=new Pool((()=>{const b=(x,y,z,w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),a=[b(-.46,0,.46,.06,1,.05),b(.46,0,.46,.06,1,.05)];for(let i=0;i<10;i++)a.push(b(0,-.45+i*.1,.46,.9,.011,.06));for(const x of[-.46,.46])a.push(b(x,.2,0,.06,.014,1));return mergeGeometries(a)})(),MAT.metal,520);
/* mörk kärna som står i stället för inredningen i hus långt bort */
PO.mork=new Pool(boxG,new THREE.MeshBasicMaterial({color:0x0a0908}),160,false);

