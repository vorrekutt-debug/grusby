/* ───────────── Byggnader: delar + bärighetsgraf ───────────── */
/* Dörrar: en del i husets bärighetsgraf som kan vridas kring gångjärnet eller skjutas i sidled. Rörelsen sköts i 16-dorrar.
   x,y,z: gångjärn vid golvet, a: bladets riktning när dörren är stängd, las: låst, skjut: skjutgrind (löper längs bladet) */
const DORR=[];
function dorr(H,x,y,z,a,w,h,o={}){const D={H,x,y,z,a0:a,w,h,a:0,mal:0,v:0,las:!!o.las,las0:!!o.las,skjut:o.skjut||0,i:DORR.length,hogg:0};const c=Math.cos(a),s=-Math.sin(a);
 D.pc=H.add(o.mat||'wood',o.pool||'dorr',V(x+c*w/2,y+h/2,z+s*w/2),V(w,h,o.th||.06),{q:new THREE.Quaternion().setFromAxisAngle(YAW,a),hp:o.hp||2.4,col:o.col,dorr:D,inn:o.inn});D.pc.lvl=o.lvl||0;DORR.push(D);return D}
const HP={plaster:120,brick:160,planks:75,roof:60,wood:70,concrete:260,paving:200,metal:200,white:30,glass:1,sand:85,corr:55};
const YAW=new THREE.Vector3(0,1,0);
function gridAdd(p,d){const g=p.gr;if(!g)return;for(let i=g[0];i<=g[1];i++)for(let j=g[2];j<=g[3];j++)gridB[i*GB+j]+=d}
function pieceCol(p){p.c=world.createCollider(shapeDesc(p).setTranslation(p.pos.x,p.pos.y,p.pos.z).setRotation(p.q).setFriction(.8));if(p.dorr)p.c.setCollisionGroups((32<<16)|0xffff);colMap.set(p.c.handle,p)}
class Struct{
 constructor(x,z,yaw=0,y=0){this.o=V(x,y,z);this.yaw=new THREE.Quaternion().setFromAxisAngle(YAW,yaw);this.p=[];this.dirty=false;this.awake=true;this.st=[];this.nid=structs.length;this.nn=0;structs.push(this)}
 add(mat,pool,p,s,o={}){const pc={kind:'piece',s:this,mat,pool:PO[pool],lp:p,size:s,q:o.q?this.yaw.clone().multiply(o.q):this.yaw,pos:p.clone().applyQuaternion(this.yaw).add(this.o),col:o.col||new THREE.Color(1,1,1),hp:HP[mat]*(o.hp||1)*clamp(s.x*s.y*s.z/.7,.35,1.6),ground:!!o.ground,shape:o.shape||0,fl:o.fl??-1,light:o.light||1,links:[],alive:true,nid:this.nn++};
  const e=V(s.x/2,s.y/2,s.z/2);if(o.q){const m=new THREE.Matrix4().makeRotationFromQuaternion(o.q).elements;e.set(Math.abs(m[0])*s.x/2+Math.abs(m[4])*s.y/2+Math.abs(m[8])*s.z/2,Math.abs(m[1])*s.x/2+Math.abs(m[5])*s.y/2+Math.abs(m[9])*s.z/2,Math.abs(m[2])*s.x/2+Math.abs(m[6])*s.y/2+Math.abs(m[10])*s.z/2)}pc.e=e;
  pc.inn=!!o.inn;pc.id=pc.inn&&!this.awake?-1:pc.pool.add(pc.pos,pc.q,s,pc.off=o.off||p,pc.col);
  if(this.awake)pieceCol(pc);this.p.push(pc);pc.dorr=o.dorr;const yb=pc.lp.y-e.y,yt=pc.lp.y+e.y;if(!o.dorr&&Math.abs(pc.pos.x)<GH-4&&Math.abs(pc.pos.z)<GH-4&&(o.grid||yb<1.2&&yt>.62)){const c=Math.abs(1-2*(this.yaw.y**2)),sn=Math.abs(2*this.yaw.w*this.yaw.y),ex=e.x*c+e.z*sn+.25,ez=e.x*sn+e.z*c+.25;pc.gr=[gc(pc.pos.x-ex),gc(pc.pos.x+ex),gc(pc.pos.z-ez),gc(pc.pos.z+ez)];gridAdd(pc,1)}return pc}
 done(){const P=this.p,E=.07;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(Math.abs(a.lp.x-b.lp.x)<a.e.x+b.e.x+E&&Math.abs(a.lp.y-b.lp.y)<a.e.y+b.e.y+E&&Math.abs(a.lp.z-b.lp.z)<a.e.z+b.e.z+E){a.links.push(b);b.links.push(a)}}
  const c=V();for(const p of P){c.add(p.pos);if(p.fl>=0)this.st[p.fl]=(this.st[p.fl]||0)+1}this.c=c.divideScalar(P.length);this.r=Math.max(...P.map(p=>p.pos.distanceTo(this.c)))+1.5}
 /* Lastvägar från grunden: det som saknar väg till marken, eller kragar ut för långt, faller. En våning som tappat >60 % av väggarna ger vika. */
 check(quiet){this.dirty=false;if(NET.cli&&!quiet){this.p=this.p.filter(p=>p.alive);return}const n=this.st.map(()=>0);for(const p of this.p)if(p.alive&&p.fl>=0)n[p.fl]++;let weak=99;this.st.forEach((t,i)=>{if(t&&n[i]/t<(this.wk||.42))weak=Math.min(weak,i)});
  for(const p of this.p)p.ok=false;/* Kostnad = utkragning: 0 rakt upp från bärande del, +1 per steg i sidled, +1,5 hängande. Över SPAN brister det. */
  const SPAN=3.2,Qe=[];for(const p of this.p){p.k=9;if(p.alive&&p.ground){p.k=0;p.ok=true;Qe.push(p)}}
  for(let h=0;h<Qe.length;h++){const p=Qe[h];if(p.dorr)continue;for(const b of p.links){if(!b.alive||b.lvl>weak)continue;const dy=b.lp.y-p.lp.y,k=p.k+(dy>.12?0:dy<-.3?1.5:1);if(k<=SPAN&&k<b.k-.01){b.k=k;b.ok=true;Qe.push(b)}}}
  let k=0;if(quiet){for(const p of this.p)if(p.alive&&!p.ok){detach(p);p.pool.del(p.id)}this.dirty=false;this.p=this.p.filter(p=>p.alive);return}for(const p of this.p)if(p.alive&&!p.ok){k++;todo.push({t:now+Math.min(1.1,p.lp.y*.03+R(0,.12)),f:()=>release(p)})}
  this.p=this.p.filter(p=>p.alive);if(k>18){NET.ev('ras',this.c.x,this.c.y,this.c.z,this.r,k);collapse(this.c,this.r*.6,k)}}}
const wedgePts=(s)=>{const a=[];for(const x of[-.5,.5])for(const[z,y]of[[-.5,-.5],[.5,-.5],[.5,.5]])a.push(x*s.x,y*s.y,z*s.z);return new Float32Array(a)};
const pyrPts=s=>new Float32Array([-.5,-.5,-.5,.5,-.5,-.5,.5,-.5,.5,-.5,-.5,.5,0,.5,0].map((v,i)=>v*[s.x,s.y,s.z][i%3]));
function shapeDesc(p,k=1){const s=p.size;if(p.shape===3&&k===1)return RAPIER.ColliderDesc.cuboid(s.x/2,.035,s.z/2);if(p.shape===1)return RAPIER.ColliderDesc.convexHull(wedgePts(s));if(p.shape===2)return RAPIER.ColliderDesc.convexHull(pyrPts(s));return RAPIER.ColliderDesc.cuboid(s.x/2*k,s.y/2*k,s.z/2*k)}
/* sätt: 0 spräckt, 1 lossnat helt, 2 borta */
function detach(p,satt=2){if(!p.alive||NET.cli&&!NET.app)return false;NET.dead(p,satt);p.s.hit=p.s.touch=true;if(!p.s.awake)wake(p.s,true);p.alive=false;p.s.dirty=true;gridAdd(p,-1);clearDecals(p);if(p.c){colMap.delete(p.c.handle);world.removeCollider(p.c,true);p.c=null}return true}
/* Stelkropp av en hel byggdel */
function release(p,v,w){if(!p.alive)return;if(p.mat==='glass')return shatter(p,v);if(!detach(p,1))return;if(dyns.length>DCAP*1.3&&Math.random()<.55||p.s.spr&&(dyns.length>DCAP*(p.s.spr.st>1.5?.45:.95)||p.s.spr.st>1.5&&Math.random()<.45)){p.pool.del(p.id);bitsFrom(p,6,v);dust(p.pos,p.mat,1.4,2,v);return}if(Math.min(p.size.x,p.size.y,p.size.z)<.02||(p.size.x*p.size.y*p.size.z<.03&&Math.random()<.5)){p.pool.del(p.id);bitsFrom(p,3,v);return}
 addDyn({pool:p.pool,id:p.id,mat:p.mat,size:p.size,off:p.lp,col:p.col,shape:p.shape,big:true},p.pos,p.q,v||V(R(-.3,.3),0,R(-.3,.3)),w||V(R(-.4,.4),R(-.2,.2),R(-.4,.4)),.96)}
function addDyn(o,pos,quat,v,w,k=.94){const b=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(pos.x,pos.y,pos.z).setRotation(quat).setLinvel(v.x,v.y,v.z).setAngvel(w).setAngularDamping(.25).setLinearDamping(.03));
 const m=o.size.x*o.size.y*o.size.z*DENS[o.mat];const c=world.createCollider(shapeDesc(o,k).setDensity(DENS[o.mat]).setFriction(.75).setRestitution(.12).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(m*9.81*(o.big?14:30)+300),b);
 Object.assign(o,{kind:'dyn',body:b,c,mass:m,hp:HP[o.mat]*.6,born:now,rad:o.size.length()/2});colMap.set(c.handle,o);dyns.push(o);return o}
