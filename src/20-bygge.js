/* ───────────── Förberedelser: sandsäckar, stridsvagnshinder, minor och Archer på kartan ───────────── */
/* tr: vilka sätt minan kan lösas ut på. U byter i byggläget */
const BYGG=[{id:'sand',namn:'Sandsäckar',max:8},{id:'hog',namn:'Igelkott',max:6},
 {id:'tm6',namn:'Stridsvagnsmina 6',max:6,tr:['tryck','det'],info:'Utlöses när ett tungt fordon kör över den. Slår sönder banden och bottenplåten.'},
 {id:'fm14',namn:'Fordonsmina 14',max:4,tr:['magnet','det'],info:'Känner fordonets magnetfält och vibrationer. Räcker att vagnen passerar över, verkan rakt upp genom botten.'},
 {id:'fm13',namn:'Fordonsmina 13',max:3,tr:['ir','det'],info:'Står vid vägkanten och skjuter vågrätt. Rikta den tvärs över vägen, verkar på 45 meter.'},
 {id:'fl21',namn:'Försvarsladdning 21',max:6,tr:['trad','det'],info:'Riktad splitterladdning mot trupp, 60 graders kägla och 50 meter. Snubbeltråd eller detonator. Ställ dig inte bakom.'},
 {id:'tmi',namn:'Truppmina',max:6,tr:['tryck','det'],info:'Liten trampmina mot fotsoldater.'}];
const TRN={tryck:'Tryck',magnet:'Magnet',ir:'IR-stråle',trad:'Snubbeltråd',det:'Detonator'},bygM={},bTy=t=>String(t).split(':')[0],bTr=t=>String(t).split(':')[1]||BYGG.find(b=>b.id===t)?.tr?.[0];
const forrad=Object.fromEntries(BYGG.map(b=>[b.id,b.max])),mines=[];let byggPa=false,byggV=0,byggNr=1,kartaPa=false,eldKvar=3,eldT=0;
const bygMax=b=>Math.round(b.max*(P.klass==='farb'&&b.tr?1.5:1)),byggN=id=>BYGG.reduce((a,b)=>a+(id?b.id===id:!!b.tr)*Math.max(0,bygMax(b)-forrad[b.id]),0);
const fyllForrad=()=>{for(const b of BYGG)forrad[b.id]=bygMax(b);eldKvar=P.klass==='signal'?6:3;RAD.n.fill(0);NPCM.n=10;byggH()};
const ghM=new THREE.MeshBasicMaterial({color:0x7dff9a,transparent:true,opacity:.4,depthWrite:false});
const minG=(()=>{const G=0x4a4f38,D=0x2d3024,tripod=[-1,0,1].map(a=>part(cyl(.009,.34,6),D,Math.sin(a*2.1)*.1,.14,Math.cos(a*2.1)*.1,Math.cos(a*2.1)*.5,0,-Math.sin(a*2.1)*.5));return{
 tm6:mergeGeometries([part(cyl(.17,.09,28),G,0,.05,0),part(cyl(.1,.03,22),D,0,.11,0),part(new THREE.TorusGeometry(.13,.012,6,26),D,0,.1,0,T),part(box(.1,.012,.03),0xb9a13a,.1,.1,0)]),
 fm14:mergeGeometries([part(cyl(.125,.12,8,.14),0x565b44,0,.07,0),part(cyl(.05,.05,18),D,0,.15,0),part(cyl(.006,.3,6),D,.09,.27,0),part(cyl(.012,.03,10),0xb3372a,.09,.43,0),...[0,1,2,3].map(i=>part(box(.16,.012,.03).translate(.13,0,0),D,0,.03,0,0,i*T+.4))]),
 fm13:mergeGeometries([part(cyl(.1,.2,26),G,0,.33,0,Z),part(cyl(.092,.012,26),0xb07a3c,0,.33,-.1,Z),part(cyl(.104,.03,26),D,0,.33,.09,Z),part(box(.05,.06,.12),D,.11,.4,0),part(cyl(.018,.03,14),0x3a1a5a,.11,.4,-.07,Z),...tripod]),
 fl21:mergeGeometries([...[-2,-1,0,1,2].map(i=>part(box(.052,.12,.035),0x55603a,i*.048,.17,Math.abs(i)**2*.006,0,-i*.14)),part(box(.05,.02,.02),D,0,.24,0),...[-1,1].flatMap(e=>[part(cyl(.005,.15,6),D,e*.08,.06,-.03,.45),part(cyl(.005,.15,6),D,e*.08,.06,.05,-.45)])]),
 tmi:mergeGeometries([part(cyl(.055,.05,18),0x5a5038,0,.03,0),part(cyl(.022,.02,12),D,0,.065,0)])}})(),tradG=mergeGeometries([part(cyl(.0025,6,4),0x8d8f88,0,.16,-3.1,Z),part(cyl(.008,.3,6),0x2d3024,0,.13,-6.1)]);
