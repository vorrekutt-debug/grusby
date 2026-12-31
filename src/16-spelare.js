/* ───────────── Spelare ───────────── */
const P={pos:V(2.6,groundH(2.6,41)+1.2,41),vel:V(),yaw:.12,pitch:0,hp:100,air:true,bob:0,crouch:0,hurtT:-9,cur:0,ads:0,rec:V(),rx:0};
const pBody=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(P.pos.x,P.pos.y,P.pos.z)),pCol=world.createCollider(CD.capsule(.52,.34),pBody),cc=world.createCharacterController(.03);
cc.enableAutostep(.5,.2,true);cc.enableSnapToGround(.35);cc.setApplyImpulsesToDynamicBodies(true);cc.setCharacterMass(85);cc.setMaxSlopeClimbAngle(.95);cc.setMinSlopeSlideAngle(1.1);
const keys={};let play=false,firing=false,zoom=false,drag=false;
function hurt(d){if(P.dead||d<1||P.tank)return;P.hp-=d;P.hurtT=now;hudHp();if(P.hp<=0){P.dead=now;$('dead').hidden=false;firing=false;todo.push({t:now+2.6,f(){P.hp=100;P.dead=0;{const s=spawnPt();P.pos.set(s.x,groundH(s.x,s.z)+1.6,s.z)};P.ey=undefined;P.vel.set(0,0,0);pBody.setTranslation(P.pos,true);$('dead').hidden=true;hudHp()}})}}
const roadFree=()=>[41,30,20,-20,-40].reduce((a,z)=>cars.every(c=>c.pos.distanceTo(tS.set(2.6,groundH(2.6,z)+.7,z))>cars.reduce((m,c)=>Math.min(m,c.pos.distanceTo(tS.set(2.6,groundH(2.6,a)+.7,a))),99)-.01)&&groundH(2.6,z)-landH(2.6,z)>groundH(2.6,a)-landH(2.6,a)+.1?z:a);
const hudHp=()=>{$('hp').querySelector('i').style.width=clamp(P.tank?P.tank.hp:P.hp,0,100)+'%';$('hp').firstChild.data=P.tank?'Pansar':'Hälsa'};
function stepPlayer(dt){if(P.tank){const t=P.tank;P.pos.copy(t.pos);P.pos.y+=1;pBody.setNextKinematicTranslation(P.pos);P.vel.set(0,0,0);P.sp=0;P.run=false;P.air=false;return}const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),run=(keys.ShiftLeft||keys.ShiftRight)&&f>0&&!firing&&!(P.cur===4&&P.ads>.82);if(run&&P.crouchOn)P.crouchOn=false;P.run=run&&(f||s);const wet=P.wet=P.pos.y-.5<WATER&&groundH(P.pos.x,P.pos.z)<WATER;const sp=P.dead?0:wet?1.7:P.crouchOn?1.9:run?7.2:3.9*(zoom?.6:1),l=Math.hypot(f,s)||1,sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);
 const wx=(-sn*f+cs*s)/l*sp*(f||s?1:0),wz=(-cs*f-sn*s)/l*sp*(f||s?1:0),k=1-Math.exp(-(P.air?1.6:11)*dt);P.vel.x+=(wx-P.vel.x)*k;P.vel.z+=(wz-P.vel.z)*k;if(wet){const up=WATER+.05-P.pos.y+(keys.Space?.35:0);P.vel.y+=(clamp(up*3,-1.5,1.8)-P.vel.y)*(1-Math.exp(-5*dt));if(Math.random()<dt*4*(P.sp||0))splash(P.pos,.6)}else P.vel.y-=9.81*1.35*dt;
 if(keys.Space&&!P.air&&!P.dead&&!wet){P.vel.y=5.1;P.air=true;snd.step(true)}
 cc.computeColliderMovement(pCol,{x:P.vel.x*dt,y:P.vel.y*dt,z:P.vel.z*dt},undefined,undefined,c=>{const o=colMap.get(c.handle);return !(o?.kind==='dyn'&&o.mass<18||o?.kind==='sol'&&!o.team)});const m=cc.computedMovement(),g=cc.computedGrounded();for(let i=0;i<cc.numComputedCollisions();i++){const o=colMap.get(cc.computedCollision(i)?.collider?.handle);if(o?.kind==='piece'&&o.mat==='glass')shatter(o,V(P.vel.x,.5,P.vel.z))}
 if(!g&&P.vel.y<-2&&m.y>P.vel.y*dt*.4)P.vel.y=Math.min(-1,m.y/dt);
 if(g){if(P.vel.y<-11)hurt((-P.vel.y-11)*9);if(P.air&&P.vel.y<-3){snd.step(true);P.land=.09}if(P.vel.y<0)P.vel.y=-1;P.air=false}else P.air=true;
 if(!P.air||Math.abs(m.y-P.vel.y*dt)>.02&&P.vel.y>0&&m.y<P.vel.y*dt*.5)if(P.vel.y>0)P.vel.y=0;
 P.pos.x+=m.x;P.pos.y+=m.y;P.pos.z+=m.z;keepIn(P.pos);if(P.pos.y<groundH(P.pos.x,P.pos.z)-3){P.pos.y=groundH(P.pos.x,P.pos.z)+2;P.vel.set(0,0,0)}pBody.setNextKinematicTranslation(P.pos);
 const v=Math.hypot(m.x,m.z)/dt;P.sp=v;if(!P.air&&v>.6){const o=P.bob;P.bob+=v*dt*(run?1.25:1.6);if(Math.floor(o/Math.PI)!==Math.floor(P.bob/Math.PI)){snd.step(run);noise(P.pos,run?19:P.crouchOn?2.5:zoom?5:8.5,P)}}
 if(now-P.hurtT>5&&P.hp<100&&!P.dead){P.hp=Math.min(100,P.hp+dt*14);hudHp()}
 for(const c of cars){if(c.dead||c.gone)continue;const lv=c.body.linvel(),vv=Math.hypot(lv.x,lv.z);if(vv>4&&c.pos.distanceTo(P.pos)<2.6){const d=tP.copy(P.pos).sub(c.pos);const al=d.dot(c.fwd);if(al>1&&al<2.6&&Math.abs(d.x*-c.fwd.z+d.z*c.fwd.x)<1.1&&now-P.hurtT>.8){P.vel.set(lv.x*1.2,3.4,lv.z*1.2);P.air=true;hurt(vv*4)}}}}

