/* ───────────── Efterbehandling: AO, ljusstrålar, bloom, korn ───────────── */
const HF={type:THREE.HalfFloatType},mkRT=(o={})=>new THREE.WebGLRenderTarget(4,4,{...HF,depthBuffer:false,...o});
const rtS=mkRT({depthBuffer:true,samples:q.msaa});rtS.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);const rtP=mkRT(),rtA=mkRT({type:THREE.UnsignedByteType}),rtB=mkRT({type:THREE.UnsignedByteType}),rtC=mkRT(),rtPip=mkRT({depthBuffer:true});rtPip.setSize(352,210);pMat.uniforms.dt.value=rtS.depthTexture;
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene();fsQ.frustumCulled=false;fsS.add(fsQ);
const fs=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f});
const pass=(m,t)=>{fsQ.material=m;renderer.setRenderTarget(t);renderer.render(fsS,fsCam)};
const uD={dt:{value:rtS.depthTexture},res:{value:new THREE.Vector2()},ip:{value:new THREE.Matrix4()},pr:{value:new THREE.Matrix4()},sp:{value:V()},t:{value:0},sm:{value:sun.shadow.matrix},smap:{value:null},cw:{value:camera.matrixWorld},sunW:{value:SUN},fr:{value:0}};
const aoM=fs(uD,`#include <packing>
varying vec2 u;uniform sampler2D dt,smap;uniform mat4 sm,cw;uniform vec3 sunW;uniform float fr;uniform vec2 res;uniform mat4 ip,pr;uniform vec3 sp;uniform float t;
vec3 vp(vec2 c){vec4 p=ip*vec4(vec3(c,texture2D(dt,c).r)*2.-1.,1.);return p.xyz/p.w;}
float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float d=texture2D(dt,u).r;float ao=1.,ry=0.;vec2 px=1./res;
if(d<.99999&&d>.1){vec3 p=vp(u),r=vp(u+vec2(px.x,0))-p,l=p-vp(u-vec2(px.x,0)),q=vp(u+vec2(0,px.y))-p,b=p-vp(u-vec2(0,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(q.z)<abs(b.z)?q:b));
float a0=ig(gl_FragCoord.xy+fr*5.588238)*6.2831,s=0.;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,R=f*f*1.5+.06,a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*R*vec2(pr[0][0],pr[1][1])*.5/-p.z;vec3 v=vp(u+o)-p;float L=length(v);s+=max(0.,dot(n,v)/(L+1e-4)-.09-.004*-p.z/ (L+.1)*.1)*smoothstep(2.4,.5,L);}
ao=clamp(1.-s/14.*2.5,0.,1.);ao=mix(ao,1.,smoothstep(45.,90.,-p.z));}
{vec3 q=vp(u);float L=min(length(q),58.);vec3 rd=normalize(q);vec3 wd=mat3(cw)*rd;float j=ig(gl_FragCoord.xy+7.+fr*5.588238);for(int i=0;i<14;i++){vec3 w=cw[3].xyz+wd*(L*(float(i)+j)/14.);vec4 c=sm*vec4(w,1.);c.xyz/=c.w;float lit=1.;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)lit=step(c.z-.0012,unpackRGBAToDepth(texture2D(smap,c.xy)));ry+=lit*exp(-max(w.y,0.)*.085);}
float mu=max(dot(wd,sunW),0.);ry*=L/14./58.*(.1+.9*pow(mu,5.));}
gl_FragColor=vec4(ao,ry,0.,1.);}`);
const blM=fs({a:{value:null},dt:uD.dt,d:{value:new THREE.Vector2()}},`varying vec2 u;uniform sampler2D a,dt;uniform vec2 d;float z(vec2 c){return 1./(1.0001-texture2D(dt,c).r);}
void main(){float z0=z(u);vec2 s=vec2(0);float w=0.;for(int i=-3;i<=3;i++){vec2 c=u+d*float(i);float k=exp(-float(i*i)*.12)*max(0.001,1.-abs(z(c)-z0)/z0*9.);s+=texture2D(a,c).rg*k;w+=k;}gl_FragColor=vec4(s/w,0.,1.);}`);
/* Sammansättning, med speglingar i vatten och pölar: strålen följs genom djupbilden, så fasader, fordon och eld speglas där de står */
const coM=fs({s:{value:rtS.texture},p:{value:rtP.texture},a:{value:rtA.texture},on:{value:q.ao?1:0},r:{value:q.rays?1:0},sr:{value:q.rays?1:0},dt:uD.dt,ip:uD.ip,pr:uD.pr,cw:uD.cw,nt:{value:noiseT},wt:watU,fr:uD.fr},`varying vec2 u;uniform sampler2D s,p,a,dt,nt;uniform float on,r,sr,wt,fr;uniform mat4 ip,pr,cw;
vec3 vp(vec2 c){vec4 q=ip*vec4(vec3(c,texture2D(dt,c).r)*2.-1.,1.);return q.xyz/q.w;}
float wh(vec2 p){return texture2D(nt,p*.018+vec2(-wt*.004,wt*.006)).r*2.2+texture2D(nt,p*.055+vec2(wt*.011,wt*.004)).r*1.3+texture2D(nt,p*.17+vec2(-wt*.013,wt*.019)).g*.45;}
vec3 sam(vec2 c){vec4 q=texture2D(p,c);return min(texture2D(s,c).rgb,vec3(9.))*(1.-q.a)+q.rgb;}
void main(){vec4 S=texture2D(s,u);vec3 c=min(S.rgb,vec3(40.));vec2 k=texture2D(a,u).rg;float ao=mix(1.,k.x,on);float l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(ao),vec3(pow(ao,.6)),smoothstep(.4,2.5,l));
float m=(1.-S.a)*sr;if(m>.03){vec3 P=vp(u);float dst=length(P);vec3 W=(cw*vec4(P,1.)).xyz,N=vec3(0.,1.,0.);if(W.y<-1.9){float e=.35,h0=wh(W.xz),f=.075/(1.+dst*.012);N=normalize(vec3((h0-wh(W.xz+vec2(e,0.)))/e*f,1.,(h0-wh(W.xz+vec2(0.,e)))/e*f));}
vec3 n=normalize(N*mat3(cw)),v=P/dst,d=reflect(v,n);float F=.04+.96*pow(1.-max(dot(-v,n),0.),4.),st=.22,j=fract(52.9829189*fract(dot(gl_FragCoord.xy+fr*5.588,vec2(.06711056,.00583715))));vec3 q=P+d*(.12+st*j);
for(int i=0;i<34;i++){vec4 h=pr*vec4(q,1.);vec2 o=h.xy/h.w*.5+.5;if(h.w<.1||o.x<0.||o.x>1.||o.y<0.||o.y>1.)break;float z=vp(o).z;if(q.z<z-.03&&z-q.z<st*1.7+.5&&z<-1.5){vec3 A=q-d*st,B=q;for(int b=0;b<4;b++){vec3 M=(A+B)*.5;h=pr*vec4(M,1.);o=h.xy/h.w*.5+.5;if(M.z<vp(o).z)B=M;else A=M;}vec2 e=smoothstep(vec2(0.),vec2(.07),o)*smoothstep(vec2(1.),vec2(.93),o);c=mix(c,sam(o),min(1.,F*1.25)*m*e.x*e.y);break;}st*=1.15;q+=d*st;}}
c+=vec3(1.,.78,.54)*k.y*r*.8;vec4 q=texture2D(p,u);gl_FragColor=vec4(c*(1.-q.a)+q.rgb,1.);}`);
const rtT=[mkRT(),mkRT()];let tk=0,frN=0;const taU={c:{value:rtC.texture},h:{value:null},dt:{value:rtS.depthTexture},iv:{value:new THREE.Matrix4()},pv:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},on:{value:0}};
/* TAA: subpixeljitter, omprojicering via djup, historik klämd till grannskapet */
const taM=fs(taU,`varying vec2 u;uniform sampler2D c,h,dt;uniform mat4 iv,pv;uniform vec2 px;uniform float on;
vec3 T(vec3 v){return v/(1.+max(v.r,max(v.g,v.b)));}vec3 I(vec3 v){return v/max(1e-3,1.-max(v.r,max(v.g,v.b)));}
void main(){float d=1.;vec2 bo=vec2(0);vec3 m=vec3(0),m2=vec3(0),cc=T(texture2D(c,u).rgb);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=vec2(i,j)*px;vec3 s=T(texture2D(c,u+o).rgb);m+=s;m2+=s*s;float z=texture2D(dt,u+o).r;if(z<d){d=z;bo=o;}}
m/=9.;vec3 sd=sqrt(max(vec3(0),m2/9.-m*m))*1.25;vec4 p=iv*vec4(vec3(u,d)*2.-1.,1.);p=pv*vec4(p.xyz/p.w,1.);vec2 r=p.xy/p.w*.5+.5;float w=.9;if(d<.1){r=u;w=.6;}if(r.x<0.||r.y<0.||r.x>1.||r.y>1.)w=0.;
w=mix(w,.72,clamp(length((r-u)/px)*.03,0.,1.));vec3 hc=clamp(T(texture2D(h,r).rgb),m-sd,m+sd);gl_FragColor=vec4(I(mix(cc,hc,w*on)),1.);}`),cpM=fs({s:{value:null}},'varying vec2 u;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,u);}');const vpP=new THREE.Matrix4(),vpC=new THREE.Matrix4();const halt=(i,b)=>{let f=1,o=0;while(i>0){f/=b;o+=f*(i%b);i=i/b|0}return o};
const uF={s:{value:rtC.texture},pip:{value:rtPip.texture},t:{value:0},res:{value:new THREE.Vector2()},hurt:{value:0},fl:{value:0},pb:{value:new THREE.Vector4(0,0,0,0)},ex:{value:1.6},hold:{value:0}};
const fiM=fs(uF,`varying vec2 u;uniform sampler2D s,pip;uniform float t,hurt,fl,ex,hold;uniform vec2 res;uniform vec4 pb;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec2 c=u-.5;float r2=dot(c,c);vec2 o=c*r2*.006;vec3 k=vec3(texture2D(s,u+o).r,texture2D(s,u).g,texture2D(s,u-o).b);
vec2 px=1./res;vec3 bl=(texture2D(s,u+px*vec2(1,0)).rgb+texture2D(s,u-px*vec2(1,0)).rgb+texture2D(s,u+px*vec2(0,1)).rgb+texture2D(s,u-px*vec2(0,1)).rgb)*.25;k=max(vec3(0.),k+clamp(k-bl,-.12,.12)*.45);
k*=ex*(1.-r2*.95);k+=vec3(1.,.9,.75)*fl*2.2;k=aces(k*1.18);
float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,.98);k=mix(k*vec3(.93,1.,1.07)+vec3(.0,.004,.01),k*vec3(1.035,1.,.94),smoothstep(.12,.7,l));k=mix(k,k*k*(3.-2.*k),.28);
k=mix(k,vec3(l*.6,0.,0.)+vec3(.12,0.,0.),hurt*smoothstep(.05,.42,r2));
if(u.x>pb.x&&u.x<pb.z&&u.y>pb.y&&u.y<pb.w){vec2 q=(u-pb.xy)/(pb.zw-pb.xy);vec3 v=texture2D(pip,q).rgb;float g=dot(v,vec3(.3,.6,.1));g=g/(g+.55)*1.25;g+=(h(floor(q*vec2(352.,210.))+fract(t)*91.)-.5)*.16;g*=.9+.1*sin(q.y*660.);vec2 e=abs(q-.5);if((e.x<.0016||e.y<.0025)&&max(e.x*1.6,e.y)>.05&&max(e.x*1.6,e.y)<.22)g=1.;if(hold>.5)g=h(floor(q*vec2(176.,105.))+t);k=vec3(g)*vec3(.88,1.,.9);if(max(e.x,e.y)>.494)k=vec3(.04);}
k=pow(k,vec3(1./2.2));vec2 gp=floor(gl_FragCoord.xy/1.35);float n=h(gp+fract(t*.71)*417.)+h(gp+fract(t*.37)*271.)-1.;k+=n*mix(.022,.013,l);
gl_FragColor=vec4(k,1.);}`);
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.34,.6,1.25);
let rs=1,lastW=0,lastH=0;
function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,q.px)*rs;renderer.setPixelRatio(1);const W=Math.max(2,w*dpr|0),H=Math.max(2,h*dpr|0);if(W===lastW&&H===lastH)return;lastW=W;lastH=H;renderer.setSize(W,H,false);camera.aspect=w/h;camera.updateProjectionMatrix();rtS.setSize(W,H);rtC.setSize(W,H);for(const t of rtT)t.setSize(W,H);taU.px.value.set(1/W,1/H);taU.on.value=0;for(const r of[rtP,rtA,rtB])r.setSize(W>>1,H>>1);bloom.setSize(W,H);uD.res.value.set(W>>1,H>>1);pMat.uniforms.res.value.set(W>>1,H>>1);uF.res.value.set(W,H)}
addEventListener('resize',resize);resize();
const pipCam=new THREE.PerspectiveCamera(62,352/210,.5,700);
function render(){camera.updateMatrixWorld();sallaDetaljer(camera);renderer.info.reset();renderer.autoClear=true;
 const tx=sun.shadow.camera.right*2/q.shadow*4,fx=camera.position.x-Math.sin(P.yaw)*22,fz=camera.position.z-Math.cos(P.yaw)*22;sun.target.position.set(Math.round(fx/tx)*tx,Math.max(Math.abs(fx),Math.abs(fz))>GH?Math.round(Math.max(0,camera.position.y-3)/6)*6:0,Math.round(fz/tx)*tx);sun.position.copy(sun.target.position).addScaledVector(SUN,120);sun.target.updateMatrixWorld();
 vpC.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);if(q.taa){frN=(frN+1)%16;uD.fr.value=frN;camera.projectionMatrix.elements[8]+=(halt(frN+1,2)-.5)*2/lastW;camera.projectionMatrix.elements[9]+=(halt(frN+1,3)-.5)*2/lastH;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
 renderer.setRenderTarget(rtS);renderer.render(scene,camera);uD.smap.value=sun.shadow.map.texture;
 pMat.uniforms.sv.value.copy(SUN).transformDirection(camera.matrixWorldInverse);pMat.uniforms.near.value=camera.near;pMat.uniforms.far.value=camera.far;
 renderer.setRenderTarget(rtP);renderer.setClearColor(0,0);renderer.render(pScene,camera);
 if(q.ao||q.rays){uD.ip.value.copy(camera.projectionMatrixInverse);uD.pr.value.copy(camera.projectionMatrix);tP.copy(SUN).multiplyScalar(300).add(camera.position).project(camera);const f=camera.getWorldDirection(tS).dot(SUN);uD.sp.value.set(tP.x*.5+.5,tP.y*.5+.5,f>0?sstep(0,.45,f):0);pass(aoM,rtA);blM.uniforms.a.value=rtA.texture;blM.uniforms.d.value.set(1/uD.res.value.x,0);pass(blM,rtB);blM.uniforms.a.value=rtB.texture;blM.uniforms.d.value.set(0,1/uD.res.value.y);pass(blM,rtA)}
 pass(coM,rtC);if(q.taa){taU.iv.value.copy(vpC).invert();taU.pv.value.copy(vpP);taU.h.value=rtT[tk].texture;tk^=1;pass(taM,rtT[tk]);taU.on.value=1;cpM.uniforms.s.value=rtT[tk].texture;pass(cpM,rtC);vpP.copy(vpC)}bloom.render(renderer,null,rtC,0,false);
 const o=toms[0],on=!!o||now<pipHold;$('piplabel').hidden=!on||!play;uF.hold.value=o?0:1;if(on){const w=Math.min(320,innerWidth*.3),h=w*210/352;uF.pb.value.set(1-(24+w)/innerWidth,1-(104+h)/innerHeight,1-24/innerWidth,1-104/innerHeight);if(o){pipCam.position.copy(o.p).addScaledVector(tP.copy(o.v).normalize(),3);pipCam.lookAt(tS.copy(o.p).addScaledVector(o.v,1));renderer.shadowMap.autoUpdate=false;const g=W[P.cur].g.visible,m=muzzle.visible;W[P.cur].g.visible=muzzle.visible=false;renderer.setRenderTarget(rtPip);renderer.render(scene,pipCam);W[P.cur].g.visible=g;muzzle.visible=m;renderer.shadowMap.autoUpdate=true}}else uF.pb.value.set(0,0,0,0);
 pass(fiM,null)}

/* Miljöbild tagen mitt i staden: rutor och plåt speglar fasaderna runt omkring i stället för bara himlen */
function stadsMiljo(){const rt=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.5,900,rt);cc.position.set(0,9,6);scene.add(cc);camera.visible=false;sallaDetaljer();cc.update(renderer,scene);camera.visible=true;scene.remove(cc);const pm=new THREE.PMREMGenerator(renderer),t=pm.fromCubemap(rt.texture).texture;for(const m of[MAT.glass,carGlass,MAT.smide,MAT.corr]){m.envMap=t;m.needsUpdate=true}renderer.setRenderTarget(null)}
