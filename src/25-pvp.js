/* ───────────── Spelare mot spelare ─────────────
   Alla mot alla, eller Sverige mot Ryssland. En mindre stridszon mellan Klara kyrka och strömmen. Alla börjar med Pistol 88 och letar resten på kartan.
   Värden räknar poäng, lägger ut föremål och bestämmer vem som hinner först. */
const PVA={x0:-62,x1:62,z0:-64,z1:63},PV={on:false,form:+(store.get('grusby-pf')??0)?1:0,bot:clamp(+(store.get('grusby-pb')??3)|0,0,6),lag:{1:1},st:null,P:{},slut:0,kvar:0,fas:'spel',zon:1,lada:null,ladT:0,itN:1,plats:[],ut:0,skydd:0,dodN:0,sakn:null,nya:[]};
const IT=new Map(),PVMAL=[1000,2000],PVTID=480,PVLAG=['','Sverige','Ryssland'],PVFARG=['#ffd27a','#58a6ff','#ff5a45'];
/* skada mot spelare per träff i bålen, så att alla vapen har sin plats */
const PVD={'9mm':19,'556':23,'762x39':27,'762':32,'792':28,'792k':26,'762psg':82,'50':120,hagel:11,splitter:8},PVZ={huvud:2.3,bal:1,buk:1,arm:.6,ben:.65};
const PVV=[['kpist','hagel','m4','ak5c','ak47','stg44'],['ak4','ksp90','psg90','mgl','ksp58'],['grg18','ag90','rpg7','mg42']];
const pvNr=()=>NET.cli?CO.nr:1,pvLagAv=nr=>PV.form?PV.lag[nr]||1:0,pvVan=s=>PV.form===1&&s.peer&&pvLagAv(s.peer)===pvLagAv(pvNr());
const pvInne=(x,z,m=0)=>{const k=PV.zon,cx=(PVA.x0+PVA.x1)/2,cz=(PVA.z0+PVA.z1)/2;return Math.abs(x-cx)<(PVA.x1-PVA.x0)/2*k+m&&Math.abs(z-cz)<(PVA.z1-PVA.z0)/2*k+m};
/* ── Meny ── */
const pvRad=document.createElement('div');pvRad.innerHTML='<div class="row" role="group" aria-label="Spelform"><span>Spelform</span><button id="pf0" type="button">Alla mot alla</button><button id="pf1" type="button">Sverige mot Ryssland</button></div><div class="row" role="group" aria-label="Datorstyrda fiender"><span>Ryska patruller</span><button id="pb0" type="button">Inga</button><button id="pb3" type="button">Några</button><button id="pb6" type="button">Många</button></div>';$('m0').parentNode.after(pvRad);
function pvMeny(){pvRad.hidden=MODE!==3||NET.cli||PV.on;for(const k of[0,1])$('pf'+k).setAttribute('aria-pressed',PV.form===k);for(const k of[0,3,6]){$('pb'+k).setAttribute('aria-pressed',(PV.form?0:PV.bot)===k);$('pb'+k).disabled=!!PV.form&&k>0}CO.max=MODE===3?7:3}
for(const k of[0,1,2,3])$('m'+k).addEventListener('click',pvMeny);for(const k of[0,1])$('pf'+k).onclick=()=>{PV.form=k;store.set('grusby-pf',k);pvMeny()};for(const k of[0,3,6])$('pb'+k).onclick=()=>{PV.bot=k;store.set('grusby-pb',k);pvMeny()};
/* ── Platser ── fria rutor i zonen, samma hos alla */
function pvPlatser(){if(PV.plats.length)return;let a=77713;const r=()=>(a=a*16807%2147483647)/2147483647;for(let n=0;n<4000&&PV.plats.length<90;n++){const x=lerp(PVA.x0+3,PVA.x1-3,r()),z=lerp(PVA.z0+3,PVA.z1-3,r());let ok=groundH(x,z)>WATER+1;for(let i=-1;i<2&&ok;i++)for(let j=-1;j<2&&ok;j++)if(gridB[gc(x+i*1.6)*GB+gc(z+j*1.6)])ok=false;if(ok&&PV.plats.every(p=>Math.hypot(p[0]-x,p[1]-z)>7.5))PV.plats.push([x,z])}}
const pvFiender=()=>sols.filter(s=>!s.dead&&(s.team||s.peer&&!pvVan(s)));
/* långt från fiender, utom synhåll och i lag nära en kamrat */
function pvSpawn(){const F=pvFiender(),K=sols.filter(s=>s.peer&&!s.dead&&pvVan(s));let b=null,bs=-1e9;for(const[x,z]of PV.plats){if(!pvInne(x,z,-4))continue;let d=70;for(const f of F)d=Math.min(d,Math.hypot(f.pos.x-x,f.pos.z-z));let s=d+Math.random()*14;for(const k of K)s-=Math.min(40,Math.hypot(k.pos.x-x,k.pos.z-z))*.25;if(d<45&&F.some(f=>clearLine(V(x,groundH(x,z)+1.5,z),f.eye(),f.body,f)))s-=30;if(s>bs){bs=s;b=[x,z]}}return V(b?b[0]:2.6,0,b?b[1]:30)}
/* ── Utrustning ── pistol, två vapen och granater */
function pvNollW(){for(const w of W)if(w.g)w.g.visible=false;W.length=0;W.push(ARS.pistol);for(const k in ARS){const w=ARS[k];w.rl0=w.bt=w.pa=0;w.open=w.rq=w.klar=w.tub=false}ARS.pistol.mag=17;ARS.pistol.res=999;P.cur=0;P.sw=now;wg(ARS.pistol).visible=true;
 if(PV.dodN>=3){/* tre raka förluster: lite hjälp på traven */pvFa('vapen','kpist',36,36,true);P.pl=6;note('Förstärkning: kpist och skyddsväst',2600)}barDraw();hudW()}