function killDyn(o,keep){if(o.dead)return;o.dead=true;colMap.delete(o.c.handle);world.removeRigidBody(o.body);if(!keep)o.pool.del(o.id)}
/* Över budget: vilande bråte blir stillbild utan stelkropp, annars tonas de minsta bitarna bort */
const baked=[];
function trimDyn(){let n=0;for(const o of dyns)if(!o.dead&&!o.fade)n++;n-=q.dyn;if(n<=0)return;const L=dyns.filter(o=>!o.dead&&!o.fade&&now-o.born>1.2);
 for(const o of L){if(n<=0)return;if(!o.body.isSleeping())continue;/* ligger still: bilden blir kvar utan fysik */o.pool.set(o.id,o.body.translation(),o.body.rotation(),o.size);baked.push({pool:o.pool,id:o.id,mat:o.mat,col:o.col,size:o.size,pos:V().copy(o.body.translation()),q:new THREE.Quaternion().copy(o.body.rotation())});killDyn(o,true);n--}
 n-=q.dyn*.6;if(n>0)for(const o of L.filter(o=>!o.dead).sort((a,b)=>a.rad-b.rad)){if(n--<=0)break;o.fade=now}
 while(baked.length>1500){const b=baked.shift();b.pool.del(b.id)}}
function blastBaked(p,r){for(let i=baked.length-1;i>=0;i--){const b=baked[i];if(b.pos.distanceTo(p)<r){b.pool.del(b.id);if(i%2)bitsFrom(b,3,b.pos.clone().sub(p).setLength(7));baked.splice(i,1)}}}
const matCol={plaster:[.74,.71,.65],brick:[.42,.2,.14],planks:[.5,.42,.34],roof:[.4,.2,.13],wood:[.44,.32,.2],concrete:[.5,.49,.46],paving:[.45,.44,.41],white:[.8,.78,.74],metal:[.35,.35,.36],glass:[.55,.68,.7],sand:[.5,.42,.3],corr:[.4,.4,.4]};
const dustC={plaster:[.66,.63,.57],brick:[.52,.4,.33],roof:[.5,.38,.3],concrete:[.56,.55,.52],paving:[.54,.53,.5],sand:[.6,.51,.37]};
function bitsFrom(p,n,v,pos=p.pos){const c=matCol[p.mat],s=p.size,g=p.mat==='glass',tc=p.col||{r:1,g:1,b:1},tint=p.mat==='plaster'||p.mat==='planks';for(let i=0;i<n;i++){const k=R(.6,1.1)*(1);tP.set(R(-.5,.5)*s.x,R(-.5,.5)*s.y,R(-.5,.5)*s.z).applyQuaternion(p.q||p.body.rotation());const b=bit(tP.add(pos),tS.set((v?.x||0)*R(.4,1.3)+R(-1.6,1.6),(v?.y||0)*R(.4,1.2)+R(-.4,2.4),(v?.z||0)*R(.4,1.3)+R(-1.6,1.6)),g?R(.02,.07):R(.03,.11),tint&&i%2?[c[0]*k*tc.r,c[1]*k*tc.g,c[2]*k*tc.b]:[c[0]*k,c[1]*k,c[2]*k],g?.12:p.mat==='planks'||p.mat==='wood'?.3:1);b.H=p.s?.N?p.s:null;if(b.H)b.gy=b.H.o.y+b.H.N.y0+Math.max(0,Math.floor((p.lp.y-b.H.N.y0)/b.H.N.FH))*b.H.N.FH}}
function shatter(p,v){if(!detach(p))return;p.pool.del(p.id);bitsFrom(p,Math.round(clamp(p.size.x*p.size.y*Math.max(1,p.size.z*2)*14,12,qi?46:24)),v||V());snd.glass(p.pos)}
function dust(p,mat,s=1,n=1,v){const c=dustC[mat];if(!c)return;for(let i=0;i<n;i++)puff({p:V(p.x+R(-.3,.3)*s,p.y+R(-.2,.3)*s,p.z+R(-.3,.3)*s),v:V(R(-.7,.7)*s+(v?.x||0)*.12,R(.1,.9)*s,R(-.7,.7)*s+(v?.z||0)*.12),s0:.4*s,s1:R(1.6,2.8)*s,l:R(1.6,3.4)*Math.sqrt(s),c,a:.42,dr:1.3})}
function dustCloud(c,r,n){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.2,1.1)*r;puff({p:V(c.x+Math.cos(a)*d,groundH(c.x+Math.cos(a)*d,c.z+Math.sin(a)*d)+R(.4,3.5),c.z+Math.sin(a)*d),v:V(Math.cos(a)*R(1,5),R(.3,2),Math.sin(a)*R(1,5)),s0:2,s1:R(6,10),l:R(5,10),c:[.6,.56,.5],a:.5,dr:.8})}}
/* tak för antalet rörliga bitar: vid riktigt stora ras blir de minsta till grus och damm i stället för stelkroppar */
/* högst så många lösa bitar. Taket sjunker när processorn inte hinner med och stiger igen när den gör det */
const DCAP0=[260,480,850][qi];let DCAP=DCAP0;
/* Spräck en del i oregelbundna bitar */
function fracture(p,v,ctr,pow=1,depth=0){const dyn=p.kind==='dyn';if(dyn?p.dead:!p.alive)return;if(p.mat==='glass')return shatter(p,v);
 const pos=dyn?V().copy(p.body.translation()):p.pos,quat=dyn?new THREE.Quaternion().copy(p.body.rotation()):p.q,base=dyn?V().copy(p.body.linvel()):V();
 if(dyn)killDyn(p);else{if(!detach(p,0))return;p.pool.del(p.id)}
 const s=p.size,vol=s.x*s.y*s.z;const woody=p.mat==='planks'||p.mat==='wood'||p.mat==='white';
 bitsFrom({mat:p.mat,size:s,q:quat,col:p.col},Math.min(12,4+vol*9),v,pos);dust(pos,p.mat,.8+vol,2,v);
 if(vol<.035||p.mat==='white'||p.mat==='sand')return;
 const cut=l=>Math.max(1,Math.min(3,Math.round(l/.72))),N=woody?[s.x>s.y?1:Math.max(2,cut(s.x*1.6)),s.x>s.y?Math.max(2,cut(s.y*1.4)):1,s.z>s.x?Math.max(1,cut(s.z)):1]:[cut(s.x),cut(s.y),cut(s.z)];
 if(N[0]*N[1]*N[2]===1){if(vol<.12)return;N[s.x>s.z?0:2]=2}
 const cuts=(n,l)=>{const a=[0];for(let i=1;i<n;i++)a.push((i+R(-.24,.24))/n*l);a.push(l);return a},cx=cuts(N[0],s.x),cy=cuts(N[1],s.y),cz=cuts(N[2],s.z);
 const pn=!woody&&PO[p.mat+'C']?p.mat+'C':p.mat,pool=PO[pn];
 for(let i=0;i<N[0];i++)for(let j=0;j<N[1];j++)for(let k=0;k<N[2];k++){if(p.shape===1&&(k+.5)/N[2]<(j+.5)/N[1]-.1)continue;if(Math.random()<.12*depth||dyns.length>DCAP&&Math.random()<Math.min(.85,.35+(dyns.length-DCAP)/DCAP))continue;
  const sz=V(cx[i+1]-cx[i],cy[j+1]-cy[j],cz[k+1]-cz[k]),l=V((cx[i]+cx[i+1])/2-s.x/2,(cy[j]+cy[j+1])/2-s.y/2,(cz[k]+cz[k+1])/2-s.z/2),wp=l.clone().applyQuaternion(quat).add(pos);
  if(woody)sz.multiply(tS.set(R(.75,1),R(.75,1),R(.7,1)));else sz.multiplyScalar(R(.98,1.12));
  const vel=base.clone().multiplyScalar(.8);if(ctr){const d=wp.clone().sub(ctr),L=Math.max(.6,d.length());vel.addScaledVector(d.divideScalar(L),pow/Math.max(.8,L*.55)*R(.6,1.25));vel.y+=pow*R(.05,.22)}else if(v)vel.addScaledVector(v,R(.3,1));vel.x+=R(-.6,.6);vel.z+=R(-.6,.6);vel.clampLength(0,38);
  const off=(p.off||p.lp).clone().add(l),id=pool.add(wp,quat,sz,off,p.mat==='plaster'&&!depth&&Math.random()<.0?tC:p.col);if(id<0)continue;
  addDyn({pool,id,mat:p.mat,size:sz,off,col:p.col,shape:0,big:false,frag:true},wp,quat,vel,V(R(-1,1),R(-1,1),R(-1,1)).multiplyScalar(1+pow*.3),woody?.92:.84)}}

