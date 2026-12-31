/* ───────────── Invasionen: pansarkolonner, landstigningsbåtar och drönare ─────────────
   Fiendens fordon är kinematiska kroppar som följer rutter [x, z, flyter]. De stannar för igelkottar, betonghinder, vrak och spelarens vagn,
   och röjer hindret efter en stund. Skador avgörs av pansaret på den träffade sidan (FIENDE i 01). */
const vehs=[],drones=[];let vidN=1;
const FG=(()=>{const O=0x565a48,O2=0x474a3a,D=0x20201b,lk=[];for(let s=0;s<2;s++)for(let i=0;i<TN;i++){const u=i/TN*TRK.s,k=TRK.L.find(a=>u<=a[2]+a[3]+1e-6)||TRK.L[5],t=(u-k[2])/k[3];lk.push(TK.l.clone().applyMatrix4(tM.compose(tP.set((s?1:-1)*1.42,lerp(k[0][1],k[1][1],t),lerp(k[0][0],k[1][0],t)),tQ.setFromAxisAngle(X1,-Math.atan2(k[1][1]-k[0][1],k[1][0]-k[0][0])),one)))}
 const rea=[];for(const s of[-1,1])for(let i=0;i<4;i++)rea.push(part(box(.34,.2,.5),O2,s*(.55+i*.22),.42-i*.03,1.05-i*.3,-.35,s*.35));const skr=[];for(let i=0;i<6;i++)skr.push(part(box(.42,.12,.6),O2,-1.12+i*.45,1.36,2.72,.43));
 /* pansarskyttefordon: låg kil, litet torn med automatkanon, vågbrytare */
 const h=[part(ext0([[-3.15,.72],[-3.15,1.62],[1.5,1.68],[3.3,1.12],[2.75,.48],[-2.8,.46]],2.25).rotateY(Math.PI),O),part(box(2.6,.05,.7),O2,0,1.36,2.45,.32),part(box(.9,1.05,.06),O2,-.52,1.15,-3.17),part(box(.9,1.05,.06),O2,.52,1.15,-3.17),part(cyl(.3,.06,18),O2,-.6,1.7,1.1),part(box(.5,.1,.9),D,.7,1.7,.9)];
 for(const s of[-1,1]){h.push(part(ext0([[-3,.62],[-2.6,.98],[2.6,.98],[3,.68],[2.4,.06],[-2.4,.06]],.42).rotateY(Math.PI).translate(s*1.2,0,0),D),part(box(.05,.42,5.4),O2,s*1.44,1.02,0));for(let i=0;i<6;i++)h.push(part(cyl(.3,.46,18),0x33342b,s*1.2,.36,-2+i*.8,0,0,T));for(let i=0;i<3;i++)h.push(part(cyl(.05,.05,10),D,s*1.14,1.35,-2.2+i*.8,0,0,T))}
 const t=[part(cyl(.78,.42,22,.62),O,0,.21,0),part(box(.3,.24,.3),D,-.3,.5,.12),part(cyl(.24,.06,16),O2,.25,.45,-.15),part(cyl(.012,1.6,6),D,.45,1.1,-.4,-.1)],b=[part(box(.3,.26,.4),O2,0,0,.1),part(cyl(.045,1.9,14,.035),D,0,0,1.15,Z),part(cyl(.06,.2,12),D,0,0,2.1,Z)];
 /* landstigningsbåt: pontonskrov i aluminium med fällbar bogramp */
 const A1=0x5e6763,A2=0x3b4340,q0=[part(ext0([[-3.6,.05],[-3.6,1.05],[3.1,1.05],[3.5,.75],[2.7,-.35],[-3.3,-.4]],.42).rotateY(Math.PI).translate(-.98,0,0),A1),part(ext0([[-3.6,.05],[-3.6,1.05],[3.1,1.05],[3.5,.75],[2.7,-.35],[-3.3,-.4]],.42).rotateY(Math.PI).translate(.98,0,0),A1),part(box(1.7,.12,6.4),A2,0,.12,-.2),part(box(1.9,1.15,.12),A1,0,.5,-3.5),part(box(1.1,.95,.5),A2,0,.65,-3.05),part(cyl(.06,1.1,10),D,.0,1.4,-2.6)];for(const s of[-1,1])q0.push(part(box(.36,.9,.5),D,s*.45,.35,-3.95),part(box(.3,.22,4.6),A2,s*.62,.32,-.2),part(cyl(.035,6.3,8),A2,s*1.16,1.16,-.2,Z));
 return{lk:mergeGeometries(lk),rea:puv(mergeGeometries(rea),.8),skr:puv(mergeGeometries(skr),.8),ph:puv(mergeGeometries(h),.8),pt:puv(mergeGeometries(t),.8),pb:puv(mergeGeometries(b),.8),bq:puv(mergeGeometries(q0),.8),br:part(box(1.75,1.15,.09).translate(0,.57,0),A2),bk:puv(mergeGeometries([part(box(.1,.13,.6),D,0,0,.1),part(cyl(.022,.8,12),D,0,.01,.75,Z),part(box(.5,.4,.03),A1,0,.02,.3)]),1)}})();