const spok={sand:new THREE.Mesh(new THREE.BoxGeometry(3.4,.8,.4).translate(0,.45,0),ghM),hog:new THREE.Mesh(hogG,ghM),...Object.fromEntries(Object.keys(minG).map(k=>[k,new THREE.Mesh(minG[k],ghM)]))};for(const k in spok){spok[k].visible=false;scene.add(spok[k])}
/* fri plats? inte i hus, vatten eller i ett annat hinder */
function byggOk(ty,x,z){ty=bTy(ty);if(Math.abs(x)>GH-10||z<10-GH||z>490||groundH(x,z)<WATER+.15||inHouse(x,z,ty==='sand'?.4:0))return false;if(ty==='sand'||ty==='hog')for(const o of objs)if(o.hind&&!o.dead&&Math.hypot(o.pos.x-x,o.pos.z-z)<1.1)return false;return true}
/* Själva bygget, samma för värden och de anslutna */
function byggUt(ty,x,z,yaw,id){if(ty==='sand'){const H=bags(x,z,6,yaw,4,.12);H.fort=H.still=true;H.nid=id}else if(ty==='hog'){const o=hedgehog(x,z,yaw);o.nid=id;o.fort=true}else{const tr=bTr(ty);ty=bTy(ty);if(!minG[ty])return;const g=mesh(minG[ty],M.matte);g.position.set(x,golvH(x,z)+.01,z);g.rotation.y=yaw||0;if(tr==='trad')g.add(mesh(tradG,M.matte));scene.add(g);mines.push({ty,tr,g,yaw:yaw||0,pos:g.position,id,arm:now+2.5})}snd.thud(V(x,groundH(x,z),z),.5)}
function bygg(){const B=BYGG[byggV],ty=B.id,p=byggP;if(!p)return;if(!forrad[ty]){note('Slut på '+BYGG[byggV].namn.toLowerCase()+'. Förrådet fylls på mellan vågorna.');snd.click();return}if(!byggOk(ty,p.x,p.z)){note('Det går inte att bygga där');snd.click();return}if(warMode)forrad[ty]--;byggH();const a=[B.tr?ty+':'+(bygM[ty]||B.tr[0]):ty,+p.x.toFixed(2),+p.z.toFixed(2),+byggY.toFixed(2)];if(NET.cli)NET.ev('bygg',...a);else{const id='b'+byggNr++;byggUt(...a,id);NET.ev('bygg',...a,id)}}
let byggP=null,byggY=0,byggR=0;
function setBygg(b){byggPa=b&&MODE!==3&&!P.dead&&!P.tank&&!P.lad&&!P.man;if(byggPa)setKarta(false);else for(const k in spok)spok[k].visible=false;$('bygg').hidden=!byggPa;byggH()}
function byggH(){const B=BYGG[byggV];$('bygg').innerHTML=BYGG.map((b,i)=>`<span class="${i===byggV?'on':''}">${i+1} ${b.namn} <b>${forrad[b.id]}</b></span>`).join('')+`<em>${B.tr?'Utlösning: '+TRN[bygM[B.id]||B.tr[0]]+'. U: byt. ':''}Klicka: placera. Q: vrid. N: spräng. X: klar</em>`}
function bytUtl(){const B=BYGG[byggV];if(!B.tr)return;const n=B.tr.indexOf(bygM[B.id]||B.tr[0]);bygM[B.id]=B.tr[(n+1)%B.tr.length];snd.click(0,1900);byggH()}
/* siktpunkten på marken, högst sju meter bort */
function siktMark(){const d=aimDir(),o=camEye();for(let t=1;t<12;t+=.15){const x=o.x+d.x*t,z=o.z+d.z*t,h=Math.hypot(x-o.x,z-o.z);if(h>7||o.y+d.y*t<groundH(x,z))return V(x,groundH(x,z),z)}const h=Math.hypot(d.x,d.z)||1;return V(o.x+d.x/h*4,0,o.z+d.z/h*4)}
function minaBort(m){const i=mines.indexOf(m);if(i<0)return false;mines.splice(i,1);scene.remove(m.g);return true}
const minD=m=>V(-Math.sin(m.yaw),0,-Math.cos(m.yaw));
/* varje sort verkar på sitt eget sätt */
function utlos(m,v){if(!minaBort(m))return;NET.ev('minb',m.id);const p=m.pos.clone().add(V(0,.2,0)),f=minD(m);
 if(m.ty==='tm6'){if(v)v.hurt(62+R(0,40),P);explode(p,3.8,200,{mina:1,by:P,ex:v?.body})}
 else if(m.ty==='fm14'){if(v)v.hurt(95+R(0,30),P);for(let i=0;i<10;i++)puff({p:p.clone().add(V(0,i*.28,0)),s0:.4,s1:.2,l:.13,c:[14,8,3],a:1,add:1});explode(p,3,170,{mina:1,by:P,ex:v?.body})}
 else if(m.ty==='fm13'){/* en projektil rakt fram ur tratten */const d=v?v.pos.clone().add(V(0,1,0)).sub(p).normalize():f,h=cast(p.clone().addScaledVector(d,.6),d,50,null),L=h?h.timeOfImpact+.6:50,q=p.clone().addScaledVector(d,L),o=h&&colMap.get(h.collider?.handle);for(let i=0;i<14;i++)puff({p:p.clone().lerp(q,i/14),s0:.3,s1:.1,l:.1,c:[14,9,3],a:1,add:1});explode(p,1.8,70,{mina:1,by:P,small:true});if(v&&(!o||o===v||o.kind==='veh'))v.hurt(88+R(0,30),P);else if(o?.strikeAt)o.strikeAt(q,V().copy(h.normal),d,300,P);explode(q,2.2,150,{mina:1,by:P,small:true,ex:v?.body})}
 else if(m.ty==='fl21'){const n=[];for(const s of[...sols]){if(s.dead||s.ride)continue;const e=s.pos.clone().add(V(0,.9,0)).sub(p),D=e.length();if(D>52)continue;const k=e.dot(f)/D;if(k<.86&&D>2.5)continue;if(D>2&&!clearLine(p.clone().add(V(0,.3,0)),s.eye(),null,s))continue;n.push([s,D,e])}for(const[s,D,e]of n)s.hurt(300*(1-D/62),e.normalize().multiplyScalar(8).add(V(0,2,0)),P);{const e=camEye().sub(p),D=e.length();if(!P.dead&&!P.tank&&(D<2.6||D<45&&e.dot(f)/D>.86&&clearLine(p.clone().add(V(0,.3,0)),camEye(),null,pObj)))hurt(160*(1-D/50))}
  for(let i=0;i<34;i++){const d=f.clone().applyAxisAngle(YAW,R(-.52,.52)).add(V(0,R(-.02,.12),0)).normalize();fireBullet(p.clone().addScaledVector(d,.3),d,10,null,P,AMMO.splitter);if(i<16)puff({p,v:d.multiplyScalar(R(10,34)),s0:.3,s1:R(1.5,2.6),l:R(.8,1.6),c:[.42,.38,.32],a:.5,dr:3})}explode(p,2.2,70,{mina:1,by:P,small:true})}
 else explode(p,1.9,80,{mina:1,by:P,small:true,sol:1.6})}
