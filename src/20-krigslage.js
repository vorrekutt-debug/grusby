/* ───────────── Krigsläge: vågor, ammunition, HUD ───────────── */
const feedE=$('feed');
/* Vem fällde fienden? traff, tipsa och minn når spelaren vid den här datorn eller en medspelare */
function traff(by,k){if(NET.cli)return;if(by===P)hitM(k);else if(by?.pup)NET.ev('tr',by.peer,k?1:0)}
function tipsa(by,t){if(by===P)note(t,1200);else if(by?.pup)NET.ev('not',by.peer,t)}
const minn=by=>by===P?true:by?.pup?by.peer:false;
function feed(t,me0){NET.ev('feed',t,me0===true?0:me0||0);me0=me0===true;if(me0)medFeed(t);const d=document.createElement('div');d.textContent=t;if(me0)d.className='me';feedE.append(d);while(feedE.children.length>4)feedE.firstChild.remove();setTimeout(()=>d.remove(),4200)}
let hmT=0;function hitM(k){STAT.traff++;hmT=.22;$('hm').className=k?'k':'';snd.tick(k)}
const dirs=[];function hitFrom(p){dirs.push({p:p.clone(),t:now});if(dirs.length>4)dirs.shift()}
/* Anfallet kommer i steg: spaning och FPV först, sedan landstigning över vattnet och en kolonn över broarna. ko = [tid, soldater som behövs, funktion] */
const ko=[];let prepT=PREP1,fas='prep',fallT=0,vagT=0;const FOEMAX=qi?24:14;
function spawnWave(){wave++;fas='anfall';vagT=now;ko.length=0;const w=wave,L=PUNKT.filter(k=>!k.tagen),val=(L.some(k=>k.id!=='D')?L:PUNKT).filter(k=>k.id!=='D').map(k=>k.id),mal=i=>val[(i+w)%val.length],K0=(t,n,f)=>ko.push([now+t,n,f]),t4=faserna(w,K0),K=(t,n,f)=>K0(t4+t,n,f);
 K(0,0,()=>{for(let i=0;i<1+(w>3);i++)new Dron('span',R(-60,60),165)});for(let i=0;i<Math.min(1+(w>>1),qi?4:3);i++)K(5+i*4,0,()=>new Dron('fpv',R(-90,90),170));
 /* landstigning: rampen vid Stadshuset eller Slussen beroende på mål */
 const nb=Math.min(1+Math.ceil(w/2),qi?4:3);for(let i=0;i<nb;i++){const m=mal(i),r=m==='B'?(i%2?0:2):m==='A'?i%2:1;if(m==='E'||m==='F')K(10+i*6,6,()=>sandPskb(m,m));else K(12+i*5,7,()=>sandBat(r,m,i%2?1.2:-1.2))}
 if(w>1)K(24,3,()=>sandAmfibie(w%2?1:0,w%2?'A':'B'));
 /* kolonnen */
 const rutt=m=>m==='B'&&w%2===0?'Bv':m==='C'&&w%2?'Co':m;let t=16;if(w>1){K(t,0,()=>new Fordon('strv',VAG[rutt(mal(1))](),punkt(mal(1))));t+=6}for(let i=0;i<Math.min(1+(w>2)+(w>4),3);i++,t+=6)K(t,6,()=>sandPskb(rutt(mal(i+1)),mal(i+1)));if(w>3)K(t,0,()=>new Fordon('strv',VAG[rutt(mal(0))](),punkt(mal(0))));
 ko.sort((a,b)=>a[0]-b[0]);NET.ev('vag',w)}
