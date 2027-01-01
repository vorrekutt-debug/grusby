/* ───────────── Handgrepp och omladdning ─────────────
   Ett riktigt laddljud består inte av toner. Det är korta stötar och glidningar som får stål, aluminium eller plast att svara
   i många oharmoniska svängningar som dör ut på några millisekunder. Här räknas just det: varje stöt är en brusimpuls med ett par
   efterkontakter som driver en bank av resonatorer, och glidningar är tusentals små ryck genom samma bank. Under ligger tyg och
   handskar, och de första studsarna i marken bredvid. */
/* [lägsta och högsta svängning, utklingning vid lägsta, antal, lutning mot diskant] */
const MATR={plast:[520,6200,.0028,16,-.25],alu:[900,10500,.0055,20,-.6],stål:[640,11500,.0075,24,-.55],tung:[300,8600,.0105,26,-.35],tub:[190,4200,.012,18,.1],trä:[280,3600,.0038,13,.1],mässing:[2400,13000,.010,12,-.2]};
function resonans(x,[lo,hi,d,n,ti],kd=1){const o=new Float32Array(x.length);for(let m=0;m<n;m++){const f=lo*Math.pow(hi/lo,(m+R(.1,.9))/n),w=6.28319*f/GSR,r=Math.exp(-1/(GSR*d*kd*Math.pow(lo/f,.55)*R(.7,1.3))),c=2*r*Math.cos(w),r2=r*r,g=(Math.random()<.5?-1:1)*R(.45,1)*Math.pow(lo/f,ti)*(1-r)*9*Math.sqrt(1/(1-r))*.12;let y1=0,y2=0;for(let i=0;i<x.length;i++){const y=c*y1-r2*y2+x[i];y2=y1;y1=y;o[i]+=y*g}}return o}
/* stöt: m material, k tyngd 0–1,5, kd hur länge det ringer */
function slag(a,t,g,m='stål',k=.5,kd=1){const n=GSR*.13|0,x=new Float32Array(n);for(const[d,v]of[[0,1],[R(.0012,.0035),R(.3,.55)],[R(.005,.011),R(.14,.34)],[R(.014,.024),R(.04,.14)]]){const i0=d*GSR|0,T0=R(.0004,.0009);for(let i=0;i<GSR*.005;i++)if(i0+i<n)x[i0+i]+=(Math.random()*2-1)*Math.exp(-i/GSR/T0)*v}
 const o=resonans(x,MATR[m],kd);mixTo(o,bq(x,'hp',3200),.34);if(k){mixTo(o,bq(wn(n,s=>Math.min(1,s/.0012)*Math.exp(-s/(.007+.006*k))),'lp',240+160/k,.8),2.6*k);mixTo(o,bq(wn(n,s=>Math.exp(-s/.0055)),'bp',760,.6),.9*k)}mixTo(a,norm(o,1),g,t)}
/* glidning: ryck på ryck, hastigheten stiger och faller. from/to: tonläge i början och slutet */
function glid(a,t,d,g,m='stål',ra=900){const n=GSR*(d+.04)|0,x=new Float32Array(n);let s=0;while(s<d){const u=s/d,v=Math.pow(Math.sin(Math.PI*Math.min(1,u*.9+.06)),.8),i=s*GSR|0,b=R(.1,1)**2.2*v;for(let j=0;j<14&&i+j<n;j++)x[i+j]+=(Math.random()*2-1)*b*(1-j/14);s+=R(.3,1.7)/(ra*(.35+v))}
 const o=resonans(x,MATR[m],.45);mixTo(o,bq(wn(n,q0=>q0<d?Math.sin(Math.PI*q0/d)**.8:0),'bp',2100,.5,2900),.16);mixTo(a,norm(o,1),g,t)}
/* tyg och handske */
function prassel(a,t,d,g){const n=GSR*d|0,p=R(0,90);const o=bq(wn(n,s=>Math.sin(Math.PI*s/d)*Math.max(0,vn(s*34+p,3,512,4)*1.5-.35)),'bp',1150,.55);mixTo(o,bq(wn(n,s=>Math.sin(Math.PI*s/d)*Math.max(0,vn(s*52+p,7,512,4)*1.6-.55)),'bp',3400,.7),.5);mixTo(a,norm(o,1),g,t)}
const handslag=(a,t,g)=>{const n=GSR*.07|0,o=bq(wn(n,s=>Math.min(1,s/.0015)*Math.exp(-s/.011)),'lp',520,.7);mixTo(o,bq(wn(n,s=>Math.exp(-s/.005)),'bp',1500,.5),.35);mixTo(a,norm(o,1),g,t)};
/* lösa länkar och patroner */
const rassel=(a,t,d,g,n=14,m='mässing')=>{for(let i=0;i<n;i++)slag(a,t+d*(i+R(0,1))/n,g*R(.2,1),m,0,R(.4,.9))};
const fjader=(a,t,d,g)=>{const n=GSR*(d+.05)|0,x=new Float32Array(n);let s=0;while(s<d){const i=s*GSR|0;for(let j=0;j<9&&i+j<n;j++)x[i+j]+=(Math.random()*2-1)*(1-j/9)*R(.5,1);s+=.0042*(1-.45*s/d)*R(.85,1.15)}mixTo(a,norm(resonans(x,[1500,7200,.005,12,.2],1),1),g,t)};
function rumma(a){const b=bq(a,'lp',3300);for(const[d,g]of[[.0058,.13],[.0104,.1],[.0171,.075],[.0262,.045]])mixTo(a,b,g,d+R(0,.001));return a}

