/* ───────────── Gevär efter riktiga mått ─────────────
   AK-47 typ 2 (870 mm) och PSG 90 (1180 mm) är uppmätta från sidofoton. Koordinater i meter: z bakåt, y uppåt, x åt höger,
   pipans mittlinje ligger på y = 0. */
const vmPatch=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f?.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z=gl_Position.z*.08-gl_Position.w*.9;')};m.customProgramCacheKey=()=>'vm'+m.uuid;return m};
/* brunerat stål med repor, och betsat trä med ådring längs vapnet */
const TXG=pbr((u,v)=>{const n=vn(u*128,v*128,128,3),a=fbm(u,v,6,4,21),s=sstep(.9,.97,vn(u*5,v*150,150,14))*sstep(.45,.7,vn(u*7,v*9,9,5)),s2=sstep(.93,.99,vn(u*170,v*9,170,24))*sstep(.55,.8,vn(u*6,v*6,6,8)),c=.66+a*.36+n*.08+s*.4+s2*.3;return[[c,c,c*1.01],.4+a*.3-s*.15+n*.08,n*.35+s*.2]},.35,256),
 TXW=pbr((u,v)=>{const w=vn(u*4,v*5,5,2)*.09,g=vn(u*5,(v+w)*64,64,3)*.55+vn(u*11,(v+w)*128,128,4)*.45,p=sstep(.66,.95,vn(u*14,v*250,250,6)),b=fbm(u,v,3,4,8),d=sstep(.62,.8,fbm(u,v,7,4,60));const c=.5+g*.52+b*.24-p*.13-d*.2;return[[c,c*.95,c*.88],.42+p*.2+d*.15,g*.3-p*.2]},.22,512);
const vmMetal=vmPatch(vc({...TXG,roughness:1.15,metalness:.8,envMapIntensity:1.5,normalScale:new THREE.Vector2(.5,.5)})),vmMat=vmPatch(vc({...TXG,roughness:1.25,metalness:.04,normalScale:new THREE.Vector2(.8,.8)})),vmWood=vmPatch(vc({...TXW,roughness:.8,metalness:0,normalScale:new THREE.Vector2(.5,.5)})),vmHand=vmPatch(vc({roughness:.86,map:TX.fabric.map,normalMap:TX.fabric.normalMap})),vmSl=vmPatch(vc({...TX.camo,color:new THREE.Color(.84,.94,.72)}));const vmAll=[vmMetal,vmMat,vmWood,vmHand,vmSl].map(m=>[m,m.color.clone()]);
const ext=(pts,d,bv=.004)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ExtrudeGeometry(s,{depth:d-bv*2,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:2,steps:1});g.translate(0,0,-d/2+bv);g.rotateY(-T);return g}; // profil [z bakåt, y]
function gun(metal,matte,hands,wood){const g=new THREE.Group(),hs=hands||[];for(const[l,m,k]of[[metal,vmMetal,6],[wood,vmWood,3.2],[matte,vmMat,6],[hs.filter(x=>!x.sl),vmHand,9],[hs.filter(x=>x.sl),vmSl,3]])if(l?.length){const x=new THREE.Mesh(puv(mergeGeometries(l),k),m);x.frustumCulled=false;g.add(x)}camera.add(g);g.visible=false;return g}
const vmMesh=(l,m,k=6)=>{const x=new THREE.Mesh(puv(mergeGeometries(l),k),m);x.frustumCulled=false;return x};
const Z=T,BK=0x24262a,BL=0x17181b,GL=0x3b3a30,GLP=0x24231f,SL=0x4b5138;
/* profil i [z,y] med tjocklek w i x-led. Fasade kanter får blanknött stål (wr) */
function slab(pts,w,c,o={}){const bv=o.bv??.0015,s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));for(const h of o.hål||[]){const H=new THREE.Path();if(h.r)H.absellipse(h.z,h.y,h.r,h.r2||h.r,0,6.2832,true,0);else H.setFromPoints(h.map(p=>new THREE.Vector2(p[0],p[1])));s.holes.push(H)}
 const g0=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0002,w-bv*2),bevelEnabled:bv>0,bevelSize:bv,bevelOffset:-bv,bevelThickness:bv,bevelSegments:o.seg||1,curveSegments:o.cs||10});g0.translate(0,0,-w/2+bv);g0.rotateY(-Math.PI/2);const wr=o.wr??1.7,n0=g0.attributes.normal.clone(),g=part(o.crease?toCreasedNormals(g0,o.crease):g0,c,o.x||0,o.y||0,o.z||0,o.rx||0,o.ry||0,o.rz||0),a=g.attributes.color.array;if(wr!==1&&bv>0)for(let i=0;i<n0.count;i++){const x=Math.abs(n0.getX(i));if(x>.3&&x<.95)for(let k=0;k<3;k++)a[i*3+k]*=wr}return g}
