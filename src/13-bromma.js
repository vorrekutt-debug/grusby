/* ───────────── Bromma flygplats ─────────────
   Banan, taxibanorna och plattan ligger i markens shader (HARD i 08). Här står byggnaderna, flygplanen och skyddet runt om. */
const LV=[],TRAFO=[],BLA=[0,1].map(()=>new THREE.MeshStandardMaterial({color:0x0a2a6a,emissive:0x1a5cff,emissiveIntensity:0,roughness:.2}));
const rotY=a=>new THREE.Quaternion().setFromAxisAngle(YAW,a);
/* Hangar: stålbågar, plåt och två skjutgrindar mot plattan (lokala -x) */
function hangar(x,z,yaw,w,d,h,c){const H=new Struct(x,z,yaw,groundH(x,z)),C=col(c),ST=col([.42,.45,.47]),A=(m,p,s,l,o={})=>{const r=H.add(m,o.pool||m,p,s,o);r.lvl=l;return r},n=w/4,m=d/4;FOOT.push(Math.abs(Math.cos(yaw))>.5?[x,z,d/2,w/2]:[x,z,w/2,d/2]);
 for(let i=0;i<m;i++)for(let j=0;j<n;j++)A('concrete',V(-d/2+(i+.5)*4,.05,-w/2+(j+.5)*4),V(4,.12,4),-1,{ground:true,hp:3});
 const Y=v=>h+2.6*(1-(v/(w/2))**2);
 for(let i=0;i<=m;i++){const X=-d/2+i*4*(1-.3/d)+.15;for(const e of[-1,1])for(let k=0;k<2;k++)A('metal',V(X,h*(k+.5)/2+.1,e*(w/2-.2)),V(.32,h/2,.32),k,{fl:k,hp:2.2,col:ST});
  for(let j=0;j<n;j++){const a=-w/2+j*4,b=a+4,ya=Y(a),yb=Y(b);A('metal',V(X,(ya+yb)/2+.1,(a+b)/2),V(.24,.42,Math.hypot(4,yb-ya)+.06),2,{hp:2,col:ST,q:new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.atan2(yb-ya,4))})}}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=-w/2+j*4,b=a+4,ya=Y(a),yb=Y(b);A('corr',V(-d/2+(i+.5)*4,(ya+yb)/2+.4,(a+b)/2),V(4.04,.08,Math.hypot(4,yb-ya)+.1),3,{col:C.clone().multiplyScalar(.86),q:new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.atan2(yb-ya,4))})}
 for(const e of[-1,1])for(let i=0;i<m;i++){A('concrete',V(-d/2+(i+.5)*4,.65,e*w/2),V(4,1.2,.25),0,{});for(let k=0;k<2;k++)A(k===1&&i%2?'glass':'corr',V(-d/2+(i+.5)*4,1.25+(h-1.2)*(k+.5)/2,e*w/2),V(4,(h-1.2)/2,k===1&&i%2?.04:.09),k,{col:C})}
 for(let j=0;j<n;j++){const a=-w/2+(j+.5)*4;if(j===1){A('corr',V(d/2,2.3+(h-2.2)/2,a),V(.09,h-2.2,4),1,{col:C});for(const e of[-1,1])A('corr',V(d/2,1.2,a+e*1.27),V(.09,2.3,1.46),0,{col:C,ground:true});dorr(H,d/2,.12,a-.52,-T,1.04,2.12,{las:true,mat:'metal',col:col([.45,.5,.52]),hp:4});continue}
  A('concrete',V(d/2,.65,a),V(.25,1.2,4),0,{});A('corr',V(d/2,1.25+(h-1.2)/2,a),V(.09,h-1.2,4),1,{col:C})}
 /* gavelfältet ovanför grindarna */
 for(let j=0;j<n;j++){const a=-w/2+(j+.5)*4,t=Y(a)-h;for(const e of[-1,1])if(t>.4)A('corr',V(e*d/2,h+t/2+.1,a),V(.09,t,4),2,{col:C})}
 for(let j=0;j<n;j++)A('metal',V(-d/2-.12,h+.1,-w/2+(j+.5)*4),V(.3,.35,4.02),2,{hp:3,col:ST});
 for(const e of[-1,1]){const l=w/2-.6;dorr(H,-d/2-.16-(e>0?.0:.14),.14,e*l,e>0?T:-T,l,h-.25,{skjut:1,mat:'metal',pool:'corr',th:.1,col:col([.72,.75,.76]),hp:30,las:e>0&&z<-200})}
 H.done();H.skip=true;return H}
