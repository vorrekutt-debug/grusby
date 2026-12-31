/* ───────────── Vapenljud ─────────────
   Varje skott räknas fram som en vågform: mynningsknallens tryckvåg (Friedlander), kulans överljudssmäll, kruttgasernas brus,
   tryckstöt i basen, studsar mot husväggar, efterklang och vapnets egen mekanik. Allt mättas hårt, som i en mikrofon nära vapnet. */
const GS={},GSR=44100;
const bq=(x,type,f0,q=.7,f1)=>{const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0,b0=0,b1=0,b2=0,a1=0,a2=0;for(let i=0;i<x.length;i++){if(!(i&63)&&(f1||!i)){const f=f1?f0*Math.pow(f1/f0,i/x.length):f0,w=6.28319*Math.min(f,GSR*.45)/GSR,c=Math.cos(w),al=Math.sin(w)/(2*q),a0=1+al;if(type==='lp'){b1=(1-c)/a0;b0=b2=b1/2}else if(type==='hp'){b1=-(1+c)/a0;b0=b2=-b1/2}else{b0=al/a0;b1=0;b2=-b0}a1=-2*c/a0;a2=(1-al)/a0}const v=b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y};
const wn=(n,f)=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*f(i/GSR);return a};
const mixTo=(a,b,g=1,t=0)=>{const o=Math.round(t*GSR);for(let i=Math.max(0,-o);i<b.length&&i+o<a.length;i++)a[i+o]+=b[i]*g};
const norm=(a,p=.97)=>{let m=0;for(const v of a)m=Math.max(m,Math.abs(v));for(let i=0;i<a.length;i++)a[i]*=p/(m||1);return a};
/* metall mot metall: några oharmoniska svängningar plus själva anslaget */
function clack(a,t,g,f,dec=.018,sharp=1){dec*=.42;const n=Math.round(GSR*Math.max(.03,dec*9)),o=new Float32Array(n);for(const k of[1,1.47,2.09,2.76,3.62,5.1]){const w=6.28319*f*k*R(.97,1.03),p=R(0,6),d=dec*R(.6,1.2)/Math.sqrt(k),v=R(.5,1)/Math.sqrt(k);for(let i=0;i<n;i++){const s=i/GSR;o[i]+=Math.sin(w*s+p)*Math.exp(-s/d)*v}}const c=bq(wn(n,s=>Math.exp(-s/.0022)),'hp',1500);mixTo(o,c,4*sharp);mixTo(o,bq(wn(n,s=>Math.exp(-s/.006)),'bp',f*1.6,.8),3);mixTo(o,bq(wn(n,s=>Math.exp(-s/.009)),'lp',700),2.2);mixTo(a,norm(o),g,t)}
/* metall som glider mot metall */
function scrape(a,t,d,g,f){const n=Math.round(GSR*d),o=bq(wn(n,s=>Math.sin(Math.PI*Math.min(1,s/d))**.7*(.55+.45*Math.sin(s*R(560,640)))),'bp',f,.9);mixTo(o,bq(wn(n,s=>Math.sin(Math.PI*Math.min(1,s/d))),'bp',f*2.3,1.2),.6);mixTo(a,norm(o),g,t)}
/* Efterklangen byggs som i verkligheten: själva knallen studsar mot hundratals ytor. Varje studs är en kopia av knallen,
   dovare och svagare ju längre den färdats, i stället för en jämn brusmatta. */
