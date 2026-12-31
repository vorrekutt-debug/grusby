/* ───────────── Partiklar: rök, eld, damm, gnistor ───────────── */
const PN=2300,ps=[],pfree=[];
const pg=new THREE.InstancedBufferGeometry();{const b=new THREE.PlaneGeometry(1,1);pg.index=b.index;pg.setAttribute('position',b.attributes.position);pg.setAttribute('uv',b.attributes.uv)}
const pA=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),pB=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),pC=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4);
pg.setAttribute('a',pA);pg.setAttribute('b',pB);pg.setAttribute('v',pC);for(const x of[pA,pB,pC])x.setUsage(THREE.DynamicDrawUsage);
const noiseT=(()=>{const s=256,d=new Uint8Array(s*s*4);for(let y=0,i=0;y<s;y++)for(let x=0;x<s;x++,i+=4){d[i]=clamp(fbm(x/s,y/s,4,6,200)*1.05,0,1)*255;d[i+1]=fbm(x/s,y/s,8,5,220)*255;d[i+3]=255}const t=new THREE.DataTexture(d,s,s);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const pMat=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
uniforms:{nt:{value:noiseT},dt:{value:null},res:{value:new THREE.Vector2()},near:{value:.06},far:{value:1300},sv:{value:V()},fogc:{value:FOG}},
vertexShader:`attribute vec4 a,b,v;varying vec2 u;varying vec4 c;varying float add,vz,sd,strk;void main(){u=uv*2.-1.;c=vec4(b.rgb,v.w);add=b.a;sd=v.y;
vec4 m=viewMatrix*vec4(a.xyz,1.);float r=v.z;strk=v.x;vec2 q;
if(strk>0.){vec2 dir=vec2(cos(r),sin(r));q=dir*position.x*strk+vec2(-dir.y,dir.x)*position.y*a.w;}else q=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy*a.w;
m.xy+=q;vz=-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:`uniform sampler2D nt,dt;uniform vec2 res;uniform float near,far;uniform vec3 sv,fogc;varying vec2 u;varying vec4 c;varying float add,vz,sd,strk;
void main(){float d=texture2D(dt,gl_FragCoord.xy/res).r;float z=near*far/(far-d*(far-near));if(z<vz)discard;
float r=length(u),al;vec3 col=c.rgb;
if(strk>0.){al=smoothstep(1.,0.,abs(u.y))*smoothstep(1.,.3,abs(u.x));}
else{float n=texture2D(nt,u*.21+sd*3.7).r*.62+texture2D(nt,u*.5+sd*9.1).g*.5;al=smoothstep(1.,.1,r+(.55-n)*1.15);
vec3 N=normalize(vec3(u+vec2(n-.5)*.7,sqrt(max(0.,1.-r*r))+.25));float l=clamp(dot(N,sv)*.55+.5,0.,1.);
if(add<.5)col*=mix(vec3(.42,.47,.55),vec3(1.5,1.28,1.),l)*(.65+n*.6);else col*=pow(n*1.5,1.6);
al*=clamp((z-vz)/(.35+.0),0.,1.)*clamp((vz-.35)*1.4,0.,1.);}
al*=c.a;if(add<.5)col=mix(fogc,col,exp(-vz*vz*.0000212));
gl_FragColor=vec4(col*al,al*(1.-add));}`});
const pScene=new THREE.Scene(),pMesh=new THREE.Mesh(pg,pMat);pMesh.frustumCulled=false;pScene.add(pMesh);
/* p: läge, v: fart, s0->s1 storlek, l livslängd, c färg, a alfa, add additiv, g gravitation, dr luftmotstånd, st streck */
function puff(o){if(ps.length>=PN)return;ps.push({x:o.p.x,y:o.p.y,z:o.p.z,vx:o.v?.x||0,vy:o.v?.y||0,vz:o.v?.z||0,s0:o.s0||.3,s1:o.s1||1,l:o.l||1,t:0,c:o.c||[1,1,1],c2:o.c2,a:o.a??1,add:o.add||0,g:o.g||0,dr:o.dr||0,r:R(0,6.28),w:R(-.5,.5),st:o.st||0,k:0,sd:Math.random()})}
const wind=V(.9,0,.35);
function stepP(dt){const cp=camera.position,cr=camera.matrixWorldInverse;let n=0;
 for(let i=0;i<ps.length;i++){const p=ps[i];p.t+=dt;if(p.t>=p.l)continue;const k=Math.exp(-p.dr*dt);p.vx=(p.vx-wind.x*(p.add?0:1))*k+wind.x*(p.add?0:1);p.vz=(p.vz-wind.z*(p.add?0:1))*k+wind.z*(p.add?0:1);p.vy=p.vy*k-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;if(p.g>0&&p.y<groundH(p.x,p.z)+.04){p.y=groundH(p.x,p.z)+.04;p.vy*=-.35;p.vx*=.6;p.vz*=.6}
  p.k=(p.x-cp.x)**2+(p.y-cp.y)**2+(p.z-cp.z)**2;ps[n++]=p}
 ps.length=n;ps.sort((a,b)=>b.k-a.k);
 for(let i=0;i<n;i++){const p=ps[i],t=p.t/p.l,s=lerp(p.s0,p.s1,1-(1-t)**2.2),c=p.c,d=p.c2||c;pA.setXYZW(i,p.x,p.y,p.z,s);pB.setXYZW(i,lerp(c[0],d[0],t),lerp(c[1],d[1],t),lerp(c[2],d[2],t),p.add);
  let r=p.r,L=0;if(p.st){const e=cr.elements,sx=e[0]*p.vx+e[4]*p.vy+e[8]*p.vz,sy=e[1]*p.vx+e[5]*p.vy+e[9]*p.vz;r=Math.atan2(sy,sx);L=Math.max(p.st*Math.hypot(sx,sy),s)}
  pC.setXYZW(i,L,p.sd,r,p.a*(p.add?1-t*t:Math.min(1,t*9)*(1-t)**1.3))}
 pg.instanceCount=n;pA.needsUpdate=pB.needsUpdate=pC.needsUpdate=true}
/* Småskräp med ballistik (inte stelkroppar): flisor, glassplitter, hylsor */
const BN=qi?2600:1100,bits=[],bitM=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1),new THREE.MeshStandardMaterial({roughness:.55,metalness:.1,flatShading:true}),BN);
bitM.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(BN*3).fill(1),3);bitM.frustumCulled=false;bitM.castShadow=true;bitM.receiveShadow=true;bitM.count=BN;for(let i=0;i<BN;i++){bitM.setMatrixAt(i,ZERO);bits.push({on:false})}scene.add(bitM);let bi=0;
function bit(p,v,s,c,flat=1){const b=bits[bi];b.on=true;b.p=(b.p||V()).copy(p);b.v=(b.v||V()).copy(v);b.q=b.q||new THREE.Quaternion().random();b.w=(b.w||V()).set(R(-14,14),R(-14,14),R(-14,14));b.s=(b.s||V()).set(s,s*flat,s*R(.6,1.2));b.t=0;b.r=false;bitM.setColorAt(bi,tC.setRGB(...c));bitM.instanceColor.needsUpdate=true;bi=(bi+1)%BN;b.H=null;return b}
function stepBits(dt){let any=false;for(let i=0;i<BN;i++){const b=bits[i];if(!b.on)continue;b.t+=dt;if(b.r&&b.t<16)continue;any=true;if(b.t>16){b.on=false;bitM.setMatrixAt(i,ZERO);continue}
 b.v.y-=9.81*dt;b.v.multiplyScalar(1-.25*dt);b.p.addScaledVector(b.v,dt);let g=groundH(b.p.x,b.p.z)+b.s.y*.3+(onWalk(b.p.x,b.p.z)?.12:0);if(b.H&&b.gy>g){/* splitter som faller inåt stannar på våningens golv */const H=b.H,x=b.p.x-H.o.x,z=b.p.z-H.o.z,s=2*H.yaw.w*H.yaw.y,c=1-2*H.yaw.y**2;if(Math.abs(x*s+z*c)<H.N.d/2-.12&&b.p.y>b.gy-.4)g=b.gy+b.s.y*.3}if(b.p.y<g){b.p.y=g;b.v.y*=-.32;b.v.x*=.6;b.v.z*=.6;b.w.multiplyScalar(.5);if(b.v.lengthSq()<.12)b.r=true}
 tQ.setFromEuler(tE.set(b.w.x*dt,b.w.y*dt,b.w.z*dt));b.q.multiply(tQ);bitM.setMatrixAt(i,tM.compose(b.p,b.q,b.s))}if(any)bitM.instanceMatrix.needsUpdate=true}
const tE=new THREE.Euler();

