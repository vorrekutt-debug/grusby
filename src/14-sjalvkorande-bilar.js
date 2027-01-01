/* ───────────── Självkörande bilar ───────────── */
let now=0,timeK=1,slow=false;
const plerp=(k,z)=>{for(let i=1;i<k.length;i++)if(z<=k[i][0])return lerp(k[i-1][1],k[i][1],(z-k[i-1][0])/(k[i][0]-k[i-1][0]));return k[k.length-1][1]};
const TYPES={
 sedan:{L:4.5,W:.9,top:[[-2.25,.74],[-2.2,.98],[-1.55,1.03],[-.95,1.41],[-.3,1.47],[.25,1.44],[1.05,1.0],[2,.84],[2.25,.66]],cab:[-1.6,1.1]},
 hatch:{L:4.1,W:.88,top:[[-2.05,.8],[-2,1.02],[-1.7,1.42],[-.4,1.53],[.3,1.5],[1.05,1.02],[1.85,.88],[2.05,.68]],cab:[-2.02,1.1]},
 pickup:{L:4.9,W:.94,top:[[-2.45,.88],[-2.4,1.04],[-.66,1.06],[-.54,1.74],[.35,1.78],[1.02,1.2],[2.2,1.08],[2.45,.72]],cab:[-.62,1.1]},
 van:{L:4.9,W:.96,top:[[-2.45,.8],[-2.4,2.0],[-1.5,2.08],[.9,2.06],[1.65,1.2],[2.3,1.02],[2.45,.7]],cab:[.35,1.72]},
 kombi:{L:4.8,W:.92,top:[[-2.4,.8],[-2.34,1.04],[-2.02,1.43],[-.4,1.52],[.25,1.47],[1.05,1.03],[2.05,.88],[2.4,.68]],cab:[-2.3,1.12]},
 /* Terrängbil 16 Galten: hög, kantig och bepansrad, stora hjul */
 galt:{L:5.5,W:1.14,top:[[-2.75,1.3],[-2.7,1.98],[-1.2,2.08],[.62,2.08],[1.14,1.42],[2.5,1.26],[2.75,.98]],cab:[-1.5,1.25],belt:1.4,sill:.42,wz:1.68,wr:.5,ar:.6,m:3400,terr:1,gun:[0,2.42,-.45]}};
TYPES.tek={...TYPES.pickup,terr:1,m:1650,gun:[0,1.72,-1.35]};TYPES.amb={...TYPES.van,m:1750};TYPES.polis={...TYPES.kombi,m:1700};TYPES.taxi={...TYPES.kombi};
const WZ=1.34,WR=.34;
function carGeo(ty){const t=TYPES[ty],n=76,rows=[],h=t.L/2;for(let i=0;i<=n;i++){const z=-h+t.L*i/n,e=Math.abs(z)/h,w=t.W*(1-.13*e**6-.03*e*e),top=plerp(t.top,z);const wz=t.wz||WZ,ar=t.ar||.42;let sill=(t.sill||.23)+.1*e**8;for(const zw of[-wz,wz]){const d=Math.abs(z-zw);if(d<ar)sill=Math.max(sill,.34+Math.sqrt(ar*ar-d*d)*.92)}
  const belt=Math.min(top-.05,t.belt?lerp(t.belt,t.belt-.12,sstep(-1,2.2,z)):lerp(.99,.84,sstep(-1,2.2,z))),cabin=top-belt>.13,wt=cabin?w*(ty==='van'?.86:lerp(.93,.7,clamp((top-belt)/.5,0,1))):w*.9;
  const y1=Math.max(t.belt?.62:.42,sill+.02),y2=Math.max(t.belt?1:.68,sill+.05);rows.push({z,top,belt,p:[[w*.95,sill],[w*.99,y1],[w,Math.min(y2,belt-.02)],[w*.965,belt],[wt,top-.035],[wt*.62,top],[0,top+.012]]})}
 const paint=[],glass=[],full=r=>[...r.p.map(p=>[-p[0],p[1],r.z]),...r.p.slice(0,-1).reverse().map(p=>[p[0],p[1],r.z])];
 for(let i=0;i<n;i++){const a=rows[i],b=rows[i+1],A=full(a),B=full(b),zm=(a.z+b.z)/2,sl=Math.abs(b.top-a.top)/(b.z-a.z),inC=zm>t.cab[0]&&zm<t.cab[1];
  for(let k=0;k<12;k++){const s=k<6?k:11-k,hc=Math.min(a.top-a.belt,b.top-b.belt);const pil=Math.abs(zm+.3)<.05||(ty==='sedan'&&Math.abs(zm+1.12)<.05);
   const side=s===3&&inC&&hc>.16&&!pil,scr=s>=4&&inC&&sl>.33&&Math.max(a.top,b.top)>1.06&&Math.min(a.top,b.top)<Math.max(...t.top.map(q=>q[1]))-(ty==='van'?.1:.05);
   (side||scr?glass:paint).push(...A[k],...B[k],...B[k+1],...A[k],...B[k+1],...A[k+1])}}
 for(const[r,s]of[[rows[0],-1],[rows[n],1]]){const F=full(r);for(let k=1;k<12;k++){const t=[F[0],F[k],F[k+1]];if(s<0)t.reverse();paint.push(...t.flat())}}
 const mk=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g};
 /* se till att normalerna pekar utåt */
 const out=g=>{const p=g.attributes.position,m=g.attributes.normal;let s=0;for(let i=0;i<p.count;i++)s+=p.getX(i)*m.getX(i)+(p.getY(i)-.8)*m.getY(i);if(s<0){for(let i=0;i<p.count;i+=3){const a=[p.getX(i+1),p.getY(i+1),p.getZ(i+1)];p.setXYZ(i+1,p.getX(i+2),p.getY(i+2),p.getZ(i+2));p.setXYZ(i+2,...a)}}return g};
 return{paint:toCreasedNormals(out(mk(paint)),.5),glass:toCreasedNormals(out(mk(glass)),.7),t}}
