/* ───────────── Spelare ───────────── */
const P={pos:V(2.6,groundH(2.6,41)+1.2,41),vel:V(),yaw:.12,pitch:0,hp:100,air:true,bob:0,crouch:0,hurtT:-9,cur:0,ads:0,rec:V(),rx:0};
const pBody=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(P.pos.x,P.pos.y,P.pos.z)),pCol=world.createCollider(CD.capsule(.52,.34),pBody),cc=world.createCharacterController(.03);
cc.enableAutostep(.5,.2,true);cc.enableSnapToGround(.35);cc.setApplyImpulsesToDynamicBodies(true);cc.setCharacterMass(85);cc.setMaxSlopeClimbAngle(.95);cc.setMinSlopeSlideAngle(1.1);
const keys={};let play=false,firing=false,zoom=false,drag=false;
function hurt(d){if(P.dead||d<1||P.tank)return;P.hp-=d;P.hurtT=now;hudHp();if(P.hp<=0){P.dead=now;$('dead').hidden=false;firing=false;todo.push({t:now+2.6,f(){P.hp=100;P.dead=0;{const s=spawnPt();P.pos.set(s.x,groundH(s.x,s.z)+1.6,s.z)};P.ey=undefined;P.vel.set(0,0,0);pBody.setTranslation(P.pos,true);$('dead').hidden=true;hudHp()}})}}
const roadFree=()=>[41,30,20,-20,-40].reduce((a,z)=>cars.every(c=>c.pos.distanceTo(tS.set(2.6,groundH(2.6,z)+.7,z))>cars.reduce((m,c)=>Math.min(m,c.pos.distanceTo(tS.set(2.6,groundH(2.6,a)+.7,a))),99)-.01)&&groundH(2.6,z)-landH(2.6,z)>groundH(2.6,a)-landH(2.6,a)+.1?z:a);
const hudHp=()=>{$('hp').querySelector('i').style.width=clamp(P.tank?P.tank.hp:P.hp,0,100)+'%';$('hp').firstChild.data=P.tank?'Pansar':['Hälsa',P.bleed>0&&'blöder',P.leg&&'skadat ben',P.arm&&'skadad arm'].filter(Boolean).join(', ')};
/* ── Klättring: brandstegar (LAD) och hävning över kanter ── */
const ladRel=(L)=>{const x=P.pos.x-L.p.x,z=P.pos.z-L.p.z;return[x*L.n.x+z*L.n.z,x*L.n.z-z*L.n.x,P.pos.y-.89]};
const ladOk=(L,y)=>L.pcs[clamp(Math.floor((y+.6-L.y0)/L.ht),0,L.pcs.length-1)]?.alive;
function nearLad(){for(const L of LAD){if(Math.abs(P.pos.x-L.p.x)+Math.abs(P.pos.z-L.p.z)>4)continue;const[o,a,y]=ladRel(L);if(Math.abs(a)<.75&&ladOk(L,y)&&(Math.abs(o)<.8&&y>L.y0-.6&&y<L.y1-.2||o<-.3&&o>-2.3&&y>L.y1-1.3&&y<L.y1+2))return L}return null}
function grabLad(L=nearLad()){if(!L||P.dead||P.tank||P.lad||P.man)return false;const y=ladRel(L)[2];P.lad=L;firing=zoom=false;charge=0;P.vel.set(0,0,0);P.pos.y=clamp(y,L.y0+.05,L.y1-.35)+.89;if(y>L.y1-1.3){P.yaw=Math.atan2(L.n.x,L.n.z);P.pitch=0}snd.clank();return true}
function dropLad(k=0){const L=P.lad;P.lad=null;P.ladT=now+.7;P.sw=now;P.air=true;P.vel.set(L.n.x*k,k*.4,L.n.z*k)}
function mantle(to,d){P.man={a:P.pos.clone(),b:to,t:0,d};P.vel.set(0,0,0);snd.step(true)}
/* Kant framför spelaren, upp till drygt två meter över fötterna */
function ledge(){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),ft=P.pos.y-.89,o=V(P.pos.x+fx*.78,ft+2.7,P.pos.z+fz*.78),h=cast(o,V(0,-1,0),2.2,pBody);if(!h||h.normal.y<.55||h.timeOfImpact<.05)return false;const y=ft+2.7-h.timeOfImpact;
 const f=cast(V(P.pos.x,Math.max(ft+.35,y-.25),P.pos.z),V(fx,0,fz),.95,pBody);if(!f||y-ft<.62)return false;const k=f.collider&&colMap.get(f.collider.handle);if(k&&(k.kind==='sol'||k.kind==='dyn'&&k.mass<60||k.mat==='glass'))return false;
 if(cast(V(P.pos.x,y+.45,P.pos.z),V(fx,0,fz),.9,pBody)||cast(V(o.x,y+.1,o.z),V(0,1,0),1.55,pBody))return false;mantle(V(o.x,y+.93,o.z),.35+(y-ft)*.16);return true}