hangar(-227,-226,0,24,16,6.4,[.62,.68,.72]);hangar(-227,-196+4,0,20,16,5.8,[.48,.6,.72]);hangar(-227,-78,0,20,16,5.8,[.7,.68,.6]);
/* Flygledartornet: betongskaft med stege, kontrollrum med lutande glas och en balkong runt om */
{const x=-229,z=-160,H=new Struct(x,z,0,groundH(x,z)),W3=col([.95,.94,.9]),RD=col([.72,.2,.14]),A=(m,p,s,l,o={})=>{const r=H.add(m,o.pool||m,p,s,o);r.lvl=l;return r},N=5,fh=3;FOOT.push([x,z,2.5,2.5]);
 for(const a of[-1,1])for(const b of[-1,1])A('concrete',V(a*1.2,.1,b*1.2),V(2.4,.3,2.4),-1,{ground:true,hp:4});
 for(let s=0;s<N;s++){const y=.25+s*fh+fh/2;for(const e of[-1,1]){for(const k of[-1,1])A('concrete',V(k*1.05,y,e*1.95),V(2.1,fh,.3),s,{fl:s,hp:2,col:s===N-1?RD:W3});for(const k of[-1,1])if(!(s===0&&e<0&&k<0))A('concrete',V(e*1.95,y,k*.9),V(.3,fh,1.8),s,{fl:s,hp:2,col:s===N-1?RD:W3})}A('concrete',V(0,.25+(s+1)*fh-.1,0),V(3.6,.2,3.6),s+.5,{hp:1.6})}
 const t=.25+N*fh;for(let i=0;i<3;i++)A('concrete',V(-2.4+i*2.4,t+.12,0),V(2.4,.26,7.2),N,{hp:2.4});
 for(const e of[-1,1]){A('metal',V(0,t+.75,e*3.52),V(7.1,1,.05),N,{pool:'smide',shape:3,col:col([.6,.62,.63])});if(e<0)A('metal',V(e*3.52,t+.75,0),V(7.1,1,.05),N,{pool:'smide',shape:3,q:rotY(T),col:col([.6,.62,.63])})}
 for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,qa=rotY(-a);A('plaster',V(Math.cos(a)*2.4,t+.65,Math.sin(a)*2.4),V(.2,.8,2.05),N,{fl:N,q:qa,col:W3});A('metal',V(Math.cos(a+.393)*2.62,t+1.9,Math.sin(a+.393)*2.62),V(.14,3.3,.14),N,{hp:2,q:rotY(-a-.393),col:col([.2,.22,.23])});A('glass',V(Math.cos(a)*2.55,t+2.2,Math.sin(a)*2.55),V(.04,2.3,1.95),N,{q:qa.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-.12))})}
 for(let i=0;i<3;i++)A('concrete',V(-2+i*2,t+3.6,0),V(2,.24,6),N+1,{col:RD});A('metal',V(0,t+4.6,0),V(.5,1.8,.5),N+2,{col:W3});A('metal',V(1.4,t+6,1),V(.09,4.6,.09),N+2,{hp:.6});A('wood',V(0,t+.95,-1.2),V(3,.08,.8),N+.5,{hp:.6,col:col([.3,.32,.34])});for(const k of[-1,1])A('wood',V(k*1.3,t+.6,-1.2),V(.1,.7,.7),N+.5);
 /* stege upp till balkongen på sidan mot inloppet */
 const pcs=[],ht=(t+1)/N;for(let i=0;i<N;i++)pcs.push(A('metal',V(3.86,(i+.5)*ht,0),V(.5,ht,.5),i,{pool:'stege',hp:4,ground:!i,q:rotY(T),col:col([.4,.42,.43])}));
 LAD.push({H,pcs,p:V(x+4.55,0,z),n:V(1,0,0),y0:H.o.y,y1:H.o.y+t+.25,ht});H.done()}