const CG={};for(const k in TYPES)CG[k]=carGeo(k);
function carDetail(ty){const t=TYPES[ty],h=t.L/2,w=t.W,K=0x0d0f10,a=[part(box(w*1.5,.34,t.L*.9),K,0,.36),part(box(w*1.72,.16,.12),K,0,.36,h-.05),part(box(w*1.72,.16,.12),K,0,.38,-h+.05),part(box(w*1.0,.12,.05),0x16191b,0,.57,h-.012),part(box(.5,.11,.02),0xe8e8e4,0,.44,h+.02),part(box(.5,.11,.02),0xe8e8e4,0,.62,-h-.012)];
 for(const s of[-1,1]){a.push(part(box(.2,.13,.1),K,s*(w+.07),1.0,.72),part(box(w*.55,.5,.14),0x23201d,s*w*.4,t.belt?1.28:ty==='van'||ty==='amb'?1.2:ty==='pickup'||ty==='tek'?1:.78,ty==='van'||ty==='amb'?.36:-.22,-.15),part(box(w*.55,.14,.5),0x23201d,s*w*.4,t.belt?.98:ty==='van'||ty==='amb'?.9:ty==='pickup'||ty==='tek'?.72:.5,ty==='van'||ty==='amb'?.62:.1));for(const z of[-1.15,-.28,.8])a.push(part(box(.012,.5,.014),K,s*(w*.985),.66,z));a.push(part(box(.02,.03,.16),0x8a8d90,s*w*.995,.82,-.12),part(box(.02,.05,t.L*.42),K,s*w*.985,.3))}
 if(ty==='galt')a.push(part(box(w*1.9,.2,.16),0x2b2f24,0,.62,h+.02),part(box(.9,.5,.04),0x1c1f18,0,.98,h-.02),part(cyl(.42,.2,24),0x141414,-w*.2,1.35,-h-.12,T),part(cyl(.5,.08,28),0x3f4a33,0,2.12,-.45),part(cyl(.008,1.9,6),0x111,.9,2.9,-1.9),part(cyl(.05,1.5,12),0x3a4030,-w-.02,1.0,1.1),...[-1,1].flatMap(s=>[part(box(.05,.05,2.2),0x2b2f24,s*(w+.03),.5,0),part(box(.3,.18,.12),0x2b2f24,s*w*.7,1.3,h-.2)]));
 if(ty==='tek')a.push(part(cyl(.05,.72,14),0x23262a,0,1.36,-1.35),part(cyl(.2,.03,20),0x23262a,0,1.01,-1.35),...[-1,1].map(s=>part(cyl(.022,.85,10),0x1a1c1e,s*w*.7,1.45,-.72)),part(cyl(.022,w*1.4,10),0x1a1c1e,0,1.86,-.72,0,0,T));
 if(ty==='polis'){for(const s of[-1,1])for(let i=0;i<9;i++)for(const j of[0,1])a.push(part(box(.012,.15,.42),(i+j)%2?0x1b4fa8:0xf3dc20,s*w*.997,.6+j*.15,-1.85+i*.42));a.push(part(box(1.15,.09,.24),0x1c62ff,0,1.56,-.1),part(box(.5,.1,.26),0x22262a,0,1.56,-.1),part(box(.8,.12,.02),0x1b4fa8,0,.9,-h-.01))}
 if(ty==='taxi')a.push(part(box(.5,.15,.16),0xf2c81c,0,1.58,-.1),part(box(.34,.07,.17),0x15181a,0,1.58,-.1));
 if(ty==='amb'){for(const s of[-1,1])for(let i=0;i<8;i++)a.push(part(box(.012,.2,.42),i%2?0x12539c:0x1d7a44,s*(w*.995),i%2?.76:.96,-2+i*.44));a.push(part(box(1.3,.12,.22),0x1c62ff,0,2.16,.55),part(box(.7,.16,.02),0xffffff,0,1.75,-h-.02))}
 return mergeGeometries(a)}
