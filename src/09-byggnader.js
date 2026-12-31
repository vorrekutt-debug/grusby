/* ───────────── Byggnader: delar + bärighetsgraf ───────────── */
const HP={plaster:120,brick:160,planks:75,roof:60,wood:70,concrete:260,paving:200,metal:200,white:30,glass:1,sand:85,corr:55};
const YAW=new THREE.Vector3(0,1,0);
function gridAdd(p,d){const g=p.gr;if(!g)return;for(let i=g[0];i<=g[1];i++)for(let j=g[2];j<=g[3];j++)gridB[i*200+j]+=d}
function pieceCol(p){p.c=world.createCollider(shapeDesc(p).setTranslation(p.pos.x,p.pos.y,p.pos.z).setRotation(p.q).setFriction(.8));colMap.set(p.c.handle,p)}
class Struct{
 constructor(x,z,yaw=0,y=0){this.o=V(x,y,z);this.yaw=new THREE.Quaternion().setFromAxisAngle(YAW,yaw);this.p=[];this.dirty=false;this.st=[];structs.push(this)}
 add(mat,pool,p,s,o={}){const pc={kind:'piece',s:this,mat,pool:PO[pool],lp:p,size:s,q:o.q?this.yaw.clone().multiply(o.q):this.yaw,pos:p.clone().applyQuaternion(this.yaw).add(this.o),col:o.col||new THREE.Color(1,1,1),hp:HP[mat]*(o.hp||1)*clamp(s.x*s.y*s.z/.7,.35,1.6),ground:!!o.ground,shape:o.shape||0,fl:o.fl??-1,light:o.light||1,links:[],alive:true};
  const e=V(s.x/2,s.y/2,s.z/2);if(o.q){const m=new THREE.Matrix4().makeRotationFromQuaternion(o.q).elements;e.set(Math.abs(m[0])*s.x/2+Math.abs(m[4])*s.y/2+Math.abs(m[8])*s.z/2,Math.abs(m[1])*s.x/2+Math.abs(m[5])*s.y/2+Math.abs(m[9])*s.z/2,Math.abs(m[2])*s.x/2+Math.abs(m[6])*s.y/2+Math.abs(m[10])*s.z/2)}pc.e=e;
  pc.id=pc.pool.add(pc.pos,pc.q,s,p,pc.col);
  pieceCol(pc);this.p.push(pc);const yb=pc.lp.y-e.y,yt=pc.lp.y+e.y;if(o.grid||yb<1.2&&yt>.62){const c=Math.abs(1-2*(this.yaw.y**2)),sn=Math.abs(2*this.yaw.w*this.yaw.y),ex=e.x*c+e.z*sn+.25,ez=e.x*sn+e.z*c+.25;pc.gr=[gc(pc.pos.x-ex),gc(pc.pos.x+ex),gc(pc.pos.z-ez),gc(pc.pos.z+ez)];gridAdd(pc,1)}return pc}
 done(){const P=this.p,E=.07;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(Math.abs(a.lp.x-b.lp.x)<a.e.x+b.e.x+E&&Math.abs(a.lp.y-b.lp.y)<a.e.y+b.e.y+E&&Math.abs(a.lp.z-b.lp.z)<a.e.z+b.e.z+E){a.links.push(b);b.links.push(a)}}
  const c=V();for(const p of P){c.add(p.pos);if(p.fl>=0)this.st[p.fl]=(this.st[p.fl]||0)+1}this.c=c.divideScalar(P.length);this.r=Math.max(...P.map(p=>p.pos.distanceTo(this.c)))+1.5}
 /* Lastvägar från grunden: det som saknar väg till marken, eller kragar ut för långt, faller. En våning som tappat >60 % av väggarna ger vika. */
 check(quiet){this.dirty=false;const n=this.st.map(()=>0);for(const p of this.p)if(p.alive&&p.fl>=0)n[p.fl]++;let weak=99;this.st.forEach((t,i)=>{if(t&&n[i]/t<(this.wk||.42))weak=Math.min(weak,i)});
  for(const p of this.p)p.ok=false;/* Kostnad = utkragning: 0 rakt upp från bärande del, +1 per steg i sidled, +1,5 hängande. Över SPAN brister det. */
  const SPAN=3.2,Qe=[];for(const p of this.p){p.k=9;if(p.alive&&p.ground){p.k=0;p.ok=true;Qe.push(p)}}
  for(let h=0;h<Qe.length;h++){const p=Qe[h];for(const b of p.links){if(!b.alive||b.lvl>weak)continue;const dy=b.lp.y-p.lp.y,k=p.k+(dy>.12?0:dy<-.3?1.5:1);if(k<=SPAN&&k<b.k-.01){b.k=k;b.ok=true;Qe.push(b)}}}
  let k=0;if(quiet){for(const p of this.p)if(p.alive&&!p.ok){detach(p);p.pool.del(p.id)}this.dirty=false;this.p=this.p.filter(p=>p.alive);return}for(const p of this.p)if(p.alive&&!p.ok){k++;todo.push({t:now+Math.min(1.1,p.lp.y*.03+R(0,.12)),f:()=>release(p)})}
  this.p=this.p.filter(p=>p.alive);if(k>25){dustCloud(this.c,this.r*.6,Math.min(26,k/5));snd.crash(this.c,3);todo.push({t:now+.7,f:()=>snd.boom(this.c,.7)})}}}
