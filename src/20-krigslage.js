/* ───────────── Krigsläge: vågor, ammunition, HUD ───────────── */
const feedE=$('feed');function feed(t,me0){const d=document.createElement('div');d.textContent=t;if(me0)d.className='me';feedE.append(d);while(feedE.children.length>4)feedE.firstChild.remove();setTimeout(()=>d.remove(),4200)}
let hmT=0;function hitM(k){hmT=.22;$('hm').className=k?'k':'';snd.tick(k)}
const dirs=[];function hitFrom(p){dirs.push({p:p.clone(),t:now});if(dirs.length>4)dirs.shift()}
function spawnWave(){wave++;const n=Math.min(6+wave*2,qi?14:9);const seen=camera.getWorldDirection(V());let k=0,g=0;const h=P.tank?P.tank.pos:P.pos;const a0=R(0,6.28);while(k<n&&g++<500){const a=a0+R(-.9,.9)+(k%3===2?Math.PI*.6:0),d=R(48,85)+g*.05,x=h.x+Math.cos(a)*d,z=h.z+Math.sin(a)*d;if(Math.max(Math.abs(x),Math.abs(z))>GH-12||gridB[gc(x)*200+gc(z)])continue;const v=V(x-h.x,0,z-h.z).normalize();if(v.dot(seen)>.6&&d<70&&clearLine(camEye(),V(x,groundH(x,z)+1.5,z),pBody))continue;if(!slots.length)break;const s=new Soldier(1,x,z);s.lk=h.clone();s.t=now+R(0,2);k++}
 note('Våg '+wave+': '+k+' fiender',3000);snd.radio()}
const crewN=()=>qi?3:2;
function stepWar(dt){for(const s of[...sols])if(!s.dead)s.step(dt);stepShots(dt);
 if(!warMode||!play)return;const foes=sols.reduce((n,s)=>n+s.team,0),al=sols.length-foes;if(al<crewN()&&now>(stepWar.a||0)&&slots.length>18){stepWar.a=now+(wave?18:0);const h=P.pos;for(let i=0;i<20;i++){const x=h.x+R(-7,7)+(wave?Math.sin(P.yaw)*14:0),z=h.z+R(-4,7)+(wave?Math.cos(P.yaw)*14:0);if(!gridB[gc(x)*200+gc(z)]&&!P.tank){const s=new Soldier(0,x,z);s.yaw=P.yaw;break}}}
 if(!foes){if(waveT<=0){waveT=9;if(wave)note('Området säkrat',2500)}waveT-=dt;if(waveT<=0)spawnWave()}else if(foes<3&&now>(stepWar.h||0)){stepWar.h=now+6;for(const s of sols)if(s.team&&!s.tg){s.lk=P.pos.clone();s.goto(P.pos,true);s.st='adv';s.t=now+6}}
 $('war').textContent='Våg '+Math.max(1,wave)+'   Fiender '+foes+'   Utslagna '+kills;
 if(now>(stepWar.m||0)){stepWar.m=now+.4;for(const a of ammo)if(!a.dead&&V().copy(a.body.translation()).distanceTo(P.pos)<2.4&&now>(stepWar.f||0)&&(W[5].mag<W[5].max||W.some(w=>w.rmax&&w.res<w.rmax))){stepWar.f=now+4;for(const w of W)if(w.rmax)w.res=w.rmax;W[1].mag=W[1].max;W[5].mag=W[5].max;hudW();note('Ammunition påfylld');snd.click(0,900);snd.click(.18,1500)}}}
/* fjärran strid: rökpelare och mullrande artilleri */
const COL=[[86,-150],[150,60],[-150,120],[60,160],[-60,-165],[175,-90]].map(([x,z])=>V(x,groundH(x,z)+2,z)).concat(WRECK);let arT=6;
function ambWar(dt){for(const c of COL)if(ps.length<PN*.7&&Math.random()<dt*(WRECK.includes(c)?1.3:.8)){const w=WRECK.includes(c);puff({p:c,v:V(R(-.4,.4),R(2,3.4),R(-.4,.4)),s0:w?.7:3,s1:w?R(4,7):R(15,24),l:w?R(5,8):R(13,18),c:[.09,.085,.08],c2:[.3,.29,.28],a:w?.5:.62,dr:.12})}
 if(!warMode||!play)return;arT-=dt;if(arT<0){arT=R(2.5,9);const a=R(0,6.28),p=V(P.pos.x+Math.cos(a)*210,P.pos.y+2,P.pos.z+Math.sin(a)*210);snd.boom(p,R(2,4.5));if(Math.random()<.6)for(let i=0;i<6;i++)puff({p,v:V(R(-5,5),R(3,12),R(-5,5)),s0:4,s1:R(12,20),l:R(3,6),c:[.2,.18,.15],a:.6,dr:.8});if(Math.random()<.5){const b=R(0,6.28),o=V(P.pos.x+Math.cos(b)*160,P.pos.y+7,P.pos.z+Math.sin(b)*160),v=V(R(-60,60),R(35,60),R(-60,60));for(let i=0;i<7;i++)todo.push({t:now+i*.11,f:()=>puff({p:o,v:v.clone().add(V(R(-3,3),R(-3,3),R(-3,3))),s0:.35,s1:.25,l:3,c:[9,3,.8],add:1,a:.9,g:5,st:.05})})}}}
const compE=$('comp');compE.innerHTML=Array.from({length:24},(_,i)=>`<span class="${i%6?'':'c'}">${i%3?'':['N','NO','O','SO','S','SV','V','NV'][i/3]||''}</span>`).join('');const compS=[...compE.children];
function hudWar(dt){const hd=((-P.yaw*180/Math.PI)%360+360)%360;compS.forEach((e,i)=>{let d=((i*15-hd+540)%360)-180;e.style.transform=`translateX(${d*3.4}px)`;e.style.opacity=clamp(1.25-Math.abs(d)/55,0,1)});hmT-=dt;$('hm').style.opacity=clamp(hmT*8,0,1);
 const el=$('dir');let h='';for(const d of dirs){const a=now-d.t;if(a>1.6)continue;const b=Math.atan2(d.p.x-P.pos.x,-(d.p.z-P.pos.z))+P.yaw;h+=`<i style="transform:rotate(${b}rad);opacity:${(1-a/1.6).toFixed(2)}"></i>`}
 for(const o of shells)if(!o.sh&&o.foe&&o.g.position.distanceTo(P.pos)<9){const b=Math.atan2(o.g.position.x-P.pos.x,-(o.g.position.z-P.pos.z))+P.yaw;h+=`<b style="transform:rotate(${b}rad)"></b>`}if(h!==hudWar.h)el.innerHTML=hudWar.h=h;
 P.sup=(P.sup||0)*Math.exp(-1.1*dt);const near0=!P.tank&&tanks.some(t=>!t.dead&&t.pos.distanceTo(P.pos)<5.2);$('use').hidden=!near0}

