/* ───────────── Explosioner ───────────── */
let shake=0,flash=0;
function fire(p,s=1){puff({p,v:V(R(-.4,.4),R(1.4,2.8),R(-.4,.4)),s0:.35*s,s1:R(.7,1.3)*s,l:R(.35,.75),c:[5,2.1,.5],c2:[2.2,.35,.05],a:.8,add:1,dr:.6})}
function boomFx(p,r){const k=r/6,n=Math.round(10+r*2.2);
 for(let i=0;i<n;i++){const d=V(R(-1,1),R(-.15,1),R(-1,1)).normalize();puff({p:p.clone().addScaledVector(d,R(0,.5)*k),v:d.clone().multiplyScalar(R(3,11)*k),s0:.7*k,s1:R(2,4)*k,l:R(.28,.62),c:[7,2.7,.6],c2:[2.4,.4,.05],a:.95,add:1,dr:3.4})}
 for(let i=0;i<n*1.5;i++){const d=V(R(-1,1),R(0,1.2),R(-1,1)).normalize();puff({p:p.clone().addScaledVector(d,R(.2,1.4)*k),v:d.clone().multiplyScalar(R(2,8)*k).add(V(0,R(.5,2.4),0)),s0:R(.8,1.4)*k,s1:R(3.5,6.5)*k,l:R(2.4,6),c:[.13,.12,.11],c2:[.42,.4,.37],a:.72,dr:1.7})}
 const gy0=groundH(p.x,p.z);if(gy0<WATER-.3&&p.y<WATER+2){splash(p,4*k);splash(p,2.5*k)}else if(p.y-gy0<3)for(let i=0;i<n;i++){const a=i/n*6.283;puff({p:V(p.x,gy0+.4,p.z),v:V(Math.cos(a)*R(9,15)*k,R(.2,1),Math.sin(a)*R(9,15)*k),s0:.8*k,s1:R(3,5)*k,l:R(1.6,3.4),c:[.5,.45,.37],a:.45,dr:2.6})}
 sparks(p,Math.min(70,n*2),[13,6,1.6],11*Math.sqrt(k));
 for(let i=0;i<n*1.6;i++)bit(p.clone().add(V(R(-1,1)*k,.2,R(-1,1)*k)),V(R(-1,1)*8,R(5,15),R(-1,1)*8).multiplyScalar(Math.sqrt(k)),R(.02,.085),p.y-gy0<2.2?[.12,.09,.06]:[.4,.36,.32]);
 const l=boomL[0].intensity<boomL[1].intensity?boomL[0]:boomL[1];l.position.copy(p).y+=1;l.intensity=330*Math.min(k*k,2.6);l.userData.r=k}