/* svep: tvärsnitt längs en bana i yz-planet. rad: [z,y,vinkel], snitt(i) ger [u,x] runt om, u pekar uppåt vid vinkel 0 */
function sweep(rows,sec,c,cr=.6){const P0=[],ix=[],S0=rows.map((r,i)=>sec(i)),n=S0[0].length;rows.forEach((r,i)=>{const ca=Math.cos(r[2]||0),sa=Math.sin(r[2]||0);for(const[u,x]of S0[i])P0.push(x,r[1]+u*ca,r[0]+u*sa)});const m=rows.length;for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
 for(const e of[0,m-1]){const o=P0.length/3;let x=0,y=0,z=0;for(let k=0;k<n;k++){x+=P0[(e*n+k)*3]/n;y+=P0[(e*n+k)*3+1]/n;z+=P0[(e*n+k)*3+2]/n}P0.push(x,y,z);for(let k=0;k<n;k++){const a=e*n+k,b=e*n+(k+1)%n;e?ix.push(o,a,b):ix.push(o,b,a)}}
 let vol=0;const A=V(),B=V(),C=V();for(let i=0;i<ix.length;i+=3){A.fromArray(P0,ix[i]*3);B.fromArray(P0,ix[i+1]*3);C.fromArray(P0,ix[i+2]*3);vol+=A.dot(B.cross(C))}if(vol<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));g.setIndex(ix);return part(toCreasedNormals(g,cr),c)}
/* rör: ringar [z, topp, botten, halv bredd, skevning], mjukt interpolerade; e = superellipsens exponent */
function tube(rg,c,e=2.6,n=20,sub=4,cr=.7){const R0=[],G=i=>rg[clamp(i,0,rg.length-1)];for(let i=0;i<rg.length-1;i++)for(let k=0;k<sub+(i===rg.length-2?1:0);k++){const t=k/sub,r=[0,1,2,3,4].map(j=>{const a=G(i-1)[j]||0,b=G(i)[j]||0,c1=G(i+1)[j]||0,d=G(i+2)[j]||0;return j?.5*(2*b+(c1-a)*t+(2*a-5*b+4*c1-d)*t*t+(3*b-a-3*c1+d)*t*t*t):lerp(b,c1,t)});R0.push(r)}
 return sweep(R0.map(r=>[r[0],(r[1]+r[2])/2,Math.atan(r[4])]),i=>{const r=R0[i],h=(r[1]-r[2])/2,o=[];for(let k=0;k<n;k++){const a=k/n*6.28319,ca=Math.cos(a),sa=Math.sin(a);o.push([h*Math.sign(ca)*Math.abs(ca)**(2/e),r[3]*Math.sign(sa)*Math.abs(sa)**(2/e)])}return o},c,cr)}
