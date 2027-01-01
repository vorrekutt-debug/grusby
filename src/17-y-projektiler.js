/* ───────────── Projektiler, tempering och riktmedel ─────────────
   Varje pansarvärnsvapen har sina egna projektiler med egen bana och egen verkan. Y byter projektil, U byter tempering eller siktläge, Q mäter avstånd.
   v: mynningsfart, acc/vmax/burn: raketmotor, R/pow: sprängverkan, pen: mm pansarstål, sol/hus/spl: verkan mot folk, hus och mängd splitter */
const PROJ={
 rpg7:[
  {id:'pg7vl',n:'PG-7VL',k:'RSV',t:'Riktad sprängverkan mot pansar. Liten verkan på folk i det fria.',v:118,acc:330,vmax:295,burn:.55,R:3.6,pow:200,pen:500,sol:.55,hus:.7,g:'rsv'},
  {id:'og7v',n:'OG-7V',k:'Splitter',t:'Splittergranat utan motor, går i båge. Mot trupp i det fria, biter inte på pansar.',v:150,R:8,pow:170,pen:12,sol:1.5,hus:.35,spl:3,g:'og'},
  {id:'tbg7v',n:'TBG-7V',k:'Termobar',t:'Tryck och hetta. Tömmer rum och fäller väggar.',v:112,acc:200,vmax:205,burn:.5,R:7.5,pow:350,pen:40,sol:1.5,hus:1.8,spl:.25,eld:1,g:'tbg'},
  {id:'pg7vr',n:'PG-7VR',k:'Tandem',t:'Dubbla laddningar mot tungt pansar. Tung och långsam.',v:92,acc:190,vmax:200,burn:.55,R:4.2,pow:240,pen:720,sol:.5,hus:.9,g:'vr'}],
 grg18:[
  {id:'502',n:'HEDP 502',k:'Pansarspräng',t:'Allround mot lätta fordon, skyttevärn och murar. Fördröjd går den av inne i huset.',v:230,R:6.5,pow:330,pen:170,sol:1,hus:1.35,g:'hedp',lag:['Anslag','Fördröjd']},
  {id:'441',n:'HE 441D',k:'Luftbrisad',t:'800 stålkulor. Mät avståndet med Q, så briserar den över målet, bakom mur och i värn.',v:240,R:9.5,pow:230,pen:14,sol:1.6,hus:.45,spl:3.2,g:'he',lag:['Luftbrisad','Anslag']},
  {id:'751',n:'HEAT 751',k:'Tandem',t:'Raketdriven tandemladdning mot stridsvagn med reaktivt pansar.',v:205,acc:300,vmax:340,burn:.5,R:4,pow:250,pen:760,sol:.5,hus:.9,g:'heat'},
  {id:'401',n:'ADM 401',k:'Pilar',t:'Elvahundra pilar som ett jättelikt hagelskott. Under 100 meter.',v:300,pil:1,g:'he'},
  {id:'469',n:'Rök 469',k:'Rök',t:'Lägger en rökridå där den slår ned.',v:240,rok:1,R:1.5,pow:20,pen:0,g:'rok'}],
 pskott86:[
  {id:'heat',n:'HEAT',k:'Pansar',t:'290 m/s och flack bana. Ingen raketmotor, så skjut inom 300 meter.',v:290,R:4,pow:250,pen:420,sol:.6,hus:.8,g:'heat',lag:['Sikte 200 m','Sikte 300 m','Sikte 400 m','Sikte 100 m'],noll:[200,300,400,100]},
  {id:'ast',n:'AST',k:'Bunker',t:'Mot hus. Anslag river väggen, fördröjd går igenom och sprängs inne i rummet.',v:205,R:7.5,pow:390,pen:45,sol:1.25,hus:1.9,g:'tbg',lag:['Fördröjd','Anslag']}],
 rb57:[{id:'nlaw',n:'Robot 57',k:'Förutsagd siktlinje',t:'OTA: flyger över vagnen och slår ned genom taket. DA: rakt på, för hus och skyddade mål.',v:40,acc:230,vmax:200,R:5,pow:300,pen:620,sol:.8,hus:1,g:'nlaw',lag:['OTA, ovanifrån','DA, direkt']}]};