const feM=tkM.clone();feM.color.set(0xb9ae98);const feD=tkD;
const wrap=a=>((a+Math.PI)%6.28318+6.28318)%6.28318-Math.PI;
class Fordon{
 constructor(ty,route,goal,o={}){const F=FIENDE[ty];Object.assign(this,{kind:'veh',mat:'veh',team:1,ty,F,hp:100,route,k:1,goal,spd:0,blk:0,id:o.id||vidN++,pup:!!o.pup,dead:0,ta:0,tp:0,nx:now+R(2,4),last:F.last,burst:0,mz:0,q:new THREE.Quaternion(),ombord:[]});
  const[a,b]=[route[0],route[1]||route[0]];this.pos=V(a[0],0,a[1]);this.h=Math.atan2(b[0]-a[0],b[1]-a[1]);this.pos.y=this.yAt(a[0],a[1],a[2]);this.y=this.pos.y;
  const g=this.g=new THREE.Group(),tur=this.tur=new THREE.Group(),bar=this.bar=new THREE.Group();tur.add(bar);g.add(tur);
  if(ty==='strv'){g.add(mesh(TK.h,feM),mesh(FG.skr,feM),mesh(FG.lk,feD));for(const p of TK.wp){const w=mesh(TK.w,feD);w.position.set(...p);g.add(w)}tur.position.set(0,1.5,.15);tur.add(mesh(TK.t,feM),mesh(FG.rea,feM));bar.position.set(0,.36,1.35);bar.add(mesh(TK.b,feM));this.len=4.8}
  else if(ty==='pskb'){g.add(mesh(FG.ph,feM));tur.position.set(0,1.62,.1);tur.add(mesh(FG.pt,feM));bar.position.set(0,.26,.55);bar.add(mesh(FG.pb,feM));this.len=2.3}
  else{g.add(mesh(FG.bq,feM));this.ramp=new THREE.Group();this.ramp.position.set(0,.02,3.25);this.ramp.add(mesh(FG.br,feD));g.add(this.ramp);tur.position.set(0,1.98,-2.6);bar.add(mesh(FG.bk,feD));this.len=1.2}
  scene.add(g);const L=F.lada;this.body=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(this.pos.x,this.pos.y,this.pos.z));this.cs=[];
  const mk=d=>{const c=world.createCollider(d.setFriction(.6),this.body);colMap.set(c.handle,this);this.cs.push(c)};
  if(ty==='bat'){for(const s of[-1,1])mk(CD.cuboid(.2,.62,3.5).setTranslation(s*.98,.42,0));mk(CD.cuboid(1,.62,.2).setTranslation(0,.42,-3.5))}else{mk(CD.cuboid(L[0],.62,L[2]).setTranslation(0,.98,0));mk(CD.cuboid(ty==='strv'?1.15:.7,ty==='strv'?.36:.24,ty==='strv'?1.6:.7).setTranslation(0,ty==='strv'?1.9:1.85,.1))}
  this.sync(0);vehs.push(this)}
 yAt(x,z,w){const f=WATER-(this.ty==='bat'?-.1:.95);return w?f:Math.max(groundH(x,z),f)}
 get aktiv(){return !this.dead&&!this.klar}
 eye(){return V(0,this.ty==='strv'?2.3:this.ty==='bat'?2.1:2.1,.3).applyQuaternion(this.q).add(this.pos)}
 fram(){return V(Math.sin(this.h),0,Math.cos(this.h))}
 /* vad står i vägen? */
 hinder(){const f=this.fram(),L=this.F.lada[2],inne=(p,r=.7,fw=3.6)=>{const x=p.x-this.pos.x,z=p.z-this.pos.z,a=x*f.x+z*f.z,b=Math.abs(x*f.z-z*f.x);return a>0&&a<L+fw&&b<this.F.lada[0]+r};
  for(const o of objs)if(o.hind&&!o.dead&&inne(o.pos)&&Math.abs(o.pos.y-this.pos.y)<2.5)return o;
  for(const v of vehs)if(v!==this&&inne(v.pos,.9,v.F.lada[2]+3.5))return v;for(const t of tanks)if(inne(t.pos,1.2,6))return t;return null}
 rojer(o){if(o.kind==='prop'){explode(V(o.pos.x,o.pos.y+.3,o.pos.z),3,90,{by:null,small:true});if(!o.dead)killProp(o)}else if(o.kind==='veh'&&o.dead){dustCloud(o.pos,4,10);o.remove()}}
 step(dt){if(this.pup)return;if(this.dead){if(now<this.dead+32&&Math.random()<dt*16){fire(V(R(-.7,.7),1.5,R(-1,1)).applyQuaternion(this.q).add(this.pos),1.4);if(Math.random()<.4)puff({p:V(0,2,0).add(this.pos),v:V(0,3,0),s0:1,s1:R(4,6),l:R(4,6),c:[.05,.048,.045],a:.7,dr:.3})}if(this.ty==='bat'&&this.y>WATER-3){this.y-=dt*.25;this.pos.y=this.y;this.g.position.y=this.y}if(now-this.dead>75&&this.pos.distanceTo(camera.position)>40)this.remove();return}
  const bat=this.ty==='bat';if(bat&&this.klar&&!this.bak&&now-this.klar>5){this.bak=true;this.route=this.route.slice().reverse();this.k=1}if(this.bak&&this.k>=this.route.length)return this.remove();
  const r=this.route,t=r[this.k];let v=0;
  if(this.spd>1.5){const f=this.fram();for(const s of[...sols])if(!s.dead&&!s.ride&&s.team!==1&&Math.abs(s.pos.y-this.pos.y)<2){const x=s.pos.x-this.pos.x,z=s.pos.z-this.pos.z;if(Math.abs(x*f.x+z*f.z)<this.F.lada[2]&&Math.abs(x*f.z-z*f.x)<this.F.lada[0])s.hurt(300,V(f.x*this.spd,2,f.z*this.spd),this)}if(!P.dead&&!P.tank){const x=P.pos.x-this.pos.x,z=P.pos.z-this.pos.z;if(Math.abs(P.pos.y-this.pos.y)<2&&Math.abs(x*f.x+z*f.z)<this.F.lada[2]+.4&&Math.abs(x*f.z-z*f.x)<this.F.lada[0]+.3)hurt(160*dt)}}
  if(now>(this.ht||0)){this.ht=now+.25;this.hin=bat?null:this.hinder();if(!bat)for(const c of cars)if(!c.gone&&c.pos.distanceTo(this.pos)<this.F.lada[2]+2&&!c.dead)c.damage(300,this.pos.clone(),this.fram(),'crash');
   if(this.spd>1&&!bat)for(const s of structs)if(s.fort&&s.c.distanceTo(this.pos)<6)for(const p of[...s.p])if(p.alive&&Math.hypot(p.pos.x-this.pos.x,p.pos.z-this.pos.z)<this.F.lada[2])fracture(p,this.fram().multiplyScalar(3),null,1)}
  if(this.hin){this.blk+=dt;if(this.blk>2.5&&this.last&&this.goal)this.lossa();if(this.blk>13&&!(this.hin.kind==='tank'&&!this.hin.dead)&&!(this.hin.kind==='veh'&&!this.hin.dead)){this.rojer(this.hin);this.hin=null;this.blk=0}}
  else{this.blk=Math.max(0,this.blk-dt);if(t){const dx=t[0]-this.pos.x,dz=t[1]-this.pos.z,L=Math.hypot(dx,dz),sist=this.k===r.length-1;if(L<(sist?1:3.4))this.k++;else{const d=wrap(Math.atan2(dx,dz)-this.h);this.h+=clamp(d*2.4,-1,1)*dt*(bat?1.3:.95);v=this.F.spd*(Math.abs(d)>.7?.22:1)*(this.tg&&!bat?.42:1)*(sist?clamp(L/7,.25,1):1)}}
   else if(bat){if(!this.klar&&!this.bak)this.lossa()}else if(this.last)this.lossa()}
  this.spd=lerp(this.spd,v,1-Math.exp(-(v<this.spd?3.5:1.5)*dt));const f=this.fram();this.pos.x+=f.x*this.spd*dt;this.pos.z+=f.z*this.spd*dt;const w=t?.[2]&&r[this.k-1]?.[2];
  if(!bat&&this.last&&this.goal&&!w&&Math.hypot(this.goal.x-this.pos.x,this.goal.z-this.pos.z)<34)this.lossa();
  /* lutning efter marken */
  const l=this.F.lada[2]*.8,b=this.F.lada[0],y=(a,c)=>this.yAt(this.pos.x+f.x*a+f.z*c,this.pos.z+f.z*a-f.x*c,w),yf=y(l,0),yb=y(-l,0),ys=y(0,b),yh=y(0,-b),my=bat?this.yAt(this.pos.x,this.pos.z,w)+Math.sin(now*2.1+this.id)*.05:Math.max((yf+yb)/2,(ys+yh)/2);this.y=lerp(this.y,my,1-Math.exp(-7*dt));this.pos.y=this.y;
  this.lu=lerp(this.lu||0,bat?.03+this.spd*.012:Math.atan2(yf-yb,2*l),1-Math.exp(-5*dt));this.ro=lerp(this.ro||0,bat?Math.sin(now*1.6+this.id)*.04:Math.atan2(ys-yh,2*b),1-Math.exp(-5*dt));
  this.q.setFromEuler(EUL.set(-this.lu,this.h,this.ro,'YXZ'));this.body.setNextKinematicTranslation(this.pos);this.body.setNextKinematicRotation(this.q);
  this.skjut(dt);this.sync(dt)}
 sync(dt){this.g.position.copy(this.pos);this.g.quaternion.copy(this.q);this.tur.rotation.y=this.ta;this.bar.rotation.x=-this.tp;this.rec=(this.rec||0)*Math.exp(-5*dt);this.bar.children[0]&&(this.bar.children[0].position.z=-this.rec*(this.ty==='strv'?.45:.08));if(this.ramp)this.ramp.rotation.x=lerp(this.ramp.rotation.x,this.klar?1.75:0,1-Math.exp(-3*dt));if(this.dead)return;
  const vat=this.pos.y<WATER+.3;if(dt&&Math.abs(this.spd)>1&&Math.random()<dt*24){const s=Math.random()<.5?-1:1,p=V(s*this.F.lada[0],.1,-this.F.lada[2]).applyQuaternion(this.q).add(this.pos);puff(vat?{p:p.setY(WATER+.1),v:V(R(-1,1),R(.6,1.8),R(-1,1)),s0:.3,s1:R(1,2),l:R(.7,1.4),c:[.62,.66,.67],a:.45,g:4,dr:1}:{p,v:V(R(-.5,.5),R(.5,1.3),R(-.5,.5)),s0:.4,s1:R(1.6,2.6),l:R(1,2),c:[.46,.4,.31],a:.32,dr:1})}}
 skjut(dt){const E=this.eye();if(now>(this.st||0)){this.st=now+R(.35,.55);let b=null,bd=115;for(const o of[...sols.filter(s=>!s.team),...(P.dead?[]:[P])]){const p=o===P?(P.tank?P.tank.pos.clone().add(V(0,1.6,0)):camEye()):o.eye(),D=p.distanceTo(E)*(o===P&&P.tank?.6:1);if(D<bd&&clearLine(E,p,this.body,o===P?(P.tank||pObj):o)){b=o;bd=D}}if(b&&!this.tg)this.nx=Math.max(this.nx,now+R(1.2,2.4));this.tg=b}
  let ty=0,tp=0,D=0;if(this.tg){const o=this.tg,p=o===P?(P.tank?P.tank.pos.clone().add(V(0,.9,0)):camEye().add(V(0,-.5,0))):o.eye().add(V(0,-.5,0));this.mal=p;const d=p.clone().sub(E);D=d.length();ty=wrap(Math.atan2(d.x,d.z)-this.h);tp=clamp(Math.asin(d.y/D)-(this.lu||0)*Math.cos(ty),-.16,.7)}
  const e=wrap(ty-this.ta);this.ta=wrap(this.ta+clamp(e*5,-1,1)*dt*(this.ty==='strv'?.75:1.6));this.tp+=clamp((tp-this.tp)*6*dt,-.8*dt,.8*dt);
  if(!this.tg||Math.abs(e)>.06||now<this.nx)return;this.g.updateMatrixWorld();const mz=V(0,0,this.len).applyMatrix4(this.bar.matrixWorld),go=(A,sp,dmg)=>{const d=this.mal.clone().sub(mz).normalize();d.y+=trajectory0(A,D);d.add(V(R(-sp,sp),R(-sp,sp),R(-sp,sp))).normalize();fireBullet(mz,d,dmg,this.body,this,A);lastShot=now;puff({p:mz,v:d.clone().multiplyScalar(4),s0:.3,s1:.7,l:.06,c:[12,6,2],a:1,add:1});return d};
  if(this.ty==='strv'){if(now>this.mz){this.mz=now+R(6.5,9);const d=go(AMMO[this.tg===P&&P.tank?'125pil':'125sgr'],.011,0);this.rec=1;snd.boom(mz,1.1);for(let i=0;i<14;i++)puff({p:mz,v:d.clone().multiplyScalar(R(1,16)).add(V(R(-3,3),R(-.6,2.2),R(-3,3))),s0:.6,s1:R(2.2,4),l:R(1,2.6),c:[.62,.58,.52],a:.42,dr:2.6});this.nx=now+1.4}
   else if(D<70){this.burst=this.burst>0?this.burst-1:6;go(AMMO['762'],.022,15);snd.far(mz);this.nx=now+(this.burst?.09:R(1.4,2.6))}else this.nx=now+.4}
  else if(this.ty==='pskb'){this.burst=this.burst>0?this.burst-1:3;go(AMMO['30sgr'],.016,0);this.rec=1;snd.far(mz);this.nx=now+(this.burst?.2:R(2.6,4.4))}
  else{this.burst=this.burst>0?this.burst-1:7;go(AMMO['762'],.034,13);snd.far(mz);this.nx=now+(this.burst?.09:R(1.6,3))}}
 /* trupperna ut: genom akterdörrarna, eller över bogrampen */
 lossa(){if(now<(this.lt||0))return;this.lt=now+.45;const f=this.fram(),bat=this.ty==='bat';if(bat){if(!this.klarT){this.klarT=now;this.ramp.t=1;snd.crash(this.pos,.6)}const s=this.ombord.shift();if(!s){this.klar=now;return}if(s.dead)return;const p=landPunkt(this.pos.x+f.x*5.2+R(-1.6,1.6),this.pos.z+f.z*5.2+R(-.6,.6),f);s.ride=null;s.pos.set(p.x,groundH(p.x,p.z)+.12,p.z);s.vy=0;s.st='adv';s.t=now;s.crT=0}
  else{const s=nyFiende(this.pos.x-f.x*(this.F.lada[2]+1.1)+f.z*(this.last%2?.7:-.7),this.pos.z-f.z*(this.F.lada[2]+1.1)-f.x*(this.last%2?.7:-.7),this.goal);this.last=s?this.last-1:0;if(s&&this.hin)s.lk=this.mal?.clone()||null}}
 armor(n){const l=n.clone().applyQuaternion(this.q.clone().invert());return this.F.armor[l.y>.6?'top':l.z>.6?'front':l.z<-.6?'rear':'side']}
 strikeAt(p,n,d,pen,by){if(this.dead)return false;const eff=this.armor(n)/Math.max(.25,Math.abs(n.dot(d)));snd.pang(p);if(pen<eff){this.hurt(3,by);if(by===P)note('Pansaret höll',1200);return false}sparks(p,24,[12,7,3],9);if(by===P){hitM(this.hp<60);note('Genomslag',1200)}this.hurt(48+50*(1-eff/pen)+R(0,12),by);return true}
 blast(p,pow,f,by){this.hurt(pow*f*this.F.spr,by);if(this.ombord.length)for(const s of this.ombord)s.hurt(pow*f*.4,V(R(-2,2),4,R(-2,2)),by)}
 hurt(d,by){if(this.dead||this.pup)return;this.hp-=d;if(this.hp>0)return;this.dead=now;kills++;feed((by===P?'':'')+this.F.namn+' utslagen',by===P);this.doFx();NET.ev('vdod',this.id);for(const s of this.ombord)if(!s.dead){s.ride=null;s.hurt(300,V(R(-3,3),6,R(-3,3)),by)}this.ombord=[];explode(this.pos.clone().add(V(0,1.4,0)),6,120,{car:true,by:by===undefined?null:by})}
 doFx(){this.g.traverse(m=>{if(m.isMesh)m.material=charM});this.tur.rotation.z=.12;this.tur.position.y+=.1}
 remove(){if(this.gone)return;this.gone=true;for(const c of this.cs)colMap.delete(c.handle);world.removeRigidBody(this.body);scene.remove(this.g);vehs.splice(vehs.indexOf(this),1)}}