const rod=(z0,z1,r,y,c,o={})=>part(cyl(o.r2??r,Math.abs(z1-z0),o.n||16,r),c,o.x||0,y,(z0+z1)/2,z1<z0?-Z:Z); // från z0 (bak, radie r2) till z1 (fram, radie r)
const pinX=(z,y,r,w,c,n=12)=>part(cyl(r,w,n),c,0,y,z,0,0,T);
/* band av plåt längs en bruten linje [z,y] */
function strip(pts,t,w,c,o){const a=[],b=[];pts.forEach((p,i)=>{const q=pts[Math.max(0,i-1)],r=pts[Math.min(pts.length-1,i+1)],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy);a.push([p[0]-dy/l*t/2,p[1]+dx/l*t/2]);b.unshift([p[0]+dy/l*t/2,p[1]-dx/l*t/2])});return slab([...a,...b],w,c,{bv:.0005,...o})}
/* händer: varje finger är tre leder som sluter sig runt greppet */
const seg=(a,b,r,c=GL)=>{const A=V(...a),B=V(...b),d=B.sub(A),L=d.length(),q=new THREE.Quaternion().setFromUnitVectors(YAW,d.divideScalar(L)),e=new THREE.Euler().setFromQuaternion(q),m=A.addScaledVector(d,L/2);return part(new THREE.CapsuleGeometry(r,L,4,10),c,m.x,m.y,m.z,e.x,e.y,e.z)};
function arm(w,e){const W0=V(...w),d=V(...e).sub(W0),L=d.length(),q=new THREE.Quaternion().setFromUnitVectors(YAW,d.clone().normalize()),u=new THREE.Euler().setFromQuaternion(q),s=part(loft([[.012,.031,.029],[.024,.041,.038],[L*.2,.043,.041],[L*.45,.05,.049],[L*.75,.058,.056],[L,.062,.06]],.0045,20,6),0xffffff,w[0],w[1],w[2],u.x,u.y,u.z);s.sl=true;return[s,part(loft([[-.03,.026,.021],[0,.029,.025],[.03,.032,.029]],.001,18,4),GL,w[0],w[1],w[2],u.x,u.y,u.z),part(cyl(.0315,.012,18),GLP,w[0]+d.x/L*.012,w[1]+d.y/L*.012,w[2]+d.z/L*.012,u.x,u.y,u.z)]}
function mkHand(fing,thumb,wr,el,back){const a=[];fing.forEach((f,i)=>{const r=[.0096,.01,.0096,.0084][i];for(let k=0;k<f.length-1;k++)a.push(seg(f[k],f[k+1],r-k*.0006,k===f.length-2?GLP:GL));a.push(seg(wr.map((v,k)=>lerp(v,f[0][k],.12)),f[0],.0125));a.push(part(new THREE.SphereGeometry(.0112,10,8),GLP,f[0][0]+back[0]*.004,f[0][1]+back[1]*.004,f[0][2]+back[2]*.004))});for(let k=0;k<thumb.length-1;k++)a.push(seg(thumb[k],thumb[k+1],k?.0098:.013,k===thumb.length-2?GLP:GL));return[...a,...arm(wr,el)]}
/* hand runt ett lodrätt grepp (gw = extra halv bredd) med mitten i (x∓0,012, y, z); s = 1 höger, -1 vänster. trig = [y,z] ger pekfingret på avtryckaren */
const hand=(x,y,z,s,gw=0,trig)=>{const cx=x-s*.012,p=(a,b,c)=>[cx+s*(a+Math.sign(a)*gw),y+b,z+c],F=[];for(let i=0;i<4;i++){const h=.03-i*.021,k=i*.003;F.push(i===0&&trig?[p(.032,.034,-.004),[cx+s*(.027+gw*.6),trig[0]+.006,trig[1]+.03],[cx+s*.012,trig[0],trig[1]-.001],[cx-s*.003,trig[0],trig[1]]]:[p(.031,h,.002+k),p(.025,h-.004,-.032+k),p(-.004,h-.007,-.036+k),p(-.024,h-.008,-.014+k)])}
 return mkHand(F,[p(.022,.024,.034),p(-.012,.04,.026),p(-.029,.037,-.006)],p(.038,-.012,.07),p(.2,-.27,.33),[s,0,-.3])};
/* vänster stödhand under ett liggande handskydd: (y = undersidan, hw = halva bredden) */
const under=(y,z,hw=.021,x=0)=>{const p=(a,b,c)=>[x+a,y+b,z+c],F=[];for(let i=0;i<4;i++){const q=-.036+i*.0225;F.push([p(-hw-.004,-.016,q+.006),p(.004,-.014,q),p(hw+.007,.004,q-.002),p(hw+.006,.026,q)])}return mkHand(F,[p(-hw-.012,-.022,.04),p(-hw-.013,.004,.01),p(-hw-.009,.022,-.022)],p(-hw-.026,-.036,.085),p(-.21,-.27,.33),[-.4,-1,0])};

