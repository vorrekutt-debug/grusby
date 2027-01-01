/* ───────────── Radar och händelser ─────────────
   Var femte sekund blinkar fiendernas läge till på minikartan och radiokartan. Punkten visar var de var då, inte var de är nu.
   I flerspelarläge, och alltid spelare mot spelare, drar värden igång något var tredje halvminut: eldöverfall, drönare, vapenregn, patruller, stridsvagn. */
const RDR={t:0,L:[]};
const rdFi=s=>MODE===3?s.team||s.peer&&!pvVan(s):s.team;
function stepRadar(){if(!play||P.dead)return;if(MODE!==3&&!warMode&&!NET.on)return;if(now-RDR.t<5)return;RDR.t=now;RDR.L=[...sols,...vehs,...(MODE===2?tanks.filter(t=>t.foe):[])].filter(s=>!s.dead&&!s.gone&&(rdFi(s)||s.foe)).map(s=>[s.pos.x,s.pos.z,s.eye?0:1]);if(MODE===3&&RDR.L.length&&!kartaPa)tone(.05,1500,1500,.012,'sine')}
const rdK=()=>clamp(1-(now-RDR.t)/5,0,1);
function radarMini(c){if(MODE!==3)return;const k=rdK();if(!RDR.t||k<=0)return;const a=(now-RDR.t)*70;if(a<62){c.strokeStyle=`rgba(255,90,70,${.5*(1-a/62)})`;c.lineWidth=1;c.beginPath();c.arc(P.pos.x,P.pos.z,a,0,7);c.stroke()}c.fillStyle=`rgba(255,42,26,${.25+.75*k})`;for(const[x,z]of RDR.L){c.beginPath();c.arc(x,z,1.7,0,7);c.fill()}
 for(const h of HVL){c.strokeStyle='#ffb020';c.lineWidth=1;c.beginPath();c.arc(h.x,h.z,h.r,0,7);c.stroke()}}
function radarKarta(c){const k=rdK(),f=KS/(2*KR);if(RDR.t)for(const[x,z,v]of RDR.L){const X=kpx(x),Y=kpz(z);c.globalAlpha=.3+.7*k;c.fillStyle='#ff2a1a';c.strokeStyle='#fff';c.lineWidth=1;if(v){c.fillRect(X-6,Y-4,12,8);c.strokeRect(X-6,Y-4,12,8)}else{c.beginPath();c.arc(X,Y,3.6,0,7);c.fill();c.stroke()}if(k>.8){c.globalAlpha=(k-.8)*5;c.strokeStyle='#ff2a1a';c.lineWidth=1.5;c.beginPath();c.arc(X,Y,4+(1-k)*60,0,7);c.stroke()}c.globalAlpha=1}
 for(const h of HVL){c.strokeStyle='#ffb020';c.fillStyle='#ffb02033';c.lineWidth=2;c.beginPath();c.arc(kpx(h.x),kpz(h.z),Math.max(5,h.r*f),0,7);c.fill();c.stroke();kText(c,h.n,kpx(h.x),kpz(h.z)-Math.max(5,h.r*f)-9,'700 11px Overpass,Arial')}}
