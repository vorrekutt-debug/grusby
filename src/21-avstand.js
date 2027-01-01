/* ───────────── Avståndsstyrd laddning ─────────────
   Kartan delas i rutor om 40 m. Föremål och fasta delar i rutor utan spelare, soldater, fordon eller projektiler stängs av i fysiken
   och små föremål långt bort ritas inte. De väcks innan något når dem. */
const RUT=40,RUN=Math.ceil(GN/RUT)+1,rutA=new Uint8Array(RUN*RUN),rutI=(x,z)=>clamp((x+GH)/RUT|0,0,RUN-1)*RUN+clamp((z+GH)/RUT|0,0,RUN-1);let naT=0,FAST=null;
function rutPa(p,r){if(!(Math.abs(p.x)<GN&&Math.abs(p.z)<GN))return;for(let x=p.x-r;;x+=RUT){x=Math.min(x,p.x+r);for(let z=p.z-r;;z+=RUT){z=Math.min(z,p.z+r);rutA[rutI(x,z)]=1;if(z>=p.z+r)break}if(x>=p.x+r)break}}
function vack(o){if(o.on===0){o.on=1;o.body.setEnabled(true)}}
function stepNara(){if(now<naT)return;naT=now+.35;rutA.fill(0);rutPa(P.pos,95);for(const s of sols)if(!s.dead)rutPa(s.pos,s.pup&&!s.team?80:12);for(const L of[cars,tanks,vehs])for(const v of L)if(!v.gone&&!v.dead)rutPa(v.pos,22);for(const s of shells)rutPa(s.g.position,60);for(const s of toms)rutPa(s.p,45);
 const cx=camera.position.x,cz=camera.position.z;
 for(const o of objs){if(o.dead||o.gone)continue;const p=o.g.position,a=rutA[rutI(p.x,p.z)];if(a!==(o.on??1)){o.on=a;o.body.setEnabled(!!a)}if(!o.inst){const D=Math.hypot(p.x-cx,p.z-cz)*Math.min(1,camera.fov/74);o.g.visible=D<70+(o.rad||1)*75}}
 /* båtar, tåg och annat som rör sig på räls kostar varje steg, även långt bort */world.bodies.forEach(b=>{if(b.bodyType()<2||!b.numColliders())return;const k=colMap.get(b.collider(0).handle)?.kind,R0=k==='boat'?260:k==='mur'?150:0;if(!R0)return;const p=b.translation(),on=Math.hypot(p.x-P.pos.x,p.z-P.pos.z)<R0;if(on!==b.isEnabled())b.setEnabled(on)});
 if(!FAST){FAST=[];for(const H of structs)if(H.still)for(const p of H.p)FAST.push(p)}for(let i=FAST.length-1;i>=0;i--){const p=FAST[i];if(!p.alive||!p.c){FAST[i]=FAST[FAST.length-1];FAST.pop();continue}const a=rutA[rutI(p.pos.x,p.pos.z)];if(a!==(p.on??1)){p.on=a;p.c.setEnabled(!!a)}}}
/* före en explosion: allt inom räckhåll måste finnas i fysiken */
function vackNara(p,r){for(const o of objs)if(o.on===0&&!o.dead&&Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<r)vack(o)}
