/* ───────────── Dörrar ─────────────
   Alla dörrar (DORR i 09) är delar i husens bärighetsgraf som vrids kring gångjärnet eller löper i sidled.
   F öppnar och stänger, hukad öppnar tyst på glänt, sprint slår upp dörren. Låsta dörrar bryts med kofot, sparkas in eller får låset bortskjutet.
   D.a: nuvarande vinkel (eller meter för skjutgrindar), D.mal: dit den är på väg, D.fart: rad/s. */
const AKT=new Set(),DL=V(),DQ=new THREE.Quaternion(),DGRP=(32<<16)|0xffff,UTAN_DORR=(0xffff<<16)|(0xffff&~32),MAXV=1.72;let bryt=null,sparkT=0,dorrAI=0,narD=null,narT=0;
/* bladets läge ur vinkeln: kropp, bild och kulhål följer med */
function dorrPose(D){const p=D.pc;if(!p.alive)return;const a=D.a0+(D.skjut?0:D.a),c=Math.cos(a),s=-Math.sin(a),u=D.w/2-(D.skjut?D.a:0);p.lp.set(D.x+c*u,D.y+D.h/2,D.z+s*u);p.pos.copy(p.lp).applyQuaternion(D.H.yaw).add(D.H.o);if(!D.skjut)p.q.copy(D.H.yaw).multiply(DQ.setFromAxisAngle(YAW,a));
 const C=Math.abs(c),N=Math.abs(s),t=p.size.z;p.e.set((C*D.w+N*t)/2,D.h/2,(N*D.w+C*t)/2);if(p.c){p.c.setTranslation(p.pos);p.c.setRotation(p.q)}if(p.id>=0)p.pool.set(p.id,p.pos,p.q,p.size);if(p.dec)clearDecals(p)}
/* åt vilket håll bladet ska svänga för att gå bort från punkten p */
function franHall(D,p){if(D.skjut)return 1;DL.copy(p).sub(D.H.o).applyQuaternion(DQ.copy(D.H.yaw).invert());return-Math.sin(D.a0)*(DL.x-D.x)-Math.cos(D.a0)*(DL.z-D.z)>0?-1:1}
function dorrTill(D,mal,fart=2.6,las=D.las){if(!D.pc.alive)return;D.mal=mal;D.fart=fart;D.las=las;NET.ev('dorr',D.i,mal,fart,las?1:0);if(D.H.awake||D.H.still)AKT.add(D);else{D.a=mal;dorrPose(D)}}
const dMax=D=>D.skjut?D.w*.94:MAXV,dStangd=D=>Math.abs(D.a)<.06&&D.mal===0;
/* står någon i vägen när dörren går igen? */
function dorrIVagen(D){const p=D.pc.pos,n=q0=>Math.abs(q0.y-p.y)<1.7&&Math.hypot(q0.x-p.x,q0.z-p.z)<D.w*.5+.32;return!P.dead&&n(P.pos)||sols.some(s=>!s.dead&&n(tP.copy(s.pos).setY(s.pos.y+.9)))}
function stepDorrar(dt){for(const D of AKT){if(!D.pc.alive){AKT.delete(D);continue}const k=D.mal-D.a,st=D.fart*(D.skjut?.75:1)*dt;if(D.mal===0&&Math.abs(D.a)<1.1&&dorrIVagen(D))continue;
  if(Math.abs(k)<=st){D.a=D.mal;AKT.delete(D);const p=D.pc.pos,m=D.pc.mat==='metal';if(D.mal===0){snd.click(0,m?500:900);nz(near(p),.1,m?900:420,90,1.1/(3+near(p)),'lowpass',1,.5)}else if(D.fart>6){snd.crash(p,m?1.1:.7);const d=near(p);shake=Math.min(1.6,shake+.35/(1+d*.4));bitsFrom(D.pc,4,V());dust(p,m?'concrete':'plaster',.5,2);D.mal=D.a-Math.sign(D.a)*.22;D.fart=1.1;AKT.add(D)}else if(D.skjut)snd.thud(p,.5)}
  else D.a+=Math.sign(k)*st;dorrPose(D)}
 stepBryt(dt);
 if(now<dorrAI||NET.cli)return;dorrAI=now+.2;/* soldater öppnar för sig själva, låsta dörrar sparkar de in */
 for(const D of DORR){if(!D.H.awake||!D.pc.alive||Math.abs(D.a)>.7||AKT.has(D))continue;const p=D.pc.pos;for(const s of sols){if(s.dead||s.ride||Math.abs(s.pos.y+.9-p.y)>1.3)continue;const L=Math.hypot(s.pos.x-p.x,s.pos.z-p.z);if(L>(D.skjut?3:1.35))continue;const v=Math.hypot(s.wx||0,s.wz||0);if(v<.3)continue;
   if(D.las){D.aiT=D.aiT||now+1.1;if(now<D.aiT)break;D.aiT=0;brytUpp(D);dorrTill(D,franHall(D,s.pos)*dMax(D),9,false);noise(p,30,s)}else dorrTill(D,franHall(D,s.pos)*dMax(D),s.st==='idle'?2.2:5);break}}}