/* den mina spelaren tittar på, högst 60 meter bort */
function minSikt(){const d=aimDir(),o=camEye();let b=null,bs=.985;for(const m of mines){const v=m.pos.clone().add(V(0,.15,0)).sub(o),L=v.length();if(L>60)continue;const k=v.dot(d)/L,g=L<4?.95:.985;if(k>g&&k>bs-(L<4?.03:0)){bs=k;b=m}}return b}
/* en smäll i närheten tar med sig minorna runt omkring. Vanliga kulor gör det inte */
function minSmall(p,r,mina){if(NET.cli)return;for(const m of mines){const D=m.pos.distanceTo(p),L=Math.max(mina?4.8:2.2,r*.95);if(D>L||m.ko)continue;m.ko=true;todo.push({t:now+.03+D*.02+R(0,.05),f:()=>utlos(m,minFord(m,2.6))})}}
const minFord=(m,r)=>vehs.find(v=>v.aktiv&&v.team&&Math.hypot(v.pos.x-m.pos.x,v.pos.z-m.pos.z)<r);
/* spelarna löser ut sina egna minor precis som fienden gör, men först när de har gått därifrån en gång */
const egnaFot=()=>[...(P.dead||P.tank?[]:[P]),...sols.filter(s=>s.pup&&s.peer&&!s.dead&&!s.tk)],egnaVagn=()=>tanks.filter(t=>!t.dead&&(t===P.tank||t.peer||Math.abs(t.spd||0)>.5));
/* detonatorn: alla minor som står på detonator, närmast först. Även N */
function detMinor(c=P.pos,id){if(NET.cli){const m=minSikt();NET.ev('mdet',m?m.id:'');snd.beep();return mines.length}const m0=id===undefined?minSikt():id&&mines.find(m=>m.id===id);const L=m0?[m0]:mines.filter(m=>!m.npc&&now>m.arm&&m.pos.distanceTo(c)<300).sort((a,b)=>a.pos.distanceTo(c)-b.pos.distanceTo(c));L.forEach((m,i)=>todo.push({t:now+.15+i*.12,f:()=>utlos(m,minFord(m,2.6))}));return L.length}
addEventListener('keydown',e=>{if(!play||e.repeat||P.dead)return;if(e.code==='KeyU'&&byggPa)bytUtl();if(e.code==='KeyN'){snd.beep();if(!detMinor())note('Inga egna minor inom 300 meter')}});
function stepBygg(){if(byggPa){if(P.dead||P.tank)setBygg(false);else{byggP=siktMark();byggY=P.yaw+byggR;const ty=BYGG[byggV].id;for(const k in spok)spok[k].visible=k===ty;const g=spok[ty];g.position.set(byggP.x,golvH(byggP.x,byggP.z)+(ty==='hog'?.72:.05),byggP.z);g.rotation.y=byggY;ghM.color.set(forrad[ty]&&byggOk(ty,byggP.x,byggP.z)?0x7dff9a:0xff5a45)}}
 if(NET.cli||!mines.length)return;const Vg=[...vehs.filter(v=>v.aktiv&&v.team),...egnaVagn()],Ft=[...sols.filter(s=>s.team&&!s.dead&&!s.ride),...egnaFot()];
 for(const m of[...mines]){if(now<m.arm||m.tr==='det')continue;m.pos.y=m.g.position.y=golvH(m.pos.x,m.pos.z)+.01;const f=minD(m),fram=o=>{const x=o.pos.x-m.pos.x,z=o.pos.z-m.pos.z;return[x*f.x+z*f.z,Math.abs(x*f.z-z*f.x),Math.hypot(x,z),Math.abs(o.pos.y-(o===P?.9:0)-m.pos.y)]};let t=null,nu=false;
  const tar=m.tr==='trad'||m.ty==='tmi'?Ft:Vg;for(const o of tar){if(o.ty==='bat')continue;const[a,b,L,h]=fram(o),in0=m.tr==='trad'?a>.4&&a<6.3&&b<.5&&h<1.2:m.tr==='ir'?a>1.5&&a<45&&b<1.3&&h<4:m.ty==='tmi'?L<1&&h<1:L<(m.tr==='magnet'?2.5:1.9)&&h<1.5;if(!in0)continue;const egen=o===P||o.peer||tanks.includes(o);if(egen){nu=true;if(!m.fri)continue}t=o;break}
  if(t)utlos(m,t===P||t.peer||!t.hurt||sols.includes(t)?null:t);else if(!nu)m.fri=true}}