const pvKapa=w=>w.t==='raket'?4:w.max*5;
function pvFa(ty,id,mag,res,tyst){
 if(ty==='liv'){P.hp=Math.min(100,P.hp+50);P.bleed=P.leg=P.arm=0;hudHp();snd.magin();note('Förband, +50 hälsa',1100)}
 else if(ty==='vast'){P.pl=6;snd.clank();note('Skyddsväst på',1100)}
 else if(ty==='ammo'){for(const w of W)if(w.id!=='pistol'&&w.t!=='nade')w.res=Math.min(pvKapa(w),w.res+(w.t==='raket'?1:w.max*2));snd.magin();note('Ammunition',1000);hudW()}
 else if(ty==='gran'){let w=ARS.nade;if(!W.includes(w)){W.push(w);w.mag=0}w.mag=Math.min(3,w.mag+2);snd.pin();note('Handgranater',1000);barDraw();hudW()}
 else if(ty==='vapen'){const w=ARS[id];if(!w)return;if(W.includes(w)){w.res=Math.min(pvKapa(w),w.res+mag+res);note(w.name+': mer ammunition',1100);snd.magin();hudW();return}
  const E=W.filter(v=>v!==ARS.pistol&&v!==ARS.nade);if(E.length>1){const o=E.includes(W[P.cur])?W[P.cur]:E[1];pvSlapp(o);W[W.indexOf(o)]=w}else{const i=W.indexOf(ARS.nade);i<0?W.push(w):W.splice(i,0,w)}w.mag=mag;w.res=res;if(PROJ[id]){w.ai=0;w.mi=0}w.klar=w.pa=false;w.rl0=0;for(const v of W)if(v.g)v.g.visible=false;P.cur=W.indexOf(w);wg(w).visible=!P.tp;P.sw=now;barDraw();hudW();if(S.ctx)gsNeed(w);if(!tyst){snd.mantel?.(.1);note(w.name,1300)}}}