const headG={},tailG={};for(const k in TYPES){const t=TYPES[k],h=t.L/2,y=plerp(t.top,h)-.02;headG[k]=mergeGeometries([-1,1].map(s=>box(.36,.12,.09).rotateY(s*.22).translate(s*t.W*.62,y,h-.055)));tailG[k]=mergeGeometries([-1,1].map(s=>box(.26,.16,.07).translate(s*t.W*.68,.84,-h+.03)));CG[k].det=carDetail(k)}
const wheelG=(()=>{const a=[part(new THREE.TorusGeometry(WR-.085,.09,10,26).scale(1,1,1.25),0x141414,0,0,0,0,T),part(cyl(.2,.17,20),0x17191a,0,0,0,0,0,T)];for(let i=0;i<5;i++)for(const s of[-1,1])a.push(part(box(.02,.19,.055).translate(0,.1,0),0xa9adb0,s*.09,0,0,i*1.2566));for(const s of[-1,1])a.push(part(cyl(.045,.03,10),0xc4c7c9,s*.095,0,0,0,0,T),part(new THREE.TorusGeometry(.205,.014,6,24),0xa9adb0,s*.085,0,0,0,T));return mergeGeometries(a)})();
const wheelM=vc({roughness:.6,metalness:.25}),headM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff0d8,emissiveIntensity:2.2,roughness:.1}),tailM=new THREE.MeshStandardMaterial({color:0x7a0a08,emissive:0xff1a10,emissiveIntensity:.7,roughness:.2}),brakeM=tailM.clone();brakeM.emissiveIntensity=4;const deadL=new THREE.MeshStandardMaterial({color:0x17181a,roughness:.4});
const carGlass=new THREE.MeshStandardMaterial({color:0x10171b,roughness:.03,metalness:.4,transparent:true,opacity:.72,envMapIntensity:2.4,side:THREE.DoubleSide});
const charM=new THREE.MeshStandardMaterial({color:0x1d1a18,roughness:.95,metalness:.2,side:THREE.DoubleSide,map:TX.gravel.map});
const cars=[];let carN=1;
class Car{
 constructor(ty,color,x,z,yaw,ai){this.kind='car';this.ty=ty;this.t=TYPES[ty];this.hp=100;this.ai=ai;this.mat='car';this.rad=2.3;const g=this.g=new THREE.Group(),G=CG[ty];
  this.paint=new THREE.MeshPhysicalMaterial({color,roughness:.42,metalness:.35,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.5,side:THREE.DoubleSide});
  this.body3=mesh(G.paint.clone(),this.paint);this.glass=mesh(G.glass,carGlass);this.det=mesh(G.det.clone(),M.glossy);this.head=new THREE.Mesh(headG[ty],headM);this.tail=new THREE.Mesh(tailG[ty],tailM);
  const in3=this.in3=new THREE.Group();in3.position.y=-.55;in3.add(this.body3,this.glass,this.det,this.head,this.tail);g.add(in3);scene.add(g);
  this.w3=[0,1,2,3].map(()=>{const m=mesh(wheelG,wheelM);m.scale.setScalar((TYPES[ty].wr||WR)/WR);m.rotation.order='YXZ';g.add(m);return m});this.pop=[0,0,0,0];
  const mq=(TYPES[ty].m||1350)/1350,wz=TYPES[ty].wz||WZ,wr=TYPES[ty].wr||WR;const b=this.body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,groundH(x,z)+.75,z).setRotation(tQ.setFromAxisAngle(YAW,yaw)).setCanSleep(!ai).setAdditionalMassProperties(TYPES[ty].m||1350,{x:0,y:-.2,z:.1},{x:2100*mq,y:2300*mq,z:560*mq},{x:0,y:0,z:0,w:1}).setAngularDamping(.4));
  const t=this.t,mt=Math.max(...t.top.map(a=>a[1])),mk=d=>{const c=world.createCollider(d.setDensity(0).setFriction(.35).setRestitution(.1).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(22000),b);colMap.set(c.handle,this);return c};
  this.cs=[mk(CD.roundCuboid(t.W-.08,.24,t.L/2-.08,.08).setTranslation(0,.1,0)),mk(CD.cuboid(t.W*.76,(mt-.95)/2,(t.cab[1]-t.cab[0])*.36).setTranslation(0,(mt+.95)/2-.55,ty==='van'?-.5:(t.cab[0]+t.cab[1])/2))];
  if(ty==='van')this.cs.push(mk(CD.cuboid(t.W*.86,.5,1.6).setTranslation(0,.95,-.75)));
  const vc=this.v=world.createVehicleController(b);vc.indexUpAxis=1;vc.setIndexForwardAxis=2;for(let i=0;i<4;i++){vc.addWheel({x:(i%2?1:-1)*(t.W-.13),y:.12,z:i<2?wz:-wz},{x:0,y:-1,z:0},{x:-1,y:0,z:0},.32,wr);vc.setWheelSuspensionStiffness(i,34);vc.setWheelSuspensionCompression(i,2.6);vc.setWheelSuspensionRelaxation(i,3.4);vc.setWheelMaxSuspensionTravel(i,.22);vc.setWheelFrictionSlip(i,2.4);vc.setWheelSideFrictionStiffness(i,.9);vc.setWheelMaxSuspensionForce(i,14000*mq)}
  this.nid=carN++;this.steer=0;this.wait=0;this.side=0;this.sideT=0;this.stuck=0;this.tick=cars.length;this.lim=R(7.5,10.5);this.fwd=V();this.pos=V(x,groundH(x,z)+.7,z);cars.push(this);if(this.t.gun)rustaBil(this)}
 setEdge(a,b){this.a=a;this.b=b;const A=node(a),B=node(b),d=B.clone().sub(A).normalize(),r=V(-d.z,0,d.x);this.d=d;this.path=[];this.pi=0;const s=A.addScaledVector(d,7).addScaledVector(r,2),e=B.addScaledVector(d,-8.5).addScaledVector(r,2);const n=Math.round(s.distanceTo(e)/1.5);for(let i=0;i<=n;i++)this.path.push(s.clone().lerp(e,i/n));this.stopAt=this.path.length-1;this.extend()}
 extend(){const o=[];for(let i=0;i<NODES.length;i++){const e=nb(this.b,i);if(e&&i!==this.a)o.push(i)}const c=planNext(this,o),B=node(this.b),C=node(c),d2=C.clone().sub(B).normalize(),r1=V(-this.d.z,0,this.d.x),r2=V(-d2.z,0,d2.x),p0=this.path[this.path.length-1],p2=B.clone().addScaledVector(d2,7).addScaledVector(r2,2),str=this.d.dot(d2)>.9,p1=str?p0.clone().lerp(p2,.5):B.clone().addScaledVector(r1,2).addScaledVector(r2,2);
  this.turn=!str;for(let i=1;i<=9;i++){const t=i/9;this.path.push(p0.clone().multiplyScalar((1-t)**2).addScaledVector(p1,2*t*(1-t)).addScaledVector(p2,t*t))}this.next=c}
 advance(){const old=this.b,c=this.next;this.setEdge(old,c)}
 drive(dt){const b=this.body,p=this.fp||(this.fp=V()),f=this.fwd,sp=this.v.currentVehicleSpeed();if(this.halt){this.steer*=.98;this.stuck+=dt;this.brk=false;for(let k=0;k<4;k++){this.v.setWheelSteering(k,k<2?this.steer:0);this.v.setWheelEngineForce(k,0);this.v.setWheelBrake(k,now>this.halt+1.2?14:3)}return}let tgt=this.lim;p.set(this.pos.x,0,this.pos.z);const dy=(groundH(p.x+f.x*7,p.z+f.z*7)-groundH(p.x+f.x*2,p.z+f.z*2))/5;
  while(this.pi<this.path.length-1&&this.path[this.pi].distanceToSquared(p)>this.path[this.pi+1].distanceToSquared(p))this.pi++;
  if(this.pi>=this.path.length-2){const n=this.b;this.leave=n;this.advance()}
  if(this.leave!==undefined&&this.path[0].distanceTo(p)>3&&this.pi>2){if(occ[this.leave]===this)occ[this.leave]=null;this.leave=undefined}
  const toStop=(this.stopAt-this.pi)*1.5;if(toStop>-1&&toStop<11&&occ[this.b]!==this){const o=occ[this.b];if(!o||o.dead||o.gone)occ[this.b]=this;else tgt=Math.min(tgt,Math.max(0,toStop-1.5)*.9)}
  if(this.pi>this.stopAt-5&&this.turn||this.pi<2&&sp>7)tgt=Math.min(tgt,4.6);
  if(this.tick++%3===0){this.gap=99;const y=this.pos.y+.25+dy*this.t.L/2,sx=-f.z,sz=f.x,L=this.t.L/2+.1,rng=5+sp*1.5;const st=clamp(this.steer*1.3,-.5,.5),dx=f.x*Math.cos(st)+f.z*Math.sin(st),dz=f.z*Math.cos(st)-f.x*Math.sin(st);
   for(const s of[-.8,0,.8]){const h=world.castRay(new RAPIER.Ray({x:p.x+f.x*L+sx*s,y,z:p.z+f.z*L+sz*s},{x:dx,y:dy,z:dz}),rng,true,undefined,undefined,undefined,b);if(h&&!isGround(h.collider)&&h.timeOfImpact<this.gap){this.gap=h.timeOfImpact;this.ob=colMap.get(h.collider.handle)}}}
  if(this.gap<90)tgt=Math.min(tgt,Math.max(0,(this.gap-1.6)*1.15));
  if(this.gap<5&&sp<.8){this.wait+=dt;const other=this.ob;if(this.wait>1.6&&this.side===0&&!(other?.kind==='car'&&!other.dead)){this.side=-3.7;this.sideT=now+5}}else if(sp>2)this.wait=0;
  if(this.side&&now>this.sideT)this.side=0;if(this.side&&this.gap>2.2)tgt=Math.max(Math.min(tgt,3.4),1.5);
  if(this.wait>7&&this.wait<9){tgt=-2.5}if(this.wait>9)this.wait=2;
  if(sp<.4)this.stuck+=dt;else this.stuck=Math.max(0,this.stuck-dt*3);
  if(this.stopT>now||this.hold){tgt=0;this.wait=0;this.stuck=0}
  const look=2.6+Math.abs(sp)*.42;let i=this.pi,acc=0;while(i<this.path.length-1&&acc<look){acc+=this.path[i].distanceTo(this.path[i+1]);i++}
  const q1=this.path[Math.min(i,this.path.length-1)],q0=this.path[Math.max(0,i-1)],dd=tP.copy(q1).sub(q0).normalize(),tx=q1.x-dd.z*this.side-p.x,tz=q1.z+dd.x*this.side-p.z;
  const la=Math.hypot(tx,tz),ang=Math.atan2(tx*f.z-tz*f.x,tx*f.x+tz*f.z);let st=clamp(Math.atan(2*2.68*Math.sin(ang)/Math.max(la,2)),-.62,.62);if(tgt<0)st=-st;this.steer+=clamp(st-this.steer,-2.6*dt,2.6*dt);
  const dv=tgt-sp;let en=clamp(dv*1500,-3000,3300),br=0;if(dv<-.4&&sp>0&&tgt>=0){en=0;br=clamp(-dv*14,0,42)}if(Math.abs(tgt)<.1&&Math.abs(sp)<.6){en=0;br=30}this.brk=br>3;
  for(let k=0;k<4;k++){this.v.setWheelSteering(k,k<2?this.steer:0);this.v.setWheelEngineForce(k,k>1?en*(this.pop[k]?.3:.55):0);this.v.setWheelBrake(k,br)}}
 pre(dt){if(this.gone)return;const b=this.body;this.pos.copy(b.translation());if(!(Math.abs(this.pos.x)<2060)){this.remove();return}this.quat=b.rotation();this.fwd.set(0,0,1).applyQuaternion(this.quat);this.up=tP.set(0,1,0).applyQuaternion(this.quat).y;this.fwd.y=0;this.fwd.normalize();if(this.pup&&!this.dead){if(this.hp<28&&Math.random()<dt*30)fire(V(R(-.5,.5),.45,R(1,1.9)).applyQuaternion(this.quat).add(this.pos),.8);return}
  if(!this.dead){if(this.drv){korBil(this,dt,this.drv===P?kUt():this.drv)}else if(this.ai){if(this.up>.5)this.drive(dt);else{this.stuck+=dt}}else for(let k=0;k<4;k++)this.v.setWheelBrake(k,20);
   if(!this.ny)this.ny=1;else if(this.ai||!b.isSleeping())this.v.updateVehicle(dt,undefined,undefined,c=>c.parent()?.handle!==b.handle);
   if(this.hp<55&&Math.random()<dt*14){const p=V(R(-.3,.3),.5,1.6).applyQuaternion(this.quat).add(this.pos);puff({p,v:V(0,1.6,0),s0:.3,s1:1.8,l:2.2,c:this.hp<28?[.09,.085,.08]:[.6,.6,.6],a:.5,dr:.5})}
   if(this.drv)this.stuck=0;if(this.hp<28){this.hp-=dt*7;const p=V(R(-.5,.5),.45,R(1,1.9)).applyQuaternion(this.quat).add(this.pos);if(Math.random()<dt*30)fire(p,.8);if(this.hp<=0)this.explode()}}
  else if(now<this.burnT){const p=V(R(-.6,.6),R(.1,.5),R(-1.4,1.6)).applyQuaternion(this.quat).add(this.pos),k=clamp((this.burnT-now)/12,.25,1);if(Math.random()<dt*24*k)fire(p,1.1*k);if(Math.random()<dt*9*k)puff({p,v:V(0,2.4,0),s0:.6,s1:R(3,5),l:R(3,5),c:[.05,.048,.045],a:.65,dr:.35})}
  if(this.pos.y<-6)this.remove();
  const far=this.pos.distanceTo(camera.position)>38;tP.copy(this.pos).sub(camera.position);const seen=tP.dot(camera.getWorldDirection(tS))>0;if(this.ai&&!this.foe&&!this.dead&&(this.stuck>14&&(far||!seen)||this.stuck>45)){this.remove();spawnT=now}
  if(this.dead&&now-this.dead>60&&far&&!seen)this.remove()}
 sync(){if(this.gone)return;this.g.position.copy(this.body.translation());this.g.quaternion.copy(this.body.rotation());if(this.dead)return;this.tail.material=this.brk?brakeM:tailM;for(let i=0;i<4;i++){const w=this.w3[i];if(!w)continue;const c=this.v.wheelChassisConnectionPointCs(i),l=this.v.wheelSuspensionLength(i)??.3;w.position.set(c.x,c.y-l,c.z);w.rotation.set(this.pup?this.wr||0:this.v.wheelRotation(i)||0,this.v.wheelSteering(i)||0,0);}}
 /* Plåten bucklas: hörn nära träffen trycks in och trianglarna får nya normaler */
 dent(wp,dir,r,dep){const g=this.body3.geometry,p=g.attributes.position,n=g.attributes.normal,inv=new THREE.Quaternion().copy(this.body.rotation()).invert(),l=V().copy(wp).sub(this.body.translation()).applyQuaternion(inv);l.y+=.55;const d=dir.clone().applyQuaternion(inv).normalize(),a=V(),b=V(),c=V();let hit=false;
  for(let i=0;i<p.count;i+=3){let t=false;for(let k=0;k<3;k++){a.fromBufferAttribute(p,i+k);const e=a.distanceTo(l);if(e<r){const h=hsh((a.x*37)|0,(a.z*41+a.y*17)|0,3),f=(1-e/r)**1.4*dep*(.45+h*.9);a.addScaledVector(d,f);p.setXYZ(i+k,a.x,a.y,a.z);t=hit=true}}
   if(t){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c).normalize();for(let k=0;k<3;k++)n.setXYZ(i+k,b.x,b.y,b.z)}}if(hit)p.needsUpdate=n.needsUpdate=true}
 smash(v){if(!this.glass.visible)return;this.glass.visible=false;for(let i=0;i<34;i++)bit(V(R(-.7,.7),R(.4,.9),R(-1.4,1.2)).applyQuaternion(this.body.rotation()).add(this.body.translation()),V(R(-2,2)+(v?.x||0)*.4,R(0,2.5),R(-2,2)+(v?.z||0)*.4),R(.015,.045),[.5,.62,.64],.4);snd.glass(this.pos)}
 damage(d,p,dir,type){if(this.dead){return}if(NET.cli){if(type==='bullet')this.dent(p,dir,.2,.035);return}this.hp-=d;if(type==='bullet'){this.dent(p,dir,.2,.035);const l=V().copy(p).sub(this.body.translation()).applyQuaternion(new THREE.Quaternion().copy(this.body.rotation()).invert());if(l.y>.42)this.smash(dir);
  /* moduler: motor fram, tank bak, förare bakom rutan */
  if(l.z>1.1&&l.y<.45){this.eng=(this.eng??100)-d*6;if(this.eng<=0&&!this.halt){this.stopp();this.hp=Math.min(this.hp,54)}}else if(l.z<-1.2&&l.y<.3){this.hp-=d*.8;if(Math.random()<.12)this.hp=Math.min(this.hp,27.9)}else if(l.y>.35&&l.z>-.9&&l.z<1.3&&this.drv===P&&Math.random()<(this.ty==='galt'?.06:.35))forarTraff(d*.7+8);else if(l.y>.35&&l.z>-.7&&l.z<1&&!this.halt&&!this.drv&&Math.random()<.3)this.stopp();for(let i=0;i<4;i++)if(!this.pop[i]&&Math.abs(l.x)>.6&&Math.hypot(l.y+.2,l.z-(i<2?1:-1)*(this.t.wz||WZ))<(this.t.wr||.38)&&(i%2?l.x>0:l.x<0)){this.pop[i]=1;this.v.setWheelRadius(i,.22);this.v.setWheelFrictionSlip(i,.9);nz(near(p),.4,3000,900,.5,'highpass',1,.3)}}if(this.hp<=0)this.explode()}
 stopp(){this.halt=now;for(const n in occ)if(occ[n]===this)occ[n]=null}
 explode(){if(this.dead||!netOk())return;if(this.drv===P&&P.tank===this){leaveTank();P.hurtT=now;hurt(70)}this.dead=now||.01;this.burnT=now+24;const p=this.pos.clone(),b=this.body,qn=new THREE.Quaternion().copy(b.rotation()),lv=V().copy(b.linvel());for(const n in occ)if(occ[n]===this)occ[n]=null;this.smash();
  for(let i=0;i<4;i++){const w=this.w3[i],wp=w.position.clone().applyQuaternion(qn).add(b.translation());this.g.remove(w);const g=new THREE.Group();g.add(mesh(wheelG,wheelM));const o=prop({g,x:wp.x,y:wp.y,z:wp.z,mat:'plast',hp:1e4,rad:.4,cols:[CD.cylinder(.09,WR).setRotation(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),T)).setDensity(260)]});o.body.setRotation(qn,true);const out=wp.clone().sub(p).normalize();o.body.setLinvel({x:lv.x+out.x*R(4,9),y:R(4,10),z:lv.z+out.z*R(4,9)},true);o.body.setAngvel({x:R(-20,20),y:R(-6,6),z:R(-20,20)},true)}
  const panel=(sx,sy,sz,x,y,z)=>{const g=new THREE.Group(),bg=new THREE.BoxGeometry(sx,sy,sz,4,1,4),a=bg.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)+Math.sin(a.getX(i)*3+x)*.05+Math.cos(a.getZ(i)*4)*.04);bg.computeVertexNormals();g.add(mesh(bg,this.paint));const w=V(x,y-.55,z).applyQuaternion(qn).add(p),o=prop({g,x:w.x,y:w.y+.2,z:w.z,mat:'metal',hp:1e4,rad:.7,cols:[CD.cuboid(sx/2,.03,sz/2).setDensity(700)]});o.body.setRotation(qn,true);o.body.setLinvel({x:lv.x+R(-5,5),y:R(8,15),z:lv.z+R(-5,5)},true);o.body.setAngvel({x:R(-9,9),y:R(-6,6),z:R(-9,9)},true)};
  panel(1.3,.04,.95,0,1.05,1.4);panel(1,.04,.8,-.9,.9,0);panel(1,.04,.8,.9,.9,0);
  this.body3.material=charM;this.det.material=charM;this.head.material=this.tail.material=deadL;for(let i=0;i<9;i++)this.dent(V(R(-.8,.8),R(-.2,.8),R(-2,2)).applyQuaternion(qn).add(p),V(R(-1,1),R(-1,.5),R(-1,1)).normalize(),R(.5,1),R(.12,.26));
  world.removeVehicleController(this.v);this.w3=[];b.setAngularDamping(.7);for(const c of this.cs)c.setFriction(.8);b.lockTranslations(false,true);
  const m=b.mass();b.applyImpulseAtPoint({x:R(-1,1)*m,y:m*R(4.5,6.5),z:R(-1,1)*m},V(R(-.6,.6),0,R(-1.3,1.3)).applyQuaternion(qn).add(p),true);explode(p.clone().add(V(0,.1,0)),6.5,150,{skip:this,car:true});spawnT=now+6}
 remove(){if(this.gone)return;if(P.tank===this)leaveTank();this.gone=true;for(const n in occ)if(occ[n]===this)occ[n]=null;for(const c of this.cs)colMap.delete(c.handle);if(!this.dead)world.removeVehicleController(this.v);world.removeRigidBody(this.body);scene.remove(this.g);this.body3.geometry.dispose();cars.splice(cars.indexOf(this),1)}}