/* ── AK-47, typ 2 ── */
function akParts(n=1){const sb=n<1?2:4,N=k=>Math.max(8,Math.round(k*n)),ST=0x5d6167,SD=0x393c41,SW=0xa4a8ac,m=[],w=[];
 // pipa, mynningsmutter, läskstång
 m.push(rod(-.13,-.5,.0076,0,ST,{n:N(18)}),rod(-.482,-.503,.0098,0,SD,{n:N(18)}),part(new THREE.TorusGeometry(.0072,.0022,6,N(16)),SD,0,0,-.503),part(cyl(.0042,.002,12),0x050505,0,0,-.5045,Z),rod(-.29,-.497,.0024,-.0135,SW,{n:8}),rod(-.402,-.412,.0108,0,SD,{n:N(16)}));
 // kornbock med öron
 m.push(rod(-.459,-.489,.0118,0,ST,{n:N(16)}),slab([[-.488,.006],[-.46,.006],[-.464,.03],[-.468,.037],[-.484,.037],[-.486,.03]],.013,ST),part(cyl(.0035,.008,10),SD,0,.039,-.476),part(cyl(.0016,.012,8),0x101113,0,.0428,-.476),rod(-.462,-.486,.0045,-.0135,ST,{n:8}));
 for(const s of[-1,1])m.push(slab([[-.485,.034],[-.467,.034],[-.4665,.049],[-.47,.0535],[-.482,.0535],[-.4855,.049]],.0026,ST,{x:s*.0085,rz:-s*.1,bv:.0006}));
 // gaskammare och gasrör
 m.push(rod(-.33,-.375,.0122,0,ST,{n:N(16)}),slab([[-.374,.004],[-.332,.004],[-.332,.035],[-.348,.036],[-.366,.02]],.02,ST),rod(-.29,-.34,.0102,.025,SD,{n:N(16)}),rod(-.332,-.339,.0122,.025,ST,{n:N(16)}));for(const z of[-.326,-.317,-.308])for(const s of[-1,1])m.push(part(cyl(.0022,.003,8),0x060607,s*.0088,.0295,z,0,0,T-s*.5));
 // handskyddets hållare
 m.push(slab([[-.299,-.02],[-.288,-.02],[-.288,.014],[-.299,.014]],.042,ST),rod(-.288,-.296,.0135,.026,ST,{n:N(16)}));
 // siktesbock med sikteslinjal och siktskåra
 m.push(slab([[-.18,-.012],[-.112,-.012],[-.112,.036],[-.124,.0385],[-.15,.0385],[-.168,.034],[-.18,.03]],.03,ST),slab([[-.17,.0378],[-.112,.0405],[-.112,.043],[-.17,.0405]],.012,SD,{bv:.0005}),part(box(.022,.005,.008),SD,0,.0415,-.137),pinX(-.137,.0415,.0032,.026,SD,10));
 for(const s of[-1,1])m.push(part(box(.0048,.0078,.0028),0x141517,s*.005,.0452,-.1125));m.push(part(box(.015,.0035,.0028),0x141517,0,.0426,-.1125));
 // lådan: fräst stål med urfräsning över magasinet
 m.push(slab([[-.136,-.034],[.118,-.034],[.13,-.022],[.13,.004],[.122,.012],[-.136,.012]],.0265,SD),...[-1,1].map(s=>slab([[-.136,-.034],[.118,-.034],[.13,-.022],[.13,.004],[.122,.012],[-.136,.012]],.0036,ST,{x:s*.0146,bv:.0009,hål:[[[-.128,-.0255],[-.052,-.0255],[-.05,-.0235],[-.05,-.0075],[-.052,-.0055],[-.128,-.0055]]]})));
 for(const[z,y,r]of[[-.017,-.0245,.0034],[.0065,-.0235,.003],[.029,-.0275,.0034],[.066,-.006,.0042]])m.push(pinX(z,y,r,.0345,SW,N(12)));
 // lock
 m.push(sweep([[-.113,.008],[-.111,.008],[.1,.008],[.116,.008],[.123,.0075],[.126,.007]],i=>{const h=[.0235,.0245,.0245,.0225,.013,.004][i],b=[.0148,.0155,.0155,.0152,.0145,.012][i],o=[];for(let k=0;k<=N(16);k++){const a=k/N(16)*Math.PI;o.push([h*Math.abs(Math.sin(a))**.72,-Math.cos(a)*b*(Math.abs(Math.cos(a))<1?Math.abs(Math.cos(a))**-.12||1:1)])}return o},ST,.75),part(box(.0055,.0065,.005),ST,0,.018,.1255));
 // utkastaröppning, omställare på höger sida
 m.push(part(box(.0012,.0145,.078),0x070708,.0156,.0155,-.052),slab([[.076,-.012],[.082,-.004],[.076,.006],[.05,.008],[-.03,.0085],[-.036,.004],[-.034,.0005],[.05,-.003],[.066,-.013]],.0022,SD,{x:.0178,bv:.0005,wr:2.6}),pinX(.069,-.003,.0052,.0385,SD,N(12)));
 // varbygel, avtryckare, magasinspärr
 m.push(strip([[-.024,-.0345],[-.022,-.05],[-.012,-.063],[.006,-.068],[.034,-.0675],[.046,-.062],[.05,-.05],[.0505,-.0345]],.0019,.0125,SD),strip([[.021,-.034],[.0215,-.044],[.0185,-.053],[.0125,-.0595]],.0042,.0065,SW,{bv:.001}),strip([[-.0245,-.036],[-.0215,-.046],[-.0245,-.058]],.003,.011,SD));
 // bakstycke, bakkappa, rembygel
 m.push(slab([[.122,-.03],[.15,-.034],[.15,-.002],[.128,.0]],.024,ST),tube([[.3655,-.0262,-.134,.0205,.17],[.369,-.0262,-.134,.0203,.17]],SD,3.2,N(24),1),part(new THREE.TorusGeometry(.012,.0016,6,14),SD,-.0215,-.043,.182,0,T,.3));
 // trä
 w.push(tube([[.144,-.0035,-.0365,.0125],[.15,-.0015,-.0395,.0165],[.18,-.001,-.0515,.0178],[.215,-.0035,-.068,.0185],[.27,-.0125,-.0915,.0192,.06],[.33,-.021,-.118,.0205,.13],[.3645,-.0265,-.1335,.0208,.17]],0x9c6034,2.7,N(28),sb),
  tube([[-.2885,.0125,-.0165,.017],[-.284,.0135,-.0195,.0198],[-.25,.0135,-.0235,.0215],[-.2,.013,-.0285,.0222],[-.155,.0125,-.0325,.0215],[-.137,.012,-.0315,.019]],0x90562d,3.2,N(26),sb-1),
  tube([[-.2875,.0375,.0145,.0125],[-.282,.041,.0145,.0165],[-.24,.0415,.0145,.0178],[-.195,.041,.0145,.0172],[-.181,.0385,.0145,.0145]],0x96592f,2.3,N(22),sb-1));
 for(const s of[-1,1])w.push(rod(-.16,-.27,.0021,.0002,0x4a2010,{x:s*.0212,n:6}));
 w.push(sweep([[.0775,-.032,T],[.079,-.045,T+.08],[.0855,-.07,T+.2],[.0935,-.098,T+.24],[.1025,-.128,T+.24],[.106,-.1385,T+.24],[.1065,-.142,T+.24]],i=>{const h=[.026,.0245,.0215,.0215,.0238,.0232,.018][i],b=[.0125,.0138,.0148,.0152,.016,.0152,.011][i],o=[],K=N(22);for(let k=0;k<K;k++){const a=k/K*6.28319,ca=Math.cos(a),sa=Math.sin(a);o.push([h*Math.sign(ca)*Math.abs(ca)**.8,b*Math.sign(sa)*Math.abs(sa)**.8])}return o},0x844d2a,.9));
 return{m,w}}
