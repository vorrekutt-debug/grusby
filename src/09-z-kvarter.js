/* ───────────── Innerstadens kvarter ─────────────
   Byn och fälten runt den är borta. All mark mellan de rivbara husen i mitten, Bromma, sjukhuset och kartans kant är nu stenstad:
   slutna kvarter med gator emellan, tre parker och kajer. Husen här är av samma sort som i resten av staden (HUSU i 13-storstad). */
/* parker [x0, z0, x1, z1] och kvarter [x0, z0, x1, z1, våningar] */
const PARKB=[[-188,-134,-135,-9],[204,64,298,126],[74,200,124,246],[-250,138,-204,186],[-302,-302,-211,3],[-212,-302,-183,130],[-232,36,-137,82],[-302,46,-234,130]];
const KVB=[];{const a=(xs,zs,v)=>{for(const[x0,x1]of xs)for(const[z0,z1]of zs)KVB.push([x0,z0,x1,z1,v])},Xo=[[10,62],[74,124],[138,190],[204,246],[258,296]],Xv=[[-62,-10],[-124,-74],[-190,-138],[-246,-204],[-296,-258]];
 a([...Xo,...Xv],[[140,186],[200,246],[260,296]],[4,5]);a(Xo,[[-196,-140],[-252,-210],[-296,-264]],[4,6]);a(Xv.slice(0,3),[[-192,-140],[-296,-216]],[4,5]);
 a([[204,246],[258,296]],[[-126,-82],[-70,-12],[10,56]],[4,6]);a([[138,190]],[[10,56]],[4,5]);a([[138,190]],[[86,124]],[4,5]);a([[-164,-138]],[[86,124]],[4,4]);
 /* innanför ringen, där industrin, ruinerna, åkern och skyttegravarna låg */
 a([[-124,-68]],[[-96,-66]],[4,5]);a([[-94,-10]],[[-124,-113]],[4,4]);a([[10,64],[90,124]],[[-124,-108]],[4,5]);a([[34,66]],[[-96,-82]],[3,4]);a([[82,124]],[[-40,-10],[10,34],[40,61]],[3,5]);a([[-124,-82]],[[-61,-40]],[4,4]);a([[20,62],[74,124]],[[88,124]],[4,5]);a([[-60,-28]],[[88,124]],[4,4])}
for(let i=KVB.length-1;i>=0;i--){const b=KVB[i],x=(b[0]+b[2])/2,z=(b[1]+b[3])/2;if(PARKB.some(p=>x>p[0]&&x<p[2]&&z>p[1]&&z<p[3]))KVB.splice(i,1)}
/* får inte byggas: [x0, z0, x1, z1] */
const TOMT=[[70,-79,90,-61],[-114,-118,-94,-98],[92,-80,132,-40],[-26,97,-6,118],[-62,-117,-8,-82],[-215,-214,8,-190],[-122,278,-30,302],[24,-82,34,-70],[-103,-40,-82,-18],[4,78,18,98]];
const kvOk=(x,z)=>{const m=Math.max(Math.abs(x),Math.abs(z));return m<298&&road2(x,z)>6.4&&!inHouse(x,z,2.2)&&flatD(x,z)>4&&distD(x,z)>4&&hardD(x,z)>3&&shore(x,z)>6&&!TOMT.some(t=>x>t[0]&&x<t[2]&&z>t[1]&&z<t[3])&&!TBANA.some(t=>Math.hypot(x-t[0],z-t[1])<9)&&!STN.some(t=>Math.hypot(x-t[0],z-t[1])<24)};
const KHUS=[];/* {x0,z0,x1,z1,ax,nx,nz,v} */
{let sd=90210;const r=()=>(sd=sd*16807%2147483647)/2147483647,FN=[],dela=(a,b)=>{const L=b-a,n=Math.max(1,Math.round(L/(15+r()*6))),p=[a];for(let i=1;i<n;i++)p.push(a+L*(i+(r()-.5)*.28)/n);p.push(b);return p};
 const lagg=(x0,z0,x1,z1,ax,nx,nz,v)=>{for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)if(!kvOk(lerp(x0,x1,i/4),lerp(z0,z1,j/4)))return;KHUS.push({x0,z0,x1,z1,ax,nx,nz,v});FN.push([(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2])};
 for(const[x0,z0,x1,z1,v]of KVB){const w=x1-x0,d=z1-z0,D=12;if(d<20){const p=dela(x0,x1);for(let i=1;i<p.length;i++)lagg(p[i-1],z0,p[i],Math.min(z1,z0+14),0,0,z0<0?1:-1,v);continue}if(w<30&&d>w){let p=dela(z0,z1);for(let i=1;i<p.length;i++){lagg(x0,p[i-1],x0+w/2,p[i],1,-1,0,v);lagg(x0+w/2,p[i-1],x1,p[i],1,1,0,v)}continue}
  if(d<32){for(const e of[0,1]){const p=dela(x0,x1);for(let i=1;i<p.length;i++)lagg(p[i-1],e?z0+d/2:z0,p[i],e?z1:z0+d/2,0,0,e?1:-1,v)}continue}
  let p=dela(x0,x1);for(let i=1;i<p.length;i++)lagg(p[i-1],z0,p[i],z0+D,0,0,-1,v);p=dela(x0,x1);for(let i=1;i<p.length;i++)lagg(p[i-1],z1-D,p[i],z1,0,0,1,v);p=dela(z0+D,z1-D);for(let i=1;i<p.length;i++)lagg(x0,p[i-1],x0+D,p[i],1,-1,0,v);p=dela(z0+D,z1-D);for(let i=1;i<p.length;i++)lagg(x1-D,p[i-1],x1,p[i],1,1,0,v)}
 FOOT.push(...FN);/* soldaternas vägnät */for(const h of KHUS)for(let i=gc(h.x0-.6);i<=gc(h.x1+.6);i++)for(let j=gc(h.z0-.6);j<=gc(h.z1+.6);j++)gridB[i*GB+j]++}
