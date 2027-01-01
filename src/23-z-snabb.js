/* ───────────── Snabbare ritning ─────────────
   Mätt på ett RTX 2080 Ti: grafikkortet var nästan ledigt, det var processorn som inte hann med ritanropen. */
/* En egen kopia av materialet till instanserna. Delas ett material mellan vanliga modeller och instanser byter three.js program fram och tillbaka
   varje gång, och räknar om alla inställningar. Kopian ärver allt från originalet, så färger och ljus följer med. */
const matK=new WeakMap();let matN=5e6;
function matKopia(m,k){let o=matK.get(m);if(!o)matK.set(m,o={});if(!o.f)o.f=k;if(o.f===k)return m;if(o[k])return o[k];const c=Object.create(m);Object.defineProperty(c,'id',{value:matN++});return o[k]=c}
const djupI=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),lagT=THREE.Layers.prototype.test;
/* tomma instanslistor hoppas över helt */
function tomHopp(m){if(m.userData.th)return;m.userData.th=1;m.layers.test=function(l){return m.count>0&&lagT.call(this,l)}}
/* Delar som är mindre än ett par bildpunkter ritas inte. Skuggor från småsaker ritas bara nära. Kikarsikte flyttar gränsen utåt */
let lodF=1,lodK=170,lodS=46,lodNu=170;const lodC=V();
{const r0=renderer.shadowMap.render;renderer.shadowMap.render=function(...a){lodNu=lodS;r0.apply(this,a);lodNu=lodK}}
function litet(m){if(m.userData.th)return;m.userData.th=1;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere?.radius;if(!(r<60)||m.frustumCulled===false)return;m.layers.test=function(l){if(!lagT.call(this,l))return false;const b=m.geometry.boundingSphere;if(!b)return true;const e=m.matrixWorld.elements;lodC.copy(b.center).applyMatrix4(m.matrixWorld);const q=lodNu*b.radius*Math.hypot(e[0],e[1],e[2]);return lodC.distanceToSquared(lodP)<q*q}}
const lodP=V();let lodT=0;
function stepLod(){lodP.setFromMatrixPosition(camera.matrixWorld);lodK=170*lodF*Math.max(1,74/camera.fov);lodNu=lodK;if(now>lodT){lodT=now+1.5;scene.traverse(m=>{if(m.isMesh&&!m.userData.th)m.isInstancedMesh?tomHopp(m):litet(m)})}}
function snabba(){scene.traverse(m=>{if(!m.isMesh)return;const I=m.isInstancedMesh;if(I)tomHopp(m);else litet(m);const k=(I?'i':'m')+(I&&m.instanceColor?'c':''),f=a=>a.isShaderMaterial?a:matKopia(a,k);if(Array.isArray(m.material))m.material=m.material.map(f);else{const a=m.material;m.material=f(a);if(I&&m.castShadow&&!m.customDepthMaterial&&!a.alphaTest&&!a.alphaMap)m.customDepthMaterial=djupI}})}
/* saker som bara syns på nära håll: [läge, radie, funktion som slår på eller av, på nu] */
const NARA=[];let narTT=0;const nara=(p,r,f)=>{f(false);NARA.push({p,r,f,on:false})};
function stepNaraS(){if(now<narTT)return;narTT=now+.4;const c=camera.position;for(const n of NARA){const q=typeof n.p==='function'?n.p():n.p;if(!q)continue;const d=Math.hypot(q.x-c.x,q.z-c.z),on=d<n.r+(n.on?4:0);if(on!==n.on)n.f(n.on=on)}}