/* plåtmagasin: böjt efter patronens kona, med tre pressade räfflor per sida */
const akMag=K=>{const rows=[];for(let i=0;i<=K;i++){const t=i/K,a=.09+t*.78;rows.push([-.057-(1-Math.cos(t*.95))*.205,-.026-Math.sin(t*.95)*.183,a+T])}const S=[],D=.0305,B=.0122;const rib=[[-.0305,.6],[-.0285,1],[-.0205,1],[-.019,1.13],[-.0135,1.13],[-.012,1],[-.0045,1],[-.003,1.13],[.0025,1.13],[.004,1],[.0115,1],[.013,1.13],[.0185,1.13],[.02,1],[.0285,1],[.0305,.6]];for(const[u,k]of rib)S.push([u,B*k]);for(const[u,k]of[...rib].reverse())S.push([u,-B*k]);const e=rows[K];
 return mergeGeometries([sweep(rows,()=>S,0x4c4f54,.35),sweep([[e[0]+.0012,e[1]+.001,e[2]],[e[0]-.0045,e[1]-.004,e[2]]],()=>S.map(([u,x])=>[u*1.05,x*1.12]),0x26282c,.35),pinX(-.0565,-.029,.001,.02,0xb08a3a,6),part(box(.004,.008,.012),0x26282c,0,-.036,-.0235)])},akMagG=akMag(16),akMagL=akMag(5);
