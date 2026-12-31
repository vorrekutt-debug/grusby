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
function shotWave(o){const N=Math.round(o.len*GSR),core=new Float32Array(N),M=Math.min(N,Math.round(GSR*(o.body*7+.1)));
 // tryckvåg med markstuds
 const T0=o.T*1e-3;for(const[d,g]of[[0,1],[o.T*2e-3+.0011,-.5],[.0042,.55],[.0071,-.28]])for(let i=0;i<GSR*T0*9;i++){const t=i/GSR,j=i+Math.round((d+.0004)*GSR);if(j<N)core[j]+=g*o.blast*(1-t/T0)*Math.exp(-1.1*t/T0)}
 mixTo(core,wn(M,t=>Math.exp(-t/.0035)),o.crack);mixTo(core,bq(wn(M,t=>Math.exp(-t/.016)),'hp',1800),o.crack*.75,.0006);
 mixTo(core,bq(wn(M,t=>Math.min(1,t/.0008)*Math.exp(-t/o.body)),'lp',o.f0,.8,o.f1),o.bodyG);
 mixTo(core,bq(wn(M,t=>Math.exp(-t/(o.body*.7))),'bp',o.mid||900,.8),o.midG??1.2);
 for(let i=0;i<N;i++)core[i]=Math.tanh(core[i]*o.drive)*.85;
 let ph=0;for(let i=0;i<N;i++){const t=i/GSR,e=Math.exp(-t/o.pd);if(e<.0005)break;ph+=6.28319*(o.p1+(o.p0-o.p1)*Math.exp(-t/(o.pd*.35)))/GSR;core[i]+=o.punch*.3*Math.tanh(2*Math.sin(ph)*e)*Math.min(1,t/.0012)}
 // väggstudsar och efterklang, olika i vänster och höger öra
 return[0,1].map(ch=>{const a=core.slice();for(const[d,g,f]of o.echo){const e=bq(core.subarray(0,M),'lp',f);mixTo(a,e,g*R(.8,1.2),d*(1+(ch?1:-1)*R(.01,.05)))}
  const tl=bq(wn(N,t=>Math.min(1,t/.02)*(Math.exp(-t/o.tail)+.35*Math.exp(-t/(o.tail*2.4)))),'lp',o.tf||2600,.6,180);mixTo(a,tl,o.tailG);mixTo(a,bq(tl,'lp',220),o.tailG*.5);
  if(o.mech)o.mech(a);for(let i=0;i<N;i++)a[i]=Math.tanh(a[i]*1.25)*Math.min(1,(N-i)/(GSR*.06));return norm(a)})}
const RECEPT={
 ak:[4,{len:1.1,T:.42,blast:2.6,crack:1.5,body:.034,f0:7500,f1:900,bodyG:2.2,mid:520,midG:2.3,p0:210,p1:58,pd:.05,punch:1.5,drive:2.3,echo:[[.038,.2,3200],[.085,.16,2200],[.15,.1,1400]],tail:.2,tailG:.3,mech(a){clack(a,.026,.2,1500,.011);clack(a,.066,.24,1150,.013)}}],
 mg:[4,{len:.9,T:.5,blast:2.4,crack:1.2,body:.03,f0:6500,f1:700,bodyG:2.2,mid:430,midG:2.3,p0:170,p1:52,pd:.06,punch:2,drive:2.4,echo:[[.045,.2,2600],[.1,.14,1600]],tail:.17,tailG:.26,mech(a){clack(a,.03,.24,820,.014);clack(a,.058,.2,1300,.01)}}],
 psg:[3,{len:3,T:.62,blast:3.4,crack:2,body:.07,f0:9000,f1:420,bodyG:2.6,mid:380,midG:2.4,p0:165,p1:36,pd:.075,punch:2.4,drive:2.8,echo:[[.06,.26,3800],[.14,.24,2600],[.27,.2,1700],[.46,.13,1100],[.72,.08,800]],tail:.55,tailG:.34,tf:3200}],
 kanon:[2,{len:4,T:3.4,blast:3.6,crack:1.6,body:.13,f0:5200,f1:120,bodyG:2.8,mid:300,midG:2,p0:82,p1:23,pd:.2,punch:3.2,drive:3,echo:[[.09,.3,1800],[.22,.26,1100],[.45,.2,700],[.8,.12,450]],tail:.95,tailG:.4,tf:1800}],
 small:[3,{len:4,T:5,blast:3,crack:1.1,body:.16,f0:4200,f1:80,bodyG:3,mid:240,midG:2,p0:64,p1:19,pd:.24,punch:3,drive:2.8,echo:[[.11,.3,1500],[.26,.24,900],[.5,.17,600]],tail:1.05,tailG:.42,tf:1500,mech(a){for(let i=0;i<26;i++){const t=R(.12,1.5);mixTo(a,bq(wn(1200,s=>Math.exp(-s/R(.002,.007))),'bp',R(700,3600),1.5),R(.03,.14)*Math.exp(-t*.9),t)}}}],
 gt:[2,{len:1.1,T:1.6,blast:1.6,crack:.4,body:.03,f0:2600,f1:300,bodyG:1.6,mid:420,midG:2.4,p0:260,p1:88,pd:.08,punch:2.6,drive:1.9,echo:[[.05,.2,1500],[.12,.14,900]],tail:.22,tailG:.2,mech(a){clack(a,.12,.16,900,.016)}}]};