for(const k in PROJ){const w=ARS[k];w.ai=0;w.mi=0;w.noll=200}
ARS.rpg7.scope=1;ARS.rpg7.fov=22;ARS.rpg7.ads.set(.05,-.05,-.2);ARS.rpg7.info='Raketgevär med optiskt sikte PGO-7. Fyra sorters granater med helt olika verkan. Motorn tänder tio meter ut och raketen vrider upp mot vinden.';
ARS.grg18.fov=25;ARS.grg18.info='84 mm rekylfritt gevär med eldledningssikte. Fem sorters granater som programmeras före skottet: anslag, fördröjd eller luftbrisad på uppmätt avstånd.';
ARS.pskott86.info='84 mm engångsvapen. Dra sprinten, fäll upp siktena, spänn, skjut och kasta röret. Öppna riktmedel som ställs för avståndet.';
const prj=w=>PROJ[w.id]?.[w.ai||0]||w;
/* projektilen i luften, olika för olika sorter */
const prjG=(()=>{const c={},O=0x47502f,S0=0x8a8d84,fen=(n,z,h,l,t)=>Array.from({length:n},(_,i)=>part(box(.004,h,l).translate(0,h*.5+.008,0),0x2a2c2a,0,0,z,0,0,i*6.2832/n+(t||0)));
 const B={rsv:()=>[part(cyl(.046,.1,18,.006),O,0,0,-.2,Z),part(cyl(.04,.1,18,.046),O,0,0,-.1,Z),part(cyl(.02,.34,12),S0,0,0,.12,Z),...fen(4,.3,.09,.07)],
  vr:()=>[part(cyl(.032,.16,16,.008),0x5b6036,0,0,-.36,Z),part(cyl(.016,.14,12),S0,0,0,-.22,Z),part(cyl(.054,.2,20,.05),O,0,0,-.06,Z),part(cyl(.022,.34,12),S0,0,0,.2,Z),...fen(4,.38,.09,.07)],
  og:()=>[part(cyl(.021,.26,16,.01),0x5f6a3c,0,0,-.14,Z),part(cyl(.021,.14,16),0xb9a04a,0,0,.05,Z),part(cyl(.013,.26,10),S0,0,0,.2,Z),...fen(4,.3,.07,.06)],
  tbg:()=>[part(cyl(.053,.24,20),0x4d5148,0,0,-.1,Z),part(cyl(.053,.05,20,.03),0x777a6a,0,0,-.245,Z),part(cyl(.022,.3,12),S0,0,0,.14,Z),...fen(4,.28,.09,.07)],
  hedp:()=>[part(cyl(.042,.22,22),0x3f4733,0,0,0,Z),part(cyl(.042,.12,22,.016),0xa8902e,0,0,-.17,Z),part(cyl(.043,.016,22),S0,0,0,.1,Z)],
  he:()=>[part(cyl(.042,.24,22),0x4a5238,0,0,0,Z),part(cyl(.042,.1,22,.02),0x8b8f84,0,0,-.17,Z),part(cyl(.0435,.014,22),0xc98a4a,0,0,.1,Z)],
  heat:()=>[part(cyl(.042,.22,22),0x23261f,0,0,0,Z),part(cyl(.012,.16,14),0x23261f,0,0,-.19,Z),part(cyl(.042,.04,22,.012),0x23261f,0,0,-.125,Z),...fen(6,.16,.06,.08)],
  rok:()=>[part(cyl(.042,.26,22),0x9ba39a,0,0,0,Z),part(cyl(.042,.08,22,.02),0xd8d9cf,0,0,-.17,Z)],
  nlaw:()=>[part(cyl(.05,.7,22),0x3a3f33,0,0,0,Z),part(cyl(.05,.12,22,.02),0x22241f,0,0,-.41,Z),...fen(4,.28,.1,.16,.785)]};
 return k=>c[k]??=mergeGeometries((B[k]||B.rsv)())})();
/* banan räknas med samma formler som projektilen flyger efter: [fall på avståndet D, flygtid] */
const banC={};function bana(w,D,p=prj(w)){const key=p.id+(D*2|0);if(banC[key])return banC[key];let x=0,y=0,vx=p.v,vy=0,t=0;const h=1/120;while(x<D&&t<9){const bn=p.acc&&t>.1&&t<.1+(p.burn||9);vy-=9.81*h*(bn?.25:1);const k=1-.05*h;vx*=k;vy*=k;if(bn){const L=Math.hypot(vx,vy),n=Math.min(p.vmax,L+p.acc*h)/L;vx*=n;vy*=n}x+=vx*h;y+=vy*h;t+=h}return banC[key]=[y,t,y<-900]}
const hojd=(w,D)=>{D=clamp(D,20,900);return -bana(w,D)[0]/D};
/* avståndet i siktet: laser i eldledningssiktet */
const SKT={d:0,last:0,lw:null};
function skDist(){const h=cast(camera.position,camera.getWorldDirection(V()),900);return h?h.timeOfImpact:0}
/* höjdvinkeln vapnet skjuter med, så att riktpunkten stämmer */
function elev(w){const p=prj(w);if(w.id==='grg18')return hojd(w,SKT.last&&SKT.lw===w.id?SKT.last:P.ads>.5&&SKT.d||120);if(w.id==='pskott86')return hojd(w,p.noll?p.noll[w.mi||0]:150);if(w.id==='rpg7')return hojd(w,100);return 0}
/* ── Verkan i målet ── */
function prjSmall(o,hit,d){const p=o.pr,by=o.by||P;if(p.rok){explode(hit,1.6,25,{by,small:true});for(let i=0;i<3;i++)startSmoke(hit.clone().add(V(R(-4,4),0,R(-4,4))));NET.ev('gr',hit.x,hit.y+.3,hit.z,0,1,0,.1,2);return}
 explode(hit,p.R,p.pow,{by,ex:o.ex,sol:p.sol,hus:p.hus,spl:p.spl});if(p.eld){for(let i=0;i<14;i++){const a=R(0,6.28),r=R(.5,4);puff({p:hit.clone().add(V(Math.cos(a)*r,R(.2,2.4),Math.sin(a)*r)),v:V(Math.cos(a)*6,R(0,2),Math.sin(a)*6),s0:1.2,s1:R(4,6),l:R(.25,.5),c:[11,5,1.5],a:.8,add:1,dr:4})}shake=Math.min(1.6,shake+.25)}}
