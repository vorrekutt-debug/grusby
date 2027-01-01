/* ───────────── Co-op över WebRTC (PeerJS) ─────────────
   Ingen egen server: PeerJS kopplar ihop datorerna, sedan går allt direkt mellan dem.
   Värden räknar fiendernas AI, fysik, skador och vågor och skickar lägesbilder 20 gånger i sekunden plus händelser (skott, sprängningar, delar som går sönder).
   En ansluten styr bara sin egen soldat eller stridsvagn, skickar läge och skott, och visar resten som dockor. Lös bråte räknas lokalt och kan ligga olika. */
const CO={v:9,max:3,pre:'grusby-',nr:1,peer:null,conn:null,peers:[],from:0,tyst:false,redo:false,snapT:0,evT:0,snapN:0,ko:0,foes:0,dp:[],dpQ:[],ex:null},CMOD=Object.keys(MODUL),AID=Object.keys(AMMO),WEBB='https://vorrekutt-debug.github.io/grusby/',FTY=['strv','pskb','bat','strf','btr'],CTY=Object.keys(TYPES),N0=propN;
/* ── Namn ── det man skriver in i menyn, sparas i webbläsaren */
const NAMN={},rensaNamn=s=>String(s??'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,18),namnPa=nr=>NAMN[nr]||(nr===1?'Värd':'Spelare '+nr),egetNamn=()=>rensaNamn($('cNamn').value);
$('cNamn').value=rensaNamn(store.get('grusby-n'));$('cNamn').oninput=()=>{store.set('grusby-n',egetNamn());NAMN[CO.nr]=egetNamn();if(NET.cli)NET.ev('namn',egetNamn());else if(NET.host)NET.ev('namnL',Object.entries(NAMN))};
/* Facit över stadens grundskick. Bara likadana städer kan spela ihop. */
const COFP=(()=>{let a=structs.length*7+N0*13+HUSU.length*17+LMK.length,b=0;for(const s of structs){a=(a*31+s.nn)%1000003;b=(b*31+Math.round((s.o.x+s.o.z*3)*10)+1e6)%1000003}return a+'.'+b})();
/* Vad som har hänt med staden sedan start, för den som ansluter sent */
const HIST={dead:[],pd:[],pf:[],bygg:[],krat:[],strom:[],rh:[],rl:[],sh:[],bro:0},orord=()=>!P.started&&!camp.on&&!HIST.dead.length&&!HIST.pd.length&&!HIST.pf.length&&!HIST.bygg.length;
const r2=v=>Math.round(v*100)/100,statisk=n=>typeof n!=='number'||n<N0,talOk=a=>a.every(v=>typeof v!=='number'||Number.isFinite(v)&&Math.abs(v)<1e6);
NET.dead=(p,satt)=>{if(NET.cli)return;HIST.dead.push(p.s.nid,p.nid);if(NET.host)CO.dp.push(p.s.nid,p.nid,satt)};
NET.krat=(x,z,r,d)=>{if(!NET.cli)HIST.krat.push(r2(x),r2(z),r2(r),r2(d))};
/* till: adresserat till en spelare. upp: det en ansluten får skicka till värden. */
const TILL=new Set(['sar','slag','tr','not','sag','pvGe','pvDu']),UPP=new Set(['tomT','tapp','sk','rk','gr','gl','tom','bom','ram','ramp','bygg','eld','redo','dorr','bro','rbs','ord','bil','mdet','namn','pvTa','pvKast','pin']);
NET.ev=(n,...a)=>{if(CO.tyst)return;
 if(!NET.cli){if(n==='pd'||n==='pf'){if(!statisk(a[0]))return;HIST[n].push(a[0])}else if(n==='bygg')HIST.bygg.push(a);else if(n==='strom')HIST.strom.push(a[0]);else if(n==='rh')HIST.rh.push(a[0]);else if(n==='sh')HIST.sh.push(a[0]);else if(n==='rl')HIST.rl.push(a.map(r2));else if(n==='bro')HIST.bro=1;else if(n==='minb')HIST.bygg=HIST.bygg.filter(b=>b[4]!==a[0])}
 for(let i=0;i<a.length;i++)if(typeof a[i]==='number')a[i]=r2(a[i]);
 if(NET.host){const till=TILL.has(n)?a.shift():0;for(const p of CO.peers)if((p.redo||p.redoQ)&&(till?p.nr===till:p.nr!==CO.from))p.q.push([n,...a])}
 else if(NET.cli&&UPP.has(n))CO.q.push([n,...a])};
/* skott: hos en ansluten bara de egna, hos värden allas */
NET.skott=(p,d,by,A)=>{const i=AID.indexOf(A.id);if(NET.cli){if(by===P)CO.q.push(['sk',r2(p.x),r2(p.y),r2(p.z),+d.x.toFixed(4),+d.y.toFixed(4),+d.z.toFixed(4),i]);return}
 const m=['sk',r2(p.x),r2(p.y),r2(p.z),+d.x.toFixed(4),+d.y.toFixed(4),+d.z.toFixed(4),i,by===P?0:by?.nid||-1,by?.kind==='veh'?by.id:0,by===P?0:by?.team||0];for(const q of CO.peers)if(q.redo&&q.nr!==CO.from&&q.nr!==by?.peer)q.q.push(m)};

/* ── Dockor ── */
/* o.m: senaste läge från nätet. Läget räknas fram med farten och jämnas ut. */
const mal=(o,x,y,z,vx=0,vy=0,vz=0)=>{const m=o.m||(o.m={p:V(x,y,z),v:V(),q:new THREE.Quaternion(),t:0});m.p.set(x,y,z);m.v.set(vx,vy,vz);m.t=performance.now();return m},malP=V();
function folj(pos,m,dt,k=14){const a=Math.min(.2,(performance.now()-m.t)/1000);malP.copy(m.p).addScaledVector(m.v,a);if(pos.distanceTo(malP)>7)pos.copy(malP);else pos.lerp(malP,1-Math.exp(-k*dt));return pos}
const kinem=(o,on)=>o.body.setBodyType(on?RAPIER.RigidBodyType.KinematicPositionBased:RAPIER.RigidBodyType.Dynamic,true);
function dockaSoldat(team,x,z){if(!slots.length&&rags.length)dropRag(rags[0],true);if(!slots.length)return null;const s=new Soldier(team,x,z);s.pup=true;s.plate=0;s.dead=0;return s}
function bortSoldat(s,v){const i=sols.indexOf(s);if(i<0)return;sols.splice(i,1);colMap.delete(s.c.handle);world.removeRigidBody(s.body);if(s.vap){scene.remove(s.vap);s.vap=null}s.dead=s.dead||now||1;if(v)ragdoll(s,v);else{undraw()}}
/* en stupad spelare lämnar en kropp efter sig, men dockan finns kvar till återkomsten */
function kropp(s){if(slots.length<3)return;const t=dockaSoldat(0,s.pos.x,s.pos.z);if(!t)return;t.pos.copy(s.pos);t.yaw=s.yaw;t.cr=s.cr;pose(t,0);bortSoldat(t,V(0,1,0))}
/* Medspelarens vapen: samma modell som i förstapersonsvyn, utan händer */
function vapenval(s,i){if(s.wep===i)return;s.wep=i;if(s.vap){scene.remove(s.vap);s.vap=null}const w=ARS[AIX[i]];if(!w||w.id==='ak47')return;const g=new THREE.Group(),rot0=wg(w);rot0.traverse(c=>{if(!c.isMesh||c.noIcon||c.material===vmHand||c.material===vmSl)return;const m=mesh(c.geometry,c.material.map?M.matte:M.metal);let q0=c;const L=[];while(q0&&q0!==rot0){L.unshift(q0);q0=q0.parent}m.matrixAutoUpdate=false;m.matrix.identity();for(const k of L){k.updateMatrix();m.matrix.multiply(k.matrix)}g.add(m)});s.vap=g;scene.add(g)}
function doltLage(s,dold){dold=!!dold;if(s.dolt===dold)return;s.dolt=dold;s.dold=dold;s.c.setEnabled(!dold)}
function stegSoldat(s,dt){if(!s.m)return;folj(s.pos,s.m,dt);s.yaw+=wrap(s.my-s.yaw)*(1-Math.exp(-14*dt));s.pitch=lerp(s.pitch,s.mp,1-Math.exp(-14*dt));s.cr=lerp(s.cr,s.mc,1-Math.exp(-10*dt));if(!s.dead)s.body.setNextKinematicTranslation({x:s.pos.x,y:s.pos.y+.87,z:s.pos.z})}
/* Stridsvagn som körs vid en annan dator, eller av värden */
NET.stridsvagn=(t,dt)=>{const b=t.body,m=t.m;t.pos.copy(b.translation());if(m){const p=folj(t.pos.clone(),m,dt,12),q0=new THREE.Quaternion().copy(b.rotation()).slerp(m.q,1-Math.exp(-12*dt));b.setNextKinematicTranslation(p);b.setNextKinematicRotation(q0);t.spd=lerp(t.spd,t.ms,1-Math.exp(-8*dt));t.ty+=wrap(t.mty-t.ty)*(1-Math.exp(-12*dt));t.tp=lerp(t.tp,t.mtp,1-Math.exp(-12*dt))}
 t.fwd.set(0,0,1).applyQuaternion(b.rotation());t.trk[0]+=t.spd*dt;t.trk[1]+=t.spd*dt;t.rec*=Math.exp(-5*dt);if(t.dead&&now<t.dead+30&&Math.random()<dt*24)fire(V(R(-.7,.7),1.2,R(-.8,.8)).add(t.pos),1.5)};
function fjarrstyr(t,on){if(!!t.fj===on)return;t.fj=on;kinem(t,on);if(!on)t.m=null}

/* ── Lägesbild ── heltal i 32 bitar: centimeter, vinklar i tiotusendels radian */
const cm=v=>clamp(Math.round(v*100),-1e6,1e6),vi=v=>Math.round(wrap(v)*10000),qn4=q=>[q.x,q.y,q.z,q.w].map(v=>Math.round(v*32000));
function lagesbild(){const B=[CO.snapN++&32767],lista=(L,f)=>{B.push(L.length);for(const o of L)B.push(...f(o))},syns=o=>now-(o.sedd??-99)<7?8:0;
 B.push(fas==='prep'?0:1,wave,Math.max(-1,Math.ceil(prepT)),stepWar.foes||0,ko.length,kills&32767);for(const k of PUNKT)B.push(Math.round(k.hall),k.a||0,k.d||0,k.tagen?1:0);
 const S0=sols.filter(s=>!s.pup&&!s.dead).map(s=>[s.nid,s.team|(s.aim?2:0)|syns(s),cm(s.pos.x),cm(s.pos.y),cm(s.pos.z),vi(s.yaw),vi(s.pitch),cm(s.cr),cm(s.vx),cm(s.vz),0,0]),J=sols.filter(s=>s.pup).map(s=>[s.nid,(s.aim?2:0)|(s.dold?4:0)|(s.dead?16:0),cm(s.pos.x),cm(s.pos.y),cm(s.pos.z),vi(s.yaw),vi(s.pitch),cm(s.cr),cm(s.vx),cm(s.vz),s.peer,s.wep||0]);
 const e=egenLage();lista([...S0,...J,[0,e[7]|0,cm(e[0]),cm(e[1]),cm(e[2]),vi(e[3]),vi(e[4]),cm(e[5]),cm(P.vel.x),cm(P.vel.z),1,e[6]]],a=>a);
 lista(vehs,v=>[v.id,FTY.indexOf(v.ty),cm(v.pos.x),cm(v.pos.y),cm(v.pos.z),vi(v.h),vi(v.lu||0),vi(v.ro||0),vi(v.ta),vi(v.tp),cm(v.spd),Math.round(clamp(v.hp,-99,100)),(v.dead?1:0)|(v.klar?2:0)|(v.team?4:0)|syns(v)]);
 lista(drones,d=>[d.id,d.ty==='span'?0:1,cm(d.pos.x),cm(d.pos.y),cm(d.pos.z),cm(d.v.x),cm(d.v.y),cm(d.v.z)]);
 lista(luft,l=>[l.id,LTY.indexOf(l.ty),cm(l.pos.x),cm(l.pos.y),cm(l.pos.z),vi(l.h),vi(l.lu),vi(l.ro),cm(l.v.x),cm(l.v.y),cm(l.v.z),l.dead?1:0]);
 lista(tanks,t=>[t.driver?1:t.peer||0,cm(t.pos.x),cm(t.pos.y),cm(t.pos.z),...qn4(t.body.rotation()),vi(t.ty),vi(t.tp),cm(t.spd),Math.round(clamp(t.hp,-99,100)),(t.dead?1:0)|(t.brand?2:0),...CMOD.map(k=>Math.round(t.mod[k]))]);
 if(CO.snapN%2){B.push(1);lista(cars.filter(c=>!c.gone),c=>{const h=c.paint.color.getHex(),v=c.body.linvel();return[c.nid,CTY.indexOf(c.ty),h>>12,h&4095,cm(c.pos.x),cm(c.pos.y),cm(c.pos.z),...qn4(c.body.rotation()),cm(v.x),cm(v.z),Math.round(clamp(c.hp,-99,100)),c.dead?1:0]});
  lista(objs.filter(o=>!o.dead&&!o.fixed&&typeof o.nid==='number'&&o.nid<N0&&!o.body.isSleeping()).slice(0,50),o=>{const t=o.body.translation();return[o.nid,cm(t.x),cm(t.y),cm(t.z),...qn4(o.body.rotation())]})}else B.push(0);
 return Int32Array.from(B)}
/* det egna läget: fot, blick, huk, flaggor (2 siktar, 4 i vagn, 16 stupad), vapen */
function egenLage(){return[P.pos.x,P.pos.y-.89,P.pos.z,P.yaw,P.pitch*.8,P.crouch,AIX.indexOf(W[P.cur].id),(P.run?0:2)|(P.tank?4:0)|(P.dead?16:0)]}
const cars0=new Map(),veh0=new Map(),dron0=new Map(),luft0=new Map(),sol0=new Map(),prop0=new Map(objs.map(o=>[o.nid,o]));
function lasBild(buf){const A=buf instanceof ArrayBuffer?new Int32Array(buf):new Int32Array(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));let i=0;const n=()=>A[i++],c=()=>A[i++]/100,a=()=>A[i++]/10000,kv=q0=>q0.set(n(),n(),n(),n()).normalize(),sett=new Set(),rad=f=>{for(let k=n();k>0;k--)f()},gallra=(M0,bort)=>{for(const[id,o]of M0)if(!sett.has(id)){M0.delete(id);bort(o)}sett.clear()};
 n();fas=n()?'anfall':'prep';wave=n();prepT=n();CO.foes=n();CO.ko=n();kills=n();for(const k of PUNKT){k.hall=n();k.a=n();k.d=n();k.tagen=!!n()}
 rad(()=>{const id=n(),f=n(),x=c(),y=c(),z=c(),yw=a(),pt=a(),cr=c(),vx=c(),vz=c(),pr=n(),wp=n();if(pr===CO.nr)return;sett.add(id);let s=sol0.get(id);if(!s){s=dockaSoldat(f&1,x,z);if(!s)return;s.nid=id;s.pos.set(x,y,z);s.yaw=yw;sol0.set(id,s)}
  mal(s,x,y,z,vx,0,vz);s.vx=vx;s.vz=vz;s.my=yw;s.mp=pt;s.mc=cr;s.aim=!!(f&2);if(f&8)s.sedd=now;if(pr){s.peer=pr;vapenval(s,wp);const d=!!(f&16);if(d&&!s.dead)kropp(s);s.dead=d?s.dead||now||1:0;doltLage(s,f&4||d)}});
 gallra(sol0,s=>bortSoldat(s));
 rad(()=>{const id=n(),ty=FTY[n()],x=c(),y=c(),z=c(),h=a(),lu=a(),ro=a(),ta=a(),tp=a(),sp=c(),hp=n(),f=n();sett.add(id);let v=veh0.get(id);if(!v){v=new Fordon(ty,[[x,z]],null,{pup:true,id,team:f&4?1:0,h});v.pos.set(x,y,z);v.h=h;veh0.set(id,v)}mal(v,x,y,z,Math.sin(h)*sp,0,Math.cos(h)*sp);v.mh=h;v.mlu=lu;v.mro=ro;v.mta=ta;v.mtp=tp;v.spd=sp;v.hp=hp;v.klar=f&2?v.klar||now||1:0;if(f&8)v.sedd=now;if(f&1&&!v.dead){v.dead=now||1;v.doFx()}});
 gallra(veh0,v=>v.remove());
 rad(()=>{const id=n(),ty=n()?'fpv':'span',x=c(),y=c(),z=c(),vx=c(),vy=c(),vz=c();sett.add(id);let d=dron0.get(id);if(!d){d=new Dron(ty,x,z,{pup:true,id});d.pos.set(x,y,z);dron0.set(id,d)}mal(d,x,y,z,vx,vy,vz);d.v.set(vx,vy,vz);if(Math.hypot(vx,vz)>1)d.h=Math.atan2(-vx,-vz)});
 gallra(dron0,d=>{sparks(d.pos,12);d.bort()});
 rad(()=>{const id=n(),ty=LTY[n()],x=c(),y=c(),z=c(),h=a(),lu=a(),ro=a(),vx=c(),vy=c(),vz=c(),d=n();sett.add(id);let l=luft0.get(id);if(!l||l.gone){l=new Luft(ty,V(x,y,z),{pup:true,id});l.h=h;luft0.set(id,l)}mal(l,x,y,z,vx,vy,vz);l.v.set(vx,vy,vz);l.mh=h;l.mlu=lu;l.mro=ro;l.dead=d?l.dead||now||1:0});
 gallra(luft0,l=>l.bort());
 {let k=0;rad(()=>{const t=tanks[k++],pr=n(),x=c(),y=c(),z=c(),q0=[n(),n(),n(),n()],ty=a(),tp=a(),sp=c(),hp=n(),f=n(),md=CMOD.map(()=>n());if(!t)return;t.hp=hp;t.peer=pr===CO.nr?0:pr;t.brand=f&2?t.brand||now:0;CMOD.forEach((m,j)=>{if(m[0]==='l'&&(t.mod[m]<=0)!==(md[j]<=0))t.t0=NaN;t.mod[m]=md[j]});
  if(t===P.tank){hudHp();if(pr&&pr!==CO.nr){leaveTank();note('Någon annan kör redan vagnen')}}if(t!==P.tank){fjarrstyr(t,true);mal(t,x,y,z,t.fwd.x*sp,0,t.fwd.z*sp).q.set(...q0).normalize();t.mty=ty;t.mtp=tp;t.ms=sp}
  if(f&1&&!t.dead){NET.app=true;t.hurt(1e9);NET.app=false}})}
 if(n()){rad(()=>{const id=n(),ty=CTY[n()],h=n()*4096+n(),x=c(),y=c(),z=c(),q0=[n(),n(),n(),n()],vx=c(),vz=c(),hp=n(),d=n();sett.add(id);let k=cars0.get(id);if(!k){k=new Car(ty,h,x,z,0,false);k.pup=true;kinem(k,true);k.body.setTranslation({x,y,z},true);/* den egna vagnen ska kunna knuffa bilen, det räknas hos värden */for(const e of k.cs)e.setCollisionGroups((1<<16)|(0xffff&~8));cars0.set(id,k)}
   if(k.dead)return;k.hp=hp;mal(k,x,y,z,vx,0,vz).q.set(...q0).normalize();if(d){kinem(k,false);k.pup=false;NET.app=true;k.explode();NET.app=false}});gallra(cars0,k=>k.remove());
  rad(()=>{const o=prop0.get(n()),x=c(),y=c(),z=c(),q0=[n(),n(),n(),n()];if(!o||o.dead||o.fixed)return;const t=o.body.translation(),d=Math.hypot(t.x-x,t.y-y,t.z-z);if(d>.12){const k=d>2?1:.35;o.body.setTranslation({x:lerp(t.x,x,k),y:lerp(t.y,y,k),z:lerp(t.z,z,k)},true);tQ.set(...q0).normalize();o.body.setRotation(tQ,true)}})}}

