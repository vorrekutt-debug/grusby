/* ───────────── Riktiga 3D-modeller ─────────────
   glTF hämtas från öppna källor efter start. Varje modell ersätter eller kompletterar en inbyggd modell.
   Går något inte att hämta fortsätter spelet med den inbyggda. Källor och licenser står i README. */
const MODELL={ok:[],fel:[],vantar:0},glMan=new THREE.LoadingManager(),dracoL=new DRACOLoader(glMan).setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/'),gltfL=new GLTFLoader(glMan).setDRACOLoader(dracoL);gltfL.setCrossOrigin('anonymous');
const PHM='https://dl.polyhaven.org/file/ph-assets/Models/';
const BIN4=new Set(['medical_box','old_tyre','painted_wooden_bench','shrub_03','wooden_military_crate']);
/* Poly Havens .gltf pekar på textures/x.jpg och x.bin, som ligger i andra kataloger */
glMan.setURLModifier(u=>{const m=u.match(/Models\/gltf\/1k\/([^/]+)\/(textures\/)?([^/]+)$/);return !m||m[3].endsWith('.gltf')?u:m[2]?PHM+'jpg/1k/'+m[1]+'/'+m[3]:PHM+'gltf/'+(BIN4.has(m[1])?'4k/':'8k/')+m[1]+'/'+m[3]});
const phUrl=id=>`${PHM}gltf/1k/${id}/${id}_1k.gltf`;
/* skuggor och PBR på alla delmodeller */
function rusta(o){o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;for(const t of Array.isArray(m.material)?m.material:[m.material]){for(const k of['map','normalMap','roughnessMap'])if(t[k])t[k].anisotropy=8;if('envMapIntensity'in t)t.envMapIntensity=1.1;if(t.aoMap)t.aoMapIntensity=1;if(t.transmission){t.transmission=0;t.transparent=true;t.opacity=Math.min(t.opacity,.55)}}});return o}
async function modell(namn,url,fn){MODELL.vantar++;try{const g=await gltfL.loadAsync(url);g.scene.updateMatrixWorld(true);fn(rusta(g.scene));MODELL.ok.push(namn)}catch(e){MODELL.fel.push(namn);console.warn('3D-modell saknas, den inbyggda används:',namn,e?.message||e)}MODELL.vantar--}
/* platta ut till [geometri, material] med valfri skala, vridning och centrering på marken */
function platt(o,{s=1,ry=0,len,mark=true}={}){const L=[],B=new THREE.Box3(),M4=new THREE.Matrix4();o.traverse(m=>{if(m.isMesh){const g=m.geometry.clone().applyMatrix4(m.matrixWorld);if(m.matrixWorld.determinant()<0&&g.index)g.index.array.reverse();L.push([g,m.material,m.name])}});for(const[g]of L){g.computeBoundingBox();B.union(g.boundingBox)}const c=B.getCenter(V()),z=B.getSize(V());if(len)s=len/Math.max(z.x,z.z);M4.makeRotationY(ry).multiply(new THREE.Matrix4().makeScale(s,s,s)).multiply(new THREE.Matrix4().makeTranslation(-c.x,mark?-B.min.y:-c.y,-c.z));for(const a of L)a[0].applyMatrix4(M4);L.stl=z.multiplyScalar(s);return L}
/* byt eller lägg till en sort i poolerna kring spelaren */
/* delar med samma material blir en enda modell, så att varje sort kostar ett ritanrop */
function slaIhop(L){const K=new Map();for(const a of L)(K.get(a[1])||K.set(a[1],[]).get(a[1])).push(a[0]);const U=[];for(const[mt,gs]of K){let g=gs[0];if(gs.length>1){const at=Object.keys(g.attributes).filter(k=>gs.every(q=>q.attributes[k]&&q.attributes[k].itemSize===g.attributes[k].itemSize));const n=gs.map(q=>{const c=q.index?q.toNonIndexed():q.clone();for(const k in c.attributes)if(!at.includes(k))c.deleteAttribute(k);else{const a=c.attributes[k];if(a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array)){const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);c.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}}c.morphAttributes={};return c});try{g=mergeGeometries(n)||null}catch{g=null}if(!g){for(const q of gs)U.push([q,mt]);continue}}U.push([g,mt])}return U}
function utByt(t,L,cap,r,o={}){L=slaIhop(L);const g=utP[t];if(g)for(const m of g.L){scene.remove(m);m.dispose()}nyP(t,L.map(a=>[a[0],a[1]]),0,cap??g.cap,r??g.r,o);utX=1e9}
const gruppAv=L=>{const g=new THREE.Group();for(const[a,b]of L)g.add(mesh(a,b));return g};
/* byt utseende på befintliga prop-föremål som delar geometri */
function propByt(G,L,y=0){for(const o of objs){if(o.dead||!o.g)continue;const ms=o.g.isMesh?[o.g]:o.g.children;for(const m of ms)if(m.isMesh&&m.geometry===G){const g=gruppAv(L);g.traverse(a=>a.castShadow=false);g.position.y=y;m.add(g);nara(()=>o.dead?null:m.getWorldPosition(tP),32,on=>{m.geometry=on?tomG:G;g.visible=on})}}}
const nerLagd=(g,r=48)=>{g.traverse(m=>{m.castShadow=false;m.matrixAutoUpdate=false;m.updateMatrix()});scene.add(g);nara(g.position,r,on=>g.visible=on)};
const tomG=new THREE.BufferGeometry();tomG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));tomG.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(9),3));tomG.setAttribute('color',new THREE.BufferAttribute(new Float32Array(9),3));