const wedgePts=(s)=>{const a=[];for(const x of[-.5,.5])for(const[z,y]of[[-.5,-.5],[.5,-.5],[.5,.5]])a.push(x*s.x,y*s.y,z*s.z);return new Float32Array(a)};
const pyrPts=s=>new Float32Array([-.5,-.5,-.5,.5,-.5,-.5,.5,-.5,.5,-.5,-.5,.5,0,.5,0].map((v,i)=>v*[s.x,s.y,s.z][i%3]));
function shapeDesc(p,k=1){const s=p.size;if(p.shape===3&&k===1)return RAPIER.ColliderDesc.cuboid(s.x/2,.035,s.z/2);if(p.shape===1)return RAPIER.ColliderDesc.convexHull(wedgePts(s));if(p.shape===2)return RAPIER.ColliderDesc.convexHull(pyrPts(s));return RAPIER.ColliderDesc.cuboid(s.x/2*k,s.y/2*k,s.z/2*k)}
function detach(p){if(!p.alive)return false;p.alive=false;p.s.dirty=true;if(p.s.hull&&!p.s.hit){p.s.hit=true;wake(p.s,true)}gridAdd(p,-1);clearDecals(p);if(p.c){colMap.delete(p.c.handle);world.removeCollider(p.c,true);p.c=null}return true}
/* Stelkropp av en hel byggdel */
function release(p,v,w){if(!p.alive)return;if(p.mat==='glass')return shatter(p,v);detach(p);if(Math.min(p.size.x,p.size.y,p.size.z)<.02||(p.size.x*p.size.y*p.size.z<.03&&Math.random()<.5)){p.pool.del(p.id);bitsFrom(p,3,v);return}
 addDyn({pool:p.pool,id:p.id,mat:p.mat,size:p.size,off:p.lp,col:p.col,shape:p.shape,big:true},p.pos,p.q,v||V(R(-.3,.3),0,R(-.3,.3)),w||V(R(-.4,.4),R(-.2,.2),R(-.4,.4)),.96)}
function addDyn(o,pos,quat,v,w,k=.94){const b=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(pos.x,pos.y,pos.z).setRotation(quat).setLinvel(v.x,v.y,v.z).setAngvel(w).setAngularDamping(.25).setLinearDamping(.03));
 const m=o.size.x*o.size.y*o.size.z*DENS[o.mat];const c=world.createCollider(shapeDesc(o,k).setDensity(DENS[o.mat]).setFriction(.75).setRestitution(.12).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(m*9.81*(o.big?14:30)+300),b);
 Object.assign(o,{kind:'dyn',body:b,c,mass:m,hp:HP[o.mat]*.6,born:now,rad:o.size.length()/2});colMap.set(c.handle,o);dyns.push(o);return o}
function killDyn(o,keep){if(o.dead)return;o.dead=true;colMap.delete(o.c.handle);world.removeRigidBody(o.body);if(!keep)o.pool.del(o.id)}
/* Över budget: vilande bråte blir stillbild utan stelkropp, annars tonas de minsta bitarna bort */
const baked=[];
function trimDyn(){let n=0;for(const o of dyns)if(!o.dead&&!o.fade)n++;n-=q.dyn;if(n<=0)return;const L=dyns.filter(o=>!o.dead&&!o.fade&&now-o.born>1.2);
 for(const o of L){if(n<=0)return;if(!o.body.isSleeping())continue;o.pool.set(o.id,o.body.translation(),o.body.rotation(),o.size);baked.push({pool:o.pool,id:o.id,mat:o.mat,col:o.col,size:o.size,pos:V().copy(o.body.translation()),q:new THREE.Quaternion().copy(o.body.rotation())});killDyn(o,true);n--}
 n-=q.dyn*.6;if(n>0)for(const o of L.filter(o=>!o.dead).sort((a,b)=>a.rad-b.rad)){if(n--<=0)break;o.fade=now}
 while(baked.length>1500){const b=baked.shift();b.pool.del(b.id)}}
