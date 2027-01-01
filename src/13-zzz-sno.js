/* ───────────── Vinter ─────────────
   Snön läggs på det som är vänt uppåt i de material som ligger utomhus: mark, gator, tak, landmärken, träd och gräs.
   Körbanorna blir slaskiga i stället för vita. Alla material delar samma uniform, så inget behöver kompileras om när vädret byts. */
const snoU={value:0};let snoN=0;
function snoa(m,K=1,vag=0,lo=.5){const f=m.onBeforeCompile,k0=m.customProgramCacheKey?.()||'',id='sno'+snoN++;
 m.onBeforeCompile=function(s,r){f?.call(this,s,r);s.uniforms.snoU=snoU;const a='#include <lights_physical_fragment>';if(!s.fragmentShader.includes(a))return;
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float snoU;float snH(vec2 p){p=fract(p*vec2(.1031,.1173));p+=dot(p,p+33.33);return fract((p.x+p.y)*p.x);}
float snV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(snH(i),snH(i+vec2(1.,0.)),f.x),mix(snH(i+vec2(0.,1.)),snH(i+1.),f.x),f.y);}`)
  .replace(a,`if(snoU>.01){vec3 sN=inverseTransformDirection(nonPerturbedNormal,viewMatrix),sW=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 float s1=snV(sW.xz*.35),s2=snV(sW.xz*2.3+7.),sk=${lo<0?'1.':`smoothstep(${lo.toFixed(2)},${(lo+.3).toFixed(2)},sN.y+(s1-.5)*.25)`}*smoothstep(1.05-snoU,1.3-snoU,.55+s1*.4+s2*.15)*${K.toFixed(2)};
 ${vag?`/* hjulspår och slask */{float vg=road,sp=smoothstep(.25,.75,s1*.6+s2*.4);sk*=1.-vg*(.5+.45*sp);diffuseColor.rgb*=1.-vg*.25*snoU;}`:''}
 vec3 sc=mix(vec3(.42,.48,.58),vec3(.64,.67,.72),.45+.4*s2+.15*s1);diffuseColor.rgb=mix(diffuseColor.rgb,sc,clamp(sk,0.,1.));roughnessFactor=mix(roughnessFactor,.82,sk);normal=normalize(mix(normal,nonPerturbedNormal,sk*.75));}
${a}`)};
 m.customProgramCacheKey=()=>k0+id;m.needsUpdate=true;return m}
snoa(groundMat,1,2);snoa(uteM,1,2);snoa(uTakM,.92,0,.2);snoa(lmM,.9);snoa(MAT.roof,.95,0,.3);snoa(MAT.berg);snoa(leafMat,.75);snoa(firM,.8);snoa(grass.material,.72,0,-1);snoa(MAT.sand,.85);snoa(fasM,.9);
/* flingor: en låda runt kameran som aldrig tar slut */
const SNN=qi>1?9000:qi?6000:2600,snfU={t:{value:0},c:{value:V()},k:{value:0},nr:{value:0},f:{value:new THREE.Color()},h:{value:innerHeight}},snfM=(()=>{const g=new THREE.BufferGeometry(),a=new Float32Array(SNN*3);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(a,3));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:snfU,vertexShader:`uniform float t,nr,h;uniform vec3 c;varying float va;void main(){vec3 B=vec3(30.,15.,30.);float s=.7+.6*fract(position.x*17.3+position.z*5.1),w=position.y*6.28;vec3 p=position*B+vec3(1.1*t+.5*sin(t*.9+w),-1.25*s*t,.5*t+.5*cos(t*.7+w));p=mod(p-c+B*.5,B)-B*.5+c;float L=length(p-c);va=smoothstep(15.,9.,L)*smoothstep(nr,nr+1.2,L+.2);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(h*(.02+.02*s)/max(.8,-v.z),2.,16.);}`,fragmentShader:`uniform float k;uniform vec3 f;varying float va;void main(){vec2 p=gl_PointCoord-.5;float d=1.-smoothstep(.12,.5,length(p));gl_FragColor=vec4(f,va*k*d*.85);}`}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;scene.add(m);return m})();
let andT=0;
function stepSno(dt){const mal=VADN[VAD].sno||0;snoU.value=mal;snfM.visible=mal>.02&&!P.dyk&&inneK!==1;if(!mal)return;snfU.t.value=now%5000;snfU.c.value.copy(camera.position);snfU.h.value=renderer.domElement.height;snfU.k.value=lerp(1,.55,nattU.value);snfU.nr.value=P.tank?2.6:0;snfU.f.value.copy(FOG).multiplyScalar(1.1).lerp(tC.setRGB(.95,.97,1),.45);
 /* andedräkt i kylan */
 if(play&&now>andT&&!P.dead&&!P.tank){const t=keys.ShiftLeft?1.1:2.6;andT=now+t;const a=(p,f,y)=>{for(let i=0;i<4;i++)puff({p:p.clone().addScaledVector(f,.28+i*.03).add(V(0,y,0)),v:f.clone().multiplyScalar(R(.5,.9)).add(V(0,.12,0)),s0:.03,s1:R(.16,.28),l:R(.7,1.2),c:[.8,.83,.87],a:.09,dr:2})};const f=V(-Math.sin(P.yaw),0,-Math.cos(P.yaw));if(!P.tp)a(camera.position,f,-.16);for(const s of sols)if(!s.dead&&s.pos.distanceTo(camera.position)<14&&Math.random()<.6)a(s.eye(),V(-Math.sin(s.yaw),0,-Math.cos(s.yaw)),-.1)}}