/* Terminalen: låg glasbyggnad vid tornet */
house({x:-226,z:-135,w:12,d:26,fl:1,tint:'vit',pitch:.08,seedDoor:3,big:1});
/* ── Flygplan ── */
const planM=vc({roughness:.36,metalness:.35,side:THREE.DoubleSide}),vinge=(P,h)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(...p))),{depth:h,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1}).translate(0,0,-h/2);return g};
const prop4=(x,y,z,r,c=0x1a1b1c)=>[part(cyl(.16,.5,12,.05),c,x,y,z,-T),...[0,1].map(i=>part(box(.2,r*2,.05),c,x,y,z-.05,0,0,i*T+.5))];
/* Saab 340: nosen mot -z, vingspann 21 m */
const saabG=(()=>{const O=0xe9e8e3,B=0x1c3f7a,D=0x14181b,a=[part(loft([[-10,.05,.05,0,.25],[-9.2,.55,.5,0,.18],[-7.8,1.0,1.0],[-6,1.16,1.16],[4,1.16,1.16],[7,.8,.78,0,-.35],[9.6,.28,.26,0,-.75]],.0,26),O,0,2.3,0,T),part(box(2.36,.16,14),B,0,1.92,-.6),part(box(1.5,.5,.06),D,0,2.72,-8.6,-.85)];
 for(const s of[-1,1]){a.push(part(vinge([[0,-1.3],[10.4*s,-.75],[10.4*s,.5],[0,1.3]],.18),O,0,1.45,-.6,T+.0,0,0),part(loft([[-3.3,.25,.25],[-2.8,.5,.55],[0,.5,.6],[2.6,.2,.3]],0,16),O,s*3.4,1.75,-1.6,T),...prop4(s*3.4,1.75,-4.95,1.6),part(vinge([[0,-.9],[4.2*s,-.3],[4.2*s,.55],[0,.8]],.12),O,0,2.75,8.4,T,0,0));for(let i=0;i<13;i++)a.push(part(box(.03,.36,.3),D,s*1.15,2.55,-6+i*.78));for(const z of[-.2])a.push(part(cyl(.4,.24,16),D,s*3.4,.4,z,0,0,T),part(cyl(.07,1.1,8),0x8c9092,s*3.4,.95,z))}
 a.push(part(vinge([[-1.6,0],[.9,3.9],[2.2,3.9],[1.9,0]],.16),B,0,3,8,0,-T,0),part(cyl(.3,.18,14),D,0,.3,-7.6,0,0,T),part(cyl(.05,1,8),0x8c9092,0,.8,-7.6),part(box(.04,1.7,.8),0xc9c8c2,-1.17,2.35,-6.9));return mergeGeometries(a)})();