function shotWave(o){const N=Math.round(o.len*GSR),D=new Float32Array(N),M=Math.min(N,Math.round(GSR*(o.body*8+.05))),T0=o.T*1e-3;
 // tryckvågen: brant front, undertryck, och ett par snabba studsar i mark och vapen
 for(const[d,g]of[[0,1],[T0*1.7+.0008,-.55],[.0037,.6],[.0062,-.32],[.0094,.22]])for(let i=0;i<GSR*T0*8;i++){const t=i/GSR,j=i+Math.round((d+.0003)*GSR);if(j<N)D[j]+=g*o.blast*(1-t/T0)*Math.exp(-1.15*t/T0)}
 // turbulent krutgas: bruset pumpas av tryckvågen i korta stötar
 const gas=wn(M,t=>Math.exp(-t/o.body)*(.55+.45*Math.sin(t*o.p0*9+3*Math.sin(t*410))));mixTo(D,bq(gas,'lp',o.f0,.7,o.f1),o.gas);mixTo(D,bq(gas,'bp',o.mid,.9),o.gas*.9);mixTo(D,wn(M,t=>Math.exp(-t/.0028)),o.crack);
 for(let i=0;i<N;i++)D[i]=Math.tanh(D[i]*o.drive);
 const src=bq(D.slice(0,Math.min(N,Math.round(GSR*(o.body*2.2+.012)))),'hp',95),K=src.length;let ph=0;for(let i=0;i<N;i++){const t=i/GSR,e=Math.exp(-t/o.pd);if(e<.001)break;ph+=6.28319*(o.p1+(o.p0-o.p1)*Math.exp(-t/(o.pd*.28)))/GSR;D[i]+=o.punch*.55*Math.tanh(2.2*Math.sin(ph)*e)*Math.min(1,t/.0009)}
 const B=[7000,3600,1900,1000,520].map(f=>bq(src,'lp',f*(o.tb||1),.6));
 return[0,1].map(ch=>{const a=D.slice(),tl=new Float32Array(N);
  for(const[d,g,b]of o.echo){const x=Math.round((d*(1+(ch?1:-1)*.035)+R(0,.004))*GSR);for(let k=0;k<3;k++)mixTo(tl,B[Math.min(4,b+(k>0))],g*[1,-.6,.45][k]*R(.8,1.2),x/GSR+k*R(.003,.011))}
  // glesa slumpstudsar som tätnar med tiden
  let t=.014;while(t<o.len-.05){const e=Math.exp(-t/(o.tail*1.35))+.3*Math.exp(-t/(o.tail*3.4)),b=clamp(Math.floor(Math.log2(1+t/o.tail*7)),0,4),S1=B[b],g=(Math.random()<.5?-1:1)*e*R(.25,1)*o.tailG,x=t*GSR|0,n=Math.min(K,N-x);for(let i=0;i<n;i++)tl[x+i]+=S1[i]*g;t+=R(.2,1.8)/lerp(170,o.dens||420,Math.min(1,t/.2))}
  mixTo(a,norm(tl,Math.min(.8,o.wet*1.45)));if(o.mech)o.mech(a);for(let i=0;i<N;i++)a[i]=Math.tanh(a[i]*1.15)*Math.min(1,(N-i)/(GSR*.08));return norm(a,.98)})}
