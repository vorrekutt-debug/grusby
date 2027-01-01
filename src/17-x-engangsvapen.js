/* ───────────── Engångsvapen ─────────────
   Pansarskott m/86 och Robot 57 är rör som görs skjutklara en gång, avfyras en gång och kastas.
   w.pa: när handgreppen började, w.klar: skjutklart, w.tub: tomt rör i handen.
   Robot 57 styrs varken av skytten eller av en målsökare. Medan skytten följer målet mäter vapnet hur fort siktet vrids. Efter skottet
   flyger roboten själv längs siktlinjen så som den kommer att vrida sig (PLOS, predicted line of sight). */
/* vänsterhandens väg: [tid 0–1, x, y, z] från viloläget, och ljuden [tid, namn, tonhöjd] */
const ENGV={
 pskott86:{h:[[0,0,0,0],[.1,-.035,.075,.1],[.19,-.035,.075,.1],[.29,-.2,-.02,.16],[.4,0,.13,.14],[.47,0,.15,.13],[.56,0,.14,-.14],[.62,0,.16,-.15],[.74,.035,.145,.22],[.84,.035,.145,.13],[.9,.05,.12,.13],[1,0,0,0]],
  l:[[.17,'sprint'],[.43,'siktupp',1],[.59,'siktupp',1.15],[.8,'spann']],s:[[.02,'Drar säkringssprinten'],[.36,'Fäller upp siktena'],[.68,'Spänner']]},
 rb57:{h:[[0,0,0,0],[.12,-.045,.055,.18],[.22,-.045,.055,.18],[.34,-.24,-.03,.2],[.48,-.07,.14,.12],[.64,-.09,.18,.12],[.78,0,.17,.19],[.88,0,.165,.19],[1,0,0,0]],
  l:[[.2,'sprint57'],[.55,'sikt57'],[.84,'lage57']],s:[[.02,'Drar säkringssprinten'],[.4,'Fäller ut siktet'],[.72,'Väljer läge: OTA']]}};
/* vilket fordon följer skytten? w.lm: målet, w.lt: hur länge det legat i siktet */
function plosMal(w){if(!w.klar||P.ads<.7){w.lm=null;w.lt=0;return}if(now<(w.lk||0))return;const dt=now-(w.lk||now)+.1;w.lk=now+.1;const E=camera.position,d=camera.getWorldDirection(V());let b=null,bk=0;for(const c of[...vehs.filter(v=>v.team||MODE===0),...tanks,...foeV,...cars]){if(!c||c.dead||c.gone||c===P.tank)continue;const e=V(c.pos.x,c.pos.y+1,c.pos.z).sub(E),D=e.length();if(D<15||D>820)continue;const a=Math.acos(clamp(e.dot(d)/D,-1,1)),g=Math.atan(2.8/D)+.02;if(a>g)continue;const k=(c.kind==='car'?.5:1)*(1.3-a/g);if(k>bk&&clearLine(E,V(c.pos.x,c.pos.y+1.6,c.pos.z),pBody,c)){bk=k;b=c}}
 if(b&&b===w.lm){const f=w.lt<.9;w.lt+=dt;if(f&&w.lt>=.9)snd.beep();else if(w.lt<.9&&lim('plp',190))snd.click(0,2300)}else if(b){w.lm=b;w.lt=0}else if(w.lm&&(w.lt-=dt*1.6)<0){w.lm=null;w.lt=0}}
function engSteg(w){const e=ENGV[w.id];if(w.plos){plosMat(w);plosMal(w)}
 if(!w.mag){if(w.tub||w.rl0)return true;if(w.res&&now-P.sw>.3){reload();return false}if(firing&&now>w.nx){firing=false;w.nx=now+.6;note('Slut. Hämta nya vid en ammunitionslåda',1800)}return false}
 if(w.klar)return true;if(w.rl0)return true;
 if(!w.pa){if(now-P.sw<.35)return false;w.pa=now;w.pl=-1;w.da=w.mi===1}
 const t=(now-w.pa)/w.pt;if(firing)firing=false;for(const[a,k,r]of e.l)if(w.pl<a&&t>=a)gplay(k,.95,{rate:r||1,wet:.05});for(const[a,s]of e.s)if(w.pl<a&&t>=a)note(s,900);w.pl=t;
 if(t<1)return false;w.pa=0;w.klar=true;hudW();note(w.plos?'Skjutklar. Följ målet i siktet innan du skjuter':'Skjutklart',1500);return true}
