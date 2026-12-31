/* ───────────── Vapenförrådet ─────────────
   Välj en plats i inventariet, sedan ett vapen. Finns vapnet redan på en annan plats byter de plats med varandra. */
let armS=0,armOpen=false,armFrom=false;
const armStat=w=>{const A=w.am&&AMMO[w.am],d=w.t==='raket'?w.pow/4.6:w.t==='tom'?100:w.t==='charge'?70:w.t==='gl'?46:w.t==='nade'?(w.smoke?0:50):A?w.dmg*(w.pel||1)/2.6:0,f=w.auto?(1/w.rate)/.2:w.rate?14/w.rate/1.6:0,p=w.sp?100-w.sp[1]*2600:w.t==='raket'?70:50,g=A?A.pen*3.2:w.pen?w.pen/5.6:w.t==='tom'?100:40;return[['Skada',d],['Eldhastighet',f],['Precision',p],['Genomslag',g]].map(([n,v])=>[n,clamp(v,3,100)])};
function armInfo(w){$('armI').innerHTML=`<img alt="" src="${iconOf(w)}"><h3>${w.name}</h3><p>${w.info||''}</p>`+(w.t==='det'||w.smoke?'':armStat(w).map(([n,v])=>`<div>${n}<u style="--v:${v.toFixed(0)}%"></u></div>`).join(''))+(w.am?`<p style="margin-top:12px">${AMMO[w.am].name}, ${AMMO[w.am].v0} m/s, ${w.max} skott</p>`:w.t==='raket'?`<p style="margin-top:12px">${w.rmax+1} skott</p>`:'')}
function armDraw(){$('armS').innerHTML=W.map((w,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===armS}"><b>${i+1}</b><img alt="" src="${iconOf(w)}">${w.name}</button>`).join('');for(const b of $('armL').querySelectorAll('button')){const i=W.indexOf(ARS[b.dataset.k]);b.setAttribute('aria-pressed',i===armS);b.querySelector('i').textContent=i>=0?i+1:''}armInfo(W[armS])}
function armList(){if($('armL').firstChild)return;const K={};for(const w of Object.values(ARS))(K[w.kat]||(K[w.kat]=[])).push(w);$('armL').innerHTML=Object.entries(K).map(([k,L])=>`<h3>${k}</h3><div>${L.map(w=>`<button type="button" data-k="${w.id}"><img alt=""><i></i>${w.name}</button>`).join('')}</div>`).join('');
 /* bilderna ritas ett vapen i taget så att förrådet öppnas direkt */
 const Q0=[...$('armL').querySelectorAll('button')],go=()=>{const b=Q0.shift();if(!b)return;b.querySelector('img').src=iconOf(ARS[b.dataset.k]);setTimeout(go,8)};go()}
function openArm(){if(armOpen)return;armOpen=true;armFrom=play;play=false;firing=false;noZ();for(const k in keys)keys[k]=false;$('menu').hidden=true;$('arm').hidden=false;armS=P.cur;armList();armDraw();if(document.pointerLockElement)document.exitPointerLock()}
function closeArm(){armOpen=false;$('arm').hidden=true;store.set('grusby-v',JSON.stringify(W.map(w=>w.id)));barDraw();hudW();if(S.ctx)for(const w of W)gsNeed(w);if(armFrom)start();else $('menu').hidden=false}
function equip(i,w){const o=W[i],j=W.indexOf(w);if(o===w)return;const vis=o.g?.visible||W[P.cur].g?.visible;for(const x of W)if(x.g)x.g.visible=false;W[i]=w;if(j>=0)W[j]=o;for(const x of[o,w]){x.rl0=x.bt=0;x.open=x.rq=false}wg(W[P.cur]).visible=!P.tank&&!!vis;P.sw=now}
$('armS').onclick=e=>{const b=e.target.closest('button');if(b){armS=+b.dataset.i;armDraw()}};
$('armL').onclick=e=>{const b=e.target.closest('button');if(!b)return;equip(armS,ARS[b.dataset.k]);snd.magin();armDraw()};
$('armL').onmouseover=e=>{const b=e.target.closest('button');if(b)armInfo(ARS[b.dataset.k])};$('armL').onmouseleave=()=>armInfo(W[armS]);
$('armB').onclick=openArm;$('armC').onclick=closeArm;$('armX').onclick=()=>{LOAD0.forEach((k,i)=>equip(i,ARS[k]));armDraw()};
addEventListener('keydown',e=>{if(e.repeat)return;if(armOpen){if(e.code==='KeyG'||e.code==='Escape')closeArm();else if(/^Digit[1-7]$/.test(e.code)){armS=+e.code[5]-1;armDraw()}}else if(play&&e.code==='KeyG'&&!P.dead)openArm()});
