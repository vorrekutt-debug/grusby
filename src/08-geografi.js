/* ───────────── Stockholm, 4 × 4 km ─────────────
   Kärnan (|x|, |z| ≤ 300) i 08-fysikvarld är stridszonen med rivbara hus. Runt den ligger resten av staden:
   Norrmalm och Vasastan i norr längs Sveavägen, Kungsholmen i väster, Östermalm i öster, Riddarfjärden och Saltsjön, Södermalm i söder.
   Rutnätet har 8 m mellan noderna och möter kärnans kant i höjd 0. Alla raka stränder ligger på nodlinjer (x, z = 4 mod 8). */
const UH=2044,UC=8,UN=512,UK=1.4;
const VATT=[[-2044,340,332,708],[332,60,2052,708],[-2044,708,-1004,1556],[900,708,2052,1556],[-2044,1556,2052,1764]],OAR=[[900,190,1700,520],[484,188,700,332]];
/* holmar med raka granitkajer i Strömmen, alla kanter på nodlinjer */
const HOLM=[[36,436,236,620,'Gamla stan'],[92,372,196,412,'Helgeandsholmen'],[-140,452,-44,572,'Riddarholmen'],[-228,332,-140,404,'Kungsholmen']];
const bxS=(x,z,[a,b,c,d])=>Math.max(a-x,x-c,b-z,z-d);
/* avstånd till vatten, negativt ute i vattnet; ö = mjuk strand */
function vattS(x,z){let m=1e9;for(const r of VATT)m=Math.min(m,bxS(x,z,r));let o=1e9;for(const r of OAR)o=Math.min(o,bxS(x,z,r)+(fbm(x/900+3,z/900+3,9,3,610)-.45)*46);for(const r of HOLM)o=Math.min(o,bxS(x,z,r));return{d:Math.max(m,-o),o:-o}}
/* stadsdelar: gatulinjer i nord-syd (xs) och öst-väst (zs). Kvarteren blir rutorna mellan dem */
const STAD=[
 {namn:'Vasastan',xs:[-900,-770,-640,-520,-400,-290,-190,-95,0],zs:[-1900,-1790,-1680,-1570,-1470,-1370,-1270,-1180,-1090,-1000,-910,-820,-720,-620,-520,-420,-330],v:[5,6]},
 {namn:'Östermalm',xs:[0,95,190,330,430,530,640,750,860,960],zs:[-1900,-1790,-1680,-1570,-1470,-1370,-1270,-1180,-1090,-1000,-910,-820,-720,-620,-520,-420,-330],v:[5,6]},
 {namn:'Östermalm',xs:[330,430,530,640,750,860,960],zs:[-330,-210,-90,34],v:[5,6]},
 {namn:'Kungsholmen',xs:[-1500,-1400,-1300,-1200,-1100,-1000,-900,-780,-660,-550,-440,-330],zs:[-330,-230,-130,-30,70,180,310],v:[4,6]},
 {namn:'Södermalm',xs:[-900,-780,-660,-540,-420,-300,-200,-100,0,100,200,300,400,520,640,760],zs:[800,900,1000,1090,1180,1280,1390,1500],v:[4,6]}];
/* Spelområdet. Utanför det tar skogen vid, så att datorn slipper rita en hel storstad */
const SPX=[-790,770],SPZ=[-840,1020],iSpel=(x,z,m=0)=>x>SPX[0]-m&&x<SPX[1]+m&&z>SPZ[0]-m&&z<SPZ[1]+m;
for(const s of STAD){s.xs=s.xs.filter(x=>x>SPX[0]&&x<SPX[1]);s.zs=s.zs.filter(z=>z>SPZ[0]&&z<SPZ[1])}
/* bredare gator: [n = nord-syd / o = öst-väst, läge, från, till, halv bredd, namn] */
const HUVUD=[['n',0,-2044,-300,11,'Sveavägen'],['n',0,708,2044,8,'Götgatan'],['n',330,-1900,34,7,'Birger Jarlsgatan'],['n',-190,-1900,-330,5,'Drottninggatan'],['n',-900,-1900,310,7,'S:t Eriksgatan'],['n',-900,800,1500,7,'Långholmsgatan'],['n',640,-1400,34,7,'Sturegatan'],['n',960,-1900,34,7,'Narvavägen'],['n',-1500,-1000,310,7,'Lindhagensgatan'],['n',1400,-1900,-300,6,'Lidingövägen'],['n',-330,-330,310,7,'Scheelegatan'],
 ['o',-330,-1500,960,8,'Kungsgatan'],['o',-1000,-1500,1960,8,'Odengatan'],['o',-1370,-900,1960,9,'Valhallavägen'],['o',-1900,-900,1400,6,'Norrtull'],['o',34,330,960,8,'Strandvägen'],['o',310,-1500,330,8,'Norr Mälarstrand'],['o',-30,-1500,-330,7,'Fleminggatan'],['o',800,-900,760,7,'Hornsgatan'],['o',1500,-900,760,8,'Ringvägen'],['o',0,-330,-300,4,'Drottningholmsvägen'],['o',0,300,330,4,'Hamngatan'],['o',-620,-900,960,6,'Tegnérgatan']].filter(r=>{const[A,B]=r[0]==='n'?[SPX,SPZ]:[SPZ,SPX];r[2]=Math.max(r[2],B[0]);r[3]=Math.min(r[3],B[1]);return r[1]>A[0]&&r[1]<A[1]&&r[3]-r[2]>40});