/* det tomma röret blir ett föremål på marken */
const TUBER=[];
function kastaTub(w){w.tub=false;const g=new THREE.Group(),k=wg(w);for(const c of k.children)if(c.isMesh&&!c.noIcon&&c.material!==vmHand&&c.material!==vmSl&&c!==k.pin){const m=new THREE.Mesh(c.geometry,M.matte);m.position.copy(c.position);m.rotation.copy(c.rotation);m.castShadow=true;g.add(m)}scene.add(g);
 const p=eyeP().add(camV(.2,-.16,-.45)),q=camera.quaternion,v=camV(R(1.6,2.4),1.7,-1.2).add(P.vel),b=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(q).setLinvel(v.x,v.y,v.z).setAngvel({x:R(-2,2),y:R(-5,-2),z:R(-2,2)}).setAngularDamping(.6));
 world.createCollider(CD.cuboid(.055,.055,.46).setDensity(600).setFriction(.8).setCollisionGroups(0x0002fffd),b);TUBER.push({g,b,n:0});if(TUBER.length>8){const o=TUBER.shift();scene.remove(o.g);world.removeRigidBody(o.b)}
 if(w.res&&W[P.cur]===w)reload();else if(!w.res)note('Sista röret. Hämta nya vid en ammunitionslåda',2200);hudW()}
function stepTuber(){for(const o of TUBER){o.g.position.copy(o.b.translation());o.g.quaternion.copy(o.b.rotation());const v=o.b.linvel(),s=Math.hypot(v.x,v.y,v.z);if(o.s-s>1.3&&o.n++<4)gplay('tub',clamp((o.s-s)*.3,.2,1),{p:o.g.position,ref:5});o.s=s}}
/* handgreppen i förstapersonsvyn */
function engVy(w,g){const e=ENGV[w.id],t=w.klar||w.tub?1:w.pa?clamp((now-w.pa)/w.pt,0,1):0,K=e.h;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],u=sstep(a[0],b[0],t),on=w.pa?sstep(0,.1,t)-sstep(.9,1,t):0;
 g.lh.position.set(lerp(a[1],b[1],u),lerp(a[2],b[2],u),lerp(a[3],b[3],u));g.position.x-=.07*on;g.position.y+=.012*on;g.position.z-=.17*on;g.rotation.y+=.34*on;g.rotation.z+=.2*on;g.rotation.x+=.05*on;
 if(w.rl0){const r=(now-w.rl0)/w.rl;g.position.y-=.7*(1-sstep(.5,1,r));g.rotation.x-=.5*(1-sstep(.5,1,r))}
 if(!w.mag&&!w.tub&&!w.rl0)g.visible=false;
 if(w.id==='pskott86'){const d=sstep(.17,.29,t);g.pin.visible=t<.3;g.pin.position.set(-.05-.17*d,.012-.1*d,.06*d);g.sikB.rotation.x=T*(1-sstep(.41,.47,t));g.sikF.rotation.x=-T*(1-sstep(.57,.62,t));const s=sstep(.76,.84,t);g.spak.position.z=.1-.07*s;g.spak.rotation.z=-1.45*sstep(.84,.9,t)}
 else{const d=sstep(.2,.34,t);g.pin.visible=t<.35;g.pin.position.set(-.064-.2*d,-.01-.1*d,.02+.05*d);g.sikt.rotation.z=1.5*(1-sstep(.5,.64,t))}}
/* ── Robot 57 ── */
const siktV=(y,p)=>V(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));
function plosMat(w){const L=w.sp0||(w.sp0=[]);if(!w.klar||P.ads<.7){L.length=0;return}if(L.length&&now-L.at(-1)[0]<.03)return;L.push([now,P.yaw,P.pitch]);while(now-L[0][0]>2.4)L.shift()}
/* vinkelhastighet: rak linje anpassad till de senaste 2,4 sekunderna */
function plosW(w){const L=w.sp0||[],n=L.length;if(n<12)return[0,0,0];let a=0,b=0,c=0;for(const q0 of L){a+=q0[0];b+=q0[1];c+=q0[2]}a/=n;b/=n;c/=n;let s=0,y=0,p=0;for(const q0 of L){const d=q0[0]-a;s+=d*d;y+=d*(q0[1]-b);p+=d*(q0[2]-c)}return[clamp(y/s,-.6,.6),clamp(p/s,-.3,.3),now-L[0][0]]}
/* Med ett mål i siktet räknar roboten med målets rörelse hela vägen. Utan mål flyger den rakt längs siktlinjen, för hus och skyttevärn. */
function plosData(w){const[y,p,T0]=plosW(w),E=eyeP(),d=siktV(P.yaw,P.pitch);let mal=w.lm&&!w.lm.dead&&w.lt>.25?w.lm:null,b=.9988;if(!mal)for(const c of[...vehs.filter(v=>v.team||MODE===0),...tanks,...foeV,...cars])if(c&&!c.dead&&!c.gone&&c!==P.tank){const e=V(c.pos.x,c.pos.y+1,c.pos.z).sub(E),k=e.dot(d)/e.length();if(k>b){b=k;mal=c}}w.sp0.length=0;const da=!!w.da||!mal;if(!w.da&&!mal)note('Inget fordon i siktet: roboten går rakt på',1500);
 return{plos:true,...(da?{pen:330}:{}),E,y0:P.yaw,p0:P.pitch,wy:0,wp:0,da,s:0,mal,life:12}}