/* ── Archer ── */
function archer(x,z,by=P){const f=ARCHER;for(let i=0;i<f.skott;i++){const a=R(0,6.28),r=f.spr*Math.sqrt(Math.random()),X=x+Math.cos(a)*r,Zz=z+Math.sin(a)*r,t=now+f.flyg+i*.75;todo.push({t:t-1.35,f(){const p=V(X,groundH(X,Zz),Zz);snd.faller(p);NET.ev('fall',X,Zz)}},{t,f(){const h=cast(V(X,90,Zz),V(0,-1,0),100,null);explode(V(X,(h?90-h.timeOfImpact:groundH(X,Zz))+.15,Zz),f.r,f.pow,{by})}})}for(let i=0;i<f.skott;i++)todo.push({t:now+.6+i*.75,f:()=>snd.far(V(P.pos.x-60,P.pos.y,P.pos.z-160))})}
function begarEld(x,z,tyst){if(MODE===3)return;if(eldT>now){note('Archer grupperar om, klar om '+Math.ceil(eldT-now)+' s');snd.click();return}if(warMode&&eldKvar<=0){note('Ingen eld kvar den här vågen');snd.click();return}if(Math.hypot(x-P.pos.x,z-P.pos.z)<16){note('För nära dig själv');snd.click();return}eldKvar--;eldT=now+ARCHER.vila*(P.klass==='signal'?.55:1);if(!tyst){snd.radio();note('Archer: eld kommer, '+ARCHER.flyg.toFixed(0)+' sekunder',3000)}if(NET.cli)NET.ev('eld',x,z);else archer(x,z,P);setKarta(false)}