const metal=(L)=>a=>{for(const[t,g,f,d]of L)clack(a,t,g,f,d)};
const RECEPT={
 ak:[4,{wet:0.32,len:1.5,T:.44,blast:3,crack:1.3,body:.013,f0:6500,f1:700,gas:2.6,mid:950,p0:190,p1:62,pd:.045,punch:.75,drive:1.5,echo:[[.031,.3,1],[.072,.24,1],[.128,.18,2],[.23,.12,3]],tail:.16,tailG:.17,mech:metal([[.028,.16,1500,.011],[.068,.2,1150,.013]])}],
 ak5:[3,{wet:0.32,len:1.4,T:.33,blast:3.2,crack:1.8,body:.01,f0:9000,f1:1100,gas:2.6,mid:1500,p0:230,p1:80,pd:.034,punch:.55,drive:1.6,echo:[[.034,.3,0],[.08,.24,1],[.14,.17,2],[.25,.1,3]],tail:.15,tailG:.17,mech:metal([[.024,.15,2100,.009],[.055,.17,1700,.01]])}],
 ak4:[3,{wet:0.4,len:1.9,T:.52,blast:3.4,crack:1.7,body:.016,f0:7500,f1:600,gas:2.8,mid:800,p0:180,p1:50,pd:.06,punch:.85,drive:1.7,echo:[[.035,.34,1],[.09,.28,1],[.17,.21,2],[.3,.15,3]],tail:.21,tailG:.19,mech:metal([[.03,.18,1000,.014],[.075,.2,1400,.012]])}],
 mg:[4,{wet:0.28,len:1.1,T:.5,blast:3,crack:1.3,body:.013,f0:6500,f1:600,gas:2.8,mid:750,p0:165,p1:55,pd:.05,punch:.8,drive:1.7,echo:[[.04,.3,1],[.1,.2,2]],tail:.13,tailG:.16,mech:metal([[.03,.24,820,.014],[.058,.2,1300,.01]])}],
 mg42:[5,{wet:0.27,len:1,T:.48,blast:3.2,crack:1.5,body:.012,f0:7000,f1:700,gas:2.8,mid:900,p0:175,p1:60,pd:.038,punch:.8,drive:1.8,echo:[[.037,.28,1],[.09,.2,2]],tail:.12,tailG:.15,mech:metal([[.018,.22,1250,.01],[.036,.2,900,.012]])}],
 '9mm':[3,{wet:.28,len:1,T:.5,blast:2.4,crack:.7,body:.011,f0:4800,f1:600,gas:2.2,mid:700,p0:210,p1:85,pd:.035,punch:.6,drive:1.3,echo:[[.033,.26,1],[.08,.18,2],[.15,.1,3]],tail:.12,tailG:.15,mech:metal([[.025,.2,1900,.009],[.05,.18,1500,.01]])}],
 hagel:[3,{wet:0.38,len:2,T:.95,blast:3.2,crack:1,body:.021,f0:4600,f1:350,gas:3,mid:520,p0:150,p1:42,pd:.085,punch:1.1,drive:1.6,echo:[[.036,.34,1],[.095,.28,2],[.18,.2,3],[.31,.14,3]],tail:.22,tailG:.19}],
 psg:[3,{wet:0.48,len:3.2,T:.6,blast:3.8,crack:2.2,body:.018,f0:8500,f1:450,gas:3,mid:650,p0:165,p1:40,pd:.085,punch:1,drive:1.9,echo:[[.041,.4,0],[.11,.36,1],[.21,.3,2],[.37,.24,2],[.6,.16,3],[.95,.1,4]],tail:.36,tailG:.2}],
 '50':[2,{wet:.52,len:4,T:1.05,blast:4.2,crack:2.4,body:.03,f0:7000,f1:220,gas:3.4,mid:420,p0:125,p1:29,pd:.13,punch:1.4,drive:2.2,echo:[[.045,.45,0],[.12,.42,1],[.25,.36,2],[.46,.28,3],[.8,.18,4],[1.2,.1,4]],tail:.5,tailG:.22,mech:metal([[.05,.14,620,.02],[.13,.16,820,.02]])}],
 grg:[2,{wet:0.55,len:4.5,T:2.6,blast:4,crack:2.2,body:.06,f0:6500,f1:130,gas:3.6,mid:300,p0:95,p1:25,pd:.2,punch:1.4,drive:2.3,echo:[[.05,.5,1],[.14,.42,1],[.3,.34,2],[.55,.24,3],[.95,.14,4]],tail:.6,tailG:.21,tb:.8}],
 rpg:[2,{wet:0.42,len:3.4,T:1.7,blast:3.2,crack:1.5,body:.05,f0:6000,f1:240,gas:3,mid:480,p0:120,p1:40,pd:.12,punch:1.1,drive:1.8,echo:[[.045,.4,1],[.13,.3,2],[.28,.2,3]],tail:.32,tailG:.17,mech(a){/* motorn tänder och drar iväg */const n=GSR*1.9|0;mixTo(a,bq(wn(n,t=>Math.min(1,t/.05)*Math.exp(-t/.5)*(.7+.3*Math.sin(t*190))),'bp',2400,.6,420),2.2,.1);mixTo(a,bq(wn(n,t=>Math.min(1,t/.04)*Math.exp(-t/.4)),'lp',520,.7,120),2.4,.1)}}],
 kanon:[2,{wet:0.58,len:5,T:3.6,blast:4.4,crack:2.4,body:.09,f0:5600,f1:90,gas:3.8,mid:220,p0:78,p1:21,pd:.3,punch:1.7,drive:2.4,echo:[[.06,.5,1],[.17,.44,2],[.36,.36,3],[.7,.26,4],[1.2,.16,4]],tail:.8,tailG:.21,tb:.65}],
 small:[4,{wet:0.62,len:5.2,T:4.6,blast:4.2,crack:1.8,body:.12,f0:4800,f1:70,gas:3.8,mid:190,p0:66,p1:18,pd:.32,punch:1.7,drive:2.3,echo:[[.07,.5,1],[.2,.42,2],[.42,.32,3],[.8,.22,4]],tail:.85,tailG:.2,tb:.6,mech(a){for(let i=0;i<34;i++){const t=R(.15,2.1);mixTo(a,bq(wn(1200,s=>Math.exp(-s/R(.002,.007))),'bp',R(600,3600),1.5),R(.05,.2)*Math.exp(-t*.8),t)}}}],
 gt:[2,{wet:0.25,len:1.3,T:1.7,blast:2.2,crack:.4,body:.02,f0:2400,f1:300,gas:1.8,mid:380,p0:250,p1:92,pd:.07,punch:1.2,drive:1.2,echo:[[.045,.3,2],[.12,.2,3]],tail:.15,tailG:.14,mech:metal([[.12,.16,900,.016]])}]};
