/* ───────────── Militär data och ballistiska formler ─────────────
   Ren data och ren matematik: inget här får bero på Three.js, Rapier eller senare filer.
   Värdena är ungefärliga, från öppna källor och avrundade. pen är spelets uppskattning, inte provskjutningsdata.
   v0: utgångshastighet m/s, m: projektilmassa kg, bc: ballistisk koefficient G7 (lb/in²), cd/d: fast Cd och diameter i m i stället för bc,
   pen: genomslag i mm RHA vid mynningen, zero: inskjutningsavstånd m, tr: var n:te kula är spårljus */
const AMMO={
 '556':{name:'5,56x45 mm',v0:880,m:.004,bc:.151,pen:9,zero:150,tr:4},
 '762x39':{name:'7,62x39 mm',v0:715,m:.0079,bc:.15,pen:7.5,zero:100,tr:4},
 '762':{name:'7,62x51 mm',v0:840,m:.0095,bc:.2,pen:11,zero:200,tr:4},
 '762psg':{name:'7,62x51 mm prickskytte',big:1,v0:850,m:.0109,bc:.243,pen:12,zero:200,tr:0},
 '792':{name:'7,92x57 mm',v0:755,m:.0128,bc:.2,pen:11.5,zero:200,tr:3},
 '792k':{name:'7,92x33 mm',v0:685,m:.0081,bc:.14,pen:7.5,zero:100,tr:4},
 '9mm':{name:'9x19 mm',v0:390,m:.008,bc:.075,pen:3.6,zero:50,tr:5},
 '50':{name:'12,7x99 mm',v0:853,m:.046,bc:.35,pen:30,zero:300,tr:1,big:1},
 'hagel':{name:'Hagel 00',v0:400,m:.0035,d:.0084,cd:.5,pen:2.6,zero:30,tr:0},
 '40x365':{name:'40x365 mm pilprojektil',v0:1465,m:.2,d:.012,cd:.35,pen:130,zero:800,tr:1,rod:true},
 '120pil':{name:'120 mm pilprojektil',v0:1650,m:4.6,d:.022,cd:.35,pen:650,zero:1200,tr:1,rod:true},
 '120sgr':{name:'120 mm spränggranat',v0:1000,m:16,d:.12,cd:.3,pen:60,zero:800,tr:1,he:{r:9,pow:420}},
 'at4':{name:'84 mm pansarskott',v0:285,m:1.8,d:.084,cd:.3,pen:420,zero:200,tr:1,he:{r:5.5,pow:330},heat:true},
 '125sgr':{name:'125 mm spränggranat',v0:850,m:23,d:.125,cd:.3,pen:60,zero:300,tr:1,he:{r:5.5,pow:215}},
 '125pil':{name:'125 mm pilprojektil',v0:1700,m:4.8,d:.025,cd:.35,pen:450,zero:800,tr:1,rod:true},
 '30sgr':{name:'30x165 mm spränggranat',v0:960,m:.39,d:.03,cd:.3,pen:18,zero:300,tr:1,he:{r:1.5,pow:46}},
 'splitter':{name:'Granatsplitter',v0:900,m:.004,d:.009,cd:1.2,pen:5,zero:50,tr:0}};
/* Träffzoner. k: skadefaktor, blod: blödning i hälsa per sekund, chock: sekunder ur stridbart skick */
const ZON={
 huvud:{k:4.2,blod:0,chock:2,namn:'huvud'},bal:{k:1.25,blod:5,chock:.9,namn:'bål'},buk:{k:1.1,blod:6,chock:1.1,namn:'buk'},
 arm:{k:.5,blod:2,chock:.5,namn:'arm'},ben:{k:.65,blod:3,chock:.6,namn:'ben'}};
const PLATTA={pen:8.5,slag:3,k:.45}; // skyddsplatta: stoppar allt under pen mm RHA tills den tagit slag träffar
/* Stridsvagnens moduler: [namn, mittpunkt x,y,z, halva mått] i chassits koordinater, +z framåt, +x vänster */
const MODUL={motor:['Motor',0,.1,-2.1,1,.45,.9],ammo:['Ammunition',0,.9,-1.1,.9,.3,.5],torn:['Tornkrans',0,.55,.1,1,.15,.9],kanon:['Kanon',0,.9,1.4,.3,.3,.9],sikte:['Sikte',-.5,1.2,.4,.25,.2,.3],larvV:['Vänster band',1.42,-.45,0,.3,.5,3],larvH:['Höger band',-1.42,-.45,0,.3,.5,3]};
/* Vapen och fordon. rpm: eldhastighet, mag: magasin/band, moa: spridning i bågminuter, rec: rekyl [upp, sidled] i grader per skott */
const VAPEN={
 ak5c:{name:'Ak 5C',ammo:'556',rpm:700,mag:30,moa:3,rec:[.42,.2],kg:3.9},
 ak24:{name:'Ak 24',ammo:'556',rpm:750,mag:30,moa:2,rec:[.38,.16],kg:3.6},
 ksp58:{name:'Ksp 58',ammo:'762',rpm:750,mag:100,moa:4,rec:[.5,.34],kg:11.6},
 pskott86:{name:'Pansarskott m/86',ammo:'at4',rpm:0,mag:1,moa:6,rec:[1.5,.5],kg:6.7}};
