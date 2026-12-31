/* ───────────── Renderare, sol, himmel ───────────── */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
/* Scenen ritas i HDR till egna buffertar och ACES-kurvan läggs på i 22. Inställningen här gäller det som ritas direkt mot skärmen. */
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.info.autoReset=false;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(74,1,.06,2600);
scene.add(camera);
/* 0 dag, 1 natt */
const nattU={value:0};
const SUN=V(-.66,.4,.44).normalize();
const FOG=new THREE.Color(.56,.59,.62);
scene.fog=new THREE.FogExp2(FOG,.0021);
const sun=new THREE.DirectionalLight(new THREE.Color(1,.8,.55),5.6);
sun.castShadow=true;sun.shadow.mapSize.set(q.shadow,q.shadow);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
{const c=sun.shadow.camera;c.left=c.bottom=-58;c.right=c.top=58;c.near=1;c.far=260}
scene.add(sun,sun.target,new THREE.HemisphereLight(0xaec4dc,0x6a6252,.85));
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:SUN},t:{value:0},fogc:{value:FOG}},
vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
fragmentShader:`varying vec3 d;uniform vec3 sun,fogc;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sun),0.);
vec3 c=mix(fogc*1.08,vec3(.13,.27,.5),pow(smoothstep(0.,.75,y),.62));
c+=vec3(1.,.66,.34)*(pow(s,7.)*.32+pow(s,60.)*.5);
if(v.y>.02){vec2 p=v.xz/(v.y+.16)*1.5+t*.006;float k=fb(p),k2=fb(p+sun.xz*.22);float m=smoothstep(.36,.66,k);
vec3 cc=mix(vec3(.36,.375,.4),vec3(1.1,.97,.8),clamp(.5+(k-k2)*3.2,0.,1.))+vec3(1.,.7,.4)*pow(s,8.)*.5;c=mix(c,cc,m*smoothstep(.02,.2,v.y)*.9);}
c+=vec3(1.,.8,.55)*smoothstep(.9994,.9998,s)*30.;
gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
{const s=new THREE.Scene(),m=sky.clone();s.add(m);const g=new THREE.Mesh(new THREE.CircleGeometry(300,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(.2,.19,.16)}));g.position.y=-4;s.add(g);
 const p=new THREE.PMREMGenerator(renderer);scene.environment=p.fromScene(s,.02,.1,1000).texture;scene.environmentIntensity=1.1}
const flashL=new THREE.PointLight(0xffc27a,0,26,1.6),boomL=[0,1].map(()=>new THREE.PointLight(0xff9a48,0,90,1.5));
scene.add(flashL,...boomL);