/* TP 84 Hercules: högvingad, fyra propellrar, lastramp i aktern */
const tp84G=(()=>{const O=0x5b6350,O2=0x4a5142,D=0x14181b,a=[part(loft([[-14.6,.3,.3,0,.55],[-13.6,1.2,1.05,0,.3],[-11.4,2.0,2.0],[-9,2.15,2.15],[5,2.15,2.15],[9,1.5,1.5,0,-.7],[14,.4,.45,0,-1.9]],0,28),O,0,2.75,0,T),part(box(2.4,.85,.06),D,0,4.15,-12.3,-.75),part(box(3.4,.12,4.6),O2,0,1.45,7.4,-.35)];
 for(const s of[-1,1]){a.push(part(vinge([[0,-2.4],[20*s,-1.5],[20*s,.6],[0,2.4]],.32),O,0,4.95,-1.5,T),part(vinge([[0,-1.4],[7.8*s,-.5],[7.8*s,.8],[0,1.4]],.2),O,0,4.7,12.6,T),part(rbox(1.1,1.5,6,O2,s*2.2,1.3,.4),0x4f5646));for(const u of[5.4,10.6])a.push(part(loft([[-3.4,.35,.35],[-2.8,.62,.68],[0,.6,.7],[2.8,.15,.3]],0,16),O2,s*u,4.55,-3.2,T),...prop4(s*u,4.55,-6.7,2.05));for(const z of[-.7,1.2])a.push(part(cyl(.62,.5,18),D,s*2.1,.62,z,0,0,T));a.push(part(new THREE.CircleGeometry(1,24),0x1a5a9c,s*2.19,3.1,2.4,0,s*T),part(new THREE.CircleGeometry(.36,3),0xe8b820,s*2.21,3.1,2.4,0,s*T))}
 a.push(part(vinge([[-3,0],[.8,7],[3,7],[2.6,0]],.24),O,0,4.6,11.6,0,-T),...[-.35,.35].map(x=>part(cyl(.5,.3,16),D,x,.5,-11,0,0,T)),part(box(.9,2,.05),D,-1.9,2,-9.6,0,T));return mergeGeometries(a)})();