/* mekanik: [längd, antal, funktion] */
const MEK={
 repet:[1,2,a=>{clack(a,.02,.5,1500,.012);clack(a,.075,.42,1050,.014);scrape(a,.11,.16,.3,2600);clack(a,.275,.95,780,.026);scrape(a,.4,.17,.26,3000);clack(a,.565,.8,1000,.02);clack(a,.66,.7,1350,.014);clack(a,.695,.45,700,.02)}],
 mantel:[1.1,1,a=>{clack(a,.0,.4,1500,.012);scrape(a,.03,.09,.35,2400);clack(a,.13,.9,900,.022);scrape(a,.22,.06,.4,2800);clack(a,.29,1,1150,.02);clack(a,.31,.5,640,.02)}],
 magut:[.5,1,a=>{clack(a,.01,.7,1700,.012);scrape(a,.05,.1,.25,1800);clack(a,.16,.4,620,.022)}],
 magin:[.5,1,a=>{scrape(a,0,.08,.25,1700);clack(a,.09,.95,680,.024);clack(a,.135,.7,1500,.013)}],
 pump:[.7,1,a=>{scrape(a,.0,.1,.45,1900);clack(a,.11,1,720,.026);scrape(a,.2,.09,.45,2300);clack(a,.3,1,980,.024);clack(a,.325,.5,560,.02)}],
 /* husras: mullret växer, sedan brötar tegel och betong i några sekunder */ras:[5.5,2,a=>{const n=a.length;mixTo(a,bq(wn(n,t=>sstep(0,.5,t)*Math.exp(-t/1.5)*(.6+.4*Math.sin(t*23+2*Math.sin(t*7)))),'lp',260,.8,70),5);mixTo(a,bq(wn(n,t=>sstep(0,.3,t)*Math.exp(-t/1.1)*(Math.random()<.5?1:.4)),'bp',620,.6,240),2.2);for(let i=0;i<70;i++){const t=R(.05,1)**1.4*4.2,g=R(.15,.9)*Math.exp(-t*.55);mixTo(a,bq(wn(3200,s=>Math.exp(-s/R(.006,.03))),'bp',R(160,1500),1.1),g*1.6,t);if(i%3===0)mixTo(a,bq(wn(5000,s=>Math.exp(-s/.04)),'lp',150,.9),g*3,t)}}],
 klick:[.2,1,a=>clack(a,.002,.9,2100,.007)],
 lucka:[1.4,1,a=>{clack(a,.02,.6,420,.05);scrape(a,.1,.3,.3,900);clack(a,.45,1,300,.07);clack(a,.95,.9,360,.06)}]};