const ak=(()=>{const{m,w}=akParts();return gun(m,null,hand(.012,-.078,.083,1,0,[-.05,.016]),w)})();
ak.mag=vmMesh([akMagG.clone()],vmMetal);ak.add(ak.mag);
ak.bolt=vmMesh([part(box(.012,.0125,.07),0x9ea2a6,.0098,.0155,-.05),part(cyl(.0038,.026,12),0x7b7f84,.029,.0125,-.032,0,0,T),part(new THREE.SphereGeometry(.0052,12,8),0x7b7f84,.0425,.0125,-.032),slab([[-.045,.007],[-.02,.007],[-.028,.0185],[-.04,.0185]],.006,0x7b7f84,{x:.0185})],vmMetal);ak.add(ak.bolt);
{const t=gun([],[],under(-.031,-.205));camera.remove(t);t.visible=true;ak.lh=t;ak.add(t)}
const akLow=(()=>{const{m,w}=akParts(.45);return[mergeGeometries(m),mergeGeometries(w)]})();

/* ── PSG 90 (Accuracy International AW) ── */
const PG=0x56603f,PGD=0x3d4530,PS=0x474c42,PB=0x222427;
const psg=gun([
 // lådans sidor, pipa med mynningsbroms
 slab([[-.122,-.014],[.044,-.014],[.044,.012],[.036,.0205],[-.122,.0205]],.035,PS,{bv:.0025}),part(box(.022,.006,.15),PB,0,.0225,-.044),...Array.from({length:14},(_,i)=>part(box(.0225,.0024,.0045),PS,0,.0262,-.112+i*.0105)),part(box(.0012,.017,.074),0x070708,.0176,.005,-.066),part(box(.0014,.0028,.09),0x8b8f92,.0177,.0145,-.066),
 rod(-.12,-.2,.0125,0,PS,{n:26,r2:.0155}),rod(-.2,-.756,.0088,0,PS,{n:26,r2:.0125}),rod(-.748,-.765,.0136,0,PB,{n:24}),rod(-.765,-.822,.0118,0,PB,{n:24}),rod(-.822,-.827,.0128,0,PB,{n:24}),part(cyl(.0048,.002,14),0x030303,0,0,-.8285,Z),...[-.778,-.789,-.8,-.811].flatMap(z=>[-1,1].map(s=>part(box(.003,.011,.0055),0x030303,s*.0108,.002,z))),
 // kikarsikte Hensoldt 10x42
 rod(.02,-.115,.0132,.054,PB,{n:28}),rod(.07,.036,.0193,.054,PB,{n:30}),rod(.036,.018,.0132,.054,PB,{n:30,r2:.0193}),...[.066,.06,.054].map(z=>part(new THREE.TorusGeometry(.0193,.0011,6,30),0x101113,0,.054,z)),part(new THREE.TorusGeometry(.0172,.0024,8,30),0x0b0b0c,0,.054,.071),
 rod(-.112,-.185,.0245,.054,PB,{n:32,r2:.0132}),rod(-.185,-.268,.0245,.054,PB,{n:32}),part(new THREE.TorusGeometry(.0236,.0016,8,32),0x0b0b0c,0,.054,-.2685),part(cyl(.0225,.002,28),0x2a1f4a,0,.054,-.262,Z),
 slab([[-.062,.039],[-.022,.039],[-.022,.069],[-.062,.069]],.031,PB,{bv:.004,wr:1.4}),part(cyl(.0118,.014,22),PB,0,.077,-.042),part(cyl(.0132,.009,22),0x222427,0,.087,-.042),...Array.from({length:16},(_,i)=>part(box(.0012,.008,.0018),0x0c0c0d,Math.cos(i*.3927)*.0133,.087,-.042+Math.sin(i*.3927)*.0133,0,-i*.3927)),part(cyl(.0112,.013,20),PB,.0215,.054,-.042,0,0,T),part(cyl(.0125,.007,20),0x222427,.031,.054,-.042,0,0,T),part(cyl(.0125,.01,20),0x222427,-.021,.054,-.042,0,0,T),
 // fästringar
 ...[.004,-.094].flatMap(z=>[part(cyl(.0172,.016,26),PS,0,.054,z,Z),part(box(.028,.018,.016),PS,0,.0345,z),...[-1,1].map(s=>part(cyl(.0026,.004,8),0x8b8f92,s*.0168,.054,z,0,0,T))]),
 // varbygel, avtryckare
 strip([[-.03,-.068],[-.028,-.084],[-.018,-.0935],[.014,-.0945],[.028,-.088],[.034,-.074]],.0024,.014,PB),strip([[.012,-.05],[.0125,-.062],[.009,-.073],[.003,-.081]],.0042,.0075,0x8b8f92,{bv:.001}),
 // benstöd, infällt bakåt under framstocken
 slab([[-.445,-.074],[-.405,-.074],[-.4,-.05],[-.4,-.03],[-.44,-.03],[-.45,-.05]],.03,PB,{bv:.003}),...[-1,1].flatMap(s=>[rod(-.262,-.42,.0062,-.081,PB,{x:s*.016,n:14}),rod(-.262,-.34,.0084,-.081,0x222427,{x:s*.016,n:14}),part(new THREE.SphereGeometry(.0105,12,8),0x0c0c0d,s*.016,-.081,-.255),part(new THREE.TorusGeometry(.0088,.0016,6,14),0x8b8f92,s*.016,-.081,-.345)])],
 [// kolv i två halvor kring aluminiumbalken, med tumhål
 slab([[.302,-.006],[.302,-.13],[.297,-.135],[.262,-.134],[.254,-.112],[.244,-.1],[.225,-.095],[.2,-.096],[.176,-.106],[.156,-.122],[.143,-.138],[.13,-.144],[.062,-.146],[.052,-.142],[.046,-.12],[.042,-.092],[.036,-.076],[.03,-.066],[-.028,-.066],[-.04,-.073],[-.115,-.075],[-.125,-.069],[-.25,-.062],[-.385,-.056],[-.402,-.046],[-.408,-.034],[-.408,-.016],[-.4,-.0095],[.05,-.0095],[.06,-.006]],.047,PG,{bv:.0065,seg:3,wr:1.12,cs:22,crease:.5,hål:[{z:.106,y:-.066,r:.031,r2:.0255}]}),
 ...[[.283,-.03],[.283,-.108],[.2,-.045],[.052,-.045],[-.045,-.035],[-.15,-.035],[-.27,-.035],[-.38,-.032]].map(([z,y])=>pinX(z,y,.0052,.0478,0x17181a,14)),...[-.18,-.21,-.24,-.27,-.3,-.33].flatMap(z=>[-1,1].map(s=>part(box(.0008,.02,.007),PGD,s*.0236,-.036,z))),
 slab([[.21,-.0065],[.285,-.0065],[.281,.0035],[.215,.0035]],.036,PGD,{bv:.004,seg:3,wr:1.1}),
 part(box(.036,.12,.03),0x0c0c0d,0,-.07,.31),slab([[.303,-.004],[.311,-.004],[.311,-.137],[.303,-.137]],.044,PB,{wr:1.2}),slab([[.312,-.005],[.32,-.005],[.32,-.137],[.312,-.137]],.044,0x2a2c2a,{wr:1.2}),slab([[.321,-.003],[.349,-.006],[.352,-.014],[.352,-.128],[.348,-.138],[.321,-.139]],.044,0x101112,{bv:.005,seg:3,wr:1.3})]);