/* Flygplan brinner upp när de slås ut: vraket ligger kvar svart */
function flygplan(g,x,z,yaw,o){return prop({g:mesh(g,planM),x,z,y:gy(x,z)+.02+(o.h||0),yaw,fixed:true,mat:'metal',hp:o.hp,rad:o.rad,plan:true,cols:o.cols(),onBreak(k){const p=V().copy(k.body.translation());p.y+=2;todo.push({t:now+.05,f:()=>{const w=prop({g:mesh(g,charM),x,z,y:gy(x,z)-.25+(o.h||0),yaw,fixed:true,mat:'metal',hp:1e6,rad:o.rad,cols:o.cols()});w.g.rotation.z=.07;explode(p,o.rad*1.7,300,{by:null});WRECK.push(p);COL.push(p)}})}})}
const saabO={hp:420,rad:5,cols:()=>[CD.cuboid(1.1,1.1,9).setTranslation(0,2.3,-.6).setDensity(60),CD.cuboid(10.4,.12,1).setTranslation(0,1.45,-.6).setDensity(60),CD.cuboid(.1,1.9,1.4).setTranslation(0,5,9).setDensity(60)]};
const tpO={hp:900,rad:8,cols:()=>[CD.cuboid(2.1,2,9).setTranslation(0,2.7,-3).setDensity(60),CD.cuboid(20,.2,2).setTranslation(0,4.95,-1.5).setDensity(40),CD.cuboid(.12,3.4,2).setTranslation(0,8,12.6).setDensity(40)]};
flygplan(tp84G,-237,-264,T,tpO);flygplan(saabG,-245,-171,2.3,saabO);flygplan(saabG,-244,-122,1.9,saabO);flygplan(saabG,-227,-192,T,saabO);
/* ── Bränsledepån: tre cisterner som går upp i ett enda eldhav ── */
const cistG=mergeGeometries([part(cyl(2.6,5,32),0xe2e1da,0,2.5,0),part(new THREE.ConeGeometry(2.66,.7,32),0xd0cfc7,0,5.35,0),part(cyl(2.63,.35,32),0xc42a1c,0,4.4,0),...[.02,1.7,3.3].map(y=>part(cyl(2.64,.07,32),0xaaa9a2,0,y+.05,0)),part(box(.5,5.2,.08),0x6b6f70,2.7,2.6,0),part(cyl(.12,3,10),0x8f9294,0,.5,3.2,T)]);
const cistern=(x,z)=>prop({g:mesh(cistG,M.glossy),x,z,y:gy(x,z)+.02,fixed:true,mat:'metal',hp:130,rad:3,cols:[CD.cylinder(2.6,2.6).setTranslation(0,2.6,0).setDensity(80)],onBreak(o){const p=V().copy(o.body.translation());p.y+=2;todo.push({t:now+R(.05,.3),f:()=>{explode(p,15,420,{by:null});for(let i=0;i<46;i++)puff({p:p.clone().add(V(R(-3,3),R(0,3),R(-3,3))),v:V(R(-5,5),R(8,24),R(-5,5)),s0:2,s1:R(6,11),l:R(1.4,3.4),c:[7,2.6,.5],c2:[1.2,.2,.03],a:.85,add:1,dr:.9});COL.push(p);strombort('Bromma')}})}});
for(const z of[-104,-111,-97])cistern(-223,z);
{const L=[];for(let i=0;i<7;i++)L.push(['concrete',V(-4,.4,-9+i*3),V(.3,.8,2.96),1,{}]);for(const e of[-1,1])for(let i=0;i<2;i++)L.push(['concrete',V(-2.6+i*2.8,.4,e*10.6),V(2.76,.8,.3),1,{}]);blockPile(-223,-104,L,0)}
/* tankbil och bagagevagnar */
const tankbilG=mergeGeometries([rbox(2.3,1.9,1.9,0xc9cbc8,0,1.7,-3),part(box(2.1,.7,.05),0x10181c,0,2.1,-3.97),part(loft([[-2.6,.9,.95],[-2.5,1.1,1.1],[2.5,1.1,1.1],[2.6,.9,.95]],0,20),0xd8d2c0,0,1.95,.9,T),part(box(2.2,.3,7.2),0x202325,0,.75,-.2),part(box(2.24,.3,4.6),0xc42a1c,0,1.95,.9),...[-1,1].flatMap(s=>[-2.9,.9,2.3].map(z=>part(cyl(.5,.32,18),0x141414,s*1.02,.5,z,0,0,T)))]);
for(const[x,z,y]of[[-243,-100,1.2],[-249,-150,.2]])prop({g:mesh(tankbilG,M.glossy),x,z,y:gy(x,z)+.02,yaw:y,mat:'metal',hp:90,rad:2.4,cols:[CD.cuboid(1.1,1.35,3.7).setTranslation(0,1.36,0).setDensity(140)],onBreak(o){const p=V().copy(o.body.translation());todo.push({t:now+.05,f:()=>{explode(p,10,300,{by:null});prop({g:mesh(tankbilG,charM),x:p.x,z:p.z,y:p.y,yaw:y,mat:'metal',hp:1e6,rad:2.4,cols:[CD.cuboid(1.1,1.15,3.7).setTranslation(0,1.45,0).setDensity(160)]});WRECK.push(p)}})}});
/* ── Bansljus: kantljus i vitt, taxiljus i blått, tröskel i grönt och rött ── */
{const L=[];for(let z=-280;z<=-24;z+=16)for(const e of[-1,1])L.push([-280+e*10.4,z,0]);for(let z=-272;z<=-36;z+=14)for(const e of[-1,1])if(![-275,-150,-28].some(a=>Math.abs(z-a)<6))L.push([-258+e*5,z,1]);for(let i=-4;i<=4;i++)L.push([-280+i*2.2,-19.2,2],[-280+i*2.2,-284.8,3]);
 const C=[[5,4.4,3.2],[.25,.7,6],[.3,5,.9],[6,.4,.25]],im=new THREE.InstancedMesh(mergeGeometries([new THREE.CylinderGeometry(.09,.13,.22,10).translate(0,.13,0)]),new THREE.MeshBasicMaterial({color:0xffffff}),L.length);L.forEach(([x,z,c],i)=>{im.setMatrixAt(i,tM.makeTranslation(x,gy(x,z),z));im.setColorAt(i,tC.setRGB(...C[c]))});im.computeBoundingSphere();scene.add(im);im.userData.sek='Bromma';NATLJUS.push(im)}