const TINT={gul:[.93,.7,.36],vit:[.95,.93,.88],rosa:[.86,.6,.5],gra:[.68,.71,.71],gron:[.6,.68,.54],faluröd:[.56,.17,.11],ockra:[.9,.63,.28],tegel:[1,1,1],bla:[.52,.62,.7]};
const col=a=>new THREE.Color().setRGB(a[0],a[1],a[2]);
function house({x,z,y=groundH(x,z)-.02,w=12,d=8,fl=2,mat='plaster',tint='gul',yaw=0,roof='gable',pitch=.72,seedDoor=1,big}){
 {const c=Math.abs(Math.cos(yaw))>.5;FOOT.push([x,z,(c?w:d)/2,(c?d:w)/2])}const H=new Struct(x,z,yaw,y),C=col(TINT[tint]),t=.3,W3=col([1,1,1]),fh=3,y0=.25;
 const nfx=Math.round((w-.1)/2.4),nfz=Math.round((d-.1)/2.4);
 for(let i=0;i<nfx;i++)for(let j=0;j<nfz;j++)H.add('concrete','concrete',V(-w/2+(i+.5)*w/nfx,y0/2,-d/2+(j+.5)*d/nfz),V(w/nfx+.0,y0,d/nfz),{ground:true,hp:2.5}).lvl=-1;
 const wall=(side,s)=>{const L=side<2?w:d-2*t,n=Math.round(L/2),cw=L/n,y=y0+s*fh;
  const put=(m,pool,a,yy,la,h,th=t,out=0,o={})=>{const e=(side%2?1:-1),dd=side<2?d/2:w/2,c=e*(dd-t/2+out);const p=side<2?V(a,yy,c):V(c,yy,a),sz=side<2||pool==='frame'?V(la,h,th):V(th,h,la);if(pool==='frame'){o.q=new THREE.Quaternion().setFromAxisAngle(YAW,side<2?(e>0?0:Math.PI):e*Math.PI/2);const r=H.add(m,pool,p,sz,o);r.lvl=s;return r}const r=H.add(m,pool,p,sz,o);r.lvl=s;return r};
  for(let i=0;i<n;i++){const a=-L/2+(i+.5)*cw,door=s===0&&side===seedDoor%4&&i===(n>>1);let win=side<2?(i%3!==1||n<5):i%2===1||n<3;if(big)win=i%2===0;if(door){
    put(mat,mat,a-cw/2+.2,y+1.15,.4,2.3,t,0,{col:C,fl:s});put(mat,mat,a+cw/2-.2,y+1.15,.4,2.3,t,0,{col:C,fl:s});put(mat,mat,a,y+2.65,cw,.7,t,0,{col:C,fl:s});put('wood','wood',a,y+1.13,cw-.82,2.24,.09,-.02,{col:col([.35,.45,.42])});
    put('concrete','concrete',a,y-.12,1.6,.24,.9,.75,{ground:true})}
   else if(win){const ww=Math.min(1.24,cw-.6),sw=(cw-ww)/2,wh=1.45,sb=.85;put(mat,mat,a,y+sb/2,cw,sb,t,0,{col:C,fl:s});put(mat,mat,a,y+(sb+wh+fh)/2,cw,fh-sb-wh,t,0,{col:C,fl:s});put(mat,mat,a-cw/2+sw/2,y+sb+wh/2,sw,wh,t,0,{col:C,fl:s});put(mat,mat,a+cw/2-sw/2,y+sb+wh/2,sw,wh,t,0,{col:C,fl:s});
    put('white','frame',a,y+sb+wh/2,ww,wh,.13,.05,{col:W3});put('glass','glass',a,y+sb+wh/2,ww-.1,wh-.1,.025,-.02);
    if(mat==='planks'){put('white','white',a-ww/2-.06,y+sb+wh/2,.12,wh+.1,.05,.17,{col:W3});put('white','white',a+ww/2+.06,y+sb+wh/2,.12,wh+.1,.05,.17,{col:W3});put('white','white',a,y+sb+wh+.08,ww+.3,.14,.06,.18,{col:W3})}}
   else for(const k of[0,1])put(mat,mat,a,y+fh*(k+.5)/2,cw,fh/2,t,0,{col:C,fl:s})}
  if(side<2&&mat!=='brick')for(const e of[-1,1])put('white','white',e*(w/2-.02),y+fh/2,.2,fh,.2,.0-.02+.1,{col:W3})};
 for(let s=0;s<fl;s++){for(let k=0;k<4;k++)wall(k,s);
  const nx=Math.round((w-2*t)/2.4),nz=Math.round((d-2*t)/2.4);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const e=(w-2*t)/nx,f=(d-2*t)/nz;H.add('wood','wood',V(-w/2+t+(i+.5)*e,y0+(s+1)*fh-.11,-d/2+t+(j+.5)*f),V(e,.2,f)).lvl=s+.5}}
 const top=y0+fl*fh,rise=d/2*pitch,th=Math.atan2(rise,d/2),ov=.5,Ls=(d/2+ov)/Math.cos(th);
 if(roof==='gable'){const n=Math.ceil(d/2/2)*2,cz=d/n;for(const e of[-1,1])for(let i=0;i<n;i++){const a=-d/2+i*cz,b=a+cz,h=v=>rise*(1-Math.abs(v)/(d/2)),lo=Math.min(h(a),h(b)),hi=Math.max(h(a),h(b)),up=h(b)>h(a);
   if(lo>.06)H.add(mat,mat,V(e*(w/2-t/2),top+lo/2,(a+b)/2),V(t,lo,cz),{col:C}).lvl=fl;H.add(mat,mat+'W',V(e*(w/2-t/2),top+(lo+hi)/2,(a+b)/2),V(t,hi-lo,cz),{col:C,shape:1,q:up?null:new THREE.Quaternion().setFromAxisAngle(YAW,Math.PI)}).lvl=fl}
  const nr=Math.round((w+.8)/2.1),lr=(w+.8)/nr,ns=Math.max(2,Math.round(Ls/2)),ls=Ls/ns;for(const e of[-1,1])for(let i=0;i<nr;i++)for(let j=0;j<ns;j++){const u=(j+.5)*ls;H.add('roof','roof',V(-w/2-.4+(i+.5)*lr,top+rise-u*Math.sin(th)+.11,e*u*Math.cos(th)),V(lr,.17,ls),{q:new THREE.Quaternion().setFromAxisAngle(V(1,0,0),e*th)}).lvl=fl+1}
  H.add('roof','roof',V(0,top+rise+.2,0),V(w+.8,.12,.4)).lvl=fl+1;
  if(!big){const cxx=w*.22*(seedDoor%2?1:-1);H.add('brick','brick',V(cxx,top+rise*.75+.7,d*.13),V(.9,rise*.5+1.4,.7),{hp:1.5}).lvl=fl+1}}
 else if(roof==='spire'){H.add('concrete','concrete',V(0,top+.15,0),V(w+.7,.3,d+.7)).lvl=fl;H.add('roof','roofP',V(0,top+.3+w*1.05,0),V(w+.5,w*2.1,d+.5),{shape:2,col:col([.45,.62,.55]),hp:3}).lvl=fl+1}
 if(!big)furnOpen(H,w-.6,d-.6,Math.min(fl,2),3,.25);H.done();return H}
/* ── Stadshus i skandinavisk stenstadsstil ──
   Bärande fasader, hjärtväggar kring trapphallen, bjälklag i paneler och trappor i två lopp. Allt är delar i samma bärighetsgraf,
   så ett skott genom en hjärtvägg kan fälla bjälklaget ovanför. Porten sitter i sida -z, gården ligger åt +z.
   n: fönsteraxlar per sida om trapphallen, fl: våningar, roof: 'sadel' | 'platt', shop: butiksfönster, balc: balkonger */
const PUTS={ockra:[.86,.62,.3],terra:[.74,.4,.27],gra:[.62,.63,.62],gul:[.9,.73,.44],rosa:[.8,.56,.46],vit:[.86,.84,.78],gron:[.52,.58,.47],tegel:[1,1,1],bla:[.5,.6,.68],rodt:[.56,.17,.11]},PLAT={svart:[.2,.2,.21],rod:[.46,.17,.12],koppar:[.38,.56,.48],gra:[.45,.47,.48]};
const CAX=2.7,HALL=1.4,LAD=[],HUS=[],KALL=[];/* källare som skyddsrum: {H, hx, ix, iz, y} */
const iKall=p=>KALL.some(k=>{const x=p.x-k.H.o.x,z=p.z-k.H.o.z;return Math.abs(x)<k.fx&&Math.abs(z)<k.fz&&p.y<k.y+2.9});
/* nl, nr: fönsteraxlar till vänster och höger om trapphallen (0 ger ett smalt hus), d: husdjup, fh: våningshöjd,
   roof: 'sadel' | 'platt' | 'mansard' | 'gavel' (gaveln mot gatan), win: 'sten' | 'gammal' | 'funkis', burs: burspråk, kupa: takkupor, list: gesims */