/* ── Händelser hos den anslutna ── */
const strN=id=>typeof id==='number'?structs[id]?.nid===id?structs[id]:structs.find(s=>s.nid===id):structs.find(s=>s.nid===id);
function delN(sid,pid){const s=strN(sid);if(!s)return null;if(!s.byN)s.byN=new Map(s.p.map(p=>[p.nid,p]));const p=s.byN.get(pid);return p?.alive?p:null}
const propNr=id=>prop0.get(id)||objs.find(o=>o.nid===id);
function delBort(p,satt){NET.app=true;const e=CO.ex;if(satt===1)release(p);else if(p.mat==='glass')shatter(p);else if(satt===0){if(e&&now-e.t<1&&e.p.distanceTo(p.pos)<e.r*1.6){const d=p.pos.clone().sub(e.p),L=Math.max(.3,d.length()),f=Math.max(.1,1-L/(e.r*1.6)),pw=Math.min(e.pow,260);fracture(p,d.multiplyScalar(pw*.045*f/L).add(V(0,1.5,0)),e.p,pw*.055*f+1.5)}else fracture(p,V(0,1,0),null,1)}else if(detach(p)){p.pool.del(p.id);bitsFrom(p,5,V(0,2,0))}NET.app=false}
const mottag={
 namnL(L){if(Array.isArray(L))for(const[k,v]of L)NAMN[k]=rensaNamn(v)},
 ex(x,y,z,r,pow,f){const p=V(x,y,z);CO.ex={p:p.clone(),r,pow,t:now};NET.app=true;explode(p,r,pow,{by:null,small:!!(f&1),car:!!(f&2)})},
 dp(L){for(let i=0;i<L.length;i+=3)CO.dpQ.push([L[i],L[i+1],L[i+2]])},
 ras(x,y,z,r,k){const p=V(x,y,z);collapse(p,r*.6,k)},
 pd(id){const o=propNr(id);if(!o||o.dead)return;NET.app=true;if(o.onBreak)brk(o,V(0,2,0));else killProp(o)},
 pf(id){const o=propNr(id);if(o){NET.app=true;freeProp(o)}},
 dod(id,x,y,z){const s=sol0.get(id);if(s&&!s.peer){sol0.delete(id);bortSoldat(s,V(x,y,z))}},
 vdod(id){const v=veh0.get(id);if(v&&!v.dead){v.dead=now||1;v.doFx()}},
 sk(x,y,z,dx,dy,dz,ai,nid,vid,team){const A=AMMO[AID[ai]],by=vid?veh0.get(vid):nid>=0?sol0.get(nid):null,p=V(x,y,z),d=V(dx,dy,dz);if(!A)return;fireBullet(p,d,0,by?.body||null,by||{team},A);if(by&&by.kind==='sol'){by.rk=1;by.ljT=now}else if(by)by.rec=1;puff({p,v:d.clone().multiplyScalar(3),s0:.22,s1:.45,l:.05,c:[12,6,2],a:1,add:1});if(A.he?.r>2.5||A.rod&&A.pen>300)snd.boom(p,1.1);else snd.far(p)},
 gr(x,y,z,a,b,c,f,fl){spawnNade(V(x,y,z),V(a,b,c),f,!!(fl&1),!!(fl&2))},
 rk(x,y,z,a,b,c,i){const w=ARS[AIX[i%100]],p=V(x,y,z);if(!w||w.t!=='raket')return;spawnRk(p,V(a,b,c),w,undefined,undefined,null,i/100|0);gplay(w.snd,1,{p,ref:16})},
 sh(i){if(HUSU[i])sprang(HUSU[i])},rh(i){if(HUSU[i])rasHus(HUSU[i])},rl(i,x,z){if(LMK[i])rasLM(LMK[i],V(x,0,z))},
 gl(x,y,z,a,b,c,ap){spawnGl(V(x,y,z),V(a,b,c),!!ap);if(ap)snd.boom(V(x,y,z),1.1)},
 tomT(x,y,z){const o=toms[toms.length-1];if(o&&o.t!==LAS.mal)o.t.set(x,y,z)},tom(x,y,z,a,b,c){tomUt(V(x,y,z),V(a,b,c))},tomS(x,y,z){tomSyn(V(x,y,z))},
 dorr(i,m,f,l){dorrNat(i,m,f,l)},bro(){sprangBro()},strom(s){strombort(String(s))},
 bygg(ty,x,z,yw,id){byggUt(ty,x,z,yw,id)},minb(id){const m=mines.find(m=>m.id===id);if(m)minaBort(m)},
 tapp(k,x,y,z){tappVisa(k,x,y,z)},fas(n){setFas(clamp(n|0,1,4))},rad(t){radio(String(t))},rbsS(...a){lasRbs(a)},lbom(x,y,z){const p=V(x,y,z);boomFx(p,4);snd.boom(p,1)},
 fall(x,z){snd.faller(V(x,groundH(x,z),z))},feed(t,me0){feed(String(t),me0===CO.nr)},txt(t){note(String(t),2800);snd.radio()},not(t){note(String(t),1500)},tr(k){hitM(!!k)},sag(t){note(String(t),3500);snd.beep()},
 vag(){},klart(w){statVag(w|0);fyllForrad();note('Våg '+w+' avvärjd. Förbered nästa, förrådet är påfyllt',4500);snd.radio()},
 nytt(){fyllForrad();faserNytt();$('dead').textContent='Du stupade';$('dead').hidden=!P.dead},fallit(){$('dead').textContent='Stockholm har fallit';$('dead').hidden=false},
 pvN(...a){pvVisa(...a)},pvB(id){pvBort(id)},pvGe(ty,w,m,r){if(!P.dead)pvFa(ty,w,m,r)},pvS(st){if(st&&Array.isArray(st.P))pvTaLage(st)},pvL(x,z,w){if(ARS[w])pvLada(x,z,w)},pvRond(){pvRond()},pin(nr,x,y,z,f){pinVisa(nr,x,y,z,f)},pvDu(n,nr,v,d){pvDu(String(n),+nr||0,String(v||''),+d||0)},
 sar(z,aid,en,x,y,w,bt){if(!AMMO[aid]||!ZON[z])return;woundP(z,AMMO[aid],en,bt?{team:1}:null);hitFrom(V(x,y,w))},slag(d){if(!(MODE===3&&(PV.skydd>now||PV.fas==='slut')))hurt(d)}};