/* ljuden räknas fram i små bitar så att spelet inte hackar: basljuden vid start, övriga vapen när de väljs */
const gsQ=[],gsHas=new Set();let gsRun=false;
function gsAdd(k){if(!S.ctx||gsHas.has(k)||!(RECEPT[k]||MEK[k]))return;gsHas.add(k);const L=GS[k]=[],r=RECEPT[k],m=MEK[k],put=w=>{const b=S.ctx.createBuffer(w.length,w[0].length,GSR);w.forEach((d,h)=>b.copyToChannel(d,h));L.push(b)};for(let i=0;i<(r||m)[r?0:1];i++)gsQ.push([i+(r?0:-.5),()=>{if(r)return put(shotWave(r[1]));const a=new Float32Array(m[0]*GSR);m[2](a);for(let j=0;j<a.length;j++)a[j]=Math.tanh(a[j]*1.3);put([norm(a,.9)])}]);gsQ.sort((a,b)=>a[0]-b[0]);if(!gsRun){gsRun=true;const run=()=>{const j=gsQ.shift();if(!j){gsRun=false;return}j[1]();setTimeout(run,gsQ.length&&gsQ[0][0]<1?0:30)};run()}}
function gsNeed(w){if(w.snd)gsAdd(w.snd);if(w.pump)gsAdd('pump');if(w.t==='gl')gsAdd('gt')}
function gsBuild(){for(const w of W)gsNeed(w);for(const k of['small','ak','repet','mantel','magut','magin','klick','mg','kanon','rpg','lucka','9mm','ras'])gsAdd(k)}
/* Dynamik: ett eget skott trycker undan alla andra ljud ett ögonblick, så som örat gör */
function duck(k,t1){const g=S.duck?.gain,t=S.ctx.currentTime;if(!g)return;g.cancelScheduledValues(t);g.setValueAtTime(Math.min(g.value,1-k),t);g.setTargetAtTime(1,t+t1*.3,t1)}
/* nära explosion: dämpad hörsel och pip i öronen */
function deafen(k){const c=S.ctx;if(!c||S.mute)return;const t=c.currentTime,f=S.ear.frequency;f.cancelScheduledValues(t);f.setValueAtTime(lerp(9000,520,k),t+.09);f.exponentialRampToValueAtTime(20000,t+.6+3.2*k);const o=c.createOscillator(),a=c.createGain();o.frequency.value=R(5200,6100);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(.05*k,t+.12);a.gain.exponentialRampToValueAtTime(.0001,t+1+3*k);o.connect(a).connect(S.mst);o.start(t);o.stop(t+4.2)}
/* spelar ett ljud; p = plats i världen ger avstånd, luftens dämpning, riktning och fördröjning med ljudets hastighet */
function gplay(k,g=1,o={}){const c=S.ctx,L=GS[k];if(!c||S.mute||!L?.length)return;let d=0,pan=0;if(o.own)duck(.72,.22);if(o.p){const v=o.p.clone().sub(camera.position);d=v.length();pan=d>.5?clamp(v.applyQuaternion(camera.quaternion.clone().invert()).x/d,-1,1)*.8:0;g*=(o.ref||8)/((o.ref||8)+d)}if(g<.004)return;
 const s=c.createBufferSource(),a=c.createGain(),t=c.currentTime+(o.at||0)+d/343;s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=(o.rate||1)*R(.97,1.03)*(timeK<.9?lerp(.4,1,timeK):1);a.gain.value=g;let n=s;if(d>6){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(420,17000/(1+d*.055));f.Q.value=.3;n.connect(f);n=f}n.connect(a);n=a;if(c.createStereoPanner&&pan){const q=c.createStereoPanner();q.pan.value=pan;n.connect(q);n=q}n.connect(S.gun);if(o.wet||d>20){const w=c.createGain();w.gain.value=(o.wet||0)+Math.min(.8,d*.006);n.connect(w).connect(S.rev)}s.start(t);return s}
Object.assign(snd,{
 mg(){gplay('mg',1,{own:1})},thump(){gplay('gt',.95,{own:1})},
 cannon(){gplay('kanon',1.6,{own:1});deafen(.18);gplay('lucka',.55,{at:1.2})},
 far(p,k='ak'){gplay(k,1.1,{p,ref:k==='ak'?10:18})},
 boom(p,k){const d=near(p);if(d<k*13)deafen(clamp(1.1-d/(k*13),.1,1));gplay('small',clamp(.8+k*.5,.6,1.9),{p,ref:12+k*11,rate:clamp(1.25-k*.14,.72,1.25)})},
 pump(at=0){gplay('pump',.85,{at,wet:.05})},repet(at=0){gplay('repet',.8,{at,wet:.06})},mantel(at=0){gplay('mantel',.75,{at,wet:.05})},magut(at=0){gplay('magut',.6,{at})},magin(at=0){gplay('magin',.75,{at})},torr(){gplay('klick',.6)}});