function explode(p,r,pow,o={}){if(!netOk())return;NET.ev('ex',p.x,p.y,p.z,r,pow,(o.small?1:0)|(o.car?2:0));
 boomFx(p,r);snd.boom(p,r/6);const pd=camera.position.distanceTo(p);shake=Math.min(1.6,shake+r/6*8/(5+pd));if(pd<r*3)flash=Math.min(1,flash+.5*(1-pd/(r*3)));
 const gh=groundH(p.x,p.z);if(p.y-gh<r*.28&&!o.car){crater(p,Math.max(1.3,r*.36),r*.13);burnGrass(p,r*.62)}else if(o.car)burnGrass(p,r*.4);
 blastAir(p,r,pow);noise(p,55+r*9,o.by===null?{team:1}:P);if(o.by!==null)lastShot=now;blastSol(p,r,pow,o.by===undefined?P:o.by);for(const t of tanks){const L=t.pos.distanceTo(p)-1.8;if(L<r*.6&&t.body!==o.ex&&!o.car)t.blast(p,pow,1-Math.max(0,L)/(r*.6))}
 for(const v of[...vehs]){const L=v.pos.distanceTo(p)-1.8;if(L<r*.7&&v.body!==o.ex&&!o.car)v.blast(p,pow,1-Math.max(0,L)/(r*.7),o.by===undefined?P:o.by)}for(const d of[...drones])if(d.pos.distanceTo(p)<r)d.hurt(99,o.by===undefined?P:o.by);
 if(!o.car&&p.y>groundH(p.x,p.z)-1){/* splitter: egna projektiler med samma ballistik som kulorna */const n=Math.min(40,Math.round((qi?4:2.2)*r)),by=o.by===undefined?P:o.by;for(let i=0;i<n;i++){const a=(i+Math.random())/n*6.283,e=R(.02,.75),d=V(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));fireBullet(V(p.x+d.x*.25,p.y+.25,p.z+d.z*.25),d,15,null,by,AMMO.splitter);const b=shots[shots.length-1];b.l=.35;b.v.multiplyScalar(R(.55,1.1))}}
 if(typeof charges!=='undefined')for(const c of charges)if(!c.fired&&c.e.some(e=>e.p.distanceTo(p)<r*.42))detonate(c,R(.02,.09));
 let budget=o.small?16:r>10?70:34;const vp=Math.min(pow,260);blastBaked(p,r*.8);
 for(const s of structs){if(!s.flat&&s.c.distanceTo(p)>s.r+r*2.6)continue;const near=[];for(const pc of s.p){if(!pc.alive)continue;let d=pc.pos.distanceTo(p)-Math.min(1,Math.max(pc.size.x,pc.size.y,pc.size.z)*.34);if(d>r*2.6)continue;near.push([Math.max(0,d),pc])}
  near.sort((a,b)=>a[0]-b[0]);for(const[d,pc]of near){if(!pc.alive)continue;if(pc.mat==='glass'){if(d<r*1.5||Math.random()<1.6-d/r*.55)shatter(pc,pc.pos.clone().sub(p).setLength(6*r/(r+d)));continue}if(d>r)continue;
   const f=(1-d/r)**1.35,dm=pow*f*R(.8,1.25);pc.hp-=dm;if(pc.hp>0)continue;const dir=pc.pos.clone().sub(p);dir.setLength(Math.max(.1,dir.length()));const v=dir.clone().normalize().multiplyScalar(vp*.045*f+1.5);
   if(r>10&&d<r*.3&&Math.random()<.45){if(detach(pc)){pc.pool.del(pc.id);bitsFrom(pc,6,v);dust(pc.pos,pc.mat,2,2,v)}}else if(budget-->0)fracture(pc,v,p,vp*.055*f+1.5);else release(pc,v,V(R(-3,3),R(-3,3),R(-3,3)))}}
 for(const d of[...dyns]){if(d.dead)continue;const t=d.body.translation(),L=Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z);if(L>r*1.5)continue;const f=(1-L/(r*1.5));if(d.big&&L<r*.7&&budget-->0){fracture(d,null,p,vp*.05*f);continue}push(d.body,p,f,pow,d.rad,d.mass)}
 for(const d of[...objs]){if(d.dead)continue;const t=d.body.worldCom(),L=Math.max(.3,Math.hypot(t.x-p.x,(t.y-p.y)*.6,t.z-p.z)-d.rad*.3);if(L>r*1.4)continue;const f=1-L/(r*1.4);d.hp-=pow*f;if(d.hp<=0&&d.onBreak){brk(d,V(t.x-p.x,t.y-p.y+.5,t.z-p.z).setLength(12*f+2));continue}if(d.fixed&&(d.hp<=0||f>.5))freeProp(d);if(!d.fixed)push(d.body,p,d.tree?f*.3:f,pow,d.tree?1:d.rad,d.body.mass())}
 for(const c of[...cars]){if(c===o.skip||c.gone)continue;const L=Math.max(.2,c.pos.distanceTo(p)-1.4);if(L>r*1.3)continue;const f=1-L/(r*1.3);push(c.body,p,f,pow,1.7,c.body.mass());const dir=c.pos.clone().sub(p).normalize();c.dent(c.pos.clone().addScaledVector(dir,-1.1),dir,1.5,.42*f);if(f>.25)c.smash(dir);const cc=c;if(!c.dead)todo.push({t:now+R(.03,.18),f:()=>cc.damage(pow*f*1.1,p,dir,'blast')})}
 const pp=P.pos.clone();pp.y+=.4;const L=pp.distanceTo(p);if(L<r*1.3){const f=1-L/(r*1.3);P.vel.add(pp.sub(p).normalize().multiplyScalar(f*13)).y+=f*4;P.air=true;if(!NET.cli)hurt(f*pow*.62)}}
/* Tryckvåg: impuls ∝ exponerad area, så lätta saker flyger längre */
function push(b,p,f,pow,rad,m){if(b.bodyType()!==0)return;const c=b.worldCom(),d=V(c.x-p.x,c.y-p.y+.35,c.z-p.z).normalize(),j=Math.min(pow*f*Math.min(4,rad*rad*3+.15)*62,m*14);b.applyImpulseAtPoint({x:d.x*j,y:d.y*j+j*.22,z:d.z*j},{x:c.x+R(-.3,.3)*rad,y:c.y+R(-.3,.3)*rad,z:c.z+R(-.3,.3)*rad},true)}
function brk(o,v){if(o.dead||!netOk())return;o.onBreak(o,v);killProp(o)}