/* ── Händelser hos värden. Skada räknas alltid från värdens egna tabeller, aldrig från det som skickas. ── */
const PSKOTT={};for(const k of AIX){const w=ARS[k];if(w.dmg)PSKOTT[w.am]=Math.max(PSKOTT[w.am]||0,w.dmg)}
const mottagV={
 pin(p,x,y,z,f){if(now<(p.pinT||0))return;p.pinT=now+.25;pinVisa(p.nr,x,y,z,f);NET.ev('pin',p.nr,x,y,z,f?1:0)},
 pvTa(p,id){if(MODE===3)pvTag(p.nr,id)},pvKast(p,id,m,r,x,z){if(MODE!==3||!p.s||now<(p.kaT||0))return;p.kaT=now+.05;if(Math.hypot(p.s.pos.x-x,p.s.pos.z-z)<6&&Object.hasOwn(ARS,id)){CO.from=0;pvKast(id,m,r,x,z)}},
 namn(p,s){NAMN[p.nr]=rensaNamn(s);CO.from=0;NET.ev('namnL',Object.entries(NAMN))},
 sk(p,x,y,z,dx,dy,dz,ai){const A=AMMO[AID[ai]],dm=A&&PSKOTT[A.id],d=V(dx,dy,dz);if(!dm||!p.s||d.lengthSq()<.5)return;p.s.rk=1;p.s.ljT=now;lastShot=now;const o=V(x,y,z);fireBullet(o,d.normalize(),dm,p.s.tk?.body||p.s.body,p.s,A);const w=ARS[AIX[p.s.wep]];if(w?.snd&&!p.s.tk&&now-(p.ljT||0)>.03){p.ljT=now;gplay(w.snd,.9,{p:o,ref:12})}else if(p.s.tk)snd.far(o)},
 gr(p,x,y,z,a,b,c,f,fl){spawnNade(V(x,y,z),V(a,b,c).clampLength(0,32),clamp(f,.5,4),false,!!(fl&2)).by=p.s},
 rk(p,x,y,z,a,b,c,i){const w=ARS[AIX[i%100]],o=V(x,y,z);if(!w||w.t!=='raket'||!p.s||p.s.dead||now<(p.rkT||0))return;p.rkT=now+.3;spawnRk(o,V(a,b,c).clampLength(1,300),w,p.s,p.s.body,null,i/100|0);gplay(w.snd,1,{p:o,ref:16})},
 gl(p,x,y,z,a,b,c,ap){if(ap&&!p.s.tk)return;const o=V(x,y,z);spawnGl(o,V(a,b,c).clampLength(0,ap?260:66),!!ap,ap?p.s.tk.body:p.s.body,p.s);if(ap){snd.boom(o,1.1);p.s.tk.rec=1}},
 tomT(p,x,y,z){const o=toms.find(o=>o.av===p);if(o){o.t.set(x,y,z);NET.ev('tomT',x,y,z)}},tom(p,x,y,z,a,b,c){if(now<(p.tomT||0))return;p.tomT=now+15;tomUt(V(x,y,z),V(a,b,c));toms[toms.length-1].av=p},
 bom(p,x,y,z){CO.from=0;explode(V(x,y,z),4.6,270,{small:true,by:p.s})},
 ram(p,sid,pid,d){const o=delN(sid,pid);if(!o||!p.s.tk||o.pos.distanceTo(p.s.tk.pos)>9)return;CO.from=0;o.hp-=Math.min(d,400);if(o.hp<=0)fracture(o,p.s.tk.fwd.clone().multiplyScalar(4),null,1)},
 ramp(p,id){const o=propNr(id);if(!o||o.dead||!p.s.tk||V().copy(o.body.translation()).distanceTo(p.s.tk.pos)>9)return;CO.from=0;freeProp(o,p.s.tk.fwd.clone().multiplyScalar(600))},
 bygg(p,ty,x,z,yw){if(typeof ty!=='string'||!BYGG.some(b=>b.id===bTy(ty))||!byggOk(ty,x,z))return;CO.from=0;const id='b'+byggNr++;byggUt(ty,x,z,yw,id);NET.ev('bygg',ty,x,z,yw,id)},
 eld(p,x,z,ty){if(ty==='rok'){if(now<(p.rkT2||0))return;p.rkT2=now+20;archerRok(x,z);return}if(now<(p.eldT||0))return;p.eldT=now+ARCHER.vila*.5;archer(x,z,p.s);note('Medspelare begärde Archer-eld')},
 redo(){starta()},mdet(p,id){CO.from=0;detMinor(p.s.pos,id?String(id):null)},
 tapp(p,k,x,y,z){if(!Object.hasOwn(DELN,k))return;tappVisa(k,x,y,z);NET.ev('tapp',k,x,y,z)},
 rbs(p,a,k,mx,mz){CO.from=0;const w=p.s,vid=(x,z,r)=>w&&!w.dead&&Math.hypot(w.pos.x-x,w.pos.z-z)<r;if(a==='sk')rbsSkjut(w);else if(a==='ut'){if(RBS.vem===w){RBS.vem=null;RBS.h=w.yaw;rbsVisa()}}else if(a==='in'){if(!RBS.vem&&rbsKlar()&&vid(RBS.p.x,RBS.p.z,5)){RBS.vem=w;rbsVisa()}}else if(a==='tag'){if(RBS.lager>0&&vid(TGB.x,TGB.z,10)){RBS.lager--;rbsVisa()}}else if(a==='lag'){RBS.lager=Math.min(5,RBS.lager+1);rbsVisa()}else if(a==='m'&&Object.hasOwn(DELN,k)&&(k==='lav'?vid(+mx,+mz,9):vid(RBS.p.x,RBS.p.z,7)))rbsMont(k,+mx,+mz)},
 bil(p,a,id,f,s,b){CO.from=0;const c=cars.find(c=>c.nid===id);if(!c||c.dead||c.gone||!p.s||p.s.dead)return;if(a==='in'){if(!c.drv&&c.pos.distanceTo(p.s.pos)<7){slappBil(c);c.drv={nr:p.nr,f:0,s:0,b:0,t:now};c.body.wakeUp()}}else if(c.drv&&c.drv.nr===p.nr){if(a==='ut')c.drv=null;else{c.drv.f=clamp(+f||0,-1,1);c.drv.s=clamp(+s||0,-1,1);c.drv.b=b?1:0;c.drv.t=now;c.body.wakeUp()}}},
 ord(p,k,x,y,z){CO.from=0;if(p.s&&!p.s.dead&&k>=1&&k<=6)order(k|0,V(x,y,z),p.s)},
 dorr(p,i,m,f,l){const D=DORR[i];if(D&&p.s&&D.pc.pos.distanceTo(p.s.pos)<8)dorrNat(i,clamp(m,-dMax(D),dMax(D)),clamp(f,.3,12),l)},
 bro(p){if(Math.hypot(p.s.pos.x-TAND.g.position.x,p.s.pos.z-TAND.g.position.z)<5){CO.from=0;sprangBro()}}};