/* lägg ifrån sig ett vapen */
function pvSlapp(w){if(!w||w===ARS.pistol||w===ARS.nade||w.mag+w.res<1)return;if(w.g)w.g.visible=false;const a=[w.id,w.mag,w.res,P.pos.x+R(-.7,.7),P.pos.z+R(-.7,.7)];if(NET.cli)/* när skadan kommer från värden är sändningen tystad, så vänta ett steg */todo.push({t:now,f(){NET.ev('pvKast',...a)}});else pvKast(...a)}
function pvKast(id,mag,res,x,z){const w=ARS[id];if(!w||IT.size>70||!['gun','bolt','gl','raket'].includes(w.t))return;pvNy('vapen',id,x,z,clamp(mag|0,0,w.max),clamp(res|0,0,pvKapa(w)),{ttl:now+40})}
/* ── Föremål ── */
const pvG={};function pvGeo(k){if(pvG[k])return pvG[k];const C=(...a)=>mergeGeometries(a);if(k==='liv')return pvG[k]=C(rbox(.44,.3,.2,0xe9ece8,0,0,0),part(box(.2,.06,.02),0xc4201a,0,.01,.105),part(box(.06,.2,.02),0xc4201a,0,.01,.106),part(box(.14,.03,.05),0x2a2c2e,0,.17,0));if(k==='vast')return pvG[k]=C(rbox(.4,.44,.14,0x4b5440,0,0,0),...[-1,1].flatMap(s=>[part(box(.09,.16,.12),0x434b39,s*.13,.28,0),part(box(.13,.14,.05),0x3a4232,s*.1,-.08,.09)]));if(k==='ammo')return pvG[k]=C(ammoG.clone().scale(.55,.55,.55));if(k==='gran')return pvG[k]=C(shellG.clone().scale(2.3,2.3,2.3),shellG.clone().scale(2.3,2.3,2.3).translate(.17,0,.03));
 const rot0=wg(ARS[k]),L=[];rot0.updateWorldMatrix(true,true);const inv=rot0.matrixWorld.clone().invert(),vis=rot0.visible;rot0.traverse(c=>{if(!c.isMesh||c.noIcon||c.material===vmHand||c.material===vmSl||!c.geometry.attributes.color)return;let g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();for(const a in g.attributes)if(!['position','normal','color'].includes(a))g.deleteAttribute(a);g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,c.matrixWorld));L.push(g)});rot0.visible=vis;const g=mergeGeometries(L);g.computeBoundingBox();const c=g.boundingBox.getCenter(V());g.translate(-c.x,-c.y,-c.z);return pvG[k]=g}