/* låset ger efter: flisor ur karmen */
function brytUpp(D){const p=lasP(D);D.las=false;D.hogg=0;if(D.pc.mat==='metal')sparks(p,16,[9,6,2.5],6);else for(let i=0;i<14;i++)bit(p,V(R(-2.5,2.5),R(0,2.5),R(-2.5,2.5)),R(.01,.04),[.5,.38,.24],.25);snd.hit(p,D.pc.mat==='metal'?'metal':'wood')}
function lasP(D){const a=D.a0+(D.skjut?0:D.a),u=D.w*.9-(D.skjut?D.a:0);return V(D.x+Math.cos(a)*u,D.y+Math.min(1.05,D.h*.45),D.z-Math.sin(a)*u).applyQuaternion(D.H.yaw).add(D.H.o)}
/* dörren spelaren tittar på, inom räckhåll */
function hittaDorr(){if(P.dead||P.tank||P.lad||P.man)return null;const E=camEye(),d=aimDir();let b=null,bk=0;for(const D of DORR){if(!D.pc.alive||!(D.H.awake||D.H.still))continue;const p=D.pc.pos,r=D.skjut?4.4:2.1,y=E.y-p.y;if(Math.abs(p.x-E.x)>r+1||Math.abs(p.z-E.z)>r+1||y>D.h/2+.9||y<-D.h/2-.3)continue;const v=DL.set(p.x-E.x,0,p.z-E.z),L=v.length();if(L>r)continue;const h=Math.hypot(d.x,d.z)||1,k=L<.45?.8:(v.x*d.x+v.z*d.z)/L/h;if(k>.62&&k-L*.12>bk-(b?0:9)){b=D;bk=k-L*.12}}return b}
function sokDorr(){if(now>=narT){narT=now+.1;narD=hittaDorr()}return narD?.pc.alive?narD:null}
function dorrText(){if(bryt)return'Bryter upp låset '+Math.round(clamp((now-bryt.t0)/3.2,0,1)*100)+' %';if(!P.dead&&!P.tank&&BRO.hel&&!TAND.dead&&Math.hypot(P.pos.x-TAND.g.position.x,P.pos.z-TAND.g.position.z)<1.8)return'F: spräng Tranebergsbron';const D=sokDorr();if(!D)return'';const n=D.skjut?'grinden':'dörren';return D.las?`Låst. F: bryt med kofot   Q: sparka in   Skjut sönder låset`:Math.abs(D.a)>.06?`F: stäng ${n}`:P.crouchOn&&!D.skjut?`F: öppna ${n} på glänt`:`F: öppna ${n}`+(D.skjut?'':'   Q: sparka upp')}
/* F: sant om något användes */
function anvand(){if(P.dead||P.tank||P.lad||P.man||P.band)return false;if(BRO.hel&&!TAND.dead&&Math.hypot(P.pos.x-TAND.g.position.x,P.pos.z-TAND.g.position.z)<1.8){snd.click(0,700);snd.click(.18,300);todo.push({t:now+.3,f:()=>sprangBro()});return true}
 narT=0;const D=sokDorr();if(!D)return false;const p=D.pc.pos;
 if(D.las){if(!bryt){bryt={D,t0:now,n:0,p:P.pos.clone()};firing=false;noZ()}return true}
 if(Math.abs(D.a)>.06){dorrTill(D,D.a!==D.mal&&D.mal===0?Math.sign(D.a)*dMax(D):0,P.crouchOn?1.1:2.8);noise(p,P.crouchOn?2:7,P);return true}
 const s=franHall(D,P.pos);if(D.skjut){dorrTill(D,dMax(D),2.2);noise(p,22,P);nz(near(p),1.8,700,300,.12,'bandpass',3,.5)}else if(P.crouchOn){dorrTill(D,s*.5,.8);noise(p,1.5,P);nz(near(p),.5,900,1300,.018,'bandpass',9,.4)}else if(P.run){dorrTill(D,s*dMax(D),10);noise(p,26,P)}else{dorrTill(D,s*dMax(D),3);noise(p,7,P);snd.click(0,1100);nz(near(p),.4,600,1000,.03,'bandpass',8,.5)}return true}