const EUL=new THREE.Euler();
/* närmaste torra, fria punkt i riktning f från (x,z) */
function landPunkt(x,z,f){for(let i=0;i<14;i++){const a=x+f.x*i*.8,b=z+f.z*i*.8;if(groundH(a,b)>WATER+.3&&!gridB[gc(a)*200+gc(b)])return V(a,0,b)}return V(x,0,z)}
function nyFiende(x,z,goal){if(slots.length<2)return null;if(gridB[gc(x)*200+gc(z)]){let ok=false;for(let i=0;i<16&&!ok;i++){const a=i*.9,r=1.5+i*.35,X=x+Math.cos(a)*r,Zz=z+Math.sin(a)*r;if(!gridB[gc(X)*200+gc(Zz)]){x=X;z=Zz;ok=true}}if(!ok)return null}
 const s=new Soldier(1,x,z);s.goal=goal;s.t=now+R(0,.6);const m=sols.find(o=>o!==s&&o.team&&!o.mate&&!o.dead&&o.pos.distanceTo(s.pos)<25);if(m){m.mate=s;s.mate=m}s.flank=Math.random()<.3?(Math.random()<.5?1:-1):0;return s}
/* ── Rutter ── */
const VATTEN=(sida,lx,off=0)=>{const L=[],n=Math.ceil(Math.abs(sida*174-lx)/9);for(let i=0;i<=n;i++){const x=lerp(sida*174,lx,i/n);L.push([x,chanZ(x)+(i<n-1?off:0),1])}return L};
const LAND=[-31,31,-78];
const VAG={
 A:()=>[[0,186],[0,130],[0,92],[0,74],[0,61]],
 B:()=>[[0,186],[0,130],[0,92],[0,64],[-5,57],[-12,56],[-50,56]],
 C:()=>[[0,186],[0,130],[0,92],[0,64],[0,40],[0,3],[-3,0],[-9,0]],
 Bv:()=>[[0,186],[0,137],[-7,130],[-122,130],[-130,122],[-130,8],[-122,0],[-64,0],[-56,8],[-56,42]],
 Co:()=>[[0,186],[0,137],[7,130],[122,130],[130,122],[130,8],[122,0],[8,0]]};