const GNS=[],GEO=[];{const add=(L,p,a,b,h,n)=>{const o=L.find(r=>r.p===p&&a<=r.b+1&&b>=r.a-1&&Math.abs(r.h-h)<.1);if(o){o.a=Math.min(o.a,a);o.b=Math.max(o.b,b);o.n=o.n||n}else L.push({p,a,b,h,n})};
 for(const[k,p,a,b,h,n]of HUVUD)add(k==='n'?GNS:GEO,p,a,b,h,n);const tk=(L,p,a,b)=>!L.some(r=>r.p===p&&a>=r.a-1&&b<=r.b+1);
 for(const s of STAD){const x0=s.xs[0],x1=s.xs[s.xs.length-1],z0=s.zs[0],z1=s.zs[s.zs.length-1];for(const x of s.xs)if(tk(GNS,x,z0,z1))add(GNS,x,z0,z1,4.6);for(const z of s.zs)if(tk(GEO,z,x0,x1))add(GEO,z,x0,x1,4.6)}}
const gataH=(L,p,t)=>{let h=0;for(const r of L)if(r.p===p&&t>=r.a&&t<=r.b)h=Math.max(h,r.h);return h};
/* kvarter: [x0,z0,x1,z1] innanför trottoaren, med användning */
const KV=[];{const PARK=[['Observatorielunden',-290,-910,-95,-820],['Vasaparken',-640,-1090,-400,-1000],['Humlegården',330,-620,530,-420],['Vanadislunden',-190,-1470,0,-1370],['Rönnlundsparken',190,-1270,330,-1180],['Rålambshovsparken',-1300,180,-1000,310],['Kronobergsparken',-660,-30,-550,70],['Tantolunden',-900,1280,-660,1500],['Vitabergsparken',400,1180,640,1390],['Medborgarplatsen',0,1090,100,1180]];
 for(const s of STAD)for(let i=0;i<s.xs.length-1;i++)for(let j=0;j<s.zs.length-1;j++){const x0=s.xs[i],x1=s.xs[i+1],z0=s.zs[j],z1=s.zs[j+1],xm=(x0+x1)/2,zm=(z0+z1)/2;const p=PARK.find(p=>xm>p[1]&&xm<p[3]&&zm>p[2]&&zm<p[4]);
  const k={x0:x0+gataH(GNS,x0,zm)+4,x1:x1-gataH(GNS,x1,zm)-4,z0:z0+gataH(GEO,z0,xm)+4,z1:z1-gataH(GEO,z1,xm)-4,s,typ:'sten',n:KV.length};if(p){k.typ=p[0]==='Medborgarplatsen'?'torg':'park';k.namn=p[0];k.x0=x0+gataH(GNS,x0,zm)+3;k.x1=x1-gataH(GNS,x1,zm)-3;k.z0=z0+gataH(GEO,z0,xm)+3;k.z1=z1-gataH(GEO,z1,xm)-3}
  if(xm>-95&&xm<0&&zm>-1090&&zm<-1000)k.typ='torg',k.namn='Odenplan';if(xm>0&&xm<95&&zm>-520&&zm<-330)k.typ='skrapa',k.namn='Hötorget';if(xm<0&&xm>-95&&zm<-1790)k.typ='wenner',k.namn='Norrtull';KV.push(k)}}