function lasRbs(a){if(a.length>8&&paKulle({x:+a[7],z:+a[8]}))flyttaRbs(+a[7],+a[8]);const L=a.map(v=>clamp(v|0,0,9));DELAR.forEach((k,i)=>RBS.del[k]=L[i]);RBS.rob=L[4];RBS.lager=L[5];RBS.vem=L[6]?L[6]===CO.nr?P:sols.find(s=>s.peer===L[6])||P:null;rbsVisa()}
function dorrNat(i,m,f,l){const D=DORR[i];if(!D)return;if(D.las&&!l)brytUpp(D);dorrTill(D,m,f,!!l)}
/* Läget från en ansluten: [x,y,z,yaw,pitch,huk,vapen,flaggor,vx,vz, vagn (-1 = ingen), vagnens läge …] */
function lagePeer(p,L){if(!Array.isArray(L)||!talOk(L)||L.length<11)return;const[x,y,z,yw,pt,cr,wp,f,vx,vz,ti]=L;let s=p.s;if(!s){s=p.s=dockaSoldat(0,x,z);if(!s)return;s.peer=p.nr;s.pos.set(x,y,z)}
 mal(s,clamp(x,-2040,2040),y,clamp(z,-2040,2040),vx,0,vz);s.vx=vx;s.vz=vz;s.my=yw;s.mp=clamp(pt,-1.5,1.5);s.mc=clamp(cr,0,1);s.aim=!!(f&2);vapenval(s,clamp(wp|0,0,AIX.length-1));const d=!!(f&16);if(d&&!s.dead){if(MODE===3)pvFall(p.nr,s);else feed(namnPa(p.nr)+' stupade');kropp(s)}s.dead=d?s.dead||now||1:0;
 const t=ti>=0&&tanks[ti]&&!tanks[ti].driver&&!tanks[ti].dead&&(!tanks[ti].peer||tanks[ti].peer===p.nr)?tanks[ti]:null;if(s.tk&&s.tk!==t){s.tk.peer=0;s.tk.frep=false;fjarrstyr(s.tk,false);s.tk=null}
 if(t){s.tk=t;t.peer=p.nr;fjarrstyr(t,true);mal(t,L[11],L[12],L[13],t.fwd.x*L[20],0,t.fwd.z*L[20]).q.set(L[14],L[15],L[16],L[17]).normalize();t.mty=L[18];t.mtp=L[19];t.ms=L[20];t.frep=!!L[21]}doltLage(s,f&4||d)}