/* första biten längs siktlinjen, sedan mot målet: över taket i OTA, mot sidan i DA */
function plosSteg(o,dt){const v=clamp(o.v.length(),40,200),l=Math.max(5,v*.14);o.s=o.p.distanceTo(o.E);let w;const m=o.mal;if(m&&!m.dead&&!m.gone){const mv=o.mv||(o.mv=V()),q0=o.mp;if(q0)mv.lerp(tP.copy(m.pos).sub(q0).divideScalar(Math.max(dt,.001)).clampLength(0,40),.2);(o.mp||(o.mp=V())).copy(m.pos);const D=Math.hypot(m.pos.x-o.p.x,m.pos.z-o.p.z),t=D/Math.max(v,60);w=V(m.pos.x+mv.x*t,m.pos.y+(o.da?1:2.9)+mv.y*t,m.pos.z+mv.z*t);if(!o.da&&D>24){/* hög bana fram till målet så att murar och bilar inte tar emot */w.y+=Math.min(4,D*.05)}if(o.s<9)w=siktV(o.y0,o.p0).multiplyScalar(o.s+l).add(o.E);const n=w.sub(o.p).normalize(),d=o.v.clone().normalize();d.lerp(n,Math.min(1,(D<30?16:8)*dt)).normalize();o.v.copy(d.multiplyScalar(v))}
 else{w=siktV(o.y0,clamp(o.p0,-1.4,1.4)).multiplyScalar(o.s+l).add(o.E);o.v.copy(w.sub(o.p)).setLength(v)}if(o.s>1000)o.life=0}
/* OTA: magnet- och avståndssensorn känner fordonet under sig och utlöser laddningen nedåt */
function plosSens(o,d,l){if(o.da||o.s<20)return null;for(const c of[...foeV,...vehs.filter(v=>v.team),...tanks,o.mal]){if(!c||c.dead||c.gone||c===P.tank)continue;const e=V().copy(c.pos).sub(o.p),k=e.x*d.x+e.z*d.z;if(k<-.5||k>l+.3)continue;const q0=o.p.clone().addScaledVector(d,Math.max(0,k)),h=q0.y-c.pos.y;if(Math.hypot(q0.x-c.pos.x,q0.z-c.pos.z)>2.3||h<.2||h>6)continue;
  const n=V(0,1,0),ner=V(0,-1,0),tr=V(c.pos.x,Math.min(q0.y,c.pos.y+1.1),c.pos.z);if(c.kind==='car')c.damage(300,tr,ner,'x');else{c.strikeAt(tr,n,ner,o.pen,P);/* strålen går rakt ned genom taket, där pansaret är tunnast */const k=c;todo.push({t:now+.12,f:()=>{if(!k.dead)k.hurt(k.kind==='tank'?70:120,P)}})}o.ex=c.body;for(let i=0;i<9;i++)puff({p:q0.clone().lerp(tr,i/9),s0:.5,s1:.15,l:.12,c:[14,8,3],a:1,add:1});return q0}return null}
/* i siktet: läge och hur länge målet följts */
const plosEl=document.createElement('div');plosEl.id='plos';plosEl.hidden=true;plosEl.innerHTML='<b></b><i></i><span></span>';$('scope').after(plosEl);
function plosHud(w,sco){const on=sco&&w.plos&&w.klar;plosEl.hidden=!on;if(!on)return;const k=w.lm?clamp(w.lt/.9,.08,1):0;plosEl.children[0].textContent=w.da?'DA':'OTA';plosEl.children[1].style.setProperty('--k',k*100+'%');plosEl.children[2].textContent=k>=1?'Mål låst':w.lm?'Låser':'Sök fordon';plosEl.classList.toggle('ok',k>=1)}
