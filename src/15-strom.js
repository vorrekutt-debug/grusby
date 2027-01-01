/* ───────────── Elnät ─────────────
   Varje stadsdel matas av en nätstation. Slås den ut slocknar gatlyktor, skyltar och fönster i hela stadsdelen. */
const MORKT=new Set();
function strombort(sek,tyst){if(MORKT.has(sek))return;MORKT.add(sek);NET.ev('strom',sek);if(!tyst){feed('Strömmen borta i '+sek);snd.click(0,90)}for(const m of NATLJUS){const s=m.userData.sek;if(s!==sek)continue;m.visible=false}for(const l of LYKT0)if(l.sek===sek)l.m.visible=false;if(MORKT.size>=4&&utEl.value>0&&!strombort.ute){strombort.ute=1;for(let i=0;i<9;i++)todo.push({t:now+1+i*.13,f(){utEl.value=i===8?0:Math.random()<.5?.15:.8}});if(!tyst)todo.push({t:now+2.4,f:()=>feed('Storstörning: hela innerstaden är mörklagd')})}}

/* Blåljus, stationernas belysning */
let ljT=0;function stepLjus(){const t=now*2.1,b=x=>{const f=((x%1)+1)%1;return f<.08||f>.16&&f<.24?14:.15};BLA[0].emissiveIntensity=b(t);BLA[1].emissiveIntensity=b(t+.5);if(now<ljT)return;ljT=now+.25;let n=null,d=22;for(const p of STNL){const L=p.distanceTo(camera.position);if(L<d){d=L;n=p}}if(n)rumL.position.copy(n);rumL.intensity=n?16*sstep(22,13,d):0}

/* ── Natt: gatlyktornas ljuspölar, tända skärmar och ficklampan ── */
const nattL=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xffb066,0,26,1.7);scene.add(l);return l});
const fickL=new THREE.SpotLight(0xf2f5ff,0,70,.42,.55,1.4);fickL.position.set(.16,-.12,.1);fickL.target.position.set(0,0,-10);camera.add(fickL,fickL.target);let fickPa=false,ntT=0;
function ficklampa(){fickPa=!fickPa;snd.click(0,fickPa?1700:1200);fickL.intensity=fickPa?150:0}
function stepNatt(){const nt=nattU.value,on=sstep(.3,.6,nt),el=utEl.value;M.lamp.emissiveIntensity=.25+on*7;lyktGl.emissiveIntensity=on*9*el;if(fickPa&&(P.dead||P.tank))ficklampa();
 if(now<ntT)return;ntT=now+.3;if(on<=0){for(const l of nattL)l.intensity=0;return}const cx=camera.position.x-Math.sin(P.yaw)*7,cz=camera.position.z-Math.cos(P.yaw)*7,L=[];for(const l of LYKT0)if(l.m.visible){const d=Math.hypot(l.p.x-cx,l.p.z-cz);if(d<75)L.push([d,l.p.x,l.p.y,l.p.z])}
 if(el>.1){const a=Math.floor((cx+2048)/UT_CELL),b=Math.floor((cz+2048)/UT_CELL);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const e of utI.get((i<<8)|j)||[])if(!e.bort&&(e.t==='lykta'||e.t==='hangl')){const k=e.t==='lykta'?1.4:0,x=e.x+Math.sin(e.h)*k,z=e.z+Math.cos(e.h)*k,d=Math.hypot(x-cx,z-cz);if(d<75)L.push([d,x,k?e.y+5.6:e.y-.9,z])}}
 for(const e of STRAL)if(!e.bort){const x=e.x+Math.sin(e.h)*2.5,z=e.z+Math.cos(e.h)*2.5,d=Math.hypot(x-cx,z-cz)*.7;if(d<60)L.push([d,x,e.y+4,z])}L.sort((a,b)=>a[0]-b[0]);nattL.forEach((l,i)=>{const e=L[i];if(!e){l.intensity=0;return}l.position.set(e[1],e[2],e[3]);l.intensity=on*95*sstep(75,50,e[0])})}
