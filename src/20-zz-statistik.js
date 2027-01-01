/* ───────────── Svårighet, medaljer och statistik ─────────────
   Alla egna fällda fiender passerar feed(), både hos värden och hos en ansluten, så räkningen hänger där. */
const SVN=['Lätt','Normal','Svår'],SVD=[.5,1,1.4],SVS=[1.55,1,.74];let svarN=clamp(parseInt(store.get('grusby-svar')??'1')||0,0,2);
const svRad=document.createElement('div');svRad.className='row';svRad.setAttribute('role','group');svRad.setAttribute('aria-label','Svårighet');svRad.innerHTML='<span>Svårighet</span>'+SVN.map((n,i)=>`<button type="button" aria-pressed="${i===svarN}">${n}</button>`).join('');$('v0').parentNode.before(svRad);
[...svRad.querySelectorAll('button')].forEach((b,i,L)=>b.onclick=()=>{svarN=i;store.set('grusby-svar',i);L.forEach((e,j)=>e.setAttribute('aria-pressed',j===i))});
const ST0=()=>({skott:0,traff:0,huvud:0,fallda:0,fordon:0,flyg:0,hus:0,langst:0,t:now}),STAT=ST0(),REK=(()=>{try{return{fallda:0,vag:0,langst:0,fordon:0,hus:0,...JSON.parse(store.get('grusby-rek')||'{}')}}catch{return{fallda:0,vag:0,langst:0,fordon:0,hus:0}}})();
const medE=hudE('med'),stE=hudE('stat'),rekE=document.createElement('p');rekE.id='rek';$('play').parentNode.after(rekE);
let femN=0,medT=0,kedT=0,ked=0,sistD=0;const medL=[];
const medalj=(t,u='')=>{medL.push([t,u]);if(medL.length>3)medL.shift()};
function medFeed(t){const pv=MODE===3&&/ {2}/.test(t),sold=pv||/iende utslagen$/.test(t),flyg=/nedskjut(en|et)$/.test(t),ford=!sold&&!flyg&&/utslag(en|et)$/.test(t);if(!sold&&!flyg&&!ford)return;
 if(flyg){STAT.flyg++;medalj('Nedskjutning');return}if(ford){STAT.fordon++;REK.fordon++;medalj('Pansarknäckare',t.replace(/ utslag.*/,''));return}
 STAT.fallda++;REK.fallda++;if(MODE!==3&&!(++femN%5)){ARS.tom.cd=0;if(!W.includes(ARS.tom)){W.push(ARS.tom);barDraw()}hudW();medalj('Tomahawk klar','Fem fällda')}const D=Math.round(sistD);sistD=0;if(/uvudträff/.test(t))STAT.huvud++;ked=now-kedT<4?ked+1:1;kedT=now;
 if(D>STAT.langst)STAT.langst=D;if(D>REK.langst&&D>=60){REK.langst=D;medalj('Nytt rekord','Längsta träff '+D+' m')}else if(D>=150)medalj('Långskott',D+' m');
 if(ked===2)medalj('Dubbel');else if(ked===3)medalj('Trippel');else if(ked===5)medalj('Fem i rad')}
const rekSpara=()=>{try{store.set('grusby-rek',JSON.stringify(REK))}catch{}};
function rekRita(){rekE.textContent=REK.fallda?'Ditt rekord: våg '+REK.vag+', längsta träff '+REK.langst+' m. Totalt '+REK.fallda+' fällda, '+REK.fordon+' fordon och '+REK.hus+' rasade hus.':'Tryck Tab i spelet för att se alla tangenter.'}rekRita();
/* sammanställning när en våg är över */
function statVag(w){REK.vag=Math.max(REK.vag,w);rekSpara();rekRita();const p=STAT.skott?Math.round(100*Math.min(1,STAT.traff/STAT.skott)):0,L=[['Fällda',STAT.fallda],['Huvudträffar',STAT.huvud],['Träffsäkerhet',p+' %'],['Fordon',STAT.fordon],['Flyg och drönare',STAT.flyg],['Längsta träff',STAT.langst?STAT.langst+' m':'0'],['Rasade hus',STAT.hus]];stE.innerHTML='<h3>Våg '+w+'</h3>'+L.map(([a,b])=>`<p><span>${a}</span><b>${b}</b></p>`).join('');stE.hidden=false;todo.push({t:now+11,f(){stE.hidden=true}});Object.assign(STAT,ST0())}
function stepMed(){if(medL.length&&now>medT){const[t,u]=medL.shift();medE.innerHTML='<b></b><small></small>';medE.firstChild.textContent=t;medE.lastChild.textContent=u;medE.hidden=false;medE.style.animation='none';void medE.offsetWidth;medE.style.animation='';medT=now+1.7;tone(.09,660,660,.05,'triangle');tone(.22,990,990,.05,'triangle',.08)}else if(now>medT&&!medE.hidden)medE.hidden=true}
