/* ── Radiokartan ── norr uppåt. Utsnitt, mål och märken följer spelläget. Hjulet zoomar mot markören. */
const KS=640,kC=$('karta'),kX=kC.getContext('2d');kC.width=kC.height=KS*2;kX.scale(2,2);
/* hus som gett plats åt något annat redan från början räknas inte som rasade */
const kBytt=new Set(HUSU.filter(o=>o.bort));let kBg=null,kMx=KS/2,kMy=KS/2,KR=300,kCx=0,kCz=0,kLager=null,kNyckel='';
const KRM=980,kpx=v=>(v-kCx+KR)/(2*KR)*KS,kpz=v=>(v-kCz+KR)/(2*KR)*KS,kix=p=>p/KS*2*KR-KR+kCx,kiz=p=>p/KS*2*KR-KR+kCz;
/* målen i det läge som spelas just nu */
const kMal=()=>MODE===1?PUNKT.map(k=>({id:k.id,namn:k.namn,x:k.x,z:k.z,r:k.r,f:k.tagen})):MODE===2?SEC.map(s=>({id:s.id,namn:s.name,x:s.x,z:s.z,r:s.r,f:!!s.own})):[];
const KTITEL=['Fri lek: hela staden','Försvar: håll de blå punkterna','Erövring: ta de röda områdena','Spelare mot spelare: håll dig i zonen'];
/* utsnittet rymmer alla mål i läget, och spelaren */
function kVy(){if(MODE===3){kCx=(PVA.x0+PVA.x1)/2;kCz=(PVA.z0+PVA.z1)/2;KR=82;return}
 if(!warMode){kCx=(SPX[0]+SPX[1])/2;kCz=(SPZ[0]+SPZ[1])/2;KR=KRM;return}
 let a=P.pos.x,b=a,c=P.pos.z,d=c;for(const m of kMal()){a=Math.min(a,m.x-m.r);b=Math.max(b,m.x+m.r);c=Math.min(c,m.z-m.r);d=Math.max(d,m.z+m.r)}kCx=(a+b)/2;kCz=(c+d)/2;KR=clamp(Math.max(b-a,d-c)/2+40,90,KRM)}
function kZoom(inn){const x=kix(kMx),z=kiz(kMy),o=KR;KR=clamp(KR*(inn?.72:1/.72),50,KRM);const k=KR/o;kCx=x+(kCx-x)*k;kCz=z+(kCz-z)*k;if(KR===KRM){kCx=(SPX[0]+SPX[1])/2;kCz=(SPZ[0]+SPZ[1])/2}}
function kartBg(){const n=1200,km=kmT.image.getContext('2d').getImageData(0,0,KMN,KMN).data,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=(i+.5)/2-GH,Z=(j+.5)/2-GH,q=(j*n+i)*4,w=groundH(X,Z)<WATER;let b;if(w)b=[70,112,140];else{const s=clamp((landH(X,Z)-landH(X-1.5,Z-1.5))*22,-20,20),t=km[q+1]>90?[132,150,108]:km[q]>90?[184,176,160]:[226,220,204];b=[t[0]+s,t[1]+s,t[2]+s]}im.data.set([...b,255],q)}x.putImageData(im,0,0);return c}
/* allt som inte rör sig ritas en gång per utsnitt och när ett hus har rasat */
function kBotten(){const n=HUSU.reduce((a,o)=>a+(o.bort?1:0),0),key=[KR,kCx,kCz,MODE,n].join();if(key===kNyckel)return;kNyckel=key;if(!kLager){kLager=document.createElement('canvas');kLager.width=kLager.height=KS*2;kLager.getContext('2d').scale(2,2)}kBg=kBg||kartBg();
 const c=kLager.getContext('2d'),f=KS/(2*KR),hx=(o,k)=>{const w=o.w*f,d=o.d*f;c.fillRect(kpx(o.x)-w/2+k,kpz(o.z)-d/2+k,w,d)};c.fillStyle='#4f5f45';c.fillRect(0,0,KS,KS);c.imageSmoothingEnabled=true;c.drawImage(storK,kpx(-2048),kpz(-2048),4096*f,4096*f);c.drawImage(kBg,kpx(-GH),kpz(-GH),GH*2*f,GH*2*f);
 c.fillStyle='#4a4640';for(const[a,b,w,d]of FOOT)if(!HUSU.some(o=>o.karn&&!o.bort&&Math.abs(o.x-a)<1&&Math.abs(o.z-b)<1))c.fillRect(kpx(a-w),kpz(b-d),w*2*f,d*2*f);
 for(const o of HUSU){const x=kpx(o.x),y=kpz(o.z),m=Math.max(o.w,o.d)*f;if(x<-m||y<-m||x>KS+m||y>KS+m)continue;if(o.bort&&!kBytt.has(o)){c.fillStyle='#8c4a38';hx(o,0);if(m>7){c.strokeStyle='#3a1c14';c.lineWidth=1;const w=o.w*f/2,d=o.d*f/2;c.beginPath();c.moveTo(x-w,y-d);c.lineTo(x+w,y+d);c.moveTo(x+w,y-d);c.lineTo(x-w,y+d);c.stroke()}}else{c.fillStyle='#4a4640';hx(o,0);if(m>9){c.strokeStyle='#6d665c';c.lineWidth=.8;c.strokeRect(x-o.w*f/2,y-o.d*f/2,o.w*f,o.d*f)}}}
 /* skogen utanför spelplanen tonas ned */
 c.fillStyle='#1c241cb0';const x0=kpx(SPX[0]),x1=kpx(SPX[1]),y0=kpz(SPZ[0]),y1=kpz(SPZ[1]);c.beginPath();c.rect(0,0,KS,KS);c.rect(x0,y1,x1-x0,y0-y1);c.fill('evenodd')}