const pvRing=new THREE.RingGeometry(.34,.42,28).rotateX(-T),pvRM={};const pvRingM=c=>pvRM[c]??=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.2),transparent:true,opacity:.75,depthWrite:false});
const pvNiva=id=>PVV.findIndex(L=>L.includes(id));
function pvVisa(id,ty,w,x,z,mag,res,tung){if(IT.has(id))return;const y=golvH(x,z)+.02,g=new THREE.Group(),m=mesh(pvGeo(ty==='vapen'?w:ty),M.matte),r=new THREE.Mesh(pvRing,pvRingM(ty==='liv'?'#e8f4e8':ty==='vast'?'#6aa8ff':ty==='vapen'?['#9fb4bd','#5fd08a','#ffb020'][Math.max(0,pvNiva(w))]:'#c9b46a'));m.castShadow=false;m.position.y=.72;r.position.y=.03;g.add(m,r);g.position.set(x,y,z);scene.add(g);IT.set(id,{id,ty,w,x,z,y,mag,res,tung,g,m,f:R(0,6)})}
function pvBort(id){const o=IT.get(id);if(!o)return;scene.remove(o.g);IT.delete(id);if(!NET.cli&&o.fast!==undefined)PV.nya.push([now+[16,32,1e9][o.fast]+R(0,8),o.fast])}
/* värden lägger ut ett nytt föremål */
function pvNy(ty,w,x,z,mag=0,res=0,o={}){const id=PV.itN++;pvVisa(id,ty,w||'',x,z,mag,res,o.tung?1:0);Object.assign(IT.get(id),o);NET.ev('pvN',id,ty,w||'',x,z,mag,res,o.tung?1:0);return id}
function pvSlump(niva){let b=null,bs=-1;for(let i=0;i<14;i++){const p=PV.plats[Math.random()*PV.plats.length|0];if(!pvInne(p[0],p[1],-3))continue;let d=30;for(const o of IT.values())d=Math.min(d,Math.hypot(o.x-p[0],o.z-p[1]));for(const s of[P,...sols])if(!s.dead)d=Math.min(d,Math.hypot(s.pos.x-p[0],s.pos.z-p[1])+6);if(d>bs){bs=d;b=p}}if(!b)return;if(niva===9){const r=Math.random(),ty=r<.34?'liv':r<.56?'vast':r<.8?'ammo':'gran';IT.get(pvNy(ty,'',b[0],b[1])).fast=0;return}const L=PVV[niva].filter(k=>![...IT.values()].some(o=>o.w===k&&o.fast!==undefined)),k=valj(L.length?L:PVV[niva]),w=ARS[k];IT.get(pvNy('vapen',k,b[0],b[1],w.max,w.max*2)).fast=niva}
function pvLagg(){for(const id of[...IT.keys()]){NET.ev('pvB',id);pvBort(id)}PV.nya=[];for(let i=0;i<6;i++)pvSlump(0);for(let i=0;i<4;i++)pvSlump(1);for(let i=0;i<9;i++)pvSlump(9)}
/* nr vill ta föremålet: först till kvarn hos värden */
function pvTag(nr,id){const o=IT.get(id),s=nr===1?P:sols.find(s=>s.peer===nr);if(!o||!s||s.dead||Math.hypot(s.pos.x-o.x,s.pos.z-o.z)>4)return;if(o.tung){pvPoang(nr,25);feed(pvNamn(nr)+' tog vapenlådan: '+ARS[o.w].name,nr===1?true:nr)}pvBort(id);CO.from=0;NET.ev('pvB',id);if(nr===1)pvFa(o.ty,o.w,o.mag,o.res);else NET.ev('pvGe',nr,o.ty,o.w,o.mag,o.res)}
const pvBe=o=>{if(now<(o.bedd||0))return;o.bedd=now+.5;NET.cli?NET.ev('pvTa',o.id):pvTag(1,o.id)};
const pvNara=()=>{let b=null,d=2.1;for(const o of IT.values())if(o.ty==='vapen'){const D=Math.hypot(o.x-P.pos.x,o.z-P.pos.z);if(D<d&&Math.abs(o.y-P.pos.y)<2.6){d=D;b=o}}return b};
const pvText=()=>{const o=PV.on&&!P.dead&&pvNara();return o?'F: ta '+ARS[o.w].name:''};function pvF(){const o=PV.on&&!P.dead&&pvNara();if(!o)return false;pvBe(o);return true}
/* ── Poäng ── */
const pvNamn=nr=>nr?namnPa(nr):'Patrull',pvRad0=nr=>PV.P[nr]??={nr,p:0,k:0,d:0,i:0};
function pvPoang(nr,p){if(!nr||PV.fas!=='spel')return;pvRad0(nr).p=Math.max(0,pvRad0(nr).p+p);PV.skickT=0;const M0=PVMAL[PV.form];if(PV.form){const L=pvLagAv(nr);if(Object.values(PV.P).filter(r=>pvLagAv(r.nr)===L).reduce((a,r)=>a+r.p,0)>=M0)pvSlut()}else if(pvRad0(nr).p>=M0)pvSlut()}
/* vem skadade offret senast? */
const pvAv=by=>by===P?1:by?.pup?by.peer:0,pvVap=(by,A)=>by===P?W[P.cur].name:by?.pup?ARS[AIX[by.wep]]?.name:A&&A.id==='762x39'?'AK-47':'';
function pvSkad(o,by,A,z){if(MODE!==3||NET.cli)return;const nr=pvAv(by);o.sista={nr,v:A==='spr'?'Sprängverkan':pvVap(by,A)||'',h:z==='huvud',t:now};if(nr&&o!==by)traff(by,false)}
function pvFall(offer,o){if(NET.cli||PV.fas!=='spel')return;const s=o.sista&&now-o.sista.t<9?o.sista:{nr:offer,v:'',h:false},r=pvRad0(offer);r.d++;r.i=0;const sj=s.nr===offer,van=!sj&&PV.form&&s.nr&&pvLagAv(s.nr)===pvLagAv(offer);
 feed(sj?pvNamn(offer)+' dog':pvNamn(s.nr)+(s.v?'  ['+s.v+(s.h?', huvudträff':'')+']  ':'  ')+pvNamn(offer),s.nr===1?true:s.nr||0);if(offer===1)pvDu(sj?'':pvNamn(s.nr));else NET.ev('pvDu',offer,sj?'':pvNamn(s.nr));
 if(!sj&&s.nr){if(van)pvPoang(s.nr,-100);else{const q=pvRad0(s.nr);q.k++;q.i++;const led=pvLedare()===offer;const by=s.nr===1?P:sols.find(v=>v.peer===s.nr);if(by)traff(by,true);if(q.i===3||q.i===5||q.i===8)feed(pvNamn(s.nr)+': '+q.i+' i rad',s.nr===1?true:s.nr);/* att fälla ledaren ger mer */pvPoang(s.nr,100+(s.h?25:0)+(led&&!PV.form?50:0))}}PV.skickT=0;o.sista=null}
