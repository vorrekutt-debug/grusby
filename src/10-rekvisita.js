/* ───────────── Rekvisita ───────────── */
/* allt som lyser på elnätet: {mesh, sek} eller mesh.userData.sek */
const NATLJUS=[],LYKT0=[];/* kärnans gatlyktor: {m, p, sek} */
const vc=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
const M={matte:vc({roughness:.8}),metal:vc({roughness:.38,metalness:.75}),glossy:vc({roughness:.35,metalness:.1}),lamp:new THREE.MeshStandardMaterial({color:0xfff0d0,emissive:0xffc98a,emissiveIntensity:1.6})};
function part(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.applyMatrix4(tM.compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1)));const n=g.attributes.position.count,a=new Float32Array(n*3);tC.set(c);for(let i=0;i<n;i++)a.set([tC.r,tC.g,tC.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(r,h,n=14,r2=r)=>new THREE.CylinderGeometry(r2,r,h,n);
const mesh=(list,mat)=>{const m=new THREE.Mesh(Array.isArray(list)?mergeGeometries(list):list,mat);m.castShadow=m.receiveShadow=true;return m};
/* o: fast tills den träffas (fixed) eller lös från start */
let propN=0;const TOUGH={metal:230,concrete:300,car:260,plast:60,wood:90,cloth:60}; // hållfasthet för föremål utan eget sätt att gå sönder
function prop(o){o.nid=o.shard?'s':propN++;const g=o.g,b=world.createRigidBody((o.fixed?RAPIER.RigidBodyDesc.fixed():RAPIER.RigidBodyDesc.dynamic()).setTranslation(o.x,o.y||0,o.z).setRotation(tQ.setFromAxisAngle(YAW,o.yaw||0)).setAngularDamping(.3));
 o.cs=o.cols.map(d=>{const c=world.createCollider(d.setFriction(.7).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(o.fixed?9000:2500),b);colMap.set(c.handle,o);return c});
 Object.assign(o,{kind:'prop',body:b,hp:o.hp??100,rad:o.rad||1});mortal(o);o.pos=g.position;g.position.copy(b.translation());g.quaternion.copy(b.rotation());if(o.inst)instSet(o);else scene.add(g);objs.push(o);return o}
function instSet(o,zero){o.g.updateMatrix();for(const m of o.inst){m.setMatrixAt(o.ii,zero?ZERO:o.g.matrix);m.instanceMatrix.needsUpdate=true}}
function freeProp(o,j,at){vack(o);if(o.dead)return;if(o.fixed){if(!netOk())return;NET.ev('pf',o.nid);o.fixed=false;o.body.setBodyType(RAPIER.RigidBodyType.Dynamic,true);o.onFree?.()}if(j)o.body.applyImpulseAtPoint(j,at||o.body.worldCom(),true)}
function killProp(o){if(o.dead)return;o.dead=true;NET.ev('pd',o.nid);for(const c of o.cs)colMap.delete(c.handle);world.removeRigidBody(o.body);if(o.inst)instSet(o,true);else scene.remove(o.g)}
const CD=RAPIER.ColliderDesc;
{/* stockholmsk gatlykta: räfflad gjutjärnsstolpe med krökt arm och skärm */
 const J=0x18201d,arm=[...Array(9)].map((_,i)=>{const a=i/8*Math.PI,x=.55-Math.cos(a)*.55,y=5.2+Math.sin(a)*.42;return part(cyl(.026,.3,8),J,x,y,0,0,0,-a+T-T)}),lampG=mergeGeometries([part(cyl(.055,4.6,12,.045),J,0,2.9,0),part(cyl(.17,.12,16),J,0,.06,0),part(cyl(.13,.75,8,.09),J,0,.48,0),part(new THREE.TorusGeometry(.1,.03,6,16),J,0,.9,0,T),part(new THREE.TorusGeometry(.065,.022,6,16),J,0,3.4,0,T),part(new THREE.SphereGeometry(.075,12,8),J,0,5.28,0),...arm,part(cyl(.27,.2,18,.09),J,1.15,5.38,0),part(cyl(.3,.03,18),J,1.15,5.28,0),part(box(.5,.02,.02),J,.3,4.7,0,0,0,.6)]),bulb=new THREE.BoxGeometry(.5,.03,.2).translate(1.15,5.27,0);
  for(const bx of[-28,28])for(const bz of[-28,28])for(const[dx,dz,y]of[[-23.3,-8,Math.PI],[23.3,8,0],[-8,23.3,-T],[8,-23.3,T]]){const g=new THREE.Group();g.add(mesh(lampG,M.metal),new THREE.Mesh(bulb,M.lamp));{const X=bx+dx,Zz=bz+dz;LYKT0.push({m:g.children[1],p:V(X+Math.cos(y)*1.15,groundH(X,Zz)+5.1,Zz-Math.sin(y)*1.15),sek:sektor({x:X,z:Zz})})}
  prop({g,x:bx+dx,z:bz+dz,y:groundH(bx+dx,bz+dz)+.1,yaw:y,fixed:true,mat:'metal',hp:60,rad:3,cols:[CD.cylinder(2.7,.08).setTranslation(0,2.7,0).setDensity(900),CD.cuboid(.6,.06,.12).setTranslation(.7,5.33,0).setDensity(900)],onFree(){const l=g.children[1];l.visible=false;const p=V(1.15,5.3,0).applyQuaternion(g.quaternion).add(g.position);sparks(p,14);snd.pin()}})}}
const crateG=(()=>{const a=[part(box(.94,.94,.94),0x7d5f3d)];for(const x of[-1,1])for(const y of[-1,1])a.push(part(box(.12,.12,1),0x9a7950,x*.44,y*.44,0),part(box(1,.12,.12),0x9a7950,0,y*.44,x*.44),part(box(.12,1,.12),0x9a7950,x*.44,0,y*.44));return mergeGeometries(a)})();
const crateM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
const crate=(x,y,z,yaw)=>prop({g:mesh(crateG,crateM),x,y,z,yaw,mat:'wood',hp:45,cols:[CD.cuboid(.5,.5,.5).setDensity(160)],onBreak(o,v){const p=V().copy(o.body.translation()),r=new THREE.Quaternion().copy(o.body.rotation());bitsFrom({mat:'wood',size:V(1,1,1),q:r,col:null},10,v,p);for(let i=0;i<8;i++){const s=V(R(.5,1),.13,.045),l=V(R(-.4,.4),R(-.4,.4),R(-.4,.4)).applyQuaternion(r).add(p),id=PO.wood.add(l,r,s,l,tC.setRGB(1.1,1,.85));if(id>=0)addDyn({pool:PO.wood,id,mat:'wood',size:s,off:l,frag:true,shape:0},l,new THREE.Quaternion().random(),(v||V()).clone().multiplyScalar(R(.4,1)).add(V(R(-2,2),R(0,3),R(-2,2))),V(R(-6,6),R(-6,6),R(-6,6)))}}});
const barrelG=mergeGeometries([part(cyl(.29,.88,20),0xa32018),part(cyl(.305,.03,20),0x7e1812,0,.15),part(cyl(.305,.03,20),0x7e1812,0,-.15),part(cyl(.305,.03,20),0x5b1410,0,.43),part(cyl(.305,.03,20),0x5b1410,0,-.43),part(cyl(.294,.2,20),0xd9c23a,0,0)]);
const barrelM=vc({roughness:.45,metalness:.45});
const barrel=(x,z,y=.45)=>prop({g:mesh(barrelG,barrelM),x,y,z,mat:'metal',hp:30,cols:[CD.cylinder(.44,.3).setDensity(420)],onBreak(o){const p=V().copy(o.body.translation());todo.push({t:now+R(.02,.14),f:()=>explode(p,6.5,190)})}});
const benchG=mergeGeometries([...[0,1,2,3].map(i=>part(box(1.8,.04,.1),0x6d4a2b,0,.45,-.18+i*.125)),...[0,1,2].map(i=>part(box(1.8,.1,.035),0x6d4a2b,0,.62+i*.13,-.27-i*.03,-.2)),...[-.75,.75].flatMap(x=>[part(box(.06,.45,.42),0x24292a,x,.225,0),part(box(.05,.5,.05),0x24292a,x,.68,-.29,-.2)])]);
const bench=(x,z,yaw,y=0)=>prop({g:mesh(benchG,M.matte),x,y:groundH(x,z)+y,z,yaw,mat:'wood',hp:50,cols:[CD.cuboid(.9,.23,.22).setTranslation(0,.24,0).setDensity(180),CD.cuboid(.9,.2,.05).setTranslation(0,.75,-.3).setDensity(180)],onBreak:null});
const binG=mergeGeometries([part(cyl(.24,.8,16,.28),0x2f4a3a,0,.4),part(cyl(.3,.06,16),0x1e2d25,0,.82),part(cyl(.29,.12,16,.12),0x1e2d25,0,.9)]);
const bin=(x,z,y=.12)=>prop({g:mesh(binG,M.glossy),x,y:groundH(x,z)+y,z,mat:'metal',hp:1e3,cols:[CD.cylinder(.46,.28).setTranslation(0,.46,0).setDensity(130)]});
const coneG=mergeGeometries([part(cyl(.17,.62,16,.03),0xe2571c,0,.34),part(cyl(.128,.12,16,.1),0xeeeeee,0,.4),part(box(.42,.05,.42),0x222222,0,.025)]);
const cone=(x,z)=>prop({g:mesh(coneG,M.matte),x,y:groundH(x,z)+.02,z,mat:'plast',hp:1e4,rad:.4,cols:[CD.cone(.32,.17).setTranslation(0,.34,0).setDensity(60),CD.cuboid(.21,.025,.21).setTranslation(0,.025,0).setDensity(500)]});
for(const[x,z]of[[28,-20],[29.2,-20.4],[28.6,-19],[-29,30],[-30,29],[31,33],[-14,52.8],[8,-30]]){if(inHouse(x,z,.6))continue;const y=groundH(x,z);crate(x,y+.56,z,rnd(-.2,.2));if(rnd()>.4)crate(x+.05,y+1.6,z,rnd(-.3,.3))}
for(const[x,z]of[[26,-22],[26.8,-21.6],[26.3,-21],[-26,26],[-26.8,26.4],[33,28],[33.6,28.5],[-34,-13],[8.3,30],[8.3,30.8],[-8.4,-46],[47.4,9]])if(!inHouse(x,z,.4))barrel(x,z,groundH(x,z)+(road2(x,z)<6.5?.6:.5));
bench(-20,-20.5,2.3);bench(-15,-20,-2.3);bench(-23,-11.5,.8);bench(-12,-6.2,-.8);bench(-28,-9,0);
bin(-12,-8.2,0);bin(5.6,22);bin(-5.6,-22);bin(22,5.6);bin(5.6,-40);
for(let i=0;i<5;i++)cone(4.6-.9,-13-i*1.4);
{const t=canvasTex(512,220,(c,w,h)=>{c.fillStyle='#00559f';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=9;c.strokeRect(14,14,w-28,h-28);c.fillStyle='#fff';c.font='800 88px Overpass,Arial';c.textAlign='center';c.fillText('Stockholm',w/2,148)});
 const g=new THREE.Group();const s=new THREE.Mesh(box(1.9,.82,.04),[0,0,0,0,1,0].map(k=>k?new THREE.MeshStandardMaterial({map:t,roughness:.35}):new THREE.MeshStandardMaterial({color:0x888d90,roughness:.5,metalness:.6})));s.position.y=2;s.castShadow=true;g.add(s,mesh([part(cyl(.035,2.4,8),0x8a8f92,-.7,1.2,-.04),part(cyl(.035,2.4,8),0x8a8f92,.7,1.2,-.04)],M.metal));
 prop({g,x:5.3,y:groundH(5.3,35)+.1,z:35,yaw:-.25,fixed:true,mat:'metal',hp:80,cols:[CD.cuboid(.95,.41,.03).setTranslation(0,2,0).setDensity(500),CD.cuboid(.75,.8,.03).setTranslation(0,.8,0).setDensity(80)]})}

