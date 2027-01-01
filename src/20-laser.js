/* ───────────── Laserutpekare med värmekamera ─────────────
   Siktet visar värme: kroppar, fordon och eld lyser rött mot kall bakgrund. Vänster knapp tänder IR-lasern, som bara syns i värmebilden.
   Håll pricken stilla på målet i fem sekunder, då fäller Gripen sin robot. Den styr mot pricken så länge lasern lyser, annars mot sista punkten. */
const LAS={t:0,a:null,p:null,o:null,n:null,on:false,last:false,dist:0,mal:null,pip:0},LASTID=5,lasFordon=o=>!!o&&(['car','tank','veh','heli','boat'].includes(o.kind)||o.spd!==undefined&&!!o.body);
const lasSikte=()=>{const w=W[P.cur];return w.t==='tom'&&P.ads>.6&&!P.dead&&!P.tank&&!P.tp};
const lasE=hudE('lasS','<svg viewBox="-160 -90 320 180" fill="none" stroke="#dfe7ea" stroke-width=".7"><path d="M-150-62V-80H-132M132-80H150V-62M150 62V80H132M-132 80H-150V62" stroke-width="1.2"/><path d="M-44 0H-9M9 0H44M0-34V-9M0 9V34M-44-3V3M44-3V3M-27-1.5V1.5M27-1.5V1.5M-3-34H3M-3 34H3"/><circle r="15" stroke-opacity=".3" stroke-width="1.6"/><circle class="ring" r="15" stroke="#7dff9a" stroke-width="1.8" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90)"/></svg><p class="vo"></p><p class="ho"></p><p class="st"></p>');
function lasSteg(akt,dt){const d=camera.getWorldDirection(V()),h=cast(camera.position,d,700),w=ARS.tom;laser.visible=false;LAS.p=h?camera.position.clone().addScaledVector(d,h.timeOfImpact):null;LAS.dist=h?h.timeOfImpact:0;const o=h?colMap.get(h.collider.handle):null;LAS.on=akt&&!!h;
 if(!akt||!h){if(!akt||!LAS.last)LAS.last=false;LAS.t=0;LAS.a=null;return}
 if(LAS.last){/* målet följer pricken tills roboten slagit ner */if(LAS.mal){LAS.mal.copy(LAS.p);if(NET.on&&lim('tomT',180))NET.ev('tomT',LAS.p.x,LAS.p.y,LAS.p.z)}return}
 if((w.cd||0)>now){LAS.t=0;return}
 const f=lasFordon(o)&&o===LAS.o,tol=1.1+LAS.dist*.011;if(!LAS.a||!f&&LAS.a.distanceTo(LAS.p)>tol){if(LAS.t>.5)snd.click(0,420);LAS.t=0;LAS.pip=0;LAS.a=LAS.p.clone()}else if(f)LAS.a.copy(LAS.p);else LAS.a.lerp(LAS.p,1-Math.exp(-.5*dt));
 LAS.o=o;LAS.t+=dt;if(LAS.t>LAS.pip){LAS.pip+=LAS.t>3.5?.25:.5;snd.click(0,LAS.t>3.5?2600:1900)}if(LAS.t>=LASTID){LAS.last=true;LAS.pip=0;callTom(LAS.p)}}
/* värmebilden: allt varmt ritas i en egen buffert och jämförs med djupbilden så att inget lyser genom väggar */
const VARM=5,LJUM=6,varM=new THREE.ShaderMaterial({uniforms:{dt:{value:null},res:{value:new THREE.Vector2()},v:{value:1}},vertexShader:`varying vec3 n,p;void main(){vec4 q=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix)*m;
#endif
q=modelViewMatrix*q;n=normalMatrix*m;p=q.xyz;gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec3 n,p;uniform sampler2D dt;uniform vec2 res;uniform float v;
void main(){float d=texture2D(dt,gl_FragCoord.xy/res).r,z=1./(1.00002-d),f=1./(1.00002-gl_FragCoord.z);if(f>z*1.015+2.)discard;float k=abs(dot(normalize(n),normalize(p)));gl_FragColor=vec4(v*(.5+.5*k),0.,0.,1.);}`,side:THREE.DoubleSide});
let vaT2=0,vaRT=null;function varmLager(){if(now<vaT2)return;vaT2=now+.5;const s=(g,l)=>g?.traverse?.(m=>{if(m.isMesh&&!m.layers.isEnabled(l)&&!m.material.transparent)m.layers.enable(l)});for(const k of SEGS)for(const m of SM[k].L)s(m,VARM);for(const m of ansL)s(m,VARM);for(const k in civM)s(civM[k],VARM);
 for(const L of[cars,tanks,vehs,motos,helis,foeV,TRAF,luft,battar,fpvs,drones])for(const v of L)s(v.g,VARM);for(const o of objs)if(!o.dead&&!o.inst&&o.g.isMesh&&(o.g.geometry===busG||o.g.geometry===tgbG))s(o.g,LJUM);for(const k in utP)if(/^(bil|f_)/.test(k))for(const m of utP[k].L)s(m,LJUM)}