function starta(){if(NET.cli)NET.ev('redo');else if(MODE===1&&fas==='prep'&&!fallT)prepT=0}
/* alla som försvarar: spelaren, medspelare och gruppen */
const spelare=()=>[...(P.dead?[]:[P]),...sols.filter(s=>s.pup&&!s.team&&!s.dead)];
const crewN=()=>qi?3:2,postN=()=>2;
function vanSoldat(x,z){for(let i=0;i<20;i++){const X=x+R(-7,7),Zz=z+R(-7,7);if(gridB[gc(X)*GB+gc(Zz)]||groundH(X,Zz)<WATER+.2)continue;const s=new Soldier(0,X,Zz);const m=sols.find(o=>!o.team&&!o.pup&&o!==s&&!o.mate&&o.pos.distanceTo(s.pos)<30);if(m){m.mate=s;s.mate=m}return s}return null}
function nyttKrig(){for(const v of[...vehs]){for(const s of v.ombord)s.ride=null;v.remove()}for(const d of[...drones])d.bort();NET.ev('nytt');for(const s of[...sols])if(s.team&&!s.dead)s.die(V(),null);ko.length=0;for(const k of PUNKT){k.hall=100;k.tagen=false}wave=0;fas='prep';prepT=60;stepWar.st=false;fallT=0;fyllForrad();faserNytt();$('dead').textContent='Du stupade';$('dead').hidden=!P.dead}
for(const k of PUNKT){k.hall=100;k.tagen=false}
/* Nyckelpunkterna: fler anfallare än försvarare inne i ringen gör att punkten faller, försvarare utan fiender tar tillbaka den */
function stepPunkt(dt){for(const k of PUNKT){let a=0,d=0;const inne=(p,r)=>Math.hypot(p.x-k.x,p.z-k.z)<r;for(const s of sols)if(!s.dead&&!s.ride&&inne(s.pos,k.r))s.team?a++:d+=s.pup?2:1;for(const v of vehs)if(v.aktiv&&v.ty!=='bat'&&inne(v.pos,k.r+3))v.team?a+=2:d++;if(!P.dead&&inne(P.pos,k.r))d+=2;
  k.a=a;k.d=d;const h=k.hall;if(a>d)k.hall-=Math.min(7,(a-d)*1.5)*dt;else if(!a&&(d||!k.tagen))k.hall+=(d?7:2.5)*dt;k.hall=clamp(k.hall,0,100);
  if(k.hall<=0&&!k.tagen){k.tagen=true;feed(k.namn+' har fallit');note(k.namn+' har fallit',3500);snd.radio();NET.ev('txt',k.namn+' har fallit')}else if(k.tagen&&k.hall>=60){k.tagen=false;feed(k.namn+' återtagen',true);snd.radio();NET.ev('txt',k.namn+' återtagen')}
  else if(h>=70&&k.hall<70&&!k.tagen){note(k.namn+' är under anfall',2500);NET.ev('txt',k.namn+' är under anfall')}}
 if(!fallT&&PUNKT.every(k=>k.tagen)){fallT=now+7;$('dead').textContent='Stockholm har fallit';$('dead').hidden=false;NET.ev('fallit')}if(fallT&&now>fallT)nyttKrig()}
function stepForsvar(dt){for(const s of[...sols])if(!s.dead&&!s.pup)s.step(dt);stepShots(dt);
 /* i ett skyddsrum: läk och fyll på */
 if(!P.dead&&!P.tank&&iSkydd(P.pos)){if(!P.skydd){P.skydd=true;note('Skyddsrum: drönarna ser dig inte, du läker och fyller på ammunition',3500)}if(P.hp<100){P.hp=Math.min(100,P.hp+dt*9);if(now>(stepWar.s||0)){stepWar.s=now+.25;hudHp()}}}else P.skydd=false;
 if(!warMode||!play&&!NET.host)return;stepAmmo();if(NET.cli)return;
 let foes=0;const grupp=[],post=PUNKT.map(()=>0);for(const s of sols){if(s.dead||s.pup||s.vakt)continue;if(s.team)foes++;else if(s.post)post[PUNKT.indexOf(s.post)]++;else grupp.push(s)}
 if(grupp.length<crewN()&&now>(stepWar.a||0)&&slots.length>8&&!P.tank&&!P.dead){stepWar.a=now+(wave?18:0);const s=vanSoldat(P.pos.x+(wave?Math.sin(P.yaw)*14:0),P.pos.z+(wave?Math.cos(P.yaw)*14:0));if(s)s.yaw=P.yaw}
 if(now>(stepWar.p||0)&&slots.length>8){stepWar.p=now+(fas==='prep'?.4:16);const i=post.findIndex((n,i)=>n<postN()&&!PUNKT[i].tagen);if(i>=0){const k=PUNKT[i],s=vanSoldat(k.x,k.z);if(s){s.post=k;s.pv=1;s.off=V(R(-k.r,k.r)*.6,0,R(-k.r,k.r)*.6);if(post[i]===0)s.at=3;s.yaw=Math.PI}}}
 stepPunkt(dt);npcUppdrag();
 if(fas==='prep'){if(!stepWar.st){stepWar.st=true;stallStod()}if(!fallT)prepT-=dt;if(prepT<=0)spawnWave()}
 else{if(ko.length&&now>=ko[0][0]&&(slots.length>ko[0][1]+3&&foes+ko[0][1]<=FOEMAX+4||!ko[0][1])){const k=ko.shift();k[2]();if(ko.length)ko[0][0]=Math.max(ko[0][0],now+1.5)}
  const aktiv=vehs.some(v=>v.team&&(v.aktiv||v.ombord.length));if(!ko.length&&!foes&&!aktiv&&!luft.some(l=>LRAD[l.ty]&&(l.last||l.ty==='kryss'))){fas='prep';setFas(1);RBS.lager=5;prepT=NET.on?35:60;stepWar.st=false;fyllForrad();for(const d of[...drones])d.born=-99;note('Våg '+wave+' avvärjd. Förbered nästa, förrådet är påfyllt',4500);snd.radio();statVag(wave);NET.ev('klart',wave)}
  else if(!ko.length&&foes<3&&now>(stepWar.h||0)){stepWar.h=now+7;const L=spelare();for(const s of sols)if(s.team&&!s.tg&&!s.dead&&!s.ride&&L.length){const p=L[Math.random()*L.length|0].pos;s.goal=null;s.lk=p.clone();s.goto(p,true);s.st='adv';s.t=now+7}}}
 /* spanade fiender syns på kartan */
 if(now>(stepWar.k||0)){stepWar.k=now+.5;for(const s of sols)if(!s.team&&s.tg&&s.tg.team)s.tg.sedd=now;const E=camEye(),d=aimDir();for(const o of[...sols,...vehs])if(o.team&&!o.dead&&!(now-(o.sedd||-9)<3)){const p=o.eye(),v=p.clone().sub(E),L=v.length();if(L<170&&v.dot(d)>L*.8&&clearLine(E,p,pBody,o))o.sedd=now}}
 stepWar.foes=foes;krigText(foes)}