/* varje vapen: [magasinets material, slutstyckets material, tyngd, tempo, sort] */
const GREPP={ak47:['stål','stål',.8,1,'ak'],stg44:['stål','stål',.95,1.08,'ak'],ak5c:['alu','stål',.65,.96,'std'],m4:['plast','alu',.5,.9,'std'],ak4:['stål','tung',1,1.06,'std'],kpist:['stål','tung',.9,.95,'oppen'],pistol:['plast','stål',.35,.8,'pistol'],mg42:['stål','tung',1.2,1.15,'ksp'],ksp90:['plast','stål',.9,1.06,'ksp'],ksp58:['stål','tung',1.35,1.2,'ksp'],psg90:['stål','stål',.7,1,'repeter'],ag90:['tung','tung',1.5,1.25,'std'],hagel:['plast','stål',.8,1,'pump'],rpg7:['trä','tung',.9,1.1,'ror'],grg18:['tub','tung',1.4,1.2,'ror'],pskott86:['tub','plast',.8,1,'tub'],rb57:['tub','plast',.7,1,'tub'],mgl:['alu','stål',.9,1.05,'trumma']};
const LADD={
 /* ta ur: spärren, magasinet glider, fumlet i fickan */
 magut(a,[m,b,k,T0,s]){if(s==='ksp'){slag(a,.01,.5,b,.3);glid(a,.05*T0,.09,.25,b,500);slag(a,.16*T0,.75,'tung',.8);prassel(a,.2,.35,.16);slag(a,.36*T0,.42,m,.5);rassel(a,.4*T0,.14,.16,6);return}
  if(s==='ror'||s==='tub'){prassel(a,0,.4,.3);handslag(a,.1,.45);slag(a,.26*T0,.7,b,.7);slag(a,.3*T0,.3,m,.3);return}
  if(s==='trumma'){slag(a,.01,.5,'alu',.2);glid(a,.03,.07,.2,'stål');slag(a,.13,.8,'stål',.7);rassel(a,.2,.3,.45,6);prassel(a,.1,.4,.15);return}
  prassel(a,0,.12,.12);slag(a,.02,.42,s==='ak'?'stål':'plast',.12,.7);if(s==='ak'){glid(a,.045*T0,.045,.18,m,700);slag(a,.1*T0,.62,m,.3*k)}glid(a,.05*T0+(s==='ak'?.07:0),.1*T0,.34,m,800);slag(a,.17*T0+(s==='ak'?.05:0),.3,m,.2,.8);slag(a,.2*T0+(s==='ak'?.05:0),.16,m,0);prassel(a,.2,.26,.13)},
 /* sätta i: stöter mot brunnen, glider upp, låser, och ett slag med handflatan */
 magin(a,[m,b,k,T0,s]){if(s==='ksp'){slag(a,.01,.6,m,.6);rassel(a,.05,.3*T0,.42,17);rassel(a,.12,.2*T0,.2,8,'stål');glid(a,.38*T0,.06,.2,b);slag(a,.47*T0,1,'tung',1.2);handslag(a,.468*T0,.5);return}
  if(s==='ror'){prassel(a,0,.14,.14);slag(a,.03,.35,m,.3);glid(a,.05,.2*T0,.42,m,420);slag(a,.27*T0,.85,m,1);glid(a,.34*T0,.05,.2,b);slag(a,.42*T0,.95,b,1);return}
  if(s==='tub'){prassel(a,0,.4,.3);handslag(a,.18,.7);slag(a,.2,.35,m,.5);return}
  if(s==='trumma'){glid(a,0,.05,.35,'alu',600);slag(a,.065,.85,'alu',.7);handslag(a,.063,.4);return}
  if(s==='pump'){slag(a,.0,.3,'plast',.15);glid(a,.015,.05,.4,'plast',700);fjader(a,.03,.05,.12);slag(a,.085,.8,'stål',.35);return}
  prassel(a,0,.1,.16);slag(a,.025,.4,m,.25,.8);slag(a,.045,.22,m,.1);if(s==='ak'){glid(a,.06*T0,.05,.28,m,650);slag(a,.13*T0,1,m,.75*k);slag(a,.137*T0,.4,'stål',.1);handslag(a,.15*T0,.3)}else{glid(a,.055*T0,.06,.36,m,900);slag(a,.125*T0,1,m,.7*k);slag(a,.131*T0,.5,s==='pistol'?'stål':'alu',.1);handslag(a,.124*T0,.55);prassel(a,.17,.12,.12)}},
 /* mantelrörelse: greppet, slutstycket bakåt mot stopp, fjädern, smällen när det stänger */
 mantel(a,[m,b,k,T0,s]){const B=b;if(s==='pistol'){handslag(a,.0,.2);glid(a,.02,.05,.4,'stål',1300);slag(a,.075,.55,'stål',.25);glid(a,.15,.028,.35,'stål',1700);slag(a,.18,1,'stål',.4);slag(a,.186,.4,'plast',.2);return}
  prassel(a,0,.1,.12);slag(a,.02,.3,B,.12,.7);glid(a,.03,.085*T0,.44,B,s==='ksp'?620:1050);if(s==='ksp'||s==='ak'||s==='oppen')fjader(a,.05,.07*T0,.1);slag(a,.125*T0,.72,B,.45*k);
  if(s==='oppen'){slag(a,.14*T0,.4,'stål',.2);return}
  const t=(s==='ksp'?.34:.215)*T0;if(s==='ksp')glid(a,t-.11,.1,.24,B,520);else glid(a,t,.04,.32,B,1700);slag(a,t+.045,1,B,.85*k);slag(a,t+.053,.45,m,.2);slag(a,t+.075,.16,B,0);if(s==='std'&&b==='alu')fjader(a,t-.02,.07,.13)},
 repet(a,[m,b,k,T0]){handslag(a,0,.18);slag(a,.03,.5,b,.25);slag(a,.045,.24,b,0);glid(a,.1,.12*T0,.4,b,760);slag(a,.235*T0,.78,b,.5);slag(a,.25*T0,.2,'mässing',0,.8);glid(a,.38,.13*T0,.38,b,900);slag(a,.44,.28,'mässing',0,.5);slag(a,.535*T0,.62,b,.4);glid(a,.58,.05,.14,b);slag(a,.655*T0,.9,b,.55);slag(a,.667*T0,.25,b,0);prassel(a,.02,.6,.07)},
 pump(a,[m,b,k]){glid(a,0,.085,.55,'stål',620);slag(a,.02,.25,'plast',.2);slag(a,.1,.9,'stål',.8);slag(a,.108,.4,'plast',.4);slag(a,.13,.2,'plast',0);glid(a,.2,.08,.5,'stål',700);slag(a,.24,.25,'plast',.1);slag(a,.295,1,'stål',.9);slag(a,.304,.42,'plast',.4)},
 klick(a,[m,b,k]){slag(a,.002,.9,b==='tung'?'stål':b,.12,.55);slag(a,.011,.2,b==='plast'?'plast':'stål',0,.4)}};