const lasPa=()=>lasSikte()&&play;
function varmRita(){const on=lasPa();uF.th.value=on?1:0;if(!on)return;varmLager();const w=Math.max(2,lastW>>1),h=Math.max(2,lastH>>1);if(!vaRT){vaRT=new THREE.WebGLRenderTarget(w,h,{depthBuffer:true});uF.hm.value=vaRT.texture}vaRT.setSize(w,h);varM.uniforms.dt.value=rtS.depthTexture;varM.uniforms.res.value.set(w,h);
 const m0=camera.layers.mask,b0=scene.background,a0=renderer.shadowMap.autoUpdate,c0=renderer.autoClear,e0=scene.fog;renderer.shadowMap.autoUpdate=false;scene.overrideMaterial=varM;renderer.setRenderTarget(vaRT);renderer.setClearColor(0,1);renderer.clear();renderer.autoClear=false;
 camera.layers.set(LJUM);varM.uniforms.v.value=.66;renderer.render(scene,camera);camera.layers.set(VARM);varM.uniforms.v.value=1;renderer.render(scene,camera);
 camera.layers.mask=m0;scene.overrideMaterial=null;renderer.shadowMap.autoUpdate=a0;renderer.autoClear=c0;renderer.setClearColor(0,0);uF.lz.value.set(.5,.5,LAS.on?1:0,LAS.last?1:LAS.t/LASTID)}
function lasVy(real){const on=lasPa();lasE.hidden=!on;if(!on)return;$('hud').classList.add('sikte');$('cross').style.opacity=0;const w=ARS.tom,k=clamp(LAS.t/LASTID,0,1),hd=((-P.yaw*180/Math.PI)%360+360)%360,cd=(w.cd||0)-now;lasE.querySelector('.ring').setAttribute('stroke-dasharray',(LAS.last?100:k*100).toFixed(0)+' 100');
 sattT(lasE.children[1],'IR '+(LAS.on?'på':'av')+'<br>'+(LAS.p?Math.round(LAS.dist)+' m':'Inget eko'));sattT(lasE.children[2],'Bäring '+String(Math.round(hd)).padStart(3,'0')+'<br>Värme');
 sattT(lasE.children[3],LAS.last?'Mål låst. Håll kvar lasern för att styra roboten':cd>0?'Nästa robot om '+Math.ceil(cd)+' s':LAS.on?'Håll stilla '+Math.max(0,LASTID-LAS.t).toFixed(1).replace('.',',')+' s':'Håll vänster knapp och peka i fem sekunder')}
/* Robotens bana: en båge som slutar rakt mot pricken från ett håll där inget är i vägen */
function tomBana(o){const t=o.t,a0=Math.atan2(P.pos.x-t.x,P.pos.z-t.z),D=Math.hypot(o.p.x-t.x,o.p.z-t.z);let b=V(0,1,0);ut:for(const e of[1,.75,1.25,.5,1.45])for(const a of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,3.14]){const d=V(Math.sin(a0+a)*Math.cos(e),Math.sin(e),Math.cos(a0+a)*Math.cos(e)),h=cast(t.clone().addScaledVector(d,90),d.clone().negate(),88.4);if(!h){b=d;break ut}}o.p0=o.p.clone();o.dir=b;o.L=Math.min(230,Math.max(90,D*.6));o.u=0;o.fart=120}
function stepTom(o,dt){if(!o.p0)tomBana(o);o.fart=Math.min(185,o.fart+30*dt);const c=o.t.clone().addScaledVector(o.dir,o.L),pt=u=>V().copy(o.p0).multiplyScalar((1-u)**2).addScaledVector(c,2*u*(1-u)).addScaledVector(o.t,u*u),dv=c.clone().sub(o.p0).multiplyScalar(2*(1-o.u)).addScaledVector(o.t.clone().sub(c),2*o.u),q0=o.p.clone();
 o.u=Math.min(1,o.u+o.fart*dt/Math.max(8,dv.length()));o.p.copy(pt(o.u));const dir=o.p.clone().sub(q0),sp=dir.length();if(sp>1e-4)dir.divideScalar(sp);else dir.copy(o.dir).negate();o.v.copy(dir).multiplyScalar(o.fart);o.life-=dt;
 if(o.u>=1||o.life<0){const p=o.u>=1?o.t.clone():o.p.clone();scene.remove(o.g);toms.splice(toms.indexOf(o),1);p.y=Math.max(p.y,groundH(p.x,p.z)+.3);explode(p,14,520);todo.push({t:now+.16,f:()=>{boomFx(p.clone().add(V(0,3,0)),9)}});pipHold=now+.9;if(LAS.mal===o.t){LAS.mal=null;LAS.last=LAS.on}return}
 o.g.position.copy(o.p);o.g.quaternion.setFromUnitVectors(tP.set(0,0,-1),dir);const bk=o.p.clone().addScaledVector(dir,-2.8);puff({p:bk,v:dir.clone().multiplyScalar(-8),s0:.5,s1:2.6,l:2.4,c:[.75,.73,.7],a:.4,dr:2});puff({p:bk,s0:.7,s1:.2,l:.08,c:[9,5,2],add:1,a:.9})}