function cityHouse({x,z,yaw=0,n=3,nl=n,nr=n,fl=4,d=11,fh=3,mat='plaster',tint='ockra',plat='svart',roof='sadel',shop=0,balc=0,win:ws='sten',burs=0,kupa=0,list=0,stege=1}){
 if(ws==='funkis'&&hsh(x|0,z|0,55)<.5)ws='glas';if(!qi)fl=Math.min(fl,3);const FH=fh,t=.36,ti=.16,hb=k=>k?HALL+.06+k*CAX:HALL+t,hL=hb(nl),hR=hb(nr),w=hL+hR,hx=(hL-hR)/2,cs=Math.abs(Math.cos(yaw))>.5,fx=cs?w/2:d/2,fz=cs?d/2:w/2;
 let hi=-1e9,lo=1e9;for(let a=-1;a<=1.001;a+=.25)for(let b=-1;b<=1.001;b+=.25){const h=groundH(x+a*fx,z+b*fz);hi=Math.max(hi,h);lo=Math.min(lo,h)}
 const H=new Struct(x,z,yaw,hi-.02),F=hi-lo+.45,y0=.2,C=col(PUTS[tint]),C0=C.clone().multiplyScalar(.8),IN=col([.98,.95,.88]),W3=col([1,1,1]),RC=col(PLAT[plat]),ST=col([.86,.85,.83]),I={inn:true};H.awake=false;
 FOOT.push([x,z,fx,fz]);H.city=true;const iz=d/2-t,gr0=ws==='sten'&&mat!=='planks',GC=col([[1.5,1.47,1.42],[1.5,1.3,1.2],[1.25,1.28,1.34]][hsh(x|0,z|0,3)*3|0]),FK=col([[1,1,1],[1,1,1],[.96,.93,.84],[.42,.2,.15],[.3,.38,.33]][hsh(x|0,z|0,7)*5|0]),SM=col([.09,.1,.1]),A=(m,p,s,l,o)=>{const r=H.add(m,o&&o.pool||m,p,s,o);r.lvl=l;return r};
 const[WW,SB,WH]={sten:[1.25,.8,1.6],gammal:[1,.75,1.4],funkis:[1.9,.85,1.35],glas:[2.5,.4,Math.min(2.2,FH-.7)]}[ws];
 /* sockel: massiva block ner till lägsta marknivån */
 const kall=w>=12&&d>=10.5&&Math.abs(cs?Math.sin(yaw):Math.cos(yaw))<.01&&hsh(x|0,z|0,77)<.55,vind=(roof==='sadel'||roof==='mansard')&&d>=10;
 if(kall){/* källare: två meter tjocka grundmurar runt ett rum med pelare och betongvalv, trappa ner från hallen */
  const yb=Math.min(y0-F,y0-3.05),kx=w/2-2,kz=d/2-2,yk=y0-2.89,GR=(X,Z,sx,sz)=>A('concrete',V(X,(y0+yb)/2,Z),V(sx,y0-yb,sz),-1,{ground:true,hp:4,grid:true,pool:'granit',col:GC}),N=Math.max(3,Math.round(w/3.2));
  for(const e of[-1,1]){for(let i=0;i<N;i++)GR(-w/2+(i+.5)*w/N,e*(d/2-1),w/N,2);for(let j=0;j<3;j++)GR(e*(w/2-1),-kz+(j+.5)*kz*2/3,2,kz*2/3)}
  const KG=col([.62,.62,.6]),pl=(xa,xb,za,zb)=>{const a=Math.max(1,Math.round((xb-xa)/2.5)),b=Math.max(1,Math.round((zb-za)/2.4));for(let i=0;i<a;i++)for(let j=0;j<b;j++)A('concrete',V(xa+(i+.5)*(xb-xa)/a,y0-.1,za+(j+.5)*(zb-za)/b),V((xb-xa)/a,.2,(zb-za)/b),-1,{pool:'granit',col:KG,hp:2.4})};
  pl(-kx,hx-1.4,-kz,kz);pl(hx-.06,kx,-kz,kz);pl(hx-1.4,hx-.06,-kz,.9);for(let i=0;i<4;i++)for(let j=0;j<2;j++)A('concrete',V(-kx+(i+.5)*kx/2,yk-.08,(j-.5)*kz),V(kx/2,.16,kz),-1,{ground:true,pool:'granit',col:KG,hp:4,...I});
  const PX=[];for(let a=hx-1.75;a>-kx+.6;a-=2.7)PX.unshift(a);for(let a=hx+.3;a<kx-.6;a+=2.7)PX.push(a);for(const a of PX)for(const b of[-1.3,1.5])A('concrete',V(a,(yk+y0-.2)/2,b),V(.36,y0-.2-yk,.36),-1,{ground:true,pool:'granit',col:KG,hp:5,...I});
  for(let i=0;i<PX.length-1;i++){const g=PX[i+1]-PX[i]-.36;A('plaster',V((PX[i]+PX[i+1])/2,y0-.45,-1.3),V(g,.5,.36),-1,{pool:'valvP',shape:3,col:KG,...I})}
  for(let i=0;i<12;i++){const tp=y0-(i+1)*.223;A('concrete',V(hx-.73,(tp+yk)/2,.9+(i+.5)*.21),V(1.32,tp-yk,.21),-1,{ground:true,pool:'granit',col:ST,hp:3,...I})}
  for(const zz of[.95,2.15,3.35])A('metal',V(hx-.04,y0+.48,zz),V(.05,.96,.05),0,{hp:2,...I});A('metal',V(hx-.04,y0+.98,2.15),V(.05,.05,2.45),0,{hp:2,...I});
  /* gallerförråd längs ena kortsidan */
  if(hx-1.75-2.7>-kx+1)for(const b of[-2.1,0,2.1])A('metal',V(-kx+1.05,yk+1.1,b),V(2.1,2.2,.04),-1,{hp:3,pool:'smide',shape:3,col:col([.4,.42,.42]),...I});
  const zi=Math.ceil(z-fz+1),z9=Math.floor(z+fz-1),xi=Math.ceil(x-fx+1),x9=Math.floor(x+fx-1),yh=H.o.y+yk-.12;for(let i=xi;i<=x9;i++)for(let j=zi;j<=z9;j++){const a=gi(i+GH,j+GH);heights[a]=Math.min(heights[a],yh);base[a]=heights[a]}normals(xi+GH-1,x9+GH+1,zi+GH-1,z9+GH+1);smutsa(xi+GH-1,x9+GH+1,zi+GH-1,z9+GH+1);
  KALL.push({H,hx,kx,kz,fx:fx-1.9,fz:fz-1.9,y:H.o.y+yk,yl:yk})}
 else{const N=Math.max(2,Math.round(w/3.2)),K=4;for(let i=0;i<N;i++)for(let j=0;j<K;j++)A('concrete',V(-w/2+(i+.5)*w/N,(y0-F)/2,-d/2+(j+.5)*d/K),V(w/N,y0+F,d/K),-1,{ground:true,hp:3,grid:true,pool:'granit',col:GC})}
 /* fasad: a = läge längs väggen, e = -1 gata / +1 gård */
 const LJ=C.clone().lerp(W3,.55),qf=e=>new THREE.Quaternion().setFromAxisAngle(YAW,e>0?0:Math.PI);
 const fac=(e,s)=>{const y=y0+s*FH,zf=e*(d/2-t/2);let zc=zf;const c=s?C:C0,sten=gr0&&!s,P2=(a,yy,l,h)=>h<.03||l<.03?0:A(sten?'concrete':mat,V(a,yy,zc),V(l,h,t),s,sten?{pool:'granit',col:GC,fl:s,hp:.8}:{col:c,fl:s}),
  /* valv i överkant av en öppning */
  valv=(a,ytop,ww,h)=>A(sten?'concrete':'plaster',V(a,ytop-h/2,zc),V(ww,h,t+.02),s,{pool:sten?'valv':'valvP',col:sten?GC:c,shape:3});
  const win=(a,l,ww,sb,wh,va)=>{if(va)valv(a,y+sb+wh,ww,Math.min(.62,ww*.3));const sw=(l-ww)/2;P2(a,y+sb/2,l,sb);P2(a,y+(sb+wh+FH)/2,l,FH-sb-wh);P2(a-l/2+sw/2,y+sb+wh/2,sw,wh);P2(a+l/2-sw/2,y+sb+wh/2,sw,wh);
   if(hsh(a*7|0,s*5+e,x|0)<.12)return; // några fönster står öppna
   const f=H.add('white',va||sten||ws==='funkis'||ws==='glas'?'frameF':'frame',V(a,y+sb+wh/2,zc-e*.09),V(ww,wh,.13),{q:qf(e),col:FK,shape:3});f.lvl=s;A('glass',V(a,y+sb+wh/2,zc-e*.09),V(ww-.1,wh-.1,.025),s)};
  const open=(a,l,ww,wh)=>{const sw=(l-ww)/2;P2(a,y+(wh+FH)/2,l,FH-wh);P2(a-l/2+sw/2,y+wh/2,sw,wh);P2(a+l/2-sw/2,y+wh/2,sw,wh)};
  for(const sg of[-1,1]){const n=sg<0?nl:nr;if(!n)for(const k of[0,1])P2(hx+sg*(HALL+.06+.15),y+FH*(k+.5)/2,.3,FH/2);for(let i=0;i<n;i++){const a=hx+sg*(HALL+.06+(i+.5)*CAX);
   if(balc&&s&&e===(balc>1?1:-1)&&i===(n>>1)){open(a,CAX,1.1,2.3);A('glass',V(a,y+1.15,zc),V(1.08,2.26,.025),s);
    A('concrete',V(a,y-.09,e*(d/2+.6)),V(2.3,.18,1.24),s,{hp:1.6,pool:'granit',col:GC});A('metal',V(a,y+.55,e*(d/2+1.18)),V(2.3,1.05,.04),s,{hp:4,pool:'smide',shape:3,col:SM});for(const k of[-1,1])A('metal',V(a+k*1.13,y+.55,e*(d/2+.6)),V(1.16,1.05,.04),s,{hp:4,pool:'smide',shape:3,col:SM,q:new THREE.Quaternion().setFromAxisAngle(YAW,T)})}
   else if(burs&&s&&e<0&&i===n-1){/* burspråk: fasadfältet flyttas ut och får sidor, golv och tak */
    const l=2,o=.75,m=(CAX-l)/2;P2(a-CAX/2+m/2,y+FH/2,m,FH);P2(a+CAX/2-m/2,y+FH/2,m,FH);zc=zf+e*o;win(a,l,1.25,SB,WH);zc=zf;for(const k of[-1,1])A(mat,V(a+k*(l/2-.1),y+FH/2,zf+e*(o/2)),V(.2,FH,o-t+.06),s,{col:c});
    if(s===1)A('concrete',V(a,y-.08,zf+e*(o/2+.09)),V(l,.16,o+.36),s,{hp:2,col:ST});if(s===fl-1)A('corr',V(a,y+FH+.05,zf+e*(o/2+.1)),V(l+.2,.1,o+.4),s,{col:RC})}
   else if(shop&&!s&&e<0){win(a,CAX,2,.45,gr0?Math.min(2.25,FH-.75):1.95,gr0||ws==='gammal');if(shop>1)A('corr',V(a,y+2.62,e*(d/2+.5)),V(2.3,.05,1.05),s,{q:new THREE.Quaternion().setFromAxisAngle(V(1,0,0),e*.38),col:col([[.6,.16,.12],[.16,.34,.28],[.75,.6,.3]][(shop+i+(x&3))%3])})}
   else win(a,CAX,WW,SB,WH)}}
  const L=2*HALL+.12;if(e<0&&!s){const ph=Math.min(2.75,FH-.2);open(hx,L,1.4,ph);valv(hx,y+ph,1.4,.5)}else if(e<0)win(hx,L,Math.min(WW,1.25),SB,WH);else win(hx,L,.9,FH-1.15,.85);
  if((list||gr0)&&s>0&&e<0&&(s===1||list||s===fl-1))for(let i=0;i<4;i++)A('white',V(-w/2+(i+.5)*w/4,y,e*(d/2+(s===1?.1:.05))),V(w/4,s===1?.3:.16,s===1?.22:.12),s,{hp:2,pool:'list',q:qf(e),col:s===1&&gr0?GC:LJ});
  /* stuprör vid husknutarna */
  if(e<0)for(const k of[-1,1])A('metal',V(k*(w/2-.17),y+FH/2,e*(d/2+.09)),V(.12,FH,.12),s,{hp:.6,pool:'ror',q:qf(e),col:RC})};
 /* brandgavlar */
 const gab=(e,s)=>{const y=y0+s*FH,N=4,l=2*iz/N,xc=e*(w/2-t/2);for(let i=0;i<N;i++){const a=-iz+(i+.5)*l;for(const k of[0,1])A(gr0&&!s?'concrete':mat,V(xc,y+FH*(k+.5)/2,a),V(t,FH/2,l),s,gr0&&!s?{pool:'granit',col:GC,fl:s,hp:.8}:{col:s?C:C0,fl:s})}};
 const lifts=roof==='platt'||vind?fl:fl-1;
 for(let s=0;s<fl;s++){const y=y0+s*FH,wh=FH-.2,tk=roof==='platt'&&s===fl-1?{}:I;fac(-1,s);fac(1,s);gab(-1,s);gab(1,s);
  for(const e of[-1,1]){const ne=e<0?nl:nr;if(!ne)continue;const ix=hb(ne)-t,wx=hx+e*(HALL+ti/2),B=(za,zb,ya,yb)=>A('plaster',V(wx,y+(ya+yb)/2,(za+zb)/2),V(ti,yb-ya,zb-za),s,{col:IN,hp:1.8,light:.38,...I});
   B(-iz,-3.3,0,wh);B(-3.3,-2.2,2.15,wh);B(-2.2,0,0,wh);B(0,2.4,0,wh);B(2.4,iz,0,wh);
   /* tvärvägg med dörröppning mellan rum åt gatan och rum åt gården */
   const x0=HALL+ti,Lr=ix-x0,X=(a,b,ya,yb)=>A('plaster',V(hx+e*(x0+(a+b)/2),y+(ya+yb)/2,0),V(b-a,yb-ya,ti),s,{col:IN,hp:1.6,light:.38,...I});{const lk=k=>hsh(x*3|0,z*3|0,s*9+e+k),dc=[[.42,.3,.2],[.3,.36,.33],[.5,.12,.1],[.82,.79,.7]][lk(5)*4|0];dorr(H,wx,y,-3.27,-T,1.04,2.12,{lvl:s,inn:true,las:lk(1)<.38,col:col(dc)});dorr(H,hx+e*(x0+.53),y,0,e>0?0:Math.PI,1.04,2.12,{lvl:s,inn:true,las:lk(2)<.12,col:col([.88,.86,.8]),hp:1.4})}X(0,.5,0,wh);X(.5,1.6,2.15,wh);if(ne>1){const m=(1.6+Lr)/2;X(1.6,m,0,wh);X(m,Lr,0,wh)}else X(1.6,Lr,0,wh);
   /* bjälklag över rummen */
   const fw=(ix-HALL)/ne;for(let i=0;i<ne;i++)for(let j=0;j<4;j++)A('wood',V(hx+e*(HALL+(i+.5)*fw),y+FH-.1,-iz+(j+.5)*iz/2),V(fw,.2,iz/2),s+.5,{hp:1.6,...tk})}
  const z0=.9,hole=s<lifts;/* hallens bjälklag, öppet över trappan */
  for(const[a,b]of hole?[[-iz,-2.1],[-2.1,z0]]:[[-iz,-2.1],[-2.1,z0],[z0,3],[3,iz]])A('concrete',V(hx,y+FH-.1,(a+b)/2),V(2*HALL,.2,b-a),s+.5,{hp:1.4,col:ST,...tk});
  if(hole){const m=8,r=FH/2/m,tr=.29,zl=z0+m*tr;for(let i=0;i<m;i++){A('concrete',V(hx+.72,y+(i+.5)*r,z0+(i+.5)*tr),V(1.3,r+.02,tr+.05),s+.3,{hp:2.2,col:ST,...I});A('concrete',V(hx-.72,y+FH/2+(i+.5)*r,zl-(i+.5)*tr),V(1.3,r+.02,tr+.05),s+.3,{hp:2.2,col:ST,...I})}
   A('concrete',V(hx,y+FH/2-.1,(zl+iz)/2),V(2*HALL,.2,iz-zl),s+.3,{hp:2,col:ST,...I});
   if(s===lifts-1)A('metal',V(hx+.7,y+FH+.5,z0-.04),V(1.36,1,.05),s+1,{hp:3,col:col([.25,.26,.27])})}}
 /* port på glänt och yttertrappa ner till trottoaren */
 for(const k of[-1,1])dorr(H,hx+k*.69,y0,-iz-t*.4,k<0?0:Math.PI,.68,Math.min(2.72,FH-.23),{lvl:0,th:.07,las:hsh(x|0,z|0,91)<.25,col:col([.42,.34,.27]),pool:'port',hp:4});
 const wp=(a,b)=>V(a,0,b).applyQuaternion(H.yaw).add(H.o);let door=1.4;
 {const g=wp(hx,-d/2-.6),gd=hi-.02+y0-groundH(g.x,g.z)-.12,k=clamp(Math.ceil(gd/.19)-1,0,9);door+=k*.32;for(let i=1;i<=k;i++){const top=y0-i*.19;A('concrete',V(hx,(top-F-.3)/2,-d/2-.32*(i-.5)),V(2.1,top+F+.3,.33),-1,{ground:true,hp:2,col:ST})}}
 const top=y0+fl*FH;
 /* taklist */
 for(const e of[-1,1])for(let i=0;i<4;i++)if(roof==='gavel'||ws==='funkis'||ws==='glas')A('white',V(-w/2+(i+.5)*w/4,top-.14,e*(d/2+.09)),V(w/4,.28,.2),fl-1,{hp:3,pool:'list',q:qf(e),col:LJ});else A('white',V(-w/2+(i+.5)*w/4,top-.2,e*(d/2+.2)),V(w/4,.46,.42),fl-1,{hp:3,pool:'taklist',q:qf(e),col:LJ});
 if(roof==='platt'){for(const e of[-1,1]){const N=Math.round(w/2.8);for(let i=0;i<N;i++)A(mat,V(-w/2+(i+.5)*w/N,top+.45,e*(d/2-t/2)),V(w/N,.9,t),fl,{col:C});for(let j=0;j<4;j++)A(mat,V(e*(w/2-t/2),top+.45,-iz+(j+.5)*iz/2),V(t,.9,iz/2),fl,{col:C})}
  for(const e of[-1,1])if(e<0?nl:nr)A('corr',V(hx+e*(HALL+1.6),top+.55,1.2),V(1.6,1.1,1.2),fl,{hp:2,col:RC})}
 else{/* takprofil i segment från takfot till nock. W0 längs nocken, D0 tvärs den. 'gavel' vrider hela taket ett kvarts varv. */
  const sw=roof==='gavel',W0=sw?d:w,D0=sw?w:d,RQ=new THREE.Quaternion().setFromAxisAngle(YAW,sw?T:0),h2=D0/2,man=roof==='mansard',rise=man?2.3+h2*.72*.35:h2*(sw?1:.62),sl=rise/h2;
  const prof=v=>{v=Math.abs(v);return man?(v>h2*.72?2.3*(h2-v)/(h2*.28):2.3+(h2*.72-v)*.35):rise*(1-v/h2)},segs=man?[[h2+.2,-.15,h2*.72,2.3],[h2*.72+.1,2.27,0,rise]]:[[h2+.35,-.35*sl,0,rise]];
  const G=(m,pool,p,sz,l,o={})=>{o.off=p.clone();const r=H.add(m,pool,p.applyQuaternion(RQ),sz,{...o,q:o.q?RQ.clone().multiply(o.q):RQ});r.lvl=l;return r};
  const cut=man?[-h2,-h2*.86,-h2*.72,-h2*.36,0,h2*.36,h2*.72,h2*.86,h2]:[...Array(7)].map((_,i)=>-h2+i*D0/6);
  for(const e of[-1,1])for(let i=0;i<cut.length-1;i++){const a=cut[i],b=cut[i+1],l0=Math.min(prof(a),prof(b)),h0=Math.max(prof(a),prof(b)),X0=e*(W0/2-t/2);if(l0>.06)G(mat,mat,V(X0,top+l0/2,(a+b)/2),V(t,l0,b-a),fl,{col:C});G(mat,mat+'W',V(X0,top+(l0+h0)/2,(a+b)/2),V(t,h0-l0,b-a),fl,{col:C,shape:1,q:prof(b)>prof(a)?null:new THREE.Quaternion().setFromAxisAngle(YAW,Math.PI)})}
  const nk=Math.max(2,Math.round((W0+.3)/2.75)),lr=(W0+.3)/nk;for(const[va,ya,vb,yb]of segs){const L=Math.hypot(va-vb,yb-ya),th=Math.atan2(yb-ya,va-vb),ns=Math.max(1,Math.round(L/2.2)),ls=L/ns;for(const e of[-1,1])for(let i=0;i<nk;i++)for(let j=0;j<ns;j++){const u=(j+.5)/ns;/* takluckan över vindsstegen */if(vind&&!man&&e>0&&Math.abs(-W0/2-.15+(i+.5)*lr-hx-.9)<=lr/2&&j===Math.floor((va-.6)/(va-vb)*ns))continue;G('corr','corr',V(-W0/2-.15+(i+.5)*lr,top+lerp(ya,yb,u)+.08,e*lerp(va,vb,u)),V(lr,.1,ls),fl+1,{hp:1.4,col:RC,q:new THREE.Quaternion().setFromAxisAngle(V(1,0,0),e*th)})}}
  /* takstolar bär plåten mitt på huset */
  for(const a of sw?[-iz*.45,iz*.45]:[hx-HALL,hx+HALL,...(nl>1?[-w/2+CAX]:[]),...(nr>1?[w/2-CAX]:[])])G('wood','wood',V(a,top+rise/2,0),V(.2,rise,.2),fl,{hp:2});
  G('corr','corr',V(0,top+rise+.14,0),V(W0+.3,.08,vind?.95:.5),fl+1,{col:RC});if(vind&&!man){const y9=top+prof(.6)+.2,pc=H.add('metal','stege',V(hx+.9,(top+y9)/2,-.07),V(.5,y9-top,.5),{hp:2,col:col([.3,.31,.32]),inn:true});pc.lvl=fl;const c=V(hx+.9,0,.6).applyQuaternion(H.yaw).add(H.o);LAD.push({H,pcs:[pc],p:c,n:V(0,0,1).applyQuaternion(H.yaw),y0:H.o.y+top,y1:H.o.y+y9,ht:99})}
  {const a=sw?W0*.22:hx+(nr?1:-1)*(HALL+1.2),v=h2*.27;for(const b of w>13&&!sw?[a,2*hx-a]:[a]){G('brick','brick',V(b,top+prof(v)+.45,v),V(1,1.9,.7),fl+1,{hp:1.5});G('corr','corr',V(b,top+prof(v)+1.44,v),V(1.16,.08,.86),fl+1,{col:RC})}}
  /* takkupor mot gatan */
  if((kupa||man)&&!sw)for(const sg of[-1,1])for(let i=0;i<(sg<0?nl:nr);i+=2){const a=hx+sg*(HALL+.06+(i+.5)*CAX),v=-h2*(man?.86:.66),y=top+prof(v);G(mat,mat,V(a,y+.45,v+.35),V(1.4,1.5,1.3),fl+1,{col:C});G('corr','kupa',V(a,y+1.42,v+.25),V(1.66,.46,1.75),fl+1,{col:RC});G('white','frameF',V(a,y+.55,v-.33),V(.95,1.1,.07),fl+1,{shape:3,q:qf(-1),col:FK});G('glass','glass',V(a,y+.55,v-.325),V(.85,1,.03),fl+1)}}
 /* hörntorn med spetsigt koppartak, och tinnar på tegelhus med platt tak */
 if(roof!=='platt'&&roof!=='gavel'&&w>10&&hsh(x|0,z|0,81)<.42){const k=hsh(x|0,z|0,82)<.5?-1:1,X=k*(w/2-1.45),Zt=-(d/2-1.45),h=3.1,tb=.3,s=2.9;for(const e of[-1,1]){A(mat,V(X+e*(s-tb)/2,top+h/2,Zt),V(tb,h,s),fl,{col:C});for(const u of[-1,1])A(mat,V(X+u*.98,top+h/2,Zt+e*(s-tb)/2),V(.94-tb/2,h,tb),fl,{col:C});A(mat,V(X,top+.45,Zt+e*(s-tb)/2),V(1.1,.9,tb),fl,{col:C});A(mat,V(X,top+h-.25,Zt+e*(s-tb)/2),V(1.1,.5,tb),fl,{col:C})}
  H.add('white','frameF',V(X,top+1.75,Zt-(s-tb)/2),V(1.1,1.7,.1),{q:qf(-1),col:FK,shape:3}).lvl=fl;A('glass',V(X,top+1.75,Zt-(s-tb)/2),V(1,1.6,.025),fl);A('white',V(X,top+h+.08,Zt),V(s+.5,.16,s+.5),fl,{hp:3,pool:'white',col:LJ});A('roof',V(X,top+h+.16+1.9,Zt),V(s+.3,3.8,s+.3),fl+1,{pool:'roofP',shape:2,hp:3,col:col([.5,.78,.66])})}
 if(roof==='platt'&&mat==='brick')for(let i=0,n=Math.round(w/1.3);i<n;i++)A(mat,V(-w/2+(i+.5)*w/n,top+1.2,-(d/2-t/2)),V(.66,.6,t),fl,{col:C});
 /* brandstege på gårdssidan, från marken till en meter över takfoten */
 if(stege){const sx=hx+(nr?1:-1)*1.32,g=wp(sx,d/2+.9),gl=groundH(g.x,g.z)-H.o.y,ht=top+1-gl,N=Math.round(ht/FH),pcs=[];for(let i=0;i<N;i++)pcs.push(H.add('metal','stege',V(sx,gl+(i+.5)*ht/N,d/2+.26),V(.5,ht/N,.5),{hp:2,col:col([.3,.31,.32])}));pcs.forEach((p,i)=>p.lvl=clamp(Math.floor((p.lp.y-y0)/FH),0,fl-1));
  LAD.push({H,pcs,p:wp(sx,d/2+.93),n:V(0,0,1).applyQuaternion(H.yaw),y0:H.o.y+gl,y1:H.o.y+top+(roof==='platt'?.95:.15),ht:ht/N})}
 H.done();H.N={hx,nl,nr,d,iz,fl,FH,y0,lifts,roof,door,w,shop};furnCity(H);if(kall){const K=KALL[KALL.length-1],y=K.yl+.005,h=i=>hsh(x|0,z|0,300+i);for(let i=0;i<3;i++)H.furn.push(['lador',V(-K.kx+.7+h(i)*1.1,y,-K.kz+.7+i*2.1),h(i+5)*3]);H.furn.push(['hylla',V(K.kx-.25,y,-1.9),-T],['hylla',V(K.kx-.25,y,-.7),-T],['sang',V(K.kx-1.2,y,K.kz-1.2),0],['lador',V(K.kx-.8,y,-K.kz+.7),.4],['stol',V(hx+1.4,y,-K.kz+.6),0])}HUS.push(H);H.core=[V(0,(y0+top)/2,0).add(H.o),V(Math.max(.5,w-2*t-2.6),top-y0-.3,d-2*t-2.7)];H.mk=PO.mork.add(H.core[0],H.yaw,H.core[1],V(),W3);H.prox=null;prox(H);return H}