const LADDL={magut:.62,magin:.75,mantel:.7,repet:.95,pump:.6,klick:.16};
for(const k in LADD){const std=GREPP.ak5c;MEK[k]=[LADDL[k],2,a=>{LADD[k](a,std);rumma(a)}];for(const id in GREPP)MEK[k+'_'+id]=[LADDL[k]*Math.max(1,GREPP[id][3])+.06,2,a=>{LADD[k](a,GREPP[id]);rumma(a)}]}
MEK.sprint=[.9,2,a=>{prassel(a,0,.1,.15);glid(a,.02,.055,.5,'stål',900);slag(a,.08,.8,'stål',.1,1.3);slag(a,.1,.3,'mässing',0);rassel(a,.5,.2,.22,4)}];
MEK.sprint57=[.7,2,a=>{prassel(a,0,.12,.18);glid(a,.02,.09,.45,'alu',700);slag(a,.12,.75,'alu',.2);slag(a,.15,.25,'plast',0)}];
MEK.siktupp=[.3,2,a=>{glid(a,0,.03,.25,'plast');slag(a,.035,.9,'plast',.15);slag(a,.05,.35,'stål',0,.5)}];
MEK.spann=[.6,2,a=>{glid(a,0,.1,.5,'stål',520);fjader(a,.03,.08,.16);slag(a,.12,.7,'stål',.4);glid(a,.2,.04,.2,'stål');slag(a,.265,1,'tung',.7);slag(a,.28,.4,'plast',.2)}];
MEK.sikt57=[.5,1,a=>{glid(a,0,.14,.3,'plast',500);slag(a,.16,.95,'plast',.5);slag(a,.172,.4,'alu',.1)}];
MEK.lage57=[.4,2,a=>{slag(a,.004,.9,'plast',.12,.7);slag(a,.03,.35,'plast',0,.6)}];
MEK.tub=[.7,3,a=>{slag(a,0,1,'tub',1.2,1.5);slag(a,R(.09,.14),.4,'tub',.5);slag(a,R(.2,.28),.18,'tub',.2)}];
MEK.lucka=[1.4,1,a=>{slag(a,.02,.6,'tung',.9,1.6);glid(a,.1,.3,.35,'tung',380);slag(a,.45,1,'tung',1.5,2);slag(a,.95,.8,'tung',1,1.6)}];