function stepBryt(dt){if(!bryt)return;const b=bryt,D=b.D;if(P.dead||P.tank||firing||!D.pc.alive||!D.las||P.pos.distanceTo(b.p)>.9){bryt=null;return}
 if(now-b.t0>b.n*.55){b.n++;const p=lasP(D);snd.hit(p,b.n%2||D.pc.mat==='metal'?'metal':'wood');nz(near(p),.3,500,1100,.08,'bandpass',6,.4);noise(p,15,P);shake=Math.min(1.6,shake+.05);P.rx+=.5}
 if(now-b.t0>3.2){bryt=null;brytUpp(D);snd.crash(D.pc.pos,.4);noise(D.pc.pos,20,P);if(D.skjut)dorrTill(D,dMax(D),2.2,false);else dorrTill(D,franHall(D,P.pos)*.4,2,false)}}
/* Q: spark. Trädörrar ger vika på en eller två, ståldörrar kräver flera */
function spark(){if(P.dead||P.tank||P.lad||P.man||P.band||now<sparkT)return;sparkT=now+.75;P.rx+=2.4;P.pitch-=.03;shake=Math.min(1.6,shake+.35);nz(0,.12,500,90,.25,'lowpass',1,.2);narT=0;const D=sokDorr();
 if(!D){const d=aimDir(),h=cast(camEye(),d,1.7),o=h?.collider&&colMap.get(h.collider.handle);if(o?.kind==='piece'&&o.mat==='glass')shatter(o,d.multiplyScalar(4));else if(o?.kind==='prop'&&o.ft&&!NET.cli){freeProp(o,d.setY(.25).multiplyScalar(Math.min(160,o.body.mass()*4)));snd.thud(o.g.position,.6)}return}
 const p=D.pc.pos,m=D.pc.mat==='metal';snd.crash(p,m?1.2:.9);shake=Math.min(1.6,shake+.4);noise(p,32,P);dust(lasP(D),'plaster',.4,2);if(D.skjut)return;
 if(D.las){D.hogg+=m?.22:R(.55,1.1);if(D.hogg<1){bitsFrom(D.pc,5,V());note(m?'Ståldörren står emot':'Låset ger med sig, en gång till',1100);return}brytUpp(D)}dorrTill(D,franHall(D,P.pos)*dMax(D),11,false);
 /* den som står bakom får dörren på sig */if(!NET.cli)for(const s of[...sols])if(s.team&&!s.dead&&Math.abs(s.pos.y+.9-p.y)<1.2&&Math.hypot(s.pos.x-p.x,s.pos.z-p.z)<1.25)s.hurt(18,aimDir().multiplyScalar(2),P)}
/* kula i låskolven: en grov kula räcker, lättare kräver två */
function dorrSkott(D,p,dmg){if(NET.cli||!D.las||p.distanceTo(lasP(D))>.3)return;D.hogg+=dmg/42;if(D.hogg<1)return;brytUpp(D);dorrTill(D,(Math.random()<.5?-1:1)*(D.skjut?.5:.18),1.6,false)}
