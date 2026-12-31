/* ───────────── Ljud, helt syntetiserat ───────────── */
const S={ctx:null,mute:false,last:{}};
function initAudio(){if(S.ctx){S.ctx.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=S.ctx=new A();S.out=c.createGain();S.out.gain.value=.8;const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=6;S.out.connect(cp).connect(c.destination);
 const n=S.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const ir=c.createBuffer(2,c.sampleRate*2.2,c.sampleRate);for(let k=0;k<2;k++){const e=ir.getChannelData(k);for(let i=0;i<e.length;i++)e[i]=(Math.random()*2-1)*Math.pow(1-i/e.length,3.4)*(i%4409<60?1.6:.5)}
 S.rev=c.createConvolver();S.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.35;S.rev.connect(rg).connect(S.out);
 const loop=(f,g,type)=>{const s=c.createBufferSource();s.buffer=n;s.loop=true;const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;const a=c.createGain();a.gain.value=g;s.connect(b).connect(a).connect(S.out);s.start();return{f:b,g:a}};
 S.wind=loop(320,.035,'lowpass');S.jet=loop(700,0,'bandpass');S.fire=loop(1200,0,'bandpass');
 const o=c.createOscillator();o.type='sawtooth';o.frequency.value=50;const lf=c.createBiquadFilter();lf.type='lowpass';lf.frequency.value=260;S.eng=c.createGain();S.eng.gain.value=0;o.connect(lf).connect(S.eng).connect(S.out);o.start();S.engO=o}
const near=p=>p?camera.position.distanceTo(p):0;
function nz(d,dur,f0,f1,g,type='lowpass',Qv=.8,wet=.4,at=0){const c=S.ctx;if(!c||S.mute||g<.002)return;const t=c.currentTime+at,s=c.createBufferSource();s.buffer=S.noise;const b=c.createBiquadFilter();b.type=type;b.Q.value=Qv;const lp=Math.max(250,18000/(1+d*.09));b.frequency.setValueAtTime(Math.min(f0,lp),t);b.frequency.exponentialRampToValueAtTime(Math.max(30,Math.min(f1,lp)),t+dur);const a=c.createGain();a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b).connect(a);a.connect(S.out);if(wet){const w=c.createGain();w.gain.value=wet;a.connect(w).connect(S.rev)}s.start(t,R(0,2));s.stop(t+dur)}
function tone(dur,f0,f1,g,type='sine',at=0){const c=S.ctx;if(!c||S.mute||g<.002)return;const t=c.currentTime+at,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(a).connect(S.out);o.start(t);o.stop(t+dur)}
const lim=(k,ms)=>{const n=performance.now();if(n-(S.last[k]||0)<ms)return false;S.last[k]=n;return true};
const snd={
 shot(){nz(0,.16,7000,500,.55,'lowpass',.7,.55);nz(0,.05,3800,1800,.5,'bandpass',1,.2);tone(.12,170,42,.6)},
 thump(){tone(.22,140,45,.7);nz(0,.18,1400,200,.4,'lowpass',1,.5)},
 boom(p,k){const d=near(p),g=clamp(k*9/(6+d),0,1.1),at=d/343;nz(d,1.1+k*.7,2600,45,g*1.1,'lowpass',.6,.7,at);nz(d,.25,6000,300,g*.6,'lowpass',.6,.3,at);tone(.9+k*.4,85,22,g,'sine',at);nz(d,2.5+k,420,60,g*.35,'lowpass',.5,.8,at+.12)},
 glass(p){if(!lim('gl',50))return;const g=2.2/(4+near(p));nz(0,.35,6500,4200,g,'highpass',1,.5);for(let i=0;i<4;i++)tone(.12,R(2600,6200),R(2200,5200),g*.18,'triangle',R(0,.25))},
 hit(p,m){if(!lim('h',25))return;const g=1.4/(3+near(p));if(m==='metal'||m==='car'){tone(.09,R(900,1900),500,g*.7,'square');nz(0,.07,5000,2000,g,'bandpass',3,.3)}else nz(0,.09,m==='wood'?1400:2600,400,g*1.3,'lowpass',1,.3)},
 thud(p,k){if(!lim('t',45))return;const g=clamp(k*3/(4+near(p)),0,.6);nz(0,.28,R(500,1100),70,g,'lowpass',1,.4);tone(.14,R(70,120),35,g*.7)},
 crash(p,k){if(!lim('c',120))return;const g=clamp(k*6/(5+near(p)),0,.8);nz(0,.5,3200,200,g,'lowpass',1,.5);tone(.3,R(240,420),90,g*.35,'square')},
 far(p){const d=near(p),g=clamp(7/(5+d),0,.6),at=d/343;nz(d,.2,5000,300,g,'lowpass',.7,.7,at);nz(d,.7,900,120,g*.35,'lowpass',.6,.9,at+.03)},
 ric(p){if(!lim('ric',45))return;const g=1.8/(4+near(p)),f=R(1500,3200);tone(R(.25,.5),f,f*R(.35,.6),g*.3,'triangle');nz(0,.18,f*2,f,g*.35,'bandpass',7,.4)},
 whiz(sup){if(!lim('wz',60))return;if(sup)nz(0,.018,12000,5000,.4,'highpass',.7,.25);nz(0,.09,R(5000,8000),1800,.22,'bandpass',2.5,.1);nz(0,.03,9000,6000,.16,'highpass',1,.1)},
 tick(k){tone(.05,k?1500:2300,k?700:1900,.12,'square')},body(p){if(!lim('bd',40))return;nz(0,.09,700,160,1.6/(3+near(p)),'lowpass',1,.1)},
 pang(p){if(!lim('pg',60))return;const g=2/(4+near(p));tone(.3,R(700,1300),R(500,900),g*.4,'triangle');nz(0,.06,5000,2500,g*.6,'bandpass',4,.4)},
 sniper(){nz(0,.35,8000,250,.8,'lowpass',.7,.9);tone(.2,150,32,.8);nz(0,1.8,700,60,.25,'lowpass',.6,1,.08);snd.click(.45,1600);snd.click(.75,2300)},
 cannon(){nz(0,.5,5000,80,1.2,'lowpass',.6,.8);tone(.7,110,20,1.2);nz(0,2.4,400,50,.5,'lowpass',.6,1,.1);snd.click(1.6,500);snd.click(2.7,700)},mg(){nz(0,.13,6000,400,.6,'lowpass',.7,.5);tone(.09,130,40,.55);nz(0,.04,3200,1500,.3,'bandpass',1.5,.2)},faller(p){const g=2.4/(5+near(p));tone(1.25,1900,520,g*.5,'sine');nz(0,1.25,2600,700,g*.5,'bandpass',5,.3)},beep(){tone(.07,2100,2100,.08,'square');tone(.07,2100,2100,.08,'square',.11)},clank(){nz(0,.12,1600,300,.4,'bandpass',2,.4);tone(.2,220,90,.25,'square');snd.click(.25,900)},radio(){nz(0,.16,2400,2000,.12,'bandpass',4,0);tone(.07,1900,1900,.05,'square',.17)},
 step(run){nz(0,.09,run?900:620,160,run?.09:.055,'lowpass',.8,.12)},
 click(at=0,f=2200){nz(0,.035,f,f*.6,.2,'bandpass',3,.05,at)},pin(){tone(.1,3200,2600,.06,'triangle');nz(0,.04,4000,3000,.12,'bandpass',4,.1)}};