/* ── Var de nya föremålen står ── */
{let sd=4242;const r=()=>(sd=sd*16807%2147483647)/2147483647;for(const k of KV)if(k.typ==='park')for(let i=0;i<46;i++){const x=lerp(k.x0+3,k.x1-3,r()),z=lerp(k.z0+3,k.z1-3,r());if(arGras(x,z)&&arGras(x+1,z)&&arGras(x,z+1))utAdd(r()<.6?'buske':'orm',x,z,r()*6.28,{s:.8+r()*.7})}
 for(let i=0;i<TRADU.length;i+=5){const a=TRADU[i],x=a[0]+r()*5-2.5,z=a[1]+r()*5-2.5;if(arGras(x,z)&&arGras(x+1,z)&&uteHojd(x,z)>UK-.4)utAdd(r()<.35?'buske':r()<.85?'orm':'sten',x,z,r()*6.28,{s:.7+r()*.8})}
 /* vägspärrar av betong vid infarterna till stridszonen, med luckor att köra igenom */
 for(const[x,z,v]of[[0,-318,0],[0,-560,0],[-318,0,1],[318,0,1],[0,330,0],[0,700,0],[330,-340,0],[-190,-345,0]])for(const e of[-1,1])for(let i=0;i<2;i++){const o=e*(4.2+i*1.75),d=e*2.6+i*.3,X=v?x+d:x+o,Z=v?z+o:z+d,h=(v?T:0)+(r()-.5)*.3;utAdd('spar',X,Z,h);ufA(X,groundH(X,Z)+.5,Z,.8,.55,.25,h)}
 for(const l of[...utI.values()])for(const e of l){if(e.t==='bil'&&r()<.045){e.t='tackt';e.uf[8]='wood'}else if(e.t==='korg'&&r()<.5){const x=e.x+.7,z=e.z+.3;utAdd('sopor',x,z,r()*6)}}
 let n=0;for(const l of UF.keys())n=l;for(const i of UF.keys())if(!ufC0.has(i)){utL(ufC,UF[i][0],UF[i][2]).push(i)}}