const punkt=id=>PUNKT.find(k=>k.id===id);
function sandBat(i,id,off=0){const lx=LAND[i],r=VATTEN(lx<0?(i===2?-1:Math.random()<.5?-1:1):(Math.random()<.5?-1:1),lx,off);let z=chanZ(lx);while(z>55&&groundH(lx,z-1.6)<WATER+.1)z-=.4;r.push([lx,z+.6,1]);const b=new Fordon('bat',r,punkt(id));
 for(let k=0;k<b.F.last&&slots.length>3;k++){const s=new Soldier(1,b.pos.x,b.pos.z);s.goal=b.goal;s.ride={v:b,p:V(k%2?.5:-.5,.18,1.9-(k>>1)*1.25)};if(k%2){s.mate=b.ombord[k-1];s.mate.mate=s}b.ombord.push(s)}return b}
function sandPskb(rutt,id){return new Fordon('pskb',VAG[rutt](),punkt(id))}
function sandAmfibie(i,id){const lx=LAND[i],r=VATTEN(Math.random()<.5?-1:1,lx,1.2),K=punkt(id);r.push([lx,66,1],[lx,60],[lx,57]);if(id==='A')r.push([Math.sign(lx)*24,56],[Math.sign(lx)*9,56]);else r.push([-40,56],[-50,56]);return new Fordon('pskb',r,K)}
/* ── Drönare ── */
const DG=(()=>{const D=0x17181a,a=[part(box(.2,.07,.28),0x2c2f33),part(box(.09,.06,.1),0x0a0a0b,0,-.05,-.13)];for(const x of[-1,1])for(const z of[-1,1])a.push(part(box(.03,.02,.3),D,x*.13,.01,z*.13,0,x*z*.785),part(cyl(.025,.05,10),D,x*.22,.03,z*.22));const b=[...a,part(cyl(.04,.3,12),0x5b4a2a,0,-.08,.02,Z),part(new THREE.ConeGeometry(.045,.12,12),0x3b3b3b,0,-.08,-.19,-T)];return{span:mergeGeometries(a),fpv:mergeGeometries(b),rot:mergeGeometries([-1,1].flatMap(x=>[-1,1].map(z=>new THREE.CircleGeometry(.13,18).rotateX(-T).translate(x*.22,.06,z*.22))))}})(),roM=new THREE.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false});
class Dron{
 constructor(ty,x,z,o={}){Object.assign(this,{kind:'dron',mat:'plast',team:1,ty,hp:ty==='span'?22:12,id:o.id||vidN++,pup:!!o.pup,pos:V(x,groundH(x,z)+30,z),v:V(),t:0,born:now,a:R(0,6.28),h:0});const g=this.g=new THREE.Group();const s=ty==='span'?1.7:1;g.add(mesh(DG[ty],M.glossy),new THREE.Mesh(DG.rot,roM));g.scale.setScalar(s);scene.add(g);
  this.body=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x,this.pos.y,z));this.c=world.createCollider(CD.ball(.3*s).setSensor(false),this.body);colMap.set(this.c.handle,this);drones.push(this)}
 mal(){if(this.tg&&!this.tg.dead&&(this.tg===P||sols.includes(this.tg)))return this.tg;const S=sols.filter(s=>!s.team&&!s.dead),pl=[...(P.dead?[]:[P]),...S.filter(s=>s.pup)];return this.tg=Math.random()<.7&&pl.length?pl[Math.random()*pl.length|0]:S[Math.random()*S.length|0]||pl[0]}
 step(dt){if(this.pup)return;const t=this.mal(),p=!t?V(0,0,0):t===P?(P.tank?P.tank.pos.clone().add(V(0,1.2,0)):camEye()):t.eye(),skydd=!t||iSkydd(p),ser=!skydd&&(this.sT>now-.3&&this.sv||(this.sT=now,this.sv=clearLine(this.pos,p,this.body,t===P?(P.tank||pObj):t)));let w;
  if(this.ty==='span'){this.a+=dt*.35;w=V(p.x+Math.cos(this.a)*20,groundH(p.x,p.z)+27,p.z+Math.sin(this.a)*20);if(ser&&this.pos.distanceTo(p)<48){this.t+=dt;if(this.t>3.5){this.t=-16;upptackt(p,t)}}else if(this.t>0)this.t=Math.max(0,this.t-dt);if(now-this.born>95){w=V(this.pos.x,60,this.pos.z+80);if(this.pos.y>55)return this.bort()}}
  else{if(!this.dyk&&ser&&this.pos.distanceTo(p)<42&&now-this.born>4){this.dyk=true}if(this.dyk&&skydd)this.dyk=false;w=this.dyk?p:V(p.x+Math.cos(this.a)*16,groundH(p.x,p.z)+24,p.z+Math.sin(this.a)*16);if(!this.dyk)this.a+=dt*.6;if(now-this.born>80)return this.brisad()}
  const d=w.sub(this.pos),L=d.length()||1,sp=this.dyk?19:Math.min(this.ty==='span'?11:15,L*1.4);d.multiplyScalar(sp/L);this.v.lerp(d,1-Math.exp(-(this.dyk?2.6:1.8)*dt));this.v.x+=R(-.25,.25);this.v.z+=R(-.25,.25);
  const s=this.v.length();if(s>.1){const u=this.v.clone().divideScalar(s),h=cast(this.pos,u,s*dt+.45,this.body);if(h){if(this.dyk)return this.brisad();this.v.y+=6;if(h.timeOfImpact<s*dt+.05)this.v.multiplyScalar(-.3)}if(this.dyk&&this.pos.distanceTo(p)<1.3)return this.brisad()}
  this.pos.addScaledVector(this.v,dt);this.pos.y=Math.max(this.pos.y,groundH(this.pos.x,this.pos.z)+.5);if(Math.hypot(this.v.x,this.v.z)>1)this.h=Math.atan2(-this.v.x,-this.v.z);this.body.setNextKinematicTranslation(this.pos);this.sync()}
 sync(){this.g.position.copy(this.pos);this.g.rotation.set(clamp(-Math.hypot(this.v.x,this.v.z)*.03,-.6,.6),this.h,0,'YXZ')}
 brisad(){const p=this.pos.clone();this.bort();explode(p,3.4,150,{by:null,small:true})}
 hurt(d,by){if(this.dead||this.pup)return;this.hp-=d;if(by===P)hitM(this.hp<=0);if(this.hp>0)return;kills++;feed((this.ty==='span'?'Spaningsdrönare':'FPV-drönare')+' nedskjuten',by===P);const p=this.pos.clone();sparks(p,16);this.bort();if(this.ty==='fpv')explode(p,2.4,70,{by:by===undefined?null:by,small:true});else puff({p,v:V(0,-2,0),s0:.4,s1:1.6,l:1.4,c:[.1,.1,.1],a:.6})}
 bort(){if(this.dead)return;this.dead=true;colMap.delete(this.c.handle);world.removeRigidBody(this.body);scene.remove(this.g);drones.splice(drones.indexOf(this),1)}}