/* ── Höjder ── */
/* granittrappor och gränder upp för bergväggen på Söder */
const TRAPP=[-780,-540,-300,-60,60,300,640];
const karn=(x,z)=>Math.max(Math.abs(x),Math.abs(z))-GH;
const iStad=(x,z)=>{let m=1e9;for(const s of STAD)m=Math.min(m,Math.max(s.xs[0]-x,x-s.xs[s.xs.length-1],s.zs[0]-z,z-s.zs[s.zs.length-1]));return m};
function uteTer(x,z){const c=karn(x,z);if(c<0)return-50;const{d,o}=vattS(x,z);const oe=o>-60&&d<60&&OAR.some(r=>bxS(x,z,r)<60);
 if(d<-1){return oe?lerp(UK,BED-3,sstep(0,-24,d)):lerp(UK,BED-3,sstep(-1,-7,d))}
 if(HOLM.some(r=>bxS(x,z,r)<=0))return UK;
 let L=UK+sstep(10,150,d)*(1.5+7*fbm(x/2400+2,z/2400+2,5,2,601));const st=iStad(x,z);
 /* Södermalm: platå på drygt tjugo meter med branta bergväggar mot vattnet */
 if(z>708&&z<1556&&x>-1004&&x<900){const kant=Math.min(z-722,1548-z,(x+990)*.8,(888-x)*.8),pl=21+2.5*Math.sin(x*.006)+2*Math.sin(z*.009);let k=sstep(4,z<1100?34:90,kant);const ramp=Math.abs(x);if(z<900){const r=lerp(8.2,pl,sstep(712,890,z));L=lerp(lerp(UK,pl,k),r,sstep(24,12,ramp));for(const t of TRAPP)L=lerp(lerp(UK,pl,clamp((z-720)/52,0,1)),L,sstep(4,16,Math.abs(x-t)))}else L=lerp(UK,pl,k);if(z<900)for(const t of TRAPP)L=lerp(lerp(UK,pl,clamp((z-720)/52,0,1)),L,sstep(4,16,Math.abs(x-t)));if(z>1380&&ramp<24)L=lerp(L,lerp(pl,8.2,sstep(1400,1552,z)),sstep(24,12,ramp));return L}
 if(st>20||KV.some(k=>k.typ==='park'&&x>k.x0+6&&x<k.x1-6&&z>k.z0+6&&z<k.z1-6)){const u=st>20?sstep(20,90,st):1,gd=x>960&&z>-1900&&z<60?.35:1;const f=fbm(x/1600+5,z/1600+5,12,4,640);L+=u*gd*Math.max(0,f-.33)*(st>20?70:34)*sstep(6,60,d);
  for(const r of[GNS,GEO])for(const q of r){const e=Math.abs((r===GNS?x:z)-q.p),t=r===GNS?z:x;if(t>q.a-20&&t<q.b+20&&e<q.h+40)L=lerp(UK+sstep(10,150,d)*5,L,sstep(q.h+5,q.h+40,e))}}
 return L*sstep(0,40,c)+(d<30?UK*(1-sstep(0,40,c))*sstep(30,4,d):0)}
const UT=new Float32Array((UN+1)**2),ui=(i,j)=>j+i*(UN+1);for(let i=0;i<=UN;i++)for(let j=0;j<=UN;j++)UT[ui(i,j)]=uteTer(i*UC-UH,j*UC-UH);
UTH=UT;hYt.value=hoTex(UT,UN+1);
/* ── Gatukarta som textur: avstånd till närmaste gatumitt i vardera riktningen, och gatornas halva bredd ── */
const RT=1024,rdT=(()=>{const a=new Float32Array(RT*RT*4),hf=v=>v,ce=i=>-2048+(i+.5)*4;const kol=(L,g)=>{const D=new Float32Array(RT*RT),H=new Float32Array(RT*RT);/* D: gatans mittlinje */for(let j=0;j<RT;j++){const t=ce(j),A=L.filter(r=>t>=r.a-r.h&&t<=r.b+r.h);for(let i=0;i<RT;i++){const p=ce(i);let b=99,h=0,q0=9e4;for(const r of A){const d=Math.abs(p-r.p)-r.h;if(d<b){b=d;h=r.h;q0=r.p}}g(D,i,j,q0);g(H,i,j,h||1)}}return[D,H]};
 const[D1,H1]=kol(GNS,(F,i,j,v)=>F[j*RT+i]=v),[D2,H2]=kol(GEO,(F,i,j,v)=>F[i*RT+j]=v);for(let k=0;k<RT*RT;k++){a[k*4]=hf(D1[k]);a[k*4+1]=hf(D2[k]);a[k*4+2]=hf(H1[k]);a[k*4+3]=hf(H2[k])}
 const t=new THREE.DataTexture(a,RT,RT,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
/* närmaste gata: [avstånd till kant (negativt på körbanan), gata, riktning] */
function gataVid(x,z){let b=1e9,g=null,n=0;for(const r of GNS)if(z>=r.a-r.h&&z<=r.b+r.h){const d=Math.abs(x-r.p)-r.h;if(d<b){b=d;g=r;n=1}}for(const r of GEO)if(x>=r.a-r.h&&x<=r.b+r.h){const d=Math.abs(z-r.p)-r.h;if(d<b){b=d;g=r;n=0}}return[b,g,n]}
let uteYta;
const UTSEK=[...HOLM.map(h=>[h[4],h[0],h[1],h[2],h[3]]),['Djurgården',900,190,1700,520],['Skeppsholmen',484,188,700,332],['Riddarfjärden',-2044,340,332,708],['Saltsjön',332,60,2052,708],['Södermalm',-1004,708,900,1556],['Årstaviken',-2044,1556,2052,1764],['Årsta',-2044,1764,2052,2052],['Tegelbacken',-330,300,332,340],['Kungsholmen',-1510,-335,-300,340],['Norrmalm',-900,-700,330,-300],['Norrmalm',300,-335,330,0],['Vasastan',-910,-1910,330,-700],['Östermalm',330,-1910,970,60],['Gärdet',970,-1910,2052,60],['Karlberg',-1510,-1910,-900,-330],['Hagastaden',-900,-2052,330,-1900]];
const uteSek=(x,z)=>UTSEK.find(s=>x>=s[1]&&z>=s[2]&&x<s[3]&&z<s[4])?.[0]||(x<0?'Solna':'Lidingö');

/* Centralstationens plats i kärnans södra kant */
FOOT.push([-76,293,43,11]);