const FORDON={
 strv122:{name:'Stridsvagn 122',kg:62500,kmh:72,gun:'120 mm slätborrad L/55',ammo:['120pil','120sgr'],coax:'762',reload:6,armor:{front:700,side:90,rear:45,top:40}},
 strf9040:{name:'Stridsfordon 9040',kg:26000,kmh:70,gun:'40 mm automatkanon',ammo:['40x365'],coax:'762',rpm:300,armor:{front:40,side:20,rear:14,top:10}}};
/* Fiendens fordon. spd: marschfart m/s, mjuk: skadefaktor för finkalibrigt som går igenom, spr: tålighet mot tryckvåg, last: soldater ombord */
const FIENDE={
 strv:{namn:'Stridsvagn',armor:{front:430,side:85,rear:45,top:30},spd:5.2,mjuk:.1,spr:.07,last:0,lada:[1.7,1,3.2]},
 btr:{namn:'BTR-82A',armor:{front:18,side:11,rear:9,top:7},spd:7.4,mjuk:.2,spr:.26,last:6,amf:true,lada:[1.4,.9,3.7]},
 pskb:{namn:'BMP-3',armor:{front:33,side:16,rear:10,top:8},spd:6.5,mjuk:.16,spr:.2,last:5,amf:true,lada:[1.4,.9,3.1]},
 bat:{namn:'Landstigningsbåt',armor:{front:4,side:3,rear:2,top:2},spd:9,mjuk:.11,spr:.42,last:6,lada:[1.15,.55,3.6]},
 strf:{namn:'Strf 9040',armor:{front:90,side:32,rear:20,top:14},spd:0,mjuk:.12,spr:.12,last:0,lada:[1.6,1.1,3.2]}};
/* Eldunderstöd: Archer, 155 mm. En eldstöt är skott stycken granater inom spr meter */
const ARCHER={skott:5,spr:7,r:8,pow:330,flyg:6.5,vila:45};
/* Material. k: mm RHA per mm material, t: verklig godstjocklek i mm när kollideraren är tjockare än plåten,
   ric: största anslagsvinkel mot ytan (grader) för rikoschett, keep: andel fart kvar efter studsen */
const MTRL={
 concrete:{k:.14,ric:18,keep:.6},paving:{k:.15,ric:20,keep:.62},brick:{k:.1,ric:14,keep:.5},plaster:{k:.09,ric:12,keep:.5},roof:{k:.1,ric:14,keep:.5},
 planks:{k:.02,ric:5,keep:.6},wood:{k:.02,ric:5,keep:.6},white:{k:.02,ric:5,keep:.6},glass:{k:.02,ric:0,keep:1},sand:{k:.1,ric:8,keep:.4},
 metal:{k:1,t:6,ric:24,keep:.7},corr:{k:1,t:1,ric:12,keep:.7},car:{k:1,t:2.5,ric:14,keep:.65},tank:{k:1,t:600,ric:30,keep:.7},
 veh:{k:1,t:600,ric:22,keep:.7}, mark:{k:.1,t:1e5,ric:9,keep:.45},water:{k:0,ric:7,keep:.55},plast:{k:.02,ric:0,keep:1}};
/* Motståndskurva för standardprojektilen G7: [Mach, Cd] */
const G7=[[0,.12],[.7,.12],[.8,.124],[.9,.146],[.95,.205],[1,.38],[1.05,.404],[1.1,.401],[1.2,.388],[1.4,.358],[1.6,.332],[1.8,.313],[2,.298],[2.5,.27],[3,.242],[4,.199],[5,.162]];
function cdG7(M){for(let i=1;i<G7.length;i++)if(M<=G7[i][0]){const a=G7[i-1],b=G7[i];return a[1]+(b[1]-a[1])*(M-a[0])/(b[0]-a[0])}return .162}
const RHO=1.27,SOUND=335; // luft vid cirka 5 °C
/* Retardation i m/s² vid farten v. För bc: a = ρ v² Cd π / (8 BC), med BC i kg/m² */
const dragA=(A,v)=>A.bc?RHO*v*v*cdG7(v/SOUND)*Math.PI/(8*A.bc*703.07):.5*RHO*v*v*A.cd*Math.PI*A.d*A.d/4/A.m;
/* Genomslag i mm RHA vid farten v, och farten som blir kvar när need mm har förbrukats. Pilprojektiler tappar långsammare med farten. */
const penAt=(A,v)=>A.heat?A.pen:A.pen*Math.pow(v/A.v0,A.rod?1:1.4);
const velLeft=(A,v,need)=>{const p=penAt(A,v);return need>=p?0:v*Math.pow(1-need/p,1/1.4)};
/* Bana i vertikalplanet. Ger [höjd över siktlinjen, fart, tid] på avståndet dist för utgångsvinkeln el (radianer) */
function trajectory(A,dist,el=0){let x=0,y=0,vx=A.v0*Math.cos(el),vy=A.v0*Math.sin(el),t=0;const h=.001;while(x<dist&&t<12){const v=Math.hypot(vx,vy),k=dragA(A,v)/v;vx-=vx*k*h;vy-=(vy*k+9.81)*h;x+=vx*h;y+=vy*h;t+=h}return[y,Math.hypot(vx,vy),t]}
/* Vinkel som får kulan att korsa siktlinjen på inskjutningsavståndet */
for(const k in AMMO){const A=AMMO[k];A.id=k;A.el=0;for(let i=0;i<4;i++)A.el-=trajectory(A,A.zero,A.el)[0]/A.zero}