/* mekanik: [längd, antal, funktion] */
const MEK={
 repet:[1,2,a=>{clack(a,.02,.5,1500,.012);clack(a,.075,.42,1050,.014);scrape(a,.11,.16,.3,2600);clack(a,.275,.95,780,.026);scrape(a,.4,.17,.26,3000);clack(a,.565,.8,1000,.02);clack(a,.66,.7,1350,.014);clack(a,.695,.45,700,.02)}],
 mantel:[1.1,1,a=>{clack(a,.0,.4,1500,.012);scrape(a,.03,.09,.35,2400);clack(a,.13,.9,900,.022);scrape(a,.22,.06,.4,2800);clack(a,.29,1,1150,.02);clack(a,.31,.5,640,.02)}],
 magut:[.5,1,a=>{clack(a,.01,.7,1700,.012);scrape(a,.05,.1,.25,1800);clack(a,.16,.4,620,.022)}],
 magin:[.5,1,a=>{scrape(a,0,.08,.25,1700);clack(a,.09,.95,680,.024);clack(a,.135,.7,1500,.013)}],
 klick:[.2,1,a=>clack(a,.002,.9,2100,.007)],
 lucka:[1.4,1,a=>{clack(a,.02,.6,420,.05);scrape(a,.1,.3,.3,900);clack(a,.45,1,300,.07);clack(a,.95,.9,360,.06)}]};
let gsJob=0;
/* ljuden räknas fram i små bitar så att starten inte hackar */
function gsBuild(){const c=S.ctx,q0=[];for(const k in RECEPT)for(let i=0;i<RECEPT[k][0];i++)q0.push([i,()=>{const w=shotWave(RECEPT[k][1]);(GS[k]||(GS[k]=[])).push(w)}]);for(const k in MEK)for(let i=0;i<MEK[k][1];i++)q0.push([i-.5,()=>{const a=new Float32Array(MEK[k][0]*GSR);MEK[k][2](a);for(let j=0;j<a.length;j++)a[j]=Math.tanh(a[j]*1.3);const w=norm(a,.9);(GS[k]||(GS[k]=[])).push([w])}]);q0.sort((a,b)=>a[0]-b[0]);
 const run=()=>{const j=q0.shift();if(!j)return;j[1]();for(const k in GS)GS[k].forEach((w,i)=>{if(w.getChannelData)return;const b=c.createBuffer(w.length,w[0].length,GSR);w.forEach((d,h)=>b.copyToChannel(d,h));GS[k][i]=b});setTimeout(run,gsJob++<6?0:12)};run()}
/* spelar ett ljud; p = plats i världen ger avstånd, luftens dämpning, riktning och fördröjning med ljudets hastighet */
function gplay(k,g=1,o={}){const c=S.ctx,L=GS[k];if(!c||S.mute||!L?.length)return;let d=0,pan=0;if(o.p){const v=o.p.clone().sub(camera.position);d=v.length();pan=d>.5?clamp(v.applyQuaternion(camera.quaternion.clone().invert()).x/d,-1,1)*.8:0;g*=(o.ref||8)/((o.ref||8)+d)}if(g<.004)return;
 const s=c.createBufferSource(),a=c.createGain(),t=c.currentTime+(o.at||0)+d/343;s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=(o.rate||1)*R(.97,1.03)*(timeK<.9?lerp(.4,1,timeK):1);a.gain.value=g;let n=s;if(d>6){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(420,17000/(1+d*.055));f.Q.value=.3;n.connect(f);n=f}n.connect(a);n=a;if(c.createStereoPanner&&pan){const q=c.createStereoPanner();q.pan.value=pan;n.connect(q);n=q}n.connect(S.gun);if(o.wet||d>20){const w=c.createGain();w.gain.value=(o.wet||0)+Math.min(.8,d*.006);n.connect(w).connect(S.rev)}s.start(t);return s}
Object.assign(snd,{
 shot(){gplay('ak',.95)},mg(){gplay('mg',.95)},thump(){gplay('gt',.9)},
 sniper(){gplay('psg',1.25)},
 cannon(){gplay('kanon',1.5);gplay('lucka',.55,{at:1.2})},
 far(p){gplay('ak',1,{p,ref:9})},
 boom(p,k){gplay('small',clamp(.55+k*.45,.4,1.6),{p,ref:9+k*9,rate:clamp(1.25-k*.14,.72,1.25)})},
 repet(at=0){gplay('repet',.8,{at,wet:.06})},mantel(at=0){gplay('mantel',.75,{at,wet:.05})},magut(at=0){gplay('magut',.6,{at})},magin(at=0){gplay('magin',.75,{at})},torr(){gplay('klick',.6)}});