/* ── Takten ── */
const packa=o=>{const L=o.q;o.q=[];return L};
NET.steg=dt=>{if(!NET.on)return;const t=performance.now();for(const s of sols)if(s.pup)stegSoldat(s,dt);
 if(NET.host){if(CO.dp.length){const L=CO.dp;CO.dp=[];for(const p of CO.peers)if(p.redo||p.redoQ)p.q.push(['dp',L])}
  if(t>CO.evT){CO.evT=t+33;for(const p of CO.peers)if(p.redo&&p.q.length)p.c.send({e:packa(p)})}
  if(t>CO.snapT){CO.snapT=t+50;let b=null;for(const p of[...CO.peers]){if(t-p.t>12000){tappa(p);continue}/* släpar någon efter hoppas lägesbilden över */if(p.redo&&(p.c.dataChannel?.bufferedAmount||0)<2e5)p.c.send({s:b||(b=lagesbild())})}}return}
 /* ansluten */
 for(const v of veh0.values()){if(!v.m||v.gone)continue;if(!v.dead||v.ty==='bat'){folj(v.pos,v.m,dt,10);v.y=v.pos.y}const k=1-Math.exp(-10*dt);v.h+=wrap(v.mh-v.h)*k;v.lu=lerp(v.lu||0,v.mlu,k);v.ro=lerp(v.ro||0,v.mro,k);v.ta+=wrap(v.mta-v.ta)*k;v.tp=lerp(v.tp,v.mtp,k);v.q.setFromEuler(EUL.set(-v.lu,v.h,v.ro,'YXZ'));v.body.setNextKinematicTranslation(v.pos);v.body.setNextKinematicRotation(v.q);if(!v.dead)v.sync(dt)}
 for(const d of dron0.values()){folj(d.pos,d.m,dt);d.body.setNextKinematicTranslation(d.pos);d.sync()}
 for(const l of luft0.values()){if(l.gone||!l.m)continue;folj(l.pos,l.m,dt,16);const k=1-Math.exp(-12*dt);l.h+=wrap(l.mh-l.h)*k;l.lu=lerp(l.lu,l.mlu,k);l.ro=lerp(l.ro,l.mro,k);l.sync(dt);if(l.dead&&Math.random()<dt*40)fire(l.pos,1.6)}
 for(const c of cars0.values())if(c.pup&&c.m&&!c.dead){const p=folj(V().copy(c.body.translation()),c.m,dt,10),q0=new THREE.Quaternion().copy(c.body.rotation()).slerp(c.m.q,1-Math.exp(-10*dt));c.body.setNextKinematicTranslation(p);c.body.setNextKinematicRotation(q0);c.wr=(c.wr||0)+Math.hypot(c.m.v.x,c.m.v.z)*dt/WR}
 for(let k=0;k<50&&CO.dpQ.length;k++){const[a,b,c]=CO.dpQ.shift(),p=delN(a,b);if(p)delBort(p,k<28?c:2)}
 if(now>(CO.kt||0)){CO.kt=now+.25;ko.length=CO.ko;krigText(CO.foes)}
 if(CO.redo&&t>CO.snapT){CO.snapT=t+50;const L=[...egenLage(),P.vel.x,P.vel.z,P.tank?tanks.indexOf(P.tank):-1],k=P.tank;if(k&&k.kind!=='car'){const p=k.body.translation(),r=k.body.rotation();L.push(p.x,p.y,p.z,r.x,r.y,r.z,r.w,k.ty,k.tp,k.spd,keys.KeyR?1:0)}CO.conn.send({l:L.map(v=>Math.round(v*1e4)/1e4),e:packa(CO)});if(t-CO.t>12000)brutet('Kontakten med värden bröts')}};
