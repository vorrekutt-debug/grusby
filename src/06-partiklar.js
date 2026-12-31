/* ───────────── Partiklar: rök, eld, damm, gnistor ───────────── */
const PN=3600,ps=[],pfree=[];
const pg=new THREE.InstancedBufferGeometry();{const b=new THREE.PlaneGeometry(1,1);pg.index=b.index;pg.setAttribute('position',b.attributes.position);pg.setAttribute('uv',b.attributes.uv)}
const pA=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),pB=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),pC=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4);
pg.setAttribute('a',pA);pg.setAttribute('b',pB);pg.setAttribute('v',pC);for(const x of[pA,pB,pC])x.setUsage(THREE.DynamicDrawUsage);
const noiseT=(()=>{const s=256,d=new Uint8Array(s*s*4);for(let y=0,i=0;y<s;y++)for(let x=0;x<s;x++,i+=4){d[i]=clamp(fbm(x/s,y/s,4,6,200)*1.05,0,1)*255;d[i+1]=fbm(x/s,y/s,8,5,220)*255;d[i+3]=255}const t=new THREE.DataTexture(d,s,s);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
/* rökatlas: fyra bolmar byggda av klot. R täthet, G och B normal, A höjd */
const rokT=(()=>{const n=512,h=256,d=new Uint8Array(n*n*4);for(let k=0;k<4;k++){const S=[];for(let i=0;i<74;i++){const a=rnd(6.283),r=Math.sqrt(rnd())*.66,s=.12+rnd()*.24*(1.1-r);S.push([Math.cos(a)*r,Math.sin(a)*r,(rnd()-.35)*.4*(1-r),s])}const H=new Float32Array(h*h).fill(-1),T0=new Float32Array(h*h);
 for(const[a,b,z,s]of S){const x0=Math.max(0,((a-s*1.5)*.5+.5)*h|0),x1=Math.min(h-1,((a+s*1.5)*.5+.5)*h|0),y0=Math.max(0,((b-s*1.5)*.5+.5)*h|0),y1=Math.min(h-1,((b+s*1.5)*.5+.5)*h|0);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=(x+.5)/h*2-1,v=(y+.5)/h*2-1,f=(fbm(u*.5+.5+k*.13,v*.5+.5,10,4,500)-.45)*.16,q0=((u-a)**2+(v-b)**2)/(s*s)+f*5,i=y*h+x;if(q0<1)H[i]=Math.max(H[i],z+s*Math.sqrt(1-q0));T0[i]=1-(1-T0[i])*(1-.55*Math.max(0,1-q0*.62))}}
 for(let y=0;y<h;y++)for(let x=0;x<h;x++){const i=y*h+x,g=(X,Y)=>{const v=H[clamp(Y,0,h-1)*h+clamp(X,0,h-1)];return v<-.9?0:v},nx=(g(x-2,y)-g(x+2,y))*h/8,ny=(g(x,y-2)-g(x,y+2))*h/8,l=1/Math.hypot(nx,ny,1),u=(x+.5)/h*2-1,v=(y+.5)/h*2-1,o=((y+(k>>1)*h)*n+x+(k&1)*h)*4;d[o]=255*clamp(T0[i]*1.15,0,1)*sstep(1,.8,Math.hypot(u,v));d[o+1]=(nx*l*.5+.5)*255;d[o+2]=(ny*l*.5+.5)*255;d[o+3]=clamp(g(x,y)*1.4+.25,0,1)*255}}
 const t=new THREE.DataTexture(d,n,n);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const pMat=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
uniforms:{nt:{value:noiseT},ro:{value:rokT},natt:nattU,dt:{value:null},res:{value:new THREE.Vector2()},near:{value:.06},far:{value:1300},sv:{value:V()},fogc:{value:FOG}},
vertexShader:`attribute vec4 a,b,v;varying vec2 u;varying vec4 c;varying float add,vz,sd,strk,rt;void main(){rt=v.z;u=uv*2.-1.;c=vec4(b.rgb,v.w);add=b.a;sd=v.y;
vec4 m=viewMatrix*vec4(a.xyz,1.);float r=v.z;strk=v.x;vec2 q;
if(strk>0.){vec2 dir=vec2(cos(r),sin(r));q=dir*position.x*strk+vec2(-dir.y,dir.x)*position.y*a.w;}else q=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy*a.w;
m.xy+=q;vz=-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:`uniform sampler2D nt,dt,ro;uniform float natt;uniform vec2 res;uniform float near,far;uniform vec3 sv,fogc;varying vec2 u;varying vec4 c;varying float add,vz,sd,strk,rt;
vec3 glod(float t){return vec3(smoothstep(.08,.42,t),smoothstep(.3,.95,t)*.62,smoothstep(.62,1.35,t)*.42)*(t*t*13.);}
void main(){float d=texture2D(dt,gl_FragCoord.xy/res).r;float z=near*far/(far-d*(far-near));if(z<vz)discard;
float r=length(u),al;vec3 col=c.rgb;
if(strk>0.){al=smoothstep(1.,0.,abs(u.y))*smoothstep(1.,.3,abs(u.x));}
else{float n=texture2D(nt,u*.21+sd*3.7).r*.62+texture2D(nt,u*.5+sd*9.1).g*.5,al0=-strk;vec2 tl=vec2(floor(fract(sd*7.31)*2.),floor(fract(sd*3.17)*2.));vec4 b=texture2D(ro,(clamp(u*.5+.5,.01,.99)+tl)*.5);al=clamp(b.r*1.25-smoothstep(.35,1.,al0)*(1.-n)*1.1,0.,1.)*smoothstep(1.,.86,r);
/* ljuset vrids in i bolmens eget plan */
float cr=cos(rt),sr=sin(rt);vec2 ls=vec2(cr*sv.x+sr*sv.y,-sr*sv.x+cr*sv.y);vec3 N=normalize(vec3((b.gb*2.-1.)*1.15+u*.35,.75));float l=clamp(dot(N,vec3(ls,sv.z))*.6+.45,0.,1.);
if(add<.5||add>1.5)col*=mix(vec3(.3,.35,.43),vec3(1.55,1.3,1.02),l)*(.5+b.a*.75)*mix(1.,.1,natt);else col*=pow(n*1.5,1.6);
if(add>1.5){float h=(1.12-al0*1.75)*(.45+b.a*.55+n*.35);h=max(h,(.62-al0*.9)*(1.-smoothstep(.3,.62,b.a)));col+=glod(h);}
al*=clamp((z-vz)/(.35+.0),0.,1.)*clamp((vz-.35)*1.4,0.,1.);}
al*=c.a;if(add<.5||add>1.5)col=mix(fogc,col,exp(-vz*vz*.0000092));
gl_FragColor=vec4(col*al,al*(add>1.5?1.:1.-add));}`});
const pScene=new THREE.Scene(),pMesh=new THREE.Mesh(pg,pMat);pMesh.frustumCulled=false;pScene.add(pMesh);
/* p: läge, v: fart, s0->s1 storlek, l livslängd, c färg, a alfa, add additiv, g gravitation, dr luftmotstånd, st streck */
function puff(o){if(ps.length>=PN)return;ps.push({x:o.p.x,y:o.p.y,z:o.p.z,vx:o.v?.x||0,vy:o.v?.y||0,vz:o.v?.z||0,s0:o.s0||.3,s1:o.s1||1,l:o.l||1,t:0,c:o.c||[1,1,1],c2:o.c2,a:o.a??1,add:o.add||0,g:o.g||0,dr:o.dr||0,r:R(0,6.28),w:R(-.5,.5),st:o.st||0,k:0,sd:Math.random()})}
const wind=V(.9,0,.35);
function stepP(dt){const cp=camera.position,cr=camera.matrixWorldInverse;let n=0;
 for(let i=0;i<ps.length;i++){const p=ps[i];p.t+=dt;if(p.t>=p.l)continue;const k=Math.exp(-p.dr*dt);p.vx=(p.vx-wind.x*(p.add?0:1))*k+wind.x*(p.add?0:1);p.vz=(p.vz-wind.z*(p.add?0:1))*k+wind.z*(p.add?0:1);p.vy=p.vy*k-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;if(p.g>0&&p.y<groundH(p.x,p.z)+.04){p.y=groundH(p.x,p.z)+.04;p.vy*=-.35;p.vx*=.6;p.vz*=.6}
  p.k=(p.x-cp.x)**2+(p.y-cp.y)**2+(p.z-cp.z)**2;ps[n++]=p}
 ps.length=n;ps.sort((a,b)=>b.k-a.k);
 for(let i=0;i<n;i++){const p=ps[i],t=p.t/p.l,s=lerp(p.s0,p.s1,1-(1-t)**2.2),c=p.c,d=p.c2||c;pA.setXYZW(i,p.x,p.y,p.z,s);pB.setXYZW(i,lerp(c[0],d[0],t),lerp(c[1],d[1],t),lerp(c[2],d[2],t),p.add);
  let r=p.r,L=p.add===2?-t:p.add?0:-Math.max(0,t*1.3-.3);if(p.st){const e=cr.elements,sx=e[0]*p.vx+e[4]*p.vy+e[8]*p.vz,sy=e[1]*p.vx+e[5]*p.vy+e[9]*p.vz;r=Math.atan2(sy,sx);L=Math.max(p.st*Math.hypot(sx,sy),s)}
  pC.setXYZW(i,L,p.sd,r,p.a*(p.add===1?1-t*t:p.add===2?Math.min(1,t*30)*Math.min(1,(1-t)*2.2):Math.min(1,t*9)*(1-t)**1.3))}
 pg.instanceCount=n;pA.needsUpdate=pB.needsUpdate=pC.needsUpdate=true}
/* Småskräp med ballistik (inte stelkroppar): flisor, glassplitter, hylsor */
const BN=qi?2600:1100,bits=[],bitM=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1),new THREE.MeshStandardMaterial({roughness:.55,metalness:.1,flatShading:true}),BN);
bitM.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(BN*3).fill(1),3);bitM.frustumCulled=false;bitM.castShadow=true;bitM.receiveShadow=true;bitM.count=BN;for(let i=0;i<BN;i++){bitM.setMatrixAt(i,ZERO);bits.push({on:false})}scene.add(bitM);let bi=0;
function bit(p,v,s,c,flat=1){const b=bits[bi];b.on=true;b.p=(b.p||V()).copy(p);b.v=(b.v||V()).copy(v);b.q=b.q||new THREE.Quaternion().random();b.w=(b.w||V()).set(R(-14,14),R(-14,14),R(-14,14));b.s=(b.s||V()).set(s,s*flat,s*R(.6,1.2));b.t=0;b.r=false;bitM.setColorAt(bi,tC.setRGB(...c));bitM.instanceColor.needsUpdate=true;bi=(bi+1)%BN;b.H=null;return b}
function stepBits(dt){let any=false;for(let i=0;i<BN;i++){const b=bits[i];if(!b.on)continue;b.t+=dt;if(b.r&&b.t<16)continue;any=true;if(b.t>16){b.on=false;bitM.setMatrixAt(i,ZERO);continue}
 b.v.y-=9.81*dt;b.v.multiplyScalar(1-.25*dt);b.p.addScaledVector(b.v,dt);let g=groundH(b.p.x,b.p.z)+b.s.y*.3+(onWalk(b.p.x,b.p.z)?.12:0);if(b.H&&b.gy>g){/* splitter som faller inåt stannar på våningens golv */const H=b.H,x=b.p.x-H.o.x,z=b.p.z-H.o.z,s=2*H.yaw.w*H.yaw.y,c=1-2*H.yaw.y**2;if(Math.abs(x*s+z*c)<H.N.d/2-.12&&b.p.y>b.gy-.4)g=b.gy+b.s.y*.3}if(b.p.y<g){b.p.y=g;b.v.y*=-.32;b.v.x*=.6;b.v.z*=.6;b.w.multiplyScalar(.5);if(b.v.lengthSq()<.12)b.r=true}
 tQ.setFromEuler(tE.set(b.w.x*dt,b.w.y*dt,b.w.z*dt));b.q.multiply(tQ);bitM.setMatrixAt(i,tM.compose(b.p,b.q,b.s))}if(any)bitM.instanceMatrix.needsUpdate=true}
const tE=new THREE.Euler();