/* ── Stängsel runt fältet, med grindar mot Tranebergsvägen och Essingeleden ── */
{const N=new Struct(0,0);N.flat=N.still=true;const kant=(x0,z0,x1,z1,hal)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/5),a=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);if(hal.some(([p,q,r])=>Math.hypot(x-p,z-q)<r))continue;const y=groundH(x,z);N.add('metal','nat',V(x,y+1.1,z),V(L/n,2.2,.04),{ground:true,hp:.7,shape:3,grid:true,q:rotY(a),col:col([1,1,1])}).lvl=0;if(i%2===0)N.add('metal','ror',V(x-(x1-x0)/n/2,y+1.2,z-(z1-z0)/n/2),V(.09,2.4,.09),{ground:true,hp:1,col:col([.5,.52,.53])}).lvl=0}};
 kant(-293,-289,-216,-289,[]);kant(-293,-289,-293,-11,[[-293,-90,5]]);kant(-293,-11,-216,-11,[[-237,-11,6]]);kant(-216,-11,-216,-289,[[-216,-202,6],[-216,-128,4],[-216,-52,4]]);N.c=V(-255,0,-150);N.r=170;
 const L=[];for(let z=-280;z<-20;z+=6.9)if(Math.abs(z+202)>8&&Math.abs(z+128)>5&&Math.abs(z+52)>5)L.push([-216,z,T,1.9]);for(let x=-289;x<-218;x+=6.9)if(Math.abs(x+237)>8)L.push([x,-11,0,1.9]);taggtrad(L)}
/* ── Vaktkur vid grinden, sandsäcksvärn och svenska ställningar ── */
function vaktkur(x,z,yaw){const L=[],c=col([.42,.46,.36]);for(const a of[-1,1])for(const b of[-1,1])L.push(['metal',V(a*1.1,1.25,b*1.1),V(.12,2.5,.12),1,{hp:2,col:c}]);for(const[a,b,w,d]of[[0,1.1,2.1,.08],[-1.1,0,.08,2.1],[0,-1.1,2.1,.08]])L.push(['planks',V(a,.6,b),V(w,1.1,d),1,{col:c}],['glass',V(a,1.75,b),V(w,1.15,d*.4),0]);L.push(['metal',V(0,2.56,0),V(2.8,.14,2.8),0,{col:col([.24,.26,.22])}]);return blockPile(x,z,L,yaw)}
vaktkur(-230,-15,0);vaktkur(-221,-196,T);
const bomG=mergeGeometries([part(box(.3,1,.3),0xc9b21e,0,.5,0),...[...Array(10)].map((_,i)=>part(cyl(.05,.7,10),i%2?0xf2f2ee:0xc42a1c,.4+i*.7,.95,0,0,0,T))]);
for(const[x,z,y]of[[-232.6,-12.4,Math.PI],[-216.5,-206.5,-T]])PR(bomG,x,z,y,{mat:'metal',hp:60,rad:2,fixed:true,cols:[CD.cuboid(.15,.5,.15).setTranslation(0,.5,0).setDensity(900),CD.cuboid(3.4,.06,.06).setTranslation(3.7,.95,0).setDensity(200)]});
for(const[x,z,n,y,r,a]of[[-243,-20,8,0,5,.3],[-222,-22,7,.4,5,.3],[-264,-140,8,T,5,.3],[-248,-62,8,.1,5,.25],[-262,-216,8,T,5,.3],[-240,-238,7,1.2,4,.3],[-222,-210,7,0,5,.3],[-268,-40,7,2.6,4,.3],[-236,-150,6,T,4,.3]])bags(x,z,n,y,r,a);
for(const[x,z]of[[-240,-8],[-234,-7.5],[-246,-27],[-251,-40],[-265,-60],[-275,-110],[-284,-150],[-276,-190],[-283,-230]])hedgehog(x,z,rnd(6));
for(const[x,z]of[[-242,-23],[-223,-207],[-247,-66],[-261,-212]])ammo.push(prop({g:mesh(ammoG,M.matte),x,z,y:gy(x,z)+.03,yaw:rnd(3),mat:'metal',hp:1e6,cols:[CD.cuboid(.5,.23,.25).setTranslation(0,.23,0).setDensity(350)]}));