/* Spaningsdrönaren har låst en position: fienden får målangivelse och granatkastarna skjuter in sig */
function upptackt(p,t){if(t===P){note('Upptäckt av drönare. Sök skydd!',3500);snd.beep()}else if(t.pup)NET.ev('sag',t.peer,'Upptäckt av drönare. Sök skydd!');for(const s of sols)if(s.team&&!s.tg){s.lk=p.clone();s.seenT=now-1}granatkast(p,4)}
function granatkast(p,n){for(let i=0;i<n;i++){const q0=V(p.x+R(-6,6),0,p.z+R(-6,6)),t=now+4+i*R(.6,1);todo.push({t:t-1.3,f:()=>{snd.faller(q0);NET.ev('fall',q0.x,q0.z)}},{t,f:()=>{q0.y=groundH(q0.x,q0.z)+.2;const h=cast(V(q0.x,60,q0.z),V(0,-1,0),70,null);if(h)q0.y=60-h.timeOfImpact+.1;explode(q0,4.4,135,{by:null})}})}}
let surr=null;function stepAnfall(dt){for(const v of[...vehs])v.step(dt);for(const d of[...drones])d.step(dt);
 if(S.ctx&&lim('surr',60)){if(!surr){const o=S.ctx.createOscillator(),o2=S.ctx.createOscillator(),g=S.ctx.createGain(),f=S.ctx.createBiquadFilter();o.type=o2.type='sawtooth';f.type='bandpass';f.frequency.value=900;f.Q.value=.8;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(S.out);o.start();o2.start();surr={o,o2,g}}
  let b=99,d0=null;for(const d of drones){const D=d.pos.distanceTo(camera.position);if(D<b){b=D;d0=d}}const c=S.ctx.currentTime;surr.g.gain.setTargetAtTime(d0&&play?.32/(1+b*.11):0,c,.08);if(d0){const f=(d0.ty==='span'?190:290)*(1+(d0.v?.length()||0)*.018);surr.o.frequency.setTargetAtTime(f,c,.05);surr.o2.frequency.setTargetAtTime(f*1.031,c,.05)}}}