function krigText(foes){$('war').textContent=fas==='prep'?'Förberedelser   Våg '+(wave+1)+' om '+Math.max(0,Math.ceil(prepT))+' s   Enter: börja nu':'Våg '+wave+'   Fiender '+foes+(ko.length?' (fler på väg)':'')+'   Utslagna '+kills}
function stepAmmo(){
 if(now>(stepWar.m||0)){stepWar.m=now+.4;const nara=P.skydd||ammo.some(a=>!a.dead&&V().copy(a.body.translation()).distanceTo(P.pos)<2.4);if(nara&&now>(stepWar.f||0)&&W.some(w=>w.rmax?w.res<w.rmax:['nade','charge'].includes(w.t)&&w.mag<w.max)){stepWar.f=now+4;for(const w of W)if(w.rmax)w.res=w.rmax;else if(w.t==='nade'||w.t==='charge')w.mag=w.max;hudW();note('Ammunition påfylld');snd.click(0,900);snd.click(.18,1500)}}}
/* fjärran strid: rökpelare och mullrande artilleri */
const COL=[].concat(WRECK);let arT=6;
function ambWar(dt){for(const c of COL)if(ps.length<PN*.7&&Math.random()<dt*(WRECK.includes(c)?1.3:.8)){const w=WRECK.includes(c);puff({p:c,v:V(R(-.4,.4),R(2,3.4),R(-.4,.4)),s0:w?.7:3,s1:w?R(4,7):R(15,24),l:w?R(5,8):R(13,18),c:[.09,.085,.08],c2:[.3,.29,.28],a:w?.5:.62,dr:.12})}
 if(!warMode||!play)return;arT-=dt;if(arT<0){arT=R(22,55);const a=R(0,6.28),p=V(P.pos.x+Math.cos(a)*210,P.pos.y+2,P.pos.z+Math.sin(a)*210);snd.boom(p,R(1,2));if(Math.random()<.6)for(let i=0;i<6;i++)puff({p,v:V(R(-5,5),R(3,12),R(-5,5)),s0:4,s1:R(12,20),l:R(3,6),c:[.2,.18,.15],a:.6,dr:.8});if(Math.random()<.5){const b=R(0,6.28),o=V(P.pos.x+Math.cos(b)*160,P.pos.y+7,P.pos.z+Math.sin(b)*160),v=V(R(-60,60),R(35,60),R(-60,60));for(let i=0;i<7;i++)todo.push({t:now+i*.11,f:()=>puff({p:o,v:v.clone().add(V(R(-3,3),R(-3,3),R(-3,3))),s0:.35,s1:.25,l:3,c:[9,3,.8],add:1,a:.9,g:5,st:.05})})}}}