/* ── Sovande byggnader ──
   Fysikstegets kostnad växer med antalet kolliderare. Byggnader långt från spelaren sover därför med ett enda triangelnät (kind 'hus')
   som har samma form som delarna, hål och fönster inräknade. Inredningen ritas bara i vakna eller skadade hus. */
const BOXT=[0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3],WEDT=[0,2,1,3,4,5,0,1,4,0,4,3,1,2,5,1,5,4,2,0,3,2,3,5],PYRT=[0,1,2,0,2,3,0,4,1,1,4,2,2,4,3,3,4,0];
function prox(H){const v=[],ix=[];for(const p of H.p){if(!p.alive||p.mat==='glass'||p.dorr)continue;const b=v.length/3,s=p.size;let a,tr=BOXT;if(p.shape===1){a=wedgePts(s);tr=WEDT}else if(p.shape===2){a=pyrPts(s);tr=PYRT}else{const hy=p.shape===3?.035:s.y/2;a=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])a.push(x*s.x/2,y*hy,z*s.z/2)}
  for(let i=0;i<a.length;i+=3){tP.set(a[i],a[i+1],a[i+2]).applyQuaternion(p.q).add(p.pos);v.push(tP.x,tP.y,tP.z)}for(const i of tr)ix.push(b+i)}
 if(!ix.length)return;H.prox=world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(v),new Uint32Array(ix)).setFriction(.8));H.ph=H.prox.handle;colMap.set(H.ph,{kind:'hus',mat:H.p[0].mat==='sand'?'sand':'plaster',H})}