psg.mag=vmMesh([slab([[-.112,-.03],[-.04,-.03],[-.04,-.095],[-.112,-.1]],.026,0x202226,{bv:.002}),slab([[-.116,-.0985],[-.037,-.0935],[-.037,-.099],[-.116,-.104]],.031,0x15161a,{bv:.0015})],vmMetal);psg.add(psg.mag);
/* slutstycket roterar runt pipans mittlinje och dras sedan bakåt */
psg.bolt=vmMesh([rod(.074,-.05,.0098,0,0x9da1a5,{n:22}),rod(.092,.048,.0132,0,PB,{n:22}),rod(.1,.09,.0092,0,0x26282b,{n:18}),part(cyl(.0052,.05,14,.0045),0x8d9196,.029,-.014,.046,0,0,T-.46),part(cyl(.0085,.012,16,.0052),0x26282b,.0515,-.025,.046,0,0,T-.46),part(new THREE.SphereGeometry(.0115,18,12),0x26282b,.0605,-.0295,.046)],vmMetal);psg.add(psg.bolt);
{const t=gun([],[],hand(.012,-.085,.079,1,.011,[-.066,.008]));camera.remove(t);t.visible=true;psg.rh=t;psg.add(t);const u=gun([],[],under(-.069,-.185,.0235));camera.remove(u);u.visible=true;psg.lh=u;psg.add(u)}
