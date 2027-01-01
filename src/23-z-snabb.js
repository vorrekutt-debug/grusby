/* ───────────── Snabbare ritning ─────────────
   Mätt på ett RTX 2080 Ti: grafikkortet var nästan ledigt, det var processorn som inte hann med ritanropen. */
/* En egen kopia av materialet till instanserna. Delas ett material mellan vanliga modeller och instanser byter three.js program fram och tillbaka
   varje gång, och räknar om alla inställningar. Kopian ärver allt från originalet, så färger och ljus följer med. */
const matK=new WeakMap();let matN=5e6;
function matKopia(m,k){let o=matK.get(m);if(!o)matK.set(m,o={});if(!o.f)o.f=k;if(o.f===k)return m;if(o[k])return o[k];const c=Object.create(m);Object.defineProperty(c,'id',{value:matN++});return o[k]=c}
const djupI=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),lagT=THREE.Layers.prototype.test;
/* tomma instanslistor hoppas över helt */
function tomHopp(m){if(m.userData.th)return;m.userData.th=1;m.layers.test=function(l){return m.count>0&&!(m.userData.skB&&lodNu!==lodS)&&!m.userData.dold&&lagT.call(this,l)}}
/* Delar som är mindre än ett par bildpunkter ritas inte. Skuggor från småsaker ritas bara nära. Kikarsikte flyttar gränsen utåt */
let lodF=1,lodK=170,lodS=46,lodNu=170;const lodC=V();
{const r0=renderer.shadowMap.render;renderer.shadowMap.render=function(...a){lodNu=lodS;r0.apply(this,a);lodNu=lodK}}
function litet(m){if(m.userData.th)return;m.userData.th=1;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere?.radius;if(!(r<60)||m.frustumCulled===false)return;m.layers.test=function(l){if(m.userData.dold||!lagT.call(this,l))return false;const b=m.geometry.boundingSphere;if(!b)return true;const e=m.matrixWorld.elements;lodC.copy(b.center).applyMatrix4(m.matrixWorld);const q=lodNu*b.radius*Math.hypot(e[0],e[1],e[2]);return lodC.distanceToSquared(lodP)<q*q}}
const lodP=V();let lodT=0;
function stepLod(){lodP.setFromMatrixPosition(camera.matrixWorld);lodK=170*lodF*Math.max(1,74/camera.fov);lodNu=lodK;stepSkymd();if(now>lodT){lodT=now+1.5;scene.traverse(m=>{if(m.isMesh&&!m.userData.th)m.isInstancedMesh?tomHopp(m):litet(m)})}}
/* Fordon bakom hus ritas inte. Några strålar per bild räcker för att hinna runt alla flera gånger i sekunden */
let skyI=0;const skyA=V(),skyB=V(),skyR={};
function skymt(v,p){const e=camera.position,D=e.distanceTo(p);if(D<28)return true;const x=(p.z-e.z)/D,z=-(p.x-e.x)/D;for(const[s,h]of[[0,2.2],[3.2,1.6],[-3.2,1.6]]){skyB.set(p.x+x*s,p.y+h,p.z+z*s);skyA.copy(skyB).sub(e);const L=skyA.length();skyA.divideScalar(L);const h0=world.castRay(new RAPIER.Ray(e,skyA),L,true,undefined,undefined,undefined,pBody,c=>{const o=colMap.get(c.handle);return !o||o.kind==='hus'||o.kind==='mur'||o.kind==='piece'});if(!h0)return true}return false}
function stepSkymd(){const L=[];for(const A of[tanks,vehs,battar])for(const v of A)if(v.g&&!v.gone)L.push(v);if(!L.length)return;for(let i=0;i<Math.min(5,L.length);i++){const v=L[skyI++%L.length],d=v!==P.tank&&!skymt(v,v.g.position);if(d!==!!v.dold0){v.dold0=d;v.g.traverse(m=>{if(m.isMesh)m.userData.dold=d})}}}
function snabba(){scene.traverse(m=>{if(!m.isMesh)return;const I=m.isInstancedMesh;if(I)tomHopp(m);else litet(m);const k=(I?'i':'m')+(I&&m.instanceColor?'c':''),f=a=>a.isShaderMaterial?a:matKopia(a,k);if(Array.isArray(m.material))m.material=m.material.map(f);else{const a=m.material;m.material=f(a);if(I&&m.castShadow&&!m.customDepthMaterial&&!a.alphaTest&&!a.alphaMap)m.customDepthMaterial=djupI}})}
/* saker som bara syns på nära håll: [läge, radie, funktion som slår på eller av, på nu] */
const NARA=[];let narTT=0;const nara=(p,r,f)=>{f(false);NARA.push({p,r,f,on:false})};
function stepNaraS(){if(now<narTT)return;narTT=now+.4;const c=camera.position;for(const n of NARA){const q=typeof n.p==='function'?n.p():n.p;if(!q)continue;const d=Math.hypot(q.x-c.x,q.z-c.z),on=d<n.r+(n.on?4:0);if(on!==n.on)n.f(n.on=on)}}