/* Bytet sprids över flera fysiksteg (jobb), utom när något träffar huset: då väcks det direkt */
let jobb=null;const JN=90;
function stepJobb(){const J=jobb,H=J.H;if(H.awake!==J.aw){jobb=null;return}let n=0;while(J.i<H.p.length&&n<JN){const p=H.p[J.i++];if(J.on){if(p.alive&&!p.c){pieceCol(p);n++}}else if(p.c){colMap.delete(p.c.handle);world.removeCollider(p.c,false);p.c=null;n++}}if(J.i>=H.p.length){jobb=null;if(J.on)wake(H,true)}}
function wake(H,on,mjuk){if(H.awake===on)return;H.awake=on;if(on){if(H.prox){world.removeCollider(H.prox,true);colMap.delete(H.ph);H.prox=null}for(const p of H.p)if(p.alive){if(!p.c)pieceCol(p);if(p.inn&&p.id<0)p.id=p.pool.add(p.pos,p.q,p.size,p.off||p.lp,p.col)}if(H.mk>=0){PO.mork.del(H.mk);H.mk=-1}}
 else{if(!mjuk)for(const p of H.p)if(p.c){colMap.delete(p.c.handle);world.removeCollider(p.c,false);p.c=null}if(H.core&&!H.hit){for(const p of H.p)if(p.inn&&p.id>=0){p.pool.del(p.id);p.id=-1}H.mk=PO.mork.add(H.core[0],H.yaw,H.core[1],V(),tC.setRGB(1,1,1))}prox(H)}}
let wkT=0;function stepWake(all){if(all)jobb=null;else if(jobb){stepJobb();return}if(now<wkT&&!all)return;wkT=now+.1;let b=null,bd=15,sl=null;for(const H of structs){if(H.still||H.p.length<14)continue;const D=Math.hypot(H.c.x-P.pos.x,H.c.z-P.pos.z)-H.r;/* ett skadat hus långt bort får vila snart igen: varje vaken byggdel kostar tid i varje steg */if(H.touch){H.touch=false;H.keep=now+(D>24?4:15)}if(!H.awake){if(all&&D<15)wake(H,true);else if(D<bd){b=H;bd=D}}else if(D>24&&!H.dirty&&now>(H.keep||0)){if(all)wake(H,false);else if(!sl||H.p.length>sl.p.length)sl=H}}if(b)jobb={H:b,on:true,aw:false,i:0};else if(sl){wake(sl,false,true);jobb={H:sl,on:false,aw:false,i:0}}}
/* delen som ligger vid punkten p på en sovande byggnad */
function pieceAt(H,p){const l=p.clone().sub(H.o).applyQuaternion(tQ.copy(H.yaw).invert());return H.p.find(k=>k.alive&&Math.abs(k.lp.x-l.x)<k.e.x+.03&&Math.abs(k.lp.y-l.y)<k.e.y+.03&&Math.abs(k.lp.z-l.z)<k.e.z+.03)}
function blockPile(x,z,list,yaw=0,y=groundH(x,z)){const H=new Struct(x,z,yaw,y);for(const[m,p,s,g,o]of list)H.add(m,m,p,s,{ground:g,...o}).lvl=0;H.done();return H}


/* Klara kyrka i rött tegel */
house({x:-38,z:-34,w:16,d:10,fl:2,mat:'brick',tint:'tegel',yaw:0,pitch:1.05,big:1,seedDoor:0});
house({x:-26.4,z:-34,w:6,d:6,fl:5,mat:'brick',tint:'tegel',roof:'spire',seedDoor:1});
/* glasobelisken på Sergels torg */
{const L=[];for(let k=0;k<2;k++)L.push(['concrete',V(0,.2+k*.35,0),V(4-k*1.2,.38,4-k*1.2),k===0]);for(let k=0;k<7;k++){L.push(['metal',V(0,1.35+k*1.2,0),V(.22,1.2,.22),0,{hp:2,col:col([.7,.74,.78])}]);for(const[a,b]of[[.4,0],[-.4,0],[0,.4],[0,-.4]])L.push(['glass',V(a,1.35+k*1.2,b),a?V(.1,1.16,.9):V(.7,1.16,.1),0])}blockPile(-15.5,-12.5,L)}
/* Tunnelbanenedgångar: betongväggar runt sänkan, tjockt tak över rummet */
for(const[x,z,yaw]of TBANA){const y=landH(x,z),H=new Struct(x,z,yaw,y),bl=col([.42,.55,.72]),gr=col([.8,.8,.78]),A=(p,s,o={})=>H.add('concrete','concrete',p,s,{hp:4,col:gr,...o}).lvl=0;H.still=true;
 {const c=Math.abs(Math.cos(yaw))>.5;FOOT.push([x,z,c?3.3:4.9,c?4.9:3.3])}
 for(const e of[-1,1]){for(let i=0;i<3;i++)A(V(e*2.45,-.45,.3+i*1.6),V(.9,3.4,1.6),{ground:true,col:bl});for(let i=0;i<2;i++)A(V(e*2.45,-.6,-3.6+i*2),V(.9,2.9,2),{ground:true});for(let i=0;i<5;i++)A(V(e*3.1,-.3,-3.6+i*2),V(.5,.9,2),{ground:true})}
 for(let i=0;i<3;i++)A(V((i-1)*1.95,-.45,4.6),V(1.95,3.4,1),{ground:true,col:bl});for(let i=0;i<3;i++)A(V(0,1.55,.1+i*1.65),V(5.8,.55,1.65),{hp:6});A(V(0,2.05,-.62),V(5.8,.75,.2),{hp:2,col:col([.2,.34,.62])});H.done()}