function pvBotFall(by,head){const nr=pvAv(by);if(nr)pvPoang(nr,25+(head?10:0))}
const pvLedare=()=>{const L=Object.values(PV.st?.P||PV.P).sort((a,b)=>b.p-a.p);return L[0]?.p>=200&&L[0].p>(L[1]?.p||0)?L[0].nr:0};
const pvDu=n=>{$('dead').textContent=n?'Skjuten av '+n:'Du stupade'};
/* ── Ronden ── */
function pvBorja(){pvPlatser();PV.on=true;PV.gamla=PV.gamla||W.slice();PV.klass=P.klass;P.klass='';for(const s of[...sols])if(!s.pup)bortSoldat(s);for(const c of[...cars])if(!NET.cli)c.remove();pvMeny();if(!NET.cli){PV.P={};for(const nr of[1,...CO.peers.map(p=>p.nr)])pvRad0(nr);PV.kvar=PVTID;PV.fas='spel';PV.zon=1;PV.ladT=now+35;pvLagg()}pvHem();if(NET.cli)todo.push({t:now+1.5,f(){if(MODE===3&&!P.dead&&pvFiender().some(f=>Math.hypot(f.pos.x-P.pos.x,f.pos.z-P.pos.z)<35))pvHem()}});note(PV.form?'Du spelar för '+PVLAG[pvLagAv(pvNr())]:'Alla mot alla. Du har en pistol, resten ligger på gatorna',4200);if(!NET.on)note('Övning utan motspelare. Skapa ett rum i menyn för att spela mot andra',5000)}
/* byte till ett annat läge från menyn: allt som hör till ronden städas bort */
function pvLamna(){PV.on=false;for(const id of[...IT.keys()])pvBort(id);PV.lada=null;PV.nya=[];PV.st=null;pvMur.visible=false;for(const s of[...sols])if(s.team&&!s.peer)bortSoldat(s);for(const w of W)if(w.g)w.g.visible=false;if(PV.gamla){W.length=0;W.push(...PV.gamla);PV.gamla=null}P.klass=PV.klass||'';P.cur=0;P.sw=now;P.hp=100;wg(W[0]).visible=!P.tp;me.tint=[.66,.74,.66];const e=vmAll.find(a=>a[0]===vmSl);if(e?.b)e[1].copy(e.b);barDraw();hudW();hudHp();pvHud();pvMeny()}
/* tillbaka in: ny plats, full hälsa, bara pistolen */
function pvHem(){const s=pvSpawn();P.pos.set(s.x,groundH(s.x,s.z)+1.5,s.z);P.yaw=Math.atan2(-(0-s.x),-(0-s.z));P.pitch=0;P.ey=undefined;P.vel.set(0,0,0);pBody.setTranslation(P.pos,true);P.hp=100;P.pl=3;P.sista=null;P.bleed=P.leg=P.arm=0;PV.skydd=now+2.5;pvNollW();hudHp();pvKlader()}
function pvDog(){PV.dodN++;for(const w of W)if(w===W[P.cur]||w.t==='raket')pvSlapp(w);if(!NET.cli)pvFall(1,P);setZ(noZ())}
function pvSlut(){if(PV.fas!=='spel')return;PV.fas='slut';PV.slut=now+13;PV.skickT=0}
function pvVinnare(st){const L=st.P.slice().sort((a,b)=>b.p-a.p);if(!st.form)return L[0]?(L[1]&&L[1].p===L[0].p?'Oavgjort':pvNamn(L[0].nr)+' vann'):'';const s=l=>st.P.filter(r=>r.l===l).reduce((a,r)=>a+r.p,0);return s(1)===s(2)?'Oavgjort':PVLAG[s(1)>s(2)?1:2]+' vann'}
function pvNyRond(){for(const r of Object.values(PV.P))Object.assign(r,{p:0,k:0,d:0,i:0});PV.kvar=PVTID;PV.fas='spel';PV.zon=1;PV.ladT=now+35;PV.skickT=0;pvLagg();for(const s of[...sols])if(s.team&&!s.dead)bortSoldat(s);NET.ev('pvRond');pvRond()}
function pvRond(){PV.dodN=0;if(!P.dead)pvHem();note('Ny rond',1800);snd.radio()}
const pvLage=()=>({form:PV.form,kvar:Math.ceil(PV.kvar),fas:PV.fas,zon:+PV.zon.toFixed(3),P:Object.values(PV.P).map(r=>({nr:r.nr,l:pvLagAv(r.nr),p:r.p,k:r.k,d:r.d}))});
function pvTaLage(st){const f=PV.st?.fas;PV.st=st;PV.form=st.form?1:0;if(NET.cli){PV.kvar=st.kvar;PV.zon=st.zon;PV.fas=st.fas;for(const r of st.P)PV.lag[r.nr]=r.l}if(f&&f!==st.fas){if(st.fas==='slut')snd.win();pvSlutE.hidden=st.fas!=='slut'}for(const s of sols)if(s.peer)s.tint=pvLagAv(s.peer)===2?[.9,.77,.66]:[.66,.74,.66];pvTavla()}
/* första handens ärmar i lagets färg */
function pvKlader(){const r=pvLagAv(pvNr())===2;me.tint=r?[.9,.77,.66]:[.66,.74,.66];const e=vmAll.find(a=>a[0]===vmSl);if(e){e.b??=e[1].clone();e[1].copy(e.b);if(r)e[1].multiply(tC.setRGB(1.25,.86,.62))}}
/* ── Ny spelare och lag ── */
function pvGast(nr){const n=[0,0,0];for(const k of[1,...CO.peers.filter(p=>p.nr!==nr).map(p=>p.nr)])n[PV.lag[k]||1]++;PV.lag[nr]=n[1]<=n[2]?1:2;pvRad0(nr);return{form:PV.form,bot:PV.bot,lag:PV.lag,st:pvLage(),it:[...IT.values()].map(o=>[o.id,o.ty,o.w,o.x,o.z,o.mag,o.res,o.tung?1:0])}}
function pvAnslut(d){setMode(3);PV.form=d.form;PV.lag=d.lag;for(const a of d.it||[])pvVisa(...a);pvTaLage(d.st);pvMeny()}
const pvUt=nr=>{delete PV.P[nr];delete PV.lag[nr];PV.skickT=0};
/* ── Vapenlådan ── ett tungt vapen faller ned mitt i zonen, alla ser var */
function pvLada(x,z,w){PV.lada={x,z,t:now+8,y:golvH(x,z)+1.2};snd.radio();note('Vapenlåda på väg ned: '+ARS[w].name,3600);fallLada(x,z,()=>{if(!NET.cli)pvNy('vapen',w,x,z,ARS[w].max,ARS[w].t==='raket'?2:ARS[w].max,{tung:1,fast:2})})}
/* ── Steget ── */
const pvMur=(()=>{const t=canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(255,60,30,.9)';for(let i=-2;i<5;i++){c.beginPath();c.moveTo(i*64,h);c.lineTo(i*64+32,h);c.lineTo(i*64+32+h,0);c.lineTo(i*64+h,0);c.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;const g=mergeGeometries([[0,.5,0],[0,-.5,Math.PI],[.5,0,T],[-.5,0,-T]].map(([x,z,r])=>new THREE.PlaneGeometry(1,1).rotateY(r).translate(x,.5,z))),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*30,u.getY(i)*3);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.17,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.visible=false;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;scene.add(m);return m})();
function stepPv(dt){if(!PV.on)return;
 if(!NET.cli){if(PV.fas==='spel'){if(play||NET.on)PV.kvar-=dt;/* sista minuten krymper zonen */PV.zon=PV.kvar<75?Math.max(.5,PV.kvar/75*.5+.5):1;if(PV.kvar<=0)pvSlut()}else if(now>PV.slut)pvNyRond();
  for(const q of PV.nya.slice())if(now>q[0]){PV.nya.splice(PV.nya.indexOf(q),1);pvSlump(q[1]===0&&Math.random()<.62?9:q[1])}for(const o of[...IT.values()])if(o.ttl&&now>o.ttl){NET.ev('pvB',o.id);pvBort(o.id)}
  if(PV.fas==='spel'&&now>PV.ladT&&(play||NET.on)){PV.ladT=now+80;const L=PV.plats.filter(p=>pvInne(p[0],p[1],-14)),p=valj(L.length?L:PV.plats),w=valj(PVV[2]);NET.ev('pvL',p[0],p[1],w);pvLada(p[0],p[1],w)}
  /* patruller */const bn=PV.form?0:PV.bot;if(now>(PV.bT||0)){PV.bT=now+2.5;const B=sols.filter(s=>s.team&&!s.dead);if(B.length<bn&&slots.length>4&&PV.fas==='spel'){const L=PV.plats.filter(p=>pvInne(p[0],p[1],-5)&&[P,...sols.filter(s=>s.pup)].every(s=>Math.hypot(s.pos.x-p[0],s.pos.z-p[1])>32)),p=L.length&&valj(L);if(p)new Soldier(1,p[0],p[1])}
   for(const s of B)if(!s.tg&&now>(s.pvT||0)&&!(s.lk&&now-s.seenT<12)){s.pvT=now+R(9,18);const p=valj(PV.plats);s.goal=null;s.goto(V(p[0],0,p[1]),false);s.st='adv';s.t=now+9}}
  if(now>(PV.skickT||0)){PV.skickT=now+1;const st=pvLage();NET.ev('pvS',st);pvTaLage(st)}}
 else PV.kvar=Math.max(0,PV.kvar-(PV.fas==='spel'?dt:0));
 const cx=(PVA.x0+PVA.x1)/2,cz=(PVA.z0+PVA.z1)/2;{const d=Math.min((PVA.x1-PVA.x0)/2*PV.zon-Math.abs(camera.position.x-cx),(PVA.z1-PVA.z0)/2*PV.zon-Math.abs(camera.position.z-cz)),o=PV.zon<1?.16:clamp(.2*(1-d/16),0,.2);pvMur.visible=o>.01;pvMur.material.opacity=o}pvMur.position.set(cx,-3,cz);pvMur.scale.set((PVA.x1-PVA.x0)*PV.zon,24,(PVA.z1-PVA.z0)*PV.zon);
 for(const o of IT.values()){o.m.rotation.y+=dt*1.1;o.m.position.y=.74+Math.sin(now*2+o.f)*.05}
 if(PV.lada&&now>PV.lada.t+14)PV.lada=null;if(!play||P.dead)return;
 if(firing&&PV.skydd>now)PV.skydd=0;
 for(const o of IT.values())if(o.ty!=='vapen'&&Math.hypot(o.x-P.pos.x,o.z-P.pos.z)<1.3&&Math.abs(o.y-P.pos.y)<2.6&&!(o.ty==='liv'&&P.hp>92)&&!(o.ty==='vast'&&P.pl>5)&&!(o.ty==='ammo'&&W.length<2)&&!(o.ty==='gran'&&W.includes(ARS.nade)&&ARS.nade.mag>2))pvBe(o);
 if(!pvInne(P.pos.x,P.pos.z)){PV.ut+=dt;if(lim('pvut',1000)){note(PV.ut>3?'Du skadas utanför zonen!':'Tillbaka till zonen! '+Math.ceil(3.2-PV.ut),1100);snd.beep()}if(PV.ut>3){hurt(14*dt<1?(PV.ack=(PV.ack||0)+14*dt)>=2?(PV.ack=0,2):0:14*dt)}}else PV.ut=0}
/* skada på den egna spelaren */
function pvSar(z,A,en,by){if(PV.skydd>now||PV.fas==='slut')return;let d=(PVD[A.id]||14)*(PVZ[z]||1)*Math.pow(en,1.2);if((z==='bal'||z==='buk')&&P.pl>0){P.pl--;d*=.62}if(by?.team===1)d*=.42;P.sup=Math.min(1,(P.sup||0)+.15);hurt(d)}
/* ── HUD ── */
const pvH=hudE('pvH','<b></b><span></span><i></i>'),pvMk=hudE('pvM','<b>Vapenlåda</b><small></small>'),pvSlutE=hudE('pvSlut','<h2></h2><div></div><p>Ny rond strax</p>'),pvTab=document.createElement('div');pvTab.id='pvT';tangE.prepend(pvTab);
const pvTab0=()=>{const st=PV.st;if(!st)return'';const rad=r=>`<tr class="${r.nr===pvNr()?'jag':''}"><td><u style="background:${PVFARG[st.form?r.l:0]}"></u></td><td class="n"></td><td>${r.p}</td><td>${r.k}</td><td>${r.d}</td></tr>`,L=st.P.slice().sort((a,b)=>b.p-a.p);return{h:`<table><thead><tr><th></th><th>Namn</th><th>Poäng</th><th>Fällda</th><th>Stupad</th></tr></thead><tbody>${(st.form?[1,2].flatMap(l=>L.filter(r=>r.l===l)):L).map(rad).join('')}</tbody></table>`,L:st.form?[1,2].flatMap(l=>L.filter(r=>r.l===l)):L}};
function pvTavla(){const q=pvTab0();if(!q)return;for(const e of[pvTab,pvSlutE.children[1]]){e.innerHTML=q.h;[...e.querySelectorAll('td.n')].forEach((t,i)=>t.textContent=pvNamn(q.L[i].nr))}if(PV.st.fas==='slut')pvSlutE.firstChild.textContent=pvVinnare(PV.st)}
function pvHud(){const on=PV.on&&MODE===3;pvH.hidden=!on;pvTab.hidden=!on;if(!on){pvMk.hidden=pvSlutE.hidden=true;return}const st=PV.st;if(st&&now>(PV.hudT||0)){PV.hudT=now+.2;const m=Math.max(0,PV.kvar|0),t=(m/60|0)+':'+String(m%60).padStart(2,'0'),e=st.P.find(r=>r.nr===pvNr());let h;if(st.form){const s=l=>st.P.filter(r=>r.l===l).reduce((a,r)=>a+r.p,0);h='Sverige '+s(1)+'   '+s(2)+' Ryssland'}else{const L=st.P.slice().sort((a,b)=>b.p-a.p)[0];h='Du '+(e?.p||0)+(L&&L.nr!==pvNr()?'   Ledare: '+pvNamn(L.nr)+' '+L.p:L&&st.P.length>1?'   Du leder':'')}pvH.children[0].textContent=t;pvH.children[1].textContent=h;pvH.children[2].textContent='till '+PVMAL[st.form]+(PV.zon<1?'   Zonen krymper':'')+(P.pl>0?'   Väst '+P.pl:'')}
 const l=PV.lada;pvMk.hidden=!l||kartaPa;if(l){mkV.set(l.x,l.y,l.z).project(camera);const s=mkV.z<1&&Math.abs(mkV.x)<1&&Math.abs(mkV.y)<1;pvMk.style.display=s?'':'none';if(s){pvMk.style.transform=`translate(${(mkV.x*.5+.5)*innerWidth}px,${(-mkV.y*.5+.5)*innerHeight}px)`;pvMk.lastChild.textContent=Math.round(Math.hypot(l.x-P.pos.x,l.z-P.pos.z))+' m'}}}
/* vem syns på minikartan? kamrater alltid, fiender när de skjuter, och ledaren */
function pvPrick(s){if(s.team)return now-(s.ljT||-9)<1.4?'#ff2a1a':null;if(pvVan(s))return'#58a6ff';if(!PV.form&&s.peer===pvLedare())return'#ffcd00';return now-(s.ljT||-9)<1.4?'#ff2a1a':null}
/* namn: kamrater alltid, andra bara när man tittar rakt på dem utan hinder */
function pvNamnSyns(s){if(pvVan(s))return true;if(now>(s.nmT||0)){s.nmT=now+.2;const e=s.eye(),d=e.clone().sub(camera.position),D=d.length();s.nmS=D<60&&d.dot(camera.getWorldDirection(vP))/D>.995&&clearLine(camera.position,e,pBody,s)}return s.nmS}
pvMeny();
Object.assign(window.__g,{PV,IT,pvBorja,pvF,pvText,pvHem,pvTag,pvFall,pvSlut,pvLage,pvSpawn,stepPv,pvHud,pvLamna,pvNamn,bortSoldat,dockaSoldat});