/* fördröjning: projektilen går genom väggen och briserar en bit in */
function prjAnslag(o,hit,d,c){if(!o.frd)return hit;const mjuk=c&&['piece','hus','mur','dyn','prop'].includes(c.kind);if(!mjuk)return hit;const in0=hit.clone().addScaledVector(d,.9);for(let i=0;i<10;i++)puff({p:hit,v:d.clone().multiplyScalar(-R(2,7)).add(V(R(-2,2),R(-1,2),R(-2,2))),s0:.2,s1:1.4,l:1,c:[.6,.56,.5],a:.5,dr:2});snd.hit(hit,'stone');const q=hit.clone().addScaledVector(d,2.1);return q.y<groundH(q.x,q.z)+.1?in0:q}
/* pilar: ett hagelskott av sällan skådat slag */
function skjutPilar(w,d){const A=AMMO[ARS.hagel.am];for(let i=0;i<70;i++){const a=R(0,6.28),r=Math.sqrt(Math.random())*.075,e=d.clone().add(camV(Math.cos(a)*r,Math.sin(a)*r,0)).normalize();fireBullet(eyeP().addScaledVector(e,.9),e,34,pBody,P,A)}}
/* ── Byta projektil och tempering ── */
const prjE=document.createElement('div');prjE.id='proj';prjE.hidden=true;$('bar').before(prjE);let prjNu='';
function bytProj(){const w=W[P.cur],L=PROJ[w.id];if(!L||P.tank||P.bar||P.rbs)return false;if(L.length<2){bytLage();return true}w.ai=(w.ai+1)%L.length;w.mi=0;w.da=false;
 if(w.eng){if(w.klar||w.pa){/* ett nytt rör av den andra sorten */w.klar=false;w.pa=0;w.rl0=now;w.mag=0;w.res++;snd.magut(.1)}}else if(w.mag){w.mag=0;w.res++;if(!w.rl0)reload()}snd.click(0,1300);note(prj(w).n+': '+prj(w).k.toLowerCase(),1500);hudW();return true}
function bytLage(){const w=W[P.cur],p=PROJ[w.id]&&prj(w);if(!p?.lag||P.tank)return false;w.mi=((w.mi||0)+1)%p.lag.length;if(w.plos){w.da=w.mi===1}snd.click(0,2200);snd.click(.06,1700);note(p.lag[w.mi],1400);return true}
function matAvst(){const w=W[P.cur];if(w.id!=='grg18'||P.ads<.6)return false;SKT.last=skDist();SKT.lw=w.id;snd.beep();note(SKT.last?'Avstånd '+Math.round(SKT.last)+' m låst':'Inget eko',1200);return true}
addEventListener('keydown',e=>{if(!play||e.repeat||P.dead)return;if(e.code==='KeyY')bytProj();else if(e.code==='KeyU'){if(!byggPa)bytLage()}else if(e.code==='KeyQ'&&!byggPa)matAvst()});
function prjRita(){const w=W[P.cur],L=PROJ[w.id],on=!!L&&!P.tank&&!P.bar&&!P.rbs&&!P.dead&&!armOpen;prjE.hidden=!on;if(!on)return;const p=prj(w),h=L.map((q,i)=>`<span class="${i===w.ai?'on':''}"><b>${q.n}</b>${q.k}</span>`).join('')+(p.lag?`<em><kbd>U</kbd>${p.lag[w.mi||0]}</em>`:'')+(L.length>1?'<em><kbd>Y</kbd>byt</em>':'');if(h!==prjNu)prjE.innerHTML=prjNu=h}
/* ── Riktmedel ──
   Siktbilderna ritas efter vapnets egen bana, så strecken stämmer på metern. */
