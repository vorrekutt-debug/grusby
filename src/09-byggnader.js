/* ───────────── Byggnader: delar + bärighetsgraf ───────────── */
const HP={plaster:120,brick:160,planks:75,roof:60,wood:70,concrete:260,paving:200,metal:200,white:30,glass:1,sand:85,corr:55};
const YAW=new THREE.Vector3(0,1,0);
function gridAdd(p,d){const g=p.gr;if(!g)return;for(let i=g[0];i<=g[1];i++)for(let j=g[2];j<=g[3];j++)gridB[i*200+j]+=d}
class Struct{
 constructor(x,z,yaw=0,y=0){this.o=V(x,y,z);this.yaw=new THREE.Quaternion().setFromAxisAngle(YAW,yaw);this.p=[];this.dirty=false;this.st=[];structs.push(this)}
 add(mat,pool,p,s,o={}){const pc={kind:'piece',s:this,mat,pool:PO[pool],lp:p,size:s,q:o.q?this.yaw.clone().multiply(o.q):this.yaw,pos:p.clone().applyQuaternion(this.yaw).add(this.o),col:o.col||new THREE.Color(1,1,1),hp:HP[mat]*(o.hp||1)*clamp(s.x*s.y*s.z/.7,.35,1.6),ground:!!o.ground,shape:o.shape||0,fl:o.fl??-1,links:[],alive:true};
  const e=V(s.x/2,s.y/2,s.z/2);if(o.q){const m=new THREE.Matrix4().makeRotationFromQuaternion(o.q).elements;e.set(Math.abs(m[0])*s.x/2+Math.abs(m[4])*s.y/2+Math.abs(m[8])*s.z/2,Math.abs(m[1])*s.x/2+Math.abs(m[5])*s.y/2+Math.abs(m[9])*s.z/2,Math.abs(m[2])*s.x/2+Math.abs(m[6])*s.y/2+Math.abs(m[10])*s.z/2)}pc.e=e;
  pc.id=pc.pool.add(pc.pos,pc.q,s,p,pc.col);
  pc.c=world.createCollider(shapeDesc(pc).setTranslation(pc.pos.x,pc.pos.y,pc.pos.z).setRotation(pc.q).setFriction(.8));colMap.set(pc.c.handle,pc);this.p.push(pc);const yb=pc.lp.y-e.y,yt=pc.lp.y+e.y;if(yb<1.2&&yt>.62){const c=Math.abs(1-2*(this.yaw.y**2)),sn=Math.abs(2*this.yaw.w*this.yaw.y),ex=e.x*c+e.z*sn+.25,ez=e.x*sn+e.z*c+.25;pc.gr=[gc(pc.pos.x-ex),gc(pc.pos.x+ex),gc(pc.pos.z-ez),gc(pc.pos.z+ez)];gridAdd(pc,1)}return pc}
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
function shapeDesc(p,k=1){const s=p.size;if(p.shape===1)return RAPIER.ColliderDesc.convexHull(wedgePts(s));if(p.shape===2)return RAPIER.ColliderDesc.convexHull(pyrPts(s));return RAPIER.ColliderDesc.cuboid(s.x/2*k,s.y/2*k,s.z/2*k)}
function detach(p){if(!p.alive)return false;p.alive=false;p.s.dirty=true;gridAdd(p,-1);clearDecals(p);if(p.c){colMap.delete(p.c.handle);world.removeCollider(p.c,true);p.c=null}return true}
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
function dustCloud(c,r,n){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.2,1.1)*r;puff({p:V(c.x+Math.cos(a)*d,R(.4,3.5),c.z+Math.sin(a)*d),v:V(Math.cos(a)*R(1,5),R(.3,2),Math.sin(a)*R(1,5)),s0:2,s1:R(6,10),l:R(5,10),c:[.6,.56,.5],a:.5,dr:.8})}}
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
function house({x,z,w=12,d=8,fl=2,mat='plaster',tint='gul',yaw=0,roof='gable',pitch=.72,seedDoor=1,big}){
 const H=new Struct(x,z,yaw),C=col(TINT[tint]),t=.3,W3=col([1,1,1]),fh=3,y0=.25;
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
function blockPile(x,z,list,yaw=0,y=0){const H=new Struct(x,z,yaw,y);for(const[m,p,s,g,o]of list)H.add(m,m,p,s,{ground:g,...o}).lvl=0;H.done();return H}

const T=Math.PI/2;
/* kyrka och torg i nordväst */
house({x:-38,z:-34,w:16,d:10,fl:2,tint:'vit',yaw:0,pitch:1.05,big:1,seedDoor:0});
house({x:-26.4,z:-34,w:6,d:6,fl:4,tint:'vit',roof:'spire',seedDoor:1});
{const L=[];for(let k=0;k<3;k++)L.push(['concrete',V(0,.2+k*.35,0),V(4-k*1,.38,4-k*1),k===0]);for(let k=0;k<5;k++)L.push(['concrete',V(0,1.6+k*1,0),V(1.1-k*.09,1,1.1-k*.09),0]);blockPile(-19,-15.5,L)}
/* hus i kvarteren */
const HS=[[15.5,-41,T,'planks','faluröd',2],[41,-41,0,'plaster','gul',3],[15,-16,T,'plaster','rosa',2],[41,-15,0,'brick','tegel',2],
[-41,41,0,'brick','tegel',3],[-15.5,40,T,'plaster','ockra',2],[-41,15,0,'planks','gul',2],[-16,15,T,'plaster','gra',3],
[41,41,T,'planks','faluröd',1],[15,41,0,'plaster','gron',2],[41,15,T,'plaster','gul',2],[15.5,15.5,0,'brick','tegel',2]];
HS.forEach(([x,z,yaw,mat,tint,fl],i)=>house({x,z,yaw,mat,tint,fl,seedDoor:i%2,w:i%3?12:13}));
for(const[x,z,yaw,mat,tint,fl]of[[16,-71,0,'planks','faluröd',1],[42,-71,0,'plaster','bla',2],[-30,-71,0,'brick','tegel',2],[71,-28,T,'planks','gul',1],[71,18,T,'plaster','vit',2],[-71,-18,T,'plaster','ockra',2],[-71,30,T,'planks','faluröd',1],[-20,71,0,'planks','vit',1],[20,71,0,'brick','tegel',2]])if(qi||fl<2)house({x,z,yaw,mat,tint,fl,seedDoor:1,w:11});
/* trottoarplattor */
{const W=new Struct(0,0),w=2.5;W.flat=true;const add=(x,z,a,b)=>{W.add('paving','paving',V(x,.05,z),V(a,.14,b),{ground:true}).lvl=0};
 for(const bx of[-28,28])for(const bz of[-28,28]){const L=48,n=16,s=L/n;for(const e of[-1,1]){for(let i=0;i<n;i++)add(bx-L/2+(i+.5)*s,bz+e*(24-w/2),s,w);const m=14,k=(L-2*w)/m;for(let i=0;i<m;i++)add(bx+e*(24-w/2),bz-L/2+w+(i+.5)*k,w,k)}}
 W.c=V();W.r=100}
/* trädgårdsmurar */
for(const[x,z,n,yaw]of[[28,-28,5,0],[28,-26,4,T],[-28,28,5,T],[28,30,4,0],[-45,-14,5,0]]){const L=[];for(let i=0;i<n;i++)for(let j=0;j<2;j++)L.push(['brick',V((i-n/2+.5)*1.8,.32+j*.62,0),V(1.8,.62,.32),j===0]);for(let i=0;i<n;i++)L.push(['concrete',V((i-n/2+.5)*1.8,1.29,0),V(1.8,.1,.46),0]);blockPile(x,z,L,yaw)}
/* torgkiosk */
{const c=col([.3,.42,.36]),L=[];for(const[a,b,w,d]of[[-1.4,0,.12,2.2],[1.4,0,.12,2.2],[0,-1.05,2.7,.12]])L.push(['planks',V(a,1.2,b),V(w,2.4,d),1,{col:c}]);L.push(['planks',V(0,.5,1.05),V(2.7,1,.12),1,{col:c}],['wood',V(0,1.05,1.15),V(2.7,.08,.5),0],['metal',V(0,2.45,.2),V(3.3,.12,3),0,{col:col([.5,.12,.1])}]);blockPile(-13,-30,L,-T)}
await new Promise(r=>setTimeout(r));