function blastBaked(p,r){for(let i=baked.length-1;i>=0;i--){const b=baked[i];if(b.pos.distanceTo(p)<r){b.pool.del(b.id);if(i%2)bitsFrom(b,3,b.pos.clone().sub(p).setLength(7));baked.splice(i,1)}}}
const matCol={plaster:[.74,.71,.65],brick:[.42,.2,.14],planks:[.5,.42,.34],roof:[.4,.2,.13],wood:[.44,.32,.2],concrete:[.5,.49,.46],paving:[.45,.44,.41],white:[.8,.78,.74],metal:[.35,.35,.36],glass:[.55,.68,.7],sand:[.5,.42,.3],corr:[.4,.4,.4]};
const dustC={plaster:[.66,.63,.57],brick:[.52,.4,.33],roof:[.5,.38,.3],concrete:[.56,.55,.52],paving:[.54,.53,.5],sand:[.6,.51,.37]};
function bitsFrom(p,n,v,pos=p.pos){const c=matCol[p.mat],s=p.size,g=p.mat==='glass',tc=p.col||{r:1,g:1,b:1},tint=p.mat==='plaster'||p.mat==='planks';for(let i=0;i<n;i++){const k=R(.6,1.1)*(1);tP.set(R(-.5,.5)*s.x,R(-.5,.5)*s.y,R(-.5,.5)*s.z).applyQuaternion(p.q||p.body.rotation());bit(tP.add(pos),tS.set((v?.x||0)*R(.4,1.3)+R(-1.6,1.6),(v?.y||0)*R(.4,1.2)+R(-.4,2.4),(v?.z||0)*R(.4,1.3)+R(-1.6,1.6)),g?R(.02,.07):R(.03,.11),tint&&i%2?[c[0]*k*tc.r,c[1]*k*tc.g,c[2]*k*tc.b]:[c[0]*k,c[1]*k,c[2]*k],g?.12:p.mat==='planks'||p.mat==='wood'?.3:1)}}
function shatter(p,v){if(!detach(p))return;p.pool.del(p.id);bitsFrom(p,16,v||V());snd.glass(p.pos)}
function dust(p,mat,s=1,n=1,v){const c=dustC[mat];if(!c)return;for(let i=0;i<n;i++)puff({p:V(p.x+R(-.3,.3)*s,p.y+R(-.2,.3)*s,p.z+R(-.3,.3)*s),v:V(R(-.7,.7)*s+(v?.x||0)*.12,R(.1,.9)*s,R(-.7,.7)*s+(v?.z||0)*.12),s0:.4*s,s1:R(1.6,2.8)*s,l:R(1.6,3.4)*Math.sqrt(s),c,a:.42,dr:1.3})}
function dustCloud(c,r,n){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.2,1.1)*r;puff({p:V(c.x+Math.cos(a)*d,groundH(c.x+Math.cos(a)*d,c.z+Math.sin(a)*d)+R(.4,3.5),c.z+Math.sin(a)*d),v:V(Math.cos(a)*R(1,5),R(.3,2),Math.sin(a)*R(1,5)),s0:2,s1:R(6,10),l:R(5,10),c:[.6,.56,.5],a:.5,dr:.8})}}
/* Spräck en del i oregelbundna bitar */
function fracture(p,v,ctr,pow=1,depth=0){const dyn=p.kind==='dyn';if(dyn?p.dead:!p.alive)return;if(p.mat==='glass')return shatter(p,v);
 const pos=dyn?V().copy(p.body.translation()):p.pos,quat=dyn?new THREE.Quaternion().copy(p.body.rotation()):p.q,base=dyn?V().copy(p.body.linvel()):V();
 if(dyn)killDyn(p);else{detach(p);p.pool.del(p.id)}
 const s=p.size,vol=s.x*s.y*s.z;const woody=p.mat==='planks'||p.mat==='wood'||p.mat==='white';
 bitsFrom({mat:p.mat,size:s,q:quat,col:p.col},Math.min(12,4+vol*9),v,pos);dust(pos,p.mat,.8+vol,2,v);
 if(vol<.035||p.mat==='white'||p.mat==='sand')return;
 const cut=l=>Math.max(1,Math.min(3,Math.round(l/.72))),N=woody?[s.x>s.y?1:Math.max(2,cut(s.x*1.6)),s.x>s.y?Math.max(2,cut(s.y*1.4)):1,s.z>s.x?Math.max(1,cut(s.z)):1]:[cut(s.x),cut(s.y),cut(s.z)];
 if(N[0]*N[1]*N[2]===1){if(vol<.12)return;N[s.x>s.z?0:2]=2}
 const cuts=(n,l)=>{const a=[0];for(let i=1;i<n;i++)a.push((i+R(-.24,.24))/n*l);a.push(l);return a},cx=cuts(N[0],s.x),cy=cuts(N[1],s.y),cz=cuts(N[2],s.z);
 const pn=!woody&&PO[p.mat+'C']?p.mat+'C':p.mat,pool=PO[pn];
 for(let i=0;i<N[0];i++)for(let j=0;j<N[1];j++)for(let k=0;k<N[2];k++){if(p.shape===1&&(k+.5)/N[2]<(j+.5)/N[1]-.1)continue;if(Math.random()<.12*depth)continue;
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
 H.done();return H}
/* ── Stadshus i skandinavisk stenstadsstil ──
   Bärande fasader, hjärtväggar kring trapphallen, bjälklag i paneler och trappor i två lopp. Allt är delar i samma bärighetsgraf,
   så ett skott genom en hjärtvägg kan fälla bjälklaget ovanför. Porten sitter i sida -z, gården ligger åt +z.
   n: fönsteraxlar per sida om trapphallen, fl: våningar, roof: 'sadel' | 'platt', shop: butiksfönster, balc: balkonger */
const PUTS={ockra:[.86,.62,.3],terra:[.74,.4,.27],gra:[.62,.63,.62],gul:[.9,.73,.44],rosa:[.8,.56,.46],vit:[.86,.84,.78],gron:[.52,.58,.47],tegel:[1,1,1]},PLAT={svart:[.2,.2,.21],rod:[.46,.17,.12],koppar:[.38,.56,.48],gra:[.45,.47,.48]};
const CAX=2.7,HALL=1.4,FH=3;
function cityHouse({x,z,yaw=0,n=3,fl=4,mat='plaster',tint='ockra',plat='svart',roof='sadel',shop=0,balc=0}){
 if(!qi)fl=Math.min(fl,3);const w=2*(HALL+.06)+2*n*CAX,d=11,t=.36,ti=.16,cs=Math.abs(Math.cos(yaw))>.5,fx=cs?w/2:d/2,fz=cs?d/2:w/2;
 let hi=-1e9,lo=1e9;for(let a=-1;a<=1.001;a+=.25)for(let b=-1;b<=1.001;b+=.25){const h=groundH(x+a*fx,z+b*fz);hi=Math.max(hi,h);lo=Math.min(lo,h)}
 const H=new Struct(x,z,yaw,hi-.02),F=hi-lo+.45,y0=.2,C=col(PUTS[tint]),C0=C.clone().multiplyScalar(.8),IN=col([.98,.95,.88]),W3=col([1,1,1]),RC=col(PLAT[plat]),ST=col([.86,.85,.83]);
 FOOT.push([x,z,fx,fz]);H.city=true;const iz=d/2-t,ix=w/2-t,A=(m,p,s,l,o)=>{const r=H.add(m,m,p,s,o);r.lvl=l;return r};
 /* sockel: massiva block ner till lägsta marknivån */
 {const N=Math.round(w/3.2),K=4;for(let i=0;i<N;i++)for(let j=0;j<K;j++)A('concrete',V(-w/2+(i+.5)*w/N,(y0-F)/2,-d/2+(j+.5)*d/K),V(w/N,y0+F,d/K),-1,{ground:true,hp:3,grid:true,col:ST})}
 /* fasad: a = läge längs väggen, e = -1 gata / +1 gård */
 const qf=e=>new THREE.Quaternion().setFromAxisAngle(YAW,e>0?0:Math.PI);
 const fac=(e,s)=>{const y=y0+s*FH,zc=e*(d/2-t/2),c=s?C:C0,P2=(a,yy,l,h)=>A(mat,V(a,yy,zc),V(l,h,t),s,{col:c,fl:s});
  const win=(a,l,ww,sb,wh)=>{const sw=(l-ww)/2;P2(a,y+sb/2,l,sb);P2(a,y+(sb+wh+FH)/2,l,FH-sb-wh);P2(a-l/2+sw/2,y+sb+wh/2,sw,wh);P2(a+l/2-sw/2,y+sb+wh/2,sw,wh);
   if(hsh(a*7|0,s*5+e,x|0)<.12)return; // några fönster står öppna
   const f=H.add('white','frame',V(a,y+sb+wh/2,zc+e*.05),V(ww,wh,.13),{q:qf(e),col:W3,shape:3});f.lvl=s;A('glass',V(a,y+sb+wh/2,zc-e*.02),V(ww-.1,wh-.1,.025),s)};
  const open=(a,l,ww,wh)=>{const sw=(l-ww)/2;P2(a,y+(wh+FH)/2,l,FH-wh);P2(a-l/2+sw/2,y+wh/2,sw,wh);P2(a+l/2-sw/2,y+wh/2,sw,wh)};
  for(const sg of[-1,1])for(let i=0;i<n;i++){const a=sg*(HALL+.06+(i+.5)*CAX);
   if(balc&&s&&e===(balc>1?1:-1)&&i===(n>>1)){open(a,CAX,1.1,2.3);A('glass',V(a,y+1.15,zc),V(1.08,2.26,.025),s);
    A('concrete',V(a,y-.09,e*(d/2+.6)),V(2.3,.18,1.24),s,{hp:1.6,col:ST});A('metal',V(a,y+.55,e*(d/2+1.18)),V(2.3,1.05,.04),s,{hp:4,col:col([.25,.26,.27])});for(const k of[-1,1])A('metal',V(a+k*1.13,y+.55,e*(d/2+.6)),V(.04,1.05,1.16),s,{hp:4,col:col([.25,.26,.27])})}
   else if(shop&&!s&&e<0)win(a,CAX,2,.45,1.95);else win(a,CAX,1.25,.8,1.6)}
  const L=2*HALL+.12;if(e<0&&!s)open(0,L,1.3,2.3);else if(e<0)win(0,L,1.25,.8,1.6);else win(0,L,.9,1.85,.85)};
 /* brandgavlar, med enstaka fönster */
 const gab=(e,s)=>{const y=y0+s*FH,N=4,l=2*iz/N,xc=e*(w/2-t/2);for(let i=0;i<N;i++){const a=-iz+(i+.5)*l;for(const k of[0,1])A(mat,V(xc,y+FH*(k+.5)/2,a),V(t,FH/2,l),s,{col:s?C:C0,fl:s})}};
 const lifts=roof==='platt'?fl:fl-1;
 for(let s=0;s<fl;s++){const y=y0+s*FH,wh=FH-.2;fac(-1,s);fac(1,s);gab(-1,s);gab(1,s);
  for(const e of[-1,1]){const wx=e*(HALL+ti/2),B=(za,zb,ya,yb)=>A('plaster',V(wx,y+(ya+yb)/2,(za+zb)/2),V(ti,yb-ya,zb-za),s,{col:IN,hp:1.8,light:.38});
   B(-iz,-3.3,0,wh);B(-3.3,-2.2,2.15,wh);B(-2.2,0,0,wh);B(0,2.4,0,wh);B(2.4,iz,0,wh);
   /* tvärvägg med dörröppning mellan rum åt gatan och rum åt gården */
   const x0=HALL+ti,Lr=ix-x0,X=(a,b,ya,yb)=>A('plaster',V(e*(x0+(a+b)/2),y+(ya+yb)/2,0),V(b-a,yb-ya,ti),s,{col:IN,hp:1.6,light:.38});X(0,.5,0,wh);X(.5,1.6,2.15,wh);const m=(1.6+Lr)/2;X(1.6,m,0,wh);X(m,Lr,0,wh);
   if(qi&&rnd()<.75){const f=rnd()<.5;A('wood',f?V(e*(ix-.3),y+.95,rnd(1.2,3.6)):V(e*(ix-1.9),y+.38,-iz+rnd(1.6,2.6)),f?V(.45,1.9,1.1):V(1.5,.76,.8),s+.2,{hp:.6,col:col([.8,.72,.62])})}
   /* bjälklag över rummen */
   const N=n+0,fw=(ix-HALL)/N;for(let i=0;i<N;i++)for(let j=0;j<4;j++)A('wood',V(e*(HALL+(i+.5)*fw),y+FH-.1,-iz+(j+.5)*iz/2),V(fw,.2,iz/2),s+.5,{hp:1.6})}
  const z0=.9,hole=s<lifts;/* hallens bjälklag, öppet över trappan */
  for(const[a,b]of hole?[[-iz,-2.1],[-2.1,z0]]:[[-iz,-2.1],[-2.1,z0],[z0,3],[3,iz]])A('concrete',V(0,y+FH-.1,(a+b)/2),V(2*HALL,.2,b-a),s+.5,{hp:1.4,col:ST});
  if(hole){const m=8,r=FH/2/m,tr=.29,zl=z0+m*tr;for(let i=0;i<m;i++){A('concrete',V(.72,y+(i+.5)*r,z0+(i+.5)*tr),V(1.3,r+.02,tr+.05),s+.3,{hp:2.2,col:ST});A('concrete',V(-.72,y+FH/2+(i+.5)*r,zl-(i+.5)*tr),V(1.3,r+.02,tr+.05),s+.3,{hp:2.2,col:ST})}
   A('concrete',V(0,y+FH/2-.1,(zl+iz)/2),V(2*HALL,.2,iz-zl),s+.3,{hp:2,col:ST});
   if(s===lifts-1)A('metal',V(.7,y+FH+.5,z0-.04),V(1.36,1,.05),s+1,{hp:3,col:col([.25,.26,.27])})}}
 /* port på glänt och yttertrappa ner till trottoaren */
 A('wood',V(-.62,y0+1.12,-iz+.62),V(.07,2.2,1.1),0,{col:col([.42,.36,.3])});
 {const c=Math.cos(yaw),q2=Math.sin(yaw),gz=-d/2-.6,gd=hi-.02+y0-groundH(x+gz*q2,z+gz*c)-.12,k=Math.max(0,Math.ceil(gd/.19)-1);for(let i=1;i<=k;i++){const top=y0-i*.19;A('concrete',V(0,(top-F-.3)/2,-d/2-.32*(i-.5)),V(2.1,top+F+.3,.33),-1,{ground:true,hp:2,col:ST})}}
 const top=y0+fl*FH;
 /* taklist */
 for(const e of[-1,1])for(let i=0;i<4;i++)A('white',V(-w/2+(i+.5)*w/4,top-.14,e*(d/2+.09)),V(w/4,.28,.2),fl-1,{hp:3,col:C.clone().lerp(W3,.55)});
 if(roof==='platt'){for(const e of[-1,1]){for(let i=0;i<2*n;i++)A(mat,V(-w/2+(i+.5)*w/(2*n),top+.45,e*(d/2-t/2)),V(w/(2*n),.9,t),fl,{col:C});for(let j=0;j<4;j++)A(mat,V(e*(w/2-t/2),top+.45,-iz+(j+.5)*iz/2),V(t,.9,iz/2),fl,{col:C})}
  for(const e of[-1,1])A('corr',V(e*(HALL+2.2),top+.55,2.6),V(1.6,1.1,1.2),fl,{hp:2,col:RC})}
 else{const rise=d/2*.62,th=Math.atan2(rise,d/2),Ls=(d/2+.35)/Math.cos(th),N=6,cz=d/N;
  for(const e of[-1,1])for(let i=0;i<N;i++){const a=-d/2+i*cz,b=a+cz,h=v=>rise*(1-Math.abs(v)/(d/2)),l0=Math.min(h(a),h(b)),h0=Math.max(h(a),h(b));if(l0>.06)A(mat,V(e*(w/2-t/2),top+l0/2,(a+b)/2),V(t,l0,cz),fl,{col:C});H.add(mat,mat+'W',V(e*(w/2-t/2),top+(l0+h0)/2,(a+b)/2),V(t,h0-l0,cz),{col:C,shape:1,q:h(b)>h(a)?null:new THREE.Quaternion().setFromAxisAngle(YAW,Math.PI)}).lvl=fl}
  const nr=2*n+1,lr=(w+.3)/nr,ns=3,ls=Ls/ns;for(const e of[-1,1])for(let i=0;i<nr;i++)for(let j=0;j<ns;j++){const u=(j+.5)*ls;A('corr',V(-w/2-.15+(i+.5)*lr,top+rise-u*Math.sin(th)+.08,e*u*Math.cos(th)),V(lr,.1,ls),fl+1,{hp:1.4,col:RC,q:new THREE.Quaternion().setFromAxisAngle(V(1,0,0),e*th)})}
  /* takstolar bär plåten mitt på huset */
  for(const e of[-1,1]){A('wood',V(e*HALL,top+rise/2,0),V(.2,rise,.2),fl,{hp:2});A('wood',V(e*(HALL+n*CAX/2),top+rise/2,0),V(.2,rise,.2),fl,{hp:2})}
  A('corr',V(0,top+rise+.14,0),V(w+.3,.08,.5),fl+1,{col:RC});for(const e of[-1,1])A('brick',V(e*(HALL+1.6),top+rise*.8+.6,1.4),V(1,rise*.45+1.2,.7),fl+1,{hp:1.5})}
 H.done();
 /* förenklad kropp som ersätter alla delar medan huset är helt och långt borta */
 {const e=roof==='platt'?.9:0,rs=roof==='platt'?0:d/2*.62,P0=[];for(const sx of[-1,1]){for(const sz of[-1,1])P0.push(sx*w/2,-F,sz*d/2,sx*w/2,top+e,sz*d/2);if(rs)P0.push(sx*w/2,top+rs,0)}H.hull=new Float32Array(P0)}
 H.awake=true;return H}
/* Fysikstegets kostnad växer med antalet kolliderare. Hela hus långt från spelaren sover därför som en enda konvex kropp (kind 'hus')
   och får tillbaka sina delar när spelaren närmar sig, eller för gott så snart något slagits loss (H.hit). */
function wake(H,on){if(H.awake===on)return;H.awake=on;if(on){world.removeCollider(H.prox,true);colMap.delete(H.ph);H.prox=null;for(const p of H.p)if(p.alive&&!p.c)pieceCol(p)}
 else{for(const p of H.p)if(p.c){colMap.delete(p.c.handle);world.removeCollider(p.c,false);p.c=null}H.prox=world.createCollider(RAPIER.ColliderDesc.convexHull(H.hull).setTranslation(H.o.x,H.o.y,H.o.z).setRotation(H.yaw));H.ph=H.prox.handle;colMap.set(H.ph,{kind:'hus',mat:'plaster',H})}}
let wkT=0;function stepWake(){if(now<wkT)return;wkT=now+.1;let b=null,bd=34;for(const H of structs)if(H.hull&&!H.hit){const D=Math.hypot(H.o.x-P.pos.x,H.o.z-P.pos.z);if(!H.awake&&D<bd){b=H;bd=D}else if(H.awake&&D>44&&now>(H.keep||0)){wake(H,false);if(now>1)return}}if(b)wake(b,true)}
/* delen som ligger vid punkten p på ett sovande hus */
function pieceAt(H,p){const l=p.clone().sub(H.o).applyQuaternion(tQ.copy(H.yaw).invert());return H.p.find(k=>k.alive&&Math.abs(k.lp.x-l.x)<k.e.x+.03&&Math.abs(k.lp.y-l.y)<k.e.y+.03&&Math.abs(k.lp.z-l.z)<k.e.z+.03)}
function blockPile(x,z,list,yaw=0,y=groundH(x,z)){const H=new Struct(x,z,yaw,y);for(const[m,p,s,g,o]of list)H.add(m,m,p,s,{ground:g,...o}).lvl=0;H.done();return H}

const T=Math.PI/2;
/* kyrka och torg i nordväst */
house({x:-38,z:-34,w:16,d:10,fl:2,tint:'vit',yaw:0,pitch:1.05,big:1,seedDoor:0});
house({x:-26.4,z:-34,w:6,d:6,fl:4,tint:'vit',roof:'spire',seedDoor:1});
{const L=[];for(let k=0;k<3;k++)L.push(['concrete',V(0,.2+k*.35,0),V(4-k*1,.38,4-k*1),k===0]);for(let k=0;k<5;k++)L.push(['concrete',V(0,1.6+k*1,0),V(1.1-k*.09,1,1.1-k*.09),0]);blockPile(-19,-15.5,L)}
/* kvarteren: [x, z, vridning, axlar, våningar, material, puts, plåt, tak, butik, balkonger]. Porten vetter mot gatan. */
const HP2=Math.PI;
[[17,-43.6,0,3,4,'plaster','ockra','svart','sadel',1,0],[39.6,-43.6,0,3,5,'plaster','terra','rod','sadel',0,2],[17,-12.6,HP2,3,3,'brick','tegel','koppar','sadel',1,0],[39.6,-12.6,HP2,3,4,'plaster','gul','svart','sadel',0,1],
 [12.2,16.7,T,3,4,'plaster','gra','svart','platt',0,1],[12.2,39.4,T,3,3,'plaster','terra','rod','sadel',1,0],[43.8,16.7,-T,3,4,'brick','tegel','svart','platt',0,2],[43.8,39.4,-T,3,4,'plaster','rosa','koppar','sadel',1,0],
 [-39.6,12.4,0,3,4,'plaster','gul','rod','sadel',0,1],[-17,12.4,0,3,5,'plaster','ockra','koppar','sadel',1,0],[-39.6,43.6,HP2,3,3,'plaster','vit','svart','sadel',1,0],[-17,43.6,HP2,3,4,'brick','tegel','svart','sadel',0,2],
 [-13.6,-43.8,0,2,4,'plaster','terra','svart','sadel',1,0],
 [18.5,-71.5,HP2,2,3,'plaster','gra','svart','sadel',0,1],[42,-71.5,HP2,2,4,'plaster','gul','rod','sadel',1,0],[-33,-71.5,HP2,2,3,'brick','tegel','svart','platt',0,0],
 [71.5,-28,T,2,3,'plaster','vit','rod','sadel',0,0],[71.5,24,T,2,4,'plaster','ockra','svart','sadel',0,1],[-71.5,-20,-T,2,3,'plaster','terra','koppar','sadel',0,0],[-71.5,30,-T,2,3,'plaster','gra','rod','platt',0,1]
].forEach(([x,z,yaw,n,fl,mat,tint,plat,roof,shop,balc],i)=>{if(qi||i<13)cityHouse({x,z,yaw,n,fl,mat,tint,plat,roof,shop,balc})});
/* trottoarplattor som följer gatans lutning */
{const W=new Struct(0,0),w=2.5,up=V(0,1,0);W.flat=true;const add=(x,z,a,b)=>{const nx=landH(x-.8,z)-landH(x+.8,z),nz=landH(x,z-.8)-landH(x,z+.8);W.add('paving','paving',V(x,landH(x,z)+.05,z),V(a+.02,.14,b+.02),{ground:true,q:new THREE.Quaternion().setFromUnitVectors(up,V(nx,1.6,nz).normalize())}).lvl=0};
 for(const bx of[-28,28])for(const bz of[-28,28]){const L=48,n=16,s=L/n;for(const e of[-1,1]){for(let i=0;i<n;i++)add(bx-L/2+(i+.5)*s,bz+e*(24-w/2),s,w);const m=14,k=(L-2*w)/m;for(let i=0;i<m;i++)add(bx+e*(24-w/2),bz-L/2+w+(i+.5)*k,w,k)}}
 /* yttre trottoarer, bredare som kajpromenad i söder */
 for(const e of[-1,1])for(let i=0;i<19;i++){const u=e*(5.5+i*3);if(Math.abs(u)>62)continue;add(u,-61.25,3,w);add(-61.25,u,w,3);add(61.25,u,w,3);add(u,62,3,4)}
 W.c=V();W.r=100}
/* Kajen: granitblock ner i vattnet med krönsten, avbrott för broar och båtramper */
{const K=new Struct(0,0),g=col([.8,.77,.75]);K.flat=true;const A=(p,s,hp=3,m='concrete')=>K.add(m,m,p,s,{ground:true,hp,col:g}).lvl=0;
 for(const e of[-1,1])for(let i=-22;i<22;i++){const x=(i+.5)*3,z=71+e*6.45;if(Math.abs(x)<6.6||slip(x-1.4)||slip(x)||slip(x+1.4))continue;A(V(x,-2.35,z),V(3,4.5,1.1));A(V(x,.02,z),V(2.98,.3,1.24));if(i%3===0)A(V(x,.42,z),V(.3,.5,.3),2)}
 /* broar: vägbank med murade sidor, valv som mörk öppning och bröstvärn */
 const arch=new THREE.CircleGeometry(2.5,28,0,Math.PI),am=new THREE.MeshBasicMaterial({color:0x050605});
 for(const bx of[-130,0,130]){const zc=chanZ(bx),hw=chanW(bx)+(bx?3:.5),N=Math.ceil(hw*2/3),l=hw*2/N,y=landH(bx,zc);for(const e of[-1,1]){for(let i=0;i<N;i++){const z=zc-hw+(i+.5)*l;A(V(bx+e*5.25,y-2.4,z),V(.9,4.8,l));A(V(bx+e*5.3,y+.5,z),V(.4,1,l-.03),2);A(V(bx+e*5.3,y+1.04,z),V(.56,.1,l),2)}
   const m=new THREE.Mesh(arch,am);m.position.set(bx+e*5.72,WATER-.6,zc);m.rotation.y=e*T;m.scale.y=.82;scene.add(m)}}
 K.c=V();K.r=200}
/* trädgårdsmurar */
for(const[x,z,n,yaw]of[[28,-28,5,0],[28,-24.5,3,T],[-28,28,4,T],[28,30,4,0],[-45,-14,5,0]]){const L=[];for(let i=0;i<n;i++){const a=(i-n/2+.5)*1.8,g=groundH(x+a*Math.cos(yaw),z-a*Math.sin(yaw))-groundH(x,z)-.12;for(let j=0;j<2;j++)L.push(['brick',V(a,.32+j*.62+g,0),V(1.8,.62,.32),j===0]);L.push(['concrete',V(a,1.29+g,0),V(1.8,.1,.46),0])}blockPile(x,z,L,yaw)}
/* torgkiosk */
{const c=col([.3,.42,.36]),L=[];for(const[a,b,w,d]of[[-1.4,0,.12,2.2],[1.4,0,.12,2.2],[0,-1.05,2.7,.12]])L.push(['planks',V(a,1.2,b),V(w,2.4,d),1,{col:c}]);L.push(['planks',V(0,.5,1.05),V(2.7,1,.12),1,{col:c}],['wood',V(0,1.05,1.15),V(2.7,.08,.5),0],['metal',V(0,2.45,.2),V(3.3,.12,3),0,{col:col([.5,.12,.1])}]);blockPile(-13,-30,L,-T,groundH(-13,-30)-.04)}
await new Promise(r=>setTimeout(r));