const svg0=$('scope').firstElementChild.outerHTML,RET={};const vinkY=(a,f)=>Math.tan(a)/Math.tan(f*Math.PI/360)*(100/.87);
const vinkel=s=>`<path d="M${-s} ${s*.9}L0 0L${s} ${s*.9}"/>`;
RET.rpg7=w=>{/* PGO-7: vinklar för 200 till 500 meter, sidstreck och avståndsmätare för ett 2,7 m högt mål */const e0=hojd(w,100);let s='';for(const[D,t]of[[100,'1'],[200,'2'],[300,'3'],[400,'4'],[500,'5']]){const y=vinkY(hojd(w,D)-e0,w.fov);if(y>88)break;s+=`<g transform="translate(0 ${y.toFixed(1)})">${vinkel(D===100?4:3)}${D%200?'':'<path d="M-15 0H-7M7 0H15"/>'}<text x="${D%200?-22:19}" y="2">${t}</text></g>`}
 for(let i=1;i<=5;i++)for(const e of[-1,1]){const x=e*i*Math.tan(.01)/Math.tan(w.fov*Math.PI/360)*115;s+=`<path d="M${x.toFixed(1)} ${i%5?-2:-4}V0"/>`}
 let st='<path d="M-78 42H-26"/>',pts='';for(const D of[200,300,400,500,700,1000]){const x=-78+52*(1-(D-200)/800),yy=vinkY(2.7/D,w.fov);pts+=(pts?'L':'M')+x.toFixed(1)+' '+(42-yy).toFixed(1);st+=`<text x="${x.toFixed(1)}" y="49" text-anchor="middle">${D/100}</text>`}st+=`<path d="${pts}"/><text x="-52" y="56" text-anchor="middle">2,7</text>`;
 return `<svg viewBox="-100 -100 200 200" stroke="#0b0b0a" stroke-width=".7" fill="none" font-size="6" font-family="Arial"><g>${s}</g><path d="M0 -100V-26M-100 0H-62M62 0H100"/><g>${st}</g></svg>`.replace(/<text /g,'<text fill="#0b0b0a" stroke="none" ')};
RET.grg18=()=>`<svg viewBox="-100 -100 200 200" fill="none" stroke="#ff5a2a" stroke-width=".8"><circle r="1.3" fill="#ff5a2a" stroke="none"/><path d="M-13 0H-5M5 0H13M0 5V13"/><path d="M-60 -46V-54H-52M52 -54H60V-46M60 46V54H52M-52 54H-60V46" stroke="#cfd6cf" stroke-opacity=".5"/></svg>`;
RET.rb57=()=>`<svg viewBox="-100 -100 200 200" fill="none" stroke="#0b0c0b" stroke-width=".9"><path d="M-100 0H-14M14 0H100M0 100V14"/><path d="M-14-9V-14H-9M9-14H14V-9M14 9V14H9M-9 14H-14V9" stroke-width="1.3"/><circle r=".9" fill="#0b0c0b" stroke="none"/><path d="M-40-2V2M-27-1.5V1.5M27-1.5V1.5M40-2V2M-1.5 27H1.5M-2 40H2"/></svg>`;
RET.ag90=()=>{let s='';for(let i=1;i<=8;i++)for(const e of[-1,1])s+=`<circle cx="${e*i*6}" r=".7"/><circle cy="${e*i*6}" r=".7"/>`;return `<svg viewBox="-100 -100 200 200" stroke="#0a0a0a" fill="none"><path stroke-width=".3" d="M-54 0H54M0-54V54"/><path stroke-width="2" d="M-100 0H-54M54 0H100M0 54V100M0-100V-54"/><g fill="#0a0a0a" stroke="none">${s}</g></svg>`};
const sktE=document.createElement('div');sktE.id='skt';sktE.hidden=true;$('scope').after(sktE);let retNu='';
function siktHud(w,sco){if(sco){const k=w.id+(w.id==='rpg7'?w.ai:'');if(retNu!==k){retNu=k;$('scope').firstElementChild.outerHTML=RET[w.id]?RET[w.id](w):svg0}}const on=sco&&w.id==='grg18';sktE.hidden=!on;if(on){if(!(frames%5))SKT.d=skDist();const p=prj(w),las=SKT.last&&SKT.lw===w.id,D=las?SKT.last:SKT.d;sattT(sktE,`<b>${D?Math.round(D)+' m':'----'}</b><i>${las?'LÅST':'LASER'}</i><span>${p.n}</span><span>${p.lag?p.lag[w.mi||0].toUpperCase():p.k.toUpperCase()}</span><span>${w.rl0?'LADDAR':w.mag?'KLAR':'TOM'}</span>`)}else if(!zoom&&SKT.last&&SKT.lw===w.id&&!w.mag)SKT.last=0}