/* ── Märken för händelser ── en ring på marken, på kartorna och i siktet */
const HVL=[],hvG=new THREE.RingGeometry(.93,1,56).rotateX(-T),hvM=new THREE.MeshBasicMaterial({color:new THREE.Color(5,1.1,.2),transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}),hvE=Array.from({length:3},()=>{const e=hudE('hv','<b></b><small></small>');e.id='';e.className='pin hv';return e});
function hvMark(n,x,z,r,s){const m=new THREE.Mesh(hvG,hvM);m.position.set(x,golvH(x,z)+.25,z);m.scale.set(r,1,r);scene.add(m);HVL.push({n,x,z,r,t:now+s,m});if(HVL.length>3)hvBort(HVL[0]);note(n,3200);snd.radio()}
function hvBort(h){scene.remove(h.m);HVL.splice(HVL.indexOf(h),1)}
function hvVisa(){hvE.forEach((e,i)=>{const h=HVL[i];if(!h||kartaPa){if(!e.hidden)e.hidden=true;return}mkV.set(h.x,h.m.position.y+2.5,h.z).project(camera);const s=mkV.z<1&&Math.abs(mkV.x)<1.02&&Math.abs(mkV.y)<1.02;e.hidden=!s;if(s){e.style.transform=`translate(${(mkV.x*.5+.5)*innerWidth}px,${(-mkV.y*.5+.5)*innerHeight}px)`;const t=h.n+'  '+Math.round(Math.hypot(h.x-P.pos.x,h.z-P.pos.z))+' m';if(e.lastChild.textContent!==t)e.lastChild.textContent=t}})}
/* ── Händelser hos värden ── */
let hvT=0,hvF='';const alla=t=>{note(t,3200);snd.radio();NET.ev('txt',t)},hvUt=(n,x,z,r,s)=>{NET.ev('mark',n,x,z,r,s);hvMark(n,x,z,r,s)};
const hvSp=()=>[...(P.dead||!play?[]:[P]),...sols.filter(s=>s.pup&&s.peer&&!s.dead)],hvNara=(a,b)=>{const p=valj(hvSp())?.pos||P.pos;for(let i=0;i<30;i++){const v=R(0,6.28),r=R(a,b),x=p.x+Math.cos(v)*r,z=p.z+Math.sin(v)*r;if(MODE===3?pvInne(x,z,-4):groundH(x,z)>WATER+.2&&Math.abs(x)<GH-10&&z>-GH+10&&z<480){const f=freeAt(x,z);return f}}return freeAt(p.x+20,p.z)};
const HAND={
 eld(){const[x,z]=hvNara(0,26);hvUt('Artilleri om 8 sekunder',x,z,13,13);for(let i=0;i<9;i++){const a=R(0,6.28),r=12*Math.sqrt(Math.random()),X=x+Math.cos(a)*r,Z0=z+Math.sin(a)*r,t=now+8+i*.45;todo.push({t:t-1.3,f(){snd.faller(V(X,groundH(X,Z0),Z0));NET.ev('fall',X,Z0)}},{t,f(){const h=cast(V(X,90,Z0),V(0,-1,0),100,null);explode(V(X,(h?90-h.timeOfImpact:groundH(X,Z0))+.15,Z0),5.5,210,{by:null})}})}},
 fpv(){const n=Math.min(4,1+hvSp().length);alla('FPV-drönare på väg in. Skjut ner dem eller ta skydd');for(let i=0;i<n;i++)todo.push({t:now+2+i*2.5,f(){const[x,z]=hvNara(40,70);new Dron('fpv',x,z)}})},
 regn(){if(MODE!==3||PV.stg)return HAND.eld();alla('Vapenregn över zonen');for(let i=0;i<6;i++){const q0=valj(PV.plats.filter(p=>pvInne(p[0],p[1],-6)));if(!q0)break;const[x,z]=q0,sp=i%3;todo.push({t:now+1+i*.7,f(){fallLada(x,z,()=>{if(!PV.on||NET.cli)return;const k=valj(PVV[3]);if(sp)pvNy('vapen',k,x,z,ARS[k].max,ARS[k].t==='raket'?2:6,{ttl:now+60});else pvNy(Math.random()<.5?'ladd':'mina','',x,z,0,0,{ttl:now+60})})}})}},
 dubbla(){if(MODE!==3||PV.stg)return HAND.fpv();PV.dub=now+45;NET.ev('pvDub',45);alla('Dubbla poäng i 45 sekunder')},
 patrull(){const[x,z]=hvNara(35,60),n=MODE===3?3:6;hvUt('Rysk patrull',x,z,9,18);for(let i=0;i<n&&slots.length>4;i++){const[a,b]=freeAt(x+R(-5,5),z+R(-5,5)),s=new Soldier(1,a,b),p=valj(hvSp())?.pos;if(p){s.lk=p.clone();s.goto(p,true);s.st='adv';s.t=now+12}}},
 vagn(){if(MODE===3)return HAND.patrull();const k=valj(['A','C']);alla('Rysk stridsvagn på väg mot '+punkt(k).namn);new Fordon('strv',VAG[k](),punkt(k))},
 forrad(){if(MODE===3)return HAND.regn();const p=valj(hvSp())?.pos||P.pos;alla('Förnödenheter fälls över er');NET.ev('lada',p.x+6,p.z+6);fallLada(p.x+6,p.z+6)}};
function stepHand(){hvVisa();for(const h of[...HVL]){h.m.material.opacity=.5+.3*Math.sin(now*6);if(now>h.t)hvBort(h)}
 if(NET.cli||!P.started||!(MODE===3?PV.on&&PV.fas==='spel':NET.host&&CO.peers.some(p=>p.redo)&&MODE!==2)||!play&&!NET.host)return;if(!hvT){hvT=now+40;return}if(now<hvT)return;hvT=now+R(65,95);
 const K=(MODE===3?['eld','eld','fpv','regn','regn','dubbla','patrull']:['eld','fpv','patrull','patrull','vagn','forrad']).filter(k=>k!==hvF);HAND[hvF=valj(K)]()}
Object.assign(window.__g,{RDR,HAND,HVL,stepRadar,drones,charges,pvOrdna,pvFa,pvTomFa,folj,slappKontakt,ateranslut,forrad});