nyP('buske',[[(()=>{const a=[];for(let i=0;i<14;i++){const t=R(.5,.95);a.push(new THREE.PlaneGeometry(t,t).rotateX(R(-.6,.6)).rotateY(R(0,6)).translate(R(-.45,.45),R(.25,.75),R(-.45,.45)))}const g=mergeGeometries(a),n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<n.count;i++){tP.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();n.setXYZ(i,tP.x,tP.y,tP.z)}return g})(),leafMat]],0,150,95);
nyP('spar',[[mergeGeometries([part(box(1.55,.5,.5),0x9b978f,0,.25,0),part(box(1.5,.6,.26),0xa5a199,0,.75,0)]),M.matte]],0,40,160);
nyP('sopor',[[part(new THREE.SphereGeometry(.3,10,8).scale(1,.9,1),0x141516,0,.25,0),M.glossy]],0,40,70);
nyP('tackt',[[mergeGeometries([part(box(1.7,.7,4.1),0x6d7274,0,.6,0),part(box(1.4,.6,2.2),0x6d7274,0,1.15,-.2)]),M.matte]],0,24,140);
/* ── Hämtning ── */
let modT=0;function hamtaModeller(){if(modT)return;modT=1;const P0=[
 modell('Betongspärr',phUrl('concrete_road_barrier_02'),o=>utByt('spar',platt(o),30,110)),
 modell('Täckt bil',phUrl('covered_car'),o=>{const L=platt(o);utByt('tackt',platt(o,{ry:L.stl.x>L.stl.z?T:0}),24,140)}),
 modell('Soppåse',phUrl('trashbag'),o=>utByt('sopor',platt(o),24,45,{sk:0})),
 modell('Papperskorg',phUrl('metal_trash_can'),o=>{const L=platt(o);if(L.stl.x<1.2)utByt('korg',L,40,80);else{/* flera delar i samma fil: ta den vänstra */const B=new THREE.Box3(),K=[];for(const a of L){a[0].computeBoundingBox();const c=a[0].boundingBox.getCenter(V());if(c.x<0)K.push(a)}if(K.length){for(const a of K)B.union(a[0].boundingBox);const c=B.getCenter(V());for(const a of K)a[0].translate(-c.x,0,-c.z);utByt('korg',K,40,80)}}}),
 modell('Elskåp',phUrl('utility_box_02'),o=>{const L=platt(o);utByt('skap',L,40,100);propByt(elG,L)}),
 modell('Parkbänk',phUrl('painted_wooden_bench'),o=>{const L=platt(o,{len:1.8});utByt('bank',L,40,90)}),
 modell('Ormbunke',phUrl('fern_02'),o=>{const L=platt(o,{len:1.3});for(const a of L){a[1].side=THREE.DoubleSide;a[1].alphaTest=.4;a[1].transparent=false}utByt('orm',L,qi?110:40,55,{sk:0})}),
 modell('Buske',phUrl('shrub_03'),o=>{const L=platt(o,{len:1.9});for(const a of L){a[1].side=THREE.DoubleSide;a[1].alphaTest=.4;a[1].transparent=false}utByt('buske',L,qi?60:24,60)}),
 modell('Mossiga block',phUrl('rock_moss_set_01'),o=>{const L=platt(o,{len:6});utByt('sten',L,qi?10:4,130)}),
 modell('Ammunitionslåda',phUrl('old_military_crate'),o=>{const L=platt(o,{len:1.15});propByt(ammoG,L)}),
 modell('Däck',phUrl('old_tyre'),o=>{const L=platt(o);for(const[x,z]of DUMP)for(let i=0;i<3;i++){const g=gruppAv(L);g.position.set(x+.9,groundH(x,z)+.02+i*.165,z+.5);g.rotation.y=i*1.3;nerLagd(g)}}),
 modell('Militärlåda',phUrl('wooden_military_crate'),o=>{const L=platt(o);for(const[x,z,y]of DUMP){const g=gruppAv(L);g.position.set(x,groundH(x,z),z);g.rotation.y=y;nerLagd(g);const h=gruppAv(L);h.position.set(x+.1,groundH(x,z)+L.stl.y,z+.05);h.rotation.y=y+.25;nerLagd(h)}}),
 modell('Jeepdunk',phUrl('metal_jerrycan_green'),o=>{const L=platt(o);for(const[x,z]of DUMP)for(let i=0;i<3;i++){const g=gruppAv(L);g.position.set(x-1.1+i*.05,groundH(x,z),z-.35+i*.24);g.rotation.y=.1*i;nerLagd(g)}}),
 modell('Repetergevär',phUrl('bolt_action_rifle_7_62'),o=>{const L=platt(o);for(const[x,z,y]of DUMP){const g=gruppAv(L);g.position.set(x+.1,groundH(x,z)+.98,z+.06);g.rotation.y=y+.35;nerLagd(g)}}),
 modell('Sjukvårdslåda',phUrl('medical_box'),o=>{MEDG=platt(o)}),
 modell('Ferrari 458',"https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/ferrari.glb",o=>{o.traverse(m=>{if(m.isMesh&&/glass/i.test(m.name))m.material=carGlass});const L0=platt(o,{len:4.55}),L=L0;const m=new Map();for(const[g,a,n]of L){const k=/^body$/i.test(n)?bilPM:a;(m.get(k)||m.set(k,[]).get(k)).push(g)}const U=[];for(const[a,gs]of m)for(const g of gs)U.push([g,a]);/* allt utom lack och glas får färgen i hörnen och ritas i ett svep */for(const u of U)if(u[1]!==bilPM&&u[1]!==carGlass){const g=(u[0].index?u[0].toNonIndexed():u[0].clone()),n=g.attributes.position.count,c=u[1].color||tC.set(0x222222),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));u[0]=g;u[1]=M.glossy}U.sort((a,b)=>(b[1]===bilPM)-(a[1]===bilPM));utByt('bil_sport',U,6,120,{farg:1})}),
];return Promise.all(P0)}
/* upplag vid ammunitionsplatserna: [x, z, vridning] */
const DUMP=[[-144,-21,.4],[7.4,41,1.2],[-36,-101,.2],[104.6,-49,.8],[-7.5,-290,0]];let MEDG=null;
hamtaModeller();
