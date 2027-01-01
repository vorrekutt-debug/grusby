/* ───────────── Kroppsställning och stegljud ─────────────
   Tre ställningar: stå, huk och ligg. P.pos är alltid fotpunkten + 0,89 m, kapseln krymper nedåt mot marken i stället. */
const STALL=[[.52,.34,0,.5],[.22,.34,-.3,.4],[.02,.26,-.58,.16]],STH=[1.74,1.1,.6];let stNu=0;
const stVill=()=>P.prone?2:P.crouchOn?1:0;
/* fritt över huvudet, mätt i mitten och runt om */
function kanResa(n){if(n>=stNu)return true;const f=P.pos.y-.89,o=.3,L=STH[n]-o;for(const[a,b]of[[0,0],[.22,0],[-.22,0],[0,.22],[0,-.22]]){const h=cast(V(P.pos.x+a,f+o,P.pos.z+b),V(0,1,0),L,pBody);if(h)return false}return true}
function stallning(n){if(!kanResa(n)){note('För lågt i tak för att resa sig',1200);return false}P.prone=n===2;P.crouchOn=n>0;if(n===2){nz(0,.35,900,300,.12,'lowpass',.8,.05);P.vel.multiplyScalar(.3)}return true}
function stepStall(){const n=P.dead||P.lad||P.man||P.tank||P.rbs?0:stVill();if(n===stNu)return;if(!kanResa(n)){P.crouchOn=true;P.prone=stNu===2;return}stNu=n;const[h,r,o,a]=STALL[n];pCol.setShape(new RAPIER.Capsule(h,r));pCol.setTranslationWrtParent({x:0,y:o,z:0});cc.enableAutostep(a,.2,true)}
/* ögats höjd: aldrig närmare än 0,27 m från det som ligger under kameran eller strax framför den */
function ogaH(y){if(P.tank||P.dead||stNu===0&&P.lig<.02)return y;const x=P.pos.x,z=P.pos.z,fx=-Math.sin(P.yaw)*.4,fz=-Math.cos(P.yaw)*.4;let g=-99;for(const k of[0,1]){const o=P.pos.y-.89+.75,h=cast(V(x+fx*k,o,z+fz*k),V(0,-1,0),2,pBody);if(h&&h.timeOfImpact>.02)g=Math.max(g,o-h.timeOfImpact)}return Math.max(y,g+.27)}
/* ── Underlag ── */
const YTA={metal:'met',car:'met',veh:'met',wood:'tra',planks:'tra',cloth:'gra',mark:'gra',sand:'gru',gravel:'gru'};
function markYta(x,z){if(groundH(x,z)<WATER+.02&&iVatten(x,z))return'vat';if(typeof uteYta==='function'&&Math.max(Math.abs(x),Math.abs(z))>GH-2)return uteYta(x,z);if(road2(x,z)<6.6||hardD(x,z)<0)return'asf';const i=gi(clamp(Math.round(x+GH),0,GN),clamp(Math.round(z+GH),0,GN));if(burn[i]>.35)return'gru';const g=gInfo[i*2];if(Math.max(Math.abs(x),Math.abs(z))>62&&!arPark(x,z))return'asf';return Math.abs(g)>.45?'asf':'gra'}
function underlag(p=P.pos,ex=pBody){const f=p.y-.89;if(f<WATER+.12&&groundH(p.x,p.z)<WATER&&iVatten(p.x,p.z))return'vat';const h=cast(V(p.x,f+.45,p.z),V(0,-1,0),1.1,ex);if(!h||isGround(h.collider)){const y=markYta(p.x,p.z);return snoU.value>.5&&(y==='asf'||y==='gra')?'gru':y}const o=colMap.get(h.collider.handle);if(o?.kind==='piece'&&o.mat!=='metal'&&inHouse(p.x,p.z,.3))return'tra';return YTA[o?.mat]||'asf'}
/* Ljuden räknas fram som vågformer vid start: häl och tå med olika klang, plus korn, strån, plåtsvängning eller vatten */
{const thud=(a,t,g,f,d)=>{const n=Math.round(GSR*d*6),o=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const s=i/GSR;ph+=6.28319*f*(1+.6*Math.exp(-s/.008))/GSR;o[i]=Math.sin(ph)*Math.exp(-s/d)}mixTo(a,o,g,t)},korn=(a,t0,t1,n,g,f0,f1,d=.004)=>{for(let i=0;i<n;i++){const t=R(t0,t1);mixTo(a,bq(wn(Math.round(GSR*d*5),s=>Math.exp(-s/R(d*.4,d))),'bp',R(f0,f1),1.1),g*R(.3,1),t)}},sus=(a,t,d,g,f,q=.7)=>mixTo(a,bq(wn(Math.round(GSR*d),s=>Math.sin(Math.PI*Math.min(1,s/d))**1.6),'bp',f,q),g,t);
Object.assign(MEK,{
 s_asf:[.24,5,a=>{const t=R(.05,.075);thud(a,0,.5,R(95,120),.016);mixTo(a,bq(wn(1400,s=>Math.exp(-s/.006)),'bp',R(1500,2100),.8),1.1);korn(a,0,.05,7,.22,2600,6000,.002);thud(a,t,.26,150,.01);mixTo(a,bq(wn(1200,s=>Math.exp(-s/.005)),'bp',R(2300,3100),.8),.5,t);korn(a,t,t+.06,6,.14,3000,7000,.002)}],
 s_gra:[.34,5,a=>{thud(a,.005,.5,R(62,78),.026);sus(a,0,.16,.5,R(1500,2200));sus(a,.05,.2,.32,R(3200,4300));korn(a,.01,.2,22,.16,2200,7000,.003);korn(a,.03,.12,4,.2,500,1100,.008)}],
 s_gru:[.32,5,a=>{thud(a,0,.42,R(80,100),.018);korn(a,0,.17,46,.42,1300,5200,.0045);sus(a,0,.15,.25,2300)}],
 s_tra:[.36,5,a=>{const f=R(100,135);thud(a,0,.85,f,.034);thud(a,.001,.32,f*2.3,.022);mixTo(a,bq(wn(1000,s=>Math.exp(-s/.004)),'bp',1100,1),.6);const t=R(.06,.085);thud(a,t,.4,f*1.35,.024);mixTo(a,bq(wn(800,s=>Math.exp(-s/.003)),'bp',1500,1),.3,t);if(Math.random()<.4)scrape(a,.09,.16,.12,R(420,700))}],
 s_met:[.6,5,a=>{const f=R(300,420);clack(a,0,.75,f,.075,.5);thud(a,0,.5,85,.03);const t=R(.06,.09);clack(a,t,.36,f*1.3,.05,.4);korn(a,.05,.3,5,.06,2500,6000,.004)}],
 s_vat:[.6,5,a=>{sus(a,0,.24,1,R(500,800),.5);sus(a,.05,.36,.5,R(1500,2300),.6);for(let i=0;i<9;i++){const t=R(.05,.4),f0=R(380,1100),n=Math.round(GSR*.05),o=new Float32Array(n);let ph=0;for(let k=0;k<n;k++){const s=k/n;ph+=6.28319*f0*(1+s*.9)/GSR;o[k]=Math.sin(ph)*Math.sin(Math.PI*s)**2}mixTo(a,o,R(.06,.2),t)}}],
 s_dra:[.62,4,a=>{sus(a,0,.5,.55,R(650,900),.6);sus(a,.08,.4,.3,R(1900,2600),.8);korn(a,.05,.5,8,.1,900,2600,.006);clack(a,R(.1,.3),.07,900,.01,.6)}],
 s_ut:[.3,3,a=>{thud(a,0,1,70,.04);sus(a,0,.12,.4,900);clack(a,.03,.12,1000,.012,.5);clack(a,.07,.09,1500,.01,.5)}]})}
const SGAIN={asf:.34,gra:.3,gru:.42,tra:.46,met:.5,vat:.6};
snd.step=(run,y=underlag())=>{if(!GS['s_'+y]?.length){nz(0,.09,run?900:620,160,run?.09:.055,'lowpass',.8,.12);return}const k=run?1.35:P.crouchOn?.45:.85;gplay('s_'+y,SGAIN[y]*k,{rate:run?1.06:P.crouchOn?.9:1,wet:y==='tra'?.18:y==='met'?.14:.05});if(run&&Math.random()<.5)gplay('s_ut',.1)};
snd.kryp=()=>{const y=underlag();gplay('s_dra',.34,{});if(y!=='asf')gplay('s_'+y,SGAIN[y]*.4,{at:.12,rate:.8});else gplay('s_gru',.09,{at:.1})};
snd.stegVid=(p,y,run)=>gplay('s_'+y,run?.7:.45,{p,ref:3});
