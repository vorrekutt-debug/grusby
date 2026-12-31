/* ───────────── Krigsläge: vågor, ammunition, HUD ───────────── */
const feedE=$('feed');function feed(t,me0){const d=document.createElement('div');d.textContent=t;if(me0)d.className='me';feedE.append(d);while(feedE.children.length>4)feedE.firstChild.remove();setTimeout(()=>d.remove(),4200)}
let hmT=0;function hitM(k){hmT=.22;$('hm').className=k?'k':'';snd.tick(k)}
const dirs=[];function hitFrom(p){dirs.push({p:p.clone(),t:now});if(dirs.length>4)dirs.shift()}
/* fjärran strid: rökpelare och mullrande artilleri */
const COL=[[86,-150],[150,60],[-150,120],[60,160],[-60,-165],[175,-90]].map(([x,z])=>V(x,groundH(x,z)+2,z)).concat(WRECK);let arT=6;
function ambWar(dt){for(const c of COL)if(ps.length<PN*.7&&Math.random()<dt*(WRECK.includes(c)?1.3:.8)){const w=WRECK.includes(c);puff({p:c,v:V(R(-.4,.4),R(2,3.4),R(-.4,.4)),s0:w?.7:3,s1:w?R(4,7):R(15,24),l:w?R(5,8):R(13,18),c:[.09,.085,.08],c2:[.3,.29,.28],a:w?.5:.62,dr:.12})}
 if(!warMode||!play)return;arT-=dt;if(arT<0){arT=R(5,16);const a=R(0,6.28),p=V(P.pos.x+Math.cos(a)*210,P.pos.y+2,P.pos.z+Math.sin(a)*210);snd.boom(p,R(2,4.5));if(Math.random()<.6)for(let i=0;i<6;i++)puff({p,v:V(R(-5,5),R(3,12),R(-5,5)),s0:4,s1:R(12,20),l:R(3,6),c:[.2,.18,.15],a:.6,dr:.8});if(Math.random()<.5){const b=R(0,6.28),o=V(P.pos.x+Math.cos(b)*160,P.pos.y+7,P.pos.z+Math.sin(b)*160),v=V(R(-60,60),R(35,60),R(-60,60));for(let i=0;i<7;i++)todo.push({t:now+i*.11,f:()=>puff({p:o,v:v.clone().add(V(R(-3,3),R(-3,3),R(-3,3))),s0:.35,s1:.25,l:3,c:[9,3,.8],add:1,a:.9,g:5,st:.05})})}}}
const compE=$('comp');compE.innerHTML=Array.from({length:24},(_,i)=>`<span class="${i%6?'':'c'}">${i%3?'':['N','NO','O','SO','S','SV','V','NV'][i/3]||''}</span>`).join('');const compS=[...compE.children];
function hudWar(dt){const hd=((-P.yaw*180/Math.PI)%360+360)%360;compS.forEach((e,i)=>{let d=((i*15-hd+540)%360)-180;e.style.transform=`translateX(${d*3.4}px)`;e.style.opacity=clamp(1.25-Math.abs(d)/55,0,1)});hmT-=dt;$('hm').style.opacity=clamp(hmT*8,0,1);
 const el=$('dir');let h='';for(const d of dirs){const a=now-d.t;if(a>1.6)continue;const b=Math.atan2(d.p.x-P.pos.x,-(d.p.z-P.pos.z))+P.yaw;h+=`<i style="transform:rotate(${b}rad);opacity:${(1-a/1.6).toFixed(2)}"></i>`}
 for(const s of sols)if(s.team&&s.susO===P&&s.sus>.06&&s.tg!==P){const b=Math.atan2(s.pos.x-P.pos.x,-(s.pos.z-P.pos.z))+P.yaw;h+=`<i class="s" style="transform:rotate(${b.toFixed(2)}rad);opacity:${Math.min(1,s.sus).toFixed(2)}"></i>`}
 for(const o of shells)if(!o.sh&&!o.smoke&&o.foe&&o.g.position.distanceTo(P.pos)<9){const b=Math.atan2(o.g.position.x-P.pos.x,-(o.g.position.z-P.pos.z))+P.yaw;h+=`<b style="transform:rotate(${b}rad)"></b>`}if(h!==hudWar.h)el.innerHTML=hudWar.h=h;
 P.sup=(P.sup||0)*Math.exp(-1.1*dt);const near0=!P.tank&&tanks.some(t=>!t.dead&&!t.foe&&t.pos.distanceTo(P.pos)<5.2);$('use').hidden=!near0}