/* Rådhuset på Kungsholmen: rött tegel, koppartak och torn. Stadshuset står i 13-zz-landmarken */
cityHouse({x:-69,z:46,yaw:T,nl:2,nr:2,fl:3,d:10,mat:'brick',tint:'tegel',plat:'koppar',roof:'sadel',win:'sten',list:1,fh:3.4});
{const x=-68,z=57.2,H=new Struct(x,z,0,groundH(x,z)-.05),te=col([1,.94,.92]),ko=col([.38,.56,.48]),gu=col([1,.74,.16]),A=(m,p,s,o)=>H.add(m,m,p,s,o),w=2.5,fh=3;FOOT.push([x,z,2.8,2.8]);
 for(let i=0;i<4;i++)A('concrete',V((i%2-.5)*2.6,.15,((i>>1)-.5)*2.6),V(2.6,.3,2.6),{ground:true,hp:3}).lvl=-1;
 for(let s=0;s<6;s++){const y=.3+s*fh+fh/2;for(const e of[-1,1])for(const k of[-1,1]){if(!(s===0&&e<0&&k>0))A('brick',V(k*w/2,y,e*(w-.2)),V(w,fh,.4),{fl:s,hp:1.8,col:te}).lvl=s;A('brick',V(e*(w-.2),y,k*(w-.4)/2),V(.4,fh,w-.4),{fl:s,hp:1.8,col:te}).lvl=s}for(const k of[-1,1])A('wood',V(k*1.05,.3+(s+1)*fh-.1,0),V(2.1,.2,4.2)).lvl=s+.5}
 const t=.3+6*fh;A('concrete',V(0,t+.12,0),V(5.6,.24,5.6),{hp:2}).lvl=6;for(const a of[-1,1])for(const b of[-1,1])A('metal',V(a*1.7,t+1.44,b*1.7),V(.4,2.4,.4),{hp:2,fl:6,col:ko}).lvl=6;A('metal',V(0,t+2.8,0),V(4.4,.3,4.4),{hp:2,col:ko}).lvl=7;A('metal',V(0,t+3.7,0),V(1.6,1.5,1.6),{hp:2,col:ko}).lvl=7;A('metal',V(0,t+5.2,0),V(.24,1.6,.24),{hp:2,col:gu}).lvl=7;
 A('metal',V(0,t+6.15,0),V(.5,.5,.5),{col:gu}).lvl=7;H.done()}
/* Katarinahissen vid Slussen: gallertorn, gångbro och utsiktsplan söder om strömmen */
{const x=11,z=84,H=new Struct(x,z,0,groundH(x,z)-.05),st=col([.34,.42,.4]),A=(p,s,o={})=>H.add('metal','metal',p,s,{hp:1.8,col:st,...o});for(const c of[0,8]){for(let k=0;k<4;k++){const y=k*3.2+1.6;for(const a of[-1,1])for(const b of[-1,1])A(V(a*1.1,y,c+b*1.1),V(.28,3.2,.28),{ground:!k,fl:k}).lvl=k;for(const e of[-1,1]){A(V(0,y+1.5,c+e*1.1),V(2.2,.18,.18)).lvl=k;A(V(e*1.1,y+1.5,c),V(.18,.18,2.2)).lvl=k}}}
 for(let i=0;i<5;i++)A(V(0,12.95,-1.4+i*2.6),V(3,.22,2.6)).lvl=4;for(const e of[-1,1])for(let i=0;i<5;i++)A(V(e*1.45,13.55,-1.4+i*2.6),V(.06,1,2.55)).lvl=4;A(V(0,15,0),V(2.4,.2,2.6)).lvl=5;for(const a of[-1,1])for(const b of[-1,1])A(V(a*1.05,14,b*1.1),V(.14,1.9,.14)).lvl=4;H.done()}

/* kvarteren: [x, z, vridning, axlar, våningar, material, puts, plåt, tak, butik, balkonger]. Porten vetter mot gatan. */
const HP2=Math.PI;
[[17,-43.6,0,3,4,'plaster','ockra','svart','sadel',1,0],[39.6,-43.6,0,3,5,'plaster','terra','rod','sadel',0,2],[17,-12.6,HP2,3,3,'brick','tegel','koppar','sadel',1,0],[39.6,-12.6,HP2,3,4,'plaster','gul','svart','sadel',0,1],
 [12.2,16.7,T,3,4,'plaster','gra','svart','platt',0,1],[12.2,39.4,T,3,3,'plaster','terra','rod','sadel',1,0],[43.8,16.7,-T,3,4,'brick','tegel','svart','platt',0,2],[43.8,39.4,-T,3,4,'plaster','rosa','koppar','sadel',1,0],
 [-39.6,12.4,0,3,4,'plaster','gul','rod','sadel',0,1],[-17,12.4,0,3,5,'plaster','ockra','koppar','sadel',1,0],[-39.6,43.6,HP2,3,3,'plaster','vit','svart','sadel',1,0],[-17,43.6,HP2,3,4,'brick','tegel','svart','sadel',0,2],
 [-13.6,-43.8,0,2,4,'plaster','terra','svart','sadel',1,0],
 [18.5,-71.5,HP2,2,3,'plaster','gra','svart','sadel',0,1],[42,-71.5,HP2,2,4,'plaster','gul','rod','sadel',1,0],[-33,-71.5,HP2,2,3,'brick','tegel','svart','platt',0,0],
 [71.5,-28,T,2,3,'plaster','vit','rod','sadel',0,0],[71.5,24,T,2,4,'plaster','ockra','svart','sadel',0,1],[-71.5,-20,-T,2,3,'plaster','terra','koppar','sadel',0,0],[-71.5,30,-T,2,3,'plaster','gra','rod','platt',0,1]
].forEach(([x,z,yaw,n,fl,mat,tint,plat,roof,shop,balc],i)=>{if(qi||i<13)cityHouse({x,z,yaw,n,fl:fl+(qi&&i<12?1:0),mat,tint,plat,shop:shop*(1+i%2),balc,roof:roof==='sadel'&&i%4===1?'mansard':roof,fh:[3,3.3,3,3.15][i%4],win:['sten','sten','funkis'][roof==='platt'?2:i%2],burs:!balc&&i%3===0?1:0,kupa:i%2,list:i%3?1:0})});
/* ── Nya stadsdelar ──
   rad() ställer hus vägg i vägg längs x eller z. En siffra i listan hoppar till det läget och lämnar en tvärgränd, som måste rymma minst en
   hel 2 m-ruta mellan udda kvartsmetrar för att soldaterna ska hitta igenom. Hus: [nl, nr, våningar, material, puts, plåt, tak, extra]. */
function rad(ax,c,from,yaw,d,L){let u=from;for(const h of L){if(typeof h==='number'){u=h;continue}const[nl,nr,fl,mat,tint,plat,roof,o]=h,b=k=>k?HALL+.06+k*CAX:HALL+.36,w=b(nl)+b(nr);cityHouse({x:ax==='z'?c:u+w/2,z:ax==='z'?u+w/2:c,yaw,nl,nr,fl,d,mat,tint,plat,roof,...o});u+=w+.06}}
/* Gamla stan i väster: smala gränder, 2,5 m som trängst, och ett litet torg */
{const G={win:'gammal',fh:2.8};
 rad('z',-118.85,8.25,-T,9.2,[[1,1,3,'plaster','ockra','rod','sadel',{...G,kupa:1}],[0,1,4,'plaster','terra','svart','gavel',G],[1,2,3,'plaster','gul','rod','mansard',{...G,kupa:1}],36.25,[1,1,2,'brick','tegel','svart','gavel',G],[1,0,3,'plaster','rosa','koppar','gavel',G],[0,2,4,'plaster','gra','svart','sadel',{...G,balc:2}]]);
 if(qi)rad('z',-107,8.25,T,9.5,[[1,2,3,'plaster','vit','rod','sadel',{...G,shop:2}],22.25,[1,1,4,'plaster','terra','koppar','mansard',{...G,burs:1}],[2,2,3,'plaster','ockra','svart','sadel',{...G,kupa:1,list:1}],[0,1,2,'plaster','rodt','svart','gavel',G],52.25,[1,0,3,'plaster','gul','rod','gavel',G]]);
 rad('z',-95,8.25,-T,9.5,[[1,1,3,'plaster','rosa','svart','gavel',{...G,shop:2}],[0,2,4,'plaster','gul','koppar','mansard',{...G,burs:1}],28.25,[1,0,3,'plaster','gron','rod','gavel',G],[1,2,4,'brick','tegel','koppar','sadel',{...G,shop:1,kupa:1}],48.25,[1,2,3,'plaster','bla','svart','sadel',{...G,kupa:1}]]);
 rad('z',-81.25,8.25,T,8.9,[[2,1,4,'plaster','ockra','svart','mansard',{...G,shop:2,list:1}],38.25,[1,1,3,'plaster','vit','rod','gavel',{...G,shop:2}],[1,2,2,'plaster','rodt','svart','sadel',G]])}
