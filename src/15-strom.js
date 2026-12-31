/* ───────────── Elnät ─────────────
   Varje stadsdel matas av en nätstation. Slås den ut slocknar gatlyktor, skyltar och fönster i hela stadsdelen. */
const MORKT=new Set();
function strombort(sek,tyst){if(MORKT.has(sek))return;MORKT.add(sek);NET.ev('strom',sek);if(!tyst){feed('Strömmen borta i '+sek);snd.click(0,90)}for(const m of NATLJUS){const s=m.userData.sek;if(s!==sek)continue;m.visible=false}}

/* Blåljus, stationernas belysning */
let ljT=0;function stepLjus(){const t=now*2.1,b=x=>{const f=((x%1)+1)%1;return f<.08||f>.16&&f<.24?14:.15};BLA[0].emissiveIntensity=b(t);BLA[1].emissiveIntensity=b(t+.5);if(now<ljT)return;ljT=now+.25;let n=null,d=22;for(const p of STNL){const L=p.distanceTo(camera.position);if(L<d){d=L;n=p}}if(n)rumL.position.copy(n);rumL.intensity=n?16*sstep(22,13,d):0}