const iKvart=(x,z,m=0)=>Math.max(Math.abs(x),Math.abs(z))<GH&&KHUS.some(h=>x>h.x0-m&&x<h.x1+m&&z>h.z0-m&&z<h.z1+m);
/* närmaste fria plats utanför de nya husen */
const friFr=(x,z,m=1.4)=>{if(!iKvart(x,z,m))return[x,z];for(let r=1;r<34;r+=1)for(let i=0;i<16;i++){const a=x+Math.cos(i*.3927)*r,b=z+Math.sin(i*.3927)*r;if(!iKvart(a,b,m)&&!inHouse(a,b,m)&&!isWet(a,b))return[a,b]}return[x,z]};
const arPark=(x,z)=>PARKB.some(p=>x>p[0]&&x<p[2]&&z>p[1]&&z<p[3])&&!iKvart(x,z,2);
/* karta över markens beläggning: R trottoar och torg, G park, B kantsten */
const KMN=1200,kmT=canvasTex(KMN,KMN,c=>{const k=v=>(v+300)*2,R=(a,s,m=0)=>{c.fillStyle=s;c.fillRect(k(a[0]-m),k(a[1]-m),(a[2]-a[0]+2*m)*2,(a[3]-a[1]+2*m)*2)};c.fillStyle='#000';c.fillRect(0,0,KMN,KMN);
 for(const b of KVB){R(b,'#f0f',3.5);R(b,'#f00',3.3)}for(const t of[[-64,-126,-8,-80],[88,-84,126,-36],[-104,-42,-80,-16],[-30,80,-6,126],[8,78,22,126],[62,-84,92,-62],[-126,-122,-92,-96],[-122,276,-30,306],[-128,82,-60,126]])R(t,'#f00');
 for(const p of PARKB){R(p,'#00f',.5);R(p,'#0f0')}/* gångar i parkerna */c.strokeStyle='#f00';c.lineWidth=5;for(const p of PARKB.slice(1,4)){c.beginPath();c.moveTo(k(p[0]),k(p[1]));c.quadraticCurveTo(k((p[0]+p[2])/2+8),k((p[1]+p[3])/2),k(p[2]),k(p[3]));c.moveTo(k(p[2]),k(p[1]));c.quadraticCurveTo(k((p[0]+p[2])/2),k((p[1]+p[3])/2+8),k(p[0]),k(p[3]));c.stroke()}});
kmT.flipY=false;kmT.colorSpace=THREE.NoColorSpace;kmT.needsUpdate=true;