function stepClimb(dt,f){if(P.man){const m=P.man,t=m.t=Math.min(1,m.t+dt/m.d),v=sstep(0,.72,t),h=sstep(.4,1,t);P.pos.set(lerp(m.a.x,m.b.x,h),lerp(m.a.y,m.b.y,v),lerp(m.a.z,m.b.z,h));if(t>=1){P.man=null;P.vel.set(0,-1,0);P.sw=now;P.ladT=now+.7}}
 else{const L=P.lad,y=ladRel(L)[2];P.pos.x=lerp(P.pos.x,L.p.x,1-Math.exp(-12*dt));P.pos.z=lerp(P.pos.z,L.p.z,1-Math.exp(-12*dt));const v=f*(keys.ShiftLeft&&f>0?3.1:2.1)*(P.leg?.6:1);P.pos.y+=v*dt;P.lb=(P.lb||0)+Math.abs(v)*dt;if(P.lb>.62){P.lb=0;snd.hit(P.pos,'metal')}
  if(!ladOk(L,y)||P.dead)dropLad();else if(keys.Space&&!P.spH)dropLad(2.6);else if(f<0&&y<L.y0+.06)dropLad();
  else if(y>L.y1&&f>0){const x=L.p.x-L.n.x*1.75,z=L.p.z-L.n.z*1.75,h=cast(V(x,L.y1+2.6,z),V(0,-1,0),4.4,pBody);if(h&&h.timeOfImpact>.4)mantle(V(x,L.y1+2.6-h.timeOfImpact+.93,z),.75);else P.pos.y=L.y1+.89}}
 P.sp=0;P.run=false;P.air=false;pBody.setNextKinematicTranslation(P.pos)}
/* ── Sår ── */
function woundP(z,A,en){const plate=z==='bal'&&(P.pl=P.pl??6)>0,helm=z==='huvud'&&Math.random()<.55;if(plate)P.pl--;const base=A.id==='splitter'?6:9;hurt(base*en*(z==='huvud'?helm?1.6:4:plate?.7:ZON[z].k+.2)*R(.8,1.2));P.sup=Math.min(1,(P.sup||0)+.25);
 if(P.dead||P.tank)return;if(!plate&&!helm&&Math.random()<.45){P.bleed=Math.min(5,(P.bleed||0)+ZON[z].blod*.45);if(!P.bn){P.bn=1;note('Du blöder. Tryck B för att lägga förband',3500)}}if(z==='ben'&&Math.random()<.6)P.leg=now+40;if(z==='arm'&&Math.random()<.6)P.arm=now+40;hudHp()}
function bandage(){if(P.band||P.dead||P.tank||P.lad||!(P.bleed||P.leg||P.arm))return;P.band=now+2.8;firing=zoom=false;note('Lägger förband …',2600);nz(0,.4,1800,700,.08,'bandpass',1,.05)}
function stepWounds(dt){if(P.dead){P.bleed=P.leg=P.arm=P.band=0;P.pl=6;return}if(P.band&&now>P.band){P.band=P.bleed=P.leg=P.arm=0;P.pl=Math.max(P.pl??6,3);P.sw=now;hudHp()}if(P.leg&&now>P.leg||P.arm&&now>P.arm){if(now>P.leg)P.leg=0;if(now>P.arm)P.arm=0;hudHp()}
 if(P.bleed>0){P.hp-=P.bleed*dt*(P.band?.3:1);P.blT=(P.blT||0)-dt;if(P.blT<0){P.blT=.5;hudHp()}if(P.hp<=0){P.hp=1;hurt(2)}}}