/* En flik i bakgrunden, eller ett skymt fönster, får inga bilder ritade. Då driver en arbetartråd spelet, så att medspelarna inte fryser. */
function bakgrund(){if(CO.w)return;CO.w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));let l=performance.now(),a=0;CO.w.onmessage=()=>{const t=performance.now(),d=Math.min(.1,(t-l)/1000);l=t;if(!NET.on||!document.hidden&&t-last<300)return;a+=d;let n=0;while(a>=1/60&&n++<3){physics(1/60);a-=1/60}if(a>.1)a=0;syncDyn(d);if(ps.length)stepP(d)}}

/* ── Uppkoppling ── */
const cSt=t=>$('cSt').textContent=t,kod=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',b=crypto.getRandomValues(new Uint32Array(7));return[...b].map(v=>A[v%A.length]).join('')};
const cFel=e=>({'peer-unavailable':'Hittar inget rum med den koden. Kontrollera koden och att värden har spelet öppet.','network':'Ingen kontakt med anslutningstjänsten. Kontrollera nätet, eller spela via '+WEBB,'server-error':'Anslutningstjänsten svarar inte just nu. Försök igen om en stund.','browser-incompatible':'Webbläsaren saknar stöd för WebRTC.'}[e?.type]||'Anslutningen misslyckades. Försök igen.');
async function nyPeer(id){const{Peer}=await import('peerjs');return new Promise((ok,nej)=>{const p=id?new Peer(id):new Peer();p.on('open',()=>ok(p));p.on('error',nej)})}
const cLas=b=>{for(const k of['cSkapa','cGa'])$(k).disabled=b;for(const e of $('cForm').elements)e.disabled=b};
async function skapaMatch(){if(NET.on)return;if(camp.on){cSt('Man kan inte spela ihop i Erövring. Tryck Bygg upp staden igen först.');return}cLas(true);$('cForm').hidden=true;cSt('Skapar rummet …');try{let id=kod(),p;try{p=await nyPeer(CO.pre+id)}catch(e){if(e?.type!=='unavailable-id')throw e;id=kod();p=await nyPeer(CO.pre+id)}
  CO.peer=p;NET.host=NET.on=true;slow=false;if(MODE!==3)setMode(1);$('m0').parentNode.hidden=true;pvMeny();pvRad.hidden=MODE!==3||PV.on;$('cId').value=id;/* länken går till sidan där spelet ligger öppet för alla */$('cUrl').value=(/^https?:/.test(location.protocol)&&!/claude|anthropic/.test(location.hostname)?location.href.replace(/[#?].*$/,''):WEBB)+'#match='+id;$('cKod').hidden=false;antal();bakgrund();p.on('connection',nyGast);/* tappad kontakt med tjänsten påverkar inte dem som redan är med */p.on('disconnected',()=>{if(!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch{}},3000)})}catch(e){cLas(false);cSt(cFel(e))}}
function antal(){const n=CO.peers.filter(p=>p.redo).length;cSt(n?n+(n===1?' medspelare ansluten.':' medspelare anslutna.')+' Tryck Spela.':'Skicka länken eller koden till dina vänner. Länken öppnar spelet och ansluter direkt. Du kan börja spela medan du väntar.')}
function nyGast(c){const neka=o=>{c.send({nej:o});setTimeout(()=>c.close(),800)};c.on('open',()=>{const m=c.metadata||{};if(m.v!==CO.v)return neka({fel:'Ni har olika versioner av spelet. Hämta senaste versionen båda två.'});if(m.fp!==COFP)return neka(m.qi!==qi?{qi}:{fel:'Ni har olika versioner av spelet. Hämta senaste versionen båda två.'});if(CO.peers.length>=CO.max)return neka({fel:'Rummet är fullt.'});
  let nr=2;while(CO.peers.some(p=>p.nr===nr))nr++;const p={nr,c,q:[],redo:false,t:performance.now(),s:null};CO.peers.push(p);NAMN[1]=egetNamn();NAMN[nr]=rensaNamn(m.namn);
  c.on('data',d=>{p.t=performance.now();if(!d||typeof d!=='object')return;if(d.redo&&!p.redo){p.redo=true;feed(namnPa(nr)+' har anslutit',true);note(namnPa(nr)+' har anslutit');NET.ev('namnL',Object.entries(NAMN));antal();return}if(!p.redo)return;if(d.l)lagePeer(p,d.l);if(Array.isArray(d.e)&&p.s)for(const e of d.e.slice(0,200)){if(!Array.isArray(e)||!Object.hasOwn(mottagV,e[0])||!talOk(e))continue;CO.from=nr;try{mottagV[e[0]](p,...e.slice(1))}catch(x){console.warn('co-op',e[0],x)}CO.from=0}});
  const bort=()=>tappa(p);c.on('close',bort);c.on('error',bort);
  /* från och med nu samlas händelser i kön, så att inget faller mellan stolarna medan gästen bygger upp staden */
  c.send({in:{vad:VAD,pv:MODE===3?pvGast(nr):null,nr,qi,namn:Object.entries(NAMN),fas:FS.n,tapp:TAPP,rbs:[...DELAR.map(k=>RBS.del[k]),RBS.rob,RBS.lager,RBS.vem===P?1:RBS.vem?.peer||0,RBS.p.x,RBS.p.z],hist:{...HIST,dorr:DORR.filter(D=>D.mal||D.las!==D.las0).map(D=>[D.i,D.mal,D.las?1:0])},krig:warMode}});p.redoQ=true})}
function tappa(p){for(const c of cars)if(c.drv&&c.drv.nr===p.nr)c.drv=null;if(p.s&&RBS.vem===p.s)RBS.vem=null;if(p.s&&ORD.vem===p.s)ORD.vem=null;const i=CO.peers.indexOf(p);if(i<0)return;CO.peers.splice(i,1);const s=p.s;if(s){if(s.tk){s.tk.peer=0;s.tk.frep=false;fjarrstyr(s.tk,false)}bortSoldat(s)}pvUt(p.nr);try{p.c.close()}catch{}if(p.redo){feed(namnPa(p.nr)+' lämnade');note(namnPa(p.nr)+' lämnade')}antal()}
async function gaMed(txt){if(NET.on)return;const id=String(txt).toUpperCase().replace(/^.*MATCH=/,'').replace(/[^A-Z0-9]/g,'');if(id.length!==7){cSt('Koden ska ha sju tecken.');return}
 /* staden måste vara orörd, annars börjar vi om från grunden och ansluter efter omladdningen */
 if(!orord())return omstart(id);cLas(true);cSt('Ansluter …');try{const p=CO.peer=await nyPeer(),c=CO.conn=p.connect(CO.pre+id,{reliable:true,metadata:{v:CO.v,fp:COFP,qi,namn:egetNamn()}});const tid=setTimeout(()=>fel(null,'Värden svarar inte. Ibland stoppar ett nätverk direkta anslutningar, prova ett annat nät.'),20000),fel=(e,t)=>{clearTimeout(tid);if(NET.cli)return;CO.conn=null;p.destroy();cLas(false);cSt(t||cFel(e))};
  p.on('error',e=>fel(e));c.on('error',e=>fel(e));c.on('close',()=>NET.cli?brutet('Värden stängde rummet'):0);
  c.on('data',d=>{CO.t=performance.now();if(d.nej){if(Number.isInteger(d.nej.qi)&&!/omg=1/.test(location.hash)){store.set('grusby-q',clamp(d.nej.qi,0,2));return omstart(id,'&omg=1')}return fel(null,String(d.nej.fel||'Ni har olika versioner av spelet.'))}
   if(d.in){clearTimeout(tid);if(!orord())return omstart(id);anslut(d.in);return}if(!NET.cli)return;CO.tyst=true;if(d.e)for(const e of d.e)if(Object.hasOwn(mottag,e[0])){try{mottag[e[0]](...e.slice(1))}catch(x){console.warn('co-op',e[0],x)}NET.app=false}if(d.s)lasBild(d.s);CO.tyst=false})}catch(e){cLas(false);cSt(cFel(e))}}
function omstart(id,x=''){location.hash='match='+id+x;location.reload()}
/* Ansluten: rensa det egna kriget och bygg upp värdens läge */
function anslut(d){NET.cli=NET.on=true;CO.nr=d.nr;mottag.namnL(d.namn);CO.q=[];CO.t=performance.now();slow=false;setMode(d.krig?1:0);if(VADN[d.vad])setVader(d.vad,true);if(d.pv)pvAnslut(d.pv);for(const s of[...sols])bortSoldat(s);for(const v of[...vehs])v.remove();for(const v of[...drones])v.bort();for(const c of[...cars])c.remove();for(const m of[...mines])minaBort(m);ko.length=0;
 for(const t of tanks){fjarrstyr(t,true);for(let i=0;i<t.body.numColliders();i++)t.body.collider(i).setCollisionGroups((8<<16)|0xffff)}
 const h=d.hist;CO.tyst=true;for(const b of h.bygg)byggUt(...b);for(let i=0;i<h.krat.length;i+=4)crater(V(h.krat[i],0,h.krat[i+1]),h.krat[i+2],h.krat[i+3]);
 for(const i of h.sh||[])mottag.sh(i);for(let i=0;i<h.dead.length;i+=2){const p=delN(h.dead[i],h.dead[i+1]);if(p){NET.app=true;if(detach(p))p.pool.del(p.id);NET.app=false}}
 if(h.bro)sprangBro(true);for(const i of h.rh||[])mottag.rh(i);for(const a of h.rl||[])mottag.rl(...a);for(const s of h.strom||[])strombort(String(s),true);for(const[i,a,l]of h.dorr||[]){const D=DORR[i];if(D){D.a=D.mal=a;D.las=!!l;dorrPose(D)}}for(const id of h.pd){const o=propNr(id);if(o)killProp(o)}for(const id of h.pf){const o=propNr(id);if(o&&!o.dead&&o.fixed){NET.app=true;freeProp(o);NET.app=false}}CO.tyst=false;
 for(const l of[...luft])l.bort();FS.n=clamp(d.fas|0,1,4);if(Array.isArray(d.rbs))lasRbs(d.rbs);for(const k in d.tapp||{})tappVisa(k,...d.tapp[k]);
 bakgrund();$('cForm').hidden=true;cSt('Ansluten som spelare '+d.nr+'. Tryck Spela.');history.replaceState(null,'',location.pathname+location.search);CO.redo=true;CO.conn.send({redo:1})}
function brutet(t){if(!NET.cli||CO.slut)return;CO.slut=true;CO.redo=false;NET.on=false;try{CO.peer.destroy()}catch{}document.exitPointerLock?.();pause();$('play').disabled=true;cSt(t+'. Tryck Bygg upp staden igen för att börja om.')}
$('cSkapa').onclick=skapaMatch;$('cGa').onclick=()=>{$('cForm').hidden=!$('cForm').hidden;if(!$('cForm').hidden)$('cIn').focus()};$('cForm').onsubmit=e=>{e.preventDefault();gaMed($('cIn').value)};
const kopiera=(b,f,e)=>$(b).onclick=async()=>{const t=$(b).textContent;try{await navigator.clipboard.writeText(f());$(b).textContent='Kopierad'}catch{$(e).select();$(b).textContent='Tryck Cmd/Ctrl+C'}setTimeout(()=>$(b).textContent=t,1800)};
kopiera('cKopia',()=>$('cId').value,'cId');kopiera('cLank',()=>$('cUrl').value,'cUrl');
addEventListener('pagehide',()=>{try{CO.peer?.destroy()}catch{}});
/* Namn över medspelarna */
const vanE=new Map();NET.hud=()=>{for(const[s,e]of vanE)if(!sols.includes(s)){e.remove();vanE.delete(s)}for(const s of sols){if(!s.peer)continue;let e=vanE.get(s);if(!e){e=document.createElement('span');$('van').append(e);vanE.set(s,e)}{const nm=namnPa(s.peer);if(e.textContent!==nm)e.textContent=nm}mkV.set(s.pos.x,s.pos.y+(s.dold&&!s.dead?3.4:2.15),s.pos.z).project(camera);const syn=!s.dead&&mkV.z<1&&Math.abs(mkV.x)<1&&Math.abs(mkV.y)<1&&!kartaPa&&(MODE!==3||pvNamnSyns(s));e.style.display=syn?'':'none';if(syn)e.style.transform=`translate(${(mkV.x*.5+.5)*innerWidth}px,${(-mkV.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`}};
Object.assign(window.__g,{LAS,lasSikte,jets,hurt,FSP,sprang,TUNG,dyns,PO,ARS,AIX,wg,shells,shootGun,shootRk,throwNade,HUSU,CO,NET,HIST,COFP,skapaMatch,gaMed,lagesbild,sol0,veh0,cars0,structs});
{const m=/match=([A-Za-z0-9]+)/.exec(location.hash);if(m){$('cForm').hidden=false;$('cIn').value=m[1].toUpperCase();gaMed(m[1])}}