const NODES=[];for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)NODES.push([i*56,j*56]);for(const[a,b]of[[0,-130],[130,0],[0,130],[-130,0],[-130,-130],[130,-130],[130,130],[-130,130]])NODES.push([a,b]);
const EDG=new Set();{const e=(a,b)=>{EDG.add(a*50+b);EDG.add(b*50+a)};for(let a=0;a<9;a++)for(let b=0;b<9;b++)if(Math.abs(a%3-b%3)+Math.abs((a/3|0)-(b/3|0))===1)e(a,b);e(1,9);e(5,10);e(7,11);e(3,12);e(9,13);e(9,14);e(10,14);e(10,15);e(11,15);e(11,16);e(12,16);e(12,13)}
const node=i=>V(NODES[i][0],0,NODES[i][1]),nb=(a,b)=>EDG.has(a*50+b),occ={};let spawnT=0;
const paints=[0x1d3557,0xb9bec2,0x8c1c13,0xe9e8e2,0x23272a,0x44614d,0xc98a1b,0x5f7f93];let pcI=0;
function spawnCar(any){const t=rnd()<.42?'sedan':rnd()<.6?'hatch':'van';for(let k=0;k<30;k++){const a=Math.random()*17|0,b=Math.random()*17|0;if(!nb(a,b))continue;const A=node(a),B=node(b),d=B.clone().sub(A).normalize(),p=A.addScaledVector(d,R(10,40)).add(V(-d.z*2,0,d.x*2));p.y=groundH(p.x,p.z)+.7;if(cars.some(c=>c.pos.distanceTo(p)<11))continue;const dc=p.clone().sub(camera.position),far=dc.length();if(!any&&(far<45||dc.dot(camera.getWorldDirection(V()))>0&&far<90))continue;if(any&&far<9)continue;
 const c=new Car(t,paints[pcI++%8],p.x,p.z,Math.atan2(d.x,d.z),true);c.setEdge(a,b);return c}}
const NCAR=qi?9:6;for(let i=0;i<NCAR;i++)spawnCar(true);
new Car('hatch',0x6d7f86,-41,-10,.4,false);new Car('sedan',0x9b2a1c,19,-33,1.5,false);new Car('van',0xdfe0da,28,13,3.1,false);new Car('sedan',0x3c4348,-20,26,1.7,false);