function stepPlayer(dt){stepWounds(dt);if(P.rbs){P.vel.set(0,0,0);P.sp=0;P.run=false;P.air=false;return}if(P.tank){const t=P.tank;P.pos.copy(t.pos);P.pos.y+=1;pBody.setNextKinematicTranslation(P.pos);P.vel.set(0,0,0);P.sp=0;P.run=false;P.air=false;return}let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=(keys.ShiftLeft||keys.ShiftRight)&&f>0&&!firing&&!(P.cur===4&&P.ads>.82);if(P.leg||P.band||P.bar||KIK.on)run=false;if(run&&P.crouchOn)P.crouchOn=false;P.run=run&&(f||s);if(P.lad||P.man){stepClimb(dt,f);P.spH=keys.Space;return}if(f>0&&!P.dead&&now>(P.ladT||0)){const L=nearLad();if(L&&-Math.sin(P.yaw)*L.n.x-Math.cos(P.yaw)*L.n.z<-.45&&Math.abs(ladRel(L)[0])<.8&&P.pos.y-.89<L.y1-1.2&&grabLad(L))return}if(keys.Space&&f>0&&!P.dead&&!P.band&&now>(P.ladT||0)&&ledge()){P.spH=true;return}P.spH=keys.Space;const wet=P.wet=P.pos.y-.5<WATER&&groundH(P.pos.x,P.pos.z)<WATER;const sp=P.dead?0:wet?1.7:P.crouchOn?1.9:(run?7.2:3.9*(zoom?.6:1))*(P.leg?.62:1)*(P.band||P.mont?.35:P.bar?.92:1),l=Math.hypot(f,s)||1,sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);
 const wx=(-sn*f+cs*s)/l*sp*(f||s?1:0),wz=(-cs*f-sn*s)/l*sp*(f||s?1:0),k=1-Math.exp(-(P.air?1.6:11)*dt);P.vel.x+=(wx-P.vel.x)*k;P.vel.z+=(wz-P.vel.z)*k;if(wet){const up=WATER+.05-P.pos.y+(keys.Space?.35:0);P.vel.y+=(clamp(up*3,-1.5,1.8)-P.vel.y)*(1-Math.exp(-5*dt));if(Math.random()<dt*4*(P.sp||0))splash(P.pos,.6)}else P.vel.y-=9.81*1.35*dt;
 if(keys.Space&&!P.air&&!P.dead&&!wet){P.vel.y=5.1;P.air=true;snd.step(true)}
 cc.computeColliderMovement(pCol,{x:P.vel.x*dt,y:P.vel.y*dt,z:P.vel.z*dt},undefined,undefined,c=>{const o=colMap.get(c.handle);return !(o?.kind==='dyn'&&o.mass<18||o?.kind==='sol'&&!o.team)});const m=cc.computedMovement(),g=cc.computedGrounded();for(let i=0;i<cc.numComputedCollisions();i++){const o=colMap.get(cc.computedCollision(i)?.collider?.handle);if(o?.kind==='piece'&&o.mat==='glass')shatter(o,V(P.vel.x,.5,P.vel.z))}
 if(!g&&P.vel.y<-2&&m.y>P.vel.y*dt*.4)P.vel.y=Math.min(-1,m.y/dt);
 if(g){if(P.vel.y<-11)hurt((-P.vel.y-11)*9);if(P.air&&P.vel.y<-3){snd.step(true);P.land=.09}if(P.vel.y<0)P.vel.y=-1;P.air=false}else P.air=true;
 if(!P.air||Math.abs(m.y-P.vel.y*dt)>.02&&P.vel.y>0&&m.y<P.vel.y*dt*.5)if(P.vel.y>0)P.vel.y=0;
 P.pos.x+=m.x;P.pos.y+=m.y;P.pos.z+=m.z;keepIn(P.pos);if(P.pos.y<groundH(P.pos.x,P.pos.z)-3){P.pos.y=groundH(P.pos.x,P.pos.z)+2;P.vel.set(0,0,0)}pBody.setNextKinematicTranslation(P.pos);
 const v=Math.hypot(m.x,m.z)/dt;P.sp=v;if(!P.air&&v>.6){const o=P.bob;P.bob+=v*dt*(run?1.25:1.6);if(Math.floor(o/Math.PI)!==Math.floor(P.bob/Math.PI)){snd.step(run);noise(P.pos,run?19:P.crouchOn?2.5:zoom?5:8.5,P)}}
 if(now-P.hurtT>5&&P.hp<100&&!P.dead&&!P.bleed){P.hp=Math.min(100,P.hp+dt*14);hudHp()}
 for(const c of cars){if(c.dead||c.gone)continue;const lv=c.body.linvel(),vv=Math.hypot(lv.x,lv.z);if(vv>4&&c.pos.distanceTo(P.pos)<2.6){const d=tP.copy(P.pos).sub(c.pos);const al=d.dot(c.fwd);if(al>1&&al<2.6&&Math.abs(d.x*-c.fwd.z+d.z*c.fwd.x)<1.1&&now-P.hurtT>.8){P.vel.set(lv.x*1.2,3.4,lv.z*1.2);P.air=true;hurt(vv*4)}}}}