/* Söder om strömmen: trähus och låga stenhus */
if(qi){const G={win:'gammal',fh:2.8};
 rad('x',93,-123.75,HP2,9.4,[[1,2,2,'plaster','rodt','svart','sadel',{...G,kupa:1}],[1,1,3,'plaster','gul','rod','gavel',G],-101.75,[2,2,3,'plaster','gra','svart','mansard',{...G,list:1}],[0,1,2,'plaster','gron','svart','gavel',G],-79.75,[1,1,2,'plaster','ockra','rod','gavel',{...G,shop:2}],[1,0,3,'plaster','vit','svart','gavel',G]]);
 rad('x',107,-123.75,0,9.5,[[0,2,3,'plaster','rosa','svart','sadel',{...G,shop:2}],[1,2,2,'plaster','rodt','rod','sadel',G],-101.75,[1,1,4,'brick','tegel','svart','platt',{win:'funkis',balc:1}],[1,2,3,'plaster','terra','koppar','sadel',{...G,burs:1}],-79.75,[2,1,3,'plaster','ockra','svart','mansard',{...G,kupa:1}]]);
 rad('x',119,-123.75,HP2,9.4,[[1,1,2,'plaster','gul','svart','gavel',G],[1,1,2,'plaster','rodt','rod','gavel',G],-103.75,[1,1,2,'plaster','vit','svart','gavel',G],-93.75,[1,2,2,'plaster','rodt','svart','sadel',{...G,balc:2}],-79.75,[1,1,2,'plaster','bla','rod','gavel',G],[0,1,2,'plaster','rodt','svart','gavel',G]])}
/* Norrort: lamellhus och ett punkthus i funkis */
if(qi)[[-46,-145.5,0,2,2,4,'vit'],[-26,-145.5,0,2,3,4,'gul'],[-46,-165,0,2,2,4,'gron'],[-24,-164,T,1,1,7,'gra'],[-47,-181,HP2,2,2,3,'rosa'],[-26,-181,HP2,3,2,3,'ockra']].forEach(([x,z,yaw,nl,nr,fl,tint],i)=>cityHouse({x,z,yaw,nl,nr,fl,d:10+i%2,tint,mat:i===3?'brick':'plaster',plat:'svart',roof:i%3===1?'sadel':'platt',win:'funkis',fh:2.8,balc:1+i%2}));
/* Öster: tunga kvarter med en trång bakgata */
if(qi){const o={win:'sten',fh:3.2};
 rad('z',143.8,-111.75,T,11,[[2,2,4,'plaster','terra','svart','mansard',{...o,list:1,shop:1}],[2,1,5,'brick','tegel','koppar','sadel',{...o,balc:1}],-83.75,[3,2,4,'plaster','gul','rod','sadel',{...o,shop:2,kupa:1}],[1,1,5,'plaster','gra','svart','platt',{win:'funkis',fh:2.9,balc:1}],-57.75,[2,3,4,'plaster','ockra','koppar','mansard',{...o,burs:1,list:1}],-39.75,[2,2,3,'plaster','rosa','svart','sadel',{...o,kupa:1}],[1,1,4,'brick','tegel','rod','gavel',o]]);
 rad('z',157.2,-111.75,-T,9.9,[[1,2,3,'brick','tegel','svart','platt',o],[2,2,4,'plaster','vit','rod','sadel',o],-83.75,[2,1,3,'plaster','gron','svart','sadel',{...o,balc:1}],-67.75,[2,2,5,'plaster','bla','svart','platt',{win:'funkis',fh:2.9,balc:2}],-51.75,[1,1,3,'plaster','terra','rod','gavel',o],[1,2,3,'brick','tegel','svart','sadel',{...o,kupa:1}]]);
 cityHouse({x:176,z:-90,yaw:T,nl:3,nr:2,fl:3,d:11,tint:'gra',plat:'svart',roof:'platt',win:'funkis',balc:1});cityHouse({x:177,z:-58,yaw:T,nl:1,nr:1,fl:7,d:12,mat:'brick',tint:'tegel',plat:'svart',roof:'platt',win:'funkis',fh:2.8,balc:1});cityHouse({x:176,z:-32,yaw:T,nl:2,nr:2,fl:3,d:11,tint:'ockra',plat:'rod',roof:'sadel',win:'funkis',balc:1})}
await new Promise(r=>setTimeout(r));
/* trottoarplattor som följer gatans lutning */
{const W=new Struct(0,0),w=2.5,up=V(0,1,0);W.flat=W.still=true;const add=(x,z,a,b)=>{const nx=landH(x-.8,z)-landH(x+.8,z),nz=landH(x,z-.8)-landH(x,z+.8);W.add('paving','paving',V(x,landH(x,z)+.05,z),V(a+.02,.14,b+.02),{ground:true,q:new THREE.Quaternion().setFromUnitVectors(up,V(nx,1.6,nz).normalize())}).lvl=0};
 for(const bx of[-28,28])for(const bz of[-28,28]){const L=48,n=16,s=L/n;for(const e of[-1,1]){for(let i=0;i<n;i++)add(bx-L/2+(i+.5)*s,bz+e*(24-w/2),s,w);const m=14,k=(L-2*w)/m;for(let i=0;i<m;i++)add(bx+e*(24-w/2),bz-L/2+w+(i+.5)*k,w,k)}}
 /* yttre trottoarer, bredare som kajpromenad i söder */
 for(const e of[-1,1])for(let i=0;i<19;i++){const u=e*(5.5+i*3);if(Math.abs(u)>62)continue;add(u,-61.25,3,w);add(-61.25,u,w,3);add(61.25,u,w,3);add(u,62,3,4)}
 W.c=V();W.r=100}
/* Kajen: granitblock ner i vattnet med krönsten, avbrott för broar och båtramper */
{const K=new Struct(0,0),g=col([1.35,1.3,1.26]);K.flat=K.still=true;const A=(p,s,hp=3,m='concrete')=>K.add(m,m==='concrete'?'granit':m,p,s,{ground:true,hp,col:g}).lvl=0,SMI=col([.09,.1,.1]);
 for(const e of[-1,1])for(let i=-22;i<22;i++){const x=(i+.5)*3,z=71+e*6.45;if(Math.abs(x)<6.6||slip(x-1.4)||slip(x)||slip(x+1.4))continue;A(V(x,-2.35,z),V(3,4.5,1.1));A(V(x,.02,z),V(2.98,.3,1.24));if(i%3===0)K.add('metal','poll',V(x,.45,z),V(.42,.62,.42),{ground:true,hp:3,col:SMI}).lvl=0;
  /* kajräcke i järn mellan pollarna */else for(const k of[-1,1])K.add('metal','smide',V(x+k*.74,.62,z-e*.1),V(1.48,.92,.05),{ground:true,hp:1.2,shape:3,col:SMI}).lvl=0}
 /* broar: vägbank med murade sidor, valv som mörk öppning och bröstvärn */
 const arch=new THREE.CircleGeometry(2.5,28,0,Math.PI),am=new THREE.MeshBasicMaterial({color:0x050605}),ring=uvNoll(mergeGeometries([...Array(15)].map((_,i)=>{const a=(i+.5)/15*Math.PI,k=i===7?1.35:1;return new THREE.BoxGeometry(.62*k,.52,.34).rotateZ(a).translate(Math.cos(a)*(2.75+(k-1)*.3),Math.sin(a)*(2.75+(k-1)*.3),0).toNonIndexed()}))),rm=new THREE.MeshStandardMaterial({...TX.berg,color:0xd9d2ca});puv(ring,.33);
 for(const bx of[-130,0,130]){const zc=chanZ(bx),hw=chanW(bx)+(bx?3:.5),N=Math.ceil(hw*2/3),l=hw*2/N,y=landH(bx,zc);for(const e of[-1,1]){for(let i=0;i<N;i++){const z=zc-hw+(i+.5)*l;A(V(bx+e*5.25,y-2.4,z),V(.9,4.8,l));A(V(bx+e*5.3,y+.5,z),V(.4,1,l-.03),2);A(V(bx+e*5.3,y+1.04,z),V(.56,.1,l),2)}
   const m=new THREE.Mesh(arch,am);m.position.set(bx+e*5.72,WATER-.6,zc);m.rotation.y=e*T;m.scale.y=.82;scene.add(m);const rg=new THREE.Mesh(ring,rm);rg.position.copy(m.position);rg.rotation.y=m.rotation.y;rg.scale.y=.82;rg.castShadow=rg.receiveShadow=true;scene.add(rg);
   /* järnräcke och lyktor på den mittersta bron, stålbågar med hängstag på de yttre */
   if(bx){const B=new Struct(bx+e*5.3,zc,0,y+1.05),n=12,L=hw*2-1,st=col([.24,.36,.31]),Y=k=>.1+4.6*(1-(k*2/n-1)**2);for(let k=0;k<n;k++){const a=Y(k),b=Y(k+1),dz=L/n;B.add('metal','metal',V(0,(a+b)/2,-L/2+(k+.5)*dz),V(.42,.46,Math.hypot(dz,b-a)+.12),{hp:3,ground:k===0||k===n-1,col:st,q:new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.atan2(b-a,dz))}).lvl=0;if(k)B.add('metal','metal',V(0,a/2,-L/2+k*dz),V(.12,a,.12),{hp:1.5,ground:true,col:st}).lvl=0}B.done()}}}
 K.c=V();K.r=200}
/* trädgårdsmurar */
for(const[x,z,n,yaw]of[[28,-28,5,0],[28,-24.5,3,T],[-28,28,4,T],[28,30,4,0],[-45,-14,5,0]]){const L=[];for(let i=0;i<n;i++){const a=(i-n/2+.5)*1.8,g=groundH(x+a*Math.cos(yaw),z-a*Math.sin(yaw))-groundH(x,z)-.12;for(let j=0;j<2;j++)L.push(['brick',V(a,.32+j*.62+g,0),V(1.8,.62,.32),j===0]);L.push(['concrete',V(a,1.29+g,0),V(1.8,.1,.46),0])}blockPile(x,z,L,yaw)}
/* torgkiosk */
{const c=col([.3,.42,.36]),L=[];for(const[a,b,w,d]of[[-1.4,0,.12,2.2],[1.4,0,.12,2.2],[0,-1.05,2.7,.12]])L.push(['plaster',V(a,1.2,b),V(w,2.4,d),1,{col:c}]);L.push(['plaster',V(0,.5,1.05),V(2.7,1,.12),1,{col:c}],['wood',V(0,1.05,1.15),V(2.7,.08,.5),0],['metal',V(0,2.45,.2),V(3.3,.12,3),0,{col:col([.5,.12,.1])}]);blockPile(-13,-30,L,-T,groundH(-13,-30)-.04)}
await new Promise(r=>setTimeout(r));