/* namn ritas bara där de får plats */
let kRut=[];const kPlats=(x,y,w,h)=>{const r=[x-w/2,y-h/2,x+w/2,y+h/2];if(r[0]<2||r[2]>KS-2||r[1]<20||r[3]>KS-36||kRut.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]))return false;kRut.push(r);return true};
function kText(c,t,x,y,st,vrid){c.font=st;const w=c.measureText(t).width+6;if(!kPlats(x,y,vrid?16:w,vrid?w:16))return;c.save();c.translate(x,y);if(vrid)c.rotate(-T);c.lineWidth=3;c.lineJoin='round';c.strokeStyle='#20241f';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.strokeText(t,0,0);c.fillText(t,0,0);c.restore()}
function setKarta(b){b=b&&!P.dead;if(b===kartaPa)return;kartaPa=b;kC.hidden=!b;if(b){kVy();setBygg(false);firing=false;kMx=clamp(kpx(P.pos.x),0,KS);kMy=clamp(kpz(P.pos.z),0,KS-36);snd.click(0,1400)}}
function ritaKarta(){if(!kartaPa)return;const c=kX,f=KS/(2*KR),F='Overpass,Arial';kBotten();c.drawImage(kLager,0,0,KS,KS);kRut=MODE===3?[]:[[0,KS-195,250,KS]];
 const mal=kMal(),ring=(x,y,r,a,b)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=a;c.fill();c.strokeStyle=b;c.lineWidth=2;c.stroke()};
 for(const m of mal){const x=kpx(m.x),y=kpz(m.z);ring(x,y,Math.max(11,m.r*f),m.f?'#d3301c66':'#00559f66',m.f?'#d3301c':'#0a6fd0');kRut.push([x-12,y-12,x+12,y+12]);c.fillStyle='#fff';c.strokeStyle='#000b';c.lineWidth=3;c.font='800 17px '+F;c.textAlign='center';c.textBaseline='middle';c.strokeText(m.id,x,y+1);c.fillText(m.id,x,y+1)}
 for(const m of mal)kText(c,m.namn,kpx(m.x),kpz(m.z)+Math.max(11,m.r*f)+10,'700 12px '+F);
 if(MODE===1){const s=(x,z,t)=>{c.fillStyle='#ffcd00';c.strokeStyle='#000';c.lineWidth=1;const X=kpx(x),Y=kpz(z);c.beginPath();c.moveTo(X,Y-6);c.lineTo(X+5.5,Y+4);c.lineTo(X-5.5,Y+4);c.closePath();c.fill();c.stroke();kText(c,t,X,Y-14,'600 10.5px '+F)};s(RBS.p.x,RBS.p.z,'Lavetten')}
 if(MODE!==3)for(const t of TGBS){const X=kpx(t.x),Y=kpz(t.z);c.fillStyle='#3d6b35';c.strokeStyle='#fff';c.lineWidth=1.2;c.fillRect(X-5,Y-3.5,10,7);c.strokeRect(X-5,Y-3.5,10,7);if(KR<420)kText(c,'Förråd',X,Y+12,'600 10.5px '+F)}
 if(HBJ.p&&KR<420&&MODE!==3)kText(c,'Harry B. James',kpx(HBJ.p.x),kpz(HBJ.p.z),'600 10.5px '+F);
 if(KR<330)for(const t of TBANA){const x=kpx(t[0]),y=kpz(t[1]);ring(x,y,6,'#0a4ea0','#fff');c.fillStyle='#fff';c.font='800 9px '+F;c.textAlign='center';c.textBaseline='middle';c.fillText('T',x,y+.5);kText(c,t[3],x,y+13,'600 10.5px '+F)}
 if(KR>230){for(const s of UTSEK){if(s[0]==='Tegelbacken')continue;const a=Math.max(s[1],SPX[0]),b=Math.max(s[2],SPZ[0]),d=Math.min(s[3],SPX[1]),e=Math.min(s[4],SPZ[1]);if(d-a>60&&e-b>60)kText(c,s[0],kpx((a+d)/2),kpz((b+e)/2),'700 13px '+F)}}
 for(const h of HUVUD){if(!h[5])continue;const n=h[0]==='n',lo=Math.max(h[2],(n?SPZ:SPX)[0],n?kCz-KR:kCx-KR),hi=Math.min(h[3],(n?SPZ:SPX)[1],n?kCz+KR:kCx+KR);if(hi-lo<KR*.35)continue;const m=(lo+hi)/2;if(h[1]<(n?SPX:SPZ)[0]||h[1]>(n?SPX:SPZ)[1])continue;kText(c,h[5],kpx(n?h[1]:m),kpz(n?m:h[1]),'600 10.5px '+F,n)}
 {const sett=new Set();for(const b of BROAR){if(b.rals||sett.has(b.namn))continue;const m=(b.a+b.b)/2,x=b.ax?m:b.p,z=b.ax?b.p:m;if(!iSpel(x,z))continue;sett.add(b.namn);kText(c,b.namn,kpx(x),kpz(z),'600 10.5px '+F)}}
 for(const o of objs)if(o.hind&&!o.dead){c.fillStyle='#222';c.fillRect(kpx(o.pos.x)-1.5,kpz(o.pos.z)-1.5,3,3)}
 for(const m of mines){if(MODE===3&&m.ag!==pvNr()&&!(PV.form&&pvLagAv(m.ag)===pvLagAv(pvNr())))continue;c.fillStyle='#b5301c';c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();c.arc(kpx(m.pos.x),kpz(m.pos.z),3,0,7);c.fill();c.stroke()}
 if(MODE===3&&PV.on){const w=(PVA.x1-PVA.x0)*PV.zon*f,d=(PVA.z1-PVA.z0)*PV.zon*f,x=kpx((PVA.x0+PVA.x1)/2)-w/2,y=kpz((PVA.z0+PVA.z1)/2)-d/2;c.fillStyle='#a0201066';c.beginPath();c.rect(0,0,KS,KS);c.rect(x,y+d,w,-d);c.fill('evenodd');c.strokeStyle='#ff5a45';c.lineWidth=2.5;c.strokeRect(x,y,w,d);if(PV.lada){const X=kpx(PV.lada.x),Y=kpz(PV.lada.z);ring(X,Y,7,'#ffb020','#000');kText(c,'Vapenlåda',X,Y-15,'700 11px '+F)}}
 const syns=o=>now-(o.sedd||-99)<7,VAN='#1f8cff',FI='#e0301c';
 for(const s of sols){if(s.dead)continue;const k=MODE===3?pvPrick(s):s.team?(syns(s)?FI:null):VAN;if(!k)continue;ring(kpx(s.pos.x),kpz(s.pos.z),3,k,'#fff')}
 const vagn=(v,fi)=>{const x=kpx(v.pos.x),y=kpz(v.pos.z);c.fillStyle=fi?FI:VAN;c.fillRect(x-6,y-4,12,8);c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(x-6,y-4,12,8)};
 for(const v of vehs)if(v.aktiv&&(!v.team||syns(v)||v.pos.distanceTo(P.pos)<130))vagn(v,v.team);
 if(MODE===0||MODE===2)for(const t of tanks)if(!t.dead&&(!t.foe||syns(t)||t.pos.distanceTo(P.pos)<130))vagn(t,t.foe);
 if(MODE===2)for(const a of AA){const x=kpx(a.pos.x),y=kpz(a.pos.z);c.fillStyle='#ff8a1a';c.strokeStyle='#000';c.lineWidth=1;c.beginPath();c.moveTo(x,y-7);c.lineTo(x+7,y);c.lineTo(x,y+7);c.lineTo(x-7,y);c.closePath();c.fill();c.stroke();kText(c,'Luftvärn',x,y+14,'600 10.5px '+F)}
 radarKarta(c);pinKarta(c);c.save();c.translate(kpx(P.pos.x),kpz(P.pos.z));c.rotate(-P.yaw);c.fillStyle='#ffcd00';c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-10);c.lineTo(6,7);c.lineTo(0,3);c.lineTo(-6,7);c.closePath();c.fill();c.stroke();c.restore();
 if(MODE!==3){const r=Math.max(5,[ARCHER.spr+ARCHER.r*.5,14,130,TOMV.r,3][RAD.typ]*f);c.strokeStyle='#000';c.lineWidth=3.5;for(let i=0;i<2;i++){c.beginPath();c.arc(kMx,kMy,r,0,7);c.moveTo(kMx-r-7,kMy);c.lineTo(kMx-r+4,kMy);c.moveTo(kMx+r-4,kMy);c.lineTo(kMx+r+7,kMy);c.moveTo(kMx,kMy-r-7);c.lineTo(kMx,kMy-r+4);c.moveTo(kMx,kMy+r-4);c.lineTo(kMx,kMy+r+7);c.moveTo(kMx-3,kMy);c.lineTo(kMx+3,kMy);c.moveTo(kMx,kMy-3);c.lineTo(kMx,kMy+3);c.stroke();c.strokeStyle='#fff';c.lineWidth=1.6}}
 c.textBaseline='alphabetic';radKarta(c)}