/* punkternas läge överst, och märken över dem i världen */
$('pkt').innerHTML=PUNKT.map(k=>`<span><b>${k.id}</b>${k.namn}<i><u></u></i></span>`).join('');$('mk').innerHTML=PUNKT.map(k=>`<span>${k.id}<small></small></span>`).join('');const pkE=[...$('pkt').children],mkE=[...$('mk').children],mkV=V();
function hudPunkt(){$('pkt').hidden=$('mk').hidden=MODE!==1;$('sek').textContent=sektor(P.pos);if(MODE!==1)return;PUNKT.forEach((k,i)=>{const e=pkE[i],c=k.tagen?'tagen':k.a>k.d?'hot':'';if(e.className!==c)e.className=mkE[i].className=c;e.querySelector('u').style.width=k.hall+'%';k.y=k.y??landH(k.x,k.z)+7;mkV.set(k.x,k.y,k.z).project(camera);const m=mkE[i],syn=mkV.z<1&&Math.abs(mkV.x)<1&&Math.abs(mkV.y)<1&&!kartaPa&&!(P.ads>.5&&W[P.cur].t==="bolt");m.style.display=syn?'':'none';if(syn){m.style.transform=`translate(${(mkV.x*.5+.5)*innerWidth}px,${(-mkV.y*.5+.5)*innerHeight}px)`;m.lastChild.textContent=Math.round(Math.hypot(k.x-P.pos.x,k.z-P.pos.z))+' m'}})}
const compE=$('comp');compE.innerHTML=Array.from({length:24},(_,i)=>`<span class="${i%6?'':'c'}">${i%3?'':['N','NO','O','SO','S','SV','V','NV'][i/3]||''}</span>`).join('');const compS=[...compE.children];
function hudWar(dt){pvHud();hudPunkt();fasHud();NET.hud();if(MODE===1&&!NET.cli&&fas==='prep'&&!wave&&now<5)krigText(0);const hd=((-P.yaw*180/Math.PI)%360+360)%360;compS.forEach((e,i)=>{let d=((i*15-hd+540)%360)-180;e.style.transform=`translateX(${d*3.4}px)`;e.style.opacity=clamp(1.25-Math.abs(d)/55,0,1)});hmT-=dt;$('hm').style.opacity=clamp(hmT*8,0,1);
 const el=$('dir');let h='';for(const d of dirs){const a=now-d.t;if(a>1.6)continue;const b=Math.atan2(d.p.x-P.pos.x,-(d.p.z-P.pos.z))+P.yaw;h+=`<i style="transform:rotate(${b}rad);opacity:${(1-a/1.6).toFixed(2)}"></i>`}
 for(const s of sols)if(s.team&&s.susO===P&&s.sus>.06&&s.tg!==P){const b=Math.atan2(s.pos.x-P.pos.x,-(s.pos.z-P.pos.z))+P.yaw;h+=`<i class="s" style="transform:rotate(${b.toFixed(2)}rad);opacity:${Math.min(1,s.sus).toFixed(2)}"></i>`}
 for(const o of shells)if(!o.sh&&!o.smoke&&o.foe&&o.g.position.distanceTo(P.pos)<9){const b=Math.atan2(o.g.position.x-P.pos.x,-(o.g.position.z-P.pos.z))+P.yaw;h+=`<b style="transform:rotate(${b}rad)"></b>`}if(h!==hudWar.h)el.innerHTML=hudWar.h=h;
 P.sup=(P.sup||0)*Math.exp(-1.1*dt);const near0=MODE!==3&&!P.tank&&tanks.some(t=>!t.dead&&!t.foe&&t.pos.distanceTo(P.pos)<5.2);const nb=MODE!==3&&!near0&&!P.tank&&!P.lad&&nearBil(),lad=!near0&&!nb&&!P.tank&&!P.lad&&!P.man&&nearLad(),rb=rbsText(),bt0=MODE!==3&&!nb&&!near0&&nearBat(),pt=!rb&&!P.tank&&!P.lad&&!sokDorr()&&(sarText()||pratText()),u=rb?rb:pt?pt:P.wet&&!P.tank&&!bt0&&!lad?(P.sim?'C: dyk. Mellanslag: upp. Simma till en stege':''):bt0?'F: ta '+bt0.T.namn:nb?'F: kör '+BNAMN[nb.ty]:near0?'F: kör stridsvagnen':lad?'F: klättra':P.lad?'W/S: klättra. Mellanslag: släpp':hbjText()||dorrText();if(u!==hudWar.u){hudWar.u=u;$('use').textContent=u;$('use').hidden=!u}}

